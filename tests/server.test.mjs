import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import {randomBytes,randomUUID} from 'node:crypto';
const dir=mkdtempSync(join(tmpdir(),'vocabulary-test-'));
process.env.APP_DATA_DIR=dir;process.env.APP_ORIGIN='http://127.0.0.1:3100';process.env.ALLOW_LOCAL_HTTP='1';process.env.ALLOW_EPHEMERAL_TEST_DATA='1';
const {database,backupDatabase,config}=await import('../server/database.mjs');
const {passwordHash,verifyPassword,session,issueSession,cookie}=await import('../server/security.mjs');
const password=randomBytes(24).toString('hex');
const db=database();db.prepare('INSERT INTO owner VALUES (1,?,?)').run('test-owner',passwordHash(password));
test('password hashing, WAL, backup, offline restore and configuration',async()=>{
 const row=db.prepare('SELECT password_hash FROM owner').get();assert(!row.password_hash.includes(password));assert(verifyPassword(password,row.password_hash));assert(!verifyPassword('wrong',row.password_hash));assert.equal(db.prepare('PRAGMA journal_mode').get().journal_mode,'wal');
 const s=issueSession();assert(session(new Headers({cookie:'vocabulary_session='+s.token})));assert(cookie(s.token).includes('HttpOnly'));
 await backupDatabase(join(dir,'backup.sqlite'));
 const restore=spawnSync(process.execPath,['scripts/restore-server.mjs',join(dir,'backup.sqlite'),join(dir,'restored.sqlite')],{encoding:'utf8'});assert.equal(restore.status,0,restore.stderr);
 const {DatabaseSync}=await import('node:sqlite');const restored=new DatabaseSync(join(dir,'restored.sqlite'));assert.equal(restored.prepare('SELECT count(*) AS n FROM sessions').get().n,0);restored.close();
 process.env.APP_ORIGIN='http://public.example';assert.throws(config);process.env.APP_ORIGIN='http://127.0.0.1:3100';
});
test('real production start, auth, CSRF, CAS, idempotency, restore, logout',async()=>{
 const app=spawn(process.execPath,['scripts/start-server.mjs'],{env:process.env,stdio:['ignore','pipe','pipe']});let logs='';app.stdout.on('data',x=>logs+=x);app.stderr.on('data',x=>logs+=x);
 const origin=process.env.APP_ORIGIN;
 try{
 let ready=false;for(let i=0;i<80;i++){if(app.exitCode!==null)throw Error(logs);try{if((await fetch(origin+'/api/health')).ok){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,250));}assert(ready,logs);
 assert.equal((await fetch(origin+'/',{redirect:'manual'})).status,307);assert.equal((await fetch(origin+'/api/study')).status,401);
 assert.equal((await fetch(origin+'/api/study',{headers:{'oai-authenticated-user-id':'owner','oai-authenticated-user-email':'a@b.test'}})).status,401);
 const login=async(pw,originHeader=origin)=>fetch(origin+'/api/auth/login',{method:'POST',headers:{Origin:originHeader,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({username:'test-owner',password:pw}),redirect:'manual'});
 assert.equal((await login(password,'https://other.test')).status,403);assert.equal((await login('bad')).status,401);
 const auth=await login(password);assert.equal(auth.status,303);const ck=auth.headers.get('set-cookie');assert(ck.includes('HttpOnly'));assert(ck.includes('SameSite=Strict'));const headers={Cookie:ck.split(';')[0],Origin:origin,'Content-Type':'application/json'};
 const read=async()=>{const r=await fetch(origin+'/api/study',{headers});assert.equal(r.status,200);return r.json()};
 const start=await read();headers['X-CSRF-Token']=start.csrf;
 const action={type:'settings',settings:start.state.settings,revision:start.revision,operationId:randomUUID()};
 const post=(a,h=headers)=>fetch(origin+'/api/study',{method:'POST',headers:h,body:JSON.stringify(a)});
 assert.equal((await post(action,{...headers,'X-CSRF-Token':''})).status,403);
 assert.equal((await post(action)).status,200);assert.equal((await post(action)).status,200);assert.equal((await read()).revision,start.revision+1);
 assert.equal((await post({...action,operationId:randomUUID()})).status,409);
 const latest=await read();const parallel=await Promise.all([post({...action,revision:latest.revision,operationId:randomUUID()}),post({...action,revision:latest.revision,operationId:randomUUID()})]);assert.deepEqual(parallel.map(r=>r.status).sort(),[200,409]);
 const state=await read();assert.equal((await post({type:'restore',state:state.state,revision:state.revision,operationId:randomUUID()})).status,200);
 assert.equal((await fetch(origin+'/api/auth/logout',{method:'POST',headers})).status,204);assert.equal((await fetch(origin+'/api/study',{headers})).status,401);
 }finally{app.kill('SIGTERM');await new Promise(r=>app.once('exit',r));}
});
