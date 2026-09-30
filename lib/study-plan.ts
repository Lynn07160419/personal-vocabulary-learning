import {z} from 'zod';

export const PLAN_START='2026-10-08';
export const PLAN_END='2026-12-07';
export const localDay=(date=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
export const calendarDate=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>{const d=new Date(v+'T00:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===v;},'日期无效');
export const diagnosticKinds=['listening','reading','writing','translation'] as const;
export type DiagnosticKind=typeof diagnosticKinds[number];
export const diagnosticLabels:Record<DiagnosticKind,string>={listening:'听力',reading:'阅读',writing:'写作',translation:'翻译'};
export const errorLabels={unknown:'词义不熟',sound:'认识但听不出',pace:'跟不上语速',distractor:'听懂却选错',evidence:'定位或依据错误',paraphrase:'同义替换不熟',timing:'时间不足',grammar:'语法问题',expression:'搭配或表达不准',structure:'段落或逻辑问题'};
export const diagnosticInputSchema=z.object({
 id:z.string().uuid(),kind:z.enum(diagnosticKinds),date:calendarDate,
 paper:z.string().trim().min(1,'请填写真题年份与套次').max(200),minutes:z.number().finite().min(0).max(180).nullable(),
 total:z.number().int().min(1).max(30).nullable(),correct:z.number().int().min(0).max(30).nullable(),
 firstAttempt:z.boolean(),prompt:z.string().max(8000),response:z.string().max(12000),correction:z.string().max(12000),notes:z.string().max(4000),
 errors:z.array(z.enum(['unknown','sound','pace','distractor','evidence','paraphrase','timing','grammar','expression','structure'])).max(10)
});
function validResult(r:{kind:DiagnosticKind;total:number|null;correct:number|null}){
 if(r.kind==='writing'||r.kind==='translation')return r.correct===null&&r.total===null;
 return !(r.kind==='listening'&&r.total!==null&&r.total>25)&&!(r.correct!==null&&(r.total===null||r.correct>r.total));
}
export const diagnosticSchema=diagnosticInputSchema.extend({version:z.number().int().positive(),updatedAt:z.string().datetime()}).refine(validResult,'请检查答对数和总题数；写译不自动计分');
export type Diagnostic=z.infer<typeof diagnosticSchema>;
export type DiagnosticInput=z.infer<typeof diagnosticInputSchema>;
export const taskIdSchema=z.enum(['medical-review','medical-learn','medical-note','cet-1','cet-2','cet-3']);
export const studyPlanSchema=z.object({
 startDate:calendarDate.nullable().default(null),
 days:z.array(z.object({date:calendarDate,done:z.array(taskIdSchema).max(6)})).max(365).default([]),
 diagnostics:z.array(diagnosticSchema).max(200).default([])
}).superRefine((p,c)=>{
 if(p.startDate&&(p.startDate<'2026-09-30'||p.startDate>PLAN_END))c.addIssue({code:'custom',message:'开始日期不在计划范围内'});
 if(new Set(p.days.map(d=>d.date)).size!==p.days.length||p.days.some(d=>new Set(d.done).size!==d.done.length))c.addIssue({code:'custom',message:'日任务重复'});
 if(new Set(p.diagnostics.map(d=>d.id)).size!==p.diagnostics.length)c.addIssue({code:'custom',message:'诊断记录重复'});
 if(p.days.some(d=>!p.startDate||d.date<p.startDate||d.date>PLAN_END))c.addIssue({code:'custom',message:'日任务不在计划范围内'});
});
export const initialStudyPlan=()=>studyPlanSchema.parse({});
export type StudyPlan=z.infer<typeof studyPlanSchema>;
export type PlanTask={id:z.infer<typeof taskIdSchema>;minutes:number;title:string;detail:string;target:'medical-review'|'medical-words'|'story'|'cet-words'|'diagnostic'|'summary';kind?:DiagnosticKind};
export const firstWeek=[
 {title:'听力初测',kind:'listening',minutes:30,detail:'选一套未做过的六级真题，按原音频连续完成，不暂停、不看原文。',follow:'记录用时、答案和最难的片段；暂未对答案可留空答对数。'},
 {title:'阅读初测',kind:'reading',minutes:40,detail:'同一套试卷的阅读部分，40 分钟完成。记录未完成的题目；不要延时补答后再算首次正确率。',follow:''},
 {title:'作文初测',kind:'writing',minutes:30,detail:'按所选真题要求写一篇作文。30 分钟内独立完成，不看范文。',follow:'保存题目和原稿，圈出不确定的表达，先保留真实水平。'},
 {title:'翻译初测',kind:'translation',minutes:30,detail:'使用同一套真题的翻译段落，30 分钟内独立翻译，不查词。',follow:'保存中文题目与英文原稿，标记卡住的词句。'},
 {title:'听力错因定位',kind:'listening',minutes:25,detail:'回到初测最难的一两个片段，先重听，再对照原文，区分词义、听辨、语速和选项问题。',follow:'在原诊断记录里补充订正和错因，不覆盖首次答案。'},
 {title:'阅读依据与改写',kind:'reading',minutes:25,detail:'为初测错题找出原文依据与同义替换，核查是否因为耗时而丢题。',follow:'复查本周作文或翻译中的三句话，遮住修改稿后再写一次。'},
 {title:'第一周复盘',kind:null,minutes:40,detail:'核对四份诊断记录，导出给助手分析。总结最常见的两种听力错因、阅读耗时，以及写译各三个问题。',follow:''}
] as const;
const cetTask=(id:'cet-1'|'cet-2'|'cet-3',minutes:number,title:string,detail:string,target:PlanTask['target'],kind?:DiagnosticKind):PlanTask=>({id,minutes,title,detail,target,kind});
export function planForDate(start:string|null,date:string):{phase:string;day:number;tasks:PlanTask[]}{
 if(!start)return {phase:'尚未开始',day:0,tasks:[]};
 const day=Math.floor((Date.parse(date+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000)+1;
 if(day<1)return {phase:'准备中',day,tasks:[]};
 if(date>PLAN_END)return {phase:'本阶段已结束',day,tasks:[]};
 const weekday=new Date(date+'T00:00:00Z').getUTCDay();
 const storyDay=weekday===2||weekday===5;
 const medical:PlanTask[]=[
 {id:'medical-review',minutes:8,title:'医学词到期复习',detail:'先回忆再看答案；当日复习不完，就减少新词。',target:'medical-review'},
 {id:'medical-learn',minutes:10,title:storyDay?'在故事中学习医学词':'课程词语境与拼写',detail:storyDay?'从第三至六章继续，一篇可分两天完成。故事目标词包含在新词额度内。':'从课程词中选择真正不熟的词，先理解，再结合例句回忆；新词从每天 3 个起。',target:storyDay?'story':'medical-words'},
 {id:'medical-note',minutes:2,title:'整理课程新增词',detail:'记下课件或笔记中的新词，替换下次新词任务，不额外加量。',target:'medical-words'}];
 let cet:PlanTask[];
 if(day<=7){const d=firstWeek[day-1];cet=[cetTask('cet-1',d.minutes,d.title,d.detail,d.kind?'diagnostic':'summary',d.kind??undefined)];if(d.follow)cet.push(cetTask('cet-2',40-d.minutes,'记录与复盘',d.follow,'diagnostic',d.kind??undefined));}
 else if(weekday===3)cet=[cetTask('cet-1',30,'完整听力限时练习','使用未做过的材料，一次听完，不暂停。','diagnostic','listening'),cetTask('cet-2',10,'听力初步纠错','难段留到次日精练，保留首次答案。','diagnostic','listening')];
 else if(weekday===6)cet=[cetTask('cet-1',40,'完整阅读限时练习','记录各题型耗时；下周一复盘原文依据。','diagnostic','reading')];
 else if(weekday===0){const kind=Math.floor((day-8)/7)%2===0?'writing':'translation';cet=[cetTask('cet-1',30,kind==='writing'?'完整作文':'完整翻译','限时独立完成，保留原稿。','diagnostic',kind),cetTask('cet-2',10,'检查与周复盘','检查反复犯错的句式和复习积压，不预测考试分数。','summary')];}
 else{const kind=weekday===2?'writing':weekday===5?'translation':'reading';cet=[cetTask('cet-1',5,'六级薄弱词回忆','优先真题中的错词；当前内置学术词仍是起步包，完整词表尚未导入。','cet-words'),cetTask('cet-2',20,'听力片段精练','一两个关键片段：重听、核对原文、听写短句、跟读。','diagnostic','listening'),cetTask('cet-3',15,kind==='reading'?'阅读依据与同义替换':kind==='writing'?'写作句子修改':'翻译句子修改','针对前一次记录中的具体问题，修改后遮住答案重做。','diagnostic',kind)];}
 return {phase:day<=7?'第一周诊断':date<'2026-11-08'?'集中补弱':date<'2026-11-23'?'限时稳定':'收敛与验收',day,tasks:[...medical,...cet]};
}
export function diagnosticExport(records:Diagnostic[]){
 return ['# 六级诊断记录','首次作答与重做分开；正确率不是六级换算分数。',...records.map(r=>`\n## ${diagnosticLabels[r.kind]} · ${r.date}\n材料：${r.paper}\n用时：${r.minutes??'未记录'} 分钟\n${r.firstAttempt?'首次作答':'重做／精练'}\n答对：${r.correct??'未核对'} / ${r.total??'不适用或未记录'}\n\n### 题目／材料说明\n${r.prompt}\n\n### 原答案／原稿\n${r.response}\n\n### 订正\n${r.correction}\n\n### 错因\n${r.errors.map(e=>errorLabels[e]).join('、')}\n${r.notes}`)].join('\n');
}
