import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
const origin='http://127.0.0.1:3100';
async function start(dir){
 const child=spawn(process.execPath,['scripts/start-server.mjs'],{env:{...process.env,APP_DATA_DIR:dir,APP_ORIGIN:origin,PUBLIC_SHARED_MODE:'1',PORT:'3100',ALLOW_EPHEMERAL_TEST_DATA:'1'},stdio:['ignore','pipe','pipe']});
 let logs='';child.stdout.on('data',v=>logs+=v);child.stderr.on('data',v=>logs+=v);
 for(let i=0;i<100;i++){if(child.exitCode!==null)throw Error(logs);try{if((await fetch(origin+'/api/health')).ok)return child;}catch{}await new Promise(r=>setTimeout(r,100));}child.kill();throw Error(logs);
}
async function stop(child){const ended=new Promise(r=>child.once('exit',r));child.kill();await ended;}
test('public production: empty DB, shared writes, CAS, idempotency, limits and existing private data',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'vocabulary-public-'));
 let child=await start(dir);let snapshot;
 const read=async()=>{const r=await fetch(origin+'/api/study');assert.equal(r.status,200);return r.json()};
 const post=(body,headers={Origin:origin,'Content-Type':'application/json'})=>fetch(origin+'/api/study',{method:'POST',headers,body:typeof body==='string'?body:JSON.stringify(body)});
 try{
  const page=await fetch(origin+'/');assert.equal(page.status,200);assert.match(await page.text(),/公开共用/);
  snapshot=await read();assert.equal(snapshot.publicShared,true);assert.equal(snapshot.revision,0);
  const a={type:'settings',settings:{...snapshot.state.settings,minutes:17},revision:0,operationId:randomUUID()};
  assert.equal((await post(a,{Origin:'https://evil.test','Content-Type':'application/json'})).status,403);
  assert.equal((await post(a,{'Content-Type':'application/json'})).status,403);
  assert.equal((await post('{')).status,400);assert.equal((await post({hello:1})).status,400);
  assert.equal((await post(' '.repeat(2500001))).status,413);
  assert.equal((await post(a)).status,200);assert.equal((await post(a)).status,200);
  snapshot=await read();assert.equal(snapshot.state.settings.minutes,17);assert.equal(snapshot.revision,1);
  assert.equal((await post({...a,operationId:randomUUID()})).status,409);
  assert.equal((await fetch(origin+'/api/auth/login',{method:'POST'})).status,404);
  for(const path of ['/app.sqlite','/api/backup','/api/admin'])assert.equal((await fetch(origin+path)).status,404);
  let last;for(let i=0;i<125;i++)last=await post(a);assert.equal(last.status,429);
 }finally{await stop(child);}
 // Simulate preexisting single-owner database; retain password hash and notebook.
 const db=new DatabaseSync(join(dir,'app.sqlite'));db.prepare('INSERT INTO owner VALUES (1,?,?)').run('existing','preserved-hash');db.close();
 child=await start(dir);
 try{const restored=await read();assert.deepEqual(restored.state,snapshot.state);assert.equal(restored.revision,1);}finally{await stop(child);}
 const checked=new DatabaseSync(join(dir,'app.sqlite'));assert.equal(checked.prepare('SELECT password_hash FROM owner').get().password_hash,'preserved-hash');checked.close();
});
