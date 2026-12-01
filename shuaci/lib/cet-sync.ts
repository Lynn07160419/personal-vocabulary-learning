import {z} from 'zod';
import {cardSchema,cetEventSchema,cetStageSchema,sessionSchema,personalNoteSchema,cetKey,type CetAction,type CetSnapshot} from './cet-model';

const deltaSchema=z.object({
 revision:z.number().int().positive(),baseRevision:z.number().int().positive(),epoch:z.string().uuid(),
 delta:z.object({
  operationId:z.string().uuid(),event:cetEventSchema.optional(),
  card:z.object({key:z.string(),value:cardSchema}).optional(),
  sessions:z.object({upsert:z.array(sessionSchema).max(250),remove:z.array(z.string().uuid()).max(250)}).optional(),
  stage:cetStageSchema.nullable().optional(),
  note:z.object({wordId:z.string(),value:personalNoteSchema}).optional()
 }).strict()
}).strict();
export type CetDelta=z.infer<typeof deltaSchema>;

// Only apply a receipt to the exact snapshot it was based on. Concurrent devices,
// notes, restores or a lost response fall back to the server's latest full state.
export function applyCetDelta(current:CetSnapshot|undefined,raw:unknown):CetSnapshot|null{
 const update=deltaSchema.parse(raw),d=update.delta;
 if(!current||current.revision!==update.baseRevision||current.state.epoch!==update.epoch)return null;
 if(update.revision!==update.baseRevision+1||current.state.operations.includes(d.operationId))throw Error('同步回执版本无效');
 if(!!d.event!==!!d.card||d.event&&(d.event.id!==d.operationId||d.card!.key!==cetKey(d.event.wordId,d.event.skill)||current.state.events.some(event=>event.id===d.event!.id||event.taskId===d.event!.taskId)))throw Error('同步回执的答题记录无效');
 let sessions=current.state.sessions;
 if(d.sessions){
  const upsert=new Map(d.sessions.upsert.map(session=>[session.id,session])),remove=new Set(d.sessions.remove),existing=new Set(sessions.map(session=>session.id));
  if(upsert.size!==d.sessions.upsert.length||[...upsert.keys()].some(id=>remove.has(id)))throw Error('同步回执的练习队列无效');
  sessions=[...sessions.filter(session=>!remove.has(session.id)).map(session=>upsert.get(session.id)??session),...d.sessions.upsert.filter(session=>!existing.has(session.id))];
 }
 return {revision:update.revision,state:{...current.state,
  events:d.event?[...current.state.events,d.event]:current.state.events,
  cards:d.card?{...current.state.cards,[d.card.key]:d.card.value}:current.state.cards,
  sessions,stage:d.stage===undefined?current.state.stage:d.stage,
  personalNotes:d.note?{...current.state.personalNotes,[d.note.wordId]:d.note.value}:current.state.personalNotes,
  operations:[...current.state.operations.slice(-4999),d.operationId]
 }};
}

export function cetUpdateResponse(before:CetSnapshot,next:CetSnapshot,action:CetAction):CetSnapshot|CetDelta{
 if(!['review','lesson','personal-note','start'].includes(action.type)||action.revision!==before.revision||next.revision!==before.revision+1||before.state.epoch!==next.state.epoch)return next;
 const delta:CetDelta['delta']={operationId:action.id};
 if(action.type==='review'){
  const event=next.state.events.at(-1);if(!event||event.id!==action.id)return next;
  const key=cetKey(event.wordId,event.skill);delta.event=event;delta.card={key,value:next.state.cards[key]};
 }
 const oldSessions=new Map(before.state.sessions.map(session=>[session.id,session])),ids=new Set(next.state.sessions.map(session=>session.id));
 const upsert=next.state.sessions.filter(session=>JSON.stringify(oldSessions.get(session.id))!==JSON.stringify(session)),remove=before.state.sessions.filter(session=>!ids.has(session.id)).map(session=>session.id);
 if(upsert.length||remove.length)delta.sessions={upsert,remove};
 if(JSON.stringify(before.state.stage)!==JSON.stringify(next.state.stage))delta.stage=next.state.stage;
 if(action.type==='personal-note')delta.note={wordId:action.wordId,value:next.state.personalNotes[action.wordId]};
 const response:CetDelta={revision:next.revision,baseRevision:before.revision,epoch:before.state.epoch,delta};
 // If a migration or future action changed anything else, send the whole state.
 const rebuilt=applyCetDelta(before,response);
 return rebuilt&&JSON.stringify(rebuilt.state)===JSON.stringify(next.state)?response:next;
}
