import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

const [alice,bob,carol]=[1,2,3].map(i=>'00000000-0000-4000-8000-00000000000'+i);
let db;
const david='00000000-0000-4000-8000-000000000004';
test.before(async()=>{
  db=new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
    grant usage on schema auth,public to anon,authenticated;
    alter default privileges in schema public grant all on tables to authenticated,anon;
    alter default privileges in schema public grant execute on functions to authenticated,anon;
    insert into auth.users(id) values ('${alice}'),('${bob}'),('${carol}'),('${david}');
  `);
  const dir=new URL('../supabase/migrations/',import.meta.url);
  for(const file of (await readdir(dir)).filter(f=>f.endsWith('.sql')).sort()){
    await db.exec(await readFile(new URL(file,dir),'utf8'));
  }
});
test.after(async()=>db.close());

async function as(id,sql,params=[]){
  await db.exec(`set role ${id?'authenticated':'anon'}`);
  try {
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id||'']);
    return (await db.query(sql,params)).rows[0]?.result;
  } finally { await db.exec('reset role'); }
}
const snapshot=id=>as(id,'select ew_community() result');
const act=(id,action,match=null,value=null,district=null)=>as(id,'select ew_community($1,$2,$3,$4) result',[action,value,match,district]);

test('arena denies guests and direct reads and writes, including question keys',async()=>{
  await assert.rejects(act(null,'queue',null,'ranked'),/permission denied/);
  await assert.rejects(snapshot(null),/permission denied/);
  await assert.rejects(as(alice,"select ew_arena_action('state')"),/permission denied/);
  await assert.rejects(as(alice,'select * from ew_arena.questions'),/permission denied/);
  await assert.rejects(as(alice,'update ew_arena.players set rating=5000'),/permission denied/);
  const state=await snapshot(alice);
  assert.equal(state.rating,1000);
  assert.ok(!JSON.stringify(state).includes(alice));
});

test('invite requires consent, blocks apply both ways, casual forfeits award no rating',async()=>{
  const a=await snapshot(alice), b=await snapshot(bob);
  const {match}=await act(alice,'invite',null,b.code);
  assert.equal(match.question,null);
  assert.equal((await snapshot(bob)).match.incoming,true);
  await assert.rejects(act(carol,'accept',match.id),/invalid match/);
  await assert.rejects(act(alice,'accept',match.id),/invalid action/);
  await assert.rejects(act(alice,'ready',match.id),/invalid action/);
  await act(bob,'decline',match.id);
  await act(bob,'block',null,a.code);
  await assert.rejects(act(alice,'invite',null,b.code),/unavailable/);
  await act(bob,'unblock',null,a.code);
  const id=(await act(alice,'invite',null,b.code)).match.id;
  await act(bob,'accept',id);
  assert.equal((await act(alice,'ready',id)).match.status,'waiting');
  assert.equal((await act(bob,'ready',id)).match.status,'active');
  assert.equal((await act(alice,'forfeit',id)).history[0].delta,0);
  assert.equal((await snapshot(bob)).history[0].result,'win');
});

test('ranked match restores state, rejects duplicates and settles server-validated answers once',async()=>{
  await act(alice,'queue',null,'ranked');
  const {match}=await act(bob,'queue',null,'ranked');
  const id=match.id;
  await act(alice,'ready',id);
  await act(bob,'ready',id);
  await assert.rejects(act(carol,'answer',id,'1:2'),/invalid match/);
  await assert.rejects(act(alice,'win',id,'100'),/invalid action/);
  for(let round=1;round<=5;round++){
    const {question}=(await snapshot(alice)).match;
    assert.deepEqual(question,(await snapshot(bob)).match.question);
    assert.deepEqual(Object.keys(question).sort(),['options','prompt']);
    const key=(await db.query('select correct from ew_arena.questions where prompt=$1',[question.prompt])).rows[0].correct;
    const answer=round+':'+key;
    await act(alice,'answer',id,answer);
    assert.equal((await snapshot(alice)).match.submitted,true);
    await assert.rejects(act(alice,'answer',id,answer),/duplicate/);
    await act(bob,'answer',id,round+':'+(key%4+1));
  }
  await assert.rejects(act(alice,'forfeit',id),/invalid match/);
  const a=await snapshot(alice), b=await snapshot(bob);
  assert.equal(a.history[0].score,5);
  assert.equal(a.history[0].opponent_score,0);
  assert.equal(a.history[0].result,'win');
  assert.equal(a.history.filter(h=>h.id===id).length,1);
  assert.equal(a.rating,1012);
  assert.equal(b.rating,988);
  assert.deepEqual((await act(alice,'state',null,'global')).ranking,[]);
  await as(alice,"select ew_set_leaderboard_profile(true,'Alice','reading')");
  await as(bob,"select ew_set_leaderboard_profile(true,'Bob','welcome')");
  const standings=(await act(alice,'state',null,'global')).ranking;
  assert.deepEqual(standings.map(p=>p.points),[1012,988]);
  assert.equal(standings[0].self,true);
  assert.equal((await act(alice,'state',null,'friends')).ranking.length,1);
  assert.equal((await act(alice,'state',null,'season')).ranking[0].points,1);
  await as(alice,"select ew_set_leaderboard_profile(false,null,null)");
  await as(bob,"select ew_set_leaderboard_profile(false,null,null)");
  await act(alice,'queue',null,'ranked');
  assert.equal((await act(bob,'queue',null,'ranked')).match,null);
  await act(alice,'leave_queue');
  await act(bob,'leave_queue');
});

test('deadlines survive disconnects, and deleting a profile removes player and shared match data',async()=>{
  await act(alice,'queue',null,'casual');
  const {match}=await act(bob,'queue',null,'casual');
  await act(alice,'ready',match.id);
  await act(bob,'ready',match.id);
  await db.query("update ew_arena.matches set deadline=clock_timestamp()-interval '1 second' where id=$1",[match.id]);
  await assert.rejects(act(alice,'answer',match.id,'1:2'),/expired/);
  assert.equal((await snapshot(alice)).match.round,2);
  await db.query("update ew_arena.matches set deadline=clock_timestamp()-interval '1 hour' where id=$1",[match.id]);
  const b=await snapshot(bob);
  assert.equal(b.match,null);
  assert.equal(b.history[0].result,'draw');
  await db.query('delete from public.ew_profiles where id=$1',[bob]);
  assert.equal((await snapshot(alice)).history.length,0);
  assert.equal((await db.query('select * from ew_arena.players where code=$1',[b.code])).rows.length,0);
});

test('community visibility is opt-in and blocking dissolves accepted friendships',async()=>{
  const a=await snapshot(alice), b=await snapshot(bob);
  await assert.rejects(act(alice,'lookup',null,b.code),/unavailable/);
  await act(bob,'visibility',null,'on');
  const lookup=(await act(alice,'lookup',null,b.code)).lookup;
  assert.deepEqual(lookup,{code:b.code,name:null,avatar:null});
  await act(alice,'request',null,b.code);
  await assert.rejects(act(carol,'approve',null,a.code),/unknown request/);
  assert.equal((await act(bob,'approve',null,a.code)).friends[0].accepted,true);
  assert.equal((await snapshot(alice)).friends[0].accepted,true);
  await act(bob,'block',null,a.code);
  assert.equal((await snapshot(alice)).friends.length,0);
  await assert.rejects(act(alice,'request',null,b.code),/unavailable/);
  await act(bob,'unblock',null,a.code);
  await assert.rejects(as(carol,'select * from ew_arena.friends'),/permission denied/);
});

test('territory requires explicit consent, a current owner and an unchanged revision',async()=>{
  const a=await snapshot(alice), b=await snapshot(bob);
  const challenge=await act(alice,'challenge',null,b.code,1);
  const id=challenge.match.id;
  assert.equal(challenge.stake,1);
  await assert.rejects(act(bob,'accept',id),/confirm current stake/);
  await act(bob,'accept',id,null,1);
  await assert.rejects(act(alice,'ready',id,null,2),/confirm current stake/);
  await act(alice,'ready',id,null,1);
  await act(bob,'ready',id,null,1);
  const ended=await act(bob,'forfeit',id);
  assert.equal(ended.land[0].owner,a.code);
  assert.equal(ended.land[0].protected,true);
  await assert.rejects(act(carol,'challenge',null,a.code,1),/unavailable/);
  await db.exec("update ew_arena.land set protected_until=clock_timestamp()-interval '1 second' where district=1");
  await assert.rejects(act(carol,'challenge',null,b.code,1),/unavailable/);
  const next=(await act(carol,'challenge',null,a.code,1)).match.id;
  await db.exec('update ew_arena.land set revision=revision+1 where district=1');
  await assert.rejects(act(alice,'accept',next,null,1),/confirm current stake/);
  await act(alice,'decline',next);
  assert.equal((await snapshot(alice)).land[0].owner,a.code);
});

test('overlapping battles for open land settle only the first win',async()=>{

  async function start(host,visitor){
    const {code}=await snapshot(visitor);
    const {match}=await act(host,'challenge',null,code,2);
    await act(visitor,'accept',match.id,null,2);
    await act(visitor,'ready',match.id,null,2);
    await act(host,'ready',match.id,null,2);
    return match.id;
  }
  const first=await start(alice,bob), second=await start(carol,david);
  const winner=(await snapshot(alice)).code;
  await act(bob,'forfeit',first);
  await act(david,'forfeit',second);
  assert.equal((await snapshot(alice)).history[0].captured,true);
  const stale=(await snapshot(carol)).history[0];
  assert.equal(stale.settlement,'superseded');
  assert.equal(stale.captured,false);
  const district=(await db.query('select revision, owner from ew_arena.land where district=2')).rows[0];
  assert.deepEqual(district,{revision:1,owner:winner});
});

const room=(id,action,code=null,data={})=>as(id,'select ew_room($1,$2,$3) result',[action,code,JSON.stringify(data)]);
const settings={mode:'team',count:3,seconds:45,title:'Study club'};
test('team rooms require a balanced ready roster and score once per participant per round',async()=>{
  await assert.rejects(room(null,'create',null,settings),/permission denied/);
  await assert.rejects(room(alice,'create',null,{...settings,count:20}),/invalid length/);
  const {code}=await room(alice,'create',null,settings);
  await assert.rejects(room(bob,'state',code),/unavailable/);
  await room(bob,'join',code);
  await room(alice,'ready',code);
  await room(bob,'ready',code);
  await assert.rejects(room(alice,'start',code),/not ready/);
  await room(carol,'join',code);
  await room(david,'join',code);
  await room(carol,'ready',code);
  await room(david,'ready',code);
  await assert.rejects(room(carol,'start',code),/invalid action/);
  let state=await room(alice,'start',code);
  assert.deepEqual(state.members.map(m=>m.team),[1,1,2,2]);
  const rating=(await snapshot(alice)).rating;
  for(let round=1;round<=3;round++){
    assert.deepEqual(state.question,(await room(david,'state',code)).question);
    assert.deepEqual(Object.keys(state.question).sort(),['options','prompt']);
    const choice=(await db.query('select correct from ew_arena.questions where prompt=$1',[state.question.prompt])).rows[0].correct;
    await room(alice,'answer',code,{round,choice});
    await assert.rejects(room(alice,'answer',code,{round,choice}),/invalid action/);
    await room(bob,'answer',code,{round,choice:choice%4+1});
    await room(carol,'answer',code,{round,choice});
    state=await room(david,'answer',code,{round,choice:choice%4+1});
  }
  assert.equal(state.finished,true);
  assert.equal(state.question,null);
  assert.deepEqual(state.members.map(m=>m.score),[3,3,0,0]);
  assert.equal((await snapshot(alice)).rating,rating);
});

test('private study, group and duel rooms enforce blocks, empty lobby cancellation and capacity',async()=>{
  const b=await snapshot(bob);
  for(const mode of ['study','group','duel']){
    const {code}=await room(carol,'create',null,{...settings,mode});
    await act(carol,'block',null,b.code);
    await assert.rejects(room(bob,'join',code),/unavailable/);
    await act(carol,'unblock',null,b.code);
    await room(bob,'join',code);
    if(mode==='duel')await assert.rejects(room(alice,'join',code),/unavailable/);
    await room(carol,'leave',code);
    await assert.rejects(room(bob,'state',code),/unavailable/);
  }
});

test('3v3 readiness is idempotent, stale answers cannot score, and disconnects exhaust the clock',async()=>{
  const extras=[5,6].map(i=>alice.slice(0,-1)+i);
  await db.query('insert into auth.users(id) values ($1),($2)',extras);
  await db.exec("update ew_arena.players set budget_start=now()-interval '2 minutes'");
  const players=[alice,bob,carol,david,...extras];
  const {code}=await room(alice,'create',null,settings);
  for(const id of players.slice(1))await room(id,'join',code);
  for(const id of players)await room(id,'ready',code,{ready:true});
  await assert.rejects(room(alice,'ready',code,{ready:'true'}),/invalid ready/);
  const again=await room(bob,'ready',code,{ready:true});
  assert.ok(again.members.every(m=>m.ready&&!m.submitted));
  const active=await room(alice,'start',code);
  assert.deepEqual(active.members.map(m=>m.team),[1,1,1,2,2,2]);
  const key=(await db.query('select correct from ew_arena.questions where prompt=$1',[active.question.prompt])).rows[0].correct;
  await assert.rejects(room(bob,'answer',code,{round:2,choice:key}),/invalid action/);
  await room(alice,'answer',code,{round:1,choice:key,score:1000});
  await db.query("update ew_arena.rooms set deadline=now()-interval '3 minutes' where code=$1",[code]);
  const result=await room(extras[1],'state',code);
  assert.equal(result.finished,true);
  assert.equal(result.question,null);
  assert.deepEqual([1,2].map(team=>result.members.filter(m=>m.team===team).reduce((n,m)=>n+m.score,0)),[1,0]);
  await assert.rejects(room(bob,'answer',code,{round:3,choice:key}),/invalid action/);
  assert.deepEqual((await room(extras[1],'state',code)).members,result.members);
});

test('blocking after joining removes a guest before start and prevents rejoining',async()=>{
  const b=await snapshot(bob);
  for(const host of [alice,bob,carol]){
    const {code}=await room(host,'create',null,{...settings,mode:'study'});
    if(host!==alice)await room(alice,'join',code);
    if(host!==bob)await room(bob,'join',code);
    await act(alice,'block',null,b.code);
    const removed=host===alice?bob:alice;
    await assert.rejects(room(removed,'state',code),/unavailable/);
    await assert.rejects(room(removed,'join',code),/unavailable/);
    await act(alice,'unblock',null,b.code);
    await room(host,'leave',code);
  }
});

test('conquest receipts survive replays, differentiate defense, and release land on deletion',async()=>{
  const [host,guest]=[7,8].map(i=>alice.slice(0,-1)+i);
  await db.query('insert into auth.users(id) values ($1),($2)',[host,guest]);
  const defender=(await snapshot(guest)).code;
  for(const action of ['captured','defended']){
    const {match}=await act(host,'challenge',null,defender,3);
    await act(guest,'accept',match.id,null,3);
    for(const id of [host,guest])await act(id,'ready',match.id,null,3);
    const loss=await act(host,'forfeit',match.id);
    assert.equal(loss.history[0][action],false);
    await assert.rejects(act(host,'forfeit',match.id),/invalid match/);
    const history=(await snapshot(guest)).history;
    assert.equal(history[0].district,3);
    assert.equal(history[0].settlement,action);
    assert.equal(history[0][action],true);
    assert.equal(history.filter(h=>h.id===match.id).length,1);
    if(action==='captured')await db.exec("update ew_arena.land set protected_until=now()-interval '1 second' where district=3");
  }
  assert.equal((await snapshot(host)).land[2].protected,true);
  await as(guest,'select ew_delete_my_account() result');
  const land=(await db.query('select owner,revision,protected_until from ew_arena.land where district=3')).rows[0];
  assert.deepEqual(land,{owner:null,revision:3,protected_until:null});
  assert.equal((await act(host,'challenge',null,(await snapshot(bob)).code,3)).stake,3);
});

test('a rolled-back ownership transfer leaves the active battle, stake and prior owner intact',async()=>{
  const [attacker,owner]=[9,'a'].map(i=>alice.slice(0,-1)+i);
  await db.query('insert into auth.users(id) values ($1),($2)',[attacker,owner]);
  const before=(await snapshot(owner)).code;
  const after=(await snapshot(attacker)).code;
  await db.query('update ew_arena.land set owner=$1,revision=2 where district=4',[before]);
  const {match}=await act(attacker,'challenge',null,before,4);
  await act(owner,'accept',match.id,null,4);
  await act(attacker,'ready',match.id,null,4);
  await act(owner,'ready',match.id,null,4);
  await db.exec('begin');
  try{
    assert.equal((await act(owner,'forfeit',match.id)).land[3].owner,after);
  }finally{await db.exec('rollback');}
  const restored=await snapshot(owner);
  assert.equal(restored.match.status,'active');
  assert.equal(restored.land[3].owner,before);
  assert.deepEqual((await db.query('select settled,settlement from ew_arena.stakes where match_id=$1',[match.id])).rows,[{settled:false,settlement:null}]);
  await act(owner,'forfeit',match.id);
  const result=await snapshot(attacker);
  assert.equal(result.land[3].owner,after);
  assert.equal(result.land[3].protected,true);
  assert.equal(result.history[0].captured,true);
  assert.equal(result.rating,1000);
});

test('arena refresh rows are read-only, owner scoped and contain no game data',async()=>{
  await snapshot(alice);
  await db.query('insert into public.ew_arena_refresh(user_id) values($1) on conflict do nothing',[alice]);
  const row=await as(alice,'select to_jsonb(r) result from public.ew_arena_refresh r');
  assert.deepEqual(Object.keys(row).sort(),['id','revision','user_id']);
  assert.equal(row.user_id,alice);
  assert.equal(await as(bob,'select count(*)::int result from public.ew_arena_refresh where user_id=$1',[alice]),0);
  await assert.rejects(as(null,'select * from public.ew_arena_refresh'),/permission denied/);
  await assert.rejects(as(alice,'update public.ew_arena_refresh set revision=0'),/permission denied/);
});

test('weekly count is the caller’s actual settled matches in a bounded time range',async()=>{
  const sql="select ew_weekly_battles(now()-interval '1 day',now()+interval '1 day') result";
  const code=(await snapshot(alice)).code;
  const expected=await db.query("select count(*)::int n from ew_arena.matches where status='finished' and $1 in (a,b) and finished_at>=now()-interval '1 day' and finished_at<now()+interval '1 day'",[code]);
  assert.equal(await as(alice,sql),expected.rows[0].n);
  await assert.rejects(as(null,sql),/permission denied/);
  await assert.rejects(as(alice,"select ew_weekly_battles(now(),now()+interval '9 days')"),/invalid weekly period/);
});

test('private room deck respects difficulty and subject without exposing answers',async()=>{
  const id='00000000-0000-4000-8000-000000000055';
  await db.query('insert into auth.users(id) values($1)',[id]);
  const create=topic=>as(id,"select public.ew_room('create',null,$1) result",[JSON.stringify({topic,difficulty:'advanced',title:'Practice',mode:'study',count:10,seconds:45})]);
  await assert.rejects(create('other'),/invalid room selection/);
  for(const topic of ['words','grammar']){
   const room=await create(topic);
   assert.equal(room.topic,topic);
   assert.equal(room.difficulty,'advanced');
   assert.equal(room.question,null);
   const deck=await db.query('select q.id from ew_arena.rooms r join ew_arena.questions q on q.id=any(r.deck) where r.code=$1 and q.topic=$2 and q.difficulty=$3',[room.code,topic,'advanced']);
   assert.equal(deck.rows.length,10);
   await assert.rejects(as(bob,"select public.ew_room('state',$1)",[room.code]),/unavailable|member/);
  }
});
