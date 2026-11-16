import {database,automaticBackup} from '../server/database.mjs';
import {emptyRoots,rootsStateSchema,type RootsState,type RootsSnapshot} from './roots-learning';
function db(){const d=database();d.exec('CREATE TABLE IF NOT EXISTS roots_notebook(user_id TEXT PRIMARY KEY, revision INTEGER NOT NULL, payload TEXT NOT NULL)');return d;}
export function readRootsRevision():number{return (db().prepare("SELECT revision FROM roots_notebook WHERE user_id='owner'").get() as {revision:number}|undefined)?.revision??0;}
export function readRoots():RootsSnapshot{const r=db().prepare("SELECT revision,payload FROM roots_notebook WHERE user_id='owner'").get() as {revision:number;payload:string}|undefined;return r?{revision:r.revision,state:rootsStateSchema.parse(JSON.parse(r.payload))}:{revision:0,state:emptyRoots()};}
export async function saveRoots(expected:number,state:RootsState){
 const payload=JSON.stringify(rootsStateSchema.parse(state));
 if(Buffer.byteLength(payload)>12000000)throw Error('记录体积超过限制，请先导出备份。');
 if(readRoots().revision!==expected)return false;
 await automaticBackup('roots-before-r'+expected);
 const d=db(),result=expected===0?d.prepare("INSERT OR IGNORE INTO roots_notebook VALUES ('owner',1,?)").run(payload):d.prepare("UPDATE roots_notebook SET revision=revision+1,payload=? WHERE user_id='owner' AND revision=?").run(payload,expected);
 return result.changes===1;
}
