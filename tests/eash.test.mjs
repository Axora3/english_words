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
const rpc=(uid,op,payload={})=>as(uid,'select public.ew_eash($1,$2,$3) as result',[uid,op,payload]);
test('private data and publishing require authorization',async()=>{
 await assert.rejects(as(A,'select * from eash.papers'));
 await assert.rejects(as(A,"select public.ew_eash($1,'home')",[B]));
 await assert.rejects(rpc(A,'admin',{mode:'list'}));
 await assert.rejects(rpc(null,'home'));
 await db.exec("insert into eash.admins values ('"+C+"')");
 const paper=await rpc(C,'admin',{mode:'draft',title:'demo',subject:1,source:'demo',questions:[{}]});
 await assert.rejects(rpc(C,'admin',{mode:'publish',paper}));
 await assert.rejects(rpc(C,'admin',{mode:'verify',rights:true,paper}));
});
test('resume, owner, score, wallet and idempotency',async()=>{
 const paper=(await rpc(A,'home')).papers.find(p=>p.subject===0).id;
 const {id,items}=await rpc(A,'start',{mode:'practice',paper});
 assert.equal(items.length,3);assert.ok(!('key' in items[0]));
 await assert.rejects(rpc(B,'read',{id}));
 const answers={1:'5.0',2:'7'};
 await rpc(A,'answer',{id,answers});
 assert.deepEqual((await rpc(A,'read',{id})).answers,answers);
 const a=await rpc(A,'finish',{id,answers});
 assert.deepEqual([a.result.raw,a.result.wrong,a.result.blank,a.xp],[1,1,1,5]);
 assert.deepEqual((await rpc(A,'finish',{id,answers:{}})).result,a.result);
 assert.equal((await as(A,"select public.ew_economy($1,'read') as result",[A])).coins,1);
 assert.deepEqual(await rpc(B,'leaders',{mode:'week'}),[]);
 await rpc(A,'settings',{visible:true});assert.equal((await rpc(B,'leaders',{mode:'week'}))[0].xp,5);
});
test('room gates answers until both finish',async()=>{
 const paper=(await rpc(B,'home')).papers.find(p=>p.subject===0).id;
 const a=await rpc(B,'start',{mode:'quick',paper});assert.ok(a.waiting);
 const b=await rpc(C,'start',{mode:'quick',paper});assert.equal(b.room,a.room);
 assert.deepEqual(b.items,(await rpc(B,'read',{id:a.id})).items);
 assert.ok((await rpc(C,'finish',{id:b.id,answers:{1:'5'}})).waiting);
 assert.equal((await rpc(B,'surrender',{id:a.id})).result.margin,-1);
 assert.equal((await rpc(C,'read',{id:b.id})).result.margin,1);
});
test('expired time ignores late answers',async()=>{
 const paper=(await rpc(D,'home')).papers.find(p=>p.subject===0).id;
 const {id}=await rpc(D,'start',{mode:'timed',paper});
 await db.exec("update eash.attempts set deadline=now() where id='"+id+"'");
 assert.equal((await rpc(D,'finish',{id,answers:{1:'5'}})).result.blank,3);
});

test('verified publishing, multiple and matching grading, review and archive',async()=>{
 const base={proof:'private',editor:'secret',page:1,points:2,verified:true,options:['A','B','C'],topic:'Topic'};
 const questions=[{...base,n:1,text:'Multi',kind:'multiple',key:['A','C']},{...base,n:2,text:'Match',kind:'matching',key:{one:'B',two:'A'}}];
 const paper=await rpc(C,'admin',{mode:'draft',subject:3,title:'QA',source:'qa-unique',questions});
 await assert.rejects(rpc(C,'admin',{mode:'verify',paper,rights:false}));
 await assert.rejects(rpc(C,'admin',{mode:'verify',paper,rights:true}),/teacher review/);
 const entries=questions.map(item=>({item,state:'TEACHER_VERIFIED',notes:'QA test',difficulty:'medium',reference:'fixture'}));
 await assert.rejects(rpc(C,'admin',{mode:'review',paper,entries}),/teacher only/);
 await db.exec("insert into eash.teachers values ('"+C+"')");
 await rpc(C,'admin',{mode:'review',paper,entries});
 await rpc(C,'admin',{mode:'verify',paper,rights:true});
 await rpc(C,'admin',{mode:'publish',paper});
 const a=await rpc(E,'start',{mode:'topic',paper,topic:'Topic'});
 assert.deepEqual(a.items.find(q=>q.n===2).prompts,['one','two']);
 assert.ok(a.items.every(q=>!q.key&&!q.proof&&!q.editor&&!q.verified));
 const {result}=await rpc(E,'finish',{id:a.id,answers:{1:['C','A'],2:{one:'B',two:'A'}}});
 assert.equal(result.raw,4);
 await rpc(E,'save',{paper,n:1});
 const saved=await rpc(E,'start',{mode:'saved',paper});assert.equal(saved.items.length,1);
 await rpc(E,'finish',{id:saved.id,answers:{}});
 const retry=await rpc(E,'start',{mode:'mistakes',paper});assert.equal(retry.items.length,1);
 await rpc(C,'admin',{mode:'archive',paper});
 await assert.rejects(rpc(F,'start',{mode:'practice',paper}));
});
test('private teams share clock and settle disconnected opponents from saved answers',async()=>{
 const paper=(await rpc(F,'home')).papers.find(p=>p.subject===0).id;
 const a=await rpc(F,'start',{mode:'private',paper,capacity:4});
 for(const id of [G,H,I])await rpc(id,'start',{mode:'join',room:a.room});
 const g=await rpc(G,'read',{id:(await rpc(G,'home')).active});
 assert.equal(g.deadline,(await rpc(F,'read',{id:a.id})).deadline);
 await rpc(G,'answer',{id:g.id,answers:{1:'5'}});
 await db.exec("update eash.rooms set deadline=now() where id='"+a.room+"';update eash.attempts set deadline=now() where room='"+a.room+"'");
 assert.equal((await rpc(F,'read',{id:a.id})).result.margin,-1);
});
test('Beta flags, daily and award replay, history lock',async()=>{
 const home=await rpc(A,'home');
 assert.equal(home.ranked,false);
 const paper=home.papers.find(p=>p.subject===0).id;
 await assert.rejects(rpc(A,'start',{mode:'ranked',paper}));
 const daily=await rpc(A,'start',{mode:'daily',paper});
 const answer={id:daily.id,answers:{1:'5',2:'12',3:'10'}};
 for(let i=0;i<2;i++)assert.equal((await rpc(A,'finish',answer)).xp,5);
 assert.equal((await rpc(A,'home')).awards.length,2);
 const timed=await rpc(A,'start',{mode:'timed',paper});
 await assert.rejects(rpc(A,'read',{id:daily.id}),/review locked/);
 await rpc(A,'finish',{id:timed.id,answers:{}});
});
