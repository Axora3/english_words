import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {baseline,transaction} from '../tools/eash-release.mjs';
import {readFileSync,readdirSync} from 'node:fs';
test('atomic beta cutover and rollback on isolated baseline',async()=>{
 const db=new PGlite();
 try{
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth;create table auth.users(id uuid primary key,email text);
 create function auth.uid() returns uuid language sql as $$select null::uuid$$;
 create schema supabase_migrations;create table supabase_migrations.schema_migrations(version text primary key,name text);`);
 const dir='supabase/migrations/';
 for(const v of baseline){
  await db.exec(readFileSync(dir+readdirSync(dir).find(f=>f.startsWith(v)),'utf8'));
  await db.query('insert into supabase_migrations.schema_migrations(version) values ($1)',[v]);
 }
 await db.exec(transaction.replace(/commit;$/,'rollback;'));
 assert.equal((await db.query("select to_regnamespace('eash') as n")).rows[0].n,null);
 await db.exec(transaction);
 const rows=(await db.query("select subject,questions from eash.papers where status='PUBLISHED' order by subject")).rows;
 assert.deepEqual(rows.map(x=>x.subject),[0,3,4,11]);
 assert.deepEqual(rows.slice(0,3).flatMap(x=>x.questions.map(q=>Number(q.key))),[(22-7)/3,80*.15,Math.hypot(6,8),20/4,3*2,4,6]);
 assert.deepEqual(rows[3].questions.map(q=>q.text),rows.slice(0,3).flatMap(x=>x.questions.map(q=>q.text)));
 }finally{await db.close()}
});
