import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import source from '../sources/cet/xhs-day4-20261207.json';
import {initialCetState,cetStateSchema,type CetState,type CetWord,type CetAction} from '../lib/cet-model';
import {activeSession,applyCetAction,currentTask,readingFirstQueues,spotlightProgress,spotlightReview,cetReport} from '../lib/cet-engine';
import {applyCetDelta,cetUpdateResponse} from '../lib/cet-sync';

const words:CetWord[]=source.terms.map(term=>({id:'id-'+term,term,meaning:'测试词义',pos:'n.',variants:[],pages:[1],starred:false,derivative:false}));
const at=new Date('2026-12-07T04:00:00Z');
const action=(s:CetState,fields:object):CetAction=>({id:randomUUID(),revision:1,epoch:s.epoch,...fields}) as CetAction;

test('the post contains exactly 50 unique picture terms, not an invented 300',()=>{
 assert.equal(source.terms.length,50);assert.equal(new Set(source.terms).size,50);
 assert.equal(source.terms[0],'retailer');assert.equal(source.terms.at(-1),'largely');
 assert(source.terms.includes(source.supplementalWord.term));
 assert.equal(spotlightProgress(initialCetState(),words).remaining.length,50);
 assert.equal(spotlightProgress(initialCetState(),words.slice(1)).available,false);
 const incomplete=initialCetState();assert.throws(()=>applyCetAction(incomplete,action(incomplete,{type:'start',kind:'spotlight'}),words.slice(1),at),/尚未准备完整/);
});

test('five independent reading batches preserve the old review and record real outcomes once',()=>{
 let s=initialCetState();const id=words[0].id,oldSessionId=randomUUID(),oldTaskId=randomUUID();
 s.events.push({id:randomUUID(),taskId:randomUUID(),sessionId:randomUUID(),wordId:id,skill:'reading',at:new Date(+at-86400000).toISOString(),grade:1,hintLevel:0,answer:'',independent:false,delayed:false,seconds:10,kind:'diagnostic'});
 s.sessions.push({id:oldSessionId,kind:'practice',startedAt:at.toISOString(),tasks:[{id:oldTaskId,wordId:id,skill:'reading',kind:'review'}]});
 s.stage={index:7,words:[{wordId:id,skill:'reading'}],passed:[],createdAt:new Date(+at-3600000).toISOString()};
 s=cetStateSchema.parse(s);
 const originalSession=structuredClone(s.sessions[0]),originalStage=structuredClone(s.stage),originalEvent=structuredClone(s.events[0]);
 const tested=new Set<string>();let clock=+at;
 for(let round=0;round<5;round++){
  const start=action(s,{type:'start',kind:'spotlight'});s=cetStateSchema.parse(applyCetAction(s,start,words,new Date(clock)));
  const session=activeSession(s,'spotlight')!;
  assert.equal(session.tasks.length,10);assert(session.tasks.every(t=>t.kind==='check'&&t.skill==='reading'));
  assert.equal(activeSession(s,'practice')?.id,oldSessionId);
  assert.equal(applyCetAction(s,action(s,{type:'start',kind:'spotlight'}),words,new Date(clock)),s);
  assert.equal(readingFirstQueues(s),s);
  while(currentTask(s,session)){
   const task=currentTask(s,session)!;assert(!tested.has(task.wordId));tested.add(task.wordId);
   const grade=tested.size===1?1:3;
   const request=action(s,{type:'review',sessionId:session.id,taskId:task.id,grade,hintLevel:0,answer:'',seconds:10});
   const before={revision:1,state:s};const next=cetStateSchema.parse(applyCetAction(s,request,words,new Date(clock+=1000)));
   const after={revision:2,state:next},receipt=cetUpdateResponse(before,after,request);
   assert('delta' in receipt);assert.deepEqual(applyCetDelta(before,receipt),after);
   s=next;assert.equal(applyCetAction(s,request,words,new Date(clock)),s);
   const event=s.events.at(-1)!;assert.equal(event.scope,source.id);assert.equal(event.independent,grade===3);
   if(grade===1){assert.equal(s.cards[event.wordId+'::production'],undefined);assert.equal(s.cards[event.wordId+'::spelling'],undefined);const current=s.sessions.find(x=>x.id===session.id)!;assert.equal(current.lessonEventId,event.id);s=cetStateSchema.parse(applyCetAction(s,action(s,{type:'lesson',sessionId:session.id,eventId:event.id}),words,new Date(clock)));}
   assert.deepEqual(s.stage,originalStage);assert.deepEqual(s.sessions.find(x=>x.id===oldSessionId),originalSession);
  }
 }
 assert.equal(tested.size,50);assert.equal(spotlightProgress(s,words).answered,50);assert(spotlightProgress(s,words).complete);
 assert.deepEqual(s.events[0],originalEvent);assert.equal(s.events.length,51);
 assert(cetReport(s,words,new Date(clock)).review.weak>=1);
 assert.equal(activeSession(s,'spotlight'),undefined);assert.equal(activeSession(s,'practice')?.id,oldSessionId);
 const pruned={...s,sessions:s.sessions.filter(x=>!x.scope)};
 assert.equal(spotlightProgress(cetStateSchema.parse(JSON.parse(JSON.stringify(pruned))),words).answered,50);
});

test('a separate focused review prioritizes assessed weak words without replacing either queue',()=>{
 let s=initialCetState();const oldSessionId=randomUUID(),oldTaskId=randomUUID();
 const oldWord=words[0];
 s.events.push({id:randomUUID(),taskId:randomUUID(),sessionId:randomUUID(),wordId:oldWord.id,skill:'reading',at:new Date(+at-86400000).toISOString(),grade:1,hintLevel:0,answer:'',independent:false,delayed:false,seconds:10,kind:'diagnostic'});
 s.sessions.push({id:oldSessionId,kind:'practice',startedAt:at.toISOString(),tasks:[{id:oldTaskId,wordId:oldWord.id,skill:'reading',kind:'review'}]});
 s.stage={index:7,words:[{wordId:oldWord.id,skill:'reading'}],passed:[],createdAt:new Date(+at-3600000).toISOString()};
 const oldStage=structuredClone(s.stage),oldSession=structuredClone(s.sessions[0]);
 s=applyCetAction(s,action(s,{type:'start',kind:'spotlight'}),words,at);
 const testSession=activeSession(s,'spotlight')!;
 for(const grade of [1,2,3]){
  const task=currentTask(s,testSession)!;
  const request=action(s,{type:'review',sessionId:testSession.id,taskId:task.id,grade,hintLevel:0,answer:'',seconds:10});
  s=applyCetAction(s,request,words,new Date(+at+1000));
  if(grade!==3)s=applyCetAction(s,action(s,{type:'lesson',sessionId:testSession.id,eventId:request.id}),words,new Date(+at+2000));
 }
 assert.equal(spotlightProgress(s,words).answered,3);
 assert.equal(spotlightReview(s,words,new Date(+at+3000)).available,0);
 const candidates=spotlightReview(s,words,new Date(+at+180000));
 assert(candidates.items.filter(item=>item.weak).length>=2);
 s=cetStateSchema.parse(applyCetAction(s,action(s,{type:'start',kind:'spotlight-review'}),words,new Date(+at+180000)));
 const review=activeSession(s,'spotlight-review')!;
 assert(review.tasks.length>=2);assert(review.tasks.every(task=>task.kind==='check'&&task.skill==='reading'));
 assert(candidates.items.find(item=>item.word.id===review.tasks[0].wordId)?.weak);
 assert.equal(activeSession(s,'spotlight')?.id,testSession.id);
 assert.equal(activeSession(s,'practice')?.id,oldSessionId);
 assert.deepEqual(s.stage,oldStage);assert.deepEqual(s.sessions.find(x=>x.id===oldSessionId),oldSession);
 const task=currentTask(s,review)!;
 const request=action(s,{type:'review',sessionId:review.id,taskId:task.id,grade:3,hintLevel:0,answer:'',seconds:10});
 const before={revision:1,state:s};s=cetStateSchema.parse(applyCetAction(s,request,words,new Date(+at+181000)));
 assert.equal(s.events.at(-1)?.scope,'xhs-day4-review-20261207');
 assert.equal(spotlightProgress(s,words).answered,3);
 assert.deepEqual(s.stage,oldStage);assert.deepEqual(s.sessions.find(x=>x.id===oldSessionId),oldSession);
 assert.deepEqual(applyCetDelta(before,cetUpdateResponse(before,{revision:2,state:s},request)),{revision:2,state:s});
 assert.equal(applyCetAction(s,request,words,new Date(+at+182000)),s);
});
