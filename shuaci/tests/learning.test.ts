import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {initialState} from '../lib/demo';
import {applyAction,spellingCorrect,spellingDiff,nextWord,passProgress,stats} from '../lib/engine';
import {stateSchema,passKey,keyFor,type State,type Action,type Skill} from '../lib/model';
import {parseImport,splitDelimited} from '../lib/import';
const now=new Date('2026-11-20T01:00:00Z');
const base=(s:State)=>({id:randomUUID(),revision:1,epoch:s.epoch});
function start(s:State,skill:Skill='reading'){return applyAction(s,{...base(s),type:'start',deckId:s.decks[0].id,skill,strategy:'shuffle'},now);}
function answer(s:State,id:string,skill:Skill='reading',grade:1|2|3=3,more={}){const key=passKey(s.decks[0].id,skill,'shuffle');return {...base(s),type:'review' as const,wordId:id,skill,passId:s.passes[key].id,passKey:key,grade,hintLevel:0,answer:'',heard:skill==='listening',...more};}
test('CSV handles BOM, quoted commas, newlines, escaped quotes and reordered headers',()=>{
 const rows=parseImport('\ufeff中文,英文,例句\n"截止日期,期限",deadline,"He said ""Friday"".\nI was surprised."','words.csv');
 assert.equal(rows.length,1);assert.equal(rows[0].content.meaning,'截止日期,期限');assert.equal(rows[0].content.example,'He said "Friday".\nI was surprised.');assert.equal(rows[0].status,'new');
 assert.throws(()=>splitDelimited('"unfinished',','),/闭合/);
});
test('Markdown, plain text and JSON preserve missing definitions and validate bad terms',()=>{
 const md=parseImport('# 词表\n| 英文 | 中文 | 可接受拼法 |\n|---|---|---|\n| **organize** | 组织 | organise |\n| library | | |','words.md');
 assert.equal(md.length,2);assert.deepEqual(md[0].content.variants,['organise']);assert.equal(md[1].status,'pending');
 const plain=parseImport('- deadline 截止日期\nwell-being — 幸福；福祉\nunknown','words.txt');assert.equal(plain[1].content.term,'well-being');assert.equal(plain[2].status,'pending');
 assert.equal(parseImport('[{"term":"中文","meaning":"错误列"}]','words.json')[0].status,'invalid');
});
test('duplicate imports reuse IDs and progress; another meaning remains distinct',()=>{
 let s=start(initialState()),id=s.words[0].id;s=applyAction(s,answer(s,id),now);const before=structuredClone(s.progress),events=structuredClone(s.events);
 const rows=parseImport('deadline\t截止日期\ndeadline\t另一词义\nlibrary','words.txt',s.words);assert.equal(rows[0].status,'existing');assert.equal(rows[1].status,'new');
 s=applyAction(s,{...base(s),type:'import',name:'导入词库',rows:rows.map(r=>r.content)},now);
 assert.equal(s.words.length,13);assert(s.decks[1].wordIds.includes(id));assert.deepEqual(s.progress,before);assert.deepEqual(s.events,events);assert.equal(s.words.find(w=>w.term==='library')?.meaning,'图书馆');
});
test('missing meanings are filled in place without creating duplicate words',()=>{
 let s=initialState();let rows=parseImport('biology','a.txt').map(r=>r.content);s=applyAction(s,{...base(s),type:'import',name:'自建词库',rows},now);const id=s.words.at(-1)!.id;
 rows=parseImport('biology\t生物学','b.txt',s.words).map(r=>r.content);s=applyAction(s,{...base(s),type:'import',name:'自建词库',deckId:s.decks.at(-1)!.id,rows},now);
 assert.equal(s.words.filter(w=>w.term==='biology').length,1);assert.equal(s.words.find(w=>w.id===id)?.meaning,'生物学');
});
test('reading, listening and spelling remain separate; spelling is checked on the server',()=>{
 let s=initialState(),word=s.words.find(w=>w.term==='organize')!;word.audio={src:'/demo-audio/organize.mp3',source:'Fixture'};s=start(s);s=applyAction(s,answer(s,word.id),now);
 s=start(s,'spelling');s=applyAction(s,answer(s,word.id,'spelling',3,{answer:'organise'}),now);assert(s.events.at(-1)?.independent);
 s=applyAction(s,answer(s,word.id,'spelling',3,{answer:'orgnize'}),now);assert.equal(s.events.at(-1)?.grade,1);
 assert.equal(s.progress[keyFor(word.id,'reading')].version,1);assert.equal(s.progress[keyFor(word.id,'spelling')].version,2);assert(!s.progress[keyFor(word.id,'listening')]);
 s=start(s,'listening');assert.throws(()=>applyAction(s,answer(s,word.id,'listening',3,{heard:false}),now),/完整播放/);s=applyAction(s,answer(s,word.id,'listening'),now);assert.equal(s.progress[keyFor(word.id,'listening')].version,1);
});
test('hints never count as independent even with an exact spelling',()=>{
 let s=start(initialState(),'spelling'),w=s.words[0];s=applyAction(s,answer(s,w.id,'spelling',3,{answer:w.term,hintLevel:1}),now);assert.equal(s.events[0].grade,1);assert(!s.events[0].independent);assert.equal(stats(s,s.decks[0].id,'spelling').known,0);
});
test('only listed variants are accepted and spelling diff distinguishes missing and extra letters',()=>{
 const w={term:'organize',variants:['organise']};assert(spellingCorrect(w,' Organise '));assert(!spellingCorrect(w,'organiz'));assert(!spellingCorrect(w,'organise!'));
 const diff=spellingDiff('libary','library');assert(diff.some(p=>p.kind==='missing'&&p.text==='r'));assert.equal(diff.filter(p=>p.kind!=='extra').map(p=>p.text).join(''),'library');
});
test('missed words wait for five different words; complete words finish the pass',()=>{
 let s=start(initialState()),pass=s.passes[passKey(s.decks[0].id,'reading','shuffle')],first=nextWord(s,pass,[],now)!;const seen:string[]=[];
 for(let n=0;n<7;n++){const id=nextWord(s,pass,[],new Date(+now+n*1000))!;seen.push(id);s=applyAction(s,answer(s,id,'reading',n===0?2:3),new Date(+now+n*1000));}
 assert.equal(seen[0],first);assert.equal(seen[6],first);assert.equal(new Set(seen.slice(0,6)).size,6);assert(!passProgress(s,pass).remaining.includes(first));assert.equal(passProgress(s,pass).completed,6);
});
test('a small deck cannot immediately repeat its last miss',()=>{
 let s=initialState();s.decks[0].wordIds=[s.words[0].id];s=start(s);const pass=Object.values(s.passes)[0],id=pass.ids[0];s=applyAction(s,answer(s,id,'reading',1),now);assert.equal(nextWord(s,pass,[],new Date(+now+119999)),undefined);assert.equal(nextWord(s,pass,[],new Date(+now+120000)),id);
});
test('repeated answer IDs count once, and restoring data invalidates older pending writes',()=>{
 let s=start(initialState()),a=answer(s,s.words[0].id);s=applyAction(s,a,now);assert.equal(applyAction(s,a,now),s);
 const stale=answer(s,s.words[1].id),restored=applyAction(s,{...base(s),type:'restore',state:s},now);assert.deepEqual(restored.events,s.events);assert.notEqual(restored.epoch,s.epoch);assert.throws(()=>applyAction(restored,stale,now),/恢复/);
});
test('edited words retain events; term changes invalidate old pronunciation',()=>{
 let s=start(initialState()),w=s.words[0];s=applyAction(s,answer(s,w.id),now);const events=structuredClone(s.events);s=applyAction(s,{...base(s),type:'edit',wordId:w.id,version:w.version,content:{...w,term:'deadlines'}},now);assert.deepEqual(s.events,events);assert.equal(s.words[0].audio,undefined);
 assert.throws(()=>applyAction(s,{...base(s),type:'edit',wordId:w.id,version:w.version,content:w},now),/更新/);
});
test('backup validation rejects duplicate events and dangling references',()=>{
 let s=start(initialState());s=applyAction(s,answer(s,s.words[0].id),now);assert(stateSchema.safeParse(s).success);assert(!stateSchema.safeParse({...s,events:[...s.events,...s.events]}).success);assert(!stateSchema.safeParse({...s,decks:[{...s.decks[0],wordIds:[randomUUID()]}]}).success);
});
