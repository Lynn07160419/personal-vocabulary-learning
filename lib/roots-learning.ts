import {z} from 'zod';
import {createEmptyCard,fsrs,type Card,type Grade} from 'ts-fsrs';
import {rootItems,rootItemMap,relatedRootIds,focusRootIds,type RootItem} from './roots-catalog';
import {hasRecording} from './roots-audio';

export type RootSkill='reading'|'listening';
const iso=z.string().datetime();
const savedCard=z.object({due:iso,stability:z.number().finite().nonnegative(),difficulty:z.number().finite().nonnegative(),elapsed_days:z.number().nonnegative(),scheduled_days:z.number().nonnegative(),reps:z.number().int().nonnegative(),lapses:z.number().int().nonnegative(),learning_steps:z.number().int().nonnegative(),state:z.number().int().min(0).max(3),last_review:iso.optional()});
const progress=z.object({card:savedCard,version:z.number().int().positive(),misses:z.number().int().nonnegative()});
const event=z.object({id:z.string().uuid(),itemId:z.string(),skill:z.enum(['reading','listening']),at:iso,grade:z.number().int().min(1).max(4),assisted:z.boolean(),delayed:z.boolean()});
export const rootsStateSchema=z.object({schema:z.literal(1),cards:z.record(progress),events:z.array(event).max(50000),operations:z.array(z.string().uuid()).max(5000)}).superRefine((s,ctx)=>{
 for(const k of Object.keys(s.cards)){const parts=k.split('::'),[id,skill]=parts,item=rootItemMap.get(id);if(parts.length!==2||!item||!['reading','listening'].includes(skill))ctx.addIssue({code:'custom',message:'无效能力记录'});}
 if(new Set(s.events.map(e=>e.id)).size!==s.events.length)ctx.addIssue({code:'custom',message:'重复学习记录'});
 for(const e of s.events)if(!rootItemMap.has(e.itemId)||(e.assisted&&e.grade!==1))ctx.addIssue({code:'custom',message:'无效学习记录'});
});
export type RootsState=z.infer<typeof rootsStateSchema>;
export type RootsSnapshot={revision:number;state:RootsState};
export const emptyRoots=():RootsState=>({schema:1,cards:{},events:[],operations:[]});
const base={id:z.string().uuid(),revision:z.number().int().nonnegative()};
export const rootsActionSchema=z.discriminatedUnion('type',[
 z.object({...base,type:z.literal('review'),itemId:z.string().min(1),skill:z.enum(['reading','listening']),grade:z.number().int().min(1).max(4),assisted:z.boolean(),heard:z.boolean(),cardVersion:z.number().int().nonnegative()}),
 z.object({...base,type:z.literal('restore'),state:rootsStateSchema}),
]);
export type RootsAction=z.infer<typeof rootsActionSchema>;
export const rootsKey=(id:string,skill:RootSkill)=>`${id}::${skill}`;
const scheduler=fsrs({request_retention:0.9});
export function applyRootsAction(state:RootsState,action:RootsAction,now=new Date()):RootsState{
 if(state.operations.includes(action.id)||state.events.some(e=>e.id===action.id))return state;
 if(action.type==='restore'){const next=rootsStateSchema.parse(action.state);next.operations=[...next.operations.slice(-4999),action.id];return next;}
 const item=rootItemMap.get(action.itemId);
 if(!item)throw Error('没有找到这个学习条目。');
 if(action.skill==='listening'&&(!action.heard||!hasRecording(item.id)))throw Error('听辨须先完整播放已有的词典录音。');
 const key=rootsKey(item.id,action.skill),previous=state.cards[key];
 if((previous?.version??0)!==action.cardVersion)throw Error('词条进度已更新，请重新开始这一题。');
 const card:Card=previous?{...previous.card,due:new Date(previous.card.due),last_review:previous.card.last_review?new Date(previous.card.last_review):undefined}:createEmptyCard(now);
 const grade=action.assisted?1:action.grade;
 const nextCard=scheduler.next(card,now,grade as Grade).card;
 const serialized=JSON.parse(JSON.stringify(nextCard));
 const last=state.events.findLast(e=>e.itemId===item.id&&e.skill===action.skill);
 const next:RootsState={schema:1,cards:{...state.cards,[key]:{card:serialized,version:(previous?.version??0)+1,misses:grade===1?(previous?.misses??0)+1:0}},events:[...state.events,{id:action.id,itemId:item.id,skill:action.skill,at:now.toISOString(),grade,assisted:action.assisted,delayed:!!last&&now.getTime()-new Date(last.at).getTime()>=86400000}],operations:[...state.operations.slice(-4999),action.id]};
 return rootsStateSchema.parse(next);
}
export type RootFilter={unit:number;kind:'all'|'root'|'word';skill:RootSkill;family?:string};
export function filteredRoots(filter:RootFilter):RootItem[]{return rootItems.filter(i=>(!filter.unit||i.units.includes(filter.unit))&&(filter.kind==='all'||i.kind===filter.kind)&&(filter.skill!=='listening'||hasRecording(i.id))&&(!filter.family||i.families.includes(filter.family)));}
export function focusedRootReviews(state:RootsState,skill:RootSkill):Set<string>{return new Set(skill==='reading'?focusRootIds.filter(id=>!state.cards[rootsKey(id,'reading')]):[]);}
export function linkedRootReviews(state:RootsState,skill:RootSkill):Record<string,string[]>{
 // A difficult word is a cue to recall its components' meanings, regardless of
 // whether that word was read or heard. Never expand the cue to its word family.
 if(skill!=='reading')return {};
 const links:Record<string,Set<string>>={};
 for(const e of state.events){
  if(e.grade>2&&!e.assisted)continue;
  const word=rootItemMap.get(e.itemId);if(!word||word.kind!=='word')continue;
  for(const id of relatedRootIds(word)){
   const reviewed=state.cards[rootsKey(id,'reading')]?.card.last_review;
   if(reviewed&&new Date(reviewed)>=new Date(e.at))continue;
   (links[id]??=new Set()).add(word.id);
  }
 }
 return Object.fromEntries(Object.entries(links).map(([id,words])=>[id,[...words]]));
}
export function weakRootItems(state:RootsState,skill:RootSkill,unit=0,kind:RootFilter['kind']='all'){
 const latest=new Map(state.events.filter(e=>e.skill===skill).map(e=>[e.itemId,e]));
 const linked=linkedRootReviews(state,skill),focused=focusedRootReviews(state,skill);
 return filteredRoots({unit,kind,skill}).filter(i=>focused.has(i.id)||!!linked[i.id]||(latest.get(i.id)?.grade??3)<=2||(state.cards[rootsKey(i.id,skill)]?.misses??0)>0);
}
export function rootQueue(state:RootsState,filter:RootFilter,now=new Date(),limit=10){
 const all=filteredRoots(filter),linked=linkedRootReviews(state,filter.skill),focused=focusedRootReviews(state,filter.skill);
 const due=all.filter(i=>state.cards[rootsKey(i.id,filter.skill)]&&new Date(state.cards[rootsKey(i.id,filter.skill)].card.due)<=now).sort((a,b)=>state.cards[rootsKey(a.id,filter.skill)].card.due.localeCompare(state.cards[rootsKey(b.id,filter.skill)].card.due));
 const priority=[...all.filter(i=>focused.has(i.id)),...due,...all.filter(i=>linked[i.id])],seen=new Set(priority.map(i=>i.id));
 const fresh=all.filter(i=>!seen.has(i.id)&&!state.cards[rootsKey(i.id,filter.skill)]);
 // Do not pad a round with learned items that are not due yet.
 return [...new Map([...priority,...fresh].map(i=>[i.id,i])).values()].slice(0,limit);
}
export function remainingRootRound(ids:string[],skill:RootSkill,state:RootsState){
 const linked=linkedRootReviews(state,skill),latest=new Map(state.events.filter(e=>e.skill===skill).map(e=>[e.itemId,e]));
 return ids.filter(id=>{const e=latest.get(id);return !e||e.grade<=2||e.assisted||!!linked[id];});
}
export const CRAM_GAP_ITEMS=5;
export const CRAM_GAP_MS=120000;
function cramSpacing(state:RootsState,now:Date){
 // Reading and listening can both expose a meaning; changing modes must not
 // bypass the short gap. Count distinct other items, never duplicate clicks.
 const last=new Map(state.events.map((e,index)=>[e.itemId,{event:e,index}]));
 return (id:string,planned:string[]=[])=>{
  const previous=last.get(id);if(!previous||+now-new Date(previous.event.at).getTime()>=CRAM_GAP_MS)return true;
  const others=new Set(planned.filter(other=>other!==id));
  for(let n=state.events.length-1;n>previous.index&&others.size<CRAM_GAP_ITEMS;n--)if(state.events[n].itemId!==id)others.add(state.events[n].itemId);
  return others.size>=CRAM_GAP_ITEMS;
 };
}
export function availableCramRound(ids:string[],skill:RootSkill,state:RootsState,now=new Date()){
 const ready=cramSpacing(state,now);
 return remainingRootRound(ids,skill,state).filter(id=>ready(id));
}
export function continueCramRound(ids:string[],skill:RootSkill,state:RootsState,now=new Date()){
 const needed=remainingRootRound(ids,skill,state),ready=cramSpacing(state,now),index=needed.findIndex(id=>ready(id));
 // Defer recently answered items, rather than dropping later planned reviews.
 return index<0?[]:[...needed.slice(index),...needed.slice(0,index)];
}
type CramQueueOptions={now?:Date;random?:()=>number;preferredIds?:string[]};
// Shuffle within each pool, then alternate new and reviewed material. Planned
// intervening questions may release a recent item later in this same round;
// the client checks the real shared history again before displaying it.
export function cramRootQueue(state:RootsState,filter:RootFilter,limit=10,options:CramQueueOptions={}){
 const random=options.random??Math.random,ready=cramSpacing(state,options.now??new Date());
 const all=filteredRoots(filter),needed=new Set(remainingRootRound(all.map(i=>i.id),filter.skill,state));
 const seen=new Set(state.events.filter(e=>e.skill===filter.skill).map(e=>e.itemId));
 const preferred=new Set([...options.preferredIds??[],...focusedRootReviews(state,filter.skill)]);
 const shuffle=(items:RootItem[])=>{const result=[...items];for(let n=result.length-1;n>0;n--){const j=Math.floor(random()*(n+1));[result[n],result[j]]=[result[j],result[n]];}return result;};
 const pool=(fresh:boolean)=>{const items=all.filter(i=>needed.has(i.id)&&!seen.has(i.id)===fresh);return [...shuffle(items.filter(i=>preferred.has(i.id))),...shuffle(items.filter(i=>!preferred.has(i.id)))];};
 const fresh=pool(true),review=pool(false),result:RootItem[]=[];
 let wantNew=random()<0.5;
 while(result.length<limit){
  const planned=result.map(i=>i.id),nextNew=fresh.findIndex(i=>ready(i.id,planned)),nextReview=review.findIndex(i=>ready(i.id,planned));
  if(nextNew<0&&nextReview<0)break;
  const takeNew=nextNew>=0&&(wantNew||nextReview<0),items=takeNew?fresh:review,index=takeNew?nextNew:nextReview;
  result.push(items.splice(index,1)[0]);wantNew=!takeNew;
 }
 return result;
}
export function cramRootStats(state:RootsState,filter:RootFilter,now=new Date()){
 const all=filteredRoots(filter),remaining=remainingRootRound(all.map(i=>i.id),filter.skill,state);
 const seen=new Set(state.events.filter(e=>e.skill===filter.skill).map(e=>e.itemId));
 return {total:all.length,mastered:all.length-remaining.length,remaining:remaining.length,unseen:remaining.filter(id=>!seen.has(id)).length,cooling:remaining.length-availableCramRound(remaining,filter.skill,state,now).length};
}
export function rootStats(state:RootsState,skill:RootSkill,now=new Date(),filter:Pick<RootFilter,'unit'|'kind'>={unit:0,kind:'all'}){
 const items=filteredRoots({...filter,skill});
 const reviewed=items.filter(i=>state.cards[rootsKey(i.id,skill)]).length;
 const linked=linkedRootReviews(state,skill),focused=focusedRootReviews(state,skill);
 const due=items.filter(i=>{const p=state.cards[rootsKey(i.id,skill)];return focused.has(i.id)||!!linked[i.id]||(p&&new Date(p.card.due)<=now);}).length;
 const ids=new Set(items.map(i=>i.id));
 const delayed=state.events.filter(e=>e.skill===skill&&e.delayed&&ids.has(e.itemId));
 return {reviewed,due,total:items.length,delayed:delayed.length,independent:delayed.filter(e=>e.grade>1&&!e.assisted).length};
}
