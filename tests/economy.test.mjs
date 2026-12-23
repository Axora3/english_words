import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {readHome} from '../rabbit-world.js';

const [A,B,C,D,E,F,G,H,I]=Array.from({length:9},(_,i)=>'00000000-0000-4000-8000-00000000000'+(i+1));
let db;
test.before(async()=>{
 db=new PGlite();
 await db.exec(`
  create role anon; create role authenticated; create role service_role;
  create schema auth;
  create table auth.users(id uuid primary key,email text);
  create function auth.uid() returns uuid language sql stable as $$
   select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
  grant usage on schema auth,public to anon,authenticated;
  insert into auth.users(id) values ${[A,B,C,D,E,F,G,H,I].map(id=>"('"+id+"')").join(',')};
 `);
 const dir=new URL('../supabase/migrations/',import.meta.url);
 for(const f of (await readdir(dir)).filter(f=>f.endsWith('.sql')).sort())await db.exec(await readFile(new URL(f,dir),'utf8'));
});
test.after(async()=>db.close());
async function as(uid,sql,args=[]){
 await db.exec(`set role ${uid?'authenticated':'anon'};select set_config('request.jwt.claim.sub','${uid||''}',false)`);
 try{return (await db.query(sql,args)).rows[0]?.result;}finally{await db.exec('reset role');}
}
const call=(uid,action,value=null,slot=null,room=null,owner=uid)=>as(uid,'select public.ew_economy($1,$2,$3,$4,$5) as result',[owner,action,value,slot,room]);
async function next(uid){
 const {turn}=await call(uid,'start');
 assert.ok(turn.id&&!Object.hasOwn(turn,'correct'));
 const {rows}=await db.query('select correct from ew_arena.questions where prompt=$1',[turn.prompt]);
 return [turn.id,rows[0].correct];
}
async function earn(uid,count){
 for(let i=0;i<count;i++)assert.equal((await call(uid,'answer',...await next(uid))).status,'correct');
}

test('verified practice binds the owner and only publishes one opted-in award',async()=>{
 await as(A,"select public.ew_set_leaderboard_profile(true,'Ada','reading')");
 const [id,correct]=await next(A);
 assert.equal((await call(A,'start')).turn.id,id);
 await assert.rejects(call(B,'read',null,null,null,A),/account mismatch/);
 await assert.rejects(call(B,'answer',id,correct),/invalid turn/);
 await assert.rejects(call(A,'answer',id,1000),/invalid turn/);
 await assert.rejects(call(A,'credit','1000'),/invalid economy/);
 await assert.rejects(call(null,'read'),/permission denied/);
 const a=await call(A,'answer',id,correct);
 assert.equal(a.xp,15);assert.equal(a.coins,3);
 const retry=await call(A,'answer',id,correct);
 assert.equal(retry.xp,15);assert.equal(retry.status,'already-answered');
 const {rows}=await db.query('select xp from public.ew_leaderboard_events where user_id=$1',[A]);
 assert.deepEqual(rows,[{xp:15}]);
});
test('wrong, expired and replayed turns confer no XP',async()=>{
 const [id,correct]=await next(B);
 assert.equal((await call(B,'answer',id,correct%4+1)).status,'incorrect');
 assert.equal((await call(B,'answer',id,correct)).xp,0);
 const turn=await next(B);
 await db.query("update ew_arena.study_turns set started=now()-interval '10 minutes' where id=$1",[turn[0]]);
 assert.equal((await call(B,'answer',...turn)).status,'expired');
 assert.equal((await call(B,'read')).xp,0);
});
test('account receipts persist, charge once, and enforce funds, ownership and allowed items',async()=>{
 assert.equal((await call(C,'buy','scarf')).status,'insufficient');
 await assert.rejects(call(C,'buy','cape0'),/invalid item/);
 await assert.rejects(call(C,'buy','roof'),/invalid item/);
 await assert.rejects(call(C,'wear','hat'),/item unavailable/);
 await earn(C,1);
 assert.equal((await call(C,'buy','scarf')).coins,1);
 assert.equal((await call(C,'buy','scarf')).coins,1);
 await call(C,'wear','scarf');await call(C,'wear','scarf');
 const {home,xp}=await call(C,'read');
 assert.equal(xp,15);assert.deepEqual(readHome(JSON.stringify(home)).wear,['scarf']);
 assert.deepEqual((await call(C,'remove','scarf')).home.wear,[]);
 assert.deepEqual((await call(B,'read')).home.receipts,{});
 assert.equal((await db.query('select * from public.ew_leaderboard_events where user_id=$1',[C])).rows.length,0);
});
test('permanent account home validates tiers, moves owned furniture and survives reads',async()=>{
 await assert.rejects(call(D,'upgrade','1'),/invalid economy/);
 await assert.rejects(call(D,'place','plant',1,'study'),/item unavailable/);
 await earn(D,7);
 await call(D,'upgrade','1');await call(D,'buy','plant');
 await call(D,'place','plant',0,'study');await call(D,'place','plant',1,'bed');
 await call(D,'wall','mint',null,'bed');await call(D,'pose','reading');await call(D,'name','Mori');
 await assert.rejects(call(D,'place','plant',1,'library'),/invalid room/);
 const home=readHome(JSON.stringify((await call(D,'read')).home));
 assert.equal(home.tier,1);assert.equal(home.layouts.study.items[0],null);
 assert.equal(home.layouts.bed.items[1],'plant');assert.equal(home.layouts.bed.wall,'mint');
 assert.equal(home.name,'Mori');assert.equal(home.pose,'reading');
});
test('practice has a daily cap and the RPC limits bursts per account',async()=>{
 const n=(await db.query('select count(*)::int n from ew_arena.questions')).rows[0].n;
 // With 40 lessons two calls per lesson span more than one minute's
 // allowance. Advance the fixture window without resetting the UTC day.
 for(let i=0;i<n;i+=20){
  if(i)await db.query("update ew_arena.homes set bucket=clock_timestamp()-interval '61 seconds' where user_id=$1",[E]);
  await earn(E,Math.min(20,n-i));
 }
 assert.equal((await call(E,'start')).status,'daily-limit');
 await call(F,'read');
 await db.query('update ew_arena.homes set requests=60 where user_id=$1',[F]);
 await assert.rejects(call(F,'start'),/rate limit/);
 assert.equal((await call(E,'read')).xp,15*n);
});

test('forged equipment and room changes leave earned items and home untouched',async()=>{
 await earn(G,7);
 await call(G,'upgrade','1');
 await call(G,'buy','headphones');await call(G,'wear','headphones');
 await call(G,'buy','desk');await call(G,'place','desk',2,'bed');
 const before=await call(G,'read');
 assert.deepEqual(before.home.wear,['headphones']);
 assert.equal(before.home.layouts.bed.items[2],'desk');
 for(const args of [
  ['wear','desk'],['wear','hat'],['wear','cape0'],['place','headphones',1,'bed'],
  ['place','desk',3,'bed'],['place','desk',1,'library'],['place','desk',1,null],
  ['floor','unknown',null,'bed'],['upgrade','4'],['pose','unlisted']
 ])await assert.rejects(call(G,...args),{code:'22023'});
 await assert.rejects(call(H,'remove','headphones',null,null,G),{code:'42501'});
 await assert.rejects(as(H,"update ew_arena.homes set settings='{}'::jsonb"),{code:'42501'});
 assert.deepEqual(await call(G,'read'),before);
});

test('rolling back a purchase restores spendable coins without issuing a receipt',async()=>{
 await earn(H,1);
 const before=await call(H,'read');
 await db.exec('begin');
 try{
  const purchase=await call(H,'buy','scarf');
  assert.equal(purchase.coins,1);assert.equal(purchase.home.receipts.scarf.price,2);
 }finally{await db.exec('rollback');}
 assert.deepEqual(await call(H,'read'),before);
});

test('account deletion removes personally linked practice, purchases and home settings',async()=>{
 await earn(I,1);await call(I,'buy','scarf');await call(I,'wear','scarf');
 await as(I,'select public.ew_delete_my_account() as result');
 for(const name of ['homes','purchases','study_turns']){
  assert.deepEqual((await db.query('select 1 from ew_arena.'+name+' where user_id=$1',[I])).rows,[]);
 }
});
