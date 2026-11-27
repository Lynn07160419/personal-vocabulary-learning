import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn,type ChildProcess} from 'node:child_process';
import {mkdirSync,readdirSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {passKey} from '../lib/model';
test('real API preserves records across duplicate writes, concurrent revisions, import, backup and restart',async()=>{
 const dir=join(homedir(),'Library/Application Support/shuaci-verification','api-'+randomUUID()),origin='http://127.0.0.1:3212';mkdirSync(dir,{recursive:true});let child:ChildProcess;
 const start=async()=>{child=spawn(process.execPath,['scripts/start.mjs'],{env:{...process.env,PORT:'3212',SHUACI_ORIGIN:origin,SHUACI_DATA_DIR:dir},stdio:['ignore','pipe','pipe']});let logs='';child.stdout?.on('data',d=>logs+=d);child.stderr?.on('data',d=>logs+=d);for(let i=0;i<100;i++){if(child.exitCode!==null)throw Error(logs);try{if((await fetch(origin+'/api/notebook')).ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}throw Error(logs);};
 const stop=async()=>{if(!child||child.exitCode!==null)return;const end=new Promise(r=>child.once('exit',r));child.kill();await end;};
 const get=async()=>(await fetch(origin+'/api/notebook')).json();
 const post=(a:unknown,source=origin)=>fetch(origin+'/api/notebook',{method:'POST',headers:{Origin:source,'Content-Type':'application/json'},body:JSON.stringify(a)});
 try{await start();const first=await get(),base={revision:first.revision,epoch:first.state.epoch};assert.equal(first.state.events.length,0);
  assert.equal((await post({...base,id:randomUUID(),type:'start',deckId:first.state.decks[0].id,skill:'reading',strategy:'shuffle'},'https://unrelated.example')).status,403);
  const startAction={...base,id:randomUUID(),type:'start',deckId:first.state.decks[0].id,skill:'reading',strategy:'shuffle'};assert.equal((await post(startAction)).status,200);let current=await get();const key=passKey(first.state.decks[0].id,'reading','shuffle');
  const action={...base,revision:current.revision,id:randomUUID(),type:'review',wordId:current.state.words[0].id,skill:'reading',passId:current.state.passes[key].id,passKey:key,grade:3,hintLevel:0,answer:'',heard:false};
  const saved=await(await post(action)).json();assert(saved.delta);assert.equal((await post(action)).status,200);current=await get();assert.equal(current.state.events.length,1);
  const other={...action,id:randomUUID(),wordId:current.state.words[1].id};assert.equal((await post(other)).status,200);current=await get();assert.equal(current.state.events.length,2);
  const backup=await(await fetch(origin+'/api/backup')).json();assert.equal(backup.format,'shuaci');
  const imported={...base,revision:current.revision,id:randomUUID(),type:'import',name:'新词库',rows:[{term:current.state.words[0].term,meaning:current.state.words[0].meaning}]};assert.equal((await post(imported)).status,200);current=await get();assert.equal(current.state.words.length,12);assert.equal(current.state.decks.length,2);assert.equal(current.state.events.length,2);
  await stop();await start();assert.deepEqual((await get()).state,current.state);
  assert.deepEqual(await(await fetch(origin+'/api/notebook?revision='+current.revision)).json(),{revision:current.revision,unchanged:true});
  const restoreBody={...base,revision:current.revision,id:randomUUID(),backup};const restored=await fetch(origin+'/api/backup',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(restoreBody)});assert.equal(restored.status,200);const after=await get();assert.deepEqual(after.state.events,backup.state.events);assert.notEqual(after.state.epoch,base.epoch);
  assert.equal((await post({...action,id:randomUUID()})).status,409);assert(readdirSync(join(dir,'backups')).length>=4);
 }finally{await stop();}
});
