// One-time deployment merge from a verified common snapshot. No last-write-wins.
import {DatabaseSync,backup} from 'node:sqlite';
import {readFileSync,existsSync,mkdirSync,chmodSync,realpathSync} from 'node:fs';
import {isAbsolute,resolve,relative} from 'node:path';
import {randomUUID} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {mergeRootProgress} from '../lib/roots-merge';
import {rootsStateSchema} from '../lib/roots-learning';

async function main(){
 const [file,baselineFile,incomingFile,backupDir,flag]=process.argv.slice(2);
 if(![file,baselineFile,incomingFile,backupDir].every(p=>p&&isAbsolute(p))||!existsSync(file))throw Error('Existing database, common snapshot, incoming snapshot and backup directory required');
 const root=realpathSync(resolve(import.meta.dirname,'..'));
 if(!relative(root,realpathSync(file)).startsWith('..'))throw Error('Data must stay outside the repository');
 const read=(path:string)=>{const value=JSON.parse(readFileSync(path,'utf8'));if(value.format!=='roots-notebook'||value.schema!==1)throw Error('Invalid roots backup');return rootsStateSchema.parse(value.state);};
 const baseline=read(baselineFile),incoming=read(incomingFile);
 mkdirSync(backupDir,{recursive:true,mode:0o700});
 if(!relative(root,realpathSync(backupDir)).startsWith('..'))throw Error('Backups must stay outside the repository');
 const db=new DatabaseSync(file);db.exec('PRAGMA busy_timeout=5000');
 try{
  for(let attempt=0;attempt<5;attempt++){
   const row=db.prepare("SELECT revision,payload FROM roots_notebook WHERE user_id='owner'").get() as {revision:number;payload:string}|undefined;
   if(!row)throw Error('Existing roots progress required');
   const current=rootsStateSchema.parse(JSON.parse(row.payload)),merged=mergeRootProgress(baseline,current,incoming);
   const stats={beforeEvents:current.events.length,afterEvents:merged.events.length,addedFromIncoming:merged.events.length-current.events.length,cards:Object.keys(merged.cards).length};
   if(flag==='--dry-run'||isDeepStrictEqual(current,merged)){console.log(JSON.stringify({...stats,changed:false,dryRun:flag==='--dry-run'}));return;}
   const path=resolve(backupDir,'before-root-merge-'+Date.now()+'-'+randomUUID()+'.sqlite');await backup(db,path);chmodSync(path,0o600);
   db.exec('BEGIN IMMEDIATE');
   try{
    const latest=db.prepare("SELECT revision,payload FROM roots_notebook WHERE user_id='owner'").get();
    if(!isDeepStrictEqual(latest,row)){db.exec('ROLLBACK');continue;}
    const legacy=db.prepare('SELECT * FROM notebook ORDER BY user_id').all();
    const payload=JSON.stringify(merged);
    db.prepare("UPDATE roots_notebook SET revision=revision+1,payload=? WHERE user_id='owner' AND revision=?").run(payload,row.revision);
    if(!isDeepStrictEqual(legacy,db.prepare('SELECT * FROM notebook ORDER BY user_id').all()))throw Error('Legacy notebook changed');
    db.exec('COMMIT');console.log(JSON.stringify({...stats,changed:true,revision:row.revision+1,backup:path,legacyUnchanged:true}));return;
   }catch(error){db.exec('ROLLBACK');throw error;}
  }
  throw Error('Progress kept changing during reconciliation; retry with the newest server state');
 }finally{db.close();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
