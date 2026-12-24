// Opt-in native PostgreSQL test. No existing database URL or hosted credentials are used.
// See docs/audit/CONCURRENCY_TEST_REPORT.md for isolated test dependencies.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {randomBytes,randomUUID} from 'node:crypto';
import {mkdtemp,readFile,readdir,rm,writeFile,unlink} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createServer} from 'node:net';
import {join,resolve,dirname} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {emptyState} from '../core.js';

const tools=resolve(process.argv[2]||'../audit31/postgres');
const {Client}=createRequire(join(tools,'package.json'))('pg');
const bin=join(tools,'node_modules','@embedded-postgres','windows-x64','native','bin');
const cluster=await mkdtemp(join(tools,'ew-pg-'));
const dbDir=join(cluster,'data');
const host='127.0.0.1';
const probe=createServer();
await new Promise((ok,fail)=>probe.once('error',fail).listen(0,host,ok));
const port=probe.address().port;
await new Promise(ok=>probe.close(ok));
const password=randomBytes(32).toString('hex');
const run=(cmd,args)=>execFileSync(join(bin,cmd+'.exe'),args,{
  windowsHide:true,stdio:cmd==='pg_ctl'?'ignore':['pipe','pipe','pipe'],timeout:60000,
  env:{SystemRoot:process.env.SystemRoot,PATH:process.env.PATH,TEMP:process.env.TEMP,TMP:process.env.TMP}
});
const clients=[];
async function connect(subject){
  const c=new Client({user:'postgres',password,host,port,database:'postgres',ssl:false,connectionTimeoutMillis:5000});
  await c.connect();
  clients.push(c);
  await c.query("set statement_timeout='12s'; set lock_timeout='8s';");
  if(subject!==undefined){
    await c.query(subject?'set role authenticated':'set role anon');
    await c.query("select set_config('request.jwt.claim.sub',$1,false)",[subject||'']);
  }
  return c;
}
let started=false;
try{
  const bootstrap=join(cluster,'bootstrap');
  await writeFile(bootstrap,password+'\n',{mode:0o600,flag:'wx'});
  run('initdb',['-D',dbDir,'--locale=C','-E','UTF8','-U','postgres','--auth=scram-sha-256','--pwfile='+bootstrap]);
  await unlink(bootstrap);
  run('pg_ctl',['-D',dbDir,'-l',join(cluster,'postgres.log'),'-o','-h '+host+' -p '+port+' -c wal_level=logical','-w','start']);
  started=true;
  const admin=await connect();
  console.log('Native PostgreSQL',(await admin.query('show server_version')).rows[0].server_version);
  await admin.query(`
    create publication supabase_realtime;
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
    grant usage on schema auth,public to anon,authenticated;
    alter default privileges in schema public grant all on tables to authenticated,anon;
    alter default privileges in schema public grant execute on functions to authenticated,anon;
  `);
  const dir=new URL('../supabase/migrations/',import.meta.url);
  const files=(await readdir(dir)).filter(f=>f.endsWith('.sql')).sort();
  for(const f of files)await admin.query(await readFile(new URL(f,dir),'utf8'));
  const ids=Array.from({length:8},()=>randomUUID());
  await admin.query('insert into auth.users(id) select unnest($1::uuid[])',[ids]);
  const [a,b,c,d,e,f,g,h,secondA,secondG,guest]=await Promise.all([...ids,ids[0],ids[6],null].map(connect));
  assert.equal(new Set(clients.map(x=>x.processID)).size,clients.length);
  console.log('Applied',files.length,'migrations;',clients.length,'independent backends');
  const single=async(user,sql,args=[])=>(await user.query(sql,args)).rows[0].result;
  const published=await admin.query("select schemaname,tablename from pg_publication_tables where pubname='supabase_realtime'");
  assert.deepEqual(published.rows,[{schemaname:'public',tablename:'ew_arena_refresh'}]);
  await admin.query("select pg_create_logical_replication_slot('ew_test_signal','pgoutput',true)");
  const act=(user,action='state',id=null,value=null,district=null)=>
    single(user,'select public.ew_community($1,$2,$3,$4) result',[action,value,id,district]);
  // Hold an uncommitted mutation until PG proves that the rival backend is blocked.
  let overlaps=0;
  async function collide(first,second,operation,rival){
    await first.query('begin');
    let pending;
    try{
      const left=await operation();
      pending=rival().then(value=>({value}),error=>({error}));
      let blocked=false;
      for(let j=0;j<70&&!blocked;j++){
        blocked=await single(admin,'select $1::int=any(pg_blocking_pids($2::int)) result',[first.processID,second.processID]);
        if(!blocked)await delay(15);
      }
      assert.ok(blocked,'expected an observed database lock wait');
      overlaps++;
      await first.query('commit');
      const right=await pending;
      if(right.error)throw right.error;
      return [left,right.value];
    }catch(err){
      await first.query('rollback');
      await pending;
      throw err;
    }
  }
  const economy=(u,owner,action,value=null,slot=null)=>single(u,
    'select public.ew_economy($1,$2,$3,$4) result',[owner,action,value,slot]);
  const study=(u,action,value,slot)=>economy(u,ids[6],action,value,slot);
  const keyFor=prompt=>single(admin,'select correct result from ew_arena.questions where prompt=$1',[prompt]);
  await assert.rejects(study(h,'read'),/account mismatch/);
  await assert.rejects(study(guest,'start'),/permission denied/);
  await assert.rejects(g.query('update ew_arena.homes set requests=0'),/permission denied/);
  await assert.rejects(study(g,'buy','not-in-catalog'),/invalid item/);
  assert.equal((await study(g,'buy','scarf')).status,'insufficient');
  const starts=await collide(g,secondG,()=>study(g,'start'),()=>study(secondG,'start'));
  const {turn}=starts[0];assert.equal(starts[1].turn.id,turn.id);
  const key=await keyFor(turn.prompt);
  await assert.rejects(economy(h,ids[7],'answer',turn.id,key),/invalid turn/);
  await assert.rejects(study(g,'answer',turn.id,999),/invalid turn/);
  const answers=await collide(g,secondG,()=>study(g,'answer',turn.id,key),()=>study(secondG,'answer',turn.id,key));
  assert.deepEqual(answers.map(r=>[r.xp,r.coins]),[[15,3],[15,3]]);
  const buys=await collide(g,secondG,()=>study(g,'buy','scarf'),()=>study(secondG,'buy','scarf'));
  assert.deepEqual(buys.map(r=>[r.xp,r.coins]),[[15,1],[15,1]]);
  assert.equal(buys[1].status,'owned');
  assert.equal((await study(g,'answer',turn.id,key)).xp,15);
  assert.equal(await single(admin,'select count(*)::int result from ew_arena.purchases where user_id=$1',[ids[6]]),1);
  console.log('PASS economy — simultaneous turn, answer, purchase, replay, privacy and balance');
  const push=u=>single(u,'select public.ew_push_learning_state($1::jsonb,0,$2) result',[emptyState(),'native']);
  assert.deepEqual((await collide(a,secondA,()=>push(a),()=>push(secondA))).map(row=>row.status),['ok','conflict']);
  assert.equal(await single(b,'select count(*)::int result from public.ew_learning_states'),0);
  assert.equal((await b.query('update public.ew_learning_states set revision=99 where user_id=$1',[ids[0]])).rowCount,0);
  await assert.rejects(b.query('insert into public.ew_learning_states(user_id,state) values ($1,$2::jsonb)',[ids[0],emptyState()]),/row-level security/);
  await assert.rejects(guest.query('select * from public.ew_learning_states'),/permission denied/);
  await a.query("insert into public.ew_cloud_backups(label,state,words_learned) values('native',$1::jsonb,0)",[emptyState()]);
  assert.equal(await single(b,'select count(*)::int result from public.ew_cloud_backups'),0);
  assert.equal(await single(secondA,'select count(*)::int result from public.ew_cloud_backups'),1);
  console.log('PASS learning state — concurrent create and RLS isolation');

  const [pa,pb,pc,pd]=await Promise.all([a,b,c,d].map(u=>act(u)));
  await assert.rejects(act(guest),/permission denied/);
  await assert.rejects(c.query('update ew_arena.players set rating=2000'),/permission denied/);
  async function start(left,right,code,district){
    const id=(await act(left,'challenge',null,code,district)).match.id;
    await act(right,'accept',id,null,district);
    const ready=u=>act(u,'ready',id,null,district);
    const states=await collide(left,right,()=>ready(left),()=>ready(right));
    assert.deepEqual(states.map(s=>s.match.status),['waiting','active']);
    return id;
  }
  const first=await start(a,b,pb.code,2),second=await start(c,d,pd.code,2);
  await assert.rejects(act(e,'forfeit',first),/invalid match/);
  await assert.rejects(act(a,'win',first,'100'),/invalid action/);
  await b.query('begin');
  assert.equal((await act(b,'forfeit',first)).land[1].owner,pa.code);
  await b.query('rollback');
  assert.equal((await act(a)).match.status,'active');
  const land=async()=> (await admin.query('select owner,revision from ew_arena.land where district=2')).rows[0];
  assert.deepEqual(await land(),{owner:null,revision:0});
  const settlements=await collide(b,d,()=>act(b,'forfeit',first),()=>act(d,'forfeit',second));
  assert.deepEqual(settlements.map(s=>s.history[0].settlement),['captured','superseded']);
  assert.deepEqual(await land(),{owner:pa.code,revision:1});
  await assert.rejects(act(d,'forfeit',second),/invalid match/);
  await assert.rejects(act(c,'challenge',null,pa.code,2),/unavailable/);
  console.log('PASS conquest — concurrent capture, transaction rollback, protection, superseded receipt, participant checks');
  await admin.query("update ew_arena.land set protected_until=clock_timestamp()-interval '1 second' where district=2");
  await assert.rejects(act(c,'challenge',null,pb.code,2),/unavailable/);
  const transfer=await start(c,a,pa.code,2);
  await assert.rejects(collide(a,secondA,()=>act(a,'forfeit',transfer),()=>act(secondA,'forfeit',transfer)),/invalid match/);
  assert.deepEqual(await land(),{owner:pc.code,revision:2});
  assert.equal((await act(c)).history.filter(x=>x.id===transfer&&x.captured).length,1);
  console.log('PASS conquest — stale owner rejected, concurrent settlement committed one transfer');
  const queue=u=>act(u,'queue',null,'ranked');
  const [,joined]=await collide(e,f,()=>queue(e),()=>queue(f));
  const mid=joined.match.id;
  await collide(e,f,()=>act(e,'ready',mid),()=>act(f,'ready',mid));
  for(let n=1;n<=5;n++){
    const {question}= (await act(e)).match;
    const correct=await keyFor(question.prompt);
    const answer=(u,k)=>act(u,'answer',mid,n+':'+k);
    await collide(e,f,()=>answer(e,correct),()=>answer(f,correct%4+1));
  }
  const winner=await act(e),loser=await act(f);
  assert.deepEqual([winner.rating,loser.rating],[1012,988]);
  assert.equal(winner.history.filter(row=>row.id===mid).length,1);
  assert.equal(winner.history[0].score,5);
  await assert.rejects(act(f,'forfeit',mid),/invalid match/);
  console.log('PASS ranked — concurrent matchmaking, ready, five answers, one Elo settlement');
  await assert.rejects(guest.query('select * from public.ew_arena_refresh'),/permission denied/);
  await assert.rejects(e.query('update public.ew_arena_refresh set revision=1'),/permission denied/);
  const signal=async user=>(await user.query('select user_id,revision from public.ew_arena_refresh')).rows;
  const visible=await signal(e);
  assert.equal(visible.length,1);
  assert.ok(visible[0].user_id===ids[4]&&Number(visible[0].revision)>1);
  assert.equal((await signal(h)).length,0);
  const feed=await admin.query(`
    select get_byte(data,0) as kind from pg_logical_slot_get_binary_changes(
      'ew_test_signal',null,null,'proto_version','1','publication_names','supabase_realtime')
  `);
  const messages=feed.rows.map(r=>String.fromCharCode(r.kind));
  assert.ok(['B','R','I','U','C'].every(code=>messages.includes(code)));
  const weekly=u=>single(u,"select public.ew_weekly_battles(now()-interval '7 days',now()) result");
  assert.equal(await weekly(e),1);
  assert.equal(await weekly(h),0);
  console.log('PASS pgoutput — refresh-only publication, decoded inserts/updates, RLS and weekly battle totals');
  const invite=async()=> (await act(g,'invite',null,(await act(h)).code)).match.id;
  const cancelled=await invite();
  await act(h,'decline',cancelled);
  await assert.rejects(act(h,'accept',cancelled),/invalid match/);
  const casual=await invite();
  await act(h,'accept',casual);
  await act(g,'ready',casual);
  const {question}=(await act(h,'ready',casual)).match;
  const answer='1:'+await keyFor(question.prompt);
  await assert.rejects(collide(g,secondG,()=>act(g,'answer',casual,answer),
    ()=>act(secondG,'answer',casual,answer)),/duplicate/);
  await act(h,'answer',casual,answer);
  await h.end();
  clients.splice(clients.indexOf(h),1);
  const returned=await connect(ids[7]);
  assert.notEqual(returned.processID,h.processID);
  const resumed=(await act(returned)).match;
  assert.equal(resumed.id,casual);
  assert.equal(resumed.round,2);
  await admin.query("update ew_arena.matches set deadline=clock_timestamp()-interval '1 hour' where id=$1",[casual]);
  const finished=await act(returned);
  assert.equal(finished.match,null);
  assert.equal(finished.history[0].result,'draw');
  assert.equal(finished.history[0].score,1);
  assert.equal(finished.rating,1000);
  console.log('PASS casual — cancellation, duplicate answer race, reconnect, timeout, draw');
  // Use independent sessions, including two simultaneous requests from the same owner.
  const exam=(client,op,payload={})=>single(client,'select public.ew_eash(auth.uid(),$1,$2) result',[op,payload]);
  const paper=(await exam(a,'home')).papers.find(x=>x.subject===0).id;
  const joinRoom=client=>exam(client,'start',{paper,mode:'quick'});
  const [waiting,startedExam]=await collide(a,b,()=>joinRoom(a),()=>joinRoom(b));
  assert.equal(waiting.room,startedExam.room);
  const finishExam=client=>exam(client,'finish',{id:waiting.id,answers:{1:'5'}});
  const hidden=await collide(a,secondA,()=>finishExam(a),()=>finishExam(secondA));
  assert.ok(hidden.every(x=>x.waiting&&!x.result));
  const endExam=await exam(b,'surrender',{id:startedExam.id});
  assert.equal(endExam.result.margin,-1);
  assert.equal((await finishExam(a)).xp,10); // completion and first win
  assert.equal((await finishExam(secondA)).xp,10);
  assert.deepEqual((await exam(a,'home')).awards,['winner']);
  assert.equal((await exam(a,'home')).history.length,1);
  console.log('PASS EASH matchmaking, concurrent finish and single reward');
  console.log('Observed lock waits:',overlaps);
}finally{
  await Promise.allSettled(clients.map(c=>c.end()));
  if(started)run('pg_ctl',['-D',dbDir,'-w','-m','fast','stop']);
  if(dirname(cluster)===tools&&cluster.startsWith(join(tools,'ew-pg-')))await rm(cluster,{recursive:true,force:true,maxRetries:3});
}
