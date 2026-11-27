import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {cetActionSchema,cetStateSchema,type CetSnapshot} from '../lib/cet-model';
process.env.SHUACI_DATA_DIR=join(homedir(),'Library/Application Support/shuaci-verification','personal-notes-'+randomUUID());
const {readCet,saveCet,restoreCet,cetCatalog,aiDB}=await import('../server/cet-store');
const edit=(s:CetSnapshot,wordId:string,text:string,baseVersion=0)=>({id:randomUUID(),revision:s.revision,epoch:s.state.epoch,type:'personal-note' as const,wordId,text,baseVersion});

test('personal notes sync per word, reject conflicting edits, and preserve study progress',()=>{
 const start=readCet();let s=saveCet({id:randomUUID(),revision:start.revision,epoch:start.state.epoch,type:'start',kind:'diagnostic'});
 const original=structuredClone(s.state),session=s.state.sessions[0],task=session.tasks[0],other=session.tasks[1];
 const desktop=edit(s,task.wordId,'想起宿舍里的场景。\n疑问：和另一个词有什么区别？');
 const phone=edit(s,task.wordId,'手机上的不同解释');
 const unrelated=edit(s,other.wordId,'另一个词的联想');
 s=saveCet(desktop);assert.equal(readCet().state.personalNotes[task.wordId].text,desktop.text);
 assert.deepEqual(s.state.events,original.events);assert.deepEqual(s.state.cards,original.cards);assert.deepEqual(s.state.sessions,original.sessions);assert.deepEqual(s.state.stage,original.stage);assert.equal(s.state.planVersion,original.planVersion);
 assert.deepEqual(saveCet(desktop),s);assert.throws(()=>saveCet(phone),/另一台设备/);
 s=saveCet(unrelated);assert.equal(s.state.personalNotes[other.wordId].version,1);assert.deepEqual(s.state.events,original.events);
 // A note update does not invalidate a legitimate in-flight answer from the same device.
 s=saveCet({id:randomUUID(),revision:start.revision,epoch:s.state.epoch,type:'review',sessionId:session.id,taskId:task.id,grade:2,hintLevel:0,answer:'部分意思',seconds:20});
 assert.equal(s.state.events.length,1);assert.equal(s.state.personalNotes[task.wordId].text,desktop.text);
 assert.deepEqual(saveCet(desktop),s);
 const previous=structuredClone(s.state);
 s=saveCet(edit(s,task.wordId,'补充自己的方法',1));
 assert.deepEqual(s.state.events,previous.events);assert.deepEqual(s.state.cards,previous.cards);assert.deepEqual(s.state.sessions,previous.sessions);
 const stale=edit(s,task.wordId,'较早的草稿',2);
 s=saveCet(edit(s,task.wordId,'',2));assert.equal(s.state.personalNotes[task.wordId].version,3);
 assert.throws(()=>saveCet(stale),/另一台设备/);assert.equal(readCet().state.personalNotes[task.wordId].text,'');
});

test('notes are included in backups and old backups remain readable',()=>{
 const before=readCet(),backup=cetStateSchema.parse(JSON.parse(JSON.stringify(before.state)));
 const restored=restoreCet(backup,before.revision,before.state.epoch,randomUUID());
 assert.deepEqual(restored.state.personalNotes,before.state.personalNotes);
 assert.deepEqual(restored.state.events,before.state.events);assert.deepEqual(restored.state.cards,before.state.cards);
 assert.throws(()=>saveCet(edit(before,cetCatalog().words[0].id,'恢复前的陈旧输入',0)),/数据已恢复/);
 const legacy=JSON.parse(JSON.stringify(restored.state));delete legacy.personalNotes;
 aiDB().prepare('UPDATE cet_state SET payload=? WHERE id=1').run(JSON.stringify(legacy));
 const old=readCet();assert.deepEqual(old.state.personalNotes,{});assert.equal(old.revision,restored.revision);
 assert.deepEqual(old.state.events,restored.state.events);assert.deepEqual(old.state.cards,restored.state.cards);
 assert(!JSON.parse((aiDB().prepare('SELECT payload FROM cet_state WHERE id=1').get() as {payload:string}).payload).personalNotes);
});

test('notes validate size, catalog membership and backup references',()=>{
 const s=readCet(),id=cetCatalog().words[0].id;
 assert(!cetActionSchema.safeParse(edit(s,id,'a'.repeat(5001))).success);
 assert(cetActionSchema.safeParse(edit(s,id,'中文问题与联想')).success);
 assert.throws(()=>saveCet(edit(s,'not-in-catalog','内容')),/词条不存在/);
 const invalid={...s.state,personalNotes:{ghost:{text:'wrong word',version:1,updatedAt:new Date().toISOString()}}};
 assert.throws(()=>restoreCet(invalid,s.revision,s.state.epoch,randomUUID()),/没有的词条/);
});
