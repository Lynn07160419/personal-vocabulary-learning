import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn,type ChildProcess} from 'node:child_process';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {applyCetDelta} from '../lib/cet-sync';
const origin='http://127.0.0.1:3214';
test('CET HTTP round trip: full diagnostic batches beyond sixty, restart, lost response retry, conflict and backup',async()=>{
 const dir=join(homedir(),'Library/Application Support/shuaci-verification','cet-http-'+randomUUID());let child:ChildProcess;
 async function start(){child=spawn(process.execPath,process.env.CET_TEST_RUNTIME?['--max-old-space-size=64','deploy/runtime.cjs']:['scripts/start.mjs'],{env:{...process.env,PORT:'3214',SHUACI_ORIGIN:origin,SHUACI_DATA_DIR:dir},stdio:['ignore','pipe','pipe']});let logs='';child.stdout?.on('data',d=>logs+=d);child.stderr?.on('data',d=>logs+=d);for(let i=0;i<120;i++){if(child.exitCode!==null)throw Error(logs);try{if((await fetch(origin+'/api/cet')).ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}throw Error(logs);}
 async function stop(){if(child&&child.exitCode===null){const end=new Promise(r=>child.once('exit',r));child.kill();await end;}}
 const get=async()=>(await fetch(origin+'/api/cet')).json();
 const post=(body:unknown,path='/api/cet',source=origin)=>fetch(origin+path,{method:'POST',headers:{Origin:source,'Content-Type':'application/json'},body:JSON.stringify(body)});
 try{
  await start();let s=await get();const catalog=await(await fetch(origin+'/api/cet/catalog')).json();assert.equal(catalog.words.length,7870);assert.equal(catalog.words.find((w:{term:string})=>w.term==='telemedicine')?.meaning,'远程医疗');assert.equal(catalog.words.find((w:{term:string})=>w.term==='sustainable')?.spotlightMeaning,'可持续的');assert.equal(catalog.words.find((w:{term:string})=>w.term==='judgment')?.spotlightMeaning,'判断力；识别力');assert.equal(catalog.words.find((w:{term:string})=>w.term==='look away from')?.meaning,'把视线从……移开；回避、无视（问题）');assert(catalog.words.find((w:{term:string})=>w.term==='polarization')?.variants.includes('polarisation'));assert.equal(catalog.words.find((w:{term:string})=>w.term==='validation')?.definitionStatus,'supplemental');
  const note=await fetch(origin+'/api/cet/note?term=deceive');assert.equal(note.status,200);assert((await note.json()).enrichment.his.includes('decipere'));
  const startAction={id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'start',kind:'diagnostic'};
  assert.equal((await post(startAction,'/api/cet','https://other.example')).status,403);
  s=await(await post(startAction)).json();const session=s.state.sessions[0];assert.equal(session.tasks.length,10);assert(session.tasks.every((t:{skill:string})=>t.skill==='reading'));
  const firstTask=session.tasks[0];const a={id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'review',sessionId:session.id,taskId:firstTask.id,grade:3,hintLevel:0,answer:catalog.words.find((w:{id:string})=>w.id===firstTask.wordId).term,seconds:25};
  const firstReceipt=await(await post(a,'/api/cet?compact=1')).json();assert(firstReceipt.delta);assert.deepEqual(applyCetDelta(s,firstReceipt),await get());
  // Simulate an acknowledgement lost to the client, then retry exact operation.
  s=await(await post(a)).json();assert.equal(s.state.events.length,1);assert.equal((await post({...a,id:randomUUID()})).status,409);
  await stop();await start();s=await get();assert.equal(s.state.events.length,1);
  for(const [i,task]of session.tasks.slice(1).entries()){
   const term=catalog.words.find((w:{id:string})=>w.id===task.wordId).term;
   const r=await post({id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'review',sessionId:session.id,taskId:task.id,grade:i%3+1,hintLevel:i%11===0?1:0,answer:i%3===0?'incorrect':term,seconds:20});assert.equal(r.status,200);s=await r.json();
  }
  assert.equal(s.state.events.length,10);
  for(let group=0;group<6;group++){
   s=await(await post({id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'start',kind:'diagnostic'})).json();const batch=s.state.sessions.at(-1);assert.equal(batch.tasks.length,10);
   for(const task of batch.tasks){assert.equal(task.skill,'reading');assert.equal(task.kind,'diagnostic');assert(!s.state.events.some((e:{wordId:string})=>e.wordId===task.wordId));const response=await post({id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'review',sessionId:batch.id,taskId:task.id,grade:1,hintLevel:0,answer:'',seconds:10});assert.equal(response.status,200);s=await response.json();}
  }
  assert.equal(s.state.events.length,70);assert.equal(Object.keys(s.state.cards).length,70);
  const backup=await(await fetch(origin+'/api/cet/backup')).json();assert.equal(backup.state.events.length,s.state.events.length);assert(!JSON.stringify(backup).includes('apiKey'));
  const before=s;const restored=await post({id:randomUUID(),revision:s.revision,epoch:s.state.epoch,backup},'/api/cet/backup');assert.equal(restored.status,200);s=await restored.json();assert.deepEqual(s.state.events,before.state.events);assert.notEqual(s.state.epoch,before.state.epoch);
  const next=await post({id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'start',kind:'practice'});assert.equal(next.status,200);s=await next.json();assert.equal(s.state.sessions.at(-1).tasks.length,10);assert.equal(new Set(s.state.sessions.at(-1).tasks.map((t:{wordId:string})=>t.wordId)).size,10);
  for(const task of s.state.sessions.at(-1).tasks){assert.equal(task.kind,'review');assert(s.state.events.some((e:{wordId:string;skill:string})=>e.wordId===task.wordId&&e.skill===task.skill));}for(const task of s.state.sessions.at(-1).tasks)if(task.skill!=='reading')assert(s.state.events.findLast((e:{wordId:string;skill:string})=>e.wordId===task.wordId&&e.skill==='reading')?.independent);
  assert.equal(s.state.events.filter((e:{skill:string})=>e.skill!=='reading').length,0);
  const practice=s.state.sessions.at(-1),review={id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'review',sessionId:practice.id,taskId:practice.tasks[0].id,grade:2,hintLevel:0,answer:'partly',seconds:10};
  s=await(await post(review)).json();assert.equal(s.state.sessions.at(-1).lessonEventId,review.id);
  await stop();await start();const phone=await get();assert.equal(phone.state.sessions.at(-1).lessonEventId,review.id);assert.deepEqual(phone.state.events,s.state.events);
  const ack={id:randomUUID(),revision:phone.revision,epoch:phone.state.epoch,type:'lesson',sessionId:practice.id,eventId:review.id};
  const lessonReceipt=await(await post(ack,'/api/cet?compact=1')).json();assert(lessonReceipt.delta);assert.deepEqual(applyCetDelta(phone,lessonReceipt),await get());
  s=await(await post(ack)).json();assert.equal(s.state.sessions.at(-1).lessonEventId,null);assert.deepEqual(s.state.events,phone.state.events);assert.deepEqual(s.state.cards,phone.state.cards);
  assert.equal((await post({...ack,id:randomUUID()})).status,409);
  const noteAction={id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'personal-note',wordId:practice.tasks[0].wordId,text:'笔记和评分独立保存',baseVersion:0};
  const noteReceipt=await(await post(noteAction,'/api/cet?compact=1')).json();assert(noteReceipt.delta);assert.deepEqual(applyCetDelta(s,noteReceipt),await get());
  const savedNote=await(await post(noteAction,'/api/cet?compact=1')).json();assert(savedNote.state);assert.equal(savedNote.state.personalNotes[noteAction.wordId].version,1);
  s=await get();const oldPractice=structuredClone(s.state.sessions.find((x:{id:string})=>x.id===practice.id));const oldStage=structuredClone(s.state.stage);
  const spotlightStart={id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'start',kind:'spotlight'};
  const spotlightReceipt=await(await post(spotlightStart,'/api/cet?compact=1')).json();assert(spotlightReceipt.delta);s=applyCetDelta(s,spotlightReceipt);assert(s);
  const spotlight=s.state.sessions.at(-1);assert.equal(spotlight.scope,'xhs-day4-20261207');assert.equal(spotlight.tasks.length,10);assert(spotlight.tasks.every((t:{skill:string})=>t.skill==='reading'));
  const check={id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'review',sessionId:spotlight.id,taskId:spotlight.tasks[0].id,grade:1,hintLevel:0,answer:'',seconds:10};
  const checkReceipt=await(await post(check,'/api/cet?compact=1')).json();assert(checkReceipt.delta);s=applyCetDelta(s,checkReceipt);assert(s);assert.equal(s.state.events.at(-1).scope,'xhs-day4-20261207');
  assert.deepEqual(s.state.stage,oldStage);assert.deepEqual(s.state.sessions.find((x:{id:string})=>x.id===practice.id),oldPractice);
  await stop();await start();const resumed=await get();assert.equal(resumed.state.sessions.find((x:{id:string})=>x.id===spotlight.id).lessonEventId,check.id);assert.equal(resumed.state.events.filter((e:{id:string})=>e.id===check.id).length,1);
  assert.equal((await post({...check,id:randomUUID()})).status,409);
  s=await(await post({id:randomUUID(),revision:resumed.revision,epoch:resumed.state.epoch,type:'lesson',sessionId:spotlight.id,eventId:check.id})).json();
  for(const task of spotlight.tasks.slice(1,6)){
   const response=await post({id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'review',sessionId:spotlight.id,taskId:task.id,grade:3,hintLevel:0,answer:'',seconds:10});assert.equal(response.status,200);s=await response.json();
  }
  const focusedStart={id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'start',kind:'spotlight-review'};
  const focusedReceipt=await(await post(focusedStart,'/api/cet?compact=1')).json();assert(focusedReceipt.delta);s=applyCetDelta(s,focusedReceipt);assert(s);
  const focused=s.state.sessions.at(-1);assert.equal(focused.scope,'xhs-day4-review-20261207');assert(focused.tasks.some((t:{wordId:string})=>t.wordId===spotlight.tasks[0].wordId));
  assert.deepEqual(s.state.stage,oldStage);assert.deepEqual(s.state.sessions.find((x:{id:string})=>x.id===practice.id),oldPractice);
  const focusedTask=focused.tasks.find((t:{wordId:string})=>t.wordId===spotlight.tasks[0].wordId);
  const focusedAnswer={id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'review',sessionId:focused.id,taskId:focusedTask.id,grade:3,hintLevel:0,answer:'',seconds:10};
  s=await(await post(focusedAnswer)).json();const retried=await(await post(focusedAnswer)).json();assert.equal(retried.state.events.filter((e:{id:string})=>e.id===focusedAnswer.id).length,1);
  assert.equal(s.state.events.at(-1).scope,'xhs-day4-review-20261207');assert.deepEqual(s.state.stage,oldStage);
  const status=await(await fetch(origin+'/api/cet/ai')).json();assert.equal(status.configured,false);
 }finally{await stop();}
});
