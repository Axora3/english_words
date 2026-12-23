import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyState, markLearned } from '../core.js';
import { migrateAdvanced } from '../advanced-state.js';
import { mergeStates } from '../merge.js';
import { xpEvents, rewardSummary, availableAvatars } from '../gamification.js';

const time = Date.parse('2026-12-09T00:30:00Z');
const fresh = () => {
 const state = emptyState();
 migrateAdvanced(state);
 return state;
};

test('recorded events award XP once per qualifying action or review window', () => {
 const state = fresh();
 markLearned(state, '1', time);
 state.reviews.push({id:'1', at:time, correct:false}, {id:'1', at:time+1, correct:true}, {id:'1', at:time+2, correct:true});
 state.grammar = {completed: {a1: {at:time}}};
 state.advanced.practice.push(
  {id:'p1', wordId:'1', mode:'meaning-match', at:time, correct:true},
  {id:'p2', wordId:'1', mode:'meaning-match', at:time+5, correct:true},
  {id:'p3', wordId:'1', mode:'writing', at:time, correct:false}
 );
 state.tests.push(
  {finishedAt:time, questions:[{}], answers:[{correct:false}]},
  {finishedAt:time+1, questions:[{}], answers:[{correct:true}]},
  {finishedAt:time+86400000, questions:[{}], answers:[]}
 );
 state.advanced.challenges['2026-12-09'] = {points:10, claimedAt:time};
 state.advanced.challenges['2026-12-10'] = {points:10, claimedAt:null};
 assert.equal(xpEvents(state).length,6);
 assert.deepEqual(rewardSummary(state),{xp:95, level:2, progress:45, target:50});
 assert.deepEqual(xpEvents(structuredClone(state)),xpEvents(state));
});

test('parallel offline devices converge without duplicate XP for merged actions', () => {
 const base=fresh(), first=fresh(), second=fresh();
 markLearned(first,'1',time);
 markLearned(second,'1',time+100);
 for (const [i,state] of [first,second].entries()) {
  state.reviews.push({id:'1',at:time+i,correct:true});
  state.advanced.practice.push({id:'practice-'+i,questionId:'exercise-'+i,mode:'meaning-match',wordId:'1',at:time+i,answer:'1',expected:'1',correct:true});
  state.advanced.challenges['2026-12-09']={kind:'learn',target:1,points:10,claimedAt:time+i};
 }
 const merged=mergeStates(base,first,second);
 assert.equal(rewardSummary(merged).xp,40);
 assert.equal(new Set(xpEvents(merged).map(x=>x.key)).size,4);
 assert.equal(rewardSummary(fresh()).level,1);
});

test('rabbit avatar choices follow saved achievements', () => {
 const state=fresh();
 assert.deepEqual(availableAvatars(state),['welcome']);
 state.advanced.achievements['words-1']=time;
 state.advanced.achievements['listening-50']=time;
 assert.deepEqual(availableAvatars(state),['welcome','reading','headphones']);
});

test('the same story completed offline on two devices yields one reward after sync',()=>{
 const first=fresh(),second=fresh();
 first.advanced.stories={'0':time+10};
 second.advanced.stories={'0':time};
 const merged=mergeStates(fresh(),first,second);
 assert.deepEqual(xpEvents(merged),[{key:'story:0',at:time,xp:20}]);
});
