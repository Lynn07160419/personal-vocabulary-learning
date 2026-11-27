import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,writeFileSync,renameSync,chmodSync} from 'node:fs';
import {homedir} from 'node:os';
import {resolve,join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {initialState} from '../lib/demo';
import {stateSchema,LearningError,type Snapshot,type Action,type State,type Word} from '../lib/model';
import {applyAction} from '../lib/engine';

export function dataDir(){const dir=resolve(process.env.SHUACI_DATA_DIR||join(homedir(),'Library/Application Support/shuaci'));if((dir.startsWith('/tmp/')||dir.startsWith('/private/tmp/')||dir.startsWith('/var/folders/'))&&process.env.SHUACI_TEST!=='1')throw Error('学习数据不能存放在临时目录');mkdirSync(dir,{recursive:true,mode:0o700});return dir;}
const cache=globalThis as typeof globalThis&{shuaciDB?:DatabaseSync};
export function database(){
 if(cache.shuaciDB)return cache.shuaciDB;
 const file=join(dataDir(),'notebook.sqlite'),db=new DatabaseSync(file);chmodSync(file,0o600);
 db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS notebook(id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, payload TEXT NOT NULL);');
 if(!db.prepare('SELECT id FROM notebook WHERE id=1').get())db.prepare('INSERT INTO notebook VALUES(1,1,?)').run(JSON.stringify(stateSchema.parse(initialState())));
 cache.shuaciDB=db;return db;
}
export function readSnapshot():Snapshot{const row=database().prepare('SELECT revision,payload FROM notebook WHERE id=1').get() as {revision:number;payload:string};return {revision:row.revision,state:stateSchema.parse(JSON.parse(row.payload))};}
export function readRevision(){return (database().prepare('SELECT revision FROM notebook WHERE id=1').get() as {revision:number}).revision;}
function mutate(reduce:(before:Snapshot)=>State){
 const db=database();db.exec('BEGIN IMMEDIATE');
 try{const before=readSnapshot(),next=reduce(before);if(next===before.state){db.exec('COMMIT');return {before,next:before};}
  const checked=stateSchema.parse(next),payload=JSON.stringify(checked);if(Buffer.byteLength(payload)>20000000)throw new LearningError('记录已接近容量上限，请先导出备份。',413);
  const folder=join(dataDir(),'backups');mkdirSync(folder,{recursive:true,mode:0o700});
  const file=join(folder,`before-${before.revision}-${randomUUID()}.json`);writeFileSync(file+'.partial',JSON.stringify(before),{mode:0o600});renameSync(file+'.partial',file);
  db.prepare('UPDATE notebook SET revision=revision+1,payload=? WHERE id=1 AND revision=?').run(payload,before.revision);db.exec('COMMIT');return {before,next:{revision:before.revision+1,state:checked}};
 }catch(e){db.exec('ROLLBACK');throw e;}
}
export function saveAction(action:Action){return mutate(current=>{
 if(current.state.operations.includes(action.id)||current.state.events.some(e=>e.id===action.id))return current.state;
 if(action.revision>current.revision||(action.type!=='review'&&action.type!=='start'&&action.revision!==current.revision))throw new LearningError('进度已更新，请重新读取后再保存。当前输入已保留。',409);
 return applyAction(current.state,action);
});}
export function saveAudio(wordId:string,term:string,epoch:string,audio:NonNullable<Word['audio']>){return mutate(current=>{
 if(current.state.epoch!==epoch)throw new LearningError('记录已恢复，录音未覆盖当前词条。',409);
 const word=current.state.words.find(w=>w.id===wordId);if(!word||word.term!==term)throw new LearningError('词条已经修改，请重新查找录音。',409);
 const state=structuredClone(current.state),target=state.words.find(w=>w.id===wordId)!;target.audio=audio;target.version++;return state;
}).next;}
