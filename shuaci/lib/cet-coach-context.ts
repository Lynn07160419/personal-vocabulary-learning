import {normalize} from './model';
import type {CetWord} from './cet-model';

const stopWords=new Set('a an the i me my you your we our it its is are was were be been this that these those to of in on for and or with how what why can could do does please explain meaning difference between confuse confused confusing similar words word'.split(' '));

export function coachTargets(words:CetWord[],message:string,wordId?:string){
 const mentioned=new Set((message.match(/[a-zA-Z][a-zA-Z'-]*/g)??[]).map(normalize).filter(term=>!stopWords.has(term)));
 return words.filter(word=>word.id===wordId||mentioned.has(normalize(word.term))).slice(0,20);
}

// Spelling distance supplies candidates, never a claim about meaning or etymology.
function distance(a:string,b:string){
 let previous=Array.from({length:b.length+1},(_,i)=>i),beforePrevious=previous;
 for(let i=1;i<=a.length;i++){
  const current=[i];
  for(let j=1;j<=b.length;j++){
   current[j]=Math.min(current[j-1]+1,previous[j]+1,previous[j-1]+Number(a[i-1]!==b[j-1]));
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])current[j]=Math.min(current[j],beforePrevious[j-2]+1);
  }
  beforePrevious=previous;previous=current;
 }
 return previous[b.length];
}

export function coachContextWords(words:CetWord[],message:string,options:{wordId?:string;fallbackIds?:string[];relatedTerms?:string[]}={}){
 const targets=coachTargets(words,message,options.wordId),relevant=[...targets];
 const add=(word:CetWord)=>{if(relevant.length<40&&!relevant.some(item=>item.id===word.id))relevant.push(word);};
 if(!targets.length){
  for(const id of options.fallbackIds??[]){const word=words.find(item=>item.id===id);if(word)add(word);}
  return {targets,relevant};
 }
 const related=new Set((options.relatedTerms??[]).map(normalize));
 for(const word of words)if(related.has(normalize(word.term)))add(word);
 if(/混|相似|类似|類似|像|辨|区别|區別|confus|similar|look.?alike|difference|distinguish|mix.?up/i.test(message)){
  for(const target of targets){
   const term=normalize(target.term);if(!/^[a-z]{4,24}$/.test(term))continue;
   const candidates=words.filter(word=>word.id!==target.id&&/^[a-z]+$/.test(word.term)&&Math.abs(word.term.length-term.length)<=2)
    .map(word=>({word,distance:distance(term,normalize(word.term))}))
    .filter(item=>item.distance<=2)
    .sort((a,b)=>a.distance-b.distance||Math.abs(a.word.term.length-term.length)-Math.abs(b.word.term.length-term.length)||(b.word.frequency??0)-(a.word.frequency??0)||a.word.term.localeCompare(b.word.term));
   for(const candidate of candidates.slice(0,12))add(candidate.word);
  }
 }
 // An explicit new topic must not inherit unrelated words from earlier chats.
 return {targets,relevant};
}
