import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
const origin='http://127.0.0.1:3192';
test('root API: saves survive restart, duplicate/conflict/invalid audio/restore protections',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'roots-api-test-'));let child;
 const start=async(shared)=>{child=spawn(process.execPath,['scripts/start-server.mjs'],{env:{...process.env,APP_DATA_DIR:dir,APP_ORIGIN:origin,ALLOW_EPHEMERAL_TEST_DATA:'1',PUBLIC_SHARED_MODE:shared?'1':'0',ALLOW_LOCAL_HTTP:'1',PORT:'3192'},stdio:['ignore','pipe','pipe']});let logs='';child.stdout.on('data',d=>logs+=d);child.stderr.on('data',d=>logs+=d);for(let i=0;i<100;i++){if(child.exitCode!==null)throw Error(logs);try{if((await fetch(origin+'/api/health')).ok)return;}catch{}await new Promise(r=>setTimeout(r,100));}throw Error(logs);};
 const stop=async()=>{if(!child||child.exitCode!==null)return;const end=new Promise(r=>child.once('exit',r));child.kill();await end;};
 const post=(body,headers={Origin:origin,'Content-Type':'application/json'})=>fetch(origin+'/api/roots',{method:'POST',headers,body:JSON.stringify(body)});
 try{
  await start(true);const initial=await(await fetch(origin+'/api/roots')).json();assert.equal(initial.revision,0);
  const a={type:'review',id:randomUUID(),revision:0,itemId:'word-neurology',skill:'reading',grade:3,assisted:false,heard:false,cardVersion:0};
  assert.equal((await post(a,{'Content-Type':'application/json',Origin:'https://other.test'})).status,403);
  assert.equal((await post({...a,skill:'listening'})).status,400);
  assert.equal((await post({...a,skill:'spelling'})).status,400);
  assert.equal((await post(a)).status,200);assert.equal((await post(a)).status,200);
  assert.equal((await post({...a,id:randomUUID()})).status,409);
  let saved=await(await fetch(origin+'/api/roots')).json();assert.equal(saved.revision,1);assert.equal(saved.state.events.length,1);
  const listening={...a,id:randomUUID(),revision:1,skill:'listening',heard:true};assert.equal((await post(listening)).status,200);
  saved=await(await fetch(origin+'/api/roots')).json();assert.equal(Object.keys(saved.state.cards).length,2);
  const rootListening={...listening,id:randomUUID(),revision:2,itemId:'root-neuro'};
  assert.equal((await post({...rootListening,heard:false})).status,400);
  assert.equal((await post(rootListening)).status,200);assert.equal((await post(rootListening)).status,200);
  saved=await(await fetch(origin+'/api/roots')).json();assert.equal(saved.revision,3);assert.equal(saved.state.events.length,3);assert(saved.state.cards['root-neuro::listening']);assert(!saved.state.cards['root-neuro::reading']);
  assert.equal((await post({type:'restore',id:randomUUID(),revision:3,state:{...saved.state,events:[...saved.state.events,...saved.state.events]}})).status,400);
  assert.equal((await post({type:'restore',id:randomUUID(),revision:3,state:saved.state})).status,200);
  saved=await(await fetch(origin+'/api/roots')).json();await stop();await start(true);
  assert.deepEqual((await(await fetch(origin+'/api/roots')).json()).state,saved.state);
  await stop();await start(false);assert.equal((await fetch(origin+'/api/roots')).status,401);assert.equal((await post(a)).status,401);
 }finally{await stop();}
});
