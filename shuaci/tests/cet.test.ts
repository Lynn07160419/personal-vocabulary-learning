import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {initialCetState,cetSkills,cetStateSchema,type CetWord,type CetState,type CetAction} from '../lib/cet-model';
import {makeSession,applyCetAction,currentTask,capability,cetReport,shanghaiDay,readingFirstQueues,stageProgress,stageSize,reconcileStagePasses} from '../lib/cet-engine';
const words:CetWord[]=Array.from({length:120},(_,i)=>({id:String(i),term:'word'+i,meaning:'测试意义'+i,pos:'n.',variants:[],pages:[21],starred:i%2===0,derivative:false,frequency:i}));
const at=new Date('2026-11-23T01:00:00Z');
const action=(s:CetState,props:object)=>({id:randomUUID(),epoch:s.epoch,revision:1,...props}) as CetAction;
function answer(s:CetState,grade=3,hintLevel=0,now=at){const session=s.sessions.at(-1)!,task=currentTask(s,session)!;let next=applyCetAction(s,action(s,{type:'review',sessionId:session.id,taskId:task.id,grade,hintLevel,answer:words.find(w=>w.id===task.wordId)!.term,seconds:20}),words,now);const lesson=next.sessions.find(x=>x.id===session.id)?.lessonEventId;if(lesson)next=applyCetAction(next,action(next,{type:'lesson',sessionId:session.id,eventId:lesson}),words,now);return next;}
test('full assessment uses batches of ten without a sixty-word cutoff',()=>{
 const s=initialCetState(),session=makeSession(s,words,'diagnostic',at);assert.equal(session.tasks.length,10);assert.equal(new Set(session.tasks.map(x=>x.wordId)).size,10);assert(session.tasks.every(t=>t.skill==='reading'));
 const report=cetReport(s,words,at);assert.equal(report.unknown,360);assert.equal(report.days,19);assert.equal(report.remainingMinutes,1140);assert.equal(shanghaiDay(new Date('2026-11-22T17:00:00Z')),'2026-11-23');
});
test('assessment resume, answer idempotency and task concurrency',()=>{
 let s=initialCetState();s=applyCetAction(s,action(s,{type:'start',kind:'diagnostic'}),words,at);const session=s.sessions[0],task=session.tasks[0],a=action(s,{type:'review',sessionId:session.id,taskId:task.id,grade:3,hintLevel:0,answer:words.find(w=>w.id===task.wordId)!.term,seconds:20});
 s=applyCetAction(s,a,words,at);assert.equal(s.events.length,1);assert.equal(applyCetAction(s,a,words,at),s);
 assert.throws(()=>applyCetAction(s,{...a,id:randomUUID()},words,at),/另一个页面/);const next=applyCetAction(s,action(s,{type:'start',kind:'diagnostic'}),words,at);assert.equal(next.sessions[0].id,session.id);assert.equal(next.events.length,1);assert.equal(currentTask(next,session)?.id,session.tasks[1].id);
 assert.throws(()=>applyCetAction(next,{...a,id:randomUUID(),epoch:randomUUID()},words,at),/数据已恢复/);
});
test('spelling uses exact listed variants, hints negate independent recall and skills remain independent',()=>{
 const w={...words[0],term:'analyze',variants:['analyse']};const input=[w];let s=initialCetState();s.sessions=[makeSession(s,input,'diagnostic',at)];s=applyCetAction(s,action(s,{type:'review',sessionId:s.sessions[0].id,taskId:s.sessions[0].tasks[0].id,grade:3,hintLevel:0,answer:'分析',seconds:15}),input,at);const reading=structuredClone(s.cards[w.id+'::reading']);const id=randomUUID(),taskId=randomUUID();s.sessions.push({id,kind:'practice',startedAt:at.toISOString(),tasks:[{id:taskId,wordId:w.id,skill:'spelling',kind:'new'}]});
 const good=applyCetAction(s,action(s,{type:'review',sessionId:id,taskId,grade:3,hintLevel:0,answer:'analyse',seconds:15}),input,at);assert(good.events.at(-1)!.independent);assert.deepEqual(good.cards[w.id+'::reading'],reading);
 const wrong=applyCetAction(s,action(s,{type:'review',sessionId:id,taskId,grade:3,hintLevel:0,answer:'analize',seconds:15}),input,at);assert.equal(wrong.events.at(-1)!.grade,1);
 const hint=applyCetAction(s,action(s,{type:'review',sessionId:id,taskId,grade:3,hintLevel:1,answer:'analyse',seconds:15}),input,at);assert.equal(hint.events.at(-1)!.grade,1);assert(!hint.events.at(-1)!.independent);
});
test('short-term correct answers are not treated as retained; failures restart consolidation evidence',()=>{
 const e={id:randomUUID(),taskId:randomUUID(),sessionId:randomUUID(),wordId:'0',skill:'reading' as const,at:at.toISOString(),grade:3,hintLevel:0,answer:'',independent:true,delayed:false,seconds:20,kind:'review' as const};
 assert.equal(capability([]),'unknown');assert.equal(capability([e]),'confirm');assert.equal(capability([e,{...e,at:'2026-11-23T04:00:00Z'}]),'confirm');assert.equal(capability([e,{...e,at:'2026-11-24T02:00:00Z',delayed:true}]),'retained');assert.equal(capability([e,{...e,grade:1,independent:false}]),'weak');
});
test('assessment and review stay separate, immediate re-exposure is blocked and workload estimates adapt',()=>{
 let s=initialCetState();s=applyCetAction(s,action(s,{type:'start',kind:'diagnostic'}),words,at);s=answer(s,1);const failed=s.events[0].wordId;
 const next=makeSession(s,words,'practice',at);assert(!next.tasks.some(t=>t.wordId===failed));assert.equal(new Set(next.tasks.map(t=>t.wordId)).size,next.tasks.length);
 const later=makeSession(s,words,'practice',new Date(+at+130000));assert(later.tasks.some(t=>t.wordId===failed));assert(later.tasks.every(t=>t.kind==='review'));assert(later.tasks.every(t=>s.events.some(e=>e.wordId===t.wordId&&e.skill===t.skill)));
 const normal=cetReport(s,words,at).newWordCap;s.settings.feedback='hard';assert(cetReport(s,words,at).newWordCap<normal);
 for(let i=0;i<100;i++)s.cards[i+'::reading']={due:at.toISOString(),stability:1,difficulty:1,elapsed_days:0,scheduled_days:0,reps:1,lapses:0,learning_steps:0,state:1};s.settings.dailyMinutes=10;assert.equal(cetReport(s,words,at).newWordCap,0);
});
test('words lacking verified meaning never enter assessment or grading queues',()=>{const session=makeSession(initialCetState(),words.map(w=>w.id==='1'?{...w,meaning:''}:w),'diagnostic',at);assert(!session.tasks.some(t=>t.wordId==='1'));});

for(const [grade,hint] of [[1,0],[2,0],[3,1]])test(`reading grade ${grade}, hint ${hint}: defer production and spelling without inventing results`,()=>{
 let s=initialCetState();s.sessions=[makeSession(s,words.slice(0,1),'diagnostic',at)];s=answer(s,grade,hint);
 const wordId=s.events[0].wordId,report=cetReport(s,words.slice(0,1),at),practice=makeSession(s,words.slice(0,1),'practice',new Date(+at+130000));
 assert.equal(report.diagnosticDone,true);assert.equal(report.skills.production.unknown,1);assert.equal(report.skills.spelling.unknown,1);
 assert.equal(s.events.length,1);assert.deepEqual(Object.keys(s.cards),[wordId+'::reading']);assert(practice.tasks.length>0);assert(practice.tasks.every(t=>t.skill==='reading'));
});
test('independent meaning recall unlocks advanced skills after spacing; a later lapse closes the gate again',()=>{
 let s=initialCetState();s.sessions=[makeSession(s,words.slice(0,1),'diagnostic',at)];s=answer(s);
 const wordId=s.events[0].wordId;assert.equal(makeSession(s,words.slice(0,1),'practice',at).tasks.length,0);
 // Avoid a due reading review masking the advanced screening candidate in this test.
 s.cards[wordId+'::reading'].due=new Date(+at+86400000).toISOString();
 const advanced=makeSession(s,words.slice(0,1),'diagnostic',new Date(+at+130000));assert.equal(advanced.tasks[0].skill,'production');
 s.sessions.push({id:randomUUID(),kind:'practice',startedAt:at.toISOString(),tasks:[{id:randomUUID(),wordId,skill:'reading',kind:'review'}]});s=answer(s,2,0,new Date(+at+86400000));
 s.sessions.push({...advanced,kind:'practice',assessment:undefined,tasks:advanced.tasks.map(t=>({...t,kind:'review'}))});const migrated=readingFirstQueues(s);assert.equal(migrated.sessions.at(-1)!.tasks[0].skill,'reading');assert.notEqual(migrated.sessions.at(-1)!.tasks[0].id,advanced.tasks[0].id);assert.deepEqual(migrated.events,s.events);assert.deepEqual(migrated.cards,s.cards);
});
test('legacy unfinished diagnostic preserves completed scores, cards, sample and answered task IDs',()=>{
 let s=initialCetState();s.sessions=[makeSession(s,words,'diagnostic',at)];s=answer(s);
 delete s.sessions[0].assessment;s.sessions[0].tasks=s.sessions[0].tasks.map((t,i)=>i?{...t,skill:cetSkills[i%3]}:t);
 const before=structuredClone(s),migrated=readingFirstQueues(s);
 assert.deepEqual(s,before);assert.deepEqual(migrated.events,s.events);assert.deepEqual(migrated.cards,s.cards);assert.deepEqual(migrated.operations,s.operations);assert.equal(migrated.epoch,s.epoch);
 assert.deepEqual(migrated.sessions[0].tasks.map(t=>t.wordId),s.sessions[0].tasks.map(t=>t.wordId));assert.equal(migrated.sessions[0].id,s.sessions[0].id);assert.deepEqual(migrated.sessions[0].tasks[0],s.sessions[0].tasks[0]);assert(migrated.sessions[0].tasks.every(t=>t.skill==='reading'));
 assert.equal(readingFirstQueues(migrated),migrated);const stale=s.sessions[0].tasks[1];assert.throws(()=>applyCetAction(migrated,action(migrated,{type:'review',sessionId:s.sessions[0].id,taskId:stale.id,grade:3,hintLevel:0,answer:'',seconds:20}),words,at),/已改变/);
});
test('server grading cannot bypass the meaning prerequisite',()=>{
 const s=initialCetState(),task={id:randomUUID(),wordId:words[0].id,skill:'spelling' as const,kind:'new' as const},session={id:randomUUID(),kind:'practice' as const,startedAt:at.toISOString(),tasks:[task]};s.sessions=[session];
 assert.throws(()=>applyCetAction(s,action(s,{type:'review',sessionId:session.id,taskId:task.id,grade:3,hintLevel:0,answer:words[0].term,seconds:10}),words,at),/先完成这个词的英译中/);assert.equal(s.events.length,0);assert.equal(Object.keys(s.cards).length,0);
});
test('full diagnostic covers every word, continues past sixty and screens both eligible advanced skills',()=>{
 let s=initialCetState(),clock=+at;s.settings.newWordCap=0;
 while(!cetReport(s,words,new Date(clock)).diagnosticDone){
  s=applyCetAction(s,action(s,{type:'start',kind:'diagnostic'}),words,new Date(clock));const batch=s.sessions.at(-1)!;
  assert.equal(batch.assessment,'full');assert(batch.tasks.length<=10);assert.equal(new Set(batch.tasks.map(t=>t.wordId)).size,batch.tasks.length);
  assert.equal(readingFirstQueues(s),s);
  while(currentTask(s,batch)){
   const task=currentTask(s,batch)!;
   if(task.skill!=='reading')assert.equal(cetReport(s,words,new Date(clock)).diagnostic.tested.reading,words.length);
   s=answer(s,task.skill==='reading'?(Number(task.wordId)%3+1):3,0,new Date(clock+=130000));
   if(s.events.length===60){assert.equal(cetReport(s,words,new Date(clock)).diagnosticDone,false);assert.equal(cetReport(s,words,new Date(clock)).diagnosticAnswered,60);}
  }
 }
 const coverage=cetReport(s,words,new Date(clock)).diagnostic;
 assert.deepEqual(coverage.tested,{reading:120,production:40,spelling:40});assert.deepEqual(coverage.deferred,{production:80,spelling:80});assert.equal(s.events.length,200);
 assert.equal(new Set(s.events.map(e=>e.wordId+'::'+e.skill)).size,200);assert.equal(Object.keys(s.cards).length,200);assert(cetStateSchema.safeParse(s).success);
});
test('completed legacy sixty-word session contributes to full coverage and never blocks further screening',()=>{
 let s=initialCetState();const id=randomUUID(),tasks=words.slice(0,60).map(w=>({id:randomUUID(),wordId:w.id,skill:'reading' as const,kind:'diagnostic' as const}));s.sessions=[{id,kind:'diagnostic',tasks,startedAt:at.toISOString()}];
 while(currentTask(s,s.sessions[0]))s=answer(s,1);
 const before=structuredClone(s),next=applyCetAction(s,action(s,{type:'start',kind:'diagnostic'}),words,at);
 assert.deepEqual(next.events,before.events);assert.deepEqual(next.cards,before.cards);assert.deepEqual(next.sessions[0],before.sessions[0]);
 assert(next.sessions.at(-1)!.tasks.every(t=>!before.events.some(e=>e.wordId===t.wordId)));assert.equal(cetReport(next,words,at).diagnosticDone,false);
});
test('completed batch retention can exceed 250 lifetime batches without losing coverage or scores',()=>{
 const s=initialCetState();
 for(let n=0;n<250;n++){
  const sessionId=randomUUID(),taskId=randomUUID();s.sessions.push({id:sessionId,kind:'diagnostic',assessment:'full',startedAt:at.toISOString(),tasks:[{id:taskId,wordId:'0',skill:'reading',kind:'diagnostic'}]});
  s.events.push({id:randomUUID(),sessionId,taskId,wordId:'0',skill:'reading',at:at.toISOString(),grade:1,hintLevel:0,answer:'',independent:false,delayed:false,seconds:10,kind:'diagnostic'});
 }
 const next=applyCetAction(s,action(s,{type:'start',kind:'diagnostic'}),words,at);assert.equal(next.sessions.length,250);assert.deepEqual(next.events,s.events);assert.equal(cetReport(next,words,at).diagnosticAnswered,1);assert(!next.sessions.at(-1)!.tasks.some(t=>t.kind==='diagnostic'&&t.wordId==='0'));assert(cetStateSchema.safeParse(next).success);
});
test('a meaning lapse on another device defers an unanswered advanced screening task without rescoring it',()=>{
 let s=initialCetState();s.sessions=[makeSession(s,words.slice(0,1),'diagnostic',at)];s=answer(s);
 const advanced=makeSession(s,words.slice(0,1),'diagnostic',new Date(+at+130000));s.sessions.push({id:randomUUID(),kind:'practice',startedAt:at.toISOString(),tasks:[{id:randomUUID(),wordId:s.events[0].wordId,skill:'reading',kind:'review'}]});s=answer(s,1);s.sessions.push(advanced);
 assert.equal(currentTask(s,advanced),undefined);assert.equal(cetReport(s,words.slice(0,1),at).diagnosticDone,true);assert.equal(s.events.length,2);assert.equal(s.cards[advanced.tasks[0].wordId+'::production'],undefined);
});

test('a weak diagnostic answer immediately joins the separate review plan before full coverage ends',()=>{
 let s=initialCetState();s.sessions=[makeSession(s,words,'diagnostic',at)];s=answer(s,2);
 const immediate=cetReport(s,words,at);assert.equal(immediate.diagnosticDone,false);assert.deepEqual(immediate.review,{total:1,weak:1,due:0,available:0});assert.equal(makeSession(s,words,'practice',at).tasks.length,0);
 const later=new Date(+at+130000),review=makeSession(s,words,'practice',later);assert.equal(review.tasks.length,1);assert.equal(review.tasks[0].wordId,s.events[0].wordId);assert.equal(review.tasks[0].kind,'review');assert.equal(cetReport(s,words,later).review.available,1);
});
test('assessment never inserts reviews; review never fills empty slots with untested words or skills',()=>{
 assert.equal(makeSession(initialCetState(),words,'practice',at).tasks.length,0);
 let s=initialCetState();s.sessions=[makeSession(s,words,'diagnostic',at)];while(currentTask(s,s.sessions[0]))s=answer(s,1);
 const later=new Date(+at+130000),assessment=makeSession(s,words,'diagnostic',later),review=makeSession(s,words,'practice',later);
 assert(assessment.tasks.every(t=>t.kind==='diagnostic'&&!s.events.some(e=>e.wordId===t.wordId&&e.skill===t.skill)));assert.equal(review.tasks.length,10);assert(review.tasks.every(t=>t.kind==='review'&&s.events.some(e=>e.wordId===t.wordId&&e.skill===t.skill)));
 assert(review.tasks.every(t=>t.skill==='reading'));assert.equal(cetReport(s,words,later).diagnostic.tested.spelling,0);
});
test('recent errors become eligible after five other words without requiring the whole assessment',()=>{
 let s=initialCetState();s.sessions=[makeSession(s,words,'diagnostic',at)];while(currentTask(s,s.sessions[0]))s=answer(s,1);
 const review=makeSession(s,words,'practice',new Date(+at+1000));assert(review.tasks.length>0);
 for(const t of review.tasks){const i=s.events.findLastIndex(e=>e.wordId===t.wordId);assert(new Set(s.events.slice(i+1).map(e=>e.wordId)).size>=5);}
 assert(!review.tasks.some(t=>t.wordId===s.events.at(-1)!.wordId));
});
test('switching between assessment and review preserves each unfinished queue and counts only first coverage',()=>{
 let s=initialCetState();s.sessions=[makeSession(s,words,'diagnostic',at)];s=answer(s,1);const diagnostic=s.sessions[0],resumeId=currentTask(s,diagnostic)!.id,scoreCount=s.events.length,later=new Date(+at+130000);
 s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,later);const review=s.sessions.at(-1)!;assert.equal(review.tasks[0].kind,'review');
 const before=structuredClone(s);s=applyCetAction(s,action(s,{type:'start',kind:'diagnostic'}),words,later);assert.deepEqual(s,before);assert.equal(currentTask(s,diagnostic)!.id,resumeId);
 s=answer(s,3,0,later);assert.equal(s.events.length,scoreCount+1);assert.equal(cetReport(s,words,later).diagnosticAnswered,1);assert.equal(currentTask(s,diagnostic)!.id,resumeId);assert.equal(s.events.at(-1)!.kind,'review');
});
test('legacy practice queues return only unanswered, untested abilities to assessment without losing scores',()=>{
 let s=initialCetState();s.sessions=[makeSession(s,words.slice(0,2),'diagnostic',at)];s=answer(s,1);const known=s.events[0].wordId,unseen=words.slice(0,2).find(w=>w.id!==known)!.id;
 const practice={id:randomUUID(),kind:'practice' as const,startedAt:at.toISOString(),tasks:[{id:randomUUID(),wordId:known,skill:'reading' as const,kind:'review' as const},{id:randomUUID(),wordId:unseen,skill:'reading' as const,kind:'new' as const}]};s.sessions.push(practice);
 const migrated=readingFirstQueues(s);assert.deepEqual(migrated.events,s.events);assert.deepEqual(migrated.cards,s.cards);assert.deepEqual(migrated.sessions[0],s.sessions[0]);assert.deepEqual(migrated.sessions.at(-1)!.tasks,[practice.tasks[0]]);assert.equal(readingFirstQueues(migrated),migrated);
 const later=new Date(+at+130000),assessment=makeSession(migrated,words.slice(0,2),'diagnostic',later);assert(assessment.tasks.some(t=>t.wordId===unseen));
});

// A state where the first `count` words have a weak reading ability, all older than the spacing window.
function weakState(count:number):CetState{
 const s=initialCetState(),early='2026-11-23T00:40:00Z';
 const events:CetState['events']=Array.from({length:count},()=>({id:randomUUID(),taskId:randomUUID(),sessionId:randomUUID(),wordId:'',skill:'reading' as const,at:early,grade:1,hintLevel:0,answer:'',independent:false,delayed:false,seconds:10,kind:'diagnostic' as const}));
 events.forEach((e,i)=>{e.wordId=String(i);});return {...s,events};
}
test('review locks exactly thirty weak words and draws ten tasks only from that stage',()=>{
 let s=weakState(60);
 s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,at);
 assert(s.stage);assert.equal(s.stage.words.length,stageSize);assert.equal(new Set(s.stage.words.map(w=>w.wordId)).size,stageSize);
 const session=s.sessions.at(-1)!;assert.equal(session.tasks.length,10);
 assert(session.tasks.every(t=>s.stage!.words.some(w=>w.wordId===t.wordId&&w.skill===t.skill)));
 assert.deepEqual(stageProgress(s),{index:1,total:stageSize,passed:0,done:false});
});
test('a stage word passes only on independent recall and passed words leave the rotation',()=>{
 let s=weakState(40),clock=+at;
 s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,new Date(clock));
 const first=s.sessions.at(-1)!,passedIds:string[]=[];
 let i=0;while(currentTask(s,first)){const t=currentTask(s,first)!;s=answer(s,i<5?3:1,0,new Date(clock+=130000));if(i<5)passedIds.push(t.wordId);i++;}
 assert.equal(s.stage!.passed.length,5);assert.equal(stageProgress(s)!.passed,5);
 s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,new Date(clock+=130000));
 const second=s.sessions.at(-1)!;
 assert(second.tasks.every(t=>!passedIds.includes(t.wordId)));
 assert(second.tasks.every(t=>s.stage!.words.some(w=>w.wordId===t.wordId)));
 assert.equal(s.stage!.index,1);
});
test('passing all thirty words opens a fresh stage with an incremented index',()=>{
 let s=weakState(100),clock=+at;
 for(let round=0;round<3;round++){
  s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,new Date(clock));
  const session=s.sessions.at(-1)!;assert.equal(session.tasks.length,10);
  while(currentTask(s,session))s=answer(s,3,0,new Date(clock+=130000));
  clock+=130000;
 }
 assert.equal(stageProgress(s)!.passed,stageSize);assert.equal(stageProgress(s)!.done,true);
 s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,new Date(clock+=130000));
 assert.equal(stageProgress(s)!.index,2);assert.equal(stageProgress(s)!.passed,0);
 assert.equal(s.stage!.words.length,stageSize);assert(cetStateSchema.safeParse(s).success);
});
test('a hinted or incomplete recall never passes a stage word',()=>{
 let s=weakState(40);
 s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,at);
 const session=s.sessions.at(-1)!,wordId=currentTask(s,session)!.wordId;
 s=answer(s,3,1,new Date(+at+130000));assert(!s.stage!.passed.includes(wordId));
 s=answer(s,2,0,new Date(+at+260000));assert(!s.stage!.passed.includes(wordId));
 assert.equal(stageProgress(s)!.passed,0);
});

test('repeated failures still expose all thirty stage goals within four batches',()=>{
 let s=weakState(30),clock=+at;const seen=new Set<string>(),batches:string[][]=[];
 for(let round=0;round<4;round++){
  s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,new Date(clock));
  const batch=s.sessions.at(-1)!;batches.push(batch.tasks.map(t=>t.wordId));
  assert.equal(batch.tasks.length,10);assert.equal(new Set(batch.tasks.map(t=>t.wordId)).size,10);
  while(currentTask(s,batch)){seen.add(currentTask(s,batch)!.wordId);s=answer(s,round%2?2:1,0,new Date(clock+=1000));}
  clock+=130000;
 }
 assert.equal(seen.size,30);assert.notDeepEqual(batches[0],batches[1]);assert.equal(stageProgress(s)!.passed,0);
 // Persisted restart keeps the same goal set and progresses from actual attempts.
 const restored=cetStateSchema.parse(JSON.parse(JSON.stringify(s))),next=makeSession(restored,words,'practice',new Date(clock));
 assert(next.tasks.every(t=>restored.stage!.words.some(w=>w.wordId===t.wordId)));
});
test('stage retries respect five other words when two minutes have not elapsed',()=>{
 let s=weakState(30);s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,at);
 const first=s.sessions.at(-1)!;while(currentTask(s,first))s=answer(s,1,0,at);
 const next=makeSession(s,words,'practice',new Date(+at+1000));
 for(const t of next.tasks){const last=s.events.findLastIndex(e=>e.wordId===t.wordId);assert(last<0||Date.parse(s.events[last].at)<+at||new Set(s.events.slice(last+1).map(e=>e.wordId)).size>=5);}
 assert(next.tasks.some(t=>!first.tasks.some(p=>p.wordId===t.wordId)));
});
test('restoring meaning is a prerequisite, never a substitute for a spelling stage goal',()=>{
 let s=weakState(1);s.events.push({...s.events[0],id:randomUUID(),taskId:randomUUID(),skill:'spelling'});
 s.stage={index:1,words:[{wordId:'0',skill:'spelling'}],passed:[],createdAt:at.toISOString()};
 s.sessions=[makeSession(s,words,'practice',at)];assert.equal(s.sessions[0].tasks[0].skill,'reading');
 s=answer(s,3);assert.equal(stageProgress(s)!.passed,0);assert.equal(s.events.at(-1)!.skill,'reading');
 const readingCard=structuredClone(s.cards['0::reading']);
 s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,new Date(+at+130000));assert.equal(s.sessions.at(-1)!.tasks[0].skill,'spelling');
 s=answer(s,3,0,new Date(+at+130000));assert.deepEqual(s.stage!.passed,['0::spelling']);assert.equal(stageProgress(s)!.done,true);assert.deepEqual(s.cards['0::reading'],readingCard);
});
test('legacy word-only passes migrate using matching ability evidence without changing answers or cards',()=>{
 const s=weakState(3);s.stage={index:2,words:[{wordId:'0',skill:'spelling'},{wordId:'1',skill:'reading'}],passed:['0','1','1'],createdAt:at.toISOString()};
 for(const wordId of ['0','1'])s.events.push({...s.events[0],id:randomUUID(),taskId:randomUUID(),wordId,at:at.toISOString(),kind:'review',grade:3,independent:true});
 const before=structuredClone(s),next=reconcileStagePasses(s);
 assert.deepEqual(next.stage!.passed,['1::reading']);assert.equal(stageProgress(next)!.passed,1);assert.deepEqual(next.events,before.events);assert.deepEqual(next.cards,before.cards);assert.deepEqual(s,before);assert.equal(reconcileStagePasses(next),next);
});
test('a failed practice answer opens a persistent lesson; acknowledgement neither scores nor skips a task',()=>{
 let s=weakState(30);s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,at);
 const session=s.sessions.at(-1)!,task=session.tasks[0],review=action(s,{type:'review',sessionId:session.id,taskId:task.id,grade:2,hintLevel:0,answer:'部分',seconds:10});
 s=applyCetAction(s,review,words,at);assert.equal(s.sessions.at(-1)!.lessonEventId,review.id);assert.equal(applyCetAction(s,review,words,at),s);
 const restored=cetStateSchema.parse(JSON.parse(JSON.stringify(s))),nextTask=currentTask(restored,restored.sessions.at(-1)!)!;
 assert.throws(()=>applyCetAction(restored,action(restored,{type:'review',sessionId:session.id,taskId:nextTask.id,grade:3,hintLevel:0,answer:'',seconds:10}),words,at),/先看完/);
 const ack=action(restored,{type:'lesson',sessionId:session.id,eventId:review.id}),next=applyCetAction(restored,ack,words,at);
 assert.equal(next.sessions.at(-1)!.lessonEventId,null);assert.deepEqual(next.events,s.events);assert.deepEqual(next.cards,s.cards);assert.equal(currentTask(next,next.sessions.at(-1)!)!.id,nextTask.id);assert.equal(applyCetAction(next,ack,words,at),next);
 assert.throws(()=>applyCetAction(next,{...ack,id:randomUUID()},words,at),/另一页面/);
 const second=applyCetAction(next,action(next,{type:'review',sessionId:session.id,taskId:nextTask.id,grade:1,hintLevel:0,answer:'',seconds:10}),words,at);
 const newerLesson=second.sessions.at(-1)!.lessonEventId;assert(newerLesson&&newerLesson!==review.id);
 assert.throws(()=>applyCetAction(second,{...ack,id:randomUUID()},words,at),/另一页面/);assert.equal(second.sessions.at(-1)!.lessonEventId,newerLesson);
});
test('the final failed answer remains resumable until its lesson is acknowledged',()=>{
 let s=weakState(1);s=applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,at);
 const session=s.sessions.at(-1)!,task=session.tasks[0];
 s=applyCetAction(s,action(s,{type:'review',sessionId:session.id,taskId:task.id,grade:1,hintLevel:0,answer:'',seconds:10}),words,at);
 assert.equal(currentTask(s,s.sessions.at(-1)!),undefined);assert.equal(applyCetAction(s,action(s,{type:'start',kind:'practice'}),words,at),s);
 assert(s.sessions.at(-1)!.lessonEventId);assert.equal(stageProgress(s)!.passed,0);
});
