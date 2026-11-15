import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {originalRootGroups,rootItems,rootItemMap,studyRootItems,pendingMeaningItems,familyWords,wordInFamily,distractorsFor} from '../lib/roots-catalog';
import {applyRootsAction,emptyRoots,rootsStateSchema,filteredRoots,cramRootQueue,continueCramRound,linkedRootReviews} from '../lib/roots-learning';

test('all 115 course table rows display the exact source spelling and Chinese meaning in their family',()=>{
 let checked=0;
 for(const group of originalRootGroups)for(const row of group.words){
  const item=familyWords(group.id).find(i=>i.term===row.term);
  assert(item,`${group.id}: ${row.term}`);assert.equal(item.meaning,row.meaning);
  assert.deepEqual(wordInFamily(rootItemMap.get(item.id)!,group.id),item);checked++;
 }
 assert.equal(checked,115);
 for(const item of studyRootItems.filter(i=>i.kind==='word'))assert(item.sources.some(s=>s.term===item.term&&s.meaning===item.meaning),item.id);
 assert.equal(rootItemMap.get('word-encephalogram')!.meaning,'脑电图');
 assert.equal(rootItemMap.get('word-oncocyte')!.meaning,'肿瘤细胞');
 assert.equal(rootItemMap.get('word-oncogene')!.meaning,'（致）癌基因');
 assert.equal(rootItemMap.get('word-autopsy')!.meaning,'尸检');
 assert.equal(rootItemMap.get('word-necropsy')!.meaning,'尸体解剖');
});

test('course variants keep their own meanings while sharing unchanged historical storage IDs',()=>{
 const muta=familyWords('root-muta').find(i=>i.term==='mutagen')!,gene=familyWords('root-gene').find(i=>i.term==='mutagene')!;
 assert.equal(muta.id,'word-mutagen');assert.equal(gene.id,muta.id);
 assert.equal(muta.meaning,'诱变剂');assert.equal(gene.meaning,'致突变因子');
 const cancer=familyWords('root-gene').find(i=>i.term==='carcinogene')!;assert.equal(cancer.id,'word-carcinogen');assert.equal(cancer.meaning,'致癌物');
 let state=emptyRoots();for(const itemId of [muta.id,cancer.id])state=applyRootsAction(state,{type:'review',id:randomUUID(),revision:0,itemId,skill:'reading',grade:3,assisted:false,heard:false,cardVersion:0});
 const before=JSON.stringify(state);wordInFamily(rootItemMap.get(muta.id)!,'root-gene');
 assert.equal(JSON.stringify(state),before);assert.deepEqual(rootsStateSchema.parse(JSON.parse(before)),state);
 assert.equal(Object.keys(state.cards).length,2);
});

test('unverified exercise translations are absent from questions and distractors without losing their old records',()=>{
 assert.equal(rootItems.filter(i=>i.kind==='word').length,126);assert.equal(pendingMeaningItems.length,10);
 const pending=new Set(pendingMeaningItems.map(i=>i.id));let state=emptyRoots();
 for(const itemId of pending)state=applyRootsAction(state,{type:'review',id:randomUUID(),revision:0,itemId,skill:'reading',grade:1,assisted:false,heard:false,cardVersion:0});
 const before=JSON.stringify(state);assert.deepEqual(rootsStateSchema.parse(JSON.parse(before)),state);
 for(const skill of ['reading','listening'] as const){
  const filter={unit:0,kind:'word' as const,skill};
  assert(filteredRoots(filter).every(i=>!pending.has(i.id)));
  assert(cramRootQueue(state,filter,1000).every(i=>!pending.has(i.id)));
  assert.deepEqual(continueCramRound([...pending],skill,state,new Date(Date.now()+600000)),[]);
 }
 assert.deepEqual(linkedRootReviews(state,'reading'),{});
 for(const group of originalRootGroups)assert(familyWords(group.id).every(i=>!pending.has(i.id)));
 for(const item of studyRootItems)assert(distractorsFor(item).every(i=>!pending.has(i.id)));
 assert.equal(JSON.stringify(state),before);
});

test('exercise words with Chinese elsewhere in the slides retain exact text and real page provenance',()=>{
 for(const [id,meaning,unit,page] of [['electroencephalogram','脑电图',3,139],['oncogene','（致）癌基因',4,53],['antigen','抗原',4,77],['immunotherapy','免疫治疗',4,227]] as const){
  const item=rootItemMap.get('word-'+id)!;
  assert.equal(item.meaning,meaning);assert(item.sources.some(s=>s.unit===unit&&s.page===page&&s.meaning===meaning&&s.quote?.includes(meaning)));
 }
 assert.equal(rootItemMap.get('word-electroencephalogram')!.sources[0].preview,null);
});
