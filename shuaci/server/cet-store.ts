import {readFileSync,existsSync,writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {join} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {z} from 'zod';
import {database,dataDir} from './store';
import {LearningError,normalize} from '../lib/model';
import {cetWordSchema,cetStateSchema,initialCetState,aiResultSchema,enrichmentEntrySchema,learningNoteSchema,type AiResult,type CetWord,type CetState,type CetAction,type CetSnapshot} from '../lib/cet-model';
import {applyCetAction,readingFirstQueues} from '../lib/cet-engine';
import {cetWordFamily} from './cet-word-families';
import xhsDay4 from '../sources/cet/xhs-day4-20261207.json';
import examWords from '../sources/cet/exam-words-20261208.json';
import paper2Words from '../sources/cet/exam2-words-20261208.json';
let catalogCache:{words:CetWord[];metadata:unknown;notes:Record<string,unknown>}|undefined;
export function cetCatalog(){
 if(catalogCache)return catalogCache;
 const folder=join(process.cwd(),'sources/cet'),file=join(folder,'catalog.json');
 if(!existsSync(file))throw new LearningError('六级词库正在准备，请稍后重新打开。',503);
 const raw=JSON.parse(readFileSync(file,'utf8')),items:Array<Record<string,unknown>>=Array.isArray(raw)?raw:raw.entries;
 const existing=new Set(items.map(r=>normalize(String(r.term))));
 const supplemental=existing.has(normalize(xhsDay4.supplementalWord.term))?[]:[xhsDay4.supplementalWord];
 const examSupplemental=examWords.entries.filter(item=>item.supplemental&&!existing.has(normalize(item.term))).map(item=>({term:item.term,meaning:item.meaning,pos:item.pos,variants:item.term==='polarization'?['polarisation']:[],pages:[],starred:false,derivative:false,definitionSource:'试卷补充；'+item.sourceName,definitionStatus:'supplemental',definitionSourceUrl:item.sourceUrl}));
 const known=new Set([...existing,...supplemental.map(x=>normalize(x.term)),...examSupplemental.map(x=>normalize(x.term))]);
 const paperSupplemental=paper2Words.entries.filter(item=>item.supplemental&&!known.has(normalize(item.term))).map(item=>({term:item.term,meaning:item.meaning,pos:item.pos,variants:[],pages:[],starred:false,derivative:true,definitionSource:'试卷词形补充；'+item.sourceName,definitionStatus:'supplemental',definitionSourceUrl:item.sourceUrl}));
 const focusMeanings:Record<string,string>=xhsDay4.sourceMeanings;
 const words=z.array(cetWordSchema).max(20000).parse([...items,...supplemental,...examSupplemental,...paperSupplemental].map((r:Record<string,unknown>)=>({...r,spotlightMeaning:focusMeanings[normalize(String(r.term))],id:createHash('sha256').update('cet2016:'+normalize(String(r.term))).digest('hex').slice(0,24)})));
 if(new Set(words.map(w=>w.id)).size!==words.length)throw Error('Catalog contains duplicate forms');
 const notesFile=join(folder,'learning-notes.json'),notes:Record<string,unknown>={};
 if(existsSync(notesFile)){const rows=JSON.parse(readFileSync(notesFile,'utf8'));for(const note of Array.isArray(rows)?rows:rows.entries??[])notes[normalize(note.term)]=learningNoteSchema.parse(note);}
 if(supplemental.length&&!notes[normalize(xhsDay4.supplementalNote.term)])notes[normalize(xhsDay4.supplementalNote.term)]=learningNoteSchema.parse(xhsDay4.supplementalNote);
 for(const item of examWords.entries.filter(x=>x.supplemental))if(!notes[normalize(item.term)])notes[normalize(item.term)]=learningNoteSchema.parse({...item,meaningFocus:item.meaning,mnemonic:'',confusable:[]});
 for(const item of paper2Words.entries.filter(x=>x.supplemental))if(!notes[normalize(item.term)])notes[normalize(item.term)]=learningNoteSchema.parse({...item,meaningFocus:item.meaning,mnemonic:'',confusable:[]});
 const metaFile=['catalog-metadata.json','metadata.json','catalog-meta.json'].map(f=>join(folder,f)).find(existsSync);
 const metadata={...(metaFile?JSON.parse(readFileSync(metaFile,'utf8')):{officialHeadwordCount:5418,sourceUrl:'https://cet.neea.edu.cn/res/Home/1704/55b02330ac17274664f06d9d3db8249d.pdf',note:'来源统计与提取审计见项目 sources/cet。'}),supplementalCount:supplemental.length+examSupplemental.length+paperSupplemental.length};
 return catalogCache={words,metadata,notes};
}
// 词条补充内容体积较大（约 11MB），不随 catalog 下发；前端点开词条时按词请求。
let enrichmentCache:Record<string,unknown>|undefined;
export function cetNote(term:string):unknown{
 if(!enrichmentCache){
  const file=join(process.cwd(),'sources/cet','enrichment.json');
  enrichmentCache=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
 }
 const cache=enrichmentCache as Record<string,unknown>;
 const entry=cache[normalize(term)];
 return entry?{...enrichmentEntrySchema.parse(entry),wordFamily:cetWordFamily(term)}:null;
}
function cetDB(){const db=database();db.exec('CREATE TABLE IF NOT EXISTS cet_state(id INTEGER PRIMARY KEY CHECK(id=1),revision INTEGER NOT NULL,payload TEXT NOT NULL); CREATE TABLE IF NOT EXISTS cet_ai_requests(id TEXT PRIMARY KEY,status TEXT NOT NULL,payload TEXT NOT NULL,created_at TEXT NOT NULL);');if(!db.prepare('SELECT id FROM cet_state WHERE id=1').get())db.prepare('INSERT INTO cet_state VALUES(1,1,?)').run(JSON.stringify(initialCetState()));return db;}
function readCetRow():CetSnapshot{const row=cetDB().prepare('SELECT revision,payload FROM cet_state WHERE id=1').get() as {revision:number;payload:string};return {revision:row.revision,state:cetStateSchema.parse(JSON.parse(row.payload))};}
export function readCetRevision(){return (cetDB().prepare('SELECT revision FROM cet_state WHERE id=1').get() as {revision:number}).revision;}
export function readCet():CetSnapshot{const before=readCetRow();return readingFirstQueues(before.state)===before.state?before:mutateCet(snapshot=>readingFirstQueues(snapshot.state));}
export function mutateCet(reduce:(before:CetSnapshot)=>CetState){const db=cetDB();db.exec('BEGIN IMMEDIATE');try{
 const before=readCetRow(),next=readingFirstQueues(reduce({...before,state:readingFirstQueues(before.state)}));if(next===before.state){db.exec('COMMIT');return before;}
 const checked=cetStateSchema.parse(next),payload=JSON.stringify(checked);if(Buffer.byteLength(payload)>40000000)throw new LearningError('六级记录接近容量上限，请先备份。',413);
 const folder=join(dataDir(),'backups');mkdirSync(folder,{recursive:true,mode:0o700});
 // One safety snapshot per UTC hour. Every answer itself is transactionally saved in SQLite/WAL.
 const file=join(folder,'cet-'+new Date().toISOString().slice(0,13).replace(/:/g,'-')+'.json');
 if(!existsSync(file)){writeFileSync(file+'.partial',JSON.stringify(before),{mode:0o600});renameSync(file+'.partial',file);}
 db.prepare('UPDATE cet_state SET revision=revision+1,payload=? WHERE id=1').run(payload);db.exec('COMMIT');return {revision:before.revision+1,state:checked};
 }catch(e){db.exec('ROLLBACK');throw e;}}
export function saveCetUpdate(action:CetAction){let previous:CetSnapshot|undefined;const next=mutateCet(before=>{previous=before;if(before.state.operations.includes(action.id))return before.state;
 if(action.revision>before.revision||(['settings','focus'].includes(action.type)&&action.revision!==before.revision))throw new LearningError('计划已更新，请重新读取后再保存。',409);
 return applyCetAction(before.state,action,cetCatalog().words);
 });return {before:previous!,next};}
export function saveCet(action:CetAction){return saveCetUpdate(action).next;}
export function restoreCet(state:CetState,revision:number,epoch:string,id:string,history:AiResult[]=[] ){return mutateCet(before=>{
 if(before.state.operations.includes(id))return before.state;
 if(before.revision!==revision||before.state.epoch!==epoch)throw new LearningError('备份确认后有新的进度，请重新载入再恢复。',409);
 const ids=new Set(cetCatalog().words.map(w=>w.id));if(state.events.some(e=>!ids.has(e.wordId))||state.sessions.some(s=>s.tasks.some(t=>!ids.has(t.wordId)))||Object.keys(state.personalNotes).some(id=>!ids.has(id)))throw new LearningError('备份含有当前词库没有的词条，请使用与备份匹配的词库版本。');
 const file=join(dataDir(),'backups','cet-before-restore-'+randomUUID()+'.json');mkdirSync(join(dataDir(),'backups'),{recursive:true,mode:0o700});writeFileSync(file,JSON.stringify(before),{mode:0o600});
 for(const item of history){const checked=aiResultSchema.parse(item);aiDB().prepare('INSERT OR IGNORE INTO cet_ai_requests VALUES(?,?,?,?)').run(checked.id,'complete',JSON.stringify(checked),checked.createdAt);}
 return {...state,epoch:randomUUID(),operations:[...state.operations.slice(-4999),id]};
});}
export function aiDB(){return cetDB();}

export function exportCoachHistory(){return (aiDB().prepare("SELECT payload FROM cet_ai_requests WHERE status='complete' ORDER BY created_at").all() as {payload:string}[]).map(x=>aiResultSchema.parse(JSON.parse(x.payload)));}
