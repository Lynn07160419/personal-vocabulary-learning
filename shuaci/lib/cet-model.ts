import {z} from 'zod';
export const cetSkill=z.enum(['reading','production','spelling']);
export type CetSkill=z.infer<typeof cetSkill>;
export const cetSkillNames:Record<CetSkill,string>={reading:'英译中',production:'中译英回忆',spelling:'英文拼写'};
export const cetWordSchema=z.object({id:z.string(),term:z.string(),meaning:z.string(),pos:z.string().default(''),variants:z.array(z.string()).default([]),pages:z.array(z.number()).default([]),starred:z.boolean().default(false),derivative:z.boolean().default(false),phonetic:z.string().optional(),frequency:z.number().optional(),definitionSource:z.string().optional(),definitionStatus:z.string().optional(),definitionSourceUrl:z.string().optional(),definitionTreatment:z.string().optional(),spotlightMeaning:z.string().optional()});
export type CetWord=z.infer<typeof cetWordSchema>;
export const learningNoteSchema=z.object({term:z.string(),meaningFocus:z.string(),contextEnglish:z.string(),contextChinese:z.string(),collocation:z.string(),mnemonic:z.string(),confusable:z.array(z.object({term:z.string(),distinction:z.string()})),etymology:z.object({text:z.string(),sourceUrl:z.string().url()}).optional()});
export type LearningNote=z.infer<typeof learningNoteSchema>;
export const personalNoteSchema=z.object({text:z.string().max(5000),version:z.number().int().positive(),updatedAt:z.string().datetime()});
export type PersonalNote=z.infer<typeof personalNoteSchema>;
// Curated relationships only: matching a spelling pattern is not evidence of a shared origin.
export const wordFamilySchema=z.object({
 id:z.string().min(1),checkedAt:z.string(),
 members:z.array(z.object({term:z.string().min(1),pos:z.string().min(1),meaning:z.string().min(1),sourceUrl:z.string().url()})).min(2),
 etymology:z.array(z.string().min(1)).min(1),formNote:z.string().min(1),
 mnemonic:z.string().min(1),note:z.string().optional(),
 sources:z.array(z.object({label:z.string().min(1),url:z.string().url()})).min(1)
});
export type WordFamily=z.infer<typeof wordFamilySchema>;
// 词条补充内容：由 sources/cet/enrichment.json 按需提供，不随 catalog 全量下发。
// Only reviewed examples and source-backed factual supplements are displayed.
export const enrichmentEntrySchema=z.object({
 term:z.string(),meaning:z.string().default(''),
 ex:z.array(z.object({en:z.string(),zh:z.string()})).default([]),
 own:z.number().default(0),
 root:z.string().default(''),his:z.string().default(''),mne:z.string().default(''),
 story:z.string().default(''),col:z.string().default(''),tip:z.string().default(''),
 syn:z.string().default(''),forms:z.string().default(''),family:z.string().default(''),
 src:z.string().default('none'),url:z.string().default(''),ai:z.number().default(0),
 curated:z.number().default(0),
 sentenceUsage:z.string().default(''),
 wordFamily:wordFamilySchema.optional(),
 review:z.object({date:z.string(),examples:z.enum(['reviewed','ai-reviewed','withheld']),sources:z.record(z.string().url()),withheldFields:z.array(z.string())}).optional()
});
export type EnrichmentEntry=z.infer<typeof enrichmentEntrySchema>;
export const settingsSchema=z.object({examDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>!isNaN(Date.parse(v)),'日期无效'),dailyMinutes:z.number().int().min(10).max(240),newWordCap:z.number().int().min(0).max(100),feedback:z.enum(['easy','right','hard']).default('right')});
export type CetSettings=z.infer<typeof settingsSchema>;
const taskSchema=z.object({id:z.string().uuid(),wordId:z.string(),skill:cetSkill,kind:z.enum(['diagnostic','review','new','check'])});
export type CetTask=z.infer<typeof taskSchema>;
const spotlightScope=z.enum(['xhs-day4-20261207','xhs-day4-review-20261207','exam-words-20261208','exam-review-20261208','exam2-words-20261208','exam2-review-20261208']);
export const sessionSchema=z.object({id:z.string().uuid(),kind:z.enum(['diagnostic','practice']),scope:spotlightScope.optional(),assessment:z.literal('full').optional(),tasks:z.array(taskSchema).max(60),startedAt:z.string().datetime(),lessonEventId:z.string().uuid().nullable().optional()});
export type CetSession=z.infer<typeof sessionSchema>;
// One stage locks at most 30 word+ability goals. passed stores cetKey(wordId, skill).
// Legacy word-only passes are reconciled against answer evidence before use.
export const cetStageSchema=z.object({index:z.number().int().nonnegative(),words:z.array(z.object({wordId:z.string(),skill:cetSkill})).max(60),passed:z.array(z.string()).max(60),createdAt:z.string().datetime()});
export type CetStage=z.infer<typeof cetStageSchema>;
export const cetEventSchema=z.object({id:z.string().uuid(),taskId:z.string().uuid(),sessionId:z.string().uuid(),wordId:z.string(),skill:cetSkill,at:z.string().datetime(),grade:z.number().int().min(1).max(3),hintLevel:z.number().int().min(0).max(120),answer:z.string().max(500),independent:z.boolean(),delayed:z.boolean(),seconds:z.number().min(1).max(300),kind:z.enum(['diagnostic','review','new','check']),scope:spotlightScope.optional()});
export type CetEvent=z.infer<typeof cetEventSchema>;
export const cardSchema=z.object({due:z.string().datetime(),stability:z.number(),difficulty:z.number(),elapsed_days:z.number(),scheduled_days:z.number(),reps:z.number().int(),lapses:z.number().int(),learning_steps:z.number().int(),state:z.number().int(),last_review:z.string().datetime().optional()});
export const aiProposalSchema=z.object({reply:z.string().min(1).max(5000),focusWordIds:z.array(z.string()).max(40),confusionGroups:z.array(z.object({wordIds:z.array(z.string()).min(2).max(6),explanation:z.string().max(1000)})).max(6),suggestedNewWordCap:z.number().int().min(0).max(100).nullable(),suggestedDailyMinutes:z.number().int().min(10).max(240).nullable(),reason:z.string().max(2000)}).strict();
export type AiProposal=z.infer<typeof aiProposalSchema>;
export const aiResultSchema=z.object({id:z.string().uuid(),proposal:aiProposalSchema,proposalIssue:z.enum(['invalid-format','unknown-words']).optional(),planVersion:z.number().int().nonnegative(),usage:z.object({prompt_tokens:z.number().optional(),completion_tokens:z.number().optional(),total_tokens:z.number().optional()}).optional(),message:z.string().max(3000),createdAt:z.string().datetime()});
export type AiResult=z.infer<typeof aiResultSchema>;
export const cetStateSchema=z.object({schema:z.literal(1),epoch:z.string().uuid(),settings:settingsSchema,events:z.array(cetEventSchema).max(100000),cards:z.record(cardSchema),sessions:z.array(sessionSchema).max(250),stage:cetStageSchema.nullable().default(null),personalNotes:z.record(personalNoteSchema).default({}),focusWordIds:z.array(z.string()).max(500),confusionGroups:z.array(z.object({wordIds:z.array(z.string()).max(6),explanation:z.string().max(1000)})).max(100),planVersion:z.number().int().nonnegative(),appliedProposals:z.array(z.string().uuid()).max(500),operations:z.array(z.string().uuid()).max(5000)}).superRefine((s,c)=>{
 if(new Set(s.events.map(e=>e.id)).size!==s.events.length||new Set(s.events.map(e=>e.taskId)).size!==s.events.length)c.addIssue({code:'custom',message:'重复的答题记录'});
 for(const e of s.events)if(e.independent!==(e.grade===3&&e.hintLevel===0)||(e.hintLevel>0&&e.grade!==1))c.addIssue({code:'custom',message:'回忆记录不一致'});
 for(const session of s.sessions)if(session.lessonEventId&&(session.kind!=='practice'||!s.events.some(e=>e.id===session.lessonEventId&&e.sessionId===session.id&&!e.independent)))c.addIssue({code:'custom',message:'讲解对应的答题记录不存在'});
 for(const session of s.sessions)if(session.scope&&(session.kind!=='practice'||session.tasks.some(t=>t.skill!=='reading'||t.kind!=='check')))c.addIssue({code:'custom',message:'专项练习队列无效'});
 for(const event of s.events)if(event.scope&&(event.kind!=='check'||event.skill!=='reading'))c.addIssue({code:'custom',message:'专项练习记录无效'});
});
export type CetState=z.infer<typeof cetStateSchema>;
export type CetSnapshot={revision:number;state:CetState};
const base={id:z.string().uuid(),revision:z.number().int().nonnegative(),epoch:z.string().uuid()};
export const cetActionSchema=z.discriminatedUnion('type',[
 z.object({...base,type:z.literal('start'),kind:z.enum(['diagnostic','practice','spotlight','spotlight-review','exam','exam-review','paper2','paper2-review'])}),
 z.object({...base,type:z.literal('review'),sessionId:z.string().uuid(),taskId:z.string().uuid(),grade:z.number().int().min(1).max(3),hintLevel:z.number().int().min(0).max(120),answer:z.string().max(500),seconds:z.number().min(1).max(300)}),
 z.object({...base,type:z.literal('lesson'),sessionId:z.string().uuid(),eventId:z.string().uuid()}),
 z.object({...base,type:z.literal('personal-note'),wordId:z.string(),text:z.string().max(5000),baseVersion:z.number().int().nonnegative()}),
 z.object({...base,type:z.literal('settings'),settings:settingsSchema}),
 z.object({...base,type:z.literal('focus'),wordId:z.string(),enabled:z.boolean()}),
]);
export type CetAction=z.infer<typeof cetActionSchema>;
export const cetKey=(wordId:string,skill:CetSkill)=>wordId+'::'+skill;
export const cetSkills:CetSkill[]=['reading','production','spelling'];
export function initialCetState():CetState{return {schema:1,epoch:crypto.randomUUID(),settings:{examDate:'2026-12-12',dailyMinutes:60,newWordCap:30,feedback:'right'},events:[],cards:{},sessions:[],stage:null,personalNotes:{},focusWordIds:[],confusionGroups:[],planVersion:0,appliedProposals:[],operations:[]};}
