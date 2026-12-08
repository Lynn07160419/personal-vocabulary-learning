import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import source from '../sources/cet/exam-words-20261208.json';
import {initialCetState,cetStateSchema,type CetState,type CetWord,type CetAction} from '../lib/cet-model';
import {activeSession,applyCetAction,currentTask,examProgress,examReview,readingFirstQueues} from '../lib/cet-engine';
import {applyCetDelta,cetUpdateResponse} from '../lib/cet-sync';

const words:CetWord[]=source.entries.map(item=>({id:'exam-'+item.term,term:item.term,meaning:item.meaning,pos:item.pos,variants:[],pages:item.supplemental?[]:[1],starred:false,derivative:false}));
const at=new Date('2026-12-08T04:00:00Z');
const action=(s:CetState,fields:object):CetAction=>({id:randomUUID(),revision:1,epoch:s.epoch,...fields}) as CetAction;

test('requested items have contexts, the phrase stays intact, and the inflection shares its lemma',()=>{
 assert.equal(source.entries.length,10);assert.equal(new Set(source.entries.map(x=>x.term)).size,10);
 assert.deepEqual(source.entries.filter(x=>x.supplemental).map(x=>x.term),['polarization','look away from']);
 assert.equal(source.entries.find(x=>x.term==='anticipate')?.prompt,'anticipated');
 assert(source.entries.every(x=>x.meaning&&x.contextEnglish&&x.contextChinese&&x.sourceUrl));
 assert.equal(examProgress(initialCetState(),words).remaining.length,10);
 const incomplete=initialCetState();assert.throws(()=>applyCetAction(incomplete,action(incomplete,{type:'start',kind:'exam'}),words.slice(1),at),/还未准备完整/);
});

test('priority queue shares cards, records actual grades once, and leaves all existing queues and stage intact',()=>{
 let s=initialCetState(),clock=+at;const oldId=randomUUID(),oldTask=randomUUID();
 s.events.push({id:randomUUID(),taskId:randomUUID(),sessionId:randomUUID(),wordId:words[0].id,skill:'reading',at:new Date(clock-86400000).toISOString(),grade:3,hintLevel:0,answer:'',independent:true,delayed:false,seconds:10,kind:'review'});
 s.stage={index:5,words:[{wordId:words[0].id,skill:'reading'}],passed:[words[0].id+'::reading'],createdAt:new Date(clock-172800000).toISOString()};
 s.sessions.push({id:oldId,kind:'practice',startedAt:at.toISOString(),tasks:[{id:oldTask,wordId:words[0].id,skill:'reading',kind:'review'}]});
 const original=structuredClone(s),start=action(s,{type:'start',kind:'exam'});
 s=cetStateSchema.parse(applyCetAction(s,start,words,new Date(clock)));
 const session=activeSession(s,'exam')!;
 assert.equal(session.tasks.length,10);assert.equal(new Set(session.tasks.map(t=>t.wordId)).size,10);
 assert(session.tasks.every(t=>t.skill==='reading'&&t.kind==='check'));
 assert.deepEqual(s.events,original.events);assert.deepEqual(s.stage,original.stage);
 assert.deepEqual(s.sessions.find(x=>x.id===oldId),original.sessions[0]);assert.equal(readingFirstQueues(s),s);
 for(let index=0;index<10;index++){
  const task=currentTask(s,session)!;const grade=index===0?1:3;
  const req=action(s,{type:'review',sessionId:session.id,taskId:task.id,grade,hintLevel:0,answer:'',seconds:10});
  const before={revision:1,state:s};const after=cetStateSchema.parse(applyCetAction(s,req,words,new Date(clock+=1000)));
  assert.deepEqual(applyCetDelta(before,cetUpdateResponse(before,{revision:2,state:after},req)),{revision:2,state:after});
  s=after;assert.equal(applyCetAction(s,req,words,new Date(clock)),s);
  if(grade===1){assert.equal(s.cards[task.wordId+'::production'],undefined);assert.equal(s.cards[task.wordId+'::spelling'],undefined);s=applyCetAction(s,action(s,{type:'lesson',sessionId:session.id,eventId:req.id}),words,new Date(clock));}
 }
 assert.equal(examProgress(s,words).answered,10);assert(examProgress(s,words).complete);
 assert.deepEqual(s.stage,original.stage);assert.deepEqual(s.sessions.find(x=>x.id===oldId),original.sessions[0]);
 assert(examReview(s,words,new Date(clock+180000)).items.some(x=>x.weak));
 s=applyCetAction(s,action(s,{type:'start',kind:'exam-review'}),words,new Date(clock+180000));
 assert(activeSession(s,'exam-review'));assert.equal(examProgress(s,words).answered,10);
 assert.equal(activeSession(s,'practice')?.id,oldId);
});
