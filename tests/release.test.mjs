import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {watchArena,settlement} from '../arena-live.js';
import {AccountUI} from '../account-ui.js';
import {emptyState} from '../core.js';
import {setTimeout as wait} from 'node:timers/promises';

test('capture effects require a fresh successful settlement for the active game',()=>{
 const old={id:'m'};
 const check=(changes={},match=null)=>settlement(old,{match,history:[{id:'m',result:'win',district:3,captured:true,...changes}]});
 assert.equal(check(),'capture');
 assert.equal(check({id:'stale'}),null);
 assert.equal(check({},old),null);
 assert.equal(check({result:'draw'}),null);
 assert.equal(check({result:'loss'}),'loss');
 assert.equal(check({captured:false}),'win');
 assert.equal(settlement(null,{history:[]}),null);
});

test('Realtime coalesces own refreshes and cancels queued events on account exit',async()=>{
 let received=0,listener,removed=false;
 const channel={on(type,config,fn){
  assert.equal(type,'postgres_changes');
  assert.equal(config.table,'ew_arena_refresh');
  assert.equal(config.filter,'user_id=eq.A');
  listener=fn;return channel;
 },subscribe(fn){fn('SUBSCRIBED');}};
 const unsubscribe=watchArena({channel:()=>channel,removeChannel:c=>{removed=c===channel;}},'A',()=>received++,connected=>assert.equal(connected,true));
 listener({new:{user_id:'B'}});
 await wait(170);assert.equal(received,0);
 listener({new:{user_id:'A'}});listener({new:{user_id:'A'}});
 await wait(170);assert.equal(received,1);
 listener({new:{user_id:'A'}});unsubscribe();
 await wait(170);assert.equal(received,1);assert.ok(removed);
});

test('account entry has password registration, login, email link and recovery modes',()=>{
 const s=emptyState();
 const ui=Object.create(AccountUI.prototype);
 ui.ctx={state:()=>s};ui.busy='';
 ui.mode='signIn';
 assert.match(ui.authForm(),/a-mode:signUp/);
 assert.match(ui.authForm(),/autocomplete="current-password"/);
 ui.mode='signUp';assert.match(ui.authForm(),/autocomplete="new-password"/);
 for(const mode of ['magicLink','forgot']){
  ui.mode=mode;assert.doesNotMatch(ui.authForm(),/type="password"/);
 }
});

test('registration waits for verification and never includes passwords in the redirect',async t=>{
 const source=await readFile(new URL('../cloud.js',import.meta.url),'utf8');
 // Inject the test client only into a private module instance.
 const moduleSource=source.replace('let client=null','let client=globalThis.registrationTestClient');
 const calls=[];
 globalThis.registrationTestClient={auth:{signUp:async args=>{calls.push(args);return {data:{session:null}};}}};
 globalThis.location={origin:'https://example.test',pathname:'/learn/'};
 t.after(()=>{delete globalThis.registrationTestClient;delete globalThis.location;});
 const {auth}=await import('data:text/javascript;base64,'+Buffer.from(moduleSource).toString('base64'));
 assert.equal((await auth.signUp('learner@example.test','unit-test-input')).session,null);
 assert.equal(calls[0].options.emailRedirectTo,'https://example.test/learn/#account');
});
