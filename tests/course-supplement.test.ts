import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {medicalCourseSupplement} from '../lib/medical-course-supplement';
import {seedWords,normalize} from '../lib/vocabulary';
import {initialState,transition,type Action} from '../lib/learning';

test('174 course additions have unique terms, definitions and traceable sources',()=>{
 assert.equal(medicalCourseSupplement.length,174);
 assert.equal(new Set(seedWords.map(w=>normalize(w.term))).size,488);
 for(const w of medicalCourseSupplement){assert.ok(w.meaning&&w.pos&&w.collocation);assert.ok(w.source.includes('医学英语重要单词汇总.md'));assert.equal(w.note,'');}
});
test('database sync preserves notes, reviews, cards and other state; collision and repeated sync are safe',()=>{
 const dir=mkdtempSync(join(tmpdir(),'vocabulary-sync-test-')),file=join(dir,'app.sqlite');
 try{
 let state=initialState();state.words=state.words.slice(0,2);
 state.words[0].note='保留我的原始笔记';
 const id=state.words[0].id,now=new Date('2026-10-19T01:00:00Z');
 const act=(a:Record<string,unknown>)=>({...a,operationId:crypto.randomUUID(),revision:0}) as Action;
 state=transition(state,act({type:'introduce',wordId:id}),now);
 state=transition(state,act({type:'review',wordId:id,skill:'meaning',cardVersion:0,grade:3,answer:'我的答案',hinted:false}),now);
 state.words.push({...structuredClone(medicalCourseSupplement[0]),term:'my custom term',note:'自定义词'});
 const raw=JSON.stringify(state),db=new DatabaseSync(file);
 db.exec('CREATE TABLE notebook(user_id TEXT PRIMARY KEY,revision INTEGER,payload TEXT)');
 db.prepare('INSERT INTO notebook VALUES(?,?,?)').run('owner',7,raw);
 const run=()=>{const r=spawnSync(process.execPath,['--import','tsx','scripts/sync-course-vocabulary.ts',file,join(dir,'backups')],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);};
 const first=run();assert.equal(first.added,486);assert.equal(first.revision,8);
 const saved=db.prepare('SELECT payload FROM notebook').get() as {payload:string};const next=JSON.parse(saved.payload);
 assert.deepEqual(next.words.slice(0,3),state.words);
 const {words:oldWords,...oldRest}=state;const {words:newWords,...newRest}=next;
 assert.deepEqual(newRest,oldRest);assert.equal(oldWords.length,3);assert.equal(new Set(newWords.map((w:{id:string})=>w.id)).size,newWords.length);
 const second=run();assert.equal(second.added,0);assert.equal(second.revision,8);
 assert.equal((db.prepare('SELECT payload FROM notebook').get() as {payload:string}).payload,saved.payload);
 assert.equal(readdirSync(join(dir,'backups')).length,1);
 const backupDb=new DatabaseSync(first.backup);assert.equal((backupDb.prepare('SELECT payload FROM notebook').get() as {payload:string}).payload,raw);backupDb.close();db.close();
 }finally{rmSync(dir,{recursive:true,force:true});}
});
