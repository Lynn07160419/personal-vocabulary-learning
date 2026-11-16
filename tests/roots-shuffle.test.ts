import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {applyRootsAction,emptyRoots,filteredRoots,shuffleProgress,shuffleKey,continueShuffleRound,rootsStateSchema,rootsActionSchema,rootsKey,type RootsState,type RootsAction} from '../lib/roots-learning';
import {prepareRootsSave} from '../lib/roots-sync';
import {hasRecording} from '../lib/roots-audio';
const filter={unit:0 as const,kind:'word' as const,skill:'reading' as const};
const now=new Date('2026-11-16T04:00:00Z');
const seeded=(seed:number)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const start=(f:Extract<RootsAction,{type:'shuffle-start'}>['filter']=filter):Extract<RootsAction,{type:'shuffle-start'}>=>({type:'shuffle-start',id:randomUUID(),revision:0,filter:f});
const review=(state:RootsState,itemId:string,skill:'reading'|'listening'='reading',grade=3):RootsAction=>({type:'review',id:randomUUID(),revision:0,itemId,skill,grade,assisted:false,heard:skill==='listening',cardVersion:state.cards[rootsKey(itemId,skill)]?.version??0});

test('full shuffle includes every mastered word without changing existing cards or events',()=>{
 let old=emptyRoots();for(const item of filteredRoots(filter))old=applyRootsAction(old,review(old,item.id),now);
 const before=JSON.stringify(old),action=start(),state=applyRootsAction(old,action,now,seeded(42)),p=shuffleProgress(state,filter);
 assert.equal(p.total,124);assert.equal(p.completed,0);assert.equal(new Set(p.remaining).size,124);
 assert.deepEqual([...p.remaining].sort(),filteredRoots(filter).map(i=>i.id).sort());
 assert.notDeepEqual(p.remaining,filteredRoots(filter).map(i=>i.id));
 assert.notDeepEqual(p.remaining,shuffleProgress(applyRootsAction(old,start(),now,seeded(99)),filter).remaining);
 assert.deepEqual(state.cards,old.cards);assert.deepEqual(state.events,old.events);assert.equal(JSON.stringify(old),before);
 assert.equal(applyRootsAction(state,action),state);assert.equal(applyRootsAction(state,start()),state);
 assert.deepEqual(rootsStateSchema.parse(JSON.parse(JSON.stringify(state))),state);
});

test('ten-item rounds cover a whole pass without repeats, and the next pass keeps history',()=>{
 let state=applyRootsAction(emptyRoots(),start(),now,seeded(42));const seen:string[]=[];const pass=shuffleProgress(state,filter).pass!;
 while(shuffleProgress(state,filter).remaining.length){
  const batch=shuffleProgress(state,filter).remaining.slice(0,10);assert(batch.length<=10);
  assert.deepEqual(continueShuffleRound(batch,state,shuffleKey(filter),pass.id),batch);
  for(const id of batch){assert(!seen.includes(id));seen.push(id);state=applyRootsAction(state,review(state,id,'reading',seen.length%3+1),now);}
 }
 assert.equal(seen.length,124);assert.equal(shuffleProgress(state,filter).completed,124);
 const next=applyRootsAction(state,start(),new Date(+now+1000),seeded(99));
 assert.equal(shuffleProgress(next,filter).completed,0);assert.equal(shuffleProgress(next,filter).total,124);
 assert.deepEqual(next.events,state.events);assert.deepEqual(next.cards,state.cards);
 assert.deepEqual(continueShuffleRound(seen.slice(0,10),next,shuffleKey(filter),pass.id),[]);
});

test('another device advances the same pass only through actual same-ability answers',()=>{
 let state=applyRootsAction(emptyRoots(),start(),now,seeded(42));const p=shuffleProgress(state,filter),batch=p.remaining.slice(0,10),id=batch.find(hasRecording)!;
 state=applyRootsAction(state,review(state,id,'listening'),now);assert.equal(shuffleProgress(state,filter).completed,0);
 state=applyRootsAction(state,review(state,id,'reading',2),now);assert.equal(shuffleProgress(state,filter).completed,1);
 assert(!continueShuffleRound(batch,state,shuffleKey(filter),p.pass!.id).includes(id));
 const before=JSON.stringify(state);shuffleProgress(state,filter);assert.equal(JSON.stringify(state),before);
 assert.deepEqual(shuffleProgress(rootsStateSchema.parse(JSON.parse(before)),filter),shuffleProgress(state,filter));
});

test('shuffle scopes stay separate and listening includes only existing recordings',()=>{
 let state=emptyRoots();
 for(const kind of ['root','word'] as const)for(const skill of ['reading','listening'] as const){
  const f={unit:3 as const,kind,skill};state=applyRootsAction(state,start(f),now,seeded(2));
  const p=shuffleProgress(state,f);assert(p.total>0);
  assert.deepEqual([...p.remaining].sort(),filteredRoots(f).map(i=>i.id).sort());
  if(skill==='listening')assert(p.remaining.every(hasRecording));
 }
 assert.equal(Object.keys(state.shufflePasses!).length,4);assert.equal(state.events.length,0);assert.deepEqual(state.cards,{});
 assert(!rootsActionSchema.safeParse({...start(),filter:{...filter,unit:1}}).success);
});

test('shuffle starts rebase safely, are idempotent, and do not disguise a backup restore',()=>{
 const a=start(),first=prepareRootsSave({revision:0,state:emptyRoots()},a,now);
 const second=prepareRootsSave({revision:1,state:first.state},start(),now);assert(second.duplicate);
 const answer=review(emptyRoots(),'word-neurology');
 const saved=prepareRootsSave({revision:1,state:first.state},answer,now);assert.equal(saved.state.events.length,1);
 assert.equal(shuffleProgress(saved.state,filter).completed,1);assert(prepareRootsSave({revision:2,state:saved.state},answer).duplicate);
 const restored=applyRootsAction(saved.state,{type:'restore',id:randomUUID(),revision:2,state:saved.state},now);
 assert.throws(()=>prepareRootsSave({revision:3,state:restored},review(emptyRoots(),'word-neuralgia')),/恢复/);
 assert.deepEqual(rootsStateSchema.parse(JSON.parse(JSON.stringify(emptyRoots()))),emptyRoots());
});

test('invalid pass snapshots cannot inject out-of-scope items, duplicates or future offsets',()=>{
 const state=applyRootsAction(emptyRoots(),start(),now),key=shuffleKey(filter),pass=state.shufflePasses![key];
 for(const bad of [{...pass,ids:['word-abdominal']},{...pass,ids:[pass.ids[0],pass.ids[0]]},{...pass,afterEvent:1}])assert(!rootsStateSchema.safeParse({...state,shufflePasses:{[key]:bad}}).success);
});
