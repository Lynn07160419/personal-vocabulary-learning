import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';

test('desktop proxy and phone share one history, reject cross-origin writes, and never fork on outage',async()=>{
 const central='http://127.0.0.1:3194',desktop='http://127.0.0.1:3195',children=[];
 const start=async(origin,upstream='')=>{
  const dir=mkdtempSync(join(tmpdir(),'roots-proxy-test-'));
  const child=spawn(process.execPath,['scripts/start-server.mjs'],{env:{...process.env,APP_DATA_DIR:dir,APP_ORIGIN:origin,ROOTS_SYNC_ORIGIN:upstream,ALLOW_EPHEMERAL_TEST_DATA:'1',PUBLIC_SHARED_MODE:'1',PORT:new URL(origin).port},stdio:['ignore','pipe','pipe']});children.push(child);
  let logs='';child.stdout.on('data',d=>logs+=d);child.stderr.on('data',d=>logs+=d);
  for(let i=0;i<100;i++){if(child.exitCode!==null)throw Error(logs);try{if((await fetch(origin+'/api/health')).ok)return {child,dir};}catch{}await new Promise(r=>setTimeout(r,100));}throw Error(logs);
 };
 const stop=async child=>{if(child.exitCode!==null)return;const done=new Promise(r=>child.once('exit',r));child.kill();await done;};
 const get=async origin=>(await fetch(origin+'/api/roots')).json();
 const post=(origin,action,source=origin)=>fetch(origin+'/api/roots',{method:'POST',headers:{Origin:source,'Content-Type':'application/json'},body:JSON.stringify(action)});
 try{
  const server=await start(central),local=await start(desktop,central);
  assert.deepEqual(await get(desktop),await get(central));
  const a={type:'review',id:randomUUID(),revision:0,itemId:'word-neurology',skill:'reading',grade:3,assisted:false,heard:false,cardVersion:0};
  assert.equal((await post(desktop,a,'https://unrelated.test')).status,403);
  assert.equal((await post(desktop,a)).status,200);assert.equal((await post(central,a)).status,200);
  const b={...a,id:randomUUID(),grade:2};assert.equal((await post(central,b)).status,200);
  assert.deepEqual(await get(desktop),await get(central));assert.equal((await get(central)).state.events.length,2);
  assert.deepEqual(await(await fetch(desktop+'/api/roots?revision=2')).json(),{revision:2,unchanged:true});
  assert.deepEqual(await(await fetch(desktop+'/api/roots?revision=1')).json(),await get(central));
  const pass={type:'shuffle-start',id:randomUUID(),revision:2,filter:{unit:0,kind:'word',skill:'reading'}};
  assert.equal((await post(central,pass)).status,200);assert.equal((await post(desktop,pass)).status,200);
  assert.deepEqual(await get(desktop),await get(central));assert.equal((await get(central)).state.shufflePasses['0:word:reading'].ids.length,124);
  const compactAction={...a,id:randomUUID(),revision:3,cardVersion:2};
  const compact=await fetch(desktop+'/api/roots',{method:'POST',headers:{Origin:desktop,'Content-Type':'application/json','X-Roots-Response':'delta'},body:JSON.stringify(compactAction)});
  assert.equal(compact.status,200);assert.equal((await compact.json()).delta.events[0].id,compactAction.id);assert.deepEqual(await get(desktop),await get(central));
  await stop(server.child);
  assert.equal((await post(desktop,{...b,id:randomUUID()})).status,503);
  assert.equal((await fetch(desktop+'/api/roots')).status,503);
  assert.equal((await fetch(desktop+'/api/roots?revision=3')).status,503);
  const db=new DatabaseSync(join(local.dir,'app.sqlite'),{readOnly:true});
  assert.equal(db.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name='roots_notebook'").get().n,0);db.close();
 }finally{for(const child of children)await stop(child);}
});
