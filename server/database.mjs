import {DatabaseSync,backup} from 'node:sqlite';
import {mkdirSync,chmodSync} from 'node:fs';
import {resolve,sep,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const projectRoot=resolve(dirname(fileURLToPath(import.meta.url)),'..');
let connection;
export function config(){
 const origin=new URL(process.env.APP_ORIGIN||'http://127.0.0.1:3100');
 if(origin.pathname!=='/'||origin.search||origin.hash||origin.username||origin.password)throw Error('APP_ORIGIN must be a root origin');
 const publicShared=process.env.PUBLIC_SHARED_MODE==='1';
 if(!['http:','https:'].includes(origin.protocol))throw Error('Invalid origin scheme');
 const local=['127.0.0.1','localhost','[::1]'].includes(origin.hostname);
 if(origin.protocol!=='https:'&&!publicShared&&!(process.env.ALLOW_LOCAL_HTTP==='1'&&local))throw Error('HTTPS required; local HTTP must be explicitly enabled');
 const dir=process.env.APP_DATA_DIR;
 if(!dir||!dir.startsWith('/')||resolve(dir).startsWith(projectRoot+sep)||resolve(dir)===projectRoot)throw Error('APP_DATA_DIR must be absolute and outside the repository');
 return {origin:origin.origin,secure:origin.protocol==='https:',publicShared,dir};
}
export function database(){
 if(connection)return connection;
 const {dir}=config();mkdirSync(dir,{recursive:true,mode:0o700});
 const path=resolve(dir,'app.sqlite');connection=new DatabaseSync(path);chmodSync(path,0o600);
 connection.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS owner(id INTEGER PRIMARY KEY CHECK(id=1),username TEXT NOT NULL,password_hash TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS notebook(user_id TEXT PRIMARY KEY,revision INTEGER NOT NULL,payload TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,csrf TEXT NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS login_limits(key TEXT PRIMARY KEY,attempts INTEGER NOT NULL,expires INTEGER NOT NULL);`);
 return connection;
}
export async function backupDatabase(path){await backup(database(),path);chmodSync(path,0o600);}
