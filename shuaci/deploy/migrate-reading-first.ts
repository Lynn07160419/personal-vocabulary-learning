import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {database} from '../server/store';
import {readCet} from '../server/cet-store';
import type {CetState} from '../lib/cet-model';

// Run with the service stopped, after a fresh SQLite backup. Never import local study data.
const row=database().prepare('SELECT revision,payload FROM cet_state WHERE id=1').get() as {revision:number;payload:string};
const before=JSON.parse(row.payload) as CetState,after=readCet();
for(const field of ['events','cards','settings','epoch','operations','focusWordIds','confusionGroups','planVersion','appliedProposals'] as const)assert.deepEqual(after.state[field],before[field],field+' changed');
const answered=new Set(before.events.map(e=>e.taskId));let replanned=0;
assert.equal(after.state.sessions.length,before.sessions.length);
for(const [i,old]of before.sessions.entries()){
 const current=after.state.sessions[i];assert.equal(current.id,old.id);assert.equal(current.startedAt,old.startedAt);
 assert.deepEqual(current.tasks.map(t=>t.wordId),old.tasks.map(t=>t.wordId));
 for(const [j,task]of old.tasks.entries()){
  if(answered.has(task.id))assert.deepEqual(current.tasks[j],task);
  else if(current.tasks[j].id!==task.id){assert.equal(current.tasks[j].skill,'reading');replanned++;}
 }
}
console.log(JSON.stringify({revisionBefore:row.revision,revisionAfter:after.revision,eventsPreserved:before.events.length,cardsPreserved:Object.keys(before.cards).length,unansweredTasksReplanned:replanned,eventsSha256:createHash('sha256').update(JSON.stringify(before.events)).digest('hex')}));
