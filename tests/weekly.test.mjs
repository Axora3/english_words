import {test} from 'node:test';
import assert from 'node:assert/strict';
import {period,weekSummary,milestones} from '../weekly.js';
import {emptyState} from '../core.js';
import {migrateAdvanced} from '../advanced-state.js';

const zone='Asia/Ulaanbaatar';
const monday=Date.parse('2026-03-01T16:00:00Z');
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
