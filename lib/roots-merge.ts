import {isDeepStrictEqual} from 'node:util';
import {applyRootsAction,rootsKey,rootsStateSchema,type RootsState} from './roots-learning';

// Explicit deployment reconciliation from a shared snapshot, not last-write-wins sync.
// Each branch must replay exactly before its real review events can be combined.
export function mergeRootProgress(baseline:RootsState,server:RootsState,incoming:RootsState):RootsState{
 for(const state of [baseline,server,incoming])rootsStateSchema.parse(state);
 const old=new Map(baseline.events.map(e=>[e.id,e]));
 type Event=RootsState['events'][number];
 const replay=(events:Event[])=>{
  let next=structuredClone(baseline);
  for(const e of events){
   if(next.operations.includes(e.id))throw Error('Event ID was already used for another operation');
   next=applyRootsAction(next,{type:'review',id:e.id,revision:0,itemId:e.itemId,skill:e.skill,grade:e.grade,assisted:e.assisted,heard:e.skill==='listening',cardVersion:next.cards[rootsKey(e.itemId,e.skill)]?.version??0},new Date(e.at));
  }
  return next;
 };
 const additions=(state:RootsState)=>{
  const events=new Map(state.events.map(e=>[e.id,e]));
  for(const [id,e] of old)if(!isDeepStrictEqual(e,events.get(id)))throw Error('A branch removed or changed an existing review');
  const tail=state.events.filter(e=>!old.has(e.id));
  if(!isDeepStrictEqual(replay(tail).cards,state.cards))throw Error('Branch cards do not match its recorded reviews; manual reconciliation required');
  return tail;
 };
 const union=new Map<string,Event>();
 for(const e of [...additions(server),...additions(incoming)]){
  const previous=union.get(e.id);
  if(previous&&!isDeepStrictEqual(previous,e))throw Error('Conflicting contents for the same review ID');
  union.set(e.id,e);
 }
 const ordered=[...union.values()].sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id));
 const merged=replay(ordered);
 merged.operations=[...new Set([...server.operations,...incoming.operations,...merged.operations])].slice(-5000);
 return rootsStateSchema.parse(merged);
}
