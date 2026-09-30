import {z} from 'zod';
import {shortStories} from './short-stories';
export const storyChapterSchema=z.number().int().refine(id=>shortStories.some(story=>story.id===id),'故事章节不存在');
export const storyTasks: Record<number,{term:string;prompt:string;sentence:string}[]>={
 1:[{term:'evidence',prompt:'证据：补全搭档的邀请。',sentence:'We need ____ before writing our story.'},{term:'privacy',prompt:'隐私：补全采访约定。',sentence:'We should protect her ____.'},{term:'assess',prompt:'评估：补全编辑桌上的决定。',sentence:'Let’s ____ the evidence first.'}],
 2:[{term:'observation',prompt:'观察：补全实验室笔记。',sentence:'One ____ is not enough.'},{term:'reliable',prompt:'可靠的：补全仪器讨论。',sentence:'We need ____ measurements.'},{term:'pinpoint',prompt:'准确找出：补全最后一次检查。',sentence:'Let’s ____ the problem.'}],
 3:[{term:'prescription',prompt:'处方：补全药房志愿者的介绍。',sentence:'This is a practice ____.'},{term:'regimen',prompt:'治疗方案：补全同伴的问题。',sentence:'Can you explain this treatment ____?'},{term:'pinpoint',prompt:'准确找出：补全打印前的请求。',sentence:'Can you help me ____ the problem?'}],
 4:[{term:'bacterial',prompt:'细菌的：补全海报的主题。',sentence:'The poster discusses ____ resistance.'},{term:'replicate',prompt:'自我复制：补全小组介绍。',sentence:'This paragraph explains how viruses ____.'},{term:'glimmer',prompt:'一丝（希望）：补全谨慎的结论。',sentence:'This finding offers a ____ of hope.'}],
5:[
 {
  "term": "dental",
  "prompt": "在简介里写出“牙科的”。",
  "sentence": "It is about a ____ open day."
 },
 {
  "term": "procedure",
  "prompt": "补上表示“操作过程”的词。",
  "sentence": "The tutor explained the ____."
 },
 {
  "term": "consent",
  "prompt": "写下你们已获得的同意。",
  "sentence": "We have received her ____."
 }
],
6:[
 {
  "term": "resistant",
  "prompt": "写出描述细菌“耐药的”的那个词。",
  "sentence": "It described the bacteria as ____."
 },
 {
  "term": "immune response",
  "prompt": "写出完整的“免疫反应”，共两个英文单词。",
  "sentence": "We kept the expression ____ together."
 },
 {
  "term": "combat",
  "prompt": "用“对抗”补全最后一行，把故事留给下一组。",
  "sentence": "It should explain efforts to ____ resistance."
 }
]
};
export const storyEventSchema=z.object({id:z.string(),chapter:z.number().int(),step:z.number().int(),wordId:z.string(),term:z.string(),sentence:z.string(),answer:z.string().max(2000),mode:z.enum(['meaning','choice','spelling']).default('spelling'),correct:z.boolean(),hinted:z.boolean(),scheduled:z.boolean(),at:z.string().datetime()});
export const storyProgressSchema=z.object({flow:z.enum(['story','serial']).optional(),stage:z.number().int().min(0).max(2).default(2),step:z.number().int().min(0),ready:z.boolean(),choice:z.number().int().min(0).max(1).nullable()});
export const storyLearningSchema=z.object({active:storyChapterSchema.default(1),progress:z.record(storyProgressSchema).default({}),events:z.array(storyEventSchema).max(100000).default([])}).superRefine((s,c)=>{
 for(const [id,p] of Object.entries(s.progress)){const n=storyTasks[Number(id)]?.length;if(!n||p.step>n||(p.step===n&&p.ready))c.addIssue({code:'custom',message:'故事进度无效'});}
 for(const e of s.events)if(!storyTasks[e.chapter]?.[e.step])c.addIssue({code:'custom',message:'故事题目无效'});
});
export const initialStoryLearning=()=>storyLearningSchema.parse({});
export const storyTitle=(id:number)=>shortStories.find(s=>s.id===id)?.title??'';

const distractors:Record<string,string[]>={
 dental:['bacterial','reliable','resistant'],procedure:['pharmacy','prescription','consent'],consent:['observation','regimen','procedure'],resistant:['dental','reliable','bacterial'],'immune response':['treatment plan','dental procedure','practice prescription'],combat:['replicate','prescribe','assess'],
 evidence:['privacy','pharmacy','regimen'],privacy:['evidence','observation','prescription'],assess:['replicate','penetrate','prescribe'],
 observation:['prescription','pharmacy','regimen'],reliable:['bacterial','resistant','dental'],pinpoint:['replicate','prescribe','penetrate'],
 prescription:['observation','privacy','pharmacy'],regimen:['pharmacy','privacy','catheter'],bacterial:['reliable','dental','resistant'],replicate:['assess','pinpoint','prescribe'],glimmer:['regimen','catheter','pharmacy']
};
export function storyOptions(chapter:number,step:number){const task=storyTasks[chapter][step];const options=[...distractors[task.term]];options.splice((chapter+step)%4,0,task.term);return options;}
