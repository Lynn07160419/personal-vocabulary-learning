import test from 'node:test';
import assert from 'node:assert/strict';
import {applyCetAction,currentTask} from '../lib/cet-engine';
import {initialCetState,cetWordSchema,cetStateSchema,type CetAction,type CetSnapshot} from '../lib/cet-model';
import {applyCetDelta,cetUpdateResponse,type CetDelta} from '../lib/cet-sync';
import {resolveCetUpdate} from '../lib/cet-client-sync';
const words=['alpha','beta','gamma'].map(term=>cetWordSchema.parse({id:term,term,meaning:'测试'}));
const now=new Date('2026-12-01T12:00:00+08:00');
function initial():CetSnapshot{return {revision:1,state:initialCetState()};}
function action(s:CetSnapshot,value:Record<string,unknown>){return {id:crypto.randomUUID(),epoch:s.state.epoch,revision:s.revision,...value} as CetAction;}
function apply(s:CetSnapshot,a:CetAction,at=now){return {revision:s.revision+1,state:cetStateSchema.parse(applyCetAction(s.state,a,words,at))};}
function started(){const s=initial();return apply(s,action(s,{type:'start',kind:'diagnostic'}));}
function review(s:CetSnapshot,grade=3){const session=s.state.sessions.at(-1)!,task=currentTask(s.state,session)!;return action(s,{type:'review',sessionId:session.id,taskId:task.id,grade,hintLevel:0,answer:'',seconds:10});}
function exact(s:CetSnapshot,a:CetAction,next=apply(s,a)){
 const receipt=cetUpdateResponse(s,next,a);assert('delta' in receipt);assert.deepEqual(applyCetDelta(s,receipt),next);return receipt as CetDelta;
}
test('compact start and answer receipts reconstruct precisely the persisted queue, card and event',()=>{
 const s=initial();exact(s,action(s,{type:'start',kind:'diagnostic'}));
 const before=started();for(const grade of [1,2,3])exact(before,review(before,grade));
});
test('compact note saves preserve all answers and use the new note version',()=>{
 const s=started(),a=action(s,{type:'personal-note',wordId:'alpha',text:'自己的联想',baseVersion:0});
 const receipt=exact(s,a),next=applyCetDelta(s,receipt)!;
 assert.deepEqual(next.state.events,s.state.events);assert.equal(next.state.personalNotes.alpha.version,1);
 assert.throws(()=>apply(next,action(next,{...a,id:crypto.randomUUID(),baseVersion:0})),/另一台设备/);
});
test('an incomplete recall and lesson continuation preserve the teaching checkpoint',()=>{
 let s=started();s=apply(s,review(s,1));
 const later=new Date(+now+180000),start=action(s,{type:'start',kind:'practice'});s=apply(s,start,later);
 const a=review(s,2),next=apply(s,a,later);exact(s,a,next);assert.equal(next.state.sessions.at(-1)!.lessonEventId,a.id);
 const lesson=action(next,{type:'lesson',sessionId:next.state.sessions.at(-1)!.id,eventId:a.id});
 const receipt=exact(next,lesson);assert.equal(applyCetDelta(next,receipt)!.state.sessions.at(-1)!.lessonEventId,null);
});
test('stale bases, another device and restored epochs never merge into the wrong snapshot',()=>{
 const s=started(),a=review(s),next=apply(s,a),receipt=exact(s,a,next);
 assert.equal(applyCetDelta(next,receipt),null);
 assert.equal(applyCetDelta({...s,state:{...s.state,epoch:crypto.randomUUID()}},receipt),null);
 assert.deepEqual(cetUpdateResponse(s,next,{...a,revision:s.revision-1}),next);
 assert.deepEqual(cetUpdateResponse(next,next,a),next);
});
test('unexpected extra state changes use a full snapshot, and malformed receipts are rejected',()=>{
 const s=started(),a=review(s),next=apply(s,a),receipt=exact(s,a,next);
 const changed={...next,state:{...next.state,settings:{...next.state.settings,dailyMinutes:40}}};
 assert.deepEqual(cetUpdateResponse(s,changed,a),changed);
 assert.throws(()=>applyCetDelta(s,{...receipt,revision:receipt.revision+1}),/版本/);
 assert.throws(()=>applyCetDelta(s,{...receipt,delta:{...receipt.delta,card:{...receipt.delta.card,key:'wrong::reading'}}}),/答题/);
});
test('a late receipt fetches the latest server state instead of overwriting newer notes or progress',async()=>{
 const s=started(),a=review(s),next=apply(s,a),receipt=exact(s,a,next);
 const latest=apply(next,action(next,{type:'personal-note',wordId:'alpha',text:'另一台设备的新笔记',baseVersion:0}));
 const nativeFetch=globalThis.fetch;let calls=0;
 globalThis.fetch=async()=>{calls++;return Response.json(latest);};
 try{assert.deepEqual(await resolveCetUpdate(receipt,s),next);assert.equal(calls,0);assert.deepEqual(await resolveCetUpdate(receipt,latest),latest);assert.equal(calls,1);}finally{globalThis.fetch=nativeFetch;}
});
