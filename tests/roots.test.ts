import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {rootGroups,originalRootGroups,focusRootIds,rootItems,rootItemMap,familyWords,distractorsFor,relatedRootIds} from '../lib/roots-catalog';
import {applyRootsAction,emptyRoots,rootsKey,rootsStateSchema,rootsActionSchema,rootQueue,rootStats,linkedRootReviews,focusedRootReviews,weakRootItems,type RootsAction} from '../lib/roots-learning';
import {recordingFor,hasRecording} from '../lib/roots-audio';

const review=(overrides:Partial<Extract<RootsAction,{type:'review'}>>={}):Extract<RootsAction,{type:'review'}>=>({type:'review',id:randomUUID(),revision:0,itemId:'word-neurology',skill:'reading',grade:3,assisted:false,heard:false,cardVersion:0,...overrides});
const now=new Date('2026-11-15T08:00:00Z');
test('30 source families and all 115 example rows retain original terms, meanings and page references',()=>{
 assert.equal(originalRootGroups.length,30);assert.equal(rootGroups.filter(g=>g.unit!==5&&g.unit!==6).length,70);assert(rootItems.filter(i=>i.kind==='word').length>=126);
 assert.equal(originalRootGroups.filter(g=>g.unit===3).length,17);assert.equal(originalRootGroups.filter(g=>g.unit===4).length,13);
 assert.equal(rootItems.length,new Set(rootItems.map(i=>i.id)).size);
 assert.equal(originalRootGroups.reduce((n,g)=>n+g.words.length,0),115);
 for(const g of rootGroups)for(const w of g.words)assert(rootItems.some(i=>i.sources.some(s=>s.unit===g.unit&&s.page===g.page&&s.term===w.term&&s.meaning===w.meaning)));
 for(const i of rootItems){assert(i.meaning);assert(i.sources.length||i.reference||i.exam||i.note?.startsWith('按期末词表'));assert(i.sources.every(s=>(s.preview===null||s.preview>0)&&s.page>0));assert(i.families.every(f=>rootItemMap.has(f)));}
 assert(rootItemMap.get('word-mutagen')?.aliases.includes('mutagene'));
 assert.equal(rootItemMap.get('word-carcinogen')?.term,'carcinogene');
 assert.equal(rootItemMap.get('word-oncocyte')?.courseMeaning,'肿瘤细胞');assert.equal(rootItemMap.get('word-encephalogram')?.courseMeaning,'脑电图');
 assert(familyWords('root-opsy').some(w=>w.term==='endoscopy'&&w.note));
});
test('reading and listening use separate cards, and no spelling action is accepted',()=>{
 const read=applyRootsAction(emptyRoots(),review(),now);
 assert.equal(Object.keys(read.cards).length,1);
 const heard=applyRootsAction(read,review({skill:'listening',heard:true}),now);
 assert.equal(Object.keys(heard.cards).length,2);
 assert.deepEqual(heard.cards[rootsKey('word-neurology','reading')],read.cards[rootsKey('word-neurology','reading')]);
 assert(!rootsActionSchema.safeParse(review({skill:'spelling' as never})).success);
 assert.throws(()=>applyRootsAction(read,review({skill:'listening',heard:false}),now));
 const rootRead=applyRootsAction(emptyRoots(),review({itemId:'root-neuro'}),now);
 const rootHeard=applyRootsAction(rootRead,review({itemId:'root-neuro',skill:'listening',heard:true}),now);
 assert.equal(Object.keys(rootHeard.cards).length,2);
 assert.deepEqual(rootHeard.cards['root-neuro::reading'],rootRead.cards['root-neuro::reading']);
 assert.deepEqual(rootsStateSchema.parse(JSON.parse(JSON.stringify(rootHeard))),rootHeard);
 assert.throws(()=>applyRootsAction(emptyRoots(),review({itemId:'root-neuro',skill:'listening',heard:false}),now));
 const missing=rootItems.find(i=>!hasRecording(i.id));
 if(missing)assert.throws(()=>applyRootsAction(emptyRoots(),review({itemId:missing.id,skill:'listening',heard:true}),now));
});
test('Chinese options do not pit synonyms against one another',()=>{
 for(const [a,b]of [['root-cerebro','root-encephalo'],['root-onco','root-oma'],['word-autopsy','word-necropsy'],['root-abdomino','root-laparo'],['root-pneumo','root-pulmono'],['root-cysto','root-vesico'],['root-nephro','root-reno']])assert(!distractorsFor(rootItemMap.get(a)!).some(i=>i.id===b));
});
test('hints cannot count as independent recall; short-term correction is not delayed recall',()=>{
 let s=applyRootsAction(emptyRoots(),review({assisted:true,grade:4}),now);
 assert.equal(s.events[0].grade,1);assert.equal(s.events[0].delayed,false);
 s=applyRootsAction(s,review({cardVersion:1,grade:3}),new Date(+now+60000));
 assert.equal(s.events[1].delayed,false);
 s=applyRootsAction(s,review({cardVersion:2,grade:2}),new Date(+now+86400000+60000));
 assert.equal(rootStats(s,'reading').delayed,1);assert.equal(rootStats(s,'reading').independent,1);
});
test('repeat events are idempotent, stale card versions rejected, state backup validates',()=>{
 const a=review(),s=applyRootsAction(emptyRoots(),a,now);
 assert.equal(applyRootsAction(s,a,now),s);
 assert.throws(()=>applyRootsAction(s,review(),now));
 assert.deepEqual(rootsStateSchema.parse(JSON.parse(JSON.stringify(s))),s);
 assert(!rootsStateSchema.safeParse({...s,events:[...s.events,...s.events]}).success);
 assert(!rootsStateSchema.safeParse({...s,cards:{'unknown::reading':Object.values(s.cards)[0]}}).success);
 assert(!rootsStateSchema.safeParse({...s,cards:{'word-neurology::reading::extra':Object.values(s.cards)[0]}}).success);
 const restored=applyRootsAction(emptyRoots(),{type:'restore',id:randomUUID(),revision:0,state:s},now);
 assert.deepEqual(restored.cards,s.cards);assert.deepEqual(restored.events,s.events);
});
test('rounds fill ten items, due-first, with distinct root and word listening ranges',()=>{
 const filter={unit:3,kind:'all' as const,skill:'reading' as const};
 assert.equal(rootQueue(emptyRoots(),filter,now).length,10);
 const s=applyRootsAction(emptyRoots(),review({grade:1}),now);
 const queue=rootQueue(s,filter,new Date(+now+86400000));
 assert(queue.findIndex(i=>i.id==='word-neurology')<queue.findIndex(i=>i.id==='root-neuro'));assert(queue.length<=10);assert(queue.every(i=>i.units.includes(3)));
 assert(rootQueue(emptyRoots(),{...filter,kind:'word',skill:'listening'},now).every(i=>i.kind==='word'&&hasRecording(i.id)));
 const roots=rootQueue(emptyRoots(),{unit:0,kind:'root',skill:'listening'},now);
 assert.equal(roots.length,10);assert(roots.every(i=>i.kind==='root'&&hasRecording(i.id)));
});
test('unfamiliar words bring actual components into review without falsifying root cards',()=>{
 const initial=emptyRoots();
 const failed=applyRootsAction(initial,review({itemId:'word-neuralgia',grade:1}),now);
 assert.deepEqual(relatedRootIds(rootItemMap.get('word-neuralgia')!).sort(),['root-algia','root-neuro']);
 assert.equal(Object.keys(failed.cards).length,1);
 assert.deepEqual(linkedRootReviews(failed,'reading')['root-neuro'],['word-neuralgia']);
 assert(weakRootItems(failed,'reading').some(i=>i.id==='root-neuro'));
 assert(rootQueue(failed,{unit:3,kind:'root',skill:'reading'},now).some(i=>i.id==='root-neuro'));
 const next=applyRootsAction(failed,review({itemId:'root-neuro'}),new Date(+now+1000));
 assert(!linkedRootReviews(next,'reading')['root-neuro']);
 assert(linkedRootReviews(next,'reading')['root-algia']);
 const hard=applyRootsAction(emptyRoots(),review({itemId:'word-cerebrospinal',grade:2}),now);
 assert(linkedRootReviews(hard,'reading')['root-cerebro']);assert(linkedRootReviews(hard,'reading')['root-spino']);
 const readOnly=JSON.parse(JSON.stringify(hard));assert.deepEqual(linkedRootReviews(rootsStateSchema.parse(readOnly),'reading'),linkedRootReviews(hard,'reading'));
 for(const term of ['mutilation','endoscopy'])assert.deepEqual(relatedRootIds(rootItemMap.get('word-'+term)!),[]);
 const heard=applyRootsAction(emptyRoots(),review({itemId:'word-neurology',skill:'listening',heard:true,grade:1}),now);
 assert.deepEqual(linkedRootReviews(heard,'listening'),{});assert(linkedRootReviews(heard,'reading')['root-neuro']);
 const rootHeard=applyRootsAction(heard,review({itemId:'root-neuro',skill:'listening',heard:true}),new Date(+now+1000));
 assert(linkedRootReviews(rootHeard,'reading')['root-neuro']);
 const rootRead=applyRootsAction(rootHeard,review({itemId:'root-neuro'}),new Date(+now+2000));
 assert(!linkedRootReviews(rootRead,'reading')['root-neuro']);
 assert.deepEqual(rootRead.cards['root-neuro::listening'],rootHeard.cards['root-neuro::listening']);
});
test('existing word difficulties appear only as component meaning reviews without changing saved progress or expanding the family',()=>{
 for(const skill of ['reading','listening'] as const)for(const grade of [1,2]){
  let s=applyRootsAction(emptyRoots(),review({itemId:'root-neuro'}),new Date(+now-60000));
  s=applyRootsAction(s,review({itemId:'root-neuro',skill:'listening',heard:true}),new Date(+now-60000));
  s=applyRootsAction(s,review({itemId:'word-neurology'}),new Date(+now-60000));
  // Simulate an already-saved record, including a root that is not due yet.
  const saved=rootsStateSchema.parse(JSON.parse(JSON.stringify(applyRootsAction(s,review({itemId:'word-neuralgia',skill,heard:skill==='listening',grade}),now))));
  const before=JSON.stringify(saved);
  assert.deepEqual(Object.keys(linkedRootReviews(saved,'reading')).sort(),['root-algia','root-neuro']);
  assert.deepEqual(linkedRootReviews(saved,'listening'),{});
  const roots=weakRootItems(saved,'reading',0,'root');
  assert.deepEqual(roots.map(i=>i.id).sort(),[...focusRootIds,'root-algia','root-neuro'].sort());
  assert(roots.every(i=>i.kind==='root'));
  assert.deepEqual(weakRootItems(saved,skill,0,'word').map(i=>i.id),['word-neuralgia']);
  const queue=rootQueue(saved,{unit:0,kind:'root',skill:'reading'},now,100);
  assert(queue.every(i=>i.kind==='root'));
  assert.deepEqual(queue.slice(focusRootIds.length,focusRootIds.length+2).map(i=>i.id).sort(),['root-algia','root-neuro']);
  assert.equal(rootStats(saved,'reading',now,{unit:0,kind:'root'}).due,focusRootIds.length+2);
  assert.equal(rootStats(saved,'listening',now,{unit:0,kind:'root'}).due,0);
  assert.equal(JSON.stringify(saved),before);
 }
});
test('all listed recordings are local audio assets with traceable sources and no synthesis path',()=>{
 for(const item of rootItems){const a=recordingFor(item.id);if(!a)continue;assert(a.src.startsWith('/pronunciation/'));assert(a.sourceUrl.startsWith('https://'));assert(a.headword);assert(statSync(new URL('../public'+a.src,import.meta.url)).size>500);const bytes=readFileSync(new URL('../public'+a.src,import.meta.url));assert(!bytes.subarray(0,100).toString().includes('<html'));}
 const client=readFileSync(new URL('../app/roots/roots-notebook.tsx',import.meta.url),'utf8');assert(!client.includes('SpeechSynthesis'));assert(!client.includes('speechSynthesis'));
});
test('standalone root practice and its counts exclude example words and other units',()=>{
 let s=applyRootsAction(emptyRoots(),review({itemId:'root-neuro'}),now);
 s=applyRootsAction(s,review({itemId:'word-neurology'}),now);
 s=applyRootsAction(s,review({itemId:'root-onco'}),now);
 const later=new Date(+now+86400000),filter={unit:3,kind:'root' as const};
 const queue=rootQueue(s,{...filter,skill:'reading'},later);
 assert(queue.every(i=>i.kind==='root'&&i.units.includes(3)));
 assert(queue.slice(0,4).every(i=>focusRootIds.includes(i.id)));assert.equal(queue[4].id,'root-neuro');
 const stats=rootStats(s,'reading',later,filter);
 assert.equal(stats.total,21);assert.equal(stats.reviewed,1);assert.equal(stats.due,5);
 assert.equal(rootStats(s,'reading',later,{unit:0,kind:'root'}).total,rootItems.filter(i=>i.kind==='root').length);
});
test('client listening prompt does not render hidden English in recall and exposes no spelling input',()=>{
 const code=readFileSync(new URL('../app/roots/roots-notebook.tsx',import.meta.url),'utf8');
 assert(code.includes("round.skill==='listening'&&round.phase==='recall'?"));
 assert(!code.includes('spelling'));assert(!code.includes('拼写答案'));
});
test('chest, liver and abdomen roots receive meaning practice priority without adding fake grades or resetting older cards',()=>{
 const saved=applyRootsAction(emptyRoots(),review({itemId:'word-neurology'}),now),before=JSON.stringify(saved);
 const queue=rootQueue(saved,{unit:0,kind:'root',skill:'reading'},now);
 assert.deepEqual(queue.map(i=>i.id),focusRootIds.slice(0,10));
 assert.deepEqual([...focusedRootReviews(saved,'reading')],focusRootIds);
 assert.equal(focusedRootReviews(saved,'listening').size,0);
 assert.equal(JSON.stringify(saved),before);
 const done=applyRootsAction(saved,review({itemId:'root-hepato'}),now);
 assert(!focusedRootReviews(done,'reading').has('root-hepato'));
 assert.deepEqual(done.cards['word-neurology::reading'],saved.cards['word-neurology::reading']);
 assert.equal(done.events.length,saved.events.length+1);
 assert.deepEqual(relatedRootIds(rootItemMap.get('word-hepatic')!),['root-hepato']);
 assert(relatedRootIds(rootItemMap.get('word-thoracotomy')!).includes('root-thoraco'));
 assert(relatedRootIds(rootItemMap.get('word-laparotomy')!).includes('root-laparo'));
 assert(relatedRootIds(rootItemMap.get('word-abdominal')!).includes('root-abdomino'));
 assert(familyWords('root-hepato').some(i=>i.id==='word-hepatopathic'));
});
