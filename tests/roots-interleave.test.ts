import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {applyRootsAction,emptyRoots,filteredRoots,cramRootQueue,availableCramRound,continueCramRound,cramRootStats,CRAM_GAP_ITEMS,CRAM_GAP_MS,type RootsState} from '../lib/roots-learning';
const now=new Date('2026-11-15T14:00:00Z');
const filter={unit:0,kind:'word' as const,skill:'reading' as const};
const words=filteredRoots(filter).map(i=>i.id);
const seeded=(seed:number)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function grade(state:RootsState,id:string,n:number,at=now){return applyRootsAction(state,{type:'review',id:randomUUID(),revision:0,itemId:id,skill:'reading',grade:n,assisted:false,heard:false,cardVersion:state.cards[id+'::reading']?.version??0},at);}
test('mixed rounds alternate five new and five reviewed items, reshuffle, respect filters and never mutate history',()=>{
 let s=emptyRoots();for(const id of words.slice(0,12))s=grade(s,id,2,new Date(+now-180000));
 s=grade(s,words[12],3,new Date(+now-180000));const before=JSON.stringify(s),seen=new Set(s.events.map(e=>e.itemId));
 const a=cramRootQueue(s,filter,10,{now,includeConsolidation:false,random:seeded(42)}),b=cramRootQueue(s,filter,10,{now,includeConsolidation:false,random:seeded(777)});
 assert.equal(a.length,10);assert.equal(a.filter(i=>seen.has(i.id)).length,5);
 for(let n=1;n<a.length;n++)assert.notEqual(seen.has(a[n].id),seen.has(a[n-1].id));
 assert.notDeepEqual(a.map(i=>i.id),b.map(i=>i.id));assert(!a.some(i=>i.id===words[12]));
 assert.equal(JSON.stringify(s),before);assert.equal(new Set(a.map(i=>i.id)).size,10);
 assert(cramRootQueue(s,{unit:3,kind:'root',skill:'reading'},10,{now,includeConsolidation:false}).every(i=>i.kind==='root'&&i.units.includes(3)));
});
test('back-to-back rounds space every reused item with five distinct other items, including planned interleaving',()=>{
 let s=emptyRoots();for(let n=0;n<10;n++)s=grade(s,words[n],2,new Date(+now-10000+n*1000));
 const queue=cramRootQueue(s,filter,10,{now,includeConsolidation:false,random:seeded(3)});
 assert.equal(queue.length,10);assert.equal(queue.filter(i=>words.slice(0,10).includes(i.id)).length,5);
 let history=s;
 for(const item of queue){
  const previous=history.events.findLastIndex(e=>e.itemId===item.id);
  if(previous>=0)assert(new Set(history.events.slice(previous+1).map(e=>e.itemId).filter(id=>id!==item.id)).size>=CRAM_GAP_ITEMS);
  assert(availableCramRound([item.id],'reading',history,now).includes(item.id));
  history=grade(history,item.id,2,now);
 }
 assert(!availableCramRound([queue.at(-1)!.id],'reading',history,now).length);
});
test('small pools wait instead of instantly repeating, and cross-device or listening activity shares the gap',()=>{
 let s=emptyRoots();for(const id of words)s=grade(s,id,3,new Date(+now-180000));
 s=grade(s,words[0],1,now);
 assert.deepEqual(cramRootQueue(s,filter,10,{now,includeConsolidation:false}),[]);assert.equal(cramRootStats(s,filter,now).cooling,1);
 assert.deepEqual(cramRootQueue(s,filter,10,{now:new Date(+now+CRAM_GAP_MS),includeConsolidation:false}).map(i=>i.id),[words[0]]);
 assert(!availableCramRound([words[0]],'listening',s,now).length);
 for(let n=0;n<5;n++)s=grade(s,words[1],3,now);
 assert(!availableCramRound([words[0]],'reading',s,now).length,'five repeats of one item are not five intervening items');
 for(const id of words.slice(2,6))s=grade(s,id,3,now);
 assert.deepEqual(availableCramRound([words[0]],'reading',s,now),[words[0]]);
});
test('advancing defers a recently answered pending item and preserves later reviews without counting skips',()=>{
 let s=grade(emptyRoots(),words[0],2,now);
 assert.deepEqual(continueCramRound(words.slice(0,3),'reading',s,now),[words[1],words[2],words[0]]);
 s=grade(s,words[1],3,now);
 assert.deepEqual(continueCramRound(words.slice(0,3),'reading',s,now),[words[2],words[0]]);
 assert.equal(s.events.length,2);
 const fresh=cramRootQueue(emptyRoots(),filter,10,{now,includeConsolidation:false,random:seeded(5)});
 assert.equal(fresh.length,10);assert.notDeepEqual(fresh.map(i=>i.id),words.slice(0,10));
});
