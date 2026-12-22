import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlayback, englishVoices } from '../playback.js';

test('speech starts only on the engine event and ignores stale utterance callbacks', () => {
 const events=[], spoken=[];
 let cancelled=0, starts=0;
 const voice={lang:'en-US',voiceURI:'en-us',localService:true};
 const playback=createPlayback({
  synthesizer:{getVoices:()=>[voice],speak:utterance=>spoken.push(utterance),cancel:()=>cancelled++},
  Utterance:class {constructor(text){this.text=text;}},
  onChange:state=>events.push(state)
 });
 playback.speak('first',{source:'r-audio:0',onStarted:()=>starts++});
 const stale=spoken[0].onstart;
 assert.equal(events.at(-1).status,'loading');
 assert.equal(starts,0);
 playback.speak('second',{source:'r-audio:1',rate:.6,voiceURI:'en-us',onStarted:()=>starts++});
 stale();
 assert.equal(starts,0);
 assert.equal(spoken[1].voice,voice);
 assert.equal(spoken[1].rate,.6);
 spoken[1].onstart();
 assert.equal(starts,1);
 assert.deepEqual(playback.snapshot(),{status:'playing',source:'r-audio:1'});
 spoken[1].onend();
 assert.deepEqual(playback.snapshot(),{status:'idle',source:null});
 playback.stop();
 assert.ok(cancelled>=2);
});

test('missing local English voices and engine errors report distinct playback states', () => {
 const events=[], spoken=[];
 let voices=[{lang:'en-US',localService:false},{lang:'fr-FR',localService:true}];
 assert.deepEqual(englishVoices({getVoices:()=>voices}),[]);
 const playback=createPlayback({
  synthesizer:{getVoices:()=>voices,speak:utterance=>spoken.push(utterance),cancel(){}},
  Utterance:class {},onChange:state=>events.push(state)
 });
 playback.speak('example');
 assert.equal(events.at(-1).status,'unavailable');
 assert.equal(spoken.length,0);
 voices=[{lang:'en-CA',localService:true}];
 playback.speak('example');
 spoken[0].onerror({error:'synthesis-failed'});
 assert.equal(events.at(-1).status,'error');
});
