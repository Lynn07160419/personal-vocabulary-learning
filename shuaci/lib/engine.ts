import {createEmptyCard,fsrs,type Card,type Grade} from 'ts-fsrs';
import {normalize,keyFor,passKey,LearningError,type State,type Action,type Word,type Skill,type Pass} from './model';

const scheduler=fsrs({request_retention:0.9});
export const spellingCorrect=(word:Pick<Word,'term'|'variants'>,answer:string)=>[word.term,...word.variants].some(v=>normalize(v)===normalize(answer));
export function spellingHint(term:string,count:number){let shown=0;return Array.from(term).map(c=>/[a-zA-Z]/.test(c)?(++shown<=count?c:'＿'):c).join(' ');}
export function blankExample(word:Word){let out=word.example;for(const term of [word.term,...word.variants].sort((a,b)=>b.length-a.length))out=out.replace(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),'_____');return out;}
export function spellingDiff(answer:string,expected:string){
 const a=Array.from(normalize(answer)),b=Array.from(normalize(expected));
 const dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=0;i<=a.length;i++)dp[i][0]=i;for(let j=0;j<=b.length;j++)dp[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+Number(a[i-1]!==b[j-1]));
 const parts:{text:string;kind:'same'|'missing'|'extra'}[]=[];let i=a.length,j=b.length;
 while(i||j){if(i&&j&&a[i-1]===b[j-1]){parts.push({text:b[--j],kind:'same'});i--;}else if(j&&dp[i][j]===dp[i][j-1]+1)parts.push({text:b[--j],kind:'missing'});else if(i&&dp[i][j]===dp[i-1][j]+1)parts.push({text:a[--i],kind:'extra'});else{parts.push({text:b[--j],kind:'missing'},{text:a[--i],kind:'extra'});}}
 return parts.reverse();
}
export function eligibleWords(s:State,deckId:string,skill:Skill){const ids=new Set(s.decks.find(d=>d.id===deckId)?.wordIds??[]);return s.words.filter(w=>ids.has(w.id)&&w.meaning.trim()&&(skill!=='listening'||w.audio));}
export function latestEvents(s:State,skill:Skill){return new Map(s.events.filter(e=>e.skill===skill).map(e=>[e.wordId,e]));}
export function stats(s:State,deckId:string,skill:Skill){const words=eligibleWords(s,deckId,skill),latest=latestEvents(s,skill);return {total:words.length,known:words.filter(w=>latest.get(w.id)?.independent).length,weak:words.filter(w=>latest.has(w.id)&&!latest.get(w.id)?.independent).length,fresh:words.filter(w=>!latest.has(w.id)).length};}
export function passProgress(s:State,pass:Pass){
 const events=s.events.filter(e=>e.passId===pass.id&&e.skill===pass.skill),passed=new Set(events.filter(e=>e.independent).map(e=>e.wordId)),seen=new Set(events.map(e=>e.wordId));
 const available=new Set(eligibleWords(s,pass.deckId,pass.skill).map(w=>w.id));
 const remaining=pass.ids.filter(id=>available.has(id)&&!passed.has(id));
 return {completed:pass.ids.filter(id=>passed.has(id)).length,total:pass.ids.length,remaining,fresh:remaining.filter(id=>!seen.has(id)),retry:remaining.filter(id=>seen.has(id))};
}
export function nextWord(s:State,pass:Pass,excluded:string[]=[],now=new Date()):string|undefined{
 const p=passProgress(s,pass),skip=new Set(excluded),events=s.events.filter(e=>e.passId===pass.id&&e.skill===pass.skill),last=events.at(-1);
 const lastWasRetry=!!last&&events.filter(e=>e.wordId===last.wordId).length>1;
 const ready=(id:string)=>{const index=s.events.findLastIndex(e=>e.wordId===id);if(index<0)return true;return +now-+new Date(s.events[index].at)>=120000||new Set(s.events.slice(index+1).map(e=>e.wordId).filter(x=>x!==id)).size>=5;};
 const retry=p.retry.filter(id=>!skip.has(id)&&ready(id)).sort((a,b)=>s.events.findLastIndex(e=>e.wordId===a)-s.events.findLastIndex(e=>e.wordId===b))[0];
 const fresh=p.fresh.find(id=>!skip.has(id));return !lastWasRetry?(retry??fresh):(fresh??retry);
}
export function shuffled<T>(items:T[],random= Math.random){const out=[...items];for(let n=out.length-1;n>0;n--){const j=Math.floor(random()*(n+1));[out[n],out[j]]=[out[j],out[n]];}return out;}
export function applyAction(old:State,action:Action,now=new Date(),uuid=()=>crypto.randomUUID(),random=Math.random):State{
 if(old.operations.includes(action.id)||old.events.some(e=>e.id===action.id))return old;
 if(action.epoch!==old.epoch)throw new LearningError('记录已恢复到另一份备份。请保留当前输入，重新载入后再练习。',409);
 const s=structuredClone(old);
 if(action.type==='restore'){return {...structuredClone(action.state),epoch:uuid(),operations:[...action.state.operations.slice(-4999),action.id]};}
 if(action.type==='import'){
  let deck=action.deckId?s.decks.find(d=>d.id===action.deckId):undefined;
  if(action.deckId&&!deck)throw new LearningError('词库不存在');
  if(!deck){deck={id:uuid(),name:action.name,wordIds:[]};s.decks.push(deck);}
  for(const row of action.rows){
   let word=s.words.find(w=>normalize(w.term)===normalize(row.term)&&normalize(w.meaning)===normalize(row.meaning));
   if(!word&&row.meaning)word=s.words.find(w=>normalize(w.term)===normalize(row.term)&&!w.meaning);
   if(!word&&!row.meaning)word=s.words.find(w=>normalize(w.term)===normalize(row.term));
   if(word){if(!word.meaning&&row.meaning)Object.assign(word,row,{version:word.version+1});}
   else{word={...row,id:uuid(),version:1};s.words.push(word);}
   if(!deck.wordIds.includes(word.id))deck.wordIds.push(word.id);
  }
 }else if(action.type==='edit'){
  const word=s.words.find(w=>w.id===action.wordId);if(!word)throw new LearningError('词条不存在');if(word.version!==action.version)throw new LearningError('词条已被更新。请重新打开编辑，已保存的学习记录仍在。',409);
  if(s.words.some(w=>w.id!==word.id&&normalize(w.term)===normalize(action.content.term)&&normalize(w.meaning)===normalize(action.content.meaning)))throw new LearningError('已有相同词条和词义，请直接使用已有记录。');
  const changed=normalize(word.term)!==normalize(action.content.term);Object.assign(word,action.content,{version:word.version+1});if(changed)delete word.audio;
 }else if(action.type==='start'){
  const key=passKey(action.deckId,action.skill,action.strategy),previous=s.passes[key];
  if(previous&&passProgress(s,previous).remaining.length)return old;
  const latest=latestEvents(s,action.skill);
  const ids=eligibleWords(s,action.deckId,action.skill).filter(w=>action.strategy==='shuffle'||!latest.get(w.id)?.independent).map(w=>w.id);
  if(!ids.length)throw new LearningError(action.skill==='listening'?'没有可练的听辨词条，请先补齐中文和录音，或选择乱序再练。':'这个范围已经完整回忆过，可以选择「乱序刷一遍」。');
  s.passes[key]={id:action.id,deckId:action.deckId,skill:action.skill,strategy:action.strategy,ids:shuffled(ids,random),startedAt:now.toISOString()};
 }else if(action.type==='review'){
  const word=s.words.find(w=>w.id===action.wordId),pass=s.passes[action.passKey];
  if(!word?.meaning||!pass||pass.id!==action.passId||pass.skill!==action.skill||!pass.ids.includes(action.wordId))throw new LearningError('练习范围已改变，请重新载入当前进度。',409);
  if(action.skill==='listening'&&(!word.audio||!action.heard))throw new LearningError('请先完整播放录音，再记录听辨。');
  const grade=action.hintLevel?1:action.skill==='spelling'?(spellingCorrect(word,action.answer)?3:1):action.grade;
  const key=keyFor(word.id,action.skill),previous=s.progress[key];
  const card:Card=previous?{...previous.card,due:new Date(previous.card.due),last_review:previous.card.last_review?new Date(previous.card.last_review):undefined}:createEmptyCard(now);
  const updated=scheduler.next(card,now,grade as Grade).card;
  s.progress[key]={version:(previous?.version??0)+1,card:JSON.parse(JSON.stringify(updated))};
  const last=s.events.findLast(e=>e.wordId===word.id&&e.skill===action.skill);
  s.events.push({id:action.id,wordId:word.id,skill:action.skill,passId:pass.id,at:now.toISOString(),grade,hintLevel:action.hintLevel,answer:action.answer,independent:grade===3,delayed:!!last&&+now-+new Date(last.at)>=86400000});
 }
 s.operations=[...s.operations.slice(-4999),action.id];return s;
}
