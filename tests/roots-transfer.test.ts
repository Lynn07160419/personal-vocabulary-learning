import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {applyRootsAction,emptyRoots,rootsKey,type RootsSnapshot,type RootSkill} from '../lib/roots-learning';
import {reviewDelta,readRootsWriteReply} from '../lib/roots-transfer';
const review=(base:RootsSnapshot,skill:RootSkill='reading')=>{
 const action={type:'review' as const,id:randomUUID(),revision:base.revision,itemId:'word-neurology',skill,grade:3,assisted:false,heard:skill==='listening',cardVersion:base.state.cards[rootsKey('word-neurology',skill)]?.version??0};
 const next={revision:base.revision+1,state:applyRootsAction(base.state,action)};
 return {next,reply:reviewDelta(base.revision,next,action.id)};
};
test('compact review reconstructs the exact saved state and keeps the other ability',()=>{
 const first=review({revision:0,state:emptyRoots()});
 const second=review(first.next,'listening'),before=JSON.stringify(first.next);
 assert.deepEqual(readRootsWriteReply(second.reply,first.next),second.next);
 assert.equal(JSON.stringify(first.next),before);
 assert.deepEqual(readRootsWriteReply(first.next,null),first.next);
});
test('compact reviews preserve shuffled order and history without reinitialization',()=>{
 const state=applyRootsAction(emptyRoots(),{type:'shuffle-start',id:randomUUID(),revision:0,filter:{unit:0,kind:'word',skill:'reading'}});
 const base={revision:1,state},result=review(base),restored=readRootsWriteReply(result.reply,base)!;
 assert.deepEqual(restored,result.next);assert.deepEqual(restored.state.shufflePasses,base.state.shufflePasses);assert.deepEqual(restored.state.shuffleOperations,base.state.shuffleOperations);
});
test('duplicate or slower acknowledgements keep newer device records',()=>{
 const base={revision:0,state:emptyRoots()},first=review(base),second=review(first.next,'listening');
 assert.strictEqual(readRootsWriteReply(first.reply,first.next),first.next);
 assert.strictEqual(readRootsWriteReply(first.reply,second.next),second.next);
 assert.equal(second.next.state.events.length,2);
});
test('missing bases, skipped revisions and a later restore require a full refresh',()=>{
 const base={revision:0,state:emptyRoots()},first=review(base),second=review(first.next);
 assert.equal(readRootsWriteReply(first.reply,null),null);
 assert.equal(readRootsWriteReply(second.reply,base),null);
 assert.equal(readRootsWriteReply(first.reply,{revision:3,state:emptyRoots()}),null);
 const altered=structuredClone(first.next);altered.state.events[0].grade=1;
 assert.equal(readRootsWriteReply(first.reply,altered),null);
});
test('malformed or unrelated deltas cannot overwrite a card',()=>{
 const base={revision:0,state:emptyRoots()},result=review(base);
 assert.throws(()=>readRootsWriteReply({...result.reply,revision:99},base));
 assert.throws(()=>readRootsWriteReply({...result.reply,delta:{...result.reply.delta,operations:[randomUUID()]}},base));
 assert.throws(()=>readRootsWriteReply({...result.reply,delta:{...result.reply.delta,cards:{}}},base));
 const wrong=structuredClone(result.reply);wrong.delta.cards['word-neurology::reading'].version=4;
 assert.equal(readRootsWriteReply(wrong,base),null);
 assert.equal(Object.keys(base.state.cards).length,0);
});
test('compact reconstruction retains the server operation window exactly',()=>{
 const base={revision:5000,state:{...emptyRoots(),operations:Array.from({length:5000},()=>randomUUID())}},result=review(base);
 assert.deepEqual(readRootsWriteReply(result.reply,base),result.next);
 assert.equal(result.next.state.operations.length,5000);
});
