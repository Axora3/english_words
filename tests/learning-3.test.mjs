import test from 'node:test';
import assert from 'node:assert/strict';
import {baseWords} from '../words.js';
import {emptyState, reviewWord} from '../core.js';
import {migrateAdvanced} from '../advanced-state.js';
import {privateLearningStore,dailyChoice,smartQueue,gameQuestion,dailyPlan,assessment,placementResult} from '../learning-3.js';
import {stories,dialogues} from '../learning-3-content.js';
import {createLearning3} from '../learning-3-ui.js';

test('stale tabs preserve unrelated notes and corrupt entries remain untouched',()=>{
 let raw;
 const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value;}};
 const first=privateLearningStore(storage),second=privateLearningStore(storage);
 assert.ok(first.save(data=>data.notes.one={text:'one'}));
 assert.ok(second.save(data=>data.notes.two={text:'two'}));
 assert.deepEqual(Object.keys(privateLearningStore(storage).read().notes),['one','two']);
 for(const change of [{notes:{one:null}},{journal:{today:{text:'ok',history:[1]}}},{drafts:{today:false}},{answers:[null]},{placement:{scores:{writing:null}}}]){
  const broken=JSON.stringify({...second.read(),...change});
  raw=broken;
  assert.equal(privateLearningStore(storage).damaged,true);
  assert.equal(first.save(data=>data.minutes=20),false);
  assert.equal(raw,broken);
 }
});

test('visual games offer distinct illustrated choices including the expected word',()=>{
 for(const mode of ['audio-art','word-art','sentence-art']){
  const q=gameQuestion([...baseWords,{id:'custom-x',word:'unknown'}],mode);
  assert.equal(q.pictures.length,4);
  assert.equal(new Set(q.options).size,4);
  assert.ok(q.options.includes(q.expected));
  assert.ok(q.pictures.every(w=>w.id!=='custom-x'));
 }
});

test('local learning records are isolated by account and failures preserve the last saved copy',()=>{
 const map=new Map();
 const storage={getItem:key=>map.get(key),setItem:(key,value)=>map.set(key,value)};
 const store=privateLearningStore(storage,'a');
 assert.ok(store.save(data=>data.notes.one={text:'<script>'}));
 assert.deepEqual(privateLearningStore(storage,'b').read().notes,{});
 assert.equal(privateLearningStore(storage,'a').read().notes.one.text,'<script>');
 storage.setItem=()=>{throw Error('quota');};
 assert.equal(store.save(data=>delete data.notes.one),false);
 assert.equal(store.read().notes.one.text,'<script>');
});

test('smart queue uses real missed words and preserves the schedule until review',()=>{
 const state=emptyState();
 migrateAdvanced(state);
 state.learned['1']={stage:1,dueAt:1,learnedAt:0};
 state.learned['2']={stage:1,dueAt:2000000,learnedAt:0};
 const prior=structuredClone(state);
 const queue=smartQueue(state,baseWords,100);
 assert.deepEqual(queue.map(item=>item.word.id),['1']);
 assert.deepEqual(state,prior);
 reviewWord(state,'1',false,100);
 assert.ok(smartQueue(state,baseWords,101)[0].reasons.includes('recent'));
 assert.ok(dailyPlan(state,baseWords,10).reduce((n,t)=>n+t.duration,0)<=10);
});

test('assessment, stories, and dialogues have usable answer keys',()=>{
 assert.equal(placementResult(assessment.map(q=>q.answer)).correct,assessment.length);
 assert.equal(placementResult([]).total,0);
 assert.equal(stories.length,9);
 for(const story of stories)assert.notEqual(story.answer,story.other);
 assert.equal(dialogues.length,12);
 assert.ok(dialogues.every(item=>item.length===7));
 assert.equal(typeof createLearning3,'function');
});

test('daily choice is stable and vocabulary game options are unique and grounded',()=>{
 const date=new Date(2026,11,9);
 assert.equal(dailyChoice(baseWords,date),dailyChoice(baseWords,new Date(2026,11,9,23)));
 for(const mode of ['match','picture']){
  const seen=[];
  for(let i=0;i<5;i++){
   const q=gameQuestion(baseWords,mode,seen);
   assert.ok(!seen.includes(q.word.id));
   seen.push(q.word.id);
   assert.equal(q.expected,mode==='match'?q.word.translation:q.word.word);
   assert.ok(q.options.includes(q.expected));
   assert.equal(q.options.length,new Set(q.options).size);
  }
 }
});

import {createLearningAssistant} from '../tools/learning-3-ai.mjs';

test('optional assistant requires consent and a server quota before sending a minimal message',async()=>{
 let calls=0;
 const config={
  provider:'test',endpoint:'https://example.invalid/v1/chat/completions',model:'test',credential:'server-only',
  reserve:async(account,limits)=>account==='allowed'&&limits.perDay===30,
  request:async(url,options)=>{
   calls++;
   assert.equal(options.redirect,'error');
   assert.equal(options.headers.Authorization,'Bearer server-only');
   assert.ok(!options.body.includes('private note'));
   return Response.json({choices:[{message:{content:'Good morning.'}}]});
  }
 };
 const suggest=createLearningAssistant(config);
 const input={task:'conversation',level:'A2',language:'mn',text:'Hello',consent:true,journal:'private note'};
 await assert.rejects(suggest('allowed',{...input,consent:false}),/consent/);
 await assert.rejects(suggest('blocked',input),/usage-limit/);
 await assert.rejects(suggest('allowed',{...input,text:'x'.repeat(3001)}),/invalid-input/);
 assert.equal(calls,0);
 assert.equal((await suggest('allowed',input)).suggestion,'Good morning.');
 assert.equal(calls,1);
 const broken=createLearningAssistant({...config,request:async()=>{throw Error('credential');}});
 await assert.rejects(broken('allowed',input),/^Error: assistant-unavailable$/);
});

import {createDevAssistant} from '../tools/learning-3-endpoint.mjs';
import {Readable} from 'node:stream';

test('development assistant checks origin and provider without exposing credentials',async()=>{
 const endpoint=createDevAssistant({EW_AI_ENABLED:'1',EW_AI_PROVIDER:'Demo',EW_AI_ENDPOINT:'https://example.invalid/api',EW_AI_MODEL:'model',EW_AI_KEY:'secret'},5173);
 async function status(origin,body,handler=endpoint){
  const req=Readable.from([Buffer.from(JSON.stringify(body))]);
  req.method='POST';
  req.headers={origin,host:'localhost:5173','content-type':'application/json','x-ew-assistant':'1'};
  return handler(req,{writeHead:code=>({end:payload=>[code,JSON.parse(payload)]})});
 }
 const local='http://localhost:5173';
 assert.deepEqual(await status(local,{task:'status'}),[200,{provider:'Demo'}]);
 assert.deepEqual(await status('https://example.invalid',{task:'status'}),[403,{}]);
 assert.deepEqual(await status(local,{task:'status'},createDevAssistant({},5173)),[404,{}]);
 assert.deepEqual(await status(local,{task:'conversation',provider:'Demo',consent:false}),[400,{}]);
 assert.deepEqual(await status(local,{task:'conversation',provider:'Another'}),[409,{}]);
});

import {studyWeek,extension} from '../learning-3.js';
import {memoryScene,storyArt} from '../visual-memory.js';

test('advanced placement is optional and cannot bypass the basic assessment',()=>{
 const base=assessment.map(q=>q.answer),extra=extension.map(q=>q.answer);
 assert.equal(placementResult(base).level,'B1');
 assert.equal(placementResult([],extra).level,'A1');
 assert.equal(placementResult(base,extra).level,'C1');
 extra[3]='wrong';assert.equal(placementResult(base,extra).level,'B2');
 extra[0]=extra[1]='wrong';assert.equal(placementResult(base,extra).level,'B1');
});
test('adaptive schedule respects focus, available time, due dates and remaining vocabulary',()=>{
 const state=emptyState(), now=new Date(2026,4,4,11);
 migrateAdvanced(state);
 state.learned['1']={stage:2,dueAt:+now-1,learnedAt:+now-100};
 state.learned['2']={stage:2,dueAt:+now+86400000,learnedAt:+now-100};
 state.reviews=[{id:'2',correct:false,at:1},{id:'2',correct:true,at:2}];
 const queue=smartQueue(state,baseWords,+now);
 assert.ok(queue.find(row=>row.word.id==='2').reasons.includes('uncertain'));
 const schedule=studyWeek(state,baseWords.slice(0,5),15,'conversation',now);
 assert.equal(schedule.length,7);
 assert.deepEqual(schedule.map(d=>d.due),[1,1,0,0,0,0,0]);
 assert.equal(schedule.reduce((n,d)=>n+d.count,0),3);
 for(const [focus,id] of [['reading','story'],['exam','grammar'],['conversation','speaking']]){
  const plan=dailyPlan(state,baseWords,5,now,focus);
  assert.equal(plan[0].id,id);
  assert.ok(plan.reduce((n,x)=>n+x.duration,0)<=5);
 }
});
test('all original words and story covers have distinct illustrations',()=>{
 const art=baseWords.map(word=>memoryScene(word)[2]);
 assert.equal(new Set(art).size,baseWords.length);
 assert.equal(new Set(stories.map((_,i)=>storyArt(i))).size,stories.length);
 assert.equal(memoryScene({id:'custom',word:'achieve'}),null);
});
test('synonyms, antonyms and spelling questions use the lesson vocabulary',()=>{
 for(const mode of ['synonym','antonym']){
  const q=gameQuestion(baseWords,mode);
  const candidates=q.word[mode+'s'];
  assert.equal(q.options.length,4);
  assert.deepEqual(q.options.filter(answer=>candidates.includes(answer)),[q.expected]);
 }
 const q=gameQuestion(baseWords,'spelling');
 assert.equal(q.cue,q.word.translation);
 assert.equal(q.expected,q.word.word);
});
