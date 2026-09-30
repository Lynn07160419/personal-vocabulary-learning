import {studyPlanSchema,initialStudyPlan,calendarDate,diagnosticInputSchema,diagnosticSchema,taskIdSchema,planForDate,PLAN_END} from './study-plan';
import {storyLearningSchema,initialStoryLearning,storyTasks,storyChapterSchema} from './story-learning';
import {storyBeat} from './story-scenes';
import { createId } from './id';
import {writingSchema,initialWriting} from './writing';
import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs';
import { z } from 'zod';
import { seedWords, normalize, type Word, type Deck, type Skill } from './vocabulary';
import {campusSchema,campusEventSchema,initialCampus,advanceCampus} from './campus';
export type { Word, Deck, Skill };
export const skills:Skill[]=['meaning','spelling','listening'];
export const skillNames:Record<Skill,string>={meaning:'识义',spelling:'拼写',listening:'听辨'};
const scheduler=fsrs({request_retention:0.9});
const wordSchema=z.object({id:z.string().min(1).max(120),term:z.string().trim().min(1).max(160),meaning:z.string().max(1000),pos:z.string().max(50),decks:z.array(z.enum(['medical','cet6'])).min(1).max(2),examples:z.array(z.string().max(1000)).max(6),collocation:z.string().max(300),roots:z.string().max(1000),variants:z.array(z.string().max(160)).max(12),note:z.string().max(2000),source:z.string().max(400)});
const dateString=z.string().datetime();
const cardSchema=z.object({due:dateString,stability:z.number().finite().nonnegative(),difficulty:z.number().finite().nonnegative(),elapsed_days:z.number().finite().nonnegative(),scheduled_days:z.number().finite().nonnegative(),reps:z.number().int().nonnegative(),lapses:z.number().int().nonnegative(),learning_steps:z.number().int().nonnegative(),state:z.number().int().min(0).max(3),last_review:dateString.optional()});
export type SavedCard=z.infer<typeof cardSchema>;
const progressSchema=z.object({card:cardSchema,failures:z.number().int().nonnegative(),paused:z.boolean(),version:z.number().int().nonnegative()});
const reviewSchema=z.object({id:z.string(),wordId:z.string(),skill:z.enum(['meaning','spelling','listening']),at:dateString,grade:z.number().int().min(1).max(4),independent:z.boolean(),delayed:z.boolean(),answer:z.string().max(2000),hinted:z.boolean(),sessionId:z.string().uuid().optional()});
const feelingSchema=z.enum(['easy','right','hard']);
export type Feeling=z.infer<typeof feelingSchema>;
export const feelingNames:Record<Feeling,string>={easy:'轻松',right:'刚好',hard:'吃力'};
const feedbackSchema=z.object({sessionId:z.string().uuid(),at:dateString,feeling:feelingSchema,newTarget:z.number().int().min(0).max(10)});
const settingsSchema=z.object({minutes:z.number().int().min(3).max(30),newLimit:z.number().int().min(0).max(10),listening:z.boolean(),cetDate:z.string().max(10),medicalDate:z.string().max(10)});
export const stateSchema=z.object({schema:z.literal(1),studyPlan:studyPlanSchema.default(initialStudyPlan),storyLearning:storyLearningSchema.default(initialStoryLearning),writing:z.array(writingSchema).max(520).default(initialWriting),campus:campusSchema.default(initialCampus),words:z.array(wordSchema).max(3000),cards:z.record(progressSchema),introduced:z.record(dateString),reviews:z.array(reviewSchema).max(100000),feedback:z.array(feedbackSchema).max(10000).default([]),settings:settingsSchema,operations:z.array(z.string()).max(2000)}).superRefine((s,ctx)=>{
 for(const e of s.storyLearning.events)if(!s.words.some(w=>w.id===e.wordId))ctx.addIssue({code:'custom',message:'遇词记录引用无效词条'});
 if(new Set(s.storyLearning.events.map(e=>e.id)).size!==s.storyLearning.events.length)ctx.addIssue({code:'custom',message:'遇词记录 ID 重复'});
 const ids=new Set(s.words.map(w=>w.id));if(ids.size!==s.words.length)ctx.addIssue({code:'custom',message:'词条 ID 重复'});
 for(const k of Object.keys(s.cards)){const [id,skill]=k.split('::');if(!ids.has(id)||!skills.includes(skill as Skill))ctx.addIssue({code:'custom',message:'复习状态引用无效词条'});}
 for(const r of s.reviews)if(!ids.has(r.wordId))ctx.addIssue({code:'custom',message:'答题记录引用无效词条'});
 for(const id of Object.keys(s.introduced))if(!ids.has(id))ctx.addIssue({code:'custom',message:'新词记录引用无效词条'});
 if(new Set(s.reviews.map(r=>r.id)).size!==s.reviews.length)ctx.addIssue({code:'custom',message:'答题记录 ID 重复'});
 if(new Set(s.feedback.map(f=>f.sessionId)).size!==s.feedback.length)ctx.addIssue({code:'custom',message:'同一轮反馈重复'});
 for(const f of s.feedback)if(!s.reviews.some(r=>r.sessionId===f.sessionId&&r.at<=f.at))ctx.addIssue({code:'custom',message:'反馈没有对应的练习记录'});
});
export type StudyState=z.infer<typeof stateSchema>;
export type Snapshot={revision:number;state:StudyState};
export const initialState=():StudyState=>({schema:1,studyPlan:initialStudyPlan(),storyLearning:initialStoryLearning(),writing:initialWriting(),campus:initialCampus(),words:structuredClone(seedWords),cards:{},introduced:{},reviews:[],feedback:[],settings:{minutes:10,newLimit:5,listening:false,cetDate:'',medicalDate:''},operations:[]});
export const dayKey=(d:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export const cardKey=(id:string,skill:Skill)=>id+'::'+skill;
// Conservative product rules, not a fitted memory model. FSRS still owns due dates.
// Use seven completed Shanghai days so today's corrections cannot inflate evidence
// or keep changing the workload mid-session. Feedback applies from the next round.
export function adaptivePlan(s:StudyState,now=new Date(),deck:Deck|'all'='all'){
 const midnight=new Date(dayKey(now)+'T00:00:00+08:00').getTime(),since=midnight-7*86400000;
 const enabled=s.settings.listening?skills:skills.slice(0,2);
 const seen=new Set<string>();
 const evidence=s.reviews.filter(r=>r.delayed&&enabled.includes(r.skill)&&new Date(r.at).getTime()>=since&&new Date(r.at).getTime()<midnight).sort((a,b)=>a.at.localeCompare(b.at)).filter(r=>{const key=cardKey(r.wordId,r.skill)+'::'+dayKey(new Date(r.at));if(seen.has(key))return false;seen.add(key);return true;});
 const correct=evidence.filter(r=>r.independent&&!r.hinted).length,rate=evidence.length>=5?correct/evidence.length:null;
 const limit=s.settings.newLimit;
 const memoryCap=rate===null||rate>=.8?limit:rate<.6?Math.floor(limit/2):Math.max(0,limit-1);
 const recent=(s.feedback??[]).filter(f=>new Date(f.at).getTime()<=now.getTime()&&new Date(f.at).getTime()>now.getTime()-7*86400000).sort((a,b)=>b.at.localeCompare(a.at))[0];
 const newTarget=Math.min(memoryCap,recent?.newTarget??limit);
 const reasons:string[]=[];
 if(rate===null)reasons.push(`近 7 个完整日有 ${evidence.length} 次跨日回忆，未满 5 次；暂不据此增减新词。`);
 else reasons.push(`近 7 个完整日跨日独立想起 ${correct}/${evidence.length} 次；${memoryCap<limit?'先减少新词，留力气复习':'遗忘情况允许按设定上限安排'}。`);
 if(recent)reasons.push(`最近反馈「${feelingNames[recent.feeling]}」，新词节奏目标为 ${Math.min(limit,recent.newTarget)} 个；同时遵守遗忘情况与设置上限。`);
 const eligible=new Set(s.words.filter(w=>deck==='all'||w.decks.includes(deck)).map(w=>w.id));
 const focusStats=enabled.map(skill=>{const events=evidence.filter(r=>r.skill===skill&&eligible.has(r.wordId));return {skill,n:events.length,failed:events.filter(r=>!r.independent||r.hinted).length};}).filter(x=>x.n>=3&&x.failed/x.n>=.2).sort((a,b)=>b.failed/b.n-a.failed/a.n||b.failed-a.failed);
 const focus=focusStats[0]?.skill??null;
 return {newTarget,limit,focus,samples:evidence.length,correct,reasons,feedback:recent,focusReason:focus?`${skillNames[focus]}跨日未独立想起 ${focusStats[0].failed}/${focusStats[0].n} 次，优先安排已到期的这类练习。`:'能力样本不足或差异不明显，按到期顺序均衡练习。'};
}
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
 const plan=adaptivePlan(s,now,deck);
 const remaining=Math.max(0,plan.newTarget-studiedToday);
 const tasks:Task[]=[];
 for(const w of words){if(!s.introduced[w.id])continue;for(const skill of allowed){
 const p=s.cards[cardKey(w.id,skill)];if(p?.paused)continue;
 if((weak&&p&&p.card.lapses>0)||(!weak&&(!p||new Date(p.card.due)<=now))) tasks.push({word:w,skill,fresh:false,version:p?.version??0});
 }}
 tasks.sort((a,b)=>(s.cards[cardKey(a.word.id,a.skill)]?0:1)-(s.cards[cardKey(b.word.id,b.skill)]?0:1)||(s.cards[cardKey(a.word.id,a.skill)]?.card.due??'').localeCompare(s.cards[cardKey(b.word.id,b.skill)]?.card.due??''));
 if(!weak&&plan.focus){
 // After two focus reviews today, give another due ability a turn. Preserve
 // earliest-due order inside each group; never pull future cards forward.
 const recent=s.reviews.filter(r=>dayKey(new Date(r.at))===dayKey(now)&&words.some(w=>w.id===r.wordId)).slice(-2);
 const otherTurn=recent.length===2&&recent.every(r=>r.skill===plan.focus);
 tasks.sort((a,b)=>Number((b.skill===plan.focus)!==otherTurn)-Number((a.skill===plan.focus)!==otherTurn));
 }
 if(!weak&&remaining>0){const unstudied=words.filter(w=>!s.introduced[w.id]);const ordered:Word[]=[];const med=unstudied.filter(w=>w.decks.includes('medical')),cet=unstudied.filter(w=>!w.decks.includes('medical'));const today=s.words.filter(w=>s.introduced[w.id]&&dayKey(new Date(s.introduced[w.id]))===dayKey(now));let preferCet=today.filter(w=>w.decks.includes('cet6')).length<=today.filter(w=>w.decks.includes('medical')).length;while(med.length||cet.length){const primary=preferCet?cet:med,secondary=preferCet?med:cet;ordered.push((primary.length?primary:secondary).shift()!);preferCet=!preferCet;}tasks.push(...ordered.slice(0,remaining).map(word=>({word,skill:'meaning' as Skill,fresh:true,version:0})));}
 return tasks;
}
const base={operationId:z.string().uuid(),revision:z.number().int().nonnegative()};
export const actionSchema=z.discriminatedUnion('type',[
z.object({...base,type:z.literal('plan-start'),date:calendarDate}),
z.object({...base,type:z.literal('plan-task'),date:calendarDate,taskId:taskIdSchema,done:z.boolean()}),
z.object({...base,type:z.literal('save-diagnostic'),entry:diagnosticInputSchema,expectedVersion:z.number().int().nonnegative()}),
z.object({...base,type:z.literal('story-select'),chapter:storyChapterSchema}),
z.object({...base,type:z.literal('story-answer'),chapter:storyChapterSchema,step:z.number().int().min(0).max(2),mode:z.enum(['meaning','choice','spelling']).default('spelling'),answer:z.string().trim().min(1).max(2000),hinted:z.boolean(),choice:z.number().int().min(0).max(1)}),
z.object({...base,type:z.literal('story-next'),chapter:storyChapterSchema,step:z.number().int().min(0).max(2)}),
z.object({...base,type:z.literal('story-restart'),chapter:storyChapterSchema}),
z.object({...base,type:z.literal('introduce'),wordId:z.string()}),
z.object({...base,type:z.literal('review'),wordId:z.string(),skill:z.enum(['meaning','spelling','listening']),cardVersion:z.number().int().nonnegative(),grade:z.number().int().min(1).max(4),answer:z.string().max(2000),hinted:z.boolean(),sessionId:z.string().uuid().optional()}),
z.object({...base,type:z.literal('feedback'),sessionId:z.string().uuid(),feeling:feelingSchema}),
z.object({...base,type:z.literal('save-writing'),entry:writingSchema}),
z.object({...base,type:z.literal('campus'),event:campusEventSchema}),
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
 if(s.operations.includes(action.operationId))return s;
 if(action.type==='plan-start'){
 if(s.studyPlan.startDate)throw new StudyError('计划已开始，现有记录保留',409);
 if(action.date<'2026-09-30'||action.date>PLAN_END)throw new StudyError(`开始日期须在 2026-09-30 至 ${PLAN_END} 之间`);
 s.studyPlan.startDate=action.date;
 }else if(action.type==='plan-task'){
 if(action.date>dayKey(now)||!planForDate(s.studyPlan.startDate,action.date).tasks.some(t=>t.id===action.taskId))throw new StudyError('只能记录已开始日期的计划任务');
 let day=s.studyPlan.days.find(d=>d.date===action.date);if(!day){day={date:action.date,done:[]};s.studyPlan.days.push(day);}
 day.done=action.done?[...new Set([...day.done,action.taskId])]:day.done.filter(id=>id!==action.taskId);
 }else if(action.type==='save-diagnostic'){
 const old=s.studyPlan.diagnostics.find(d=>d.id===action.entry.id);
 if((old?.version??0)!==action.expectedVersion)throw new StudyError('这份诊断已更新，请保留草稿并载入已保存版本后再编辑',409);
 if(action.entry.date>dayKey(now))throw new StudyError('实际练习日期不能晚于今天');
 const parsed=diagnosticSchema.safeParse({...action.entry,version:(old?.version??0)+1,updatedAt:now.toISOString()});
 if(!parsed.success)throw new StudyError('诊断数据无效：检查日期、答对数与总题数');
 if(old)s.studyPlan.diagnostics[s.studyPlan.diagnostics.indexOf(old)]=parsed.data;else{if(s.studyPlan.diagnostics.length>=200)throw new StudyError('诊断记录已达到 200 份，请先导出整理');s.studyPlan.diagnostics.push(parsed.data);}
 }else if(action.type==='story-select'){s.storyLearning.active=action.chapter;
 }else if(action.type==='story-restart'){s.storyLearning.progress[action.chapter]={flow:'story' as const,stage:0,step:0,ready:false,choice:null};
 }else if(action.type==='story-next'){
 const p=s.storyLearning.progress[action.chapter];if(!p||p.step!==action.step||!p.ready)throw new StudyError('请先完成当前故事题目',409);
 const count=storyTasks[action.chapter].length;
 s.storyLearning.progress[action.chapter]=p.flow==='story'
 ?{flow:'story',stage:p.step<count-1?p.stage:Math.min(2,p.stage+1),step:p.step<count-1?p.step+1:p.stage<2?0:count,ready:false,choice:null}
 :p.stage<2?{stage:p.stage+1,step:p.step,ready:false,choice:p.choice}:{stage:0,step:p.step+1,ready:false,choice:null};
 }else if(action.type==='story-answer'){
 const p=s.storyLearning.progress[action.chapter]??{flow:'story' as const,stage:0,step:0,ready:false,choice:null};
 if(p.step!==action.step||p.ready)throw new StudyError('故事进度已更新，请刷新',409);
 const mode=action.mode??'spelling';
 const expectedMode=['meaning','choice','spelling'][p.stage];
 if((action.mode??'spelling')!==expectedMode)throw new StudyError('请按认识、选词、拼写的顺序学习',409);
 const task=storyTasks[action.chapter][action.step];
 let word=s.words.find(w=>normalize(w.term)===normalize(task.term));
 if(!word){const seed=seedWords.find(w=>normalize(w.term)===normalize(task.term))!;word={...structuredClone(seed),id:createId()};s.words.push(word);}
 const correct=normalize(action.answer)===normalize(task.term);
 const earlier=s.storyLearning.events.filter(e=>e.chapter===action.chapter&&e.step===action.step&&new Date(e.at).getTime()>now.getTime()-86400000);
 const hinted=mode!=='spelling'||action.hinted||!s.introduced[word.id]||earlier.some(e=>!e.correct||e.hinted);
 const key=cardKey(word.id,'spelling'),progress=s.cards[key];
 const newAllowed=Object.values(s.introduced).filter(v=>dayKey(new Date(v))===dayKey(now)).length<adaptivePlan(s,now).newTarget;
 const scheduled=mode==='spelling'&&(!s.introduced[word.id]?newAllowed:!progress||new Date(progress.card.due)<=now)&&!progress?.paused;
 if(scheduled){
 s.introduced[word.id]??=now.toISOString();
 const old=progress?.card;const grade=correct&&!hinted?3:1;
 const input=old?{...old,due:new Date(old.due),last_review:old.last_review?new Date(old.last_review):undefined}:createEmptyCard(now);
 const next=scheduler.next(input as Card,now,grade as Rating.Again|Rating.Good).card;
 const failures=grade===3?0:(progress?.failures??0)+1;
 s.cards[key]={card:JSON.parse(JSON.stringify(next)),failures,paused:failures>=3,version:(progress?.version??0)+1};
 s.reviews.push({id:action.operationId,wordId:word.id,skill:'spelling',at:now.toISOString(),grade,independent:grade===3,delayed:!!old?.last_review&&now.getTime()-new Date(old.last_review).getTime()>=86400000,answer:action.answer,hinted});
 }
 s.storyLearning.events.push({id:action.operationId,chapter:action.chapter,step:action.step,wordId:word.id,term:word.term,sentence:p.flow==='story'?storyBeat(action.chapter,action.step,p.stage).sentence:task.sentence.replace('____',task.term),answer:action.answer,mode:action.mode??'spelling',correct,hinted,scheduled,at:now.toISOString()});
 s.storyLearning.active=action.chapter;s.storyLearning.progress[action.chapter]={...p,ready:true,choice:action.choice};
 }else if(action.type==='introduce'){
 if(!w||!w.meaning.trim())throw new StudyError('请先完善这个词的释义');
 if(!s.introduced[w.id]){
 const count=Object.values(s.introduced).filter(v=>dayKey(new Date(v))===dayKey(now)).length;
 if(count>=adaptivePlan(s,now).newTarget)throw new StudyError('今天自适应计划的新词额度已用完，可以继续复习');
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
 s.reviews.push({id:action.operationId,wordId:w.id,skill:action.skill,at:now.toISOString(),grade,independent,delayed:!!old?.last_review&&now.getTime()-new Date(old.last_review).getTime()>=86400000,answer:action.answer,hinted:action.hinted,...(action.sessionId?{sessionId:action.sessionId}:{})});
 }else if(action.type==='feedback'){
 s.feedback??=[];
 if(!s.reviews.some(r=>r.sessionId===action.sessionId))throw new StudyError('完成至少一次回忆练习后，才能记录本轮感受');
 const existing=s.feedback.find(f=>f.sessionId===action.sessionId);
 if(existing&&existing.feeling!==action.feeling)throw new StudyError('这轮感受已在另一处保存，请查看最新计划',409);
 if(!existing){const current=adaptivePlan(s,now).newTarget;const target=Math.max(0,Math.min(s.settings.newLimit,current+(action.feeling==='hard'?-2:action.feeling==='easy'?1:0)));s.feedback.push({sessionId:action.sessionId,at:now.toISOString(),feeling:action.feeling,newTarget:target});}
 }else if(action.type==='save-writing'){
 const index=s.writing.findIndex(w=>w.week===action.entry.week);if(index>=0)s.writing[index]=action.entry;else s.writing.push(action.entry);
 }else if(action.type==='campus'){
 try{s.campus=advanceCampus(s.campus,action.event,now);}catch(e){throw new StudyError(e instanceof Error?e.message:'故事记录无法保存',409);}
 }else if(action.type==='save-word'){
 const found=s.words.findIndex(w=>w.id===action.word.id);
 if(found>=0)s.words[found]=action.word;else s.words.push(action.word);
 }else if(action.type==='import'){
 for(const row of action.rows){const found=s.words.find(w=>normalize(w.term)===normalize(row.term));if(found){if(!found.decks.includes(action.deck))found.decks.push(action.deck);continue;}
 s.words.push({id:createId(),term:row.term,meaning:row.meaning,pos:'',decks:[action.deck],examples:[],collocation:'',roots:'',variants:[],note:'',source:'个人导入'});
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
