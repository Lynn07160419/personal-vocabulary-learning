import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,transition,stateSchema,queue,type Action} from '../lib/learning';
import {initialCampus,advanceCampus,campusReport,campusWords,type CampusEvent} from '../lib/campus';
const act=(event:CampusEvent)=>({type:'campus',event,revision:0,operationId:crypto.randomUUID()}) as Action;
test('story choices preserve cards, reviews and new-word quota; old backups initialize story',()=>{
 let s=initialState();const baseline=structuredClone(s);s=transition(s,act({kind:'accept',approach:'voices'}));
 for(const place of ['dorm','library'] as const){s=transition(s,act({kind:'visit',place}));s=transition(s,act({kind:'collect'}));}
 s=transition(s,act({kind:'desk'}));s=transition(s,act({kind:'publish',lead:'careful',evidence:['survey'],budget:'followup',reply:'We need more evidence.'}));
 assert.equal(s.campus.step,'done');assert.ok(s.campus.publishedAt);assert.deepEqual(s.cards,baseline.cards);assert.deepEqual(s.reviews,baseline.reviews);assert.deepEqual(s.introduced,baseline.introduced);
 assert.deepEqual(stateSchema.parse(JSON.parse(JSON.stringify(s))),s);const old=JSON.parse(JSON.stringify(baseline));delete old.campus;assert.deepEqual(stateSchema.parse(old).campus,initialCampus());
 assert.notEqual(campusReport(s.campus).ending,campusReport({...s.campus,budget:'quiet'}).ending);
});
test('cannot jump to report or cite unseen evidence; revisiting does not duplicate notes',()=>{
 let s=initialCampus();assert.throws(()=>advanceCampus(s,{kind:'desk'}));s=advanceCampus(s,{kind:'accept',approach:'numbers'});
 for(const place of ['dorm','dorm','cafe'] as const){s=advanceCampus(s,{kind:'visit',place});s=advanceCampus(s,{kind:'collect'});}
 assert.deepEqual(s.visited,['dorm','cafe']);s=advanceCampus(s,{kind:'desk'});
 assert.throws(()=>advanceCampus(s,{kind:'publish',lead:'headline',evidence:['survey'],budget:'quiet',reply:''}));
 s=advanceCampus(s,{kind:'publish',lead:'headline',evidence:['rumor'],budget:'quiet',reply:''});assert.match(campusReport(s).sources[0],/尚待核实/);
 assert.equal(advanceCampus(s,{kind:'edit'}).step,'desk');assert.throws(()=>advanceCampus(s,{kind:'collect'}));
 let noDorm=advanceCampus(initialCampus(),{kind:'accept',approach:'numbers'});
 for(const place of ['library','cafe'] as const){noDorm=advanceCampus(noDorm,{kind:'visit',place});noDorm=advanceCampus(noDorm,{kind:'collect'});}
 noDorm=advanceCampus(noDorm,{kind:'desk'});assert.throws(()=>advanceCampus(noDorm,{kind:'publish',lead:'careful',evidence:['interview'],budget:'quiet',reply:''}));
});
test('all story words exist and targeted queue respects global new-word cap',()=>{
 let s=initialState();const now=new Date();for(const term of Object.keys(campusWords))assert.ok(s.words.some(w=>w.term===term));
 for(const word of s.words.slice(0,5))s=transition(s,{type:'introduce',wordId:word.id,operationId:crypto.randomUUID(),revision:0},now);
 const storyQueue=queue({...s,words:s.words.filter(w=>Object.keys(campusWords).includes(w.term))},'all',now);
 assert.equal(storyQueue.filter(t=>t.fresh).length,0);
});
