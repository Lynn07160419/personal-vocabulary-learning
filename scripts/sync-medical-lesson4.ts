// Explicit existing databases only. Never creates an empty notebook or overwrites a word.
import {DatabaseSync,backup} from 'node:sqlite';
import {existsSync,mkdirSync,chmodSync,realpathSync} from 'node:fs';
import {resolve,isAbsolute,relative} from 'node:path';
import {randomUUID} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {medicalLesson4} from '../lib/medical-lesson4';
import {normalize} from '../lib/vocabulary';
import {stateSchema} from '../lib/learning';

async function main(){
 const [file,backupDir]=process.argv.slice(2);
 if(!file||!backupDir||!isAbsolute(file)||!isAbsolute(backupDir)||!existsSync(file))throw Error('Usage: tsx scripts/sync-medical-lesson4.ts /existing/app.sqlite /absolute/backup-directory');
 const project=realpathSync(resolve(import.meta.dirname,'..'));
 const data=realpathSync(file);
 if(!relative(project,data).startsWith('..'))throw Error('Use a recovery copy outside the Git repository');
 mkdirSync(backupDir,{recursive:true,mode:0o700});
 if(!relative(project,realpathSync(backupDir)).startsWith('..'))throw Error('Backups must be outside repository');
 const db=new DatabaseSync(data);db.exec('PRAGMA busy_timeout=5000');
 try{
 const before=db.prepare('SELECT revision,payload FROM notebook WHERE user_id=?').get('owner') as {revision:number;payload:string}|undefined;
 if(!before)throw Error('Existing owner notebook required; no empty state will be created');
 const raw=JSON.parse(before.payload);stateSchema.parse(raw);
 const next=structuredClone(raw),terms=new Set(next.words.map((w:{term:string})=>normalize(w.term))),ids=new Set(next.words.map((w:{id:string})=>w.id));
 const added:string[]=[];
 for(const word of medicalLesson4){if(terms.has(normalize(word.term)))continue;const copy=structuredClone(word);if(ids.has(copy.id))copy.id=randomUUID();ids.add(copy.id);terms.add(normalize(copy.term));next.words.push(copy);added.push(copy.term);}
 stateSchema.parse(next); // Validate without rewriting/defaulting any other saved fields.
 const {words:oldWords,...oldOther}=raw,{words:newWords,...newOther}=next;
 if(!isDeepStrictEqual(oldOther,newOther)||!isDeepStrictEqual(oldWords,newWords.slice(0,oldWords.length)))throw Error('Preservation check failed');
 if(!added.length){console.log(JSON.stringify({added:0,revision:before.revision,total:raw.words.length}));return;}
 const payload=JSON.stringify(next);if(Buffer.byteLength(payload)>1800000)throw Error('Snapshot exceeds app capacity');
 const backupPath=resolve(backupDir,'before-lesson4-'+Date.now()+'-'+randomUUID()+'.sqlite');
 await backup(db,backupPath);chmodSync(backupPath,0o600);
 db.exec('BEGIN IMMEDIATE');
 try{const result=db.prepare('UPDATE notebook SET payload=?,revision=revision+1 WHERE user_id=? AND revision=? AND payload=?').run(payload,'owner',before.revision,before.payload);if(result.changes!==1)throw Error('Concurrent update; nothing merged. Retry after reading newest data');
 const saved=db.prepare('SELECT payload FROM notebook WHERE user_id=?').get('owner') as {payload:string};if(saved.payload!==payload)throw Error('Read-back mismatch');db.exec('COMMIT');}
 catch(e){db.exec('ROLLBACK');throw e;}
 console.log(JSON.stringify({backup:backupPath,added:added.length,terms:added,total:next.words.length,revision:before.revision+1,existingWordsAndOtherFieldsUnchanged:true},null,2));
 }finally{db.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
