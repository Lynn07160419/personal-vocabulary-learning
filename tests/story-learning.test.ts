import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState as freshState,transition,stateSchema,cardKey,type Action} from '../lib/learning';
import {storyTasks} from '../lib/story-learning';
const initialState=()=>{const s=freshState();s.storyLearning.progress[3]={stage:2,step:0,ready:false,choice:null};return s;};
const now=new Date('2026-09-28T02:00:00Z');
const action=(a:Record<string,unknown>)=>({...a,revision:0,operationId:crypto.randomUUID()}) as Action;
const answer=(chapter=3,step=0,term='prescription',hinted=false)=>action({type:'story-answer',chapter,step,answer:term,hinted,choice:0});
test('old backup initializes stories without altering existing progress',()=>{const s=initialState();const old=JSON.parse(JSON.stringify(s));delete old.storyLearning;const migrated=stateSchema.parse(old);assert.deepEqual(migrated.words,s.words);assert.deepEqual(migrated.campus,s.campus);assert.deepEqual(migrated.storyLearning.events,[])});
test('story submission records context and persists feedback, advance requires answer',()=>{let s=initialState();assert.throws(()=>transition(s,action({type:'story-next',chapter:3,step:0}),now));const a=answer();s=transition(s,a,now);assert.equal(s.storyLearning.events.length,1);assert.equal(s.storyLearning.progress[3].ready,true);assert.equal(s.reviews[0].independent,false);assert.equal(s.reviews[0].grade,1);assert.deepEqual(transition(s,a,now),s);assert.throws(()=>transition(s,answer(),now));s=transition(s,action({type:'story-next',chapter:3,step:0}),now);assert.equal(stateSchema.parse(JSON.parse(JSON.stringify(s))).storyLearning.progress[3].step,1);});
test('new-word cap preserves encounters without scheduling; paused cards stay paused',()=>{let s=initialState();s.settings.newLimit=0;s=transition(s,answer(),now);assert.equal(s.storyLearning.events.length,1);assert.equal(s.reviews.length,0);assert.equal(s.storyLearning.events[0].scheduled,false);});
test('due correct answer updates spelling, hinted answer does not count independently',()=>{for(const hinted of [false,true]){let s=initialState();const w=s.words.find(w=>w.term==='prescription')!;s.introduced[w.id]='2026-09-25T00:00:00Z';s=transition(s,answer(3,0,'prescription',hinted),now);assert.equal(s.reviews[0].independent,!hinted);assert.equal(s.cards[cardKey(w.id,'spelling')].card.reps,1);}});
test('all chapters have three valid tasks and all task words exist',()=>{const s=initialState();for(const tasks of Object.values(storyTasks)){assert.equal(tasks.length,3);for(const task of tasks)assert(s.words.some(w=>w.term===task.term));}});
test('multiple choice records encounter without altering spelling schedule',()=>{const s=initialState();s.storyLearning.progress[3].stage=1;const result=transition(s,{...answer(),mode:'choice'} as Action,now);assert.equal(result.storyLearning.events[0].mode,'choice');assert.equal(result.storyLearning.events[0].correct,true);assert.equal(result.storyLearning.events[0].scheduled,false);assert.deepEqual(result.cards,s.cards);assert.deepEqual(result.reviews,s.reviews);});

test('continuous story revisits all words across nine scenes and survives resume',()=>{
 for(const chapter of Object.keys(storyTasks).map(Number)){
 let s=freshState();const tasks=storyTasks[chapter];
 assert.throws(()=>transition(s,{...answer(chapter,0,tasks[0].term),mode:'spelling'} as Action,now));
 for(const [stage,mode] of ['meaning','choice','spelling'].entries()){
  for(const [step,task] of tasks.entries()){
   const a={...answer(chapter,step,task.term),mode} as Action;
   s=transition(s,a,now);
   assert.equal(s.storyLearning.progress[chapter].stage,stage);
   assert.equal(s.storyLearning.progress[chapter].step,step);
   assert.equal(s.storyLearning.progress[chapter].flow,'story');
   assert.ok(s.storyLearning.events.at(-1)!.sentence.includes(task.term));
   assert.deepEqual(transition(s,a,now),s);
   s=stateSchema.parse(JSON.parse(JSON.stringify(s)));
   s=transition(s,action({type:'story-next',chapter,step}),now);
  }
 }
 assert.equal(s.storyLearning.progress[chapter].step,3);
 assert.equal(s.storyLearning.events.length,9);
 assert.deepEqual(s.storyLearning.events.map(e=>e.term),[...tasks,...tasks,...tasks].map(t=>t.term));
 assert.equal(s.reviews.length,3);
 assert.ok(s.reviews.every(r=>!r.independent));
 const priorEvents=s.storyLearning.events;
 s=transition(s,action({type:'story-restart',chapter}),now);
 assert.equal(s.storyLearning.progress[chapter].flow,'story');
 assert.equal(s.storyLearning.progress[chapter].step,0);
 assert.deepEqual(s.storyLearning.events,priorEvents);
 }
});
test('legacy serial progress continues without silently skipping a word',()=>{
 let s=freshState();s.storyLearning.progress[3]={stage:0,step:0,ready:false,choice:null};
 for(const mode of ['meaning','choice','spelling']){
  s=transition(s,{...answer(),mode} as Action,now);
  s=transition(s,action({type:'story-next',chapter:3,step:0}),now);
 }
 assert.equal(s.storyLearning.progress[3].step,1);
 assert.equal(s.storyLearning.progress[3].stage,0);
});
