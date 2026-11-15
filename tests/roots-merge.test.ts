import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {applyRootsAction,emptyRoots,rootsKey,type RootsState} from '../lib/roots-learning';
import {mergeRootProgress} from '../lib/roots-merge';
const now=new Date('2026-11-15T08:00:00Z');
const grade=(s:RootsState,itemId:string,n:number,minutes:number,id:string=randomUUID())=>applyRootsAction(s,{type:'review',id,revision:0,itemId,skill:'reading',grade:n,assisted:false,heard:false,cardVersion:s.cards[rootsKey(itemId,'reading')]?.version??0},new Date(+now+minutes*60000));
test('deployment reconciliation preserves both branches, replays overlapping abilities, deduplicates IDs and leaves untouched cards intact',()=>{
 const baseline=grade(grade(emptyRoots(),'root-neuro',3,0),'root-cerebro',3,1);
 const local=grade(baseline,'root-neuro',1,2);
 const server=grade(baseline,'root-neuro',3,3);
 const merged=mergeRootProgress(baseline,server,local);
 assert.equal(merged.events.length,4);assert.equal(new Set(merged.events.map(e=>e.id)).size,4);
 for(const event of [...server.events,...local.events])assert.deepEqual(merged.events.find(e=>e.id===event.id),event);
 assert.deepEqual(merged.cards['root-cerebro::reading'],baseline.cards['root-cerebro::reading']);
 const expected=grade(local,'root-neuro',3,3,server.events.at(-1)!.id);
 assert.deepEqual(merged.cards,expected.cards);
 assert.deepEqual(mergeRootProgress(baseline,merged,local),merged);
 assert.equal(server.events.length,3);assert.equal(local.events.length,3);
});
test('reconciliation refuses removed events, edited cards and conflicting review identities',()=>{
 const baseline=grade(emptyRoots(),'root-neuro',3,0),local=grade(baseline,'root-neuro',1,2),server=grade(baseline,'root-neuro',3,3);
 assert.throws(()=>mergeRootProgress(baseline,{...server,events:server.events.slice(1)},local),/removed or changed/);
 const changed=structuredClone(server);changed.cards['root-neuro::reading'].card.stability+=10;
 assert.throws(()=>mergeRootProgress(baseline,changed,local),/do not match/);
 const conflicting=grade(baseline,'root-neuro',2,2,local.events.at(-1)!.id);
 assert.throws(()=>mergeRootProgress(baseline,conflicting,local),/same review ID/);
});
