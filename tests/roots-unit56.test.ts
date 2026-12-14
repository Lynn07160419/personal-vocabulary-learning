import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import source56 from '../lib/roots-source-56.json';
import exercises from '../lib/roots-exercise-56.json';
import {rootGroups,rootItemMap,studyRootItems,familyWords,wordInUnit,distractorsFor,relatedRootIds} from '../lib/roots-catalog';
import {emptyRoots,applyRootsAction,rootsStateSchema,filteredRoots,shuffleProgress,cramRootQueue,linkedRootReviews,type RootsAction} from '../lib/roots-learning';
import {recordingFor} from '../lib/roots-audio';
import {MeaningOrigin} from '../app/roots/meaning-origin';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const now=new Date('2026-12-07T04:00:00Z');
test('Unit 5/6 tables keep all original terms, meanings, breaks and page references',()=>{
 assert.equal(source56.groups.filter(g=>g.unit===5).length,17);assert.equal(source56.groups.filter(g=>g.unit===6).length,16);
 assert.equal(source56.groups.reduce((n,g)=>n+g.words.length,0),129);
 for(const group of source56.groups)for(const row of group.words){
  const item=familyWords(group.id).find(w=>w.term===row.term);
  assert(item,`${group.form}: ${row.term}`);assert.equal(item.courseMeaning??item.meaning,row.meaning);
  assert(item.sources.some(s=>s.unit===group.unit&&s.page===group.page&&s.preview===group.preview&&s.term===row.term&&s.meaning===row.meaning&&s.breakdown===row.breakdown));
 }
 assert.equal(wordInUnit(rootItemMap.get('word-carcinogen')!,6).term,'carcinogen');
 assert.equal(wordInUnit(rootItemMap.get('word-carcinogen')!,6).meaning,'致癌物');
 assert.equal(familyWords('root-gene').find(w=>w.id==='word-carcinogen')!.term,'carcinogene');
});
test('exercise terms distinguish course translations from supplemental Chinese',()=>{
 assert.equal(exercises.items.length,12);
 for(const entry of exercises.items){
  const item=rootItemMap.get('word-'+entry.term)!;assert(item);assert.equal(item.meaning,entry.meaning??entry.translation!.text);
  assert(item.sources.some(s=>s.unit===entry.sources[0].unit&&s.page===entry.sources[0].page&&s.quote===entry.sources[0].quote));
  assert.equal(renderToStaticMarkup(createElement(MeaningOrigin,{item})).includes('非课件原文'),entry.meaning===null);
 }
});
test('Unit 5, Unit 6 and combined study support independent reading, listening and shuffle without rewriting old progress',()=>{
 for(const unit of [5,6,56] as const){
  const reading={unit,kind:'root' as const,skill:'reading' as const};
  assert(filteredRoots(reading).length>=16);assert(cramRootQueue(emptyRoots(),reading,10,{now}).length===10);
  assert(filteredRoots({...reading,skill:'listening'}).every(i=>recordingFor(i.id)));
  const family={unit,kind:'word' as const,skill:'reading' as const,family:'root-osteo'};
  assert(cramRootQueue(emptyRoots(),family,10,{now}).every(i=>i.families.includes('root-osteo')));
  const shuffle={type:'shuffle-start',id:randomUUID(),revision:0,filter:{...reading}} as const;
  const state=applyRootsAction(emptyRoots(),shuffle,now);assert.equal(shuffleProgress(state,reading).total,filteredRoots(reading).length);
  const inUnit=(u:number)=>unit===56?u===5||u===6:u===unit;
  for(const group of rootGroups)assert(familyWords(group.id,unit).every(w=>w.sources.some(s=>inUnit(s.unit))||w.exam?.units.some(inUnit)));
 }
 const legacyId='word-neurology',legacyAction={type:'review',id:randomUUID(),revision:0,itemId:legacyId,skill:'reading',grade:3,assisted:false,heard:false,cardVersion:0} as RootsAction;
 const legacy=applyRootsAction(emptyRoots(),legacyAction,now),before=JSON.stringify(legacy);
 const oldWordIds=studyRootItems.filter(i=>i.kind==='word'&&i.sources.some(s=>s.unit===3||s.unit===4)).map(i=>i.id);
 const oldPass={...legacy,shufflePasses:{'0:word:reading':{id:randomUUID(),filter:{unit:0,kind:'word',skill:'reading'},ids:oldWordIds,afterEvent:1,startedAt:now.toISOString()}}};
 assert.deepEqual(rootsStateSchema.parse(JSON.parse(JSON.stringify(oldPass))),oldPass);
 const next=applyRootsAction(legacy,{type:'shuffle-start',id:randomUUID(),revision:1,filter:{unit:56,kind:'word',skill:'reading'}},now);
 assert.deepEqual(next.cards,legacy.cards);assert.deepEqual(next.events,legacy.events);assert.equal(JSON.stringify(legacy),before);
});
test('unfamiliar new words link their actual components to root meaning practice',()=>{
 for(const [term,parts] of [['osteoblast',['root-osteo','root-blast']],['angiogenesis',['root-angio','root-genesis']],['myeloblast',['root-myelo','root-blast']]] as const){
  const item=rootItemMap.get('word-'+term)!;
  for(const id of parts)assert(relatedRootIds(item).includes(id),`${term}: ${id}`);
  const action={type:'review',id:randomUUID(),revision:0,itemId:item.id,skill:'reading',grade:1,assisted:false,heard:false,cardVersion:0} as RootsAction;
  const links=linkedRootReviews(applyRootsAction(emptyRoots(),action,now),'reading');for(const id of parts)assert(links[id]?.includes(item.id));
 }
 for(const [a,b] of [['root-angio','root-vasculo'],['root-con','root-syn'],['root-pluri','root-poly'],['root-hetero','root-allo']])assert(!distractorsFor(rootItemMap.get(a)!).some(i=>i.id===b));
 assert(distractorsFor(rootItemMap.get('word-angioplasty')!,56).every(i=>i.sources.some(s=>s.unit===5||s.unit===6)));
});
test('affix audio, when present, is the correct prefix or suffix',()=>{
 for(const g of source56.groups){const audio=recordingFor(g.id);if(!audio)continue;const suffix=g.form.startsWith('-');const documentedWords:Record<string,string>={'root-blast':'blast','root-genesis':'genesis','root-cyte':'site','root-syn':'sin'};if(documentedWords[g.id]){assert.equal(audio.headword,documentedWords[g.id]);assert(audio.note?.includes('录音词头'));continue;}assert(suffix?audio.headword.startsWith('-'):audio.headword.endsWith('-'),`${g.id}: ${audio.headword}`);}
 for(const term of ['pluriglandular','panhysterectomy','heteroplasty'])assert.equal(recordingFor('word-'+term)?.sourceName,'课程课件内嵌录音');
 assert(filteredRoots({unit:56,kind:'word',skill:'reading'}).every(i=>recordingFor(i.id)));
 assert.equal(rootGroups.length,new Set(rootGroups.map(g=>g.id)).size);
});
test('newly sourced recordings enter listening without changing an existing pass',()=>{
 const ids=['root-cardio','root-hemo','root-con','root-pan','root-blast','root-genesis','root-cyte','root-syn'];
 const filter={unit:56 as const,kind:'root' as const,skill:'listening' as const};
 const pool=filteredRoots(filter).map(i=>i.id);
 for(const id of ids){assert(pool.includes(id),id);assert(recordingFor(id)?.src.endsWith(`${id}.mp3`));}
 assert(recordingFor('root-hemo')?.note?.includes('haemo-'));
 for(const id of ['root-blast','root-genesis','root-cyte','root-syn'])assert(recordingFor(id)?.note?.includes('录音词头'));
 const allRoots=filteredRoots({unit:0,kind:'root',skill:'listening'}).map(i=>i.id);
 for(const id of ['root-peri','root-nephro','root-chemo','root-therapy','root-tic'])assert(allRoots.includes(id),id);
 for(const id of ['root-chemo','root-therapy','root-tic'])assert(recordingFor(id)?.note?.includes('录音词头'));
 const legacyIds=pool.filter(id=>!ids.includes(id));
 const state={...emptyRoots(),shufflePasses:{'56:root:listening':{id:randomUUID(),filter,ids:legacyIds,afterEvent:0,startedAt:now.toISOString()}}};
 assert.deepEqual(rootsStateSchema.parse(JSON.parse(JSON.stringify(state))),state);
 assert.deepEqual(shuffleProgress(state,filter).remaining,legacyIds);
});
