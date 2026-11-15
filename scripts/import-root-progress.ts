// Seed only an empty roots module. Never replace an existing server notebook.
import {DatabaseSync,backup} from 'node:sqlite';
import {existsSync,readFileSync,mkdirSync,chmodSync,realpathSync} from 'node:fs';
import {resolve,isAbsolute,relative} from 'node:path';
import {randomUUID} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {fileURLToPath} from 'node:url';
import {rootsStateSchema} from '../lib/roots-learning';

export async function importRootProgress(file:string,source:string,backupDir:string){
 if(![file,source,backupDir].every(p=>p&&isAbsolute(p))||!existsSync(file))throw Error('Existing database and absolute source/backup paths required');
 const project=realpathSync(resolve(import.meta.dirname,'..'));
 if(!relative(project,realpathSync(file)).startsWith('..'))throw Error('Learning data must stay outside the repository');
 const input=JSON.parse(readFileSync(source,'utf8'));
 if(input.format!=='roots-notebook'||input.schema!==1)throw Error('Expected a roots-notebook backup');
 const state=rootsStateSchema.parse(input.state);
 if(!isDeepStrictEqual(state,input.state))throw Error('Source contains unsupported fields; refusing to rewrite progress');
 const revision=Number.isSafeInteger(input.revision)&&input.revision>0?input.revision:1;
 const payload=JSON.stringify(state);
 if(Buffer.byteLength(payload)>12000000)throw Error('Root progress exceeds capacity');
 mkdirSync(backupDir,{recursive:true,mode:0o700});
 if(!relative(project,realpathSync(backupDir)).startsWith('..'))throw Error('Backups must stay outside the repository');
 const db=new DatabaseSync(file);db.exec('PRAGMA busy_timeout=5000');
 try{
  const original=db.prepare('SELECT * FROM notebook ORDER BY user_id').all();
  if(!original.length)throw Error('Existing server notebook required');
  const hasTable=()=>!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='roots_notebook'").get();
  const existing=hasTable()?db.prepare("SELECT payload FROM roots_notebook WHERE user_id='owner'").get() as {payload:string}|undefined:undefined;
  if(existing){
   if(isDeepStrictEqual(JSON.parse(existing.payload),state))return {imported:false,alreadyPresent:true,legacyUnchanged:true};
   throw Error('Server already has root progress; refusing to overwrite or merge it automatically');
  }
  const backupPath=resolve(backupDir,'before-root-import-'+Date.now()+'-'+randomUUID()+'.sqlite');
  await backup(db,backupPath);chmodSync(backupPath,0o600);
  db.exec('BEGIN IMMEDIATE');
  try{
   db.exec('CREATE TABLE IF NOT EXISTS roots_notebook(user_id TEXT PRIMARY KEY, revision INTEGER NOT NULL, payload TEXT NOT NULL)');
   db.prepare("INSERT INTO roots_notebook VALUES ('owner',?,?)").run(revision,payload);
   if(!isDeepStrictEqual(original,db.prepare('SELECT * FROM notebook ORDER BY user_id').all()))throw Error('Server notebook changed concurrently; retry from the latest state');
   const saved=db.prepare("SELECT payload FROM roots_notebook WHERE user_id='owner'").get() as {payload:string};
   if(saved.payload!==payload)throw Error('Read-back mismatch');
   db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');throw error;}
  return {imported:true,backup:backupPath,revision,events:state.events.length,cards:Object.keys(state.cards).length,legacyUnchanged:true};
 }finally{db.close();}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [file,source,backupDir]=process.argv.slice(2);
 importRootProgress(file,source,backupDir).then(result=>console.log(JSON.stringify(result))).catch(error=>{console.error(error.message);process.exitCode=1;});
}
