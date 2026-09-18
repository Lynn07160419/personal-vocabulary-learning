import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs';
import { z } from 'zod';
import { seedWords, normalize, type Word, type Deck, type Skill } from './vocabulary';
export type { Word, Deck, Skill };
export const skills:Skill[]=['meaning','spelling','listening'];
export const skillNames:Record<Skill,string>={meaning:'识义',spelling:'拼写',listening:'听辨'};
const scheduler=fsrs({request_retention:0.9});
const wordSchema=z.object({id:z.string().min(1).max(120),term:z.string().trim().min(1).max(160),meaning:z.string().max(1000),pos:z.string().max(50),decks:z.array(z.enum(['medical','cet6'])).min(1).max(2),examples:z.array(z.string().max(1000)).max(6),collocation:z.string().max(300),roots:z.string().max(1000),variants:z.array(z.string().max(160)).max(12),note:z.string().max(2000),source:z.string().max(400)});
const dateString=z.string().datetime();
const cardSchema=z.object({due:dateString,stability:z.number().finite().nonnegative(),difficulty:z.number().finite().nonnegative(),elapsed_days:z.number().finite().nonnegative(),scheduled_days:z.number().finite().nonnegative(),reps:z.number().int().nonnegative(),lapses:z.number().int().nonnegative(),learning_steps:z.number().int().nonnegative(),state:z.number().int().min(0).max(3),last_review:dateString.optional()});
export type SavedCard=z.infer<typeof cardSchema>;
const progressSchema=z.object({card:cardSchema,failures:z.number().int().nonnegative(),paused:z.boolean(),version:z.number().int().nonnegative()});
const reviewSchema=z.object({id:z.string(),wordId:z.string(),skill:z.enum(['meaning','spelling','listening']),at:dateString,grade:z.number().int().min(1).max(4),independent:z.boolean(),delayed:z.boolean(),answer:z.string().max(2000),hinted:z.boolean()});
const settingsSchema=z.object({minutes:z.number().int().min(3).max(30),newLimit:z.number().int().min(0).max(10),listening:z.boolean(),cetDate:z.string().max(10),medicalDate:z.string().max(10)});
export const stateSchema=z.object({schema:z.literal(1),words:z.array(wordSchema).max(3000),cards:z.record(progressSchema),introduced:z.record(dateString),reviews:z.array(reviewSchema).max(100000),settings:settingsSchema,operations:z.array(z.string()).max(2000)}).superRefine((s,ctx)=>{
 const ids=new Set(s.words.map(w=>w.id));if(ids.size!==s.words.length)ctx.addIssue({code:'custom',message:'词条 ID 重复'});
 for(const k of Object.keys(s.cards)){const [id,skill]=k.split('::');if(!ids.has(id)||!skills.includes(skill as Skill))ctx.addIssue({code:'custom',message:'复习状态引用无效词条'});}
 for(const r of s.reviews)if(!ids.has(r.wordId))ctx.addIssue({code:'custom',message:'答题记录引用无效词条'});
 for(const id of Object.keys(s.introduced))if(!ids.has(id))ctx.addIssue({code:'custom',message:'新词记录引用无效词条'});
 if(new Set(s.reviews.map(r=>r.id)).size!==s.reviews.length)ctx.addIssue({code:'custom',message:'答题记录 ID 重复'});
});
export type StudyState=z.infer<typeof stateSchema>;
export type Snapshot={revision:number;state:StudyState};
export const initialState=():StudyState=>({schema:1,words:structuredClone(seedWords),cards:{},introduced:{},reviews:[],settings:{minutes:10,newLimit:5,listening:false,cetDate:'',medicalDate:''},operations:[]});
export const dayKey=(d:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export const cardKey=(id:string,skill:Skill)=>id+'::'+skill;
export const spellingCorrect=(w:Word,answer:string)=>[w.term,...w.variants].some(v=>normalize(v)===normalize(answer));
export function blankExample(w:Word,index:number){const text=w.examples[index%Math.max(1,w.examples.length)]??'';const terms=[w.term,...w.variants].sort((a,b)=>b.length-a.length);let out=text;for(const term of terms){const escaped=term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');out=out.replace(new RegExp(escaped,'gi'),'_____');}return out===text?'':out;}
export function parseImport(text:string,deck:Deck,existing:Word[]){
 const rows=text.split(/\r?\n/).map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')).map(l=>l.replace(/^[-*+]\s+|^\d+\.\s+/,''));const seen=new Set(existing.map(w=>normalize(w.term)));
 return rows.map(line=>{const [term,...rest]=line.split('\t');const meaning=rest.join(' ').trim();const key=normalize(term);const duplicate=seen.has(key);seen.add(key);return {term:term.trim(),meaning,deck,duplicate,valid:term.trim().length>0&&term.length<=160};});
}
export interface Task {word:Word;skill:Skill;fresh:boolean;version:number;}
export function queue(s:StudyState,deck:Deck|'all',now=new Date(),weak=false):Task[]{
 const allowed=s.settings.listening?skills:skills.slice(0,2);
 const words=s.words.filter(w=>w.meaning.trim()&&(deck==='all'||w.decks.includes(deck)));
 const studiedToday=Object.values(s.introduced).filter(d=>dayKey(new Date(d))===dayKey(now)).length;
 const remaining=Math.max(0,s.settings.newLimit-studiedToday);
 const tasks:Task[]=[];
 for(const w of words){if(!s.introduced[w.id])continue;for(const skill of allowed){
 const p=s.cards[cardKey(w.id,skill)];if(p?.paused)continue;
 if((weak&&p&&p.card.lapses>0)||(!weak&&(!p||new Date(p.card.due)<=now))) tasks.push({word:w,skill,fresh:false,version:p?.version??0});
 }}
 tasks.sort((a,b)=>(s.cards[cardKey(a.word.id,a.skill)]?0:1)-(s.cards[cardKey(b.word.id,b.skill)]?0:1)||(s.cards[cardKey(a.word.id,a.skill)]?.card.due??'').localeCompare(s.cards[cardKey(b.word.id,b.skill)]?.card.due??''));
 if(!weak&&remaining>0){const unstudied=words.filter(w=>!s.introduced[w.id]);const ordered:Word[]=[];const med=unstudied.filter(w=>w.decks.includes('medical')),cet=unstudied.filter(w=>!w.decks.includes('medical'));const today=s.words.filter(w=>s.introduced[w.id]&&dayKey(new Date(s.introduced[w.id]))===dayKey(now));let preferCet=today.filter(w=>w.decks.includes('cet6')).length<=today.filter(w=>w.decks.includes('medical')).length;while(med.length||cet.length){const primary=preferCet?cet:med,secondary=preferCet?med:cet;ordered.push((primary.length?primary:secondary).shift()!);preferCet=!preferCet;}tasks.push(...ordered.slice(0,remaining).map(word=>({word,skill:'meaning' as Skill,fresh:true,version:0})));}
 return tasks;
}
const base={operationId:z.string().uuid(),revision:z.number().int().nonnegative()};
export const actionSchema=z.discriminatedUnion('type',[
z.object({...base,type:z.literal('introduce'),wordId:z.string()}),
z.object({...base,type:z.literal('review'),wordId:z.string(),skill:z.enum(['meaning','spelling','listening']),cardVersion:z.number().int().nonnegative(),grade:z.number().int().min(1).max(4),answer:z.string().max(2000),hinted:z.boolean()}),
z.object({...base,type:z.literal('save-word'),word:wordSchema}),
z.object({...base,type:z.literal('import'),rows:z.array(z.object({term:z.string().trim().min(1).max(160),meaning:z.string().max(1000)})).max(500),deck:z.enum(['medical','cet6'])}),
z.object({...base,type:z.literal('settings'),settings:settingsSchema}),
z.object({...base,type:z.literal('resume'),wordId:z.string(),skill:z.enum(['meaning','spelling','listening'])}),
z.object({...base,type:z.literal('restore'),state:z.unknown()})
]);
export type Action=z.infer<typeof actionSchema>;
export class StudyError extends Error{constructor(message:string,public status=400){super(message);}}
export function transition(previous:StudyState,action:Action,now=new Date()):StudyState{
 const s=structuredClone(previous);const w='wordId' in action?s.words.find(w=>w.id===action.wordId):undefined;
 if(action.type==='introduce'){
 if(!w||!w.meaning.trim())throw new StudyError('请先完善这个词的释义');
 if(!s.introduced[w.id]){
 const count=Object.values(s.introduced).filter(v=>dayKey(new Date(v))===dayKey(now)).length;
 if(count>=s.settings.newLimit)throw new StudyError('今天的新词额度已用完，可以继续复习');
 s.introduced[w.id]=now.toISOString();}
 }else if(action.type==='review'){
 if(!w||!s.introduced[w.id])throw new StudyError('请先完成新词学习');
 const key=cardKey(w.id,action.skill),p=s.cards[key];
 if((p?.version??0)!==action.cardVersion)throw new StudyError('另一台设备已更新这个词，请刷新后再练习',409);
 if(p?.paused)throw new StudyError('这个词需要先换一种方式学习');
 let grade=action.grade;
 if(action.hinted || (action.skill!=='meaning'&&!spellingCorrect(w,action.answer)))grade=1;
 const independent=grade>1&&!action.hinted;
 const old=p?.card;
 const input=old?{...old,due:new Date(old.due),last_review:old.last_review?new Date(old.last_review):undefined}:createEmptyCard(now);
 const next=scheduler.next(input as Card,now,grade as Rating.Again|Rating.Hard|Rating.Good|Rating.Easy).card;
 const failures=independent?0:(p?.failures??0)+1;
 s.cards[key]={card:JSON.parse(JSON.stringify(next)),failures,paused:failures>=3,version:(p?.version??0)+1};
 s.reviews.push({id:action.operationId,wordId:w.id,skill:action.skill,at:now.toISOString(),grade,independent,delayed:!!old?.last_review&&now.getTime()-new Date(old.last_review).getTime()>=86400000,answer:action.answer,hinted:action.hinted});
 }else if(action.type==='save-word'){
 const found=s.words.findIndex(w=>w.id===action.word.id);
 if(found>=0)s.words[found]=action.word;else s.words.push(action.word);
 }else if(action.type==='import'){
 for(const row of action.rows){const found=s.words.find(w=>normalize(w.term)===normalize(row.term));if(found){if(!found.decks.includes(action.deck))found.decks.push(action.deck);continue;}
 s.words.push({id:crypto.randomUUID(),term:row.term,meaning:row.meaning,pos:'',decks:[action.deck],examples:[],collocation:'',roots:'',variants:[],note:'',source:'个人导入'});
 }
 }else if(action.type==='settings'){for(const d of [action.settings.cetDate,action.settings.medicalDate])if(d&&!/^\d{4}-\d{2}-\d{2}$/.test(d))throw new StudyError('考试日期格式不正确');s.settings=action.settings;
 }else if(action.type==='resume'){const p=s.cards[cardKey(action.wordId,action.skill)];if(p){p.paused=false;p.failures=0;p.card.due=now.toISOString();p.version++;}
 }else if(action.type==='restore'){
 const parsed=stateSchema.safeParse(action.state);if(!parsed.success)throw new StudyError('备份格式不正确或包含无效引用，未修改现有数据');
 const restored=parsed.data;restored.operations=[...new Set([...restored.operations,action.operationId])].slice(-2000);return restored;
 }
 s.operations=[...s.operations,action.operationId].slice(-2000);return s;
}
export function stats(s:StudyState){
 const delayed=s.reviews.filter(r=>r.delayed);return {delayed:delayed.length,correct:delayed.filter(r=>r.independent).length,total:s.reviews.length,learned:Object.keys(s.introduced).length,paused:Object.entries(s.cards).filter(([,p])=>p.paused)};
}
