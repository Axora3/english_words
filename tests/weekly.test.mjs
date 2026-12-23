import {test} from 'node:test';
import assert from 'node:assert/strict';
import {period,weekSummary,milestones} from '../weekly.js';
import {emptyState} from '../core.js';
import {migrateAdvanced} from '../advanced-state.js';

const zone='Asia/Ulaanbaatar';
const monday=Date.parse('2026-03-01T16:00:00Z');
test('weekly weak words include unique missed test items, listening games count, future awards wait',()=>{
 const state=emptyState();
 migrateAdvanced(state);
 state.tests=[{finishedAt:monday,questions:[{id:'1'},{id:'2'}],answers:[{correct:false},{correct:false}]}];
 state.advanced.practice=[{at:monday,mode:'game-audio-art',correct:false,wordId:'2'}];
 const {current}=weekSummary(state,monday,zone);
 assert.equal(current.weak,2);
 assert.equal(current.listening,1);
 for(let i=0;i<5;i++)state.learned[i]={learnedAt:monday+i};
 assert.deepEqual(milestones(state,monday),[]);
 assert.deepEqual(milestones(state,monday+4),[{n:5,at:monday+4}]);
});
test('Ulaanbaatar weekly totals include local Monday midnight and exclude future activity',()=>{
 const state=emptyState();
 migrateAdvanced(state);
 state.learned={one:{learnedAt:monday-1},two:{learnedAt:monday},three:{learnedAt:monday+1}};
 state.reviews=[{at:monday,correct:true},{at:monday,correct:false}];
 const report=weekSummary(state,monday,zone);
 assert.equal(report.week,'2026-03-02');
 assert.equal(report.current.learned,1);
 assert.equal(report.previous.learned,1);
 assert.equal(report.previous.accuracy,'—');
 assert.equal(report.current.accuracy,'50%');
 assert.equal(period(monday,'UTC').monday,period(monday-1,zone).monday);
});
test('winter badge spans New Year and certificates use actual milestone dates',()=>{
 assert.equal(period(Date.UTC(2026,11,31),zone).season,period(Date.UTC(2027,0,1),zone).season);
 const learned={};
 for(let i=4;i>0;i--)learned[i]={learnedAt:i};
 assert.deepEqual(milestones({learned}),[]);
 learned.last={learnedAt:5};
 assert.deepEqual(milestones({learned}),[{n:5,at:5}]);
});
