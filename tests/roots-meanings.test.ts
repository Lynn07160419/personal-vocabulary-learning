import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {originalRootGroups,rootItems,rootItemMap,studyRootItems,pendingMeaningItems,translatedMeaningItems,familyWords,wordInFamily} from '../lib/roots-catalog';
import {applyRootsAction,emptyRoots,rootsStateSchema,filteredRoots,cramRootQueue,continueCramRound,linkedRootReviews} from '../lib/roots-learning';
import {hasRecording} from '../lib/roots-audio';
import exercise from '../lib/roots-exercise-source.json';
import exercise56 from '../lib/roots-exercise-56.json';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MeaningOrigin} from '../app/roots/meaning-origin';

test('all 115 course table rows display the exact source spelling and Chinese meaning in their family',()=>{
 let checked=0;
 for(const group of originalRootGroups)for(const row of group.words){
  const item=familyWords(group.id).find(i=>i.term===row.term);
  assert(item,`${group.id}: ${row.term}`);assert.equal(item.courseMeaning??item.meaning,row.meaning);
  if(item.exam)assert.equal(item.meaning,item.exam.meaning);
  assert.deepEqual(wordInFamily(rootItemMap.get(item.id)!,group.id),item);checked++;
 }
 assert.equal(checked,115);
 for(const item of studyRootItems.filter(i=>i.kind==='word'&&!i.translation&&i.sources.length))assert(item.sources.some(s=>s.term===item.term&&s.meaning===(item.courseMeaning??item.meaning)),item.id);
 assert.equal(rootItemMap.get('word-encephalogram')!.courseMeaning,'脑电图');assert.equal(rootItemMap.get('word-encephalogram')!.meaning,'脑图');
 assert.equal(rootItemMap.get('word-oncocyte')!.courseMeaning,'肿瘤细胞');
 assert.equal(rootItemMap.get('word-oncogene')!.meaning,'（致）癌基因');
 assert.equal(rootItemMap.get('word-autopsy')!.courseMeaning,'尸检');
 assert.equal(rootItemMap.get('word-necropsy')!.courseMeaning,'尸体解剖');
});

test('course variants keep their own meanings while sharing unchanged historical storage IDs',()=>{
 const muta=familyWords('root-muta').find(i=>i.term==='mutagen')!,gene=familyWords('root-gene').find(i=>i.term==='mutagene')!;
 assert.equal(muta.id,'word-mutagen');assert.equal(gene.id,muta.id);
 assert.equal(muta.meaning,'诱变剂');assert.equal(gene.meaning,'诱变剂');assert.equal(gene.courseMeaning,'致突变因子');
 const cancer=familyWords('root-gene').find(i=>i.term==='carcinogene')!;assert.equal(cancer.id,'word-carcinogen');assert.equal(cancer.meaning,'致癌物');
 let state=emptyRoots();for(const itemId of [muta.id,cancer.id])state=applyRootsAction(state,{type:'review',id:randomUUID(),revision:0,itemId,skill:'reading',grade:3,assisted:false,heard:false,cardVersion:0});
 const before=JSON.stringify(state);wordInFamily(rootItemMap.get(muta.id)!,'root-gene');
 assert.equal(JSON.stringify(state),before);assert.deepEqual(rootsStateSchema.parse(JSON.parse(before)),state);
 assert.equal(Object.keys(state.cards).length,2);
});

test('supplementary translations stay separate from course Chinese and are visibly labeled',()=>{
 assert.equal(rootItems.filter(i=>i.kind==='word').length,369);assert.equal(pendingMeaningItems.length,0);assert.equal(translatedMeaningItems.length,17);
 for(const item of translatedMeaningItems){
  const original=[...exercise.items,...exercise56.items].find(i=>i.term===item.term)!
  assert.equal(original.meaning,null);assert(item.sources.every(s=>s.meaning===''));
  assert.equal(item.meaning,item.translation!.text);assert.equal(item.meaningStatus,'translated');
  assert(item.translation!.basis==='课件英文释义译文'||item.translation!.reference?.startsWith('https://'));
  assert(renderToStaticMarkup(createElement(MeaningOrigin,{item})).includes('非课件原文'));
 }
 assert.equal(translatedMeaningItems.filter(i=>i.translation!.basis==='课件英文释义译文').length,10);
 for(const item of studyRootItems.filter(i=>!i.translation))assert.equal(renderToStaticMarkup(createElement(MeaningOrigin,{item})), '');
});

test('restored exercise words use existing records in reading, available recordings and linked root review',()=>{
 const ids=translatedMeaningItems.map(i=>i.id);let state=emptyRoots();
 const now=new Date('2026-11-16T01:00:00Z');
 for(const itemId of ids)state=applyRootsAction(state,{type:'review',id:randomUUID(),revision:0,itemId,skill:'reading',grade:1,assisted:false,heard:false,cardVersion:0},now);
 const before=JSON.stringify(state);assert.deepEqual(rootsStateSchema.parse(JSON.parse(before)),state);
 for(const skill of ['reading','listening'] as const){
  const filter={unit:0,kind:'word' as const,skill};
  for(const id of ids)assert.equal(filteredRoots(filter).some(i=>i.id===id),skill==='reading'||hasRecording(id));
 }
 const queue=cramRootQueue(state,{unit:0,kind:'word',skill:'reading'},1000,{now:new Date(+now+600000)});
 for(const id of ids)assert(queue.some(i=>i.id===id));
 assert.deepEqual(continueCramRound(ids,'reading',state,new Date(+now+600000)),ids);
 assert(linkedRootReviews(state,'reading')['root-peri'].includes('word-perineural'));
 for(const item of translatedMeaningItems)for(const family of item.families)assert(familyWords(family).some(i=>i.id===item.id));
 assert.equal(JSON.stringify(state),before);
});

test('restored words with two spaced consolidations stay learned without changing any card or event',()=>{
 let state=emptyRoots();const now=new Date('2026-11-16T01:00:00Z');
 for(let cycle=0;cycle<3;cycle++)for(const item of translatedMeaningItems)state=applyRootsAction(state,{type:'review',id:randomUUID(),revision:0,itemId:item.id,skill:'reading',grade:3,assisted:false,heard:false,cardVersion:cycle},new Date(+now+cycle*360000));
 const before=JSON.stringify(state),ids=translatedMeaningItems.map(i=>i.id),later=new Date(+now+1800000);
 assert.deepEqual(continueCramRound(ids,'reading',state,later),[]);
 assert(cramRootQueue(state,{unit:0,kind:'word',skill:'reading'},1000,{now:later}).every(i=>!ids.includes(i.id)));
 assert.equal(JSON.stringify(state),before);assert.deepEqual(rootsStateSchema.parse(JSON.parse(before)),state);
});

test('exercise words with Chinese elsewhere in the slides retain exact text and real page provenance',()=>{
 for(const [id,meaning,unit,page] of [['electroencephalogram','脑电图',3,139],['oncogene','（致）癌基因',4,53],['antigen','抗原',4,77],['immunotherapy','免疫治疗',4,227]] as const){
  const item=rootItemMap.get('word-'+id)!;
  // immunotherapy is also in the Unit 2 table (免疫疗法); its Unit 4 wording stays on that source.
  if(id!=='immunotherapy')assert.equal(item.courseMeaning??item.meaning,meaning);assert.equal(item.translation,undefined);assert(item.sources.some(s=>s.unit===unit&&s.page===page&&s.meaning===meaning&&s.quote?.includes(meaning)));
 }
 assert.equal(rootItemMap.get('word-electroencephalogram')!.sources.find(s=>s.unit===3)!.preview,null);
});
