import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {applyRootsAction,emptyRoots,filteredRoots,shuffleProgress,shuffleQueue,shuffleKey,continueShuffleRound,rootsStateSchema,rootsActionSchema,rootsKey,type RootsState,type RootsAction} from '../lib/roots-learning';
import {prepareRootsSave} from '../lib/roots-sync';
import {hasRecording} from '../lib/roots-audio';
const filter={unit:0 as const,kind:'word' as const,skill:'reading' as const};
const now=new Date('2026-11-16T04:00:00Z');
const seeded=(seed:number)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const start=(f:Extract<RootsAction,{type:'shuffle-start'}>['filter']=filter):Extract<RootsAction,{type:'shuffle-start'}>=>({type:'shuffle-start',id:randomUUID(),revision:0,filter:f});
const review=(state:RootsState,itemId:string,skill:'reading'|'listening'='reading',grade=3):Extract<RootsAction,{type:'review'}>=>({type:'review',id:randomUUID(),revision:0,itemId,skill,grade,assisted:false,heard:skill==='listening',cardVersion:state.cards[rootsKey(itemId,skill)]?.version??0});

test('full shuffle includes every mastered word without changing existing cards or events',()=>{
 let old=emptyRoots();for(const item of filteredRoots(filter))old=applyRootsAction(old,review(old,item.id),now);
 const before=JSON.stringify(old),action=start(),state=applyRootsAction(old,action,now,seeded(42)),p=shuffleProgress(state,filter);
 assert.equal(p.total,filteredRoots(filter).length);assert.equal(p.completed,0);assert.equal(new Set(p.remaining).size,p.total);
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
  for(const id of batch){assert(!seen.includes(id));seen.push(id);state=applyRootsAction(state,review(state,id),now);}
 }
 assert.equal(seen.length,filteredRoots(filter).length);assert.equal(shuffleProgress(state,filter).completed,seen.length);
 const next=applyRootsAction(state,start(),new Date(+now+1000),seeded(99));
 assert.equal(shuffleProgress(next,filter).completed,0);assert.equal(shuffleProgress(next,filter).total,seen.length);
 assert.deepEqual(next.events,state.events);assert.deepEqual(next.cards,state.cards);
 assert.deepEqual(continueShuffleRound(seen.slice(0,10),next,shuffleKey(filter),pass.id),[]);
});

test('another device advances the same pass only through actual same-ability answers',()=>{
 let state=applyRootsAction(emptyRoots(),start(),now,seeded(42));const p=shuffleProgress(state,filter),batch=p.remaining.slice(0,10),id=batch.find(hasRecording)!;
 state=applyRootsAction(state,review(state,id,'listening'),now);assert.equal(shuffleProgress(state,filter).completed,0);
 state=applyRootsAction(state,review(state,id,'reading',2),now);assert.equal(shuffleProgress(state,filter).completed,0);
 assert(shuffleProgress(state,filter).retry.includes(id));
 assert.notEqual(continueShuffleRound(batch,state,shuffleKey(filter),p.pass!.id,now)[0],id);
 state=applyRootsAction(state,review(state,id),new Date(+now+120000));assert.equal(shuffleProgress(state,filter).completed,1);
 assert(!continueShuffleRound(batch,state,shuffleKey(filter),p.pass!.id,new Date(+now+120000)).includes(id));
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
 assert(!rootsActionSchema.safeParse({...start(),filter:{...filter,unit:7}}).success);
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
 for(const bad of [{...pass,ids:['word-not-in-catalog']},{...pass,ids:[pass.ids[0],pass.ids[0]]},{...pass,afterEvent:1}])assert(!rootsStateSchema.safeParse({...state,shufflePasses:{[key]:bad}}).success);
});

test('missed and incomplete items recur after five distinct other answers, never on planned gaps alone',()=>{
 for(const grade of [1,2]){
  let state=applyRootsAction(emptyRoots(),start(),now,seeded(42));const p=shuffleProgress(state,filter),id=p.remaining[0],others=p.remaining.slice(1,6);
  state=applyRootsAction(state,review(state,id,'reading',grade),now);
  const planned=shuffleQueue(state,filter,10,new Date(+now+1000));assert.equal(planned.indexOf(id),5);
  assert.deepEqual(continueShuffleRound([id],state,shuffleKey(filter),p.pass!.id,new Date(+now+1000)),[]);
  for(const other of others.slice(0,4))state=applyRootsAction(state,review(state,other),new Date(+now+2000));
  state=applyRootsAction(state,review(state,others[0]),new Date(+now+3000));
  assert.deepEqual(continueShuffleRound([id],state,shuffleKey(filter),p.pass!.id,new Date(+now+4000)),[]);
  state=applyRootsAction(state,review(state,others[4]),new Date(+now+5000));
  assert.equal(shuffleQueue(state,filter,10,new Date(+now+6000))[0],id);
  assert.deepEqual(continueShuffleRound([id],state,shuffleKey(filter),p.pass!.id,new Date(+now+6000)),[id]);
 }
});

test('the same ten-attempt round can reinsert a miss after five other questions and remove it on success',()=>{
 let state=applyRootsAction(emptyRoots(),start(),now,seeded(42));const attempted:string[]=[];const first=shuffleQueue(state,filter,10,now)[0];
 for(let n=0;n<10;n++){
  const queue=shuffleQueue(state,filter,10-n,new Date(+now+n*1000));const id=queue[0];assert(id);attempted.push(id);
  state=applyRootsAction(state,review(state,id,'reading',n===0?2:3),new Date(+now+n*1000));
 }
 assert.deepEqual(attempted.flatMap((id,n)=>id===first?[n]:[]),[0,6]);
 assert.equal(shuffleProgress(state,filter).completed,9);
 assert(!shuffleQueue(state,filter,124,new Date(+now+600000)).includes(first));
});

test('only cooling retries cannot start a new pass or repeat until two minutes after the latest exposure',()=>{
 let state=applyRootsAction(emptyRoots(),start(),now,seeded(42));const p=shuffleProgress(state,filter),id='word-neurology';
 for(const word of p.remaining.filter(x=>x!==id))state=applyRootsAction(state,review(state,word),now);
 state=applyRootsAction(state,review(state,id,'reading',1),now);
 assert.equal(shuffleProgress(state,filter).completed,p.total-1);assert.deepEqual(shuffleQueue(state,filter,10,new Date(+now+119999)),[]);
 assert.equal(applyRootsAction(state,start(),new Date(+now+1000)),state);
 state=applyRootsAction(state,review(state,id,'listening'),new Date(+now+60000));
 assert.deepEqual(shuffleQueue(state,filter,10,new Date(+now+179999)),[]);
 assert.deepEqual(shuffleQueue(state,filter,10,new Date(+now+180000)),[id]);
});

test('hints remain retries; one independent full recall completes this pass even after a later review elsewhere',()=>{
 let state=applyRootsAction(emptyRoots(),start(),now,seeded(42));const id=shuffleProgress(state,filter).remaining[0];
 state=applyRootsAction(state,{...review(state,id),assisted:true},now);
 assert.equal(shuffleProgress(state,filter).completed,0);assert(shuffleProgress(state,filter).retry.includes(id));
 state=applyRootsAction(state,review(state,id),new Date(+now+120000));assert.equal(shuffleProgress(state,filter).completed,1);
 state=applyRootsAction(state,review(state,id,'reading',1),new Date(+now+240000));
 assert.equal(shuffleProgress(state,filter).completed,1);assert(!shuffleProgress(state,filter).remaining.includes(id));
});

test('existing shuffled progress, IDs, history and cards remain unchanged when old misses are recovered',()=>{
 let state=applyRootsAction(emptyRoots(),start(),now,seeded(42));const p=shuffleProgress(state,filter),[a,b,c]=p.remaining;
 state=applyRootsAction(state,review(state,a),now);state=applyRootsAction(state,review(state,b,'reading',1),now);state=applyRootsAction(state,review(state,c,'reading',2),now);
 const before=JSON.stringify(state),restored=rootsStateSchema.parse(JSON.parse(before)),current=shuffleProgress(restored,filter);
 assert.equal(current.completed,1);assert.deepEqual(new Set(current.retry),new Set([b,c]));assert.equal(current.pass!.id,p.pass!.id);
 assert(shuffleQueue(restored,filter,124,new Date(+now+120000)).includes(b));assert.equal(JSON.stringify(state),before);assert.deepEqual(restored,state);
});
