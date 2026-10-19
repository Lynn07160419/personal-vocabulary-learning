import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readdirSync,renameSync,writeFileSync,unlinkSync,symlinkSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {validateDataDir,fixedLocalDataDir,localDataDir} from '../server/data-path.mjs';

const dir=mkdtempSync(join(tmpdir(),'vocabulary-persistence-test-'));
process.env.APP_DATA_DIR=dir;
process.env.APP_ORIGIN='http://127.0.0.1:3100';
process.env.ALLOW_LOCAL_HTTP='1';
process.env.ALLOW_EPHEMERAL_TEST_DATA='1';
const {database,saveNotebook,automaticBackup}=await import('../server/database.mjs');

test('temporary paths are refused by default, including symlink targets',()=>{
 for(const p of ['/tmp/vocabulary-story-learning-0928','/private/tmp/x','/var/folders/x','/var/tmp/x',dir])assert.throws(()=>validateDataDir(p),/Temporary/);
 assert.equal(validateDataDir(dir,{allowTemporary:true}),dir);
 const link=join(dir,'redirect');symlinkSync('/private/tmp',link);
 assert.throws(()=>validateDataDir(join(link,'new-data')),/Temporary/);
 assert.throws(()=>fixedLocalDataDir('/tmp/other'),/fixed/);
 assert.equal(fixedLocalDataDir(localDataDir),localDataDir);
});
test('before-write backups preserve notes and progress; CAS survives parallel saves',async()=>{
 const db=database();const original=JSON.stringify({words:[{term:'sample',notes:'personal note'}],reviews:[{id:'review-1'}],studyPlan:{days:['2026-09-29']}});
 db.prepare('INSERT INTO notebook VALUES (?,1,?)').run('owner',original);
 const backup=await automaticBackup();const copy=new DatabaseSync(backup,{readOnly:true});
 assert.equal(copy.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
 assert.equal(copy.prepare('SELECT payload FROM notebook').get().payload,original);copy.close();
 assert.equal(statSync(backup).mode&0o777,0o600);
 assert.equal(await saveNotebook('owner',1,'{"next":true}'),true);
 const before=readdirSync(join(dir,'backups/automatic')).find(p=>p.includes('before-save-')&&p.endsWith('.sqlite'));
 const old=new DatabaseSync(join(dir,'backups/automatic',before),{readOnly:true});
 assert.equal(old.prepare('SELECT payload FROM notebook').get().payload,original);old.close();
 assert.deepEqual((await Promise.all([saveNotebook('owner',2,'{"a":1}'),saveNotebook('owner',2,'{"b":2}')])).sort(),[false,true]);
 assert.equal(db.prepare('SELECT revision FROM notebook').get().revision,3);
 const reopened=new DatabaseSync(join(dir,'app.sqlite'),{readOnly:true});assert.equal(reopened.prepare('SELECT revision FROM notebook').get().revision,3);reopened.close();
});
test('backup failure leaves database revision and payload unchanged',async()=>{
 const db=database(),row=db.prepare('SELECT * FROM notebook').get();
 const backups=join(dir,'backups');renameSync(backups,backups+'-held');writeFileSync(backups,'test obstruction');
 try{await assert.rejects(saveNotebook('owner',row.revision,'{"mustNotPersist":true}'));assert.deepEqual(db.prepare('SELECT * FROM notebook').get(),row);}
 finally{unlinkSync(backups);renameSync(backups+'-held',backups);}
});
test('missing database with require-existing cannot silently create a new notebook',()=>{
 const missing=join(dir,'missing');mkdirSync(missing);
 const run=spawnSync(process.execPath,['--input-type=module','-e',"import {database} from './server/database.mjs';database();"],{env:{...process.env,APP_DATA_DIR:missing,APP_REQUIRE_EXISTING_DB:'1'},encoding:'utf8'});
 assert.notEqual(run.status,0);assert.match(run.stderr,/refusing to create/);assert.deepEqual(readdirSync(missing),[]);
});
