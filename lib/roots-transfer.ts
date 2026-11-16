import {rootsKey,rootsStateSchema,type RootsSnapshot} from './roots-learning';

/** A normal review changes one ability, appends one event and one operation. */
export function reviewDelta(baseRevision:number,next:RootsSnapshot,eventId:string){
 const event=next.state.events.at(-1);
 if(!event||event.id!==eventId||next.revision!==baseRevision+1)throw Error('Invalid review delta');
 const key=rootsKey(event.itemId,event.skill);
 return {revision:next.revision,baseRevision,delta:{schema:1 as const,cards:{[key]:next.state.cards[key]},events:[event],operations:[event.id]}};
}

/** null means the client must read a full snapshot; never guess a missing base. */
export function readRootsWriteReply(value:unknown,current:RootsSnapshot|null):RootsSnapshot|null{
 if(!value||typeof value!=='object')throw Error('保存回执无效，请重试。');
 const reply=value as {revision:number;baseRevision?:number;state?:unknown;delta?:unknown};
 if(!Number.isSafeInteger(reply.revision)||reply.revision<0)throw Error('保存回执版本无效，请重试。');
 if(reply.state!==undefined)return {revision:reply.revision,state:rootsStateSchema.parse(reply.state)};
 const delta=rootsStateSchema.parse(reply.delta),event=delta.events[0];
 if(!event||delta.events.length!==1||delta.operations.length!==1||delta.operations[0]!==event.id||Object.keys(delta.cards).length!==1||delta.shufflePasses||delta.shuffleOperations||!Number.isSafeInteger(reply.baseRevision)||reply.revision!==reply.baseRevision!+1)throw Error('保存回执内容无效，请重试。');
 const key=rootsKey(event.itemId,event.skill),card=delta.cards[key];
 if(!card)throw Error('保存回执缺少能力记录，请重试。');
 if(!current)return null;
 if(current.revision>=reply.revision){
  const saved=current.state.events.find(e=>e.id===event.id);
  return saved&&JSON.stringify(saved)===JSON.stringify(event)?current:null;
 }
 if(current.revision!==reply.baseRevision||current.state.events.some(e=>e.id===event.id)||card.version!==(current.state.cards[key]?.version??0)+1)return null;
 return {revision:reply.revision,state:rootsStateSchema.parse({...current.state,cards:{...current.state.cards,[key]:card},events:[...current.state.events,event],operations:[...current.state.operations.slice(-4999),event.id]})};
}
