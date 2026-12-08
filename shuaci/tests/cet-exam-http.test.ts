import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn,type ChildProcess} from 'node:child_process';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {applyCetDelta} from '../lib/cet-sync';
import source from '../sources/cet/exam-words-20261208.json';

const origin='http://127.0.0.1:3218';
test('exam queue persists across restart and makes weak words available for their own review',async()=>{
 const dir=join(homedir(),'Library/Application Support/shuaci-verification','cet-exam-http-'+randomUUID());let child:ChildProcess;
 async function start(){child=spawn(process.execPath,process.env.CET_TEST_RUNTIME?['--max-old-space-size=64','deploy/runtime.cjs']:['scripts/start.mjs'],{env:{...process.env,PORT:'3218',SHUACI_ORIGIN:origin,SHUACI_DATA_DIR:dir},stdio:['ignore','pipe','pipe']});let logs='';child.stdout?.on('data',d=>logs+=d);child.stderr?.on('data',d=>logs+=d);for(let i=0;i<120;i++){if(child.exitCode!==null)throw Error(logs);try{if((await fetch(origin+'/api/cet')).ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}throw Error(logs);}
 async function stop(){if(child&&child.exitCode===null){const end=new Promise(r=>child.once('exit',r));child.kill();await end;}}
 const get=async()=>(await fetch(origin+'/api/cet')).json();
 const post=(body:unknown,path='/api/cet')=>fetch(origin+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
 const base=(s:{revision:number;state:{epoch:string}})=>({id:randomUUID(),revision:s.revision,epoch:s.state.epoch});
 try{
  await start();let s=await get();const catalog=await(await fetch(origin+'/api/cet/catalog')).json();
  const ids=new Set(source.entries.map(item=>catalog.words.find((w:{term:string})=>w.term===item.term)?.id));assert.equal(ids.size,10);assert(!ids.has(undefined));
  s=await(await post({...base(s),type:'start',kind:'diagnostic'})).json();const old=structuredClone(s.state.sessions.at(-1));
  const receipt=await(await post({...base(s),type:'start',kind:'exam'},'/api/cet?compact=1')).json();assert(receipt.delta);s=applyCetDelta(s,receipt);assert(s);
  const exam=s.state.sessions.at(-1);assert.equal(exam.scope,'exam-words-20261208');assert.equal(exam.tasks.length,10);assert(exam.tasks.every((task:{wordId:string;skill:string})=>ids.has(task.wordId)&&task.skill==='reading'));
  assert.deepEqual(s.state.sessions.find((x:{id:string})=>x.id===old.id),old);
  const first={...base(s),type:'review',sessionId:exam.id,taskId:exam.tasks[0].id,grade:1,hintLevel:0,answer:'',seconds:10};
  s=await(await post(first)).json();assert.equal(s.state.events.at(-1).scope,'exam-words-20261208');
  assert.equal((await(await post(first)).json()).state.events.length,1);
  await stop();await start();s=await get();assert.equal(s.state.sessions.find((x:{id:string})=>x.id===exam.id).lessonEventId,first.id);
  s=await(await post({...base(s),type:'lesson',sessionId:exam.id,eventId:first.id})).json();
  for(const task of exam.tasks.slice(1,6))s=await(await post({...base(s),type:'review',sessionId:exam.id,taskId:task.id,grade:3,hintLevel:0,answer:'',seconds:10})).json();
  const review=await post({...base(s),type:'start',kind:'exam-review'});assert.equal(review.status,200);s=await review.json();
  const reviewSession=s.state.sessions.at(-1);assert.equal(reviewSession.scope,'exam-review-20261208');assert(reviewSession.tasks.some((x:{wordId:string})=>x.wordId===exam.tasks[0].wordId));
  assert.deepEqual(s.state.sessions.find((x:{id:string})=>x.id===old.id),old);assert.equal(s.state.events.filter((e:{skill:string})=>e.skill!=='reading').length,0);
 }finally{await stop();}
});
