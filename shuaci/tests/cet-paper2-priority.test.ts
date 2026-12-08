import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import source from '../sources/cet/exam2-words-20261208.json';
import {initialCetState,cetStateSchema,type CetState,type CetWord,type CetAction} from '../lib/cet-model';
import {activeSession,applyCetAction,currentTask,paper2Progress,paper2Review,readingFirstQueues} from '../lib/cet-engine';
import {applyCetDelta,cetUpdateResponse} from '../lib/cet-sync';

const words:CetWord[]=source.entries.map(x=>({id:'paper2-'+x.term,term:x.term,meaning:x.meaning,pos:x.pos,variants:[],pages:x.supplemental?[]:[1],starred:false,derivative:x.supplemental}));
const at=new Date('2026-12-08T06:00:00Z');
const action=(s:CetState,fields:object):CetAction=>({id:randomUUID(),revision:1,epoch:s.epoch,...fields}) as CetAction;

test('all 24 requested forms are covered, with derived terms and actual quiz forms identified',()=>{
 assert.equal(source.entries.length,24);assert.equal(new Set(source.entries.map(x=>x.term)).size,24);
 assert.deepEqual(source.entries.filter(x=>x.supplemental).map(x=>x.term),['validation','harshly','self-regulate','undisguised']);
 assert.equal(source.entries.find(x=>x.term==='tempt')?.prompt,'tempted');
 assert(source.entries.every(x=>x.meaning&&x.contextEnglish&&x.contextChinese&&x.sourceUrl));
 assert.equal(paper2Progress(initialCetState(),words).remaining.length,24);
 const incomplete=initialCetState();assert.throws(()=>applyCetAction(incomplete,action(incomplete,{type:'start',kind:'paper2'}),words.slice(1),at),/还未准备完整/);
});

test('new priority batches keep earlier exam, 50-word and ordinary queues unchanged',()=>{
 let s=initialCetState(),clock=+at;const oldSessionId=randomUUID(),oldTaskId=randomUUID();
 s.events.push({id:randomUUID(),taskId:randomUUID(),sessionId:randomUUID(),wordId:words[0].id,skill:'reading',at:new Date(clock-86400000).toISOString(),grade:3,hintLevel:0,answer:'',independent:true,delayed:false,seconds:10,kind:'review'});
 s.stage={index:5,words:[{wordId:words[0].id,skill:'reading'}],passed:[words[0].id+'::reading'],createdAt:new Date(clock-172800000).toISOString()};
 s.sessions.push({id:oldSessionId,kind:'practice',startedAt:at.toISOString(),tasks:[{id:oldTaskId,wordId:words[0].id,skill:'reading',kind:'review'}]});
 const earlier={id:randomUUID(),kind:'practice' as const,scope:'exam-words-20261208' as const,startedAt:at.toISOString(),tasks:[{id:randomUUID(),wordId:'older-focus-word',skill:'reading' as const,kind:'check' as const}]};
 const fifty={id:randomUUID(),kind:'practice' as const,scope:'xhs-day4-20261207' as const,startedAt:at.toISOString(),tasks:[{id:randomUUID(),wordId:'older-fifty-word',skill:'reading' as const,kind:'check' as const}]};
 s.sessions.push(earlier,fifty);const old=structuredClone(s),covered=new Set<string>();
 for(const size of [10,10,4]){
  s=cetStateSchema.parse(applyCetAction(s,action(s,{type:'start',kind:'paper2'}),words,new Date(clock)));
  const session=activeSession(s,'paper2')!;assert.equal(session.tasks.length,size);assert(session.tasks.every(t=>t.skill==='reading'&&t.kind==='check'));
  assert.equal(activeSession(s,'exam')?.id,earlier.id);assert.equal(activeSession(s,'spotlight')?.id,fifty.id);assert.equal(readingFirstQueues(s),s);
  while(currentTask(s,session)){
   const task=currentTask(s,session)!;assert(!covered.has(task.wordId));covered.add(task.wordId);
   const grade=covered.size===1?1:3,request=action(s,{type:'review',sessionId:session.id,taskId:task.id,grade,hintLevel:0,answer:'',seconds:10});
   const before={revision:1,state:s},next=cetStateSchema.parse(applyCetAction(s,request,words,new Date(clock+=1000)));
   assert.deepEqual(applyCetDelta(before,cetUpdateResponse(before,{revision:2,state:next},request)),{revision:2,state:next});
   s=next;assert.equal(applyCetAction(s,request,words,new Date(clock)),s);
   if(grade===1){assert.equal(s.cards[task.wordId+'::production'],undefined);assert.equal(s.cards[task.wordId+'::spelling'],undefined);s=applyCetAction(s,action(s,{type:'lesson',sessionId:session.id,eventId:request.id}),words,new Date(clock));}
  }
 }
 assert.equal(paper2Progress(s,words).answered,24);assert(paper2Progress(s,words).complete);
 assert.deepEqual(s.stage,old.stage);for(const session of old.sessions)assert.deepEqual(s.sessions.find(x=>x.id===session.id),session);
 assert(paper2Review(s,words,new Date(clock+180000)).items.some(item=>item.weak));
 s=applyCetAction(s,action(s,{type:'start',kind:'paper2-review'}),words,new Date(clock+180000));
 assert(activeSession(s,'paper2-review'));assert.equal(paper2Progress(s,words).answered,24);
});
