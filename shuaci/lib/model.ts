import {z} from 'zod';

export const skillSchema=z.enum(['reading','listening','spelling']);
export type Skill=z.infer<typeof skillSchema>;
export const skillNames:Record<Skill,string>={reading:'看词识义',listening:'听音识义',spelling:'中文拼写'};
export const normalize=(s:string)=>s.normalize('NFKC').trim().toLowerCase().replace(/[‘’]/g,"'").replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ');
export const audioSchema=z.object({src:z.string().regex(/^\/(?:api\/audio\/[a-f0-9-]+|demo-audio\/[a-z-]+)\.(?:mp3|ogg|wav|m4a)$/),source:z.string().max(300),sourceUrl:z.string().url().refine(s=>s.startsWith('https://'),'录音来源需为 HTTPS 页面').optional(),license:z.string().max(300).optional()});
export const contentSchema=z.object({term:z.string().trim().min(1).max(120).refine(s=>/[a-zA-Z]/.test(s)&&!/[\u3400-\u9fff<>]/.test(s),'英文列需要包含英文'),meaning:z.string().trim().max(1000),pos:z.string().max(50).default(''),example:z.string().max(1200).default(''),hint:z.string().max(500).default(''),variants:z.array(z.string().trim().min(1).max(120)).max(12).default([]),note:z.string().max(2000).default('')});
export const wordSchema=contentSchema.extend({id:z.string().uuid(),version:z.number().int().positive(),audio:audioSchema.optional()});
export type Word=z.infer<typeof wordSchema>;
export type WordContent=z.infer<typeof contentSchema>;
const iso=z.string().datetime();
const savedCard=z.object({due:iso,stability:z.number().finite().nonnegative(),difficulty:z.number().finite().nonnegative(),elapsed_days:z.number().finite().nonnegative(),scheduled_days:z.number().finite().nonnegative(),reps:z.number().int().nonnegative(),lapses:z.number().int().nonnegative(),learning_steps:z.number().int().nonnegative(),state:z.number().int().min(0).max(3),last_review:iso.optional()});
export const progressSchema=z.object({version:z.number().int().positive(),card:savedCard});
export const eventSchema=z.object({id:z.string().uuid(),wordId:z.string().uuid(),skill:skillSchema,passId:z.string().uuid(),at:iso,grade:z.number().int().min(1).max(3),hintLevel:z.number().int().min(0).max(200),answer:z.string().max(500),independent:z.boolean(),delayed:z.boolean()});
export const passSchema=z.object({id:z.string().uuid(),deckId:z.string().uuid(),skill:skillSchema,strategy:z.enum(['focus','shuffle']),ids:z.array(z.string().uuid()).max(5000),startedAt:iso});
export type Pass=z.infer<typeof passSchema>;
export const stateSchema=z.object({schema:z.literal(1),epoch:z.string().uuid(),words:z.array(wordSchema).max(5000),decks:z.array(z.object({id:z.string().uuid(),name:z.string().trim().min(1).max(80),wordIds:z.array(z.string().uuid()).max(5000)})).max(100),progress:z.record(progressSchema),events:z.array(eventSchema).max(100000),passes:z.record(passSchema),operations:z.array(z.string().uuid()).max(5000)}).superRefine((s,ctx)=>{
 const words=new Set(s.words.map(w=>w.id)),decks=new Set(s.decks.map(d=>d.id));
 const bad=(message:string)=>ctx.addIssue({code:'custom',message});
 if(words.size!==s.words.length||decks.size!==s.decks.length)bad('词条或词库 ID 重复');
 for(const d of s.decks)if(d.wordIds.some(id=>!words.has(id))||new Set(d.wordIds).size!==d.wordIds.length)bad('词库引用无效');
 for(const key of Object.keys(s.progress)){const [id,skill,...extra]=key.split('::');if(!words.has(id)||!skillSchema.safeParse(skill).success||extra.length)bad('能力记录引用无效');}
 if(new Set(s.events.map(e=>e.id)).size!==s.events.length)bad('答题记录重复');
 for(const e of s.events)if(!words.has(e.wordId)||e.independent!==(e.grade===3&&e.hintLevel===0)||(e.hintLevel>0&&e.grade!==1))bad('答题记录无效');
 for(const [key,p]of Object.entries(s.passes))if(key!==passKey(p.deckId,p.skill,p.strategy)||!decks.has(p.deckId)||p.ids.some(id=>!words.has(id))||new Set(p.ids).size!==p.ids.length)bad('练习遍次无效');
});
export type State=z.infer<typeof stateSchema>;
export type Snapshot={revision:number;state:State};
export const keyFor=(id:string,skill:Skill)=>id+'::'+skill;
export const passKey=(deckId:string,skill:Skill,strategy:'focus'|'shuffle')=>`${deckId}::${skill}::${strategy}`;
const base={id:z.string().uuid(),revision:z.number().int().nonnegative(),epoch:z.string().uuid()};
export const actionSchema=z.discriminatedUnion('type',[
 z.object({...base,type:z.literal('import'),deckId:z.string().uuid().optional(),name:z.string().trim().min(1).max(80),rows:z.array(contentSchema).min(1).max(1000)}),
 z.object({...base,type:z.literal('edit'),wordId:z.string().uuid(),version:z.number().int().positive(),content:contentSchema}),
 z.object({...base,type:z.literal('start'),deckId:z.string().uuid(),skill:skillSchema,strategy:z.enum(['focus','shuffle'])}),
 z.object({...base,type:z.literal('review'),wordId:z.string().uuid(),skill:skillSchema,passId:z.string().uuid(),passKey:z.string().max(200),grade:z.number().int().min(1).max(3),hintLevel:z.number().int().min(0).max(200),answer:z.string().max(500),heard:z.boolean()}),
 z.object({...base,type:z.literal('restore'),state:stateSchema}),
]);
export type Action=z.infer<typeof actionSchema>;
export class LearningError extends Error{constructor(message:string,public status=400){super(message);}}
