import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyState} from '../core.js';
import {changeHome,freshHome,layout,moodAfter,readHome,wallet,worldProgress} from '../rabbit-world.js';
import {createRabbitUI} from '../rabbit-world-ui.js';
import {startGrammar} from '../grammar.js';
import {collectSeason} from '../rabbit-world.js';
import {dressed} from '../rabbit-world-art.js';

test('companion events render the expected pose and ignore stale media completions',()=>{
 const events={
  APP_OPENED:'welcome',LESSON_STARTED:'reading',WRITING_STARTED:'writing',MIC_STARTED:'speaking',
  AUDIO_STARTED:'listening',ANSWER_CORRECT:'happy',ANSWER_INCORRECT:'thinking',IDLE_TIMEOUT:'sleeping',
  USER_RETURNED:'welcome',BATTLE_STARTED:'excited',BATTLE_WON:'trophy',BATTLE_LOST:'thinking',
  LEVEL_UP:'level-up',LESSON_COMPLETED:'celebrating'
 };
 for(const [event,expected] of Object.entries(events)){
  const pose=moodAfter('idle',event);
  assert.equal(pose,expected);
  assert.ok(dressed(pose,freshHome().wear,true).includes('data-mood="'+expected+'"'));
 }
 assert.equal(moodAfter('speaking','AUDIO_ENDED'),'speaking');
 assert.equal(moodAfter('listening','MIC_STOPPED'),'listening');
 assert.equal(moodAfter('listening','AUDIO_ENDED'),'idle');
});

test('invalid purchase receipts, duplicate equipment and impossible room layouts cannot load',()=>{
 const home=freshHome(),state=learner(4);
 for(const item of ['scarf','plant'])assert.ok(changeHome(home,state,'buy',item));
 assert.ok(changeHome(home,state,'place','plant'));
 assert.ok(changeHome(home,state,'wear','scarf'));
 assert.deepEqual(readHome(JSON.stringify(home)),home);
 for(const edit of [
  h=>h.wear.push('scarf'), h=>h.receipts.plant.id='unrelated', h=>h.scene='unknown',
  h=>h.layouts.study.items.push(null), h=>h.layouts.garden=h.layouts.study,
  h=>h.layouts.library=layout(h,'library')
 ]){
  const copy=structuredClone(home);
  edit(copy);
  assert.throws(()=>readHome(JSON.stringify(copy)),/storage/);
 }
});

test('seasonal rewards survive rollover, reject shop bypass and cannot be claimed twice',()=>{
 const home=freshHome(),state=learner(1);
 assert.equal(changeHome(home,state,'buy','cape0'),false);
 assert.ok(collectSeason(home,0));
 assert.equal(collectSeason(home,0),false);
 assert.ok(collectSeason(home,1));
 assert.ok(changeHome(home,state,'wear','cape0'));
 assert.ok(changeHome(home,state,'wear','cape1'));
 assert.deepEqual(home.wear,['cape1']);
 assert.ok(changeHome(home,state,'place','charm0'));
 assert.equal(wallet(home,state).coins,2);
 assert.deepEqual(readHome(JSON.stringify(home)),home);
});

function learner(count){
 const state=emptyState();
 for(let i=1;i<=count;i++)state.learned[i]={learnedAt:100+i};
 return state;
}
test('earned coins pay for one item once without spending learning XP',()=>{
 const state=learner(1),home=freshHome();
 assert.equal(changeHome(home,state,'buy','hat'),false);
 assert.equal(changeHome(home,state,'wear','scarf'),false);
 assert.equal(changeHome(home,state,'buy','scarf'),true);
 assert.equal(changeHome(home,state,'buy','scarf'),false);
 assert.equal(changeHome(home,state,'wear','scarf'),true);
 assert.deepEqual(wallet(home,state),{xp:10,coins:0});
 assert.deepEqual(readHome(JSON.stringify(home)),home);
});
test('house upgrades require XP, placement requires ownership and unlocked rooms',()=>{
 const home=freshHome(),state=learner(12);
 assert.equal(changeHome(home,learner(1),'upgrade','1'),false);
 assert.equal(changeHome(home,state,'buy','books'),false);
 assert.equal(changeHome(home,state,'upgrade','1'),true);
 assert.equal(changeHome(home,state,'upgrade','1'),false);
 assert.equal(changeHome(home,state,'place','books'),false);
 assert.equal(changeHome(home,state,'buy','books'),true);
 assert.equal(changeHome(home,state,'place','books'),true);
 assert.equal(changeHome(home,state,'place','books',{room:'library'}),false);
 assert.equal(changeHome(home,state,'place','books',{room:'bed',slot:1}),true);
 assert.equal(layout(home,'study').items[0],null);
 assert.equal(layout(home,'bed').items[1],'books');
 assert.deepEqual(readHome(JSON.stringify(home)),home);
});
test('world map uses the current weekly grammar gate and recorded learning events',()=>{
 const state=learner(1),now=new Date(2026,3,5);
 startGrammar(state,now);
 const worlds=worldProgress(state,now);
 assert.equal(worlds.length,5);
 assert.equal(worlds.flatMap(w=>w.nodes).length,100);
 assert.equal(worlds.flatMap(w=>w.nodes).filter(node=>!node.locked).length,1);
 assert.equal(worlds.reduce((n,w)=>n+w.learned,0),1);
 assert.equal(moodAfter('speaking','AUDIO_ENDED'),'speaking');
 assert.equal(moodAfter('speaking','MIC_STOPPED'),'idle');
});
test('all rabbit pages render in both languages and escape stored names',()=>{
 const home=freshHome();
 home.name='<b>Guest</b>';
 globalThis.localStorage={getItem:()=>JSON.stringify(home)};
 try{
  for(const language of ['en','mn']){
   const ui=createRabbitUI({state:()=>learner(2),lang:()=>language});
   for(const route of ['world','rabbit','house','house-upgrade','rabbit-room','inventory','rabbit-shop']){
    const html=ui.view(route);
    assert.match(html,/rw-nav/);
    assert.doesNotMatch(html,/<b>Guest|undefined|NaN/);
   }
  }
 }finally{delete globalThis.localStorage;}
});
