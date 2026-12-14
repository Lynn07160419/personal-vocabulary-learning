import {z} from 'zod';
import {createEmptyCard,fsrs,type Card,type Grade} from 'ts-fsrs';
import {studyRootItems,rootItemMap,inStudyScope,matchesRootUnit,relatedRootIds,focusRootIds,type RootItem} from './roots-catalog';
import {hasRecording} from './roots-audio';

export type RootSkill='reading'|'listening';
const iso=z.string().datetime();
const savedCard=z.object({due:iso,stability:z.number().finite().nonnegative(),difficulty:z.number().finite().nonnegative(),elapsed_days:z.number().nonnegative(),scheduled_days:z.number().nonnegative(),reps:z.number().int().nonnegative(),lapses:z.number().int().nonnegative(),learning_steps:z.number().int().nonnegative(),state:z.number().int().min(0).max(3),last_review:iso.optional()});
const progress=z.object({card:savedCard,version:z.number().int().positive(),misses:z.number().int().nonnegative()});
const event=z.object({id:z.string().uuid(),itemId:z.string(),skill:z.enum(['reading','listening']),at:iso,grade:z.number().int().min(1).max(4),assisted:z.boolean(),delayed:z.boolean()});
const shuffleFilterSchema=z.object({unit:z.union([z.literal(-1),z.literal(0),z.literal(1),z.literal(2),z.literal(3),z.literal(4),z.literal(5),z.literal(6),z.literal(56),z.literal(99)]),kind:z.enum(['root','word']),skill:z.enum(['reading','listening'])});
const shufflePassSchema=z.object({id:z.string().uuid(),filter:shuffleFilterSchema,ids:z.array(z.string()).min(1).max(1000),afterEvent:z.number().int().nonnegative(),startedAt:iso});
export const rootsStateSchema=z.object({schema:z.literal(1),cards:z.record(progress),events:z.array(event).max(50000),operations:z.array(z.string().uuid()).max(5000),shufflePasses:z.record(shufflePassSchema).optional(),shuffleOperations:z.array(z.string().uuid()).max(5000).optional()}).superRefine((s,ctx)=>{
 for(const k of Object.keys(s.cards)){const parts=k.split('::'),[id,skill]=parts,item=rootItemMap.get(id);if(parts.length!==2||!item||!['reading','listening'].includes(skill))ctx.addIssue({code:'custom',message:'无效能力记录'});}
 if(new Set(s.events.map(e=>e.id)).size!==s.events.length)ctx.addIssue({code:'custom',message:'重复学习记录'});
 for(const e of s.events)if(!rootItemMap.has(e.itemId)||(e.assisted&&e.grade!==1))ctx.addIssue({code:'custom',message:'无效学习记录'});
 if(Object.keys(s.shufflePasses??{}).length>40)ctx.addIssue({code:'custom',message:'乱序范围过多'});
 for(const [key,pass]of Object.entries(s.shufflePasses??{})){
  const allowed=new Set(filteredRoots(pass.filter).map(i=>i.id));
  if(key!==shuffleKey(pass.filter)||pass.afterEvent>s.events.length||new Set(pass.ids).size!==pass.ids.length||pass.ids.some(id=>!allowed.has(id)))ctx.addIssue({code:'custom',message:'无效乱序练习记录'});
 }
});
export type RootsState=z.infer<typeof rootsStateSchema>;
export type RootsSnapshot={revision:number;state:RootsState};
export const emptyRoots=():RootsState=>({schema:1,cards:{},events:[],operations:[]});
const base={id:z.string().uuid(),revision:z.number().int().nonnegative()};
export const rootsActionSchema=z.discriminatedUnion('type',[
 z.object({...base,type:z.literal('review'),itemId:z.string().min(1),skill:z.enum(['reading','listening']),grade:z.number().int().min(1).max(4),assisted:z.boolean(),heard:z.boolean(),cardVersion:z.number().int().nonnegative()}),
 z.object({...base,type:z.literal('restore'),state:rootsStateSchema}),
 z.object({...base,type:z.literal('shuffle-start'),filter:shuffleFilterSchema}),
]);
export type RootsAction=z.infer<typeof rootsActionSchema>;
export const rootsKey=(id:string,skill:RootSkill)=>`${id}::${skill}`;
const scheduler=fsrs({request_retention:0.9});
export function applyRootsAction(state:RootsState,action:RootsAction,now=new Date(),random:()=>number=Math.random):RootsState{
 if(state.operations.includes(action.id)||state.events.some(e=>e.id===action.id))return state;
 if(action.type==='restore'){const next=rootsStateSchema.parse(action.state);next.operations=[...next.operations.slice(-4999),action.id];return next;}
 if(action.type==='shuffle-start'){
  if(shuffleProgress(state,action.filter).remaining.length)return state;
  const ids=filteredRoots(action.filter).map(i=>i.id);
  if(!ids.length)throw Error('当前范围没有可练习的内容。');
  for(let n=ids.length-1;n>0;n--){const j=Math.floor(random()*(n+1));[ids[n],ids[j]]=[ids[j],ids[n]];}
  return rootsStateSchema.parse({...state,shufflePasses:{...state.shufflePasses,[shuffleKey(action.filter)]:{id:action.id,filter:action.filter,ids,afterEvent:state.events.length,startedAt:now.toISOString()}},shuffleOperations:[...(state.shuffleOperations??[]).slice(-4999),action.id],operations:[...state.operations.slice(-4999),action.id]});
 }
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
 const next:RootsState={...state,schema:1,cards:{...state.cards,[key]:{card:serialized,version:(previous?.version??0)+1,misses:grade===1?(previous?.misses??0)+1:0}},events:[...state.events,{id:action.id,itemId:item.id,skill:action.skill,at:now.toISOString(),grade,assisted:action.assisted,delayed:!!last&&now.getTime()-new Date(last.at).getTime()>=86400000}],operations:[...state.operations.slice(-4999),action.id]};
 return rootsStateSchema.parse(next);
}
export type RootFilter={unit:number;kind:'all'|'root'|'word';skill:RootSkill;family?:string};
export function filteredRoots(filter:RootFilter):RootItem[]{return studyRootItems.filter(i=>matchesRootUnit(i,filter.unit)&&(filter.kind==='all'||i.kind===filter.kind)&&(filter.skill!=='listening'||hasRecording(i.id))&&(!filter.family||i.families.includes(filter.family)));}
export const shuffleKey=(filter:Pick<RootFilter,'unit'|'kind'|'skill'>)=>`${filter.unit}:${filter.kind}:${filter.skill}`;
export function shuffleProgress(state:RootsState,filter:Pick<RootFilter,'unit'|'kind'|'skill'>){
 const pass=state.shufflePasses?.[shuffleKey(filter)];
 if(!pass)return {pass:undefined,total:0,completed:0,remaining:[] as string[],fresh:[] as string[],retry:[] as string[]};
 // Completion means an independent full recall during this pass. Historical
 // grades and the saved shuffled order remain unchanged; old misses re-enter.
 const events=state.events.slice(pass.afterEvent).filter(e=>e.skill===pass.filter.skill);
 const seen=new Set(events.map(e=>e.itemId)),passed=new Set(events.filter(e=>e.grade>=3&&!e.assisted).map(e=>e.itemId));
 const remaining=pass.ids.filter(id=>!passed.has(id));
 return {pass,total:pass.ids.length,completed:pass.ids.length-remaining.length,remaining,fresh:remaining.filter(id=>!seen.has(id)),retry:remaining.filter(id=>seen.has(id))};
}
export function shuffleQueue(state:RootsState,filter:Pick<RootFilter,'unit'|'kind'|'skill'>,limit=10,now=new Date()){
 const p=shuffleProgress(state,filter);if(!p.pass)return [];
 const events=state.events.slice(p.pass.afterEvent).filter(e=>e.skill===p.pass!.filter.skill&&p.pass!.ids.includes(e.itemId));
 const last=events.at(-1),lastWasRetry=!!last&&events.filter(e=>e.itemId===last.itemId).length>1;
 const latest=new Map(events.map((e,n)=>[e.itemId,n]));
 const fresh=[...p.fresh],retry=[...p.retry].sort((a,b)=>latest.get(a)!-latest.get(b)!);
 const ready=cramSpacing(state,now),result:string[]=[];let wantRetry=!lastWasRetry;
 while(result.length<limit){
  const retryIndex=retry.findIndex(id=>ready(id,result));
  if(!fresh.length&&retryIndex<0)break;
  const takeRetry=retryIndex>=0&&(wantRetry||!fresh.length);
  result.push(takeRetry?retry.splice(retryIndex,1)[0]:fresh.shift()!);wantRetry=!takeRetry;
 }
 return result;
}
export function continueShuffleRound(ids:string[],state:RootsState,key:string,passId:string,now=new Date()){
 const pass=state.shufflePasses?.[key];if(!pass||pass.id!==passId)return [];
 const p=shuffleProgress(state,pass.filter),remaining=new Set(p.remaining),retry=new Set(p.retry),ready=cramSpacing(state,now);
 const valid=[...new Set(ids)].filter(id=>remaining.has(id));
 const index=valid.findIndex(id=>!retry.has(id)||ready(id));
 // Planned intervening questions are not completed practice. Recheck actual
 // shared history before displaying a retry, including after refresh.
 return index<0?[]:[...valid.slice(index),...valid.slice(0,index)];
}
export function focusedRootReviews(state:RootsState,skill:RootSkill):Set<string>{return new Set(skill==='reading'?focusRootIds.filter(id=>!state.cards[rootsKey(id,'reading')]):[]);}
export function linkedRootReviews(state:RootsState,skill:RootSkill):Record<string,string[]>{
 // A difficult word is a cue to recall its components' meanings, regardless of
 // whether that word was read or heard. Never expand the cue to its word family.
 if(skill!=='reading')return {};
 const links:Record<string,Set<string>>={};
 for(const e of state.events){
  if(e.grade>2&&!e.assisted)continue;
  const word=rootItemMap.get(e.itemId);if(!word||word.kind!=='word'||!inStudyScope(word))continue;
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
 return ids.filter(id=>{const item=rootItemMap.get(id);if(!item||!inStudyScope(item))return false;const e=latest.get(id);return !e||e.grade<=2||e.assisted||!!linked[id];});
}
export const CRAM_GAP_ITEMS=5;
export const CRAM_GAP_MS=120000;
export const CONSOLIDATION_GAP_ITEMS=10;
export const CONSOLIDATION_GAP_MS=300000;
function spacedSince(state:RootsState,index:number,end:number,at:number,gapItems:number,gapMs:number,planned:string[]=[]){
 const previous=state.events[index];if(at-new Date(previous.at).getTime()>=gapMs)return true;
 const others=new Set(planned.filter(id=>id!==previous.itemId));
 for(let n=end-1;n>index&&others.size<gapItems;n--)if(state.events[n].itemId!==previous.itemId)others.add(state.events[n].itemId);
 return others.size>=gapItems;
}
function cramSpacing(state:RootsState,now:Date,gapItems=CRAM_GAP_ITEMS,gapMs=CRAM_GAP_MS){
 // Reading and listening can both expose a meaning; changing modes must not
 // bypass the short gap. Count distinct other items, never duplicate clicks.
 const last=new Map(state.events.map((e,index)=>[e.itemId,{event:e,index}]));
 return (id:string,planned:string[]=[])=>{
  const previous=last.get(id);return !previous||spacedSince(state,previous.index,state.events.length,+now,gapItems,gapMs,planned);
 };
}
// Derive spaced confirmation from existing real answers; no history migration
// or fabricated grades. A miss starts a new learning cycle for that ability.
export function rootConsolidation(state:RootsState,skill:RootSkill,now=new Date()){
 const latest=new Map<string,RootsState['events'][number]>(),lastExposure=new Map<string,number>(),passes=new Map<string,number>();
 state.events.forEach((e,index)=>{
  if(e.skill===skill){
   const previous=latest.get(e.itemId),exposure=lastExposure.get(e.itemId);
   if(e.grade<=2||e.assisted)passes.set(e.itemId,0);
   else if(previous&&previous.grade>=3&&!previous.assisted&&exposure!==undefined&&spacedSince(state,exposure,index,+new Date(e.at),CONSOLIDATION_GAP_ITEMS,CONSOLIDATION_GAP_MS))passes.set(e.itemId,Math.min(2,(passes.get(e.itemId)??0)+1));
   latest.set(e.itemId,e);
  }
  lastExposure.set(e.itemId,index);
 });
 const needed=new Set(remainingRootRound([...latest.keys()],skill,state)),waiting=new Set<string>(),eligible=new Set<string>();
 const ready=cramSpacing(state,now,CONSOLIDATION_GAP_ITEMS,CONSOLIDATION_GAP_MS);
 for(const [id,e] of latest){const item=rootItemMap.get(id);if(!item||!inStudyScope(item)||needed.has(id)||e.grade<3||e.assisted||(passes.get(id)??0)>=2)continue;waiting.add(id);if(ready(id))eligible.add(id);}
 return {passes,waiting,eligible};
}
export function availableCramRound(ids:string[],skill:RootSkill,state:RootsState,now=new Date()){
 const ready=cramSpacing(state,now);
 return remainingRootRound(ids,skill,state).filter(id=>ready(id));
}
export function continueCramRound(ids:string[],skill:RootSkill,state:RootsState,now=new Date()){
 const regular=new Set(remainingRootRound(ids,skill,state)),consolidation=rootConsolidation(state,skill,now).eligible;
 const needed=ids.filter(id=>regular.has(id)||consolidation.has(id)),ready=cramSpacing(state,now),index=needed.findIndex(id=>consolidation.has(id)||ready(id));
 // Defer recently answered items, rather than dropping later planned reviews.
 return index<0?[]:[...needed.slice(index),...needed.slice(0,index)];
}
type CramQueueOptions={now?:Date;random?:()=>number;preferredIds?:string[];includeConsolidation?:boolean};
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
 const eligible=options.includeConsolidation===false?new Set<string>():rootConsolidation(state,filter.skill,options.now??new Date()).eligible;
 const consolidation=shuffle(all.filter(i=>eligible.has(i.id))).slice(0,Math.min(2,limit));
 const regularLimit=Math.max(0,limit-consolidation.length);
 let wantNew=random()<0.5;
 while(result.length<regularLimit){
  const planned=result.map(i=>i.id),nextNew=fresh.findIndex(i=>ready(i.id,planned)),nextReview=review.findIndex(i=>ready(i.id,planned));
  if(nextNew<0&&nextReview<0)break;
  const takeNew=nextNew>=0&&(wantNew||nextReview<0),items=takeNew?fresh:review,index=takeNew?nextNew:nextReview;
  result.push(items.splice(index,1)[0]);wantNew=!takeNew;
 }
 // Consolidation occupies random later slots, leaving regular new/review
 // questions between checks when there are enough questions to do so.
 if(consolidation.length){
  const total=result.length+consolidation.length;
  const first=Math.min(Math.floor(total/2),result.length);
  const slots=Array.from({length:total-first},(_,i)=>first+i);
  const picked:number[]=[];
  while(picked.length<consolidation.length&&slots.length){const choices=slots.filter(n=>picked.every(p=>Math.abs(p-n)>1));const candidates=choices.length?choices:slots;const slot=candidates[Math.floor(random()*candidates.length)];picked.push(slot);slots.splice(slots.indexOf(slot),1);}
  const insert=new Set(picked),mixed:RootItem[]=[];let a=0,b=0;
  for(let n=0;n<total;n++)mixed.push(insert.has(n)?consolidation[b++]:result[a++]);
  return mixed;
 }
 return result;
}
export function cramRootStats(state:RootsState,filter:RootFilter,now=new Date()){
 const all=filteredRoots(filter),remaining=remainingRootRound(all.map(i=>i.id),filter.skill,state);
 const seen=new Set(state.events.filter(e=>e.skill===filter.skill).map(e=>e.itemId));
 const checks=rootConsolidation(state,filter.skill,now);
 return {total:all.length,mastered:all.length-remaining.length,remaining:remaining.length,unseen:remaining.filter(id=>!seen.has(id)).length,cooling:remaining.length-availableCramRound(remaining,filter.skill,state,now).length,consolidation:all.filter(i=>checks.eligible.has(i.id)).length,waitingConsolidation:all.filter(i=>checks.waiting.has(i.id)).length};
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
