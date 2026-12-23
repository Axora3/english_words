import test from 'node:test';import assert from 'node:assert/strict';
import {emptyState,markLearned} from '../core.js';
import {migrateAdvanced} from '../advanced-state.js';
import {validBackup} from '../backup.js';
import {createSyncEngine,SYNC_KEYS} from '../sync.js';

const at=new Date(2026,10,17,9).getTime(),copy=x=>JSON.parse(JSON.stringify(x));
const fresh=()=>{const s=emptyState();migrateAdvanced(s);return s;};
const memoryStorage=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m};};

/** In-memory stand-in for Supabase with the same compare-and-swap semantics as push_learning_state. */
function fakeServer(){const s={row:null,backups:[],fail:false,calls:0};
 s.api={async fetchState(){s.calls++;if(s.fail)throw new TypeError('Failed to fetch');return s.row&&copy(s.row);},
  async pushState(state,base){s.calls++;if(s.fail)throw new TypeError('Failed to fetch');if(base===0){if(s.row)return {status:'conflict',revision:s.row.revision};s.row={state:copy(state),revision:1,updated_at:new Date(at).toISOString()};return {status:'ok',revision:1};}
   if(!s.row||s.row.revision!==base)return {status:'conflict',revision:s.row?.revision??null};s.row={state:copy(state),revision:base+1,updated_at:new Date(at).toISOString()};return {status:'ok',revision:s.row.revision};},
  async createBackup(state,reason){s.backups.push({state:copy(state),reason});}};
 return s;}
function device(server,initial=fresh(),opts={}){const d={state:copy(initial),storage:memoryStorage(),online:true,timers:[]};
 d.engine=createSyncEngine({api:server.api,getState:()=>d.state,applyState:x=>{d.state=x;},validate:validBackup,storage:d.storage,isOnline:()=>d.online,now:()=>at,schedule:(fn)=>{d.timers.push(fn);return d.timers.length;},cancel:()=>{},...opts});
 d.status=()=>d.engine.snapshot().status;d.change=fn=>{fn(d.state);d.engine.markDirty();};return d;}
const user={id:'u1',email:'a@example.test'};
const settle=()=>new Promise(r=>setTimeout(r,0));

test('legacy device requires explicit owner consent and preserves the local copy',async()=>{
 const server=fakeServer(),local=fresh();markLearned(local,'1',at);
 const push=server.api.pushState;let transfers=0,attempts=0;
 server.api.pushState=async(...args)=>{
  attempts++;
  if(!transfers)throw Object.assign(Error('device not active'),{code:'P0001'});
  return push(...args);
 };
 server.api.transferDevice=async owner=>{assert.equal(owner,user.id);transfers++;};
 const d=device(server,local);d.engine.setUser(user);await settle();
 await d.engine.choose('use-device');
 assert.equal(d.engine.snapshot().deviceBlocked,true);
 await d.engine.syncNow();await d.engine.transferDevice('other');
 assert.equal(attempts,1);assert.equal(transfers,0);assert.deepEqual(d.state,local);
 await d.engine.transferDevice(user.id);
 assert.equal(d.engine.snapshot().deviceBlocked,false);
 assert.equal(d.status(),'needs-choice');
 await d.engine.choose('use-device');
 assert.equal(transfers,1);assert.equal(d.status(),'synced');assert.deepEqual(server.row.state,local);
});

test('first sign-in with local progress and an empty cloud asks before uploading, then verifies',async()=>{
 const server=fakeServer(),local=fresh();markLearned(local,'1',at);const d=device(server,local);
 d.engine.setUser(user);await d.engine.syncNow();
 assert.equal(d.status(),'needs-choice');assert.equal(d.engine.snapshot().plan.kind,'upload');assert.equal(server.row,null,'nothing uploaded without consent');
 await d.engine.choose('use-device');
 assert.equal(d.status(),'synced');assert.ok(server.row.state.learned['1']);assert.equal(d.engine.snapshot().verified,true);
 assert.ok(d.engine.presyncState().learned['1'],'a local copy is kept until discarded');
});
test('a new device with no progress adopts the cloud data automatically',async()=>{
 const server=fakeServer(),cloud=fresh();markLearned(cloud,'2',at);server.row={state:cloud,revision:4,updated_at:''};
 const d=device(server);d.engine.setUser(user);await d.engine.syncNow();
 assert.equal(d.status(),'synced');assert.ok(d.state.learned['2']);assert.equal(d.engine.presyncState(),null);
});
test('when both have progress the user chooses; merge keeps both and replacing the cloud backs it up first',async()=>{
 const cloud=fresh();markLearned(cloud,'2',at);const local=fresh();markLearned(local,'1',at);
 let server=fakeServer();server.row={state:copy(cloud),revision:1,updated_at:''};let d=device(server,local);
 d.engine.setUser(user);await d.engine.syncNow();assert.equal(d.engine.snapshot().plan.kind,'choose');
 await d.engine.choose('merge');assert.deepEqual(Object.keys(server.row.state.learned).sort(),['1','2']);assert.deepEqual(Object.keys(d.state.learned).sort(),['1','2']);
 server=fakeServer();server.row={state:copy(cloud),revision:1,updated_at:''};d=device(server,local);d.engine.setUser(user);await d.engine.syncNow();
 await d.engine.choose('use-device');assert.deepEqual(Object.keys(server.row.state.learned),['1']);assert.equal(server.backups[0].reason,'before-replace');assert.ok(server.backups[0].state.learned['2']);
});
test('concurrent edits on two devices are merged without losing either change',async()=>{
 const server=fakeServer();const a=device(server),b=device(server);
 a.engine.setUser(user);await a.engine.syncNow();b.engine.setUser(user);await b.engine.syncNow();
 a.change(s=>markLearned(s,'1',at));b.change(s=>{markLearned(s,'2',at);s.favorites.push('2');});
 await a.engine.syncNow();await b.engine.syncNow();await a.engine.syncNow();
 for(const s of [server.row.state,a.state,b.state]){assert.deepEqual(Object.keys(s.learned).sort(),['1','2']);assert.deepEqual(s.favorites,['2']);}
 assert.equal(a.status(),'synced');assert.equal(b.status(),'synced');
});
test('offline changes stay local and are pushed when the connection returns',async()=>{
 const server=fakeServer(),d=device(server);d.engine.setUser(user);await d.engine.syncNow();const rev=server.row.revision;
 d.online=false;d.change(s=>markLearned(s,'3',at));await d.engine.syncNow();
 assert.equal(d.status(),'offline');assert.equal(server.row.revision,rev);assert.equal(d.engine.snapshot().dirty,true);
 d.online=true;await d.engine.syncNow();assert.equal(d.status(),'synced');assert.ok(server.row.state.learned['3']);assert.equal(d.engine.snapshot().dirty,false);
});
test('network failures are reported and retried with backoff, never dropping changes',async()=>{
 const server=fakeServer(),d=device(server);d.engine.setUser(user);await d.engine.syncNow();
 server.fail=true;d.change(s=>markLearned(s,'4',at));await d.engine.syncNow();
 assert.equal(d.status(),'offline');assert.ok(d.timers.length>0,'a retry is scheduled');assert.equal(d.engine.snapshot().dirty,true);
 server.fail=false;await d.timers.at(-1)();await settle();assert.ok(server.row.state.learned['4']);
});
test('an invalid cloud document is never applied to the device',async()=>{
 const server=fakeServer(),d=device(server);d.engine.setUser(user);await d.engine.syncNow();
 server.row={state:{version:1,learned:{'no-such':{}}},revision:9,updated_at:''};const before=copy(d.state);
 await d.engine.syncNow();assert.equal(d.status(),'error');assert.deepEqual(d.state,before);
});
test('forgetting the account link clears sync metadata but keeps learning data',async()=>{
 const server=fakeServer(),local=fresh();markLearned(local,'1',at);const d=device(server,local);d.engine.setUser(user);await d.engine.syncNow();await d.engine.choose('use-device');
 d.engine.forget();assert.equal(d.status(),'signed-out');assert.equal(d.storage.getItem(SYNC_KEYS.META),null);assert.ok(d.state.learned['1']);
});

test('late cloud reads cannot switch the signed-out device back to synced',async()=>{
 const server=fakeServer(),d=device(server),gate=Promise.withResolvers();
 server.api.fetchState=()=>gate.promise;
 d.engine.setUser(user);
 const pending=d.engine.syncNow();
 d.engine.forget();
 const other=fresh();markLearned(other,'1',at);
 gate.resolve({state:other,revision:1});
 await pending;
 assert.equal(d.status(),'signed-out');
 assert.equal(d.state.learned['1'],undefined);
 assert.equal(d.storage.getItem(SYNC_KEYS.META),null);
});

test('progress during first upload stays dirty and recovery copies follow account identity',async()=>{
 const server=fakeServer(),local=fresh(),gate=Promise.withResolvers();
 markLearned(local,'1',at);
 const d=device(server,local),send=server.api.pushState;
 server.api.pushState=async(...args)=>{await gate.promise;return send(...args);};
 d.engine.setUser(user);await d.engine.syncNow();
 const pending=d.engine.choose('use-device');
 d.change(s=>markLearned(s,'2',at));
 gate.resolve();await pending;
 assert.ok(d.engine.hasUnsynced());
 assert.equal(server.row.state.learned['2'],undefined);
 await d.engine.syncNow();assert.ok(server.row.state.learned['2']);
 d.engine.setUser({id:'u2'});await d.engine.syncNow();
 assert.equal(d.engine.presyncState(),null);
 assert.equal(d.engine.snapshot().verified,false);
});

test('a failed safety copy stops cloud replacement',async()=>{
 const server=fakeServer(),local=fresh(),remote=fresh();
 markLearned(local,'1',at);markLearned(remote,'2',at);
 server.row={state:remote,revision:1};
 const d=device(server,local);
 d.engine.setUser(user);await d.engine.syncNow();
 d.storage.setItem=()=>{throw Error('quota');};
 await d.engine.choose('use-cloud');
 assert.equal(d.status(),'error');assert.deepEqual(d.state,copy(local));
});
