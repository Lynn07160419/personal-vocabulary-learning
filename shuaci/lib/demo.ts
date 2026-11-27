import type {State,Word} from './model';
import audio from './demo-audio.json';

const entries=[
 ['deadline','截止日期','n.','The deadline is Friday. I thought it was next week.'],
 ['assignment','作业；任务','n.','Have you started the assignment yet?'],
 ['lecture','讲座；课','n.','I missed the first ten minutes of the lecture.'],
 ['seminar','研讨课','n.','There are only twelve of us in this seminar.'],
 ['library','图书馆','n.','I left my charger at the library again.'],
 ['schedule','日程；时间表','n.','My schedule is pretty full on Thursdays.'],
 ['research','研究','n.','She is doing research on student housing.'],
 ['evidence','证据','n.','That sounds right, but where is the evidence?'],
 ['feedback','反馈','n.','The feedback helped me see what was missing.'],
 ['volunteer','志愿者','n.','Ask a volunteer at the door where to sign in.'],
 ['accommodation','住宿','n.','Finding affordable accommodation took longer than I expected.'],
 ['organize','组织；安排','v.','Let’s organize a study group before the exam.'],
];
export function initialState():State{
 const words:Word[]=entries.map(([term,meaning,pos,example],i)=>({id:`00000000-0000-4000-8000-${String(i+1).padStart(12,'0')}`,version:1,term,meaning,pos,example,hint:'',variants:term==='organize'?['organise']:[],note:'演示词库，非课程原文。',...(audio as Record<string,{src:string;source:string;sourceUrl?:string;license?:string}>)[term]?{audio:(audio as Record<string,{src:string;source:string;sourceUrl?:string;license?:string}>)[term]}:{}}));
 return {schema:1,epoch:crypto.randomUUID(),words,decks:[{id:'00000000-0000-4000-8000-000000000100',name:'校园日常 · 先试 12 词',wordIds:words.map(w=>w.id)}],progress:{},events:[],passes:{},operations:[]};
}
