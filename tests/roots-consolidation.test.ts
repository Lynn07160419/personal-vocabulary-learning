import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {applyRootsAction,emptyRoots,rootsStateSchema,filteredRoots,cramRootQueue,cramRootStats,rootConsolidation,continueCramRound,linkedRootReviews,type RootsState} from '../lib/roots-learning';
import {rootItems,studyRootItems,rootGroups,rootItemMap,familyWords,distractorsFor} from '../lib/roots-catalog';
const now=new Date('2026-11-15T15:00:00Z'),filter={unit:0,kind:'word' as const,skill:'reading' as const};
const ids=filteredRoots(filter).map(i=>i.id);
const seeded=(seed:number)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const grade=(s:RootsState,id:string,n:number,at:Date,skill:'reading'|'listening'='reading',assisted=false)=>applyRootsAction(s,{type:'review',id:randomUUID(),revision:0,itemId:id,skill,grade:n,assisted,heard:skill==='listening',cardVersion:s.cards[id+'::'+skill]?.version??0},at);
test('random consolidation occupies at most two later slots while new and weak items still interleave',()=>{
 let s=emptyRoots();for(const id of ids.slice(0,8))s=grade(s,id,2,new Date(+now-600000));
 for(const id of ids.slice(8,14))s=grade(s,id,3,new Date(+now-600000));
 const before=JSON.stringify(s),checks=rootConsolidation(s,'reading',now).eligible;
 const a=cramRootQueue(s,filter,10,{now,random:seeded(42)}),b=cramRootQueue(s,filter,10,{now,random:seeded(99)});
 const positions=a.flatMap((i,n)=>checks.has(i.id)?[n]:[]);
 assert.equal(a.length,10);assert.equal(new Set(a.map(i=>i.id)).size,10);assert.equal(positions.length,2);
 assert(positions.every(n=>n>=5));assert(positions[1]-positions[0]>1);
 const regular=a.filter(i=>!checks.has(i.id)),seen=new Set(ids.slice(0,8));
 for(let n=1;n<regular.length;n++)assert.notEqual(seen.has(regular[n].id),seen.has(regular[n-1].id));
 assert.notDeepEqual(a.map(i=>i.id),b.map(i=>i.id));assert.equal(JSON.stringify(s),before);
 assert(continueCramRound(a.map(i=>i.id),'reading',s,now).some(id=>checks.has(id)));
});
test('short recall does not count as consolidation; two truly spaced successes finish it, failure reopens learning',()=>{
 const id=ids[0];let s=grade(emptyRoots(),id,3,now);
 assert(!rootConsolidation(s,'reading',new Date(+now+1000)).eligible.has(id));
 s=grade(s,id,3,new Date(+now+1000));assert.equal(rootConsolidation(s,'reading',now).passes.get(id)??0,0);
 s=grade(s,id,3,new Date(+now+360000));assert.equal(rootConsolidation(s,'reading',new Date(+now+360000)).passes.get(id),1);
 s=grade(s,id,3,new Date(+now+361000));assert.equal(rootConsolidation(s,'reading',new Date(+now+361000)).passes.get(id),1);
 for(const other of ids.slice(1,11))s=grade(s,other,2,new Date(+now+362000));
 assert(rootConsolidation(s,'reading',new Date(+now+363000)).eligible.has(id));
 s=grade(s,id,3,new Date(+now+363000));assert.equal(rootConsolidation(s,'reading',new Date(+now+363000)).passes.get(id),2);
 assert(!rootConsolidation(s,'reading',new Date(+now+1000000)).eligible.has(id));
 assert(!continueCramRound([id],'reading',s,new Date(+now+1000000)).length);
 s=grade(s,id,2,new Date(+now+400000));assert.equal(rootConsolidation(s,'reading').passes.get(id),0);
 assert(continueCramRound([id],'reading',s,new Date(+now+600000)).includes(id));
});
test('switching devices or listening cannot bypass the longer consolidation gap; finished pools remain usable',()=>{
 const id='word-neurology';let s=grade(emptyRoots(),id,3,new Date(+now-600000));
 s=grade(s,id,3,new Date(+now-1000),'listening');
 assert(!rootConsolidation(s,'reading',now).eligible.has(id));
 s=grade(s,id,3,now);assert.equal(rootConsolidation(s,'reading',now).passes.get(id)??0,0);
 let full=emptyRoots();for(const term of ids)full=grade(full,term,3,new Date(+now-600000));
 assert.equal(cramRootStats(full,filter,now).remaining,0);assert(cramRootStats(full,filter,now).consolidation>0);
 assert.equal(cramRootQueue(full,filter,10,{now}).length,2);
});
test('only Unit 3–6 or final-exam examples are exposed, while history and requested extra roots remain intact',()=>{
 assert.equal(rootItems.filter(i=>i.kind==='word').length,369);assert.equal(studyRootItems.filter(i=>i.kind==='word').length,366);
 const inScope=(i:{sources:{unit:number}[];exam?:unknown})=>!!i.exam||i.sources.some(s=>s.unit>=3&&s.unit<=6);
 let s=emptyRoots();for(const id of ['word-abdominal','word-hepatitis'])s=grade(s,id,1,now);
 const before=JSON.stringify(s);assert.deepEqual(rootsStateSchema.parse(JSON.parse(before)),s);
 for(const skill of ['reading','listening'] as const){
  assert(filteredRoots({...filter,skill}).every(inScope));
  assert(cramRootQueue(s,{...filter,skill},1000,{now}).every(inScope));
 }
 for(const group of rootGroups)assert(familyWords(group.id).every(inScope));
 for(const item of studyRootItems.filter(i=>i.kind==='word'))assert(distractorsFor(item).every(inScope));
 // abdominal and hepatitis are on the final-exam list (Unit 2), so they are now practised.
 assert(continueCramRound(['word-abdominal','word-hepatitis'],'reading',s,new Date(+now+600000)).length);
 assert.equal(JSON.stringify(s),before);
 for(const id of ['root-thoraco','root-hepato','root-abdomino','root-laparo'])assert(filteredRoots({...filter,kind:'root'}).some(i=>i.id===id));
 assert(rootItemMap.has('word-abdominal'));assert.deepEqual(familyWords('root-abdomino').map(w=>w.term),['abdominal']);
});

test('organ roots use verified sources, link existing lesson words and exclude same-meaning distractors',()=>{
 const added=['root-pneumo','root-pulmono','root-cardio','root-cysto','root-vesico','root-appendo','root-nephro','root-reno'];
 const state=emptyRoots(),before=JSON.stringify(state),focus=filteredRoots({unit:-1,kind:'root',skill:'reading'});
 for(const id of added){const item=rootItemMap.get(id)!;assert(focus.some(i=>i.id===id));assert(item.sources.length||item.reference);assert(item.note);assert(!state.cards[id+'::reading']);}
 assert.equal(focus.length,12);assert.equal(JSON.stringify(state),before);
 for(const [word,root] of [['pericardium','cardio'],['electrocardiography','cardio'],['pneumonia','pneumo'],['appendectomy','appendo'],['nephrectomy','nephro']]){
  const failed=grade(state,'word-'+word,2,now);assert(linkedRootReviews(failed,'reading')['root-'+root]?.includes('word-'+word));
  assert(familyWords('root-'+root).some(i=>i.id==='word-'+word));
 }
 for(const id of ['root-vesico','root-reno'])assert.equal(familyWords(id).length,0);
 assert.deepEqual(familyWords('root-pulmono').map(w=>w.term),['pulmonary','pulmonologist','pulmonitis','cardiopulmonary']);assert.deepEqual(familyWords('root-cysto').map(w=>w.term),['prostatocystitis']);
 for(const [a,b] of [['root-pneumo','root-pulmono'],['root-cysto','root-vesico'],['root-nephro','root-reno']]){
  assert(!distractorsFor(rootItemMap.get(a)!).some(i=>i.id===b));assert(!distractorsFor(rootItemMap.get(b)!).some(i=>i.id===a));
 }
 assert(distractorsFor(rootItemMap.get('root-nephro')!).some(i=>i.id==='root-neuro'));
 assert(rootItemMap.get('root-cysto')!.sources.some(s=>s.unit===2&&s.page===31));
 assert.equal(rootItemMap.get('word-autopsy')!.courseMeaning,'尸检');assert.equal(rootItemMap.get('word-autopsy')!.meaning,'尸体解剖');
 assert.equal(rootItemMap.get('word-necropsy')!.courseMeaning,'尸体解剖');assert.equal(rootItemMap.get('word-necropsy')!.meaning,'尸体剖检');
 assert.equal(rootItemMap.get('word-necropsy')!.sources[0].meaning,'尸体解剖');
});
