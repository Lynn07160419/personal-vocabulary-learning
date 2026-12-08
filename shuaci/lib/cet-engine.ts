import {createEmptyCard,fsrs,type Card,type Grade} from 'ts-fsrs';
import {LearningError,normalize} from './model';
import {shuffled,spellingCorrect} from './engine';
import {cetKey,cetSkills,type CetState,type CetWord,type CetTask,type CetSession,type CetAction,type CetSkill} from './cet-model';
import xhsDay4 from '../sources/cet/xhs-day4-20261207.json';
import examWords from '../sources/cet/exam-words-20261208.json';
import paper2Words from '../sources/cet/exam2-words-20261208.json';
const scheduler=fsrs({request_retention:0.9});
const shanghaiDateFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
export const shanghaiDay=(date:Date|string)=>shanghaiDateFormatter.format(new Date(date));
export function histories(s:CetState){const map=new Map<string,CetState['events']>();for(const e of s.events){const key=cetKey(e.wordId,e.skill);if(!map.has(key))map.set(key,[]);map.get(key)!.push(e);}return map;}
// Re-plan only unanswered tasks. Scores, cards, session IDs and the sampled words stay intact.
export function readingFirstQueues(s:CetState,uuid=()=>crypto.randomUUID()):CetState{
 s=reconcileStagePasses(s);
 const answered=new Set(s.events.map(e=>e.taskId)),map=histories(s);let changed=false;
 const sessions=s.sessions.map(session=>({...session,tasks:session.tasks.map(task=>{
  if(answered.has(task.id)||task.skill==='reading'||session.assessment==='full')return task;
  const reading=map.get(cetKey(task.wordId,'reading'))?.at(-1);
  if(session.kind!=='diagnostic'&&reading?.independent)return task;
  changed=true;return {...task,id:uuid(),skill:'reading' as const,kind:session.kind==='diagnostic'?'diagnostic' as const:reading?'review' as const:'new' as const};
 }).filter(task=>{
  // Old practice queues may contain untested abilities. Leave these for assessment instead.
  if(session.kind==='practice'&&!session.scope&&!answered.has(task.id)&&!map.has(cetKey(task.wordId,task.skill))){changed=true;return false;}
  return true;
 })}));
 return changed?{...s,sessions}:s;
}
export function capability(events:CetState['events']){
 const last=events.at(-1);if(!last)return 'unknown';if(!last.independent)return 'weak';
 // Require independent recall on distinct Shanghai days, after the last lapse.
 const lapse=events.findLastIndex(e=>!e.independent),success=events.slice(lapse+1);
 return new Set(success.filter(e=>e.independent).map(e=>shanghaiDay(e.at))).size>=2&&success.some(e=>e.delayed)?'retained':'confirm';
}
export function diagnosticCoverage(s:CetState,words:CetWord[],map=histories(s)){
 const ready=words.filter(w=>w.meaning),tested={reading:0,production:0,spelling:0},remaining={reading:0,production:0,spelling:0},deferred={production:0,spelling:0};
 for(const word of ready){
  const reading=map.get(cetKey(word.id,'reading'))?.at(-1);
  for(const skill of cetSkills){
   if(map.get(cetKey(word.id,skill))?.length)tested[skill]++;
   else if(skill==='reading'||reading?.independent)remaining[skill]++;
   else if(reading)deferred[skill]++;
  }
 }
 const stage=cetSkills.find(skill=>remaining[skill]>0);
 return {total:ready.length,tested,remaining,deferred,stage,done:ready.length>0&&!stage};
}
function reviewCandidates(s:CetState,words:CetWord[],now:Date,map=histories(s),random=Math.random){
 const isSpaced=spacingChecker(s,now);
 return shuffled(words.filter(w=>w.meaning),random).flatMap(w=>cetSkills.flatMap(skill=>{
  const key=cetKey(w.id,skill),latest=map.get(key)?.at(-1),card=s.cards[key];
  if(!latest||(skill!=='reading'&&!map.get(cetKey(w.id,'reading'))?.at(-1)?.independent))return [];
  const weak=!latest.independent,due=!!card&&Date.parse(card.due)<=+now;
  if(!weak&&!due)return [];
  return [{wordId:w.id,skill,weak,due,available:isSpaced(w.id),priority:(weak?4:0)+(due?2:0)+(s.focusWordIds.includes(w.id)?1:0)}];
 })).sort((a,b)=>b.priority-a.priority);
}
export const stageSize=30;
function stagePassedKeys(s:CetState){
 const st=s.stage;if(!st)return new Set<string>();
 const goals=new Set(st.words.map(w=>cetKey(w.wordId,w.skill)));
 const evidence=new Set(s.events.filter(e=>e.kind==='review'&&e.independent&&e.grade===3&&!e.hintLevel&&Date.parse(e.at)>=Date.parse(st.createdAt)).map(e=>cetKey(e.wordId,e.skill)));
 return new Set(st.passed.flatMap(value=>{
  const key=goals.has(value)?value:st.words.find(w=>w.wordId===value);
  const resolved=typeof key==='string'?key:key?cetKey(key.wordId,key.skill):'';
  return resolved&&evidence.has(resolved)?[resolved]:[];
 }));
}
export function reconcileStagePasses(s:CetState):CetState{
 if(!s.stage)return s;
 const passed=[...stagePassedKeys(s)];
 return passed.length===s.stage.passed.length&&passed.every((key,i)=>key===s.stage!.passed[i])?s:{...s,stage:{...s.stage,passed}};
}
export function stageProgress(s:CetState){
 const st=s.stage;if(!st)return null;
 const passed=stagePassedKeys(s);
 return {index:st.index,total:st.words.length,passed:passed.size,done:st.words.length>0&&st.words.every(w=>passed.has(cetKey(w.wordId,w.skill)))};
}
// Lock 30 distinct review words as the current goal. A stage only changes once every word has passed.
function advanceStage(s:CetState,words:CetWord[],now:Date,random=Math.random):CetState{
 const st=s.stage;
 if(st&&st.words.length>0&&!stageProgress(s)?.done)return s;
 const ready=words.filter(w=>w.meaning),seen=new Set<string>(),picked:{wordId:string;skill:CetSkill}[]=[];
 for(const item of reviewCandidates(s,ready,now,histories(s),random)){
  if(seen.has(item.wordId))continue;
  seen.add(item.wordId);picked.push({wordId:item.wordId,skill:item.skill});
  if(picked.length===stageSize)break;
 }
 if(!picked.length)throw new LearningError('目前没有待过关的词。先完成一部分摸底，找出薄弱项后再来复习。');
 return {...s,stage:{index:(st?.index??0)+1,words:picked,passed:[],createdAt:now.toISOString()}};
}
export function cetReport(s:CetState,words:CetWord[],now=new Date()){
 const ready=words.filter(w=>w.meaning),ids=new Set(ready.map(w=>w.id)),map=histories(s),today=shanghaiDay(now),dayEvents=s.events.filter(e=>shanghaiDay(e.at)===today);
 const skills=Object.fromEntries(cetSkills.map(skill=>{const counts={unknown:0,weak:0,confirm:0,retained:0};for(const w of ready)counts[capability(map.get(cetKey(w.id,skill))??[])]++;return [skill,counts];})) as Record<CetSkill,{unknown:number;weak:number;confirm:number;retained:number}>;
 const delayed=s.events.filter(e=>e.delayed),recent=s.events.slice(-60),failure=recent.length?recent.filter(e=>!e.independent).length/recent.length:0;
 const days=Math.max(0,Math.ceil((Date.parse(s.settings.examDate+'T00:00:00+08:00')-Date.parse(today+'T00:00:00+08:00'))/86400000));
 const seconds=s.events.length>=6?Math.max(8,s.events.slice(-180).reduce((a,e)=>a+e.seconds,0)/Math.min(180,s.events.length)):20;
 const unknown=Object.values(skills).reduce((a,b)=>a+b.unknown,0),weak=Object.values(skills).reduce((a,b)=>a+b.weak,0);
 const todayMinutes=Math.round(dayEvents.reduce((a,e)=>a+e.seconds,0)/60),remainingMinutes=Math.max(0,days*s.settings.dailyMinutes-todayMinutes);
 const due=Object.entries(s.cards).filter(([key,c])=>{const [wordId,skill]=key.split('::');return ids.has(wordId)&&Date.parse(c.due)<=+now&&(skill==='reading'||map.get(cetKey(wordId,'reading'))?.at(-1)?.independent);}).length;
 const reviewBudgetLeft=Math.max(0,s.settings.dailyMinutes*60-due*seconds);
 const adjustedCap=Math.min(s.settings.newWordCap,Math.max(0,Math.floor(Math.min(s.settings.dailyMinutes*.3*60,reviewBudgetLeft)/Math.max(45,seconds*3)*(s.settings.feedback==='hard'?.55:s.settings.feedback==='easy'?1.1:1)*(failure>.4?.6:1))));
 const freshToday=new Set(dayEvents.filter(e=>e.kind==='new').map(e=>e.wordId)).size;
 const diagnostic=diagnosticCoverage(s,ready,map);
 const queued=reviewCandidates(s,ready,now,map,()=>.5),review={total:queued.length,weak:queued.filter(x=>x.weak).length,due:queued.filter(x=>!x.weak&&x.due).length,available:queued.filter(x=>x.available).length};
 return {total:words.length,ready:ready.length,pending:words.length-ready.length,skills,days,remainingMinutes,todayMinutes,due,weak,unknown,secondsPerTask:Math.round(seconds),estimatedScreenMinutes:Math.ceil(unknown*seconds/60),newWordCap:adjustedCap,newWordsLeft:Math.max(0,adjustedCap-freshToday),diagnostic,review,diagnosticDone:diagnostic.done,diagnosticAnswered:diagnostic.tested.reading,diagnosticTotal:ready.length,delayed:{count:delayed.length,independent:delayed.filter(e=>e.independent).length},failureRate:failure};
}
function taskIndex(s:CetState){const answered=new Set<string>(),tested=new Set<string>(),reading=new Map<string,boolean>();for(const e of s.events){answered.add(e.taskId);tested.add(cetKey(e.wordId,e.skill));if(e.skill==='reading')reading.set(e.wordId,e.independent);}return {answered,tested,reading};}
function needsAnswer(task:CetTask,session:CetSession,index:ReturnType<typeof taskIndex>){return !index.answered.has(task.id)&&(session.assessment!=='full'||(!index.tested.has(cetKey(task.wordId,task.skill))&&(task.skill==='reading'||index.reading.get(task.wordId))));}
export type CetSessionKind=CetSession['kind']|'spotlight'|'spotlight-review'|'exam'|'exam-review'|'paper2'|'paper2-review';
const spotlightReviewScope='xhs-day4-review-20261207' as const;
const examReviewScope='exam-review-20261208' as const;
const paper2ReviewScope='exam2-review-20261208' as const;
export function activeSession(s:CetState,kind?:CetSessionKind){const index=taskIndex(s);return s.sessions.findLast(x=>(!kind||(kind==='spotlight'?x.scope===xhsDay4.id:kind==='spotlight-review'?x.scope===spotlightReviewScope:kind==='exam'?x.scope===examWords.id:kind==='exam-review'?x.scope===examReviewScope:kind==='paper2'?x.scope===paper2Words.id:kind==='paper2-review'?x.scope===paper2ReviewScope:kind==='practice'?x.kind==='practice'&&!x.scope:x.kind===kind))&&(!!x.lessonEventId||x.tasks.some(t=>needsAnswer(t,x,index))));}
export function currentTask(s:CetState,session:CetSession){const index=taskIndex(s);return session.tasks.find(t=>needsAnswer(t,session,index));}
export function spotlightProgress(s:CetState,words:CetWord[]){
 const byTerm=new Map(words.map(w=>[normalize(w.term),w]));
 const selected=xhsDay4.terms.map(term=>byTerm.get(normalize(term))).filter((word):word is CetWord=>!!word&&!!word.meaning);
 const ids=new Set(selected.map(w=>w.id));
 const answered=new Set(s.events.filter(e=>e.scope===xhsDay4.id&&e.skill==='reading'&&ids.has(e.wordId)).map(e=>e.wordId));
 return {total:xhsDay4.terms.length,answered:answered.size,remaining:selected.filter(w=>!answered.has(w.id)),complete:selected.length===xhsDay4.terms.length&&answered.size===xhsDay4.terms.length,available:selected.length===xhsDay4.terms.length};
}
function spacingChecker(s:CetState,now:Date){
 const last=new Map<string,string>(),recent=new Set<string>();for(const e of s.events)last.set(e.wordId,e.at);
 for(let i=s.events.length-1;i>=0&&recent.size<5;i--)recent.add(s.events[i].wordId);
 return (wordId:string)=>!last.has(wordId)||+now-Date.parse(last.get(wordId)!)>=120000||!recent.has(wordId);
}
export function spotlightReview(s:CetState,words:CetWord[],now=new Date()){
 const allowed=new Set(s.events.filter(e=>e.scope===xhsDay4.id&&e.skill==='reading').map(e=>e.wordId));
 const isSpaced=spacingChecker(s,now),map=histories(s);
 const pending=words.filter(w=>allowed.has(w.id)&&!!w.meaning).flatMap(word=>{
  const latest=map.get(cetKey(word.id,'reading'))?.at(-1),card=s.cards[cetKey(word.id,'reading')];
  if(!latest)return [];
  const weak=!latest.independent,due=!!card&&Date.parse(card.due)<=+now;
  return weak||due?[{word,weak,available:isSpaced(word.id)}]:[];
 });
 return {pending:pending.length,available:pending.filter(item=>item.available).length,items:pending};
}
export function examProgress(s:CetState,words:CetWord[]){
 const byTerm=new Map(words.map(w=>[normalize(w.term),w]));
 const selected=examWords.entries.map(item=>byTerm.get(normalize(item.term))).filter((word):word is CetWord=>!!word&&!!word.meaning);
 const ids=new Set(selected.map(w=>w.id));
 const answered=new Set(s.events.filter(e=>e.scope===examWords.id&&e.skill==='reading'&&ids.has(e.wordId)).map(e=>e.wordId));
 return {total:examWords.entries.length,answered:answered.size,remaining:selected.filter(w=>!answered.has(w.id)),complete:selected.length===examWords.entries.length&&answered.size===examWords.entries.length,available:selected.length===examWords.entries.length};
}
export function examReview(s:CetState,words:CetWord[],now=new Date()){
 const allowed=new Set(s.events.filter(e=>e.scope===examWords.id&&e.skill==='reading').map(e=>e.wordId));
 const spaced=spacingChecker(s,now),map=histories(s);
 const items=words.filter(w=>allowed.has(w.id)&&!!w.meaning).flatMap(word=>{
  const latest=map.get(cetKey(word.id,'reading'))?.at(-1),card=s.cards[cetKey(word.id,'reading')];
  if(!latest)return [];
  const weak=!latest.independent,due=!!card&&Date.parse(card.due)<=+now;
  return weak||due?[{word,weak,available:spaced(word.id)}]:[];
 });
 return {pending:items.length,available:items.filter(item=>item.available).length,items};
}
export function paper2Progress(s:CetState,words:CetWord[]){
 const byTerm=new Map(words.map(w=>[normalize(w.term),w]));
 const selected=paper2Words.entries.map(item=>byTerm.get(normalize(item.term))).filter((word):word is CetWord=>!!word&&!!word.meaning);
 const ids=new Set(selected.map(w=>w.id));
 const answered=new Set(s.events.filter(e=>e.scope===paper2Words.id&&e.skill==='reading'&&ids.has(e.wordId)).map(e=>e.wordId));
 return {total:paper2Words.entries.length,answered:answered.size,remaining:selected.filter(w=>!answered.has(w.id)),complete:selected.length===paper2Words.entries.length&&answered.size===paper2Words.entries.length,available:selected.length===paper2Words.entries.length};
}
export function paper2Review(s:CetState,words:CetWord[],now=new Date()){
 const allowed=new Set(s.events.filter(e=>e.scope===paper2Words.id&&e.skill==='reading').map(e=>e.wordId));
 const spaced=spacingChecker(s,now),map=histories(s);
 const items=words.filter(w=>allowed.has(w.id)&&!!w.meaning).flatMap(word=>{
  const latest=map.get(cetKey(word.id,'reading'))?.at(-1),card=s.cards[cetKey(word.id,'reading')];
  if(!latest)return [];
  const weak=!latest.independent,due=!!card&&Date.parse(card.due)<=+now;
  return weak||due?[{word,weak,available:spaced(word.id)}]:[];
 });
 return {pending:items.length,available:items.filter(item=>item.available).length,items};
}
export function makeSession(s:CetState,words:CetWord[],kind:CetSessionKind,now=new Date(),uuid=()=>crypto.randomUUID(),random=Math.random):CetSession{
 const ready=words.filter(w=>w.meaning),tasks:CetTask[]=[];
 if(kind==='paper2'){
  const progress=paper2Progress(s,ready);if(!progress.available)throw new LearningError('第二套试卷词语还未准备完整，请稍后重试。');
  if(progress.complete)throw new LearningError('这组试卷词语已练完。');
  const spaced=spacingChecker(s,now),candidates=shuffled(progress.remaining.filter(w=>spaced(w.id)),random);
  candidates.slice(0,10).forEach(w=>tasks.push({id:uuid(),wordId:w.id,skill:'reading',kind:'check'}));
  if(!tasks.length)throw new LearningError('剩余词刚练过，先间隔两分钟再继续。');
  return {id:uuid(),kind:'practice',scope:'exam2-words-20261208',tasks,startedAt:now.toISOString()};
 }else if(kind==='paper2-review'){
  const candidates=shuffled(paper2Review(s,ready,now).items.filter(item=>item.available),random).sort((a,b)=>Number(b.weak)-Number(a.weak));
  candidates.slice(0,10).forEach(({word})=>tasks.push({id:uuid(),wordId:word.id,skill:'reading',kind:'check'}));
  if(!tasks.length)throw new LearningError('刚练过的词请先间隔两分钟或练其他词。');
  return {id:uuid(),kind:'practice',scope:paper2ReviewScope,tasks,startedAt:now.toISOString()};
 }else if(kind==='exam'){
  const progress=examProgress(s,ready);if(!progress.available)throw new LearningError('试卷词语还未准备完整，请稍后重试。');
  if(progress.complete)throw new LearningError('这组试卷词语已练完。');
  const spaced=spacingChecker(s,now),candidates=shuffled(progress.remaining.filter(w=>spaced(w.id)),random);
  candidates.slice(0,10).forEach(w=>tasks.push({id:uuid(),wordId:w.id,skill:'reading',kind:'check'}));
  if(!tasks.length)throw new LearningError('剩余词刚练过，先间隔两分钟再继续。');
  return {id:uuid(),kind:'practice',scope:'exam-words-20261208',tasks,startedAt:now.toISOString()};
 }else if(kind==='exam-review'){
  const candidates=shuffled(examReview(s,ready,now).items.filter(item=>item.available),random).sort((a,b)=>Number(b.weak)-Number(a.weak));
  candidates.slice(0,10).forEach(({word})=>tasks.push({id:uuid(),wordId:word.id,skill:'reading',kind:'check'}));
  if(!tasks.length)throw new LearningError('刚练过的词请先间隔两分钟或练其他词。');
  return {id:uuid(),kind:'practice',scope:examReviewScope,tasks,startedAt:now.toISOString()};
 }else if(kind==='spotlight'){
  const progress=spotlightProgress(s,ready);if(!progress.available)throw new LearningError('专项词表尚未准备完整，请稍后重试。');
  if(progress.complete)throw new LearningError('这 50 个词已测完。');
  const spaced=spacingChecker(s,now),candidates=shuffled(progress.remaining.filter(w=>spaced(w.id)),random);
  candidates.slice(0,10).forEach(w=>tasks.push({id:uuid(),wordId:w.id,skill:'reading',kind:'check'}));
  if(!tasks.length)throw new LearningError('剩余词刚练过，先休息两分钟再继续。');
  return {id:uuid(),kind:'practice',scope:'xhs-day4-20261207',tasks,startedAt:now.toISOString()};
 }else if(kind==='spotlight-review'){
  const candidates=shuffled(spotlightReview(s,ready,now).items.filter(item=>item.available),random).sort((a,b)=>Number(b.weak)-Number(a.weak));
  candidates.slice(0,10).forEach(({word})=>tasks.push({id:uuid(),wordId:word.id,skill:'reading',kind:'check'}));
  if(!tasks.length)throw new LearningError('这组词暂时没有可复习的题；刚练过的词请间隔两分钟或先练其他词。');
  return {id:uuid(),kind:'practice',scope:spotlightReviewScope,tasks,startedAt:now.toISOString()};
 }else if(kind==='diagnostic'){
  const map=histories(s),coverage=diagnosticCoverage(s,ready,map),skill=coverage.stage;
  if(!skill)throw new LearningError('全库已逐词完成摸底；词义薄弱的词先进入学习，再补测暂缓的能力。');
  const isSpaced=spacingChecker(s,now),candidates=shuffled(ready.filter(w=>!map.has(cetKey(w.id,skill))&&(skill==='reading'||map.get(cetKey(w.id,'reading'))?.at(-1)?.independent)&&isSpaced(w.id)),random);
  candidates.slice(0,10).forEach(w=>tasks.push({id:uuid(),wordId:w.id,skill,kind:'diagnostic'}));
  if(!tasks.length)throw new LearningError('剩余题目刚练过，先休息两分钟或练其他词，再继续摸底。');
 }else{
  // Reuse the locked stage if it still has unpassed words; otherwise fall back to the review pool.
  const stage=s.stage,active=stage&&stage.words.length>0&&!stageProgress(s)?.done;
  const selected=new Set<string>();
  if(active){
   const isSpaced=spacingChecker(s,now),passed=stagePassedKeys(s),map=histories(s);
   const attempts=new Map<string,number>();
   for(const e of s.events)if(e.kind==='review'&&Date.parse(e.at)>=Date.parse(stage!.createdAt))attempts.set(e.wordId,(attempts.get(e.wordId)??0)+1);
   // Keep introducing unattempted goals. Random ties and least-practised retries
   // stop failures at the front of the locked list from starving the rest.
   const pool=shuffled(stage!.words.filter(w=>!passed.has(cetKey(w.wordId,w.skill))&&isSpaced(w.wordId)),random);
   const fresh=pool.filter(w=>!attempts.has(w.wordId));
   const retries=pool.filter(w=>attempts.has(w.wordId)).sort((a,b)=>attempts.get(a.wordId)!-attempts.get(b.wordId)!);
   while(tasks.length<10&&(fresh.length||retries.length)){
    const item=(fresh.length&&(tasks.length%3!==1||!retries.length)?fresh.shift():retries.shift()??fresh.shift())!;
    if(selected.has(item.wordId))continue;
    const skill=item.skill==='reading'||map.get(cetKey(item.wordId,'reading'))?.at(-1)?.independent?item.skill:'reading';
    selected.add(item.wordId);tasks.push({id:uuid(),wordId:item.wordId,skill,kind:'review'});
   }
  }else{
   for(const item of reviewCandidates(s,ready,now,histories(s),random)){
    if(!item.available||selected.has(item.wordId))continue;
    selected.add(item.wordId);tasks.push({id:uuid(),wordId:item.wordId,skill:item.skill,kind:'review'});
    if(tasks.length===10)break;
   }
  }
 }
 return {id:uuid(),kind,...(kind==='diagnostic'?{assessment:'full' as const}:{}),tasks,startedAt:now.toISOString()};
}
export function applyCetAction(old:CetState,action:CetAction,words:CetWord[],now=new Date()):CetState{
 if(old.operations.includes(action.id))return old;
 if(action.epoch!==old.epoch)throw new LearningError('数据已恢复，请重新读取当前进度。输入已保留。',409);
 if(action.type==='personal-note'){
  if(!words.some(w=>w.id===action.wordId))throw new LearningError('词条不存在');
  const version=old.personalNotes[action.wordId]?.version??0;
  if(version!==action.baseVersion)throw new LearningError('这份笔记已在另一台设备更新，你的输入已保留，请选择要保存的版本。',409);
  // An empty note retains its version so an older device cannot resurrect deleted text.
  return {...old,personalNotes:{...old.personalNotes,[action.wordId]:{text:action.text,version:version+1,updatedAt:now.toISOString()}},operations:[...old.operations.slice(-4999),action.id]};
 }
 let s={...reconcileStagePasses(old),events:[...old.events],cards:{...old.cards}};
 if(action.type==='start'){
  if(activeSession(s,action.kind))return old;
  if(action.kind==='practice')s=advanceStage(s,words,now);
  const session=makeSession(s,words,action.kind,now);if(!session.tasks.length)throw new LearningError('本关剩余的词刚练过，先隔开 5 个其他词或 2 分钟再来。');
  const index=taskIndex(s),unfinished=s.sessions.filter(x=>x.lessonEventId||x.tasks.some(t=>needsAnswer(t,x,index))),complete=s.sessions.filter(x=>!x.lessonEventId&&!x.tasks.some(t=>needsAnswer(t,x,index)));
  if(unfinished.length>=250)throw new LearningError('请先完成已有练习。');
  // Completed batch shells are bounded; every answer and capability card remains in the state.
  const completedLimit=249-unfinished.length,keep=new Set([...unfinished,...complete.slice(Math.max(0,complete.length-completedLimit))].map(x=>x.id));
  s.sessions=[...s.sessions.filter(x=>keep.has(x.id)),session];
 }else if(action.type==='settings'){s.settings=action.settings;s.planVersion++;}
 else if(action.type==='focus'){if(!words.some(w=>w.id===action.wordId))throw new LearningError('词条不存在');s.focusWordIds=[...s.focusWordIds.filter(id=>id!==action.wordId),...(action.enabled?[action.wordId]:[])];s.planVersion++;}
 else if(action.type==='lesson'){
  const session=s.sessions.find(x=>x.id===action.sessionId);
  if(!session||session.lessonEventId!==action.eventId)throw new LearningError('讲解已在另一页面完成，请读取最新进度。',409);
  s.sessions=s.sessions.map(x=>x.id===session.id?{...x,lessonEventId:null}:x);
 }
 else{
  const session=s.sessions.find(x=>x.id===action.sessionId),task=session?.tasks.find(t=>t.id===action.taskId);
  if(!session||!task)throw new LearningError('这一轮已改变，请重新读取进度。',409);
  if(s.events.some(e=>e.taskId===task.id))throw new LearningError('这道题已在另一个页面保存。请读取已保存记录，当前输入不会覆盖它。',409);
  if(session.lessonEventId)throw new LearningError('先看完上一题的讲解，再继续练习。旧页面请先刷新，输入会保留。',409);
  if(currentTask(s,session)?.id!==task.id)throw new LearningError('请按当前题目提交，进度已更新。',409);
  const word=words.find(w=>w.id===task.wordId);if(!word?.meaning)throw new LearningError('该词的释义尚待完善。');
  if(task.skill!=='reading'&&!s.events.findLast(e=>e.wordId===word.id&&e.skill==='reading')?.independent)throw new LearningError('先完成这个词的英译中，完整想起后再测中译英和拼写。请读取最新进度。',409);
  const grade=action.hintLevel?1:task.skill==='spelling'?(spellingCorrect(word,action.answer)?3:1):action.grade,key=cetKey(word.id,task.skill),previous=s.cards[key];
  const card:Card=previous?{...previous,due:new Date(previous.due),last_review:previous.last_review?new Date(previous.last_review):undefined}:createEmptyCard(now);
  s.cards[key]=JSON.parse(JSON.stringify(scheduler.next(card,now,grade as Grade).card));
  const last=s.events.findLast(e=>e.wordId===word.id&&e.skill===task.skill);
  s.events.push({id:action.id,sessionId:session.id,taskId:task.id,wordId:word.id,skill:task.skill,at:now.toISOString(),grade,hintLevel:action.hintLevel,answer:action.answer,seconds:Math.max(1,Math.min(300,action.seconds)),independent:grade===3,delayed:!!last&&+now-Date.parse(last.at)>=86400000,kind:task.kind,...(session.scope?{scope:session.scope}:{})});
  if(session.kind==='practice'&&grade!==3)s.sessions=s.sessions.map(x=>x.id===session.id?{...x,lessonEventId:action.id}:x);
  if(s.stage&&task.kind==='review'&&grade===3&&s.stage.words.some(w=>w.wordId===word.id&&w.skill===task.skill)&&!s.stage.passed.includes(key)){
   s.stage={...s.stage,passed:[...s.stage.passed,key]};
  }
 }
 s.operations=[...s.operations.slice(-4999),action.id];return s;
}
