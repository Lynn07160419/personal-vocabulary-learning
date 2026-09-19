import {z} from 'zod';
export const places=['dorm','library','cafe'] as const;
export type Place=typeof places[number];
export const evidenceIds=['interview','survey','rumor'] as const;
export const campusSchema=z.object({
 step:z.enum(['inbox','map','interview','desk','done']),
 place:z.enum(places).nullable(),visited:z.array(z.enum(places)).max(3),
 approach:z.enum(['voices','numbers']).nullable(),
 lead:z.enum(['careful','headline']).nullable(),
 evidence:z.array(z.enum(evidenceIds)).max(3),
 budget:z.enum(['quiet','followup']).nullable(),reply:z.string().max(400),
 publishedAt:z.string().datetime().nullable(),
 answers:z.object({dorm:z.enum(['listen','check']).optional(),library:z.enum(['listen','check']).optional(),cafe:z.enum(['listen','check']).optional()}).default({})
}).superRefine((s,c)=>{
 if(new Set(s.visited).size!==s.visited.length||new Set(s.evidence).size!==s.evidence.length)c.addIssue({code:'custom',message:'重复的故事记录'});
 if(s.step==='interview'&&!s.place)c.addIssue({code:'custom',message:'缺少采访地点'});
 if(['desk','done'].includes(s.step)&&s.visited.length<2)c.addIssue({code:'custom',message:'缺少采访材料'});
 if(s.step==='done'&&(!s.lead||!s.budget||!s.evidence.length||!s.publishedAt))c.addIssue({code:'custom',message:'报道尚未完成'});
 if(s.evidence.includes('interview')&&!s.visited.includes('dorm'))c.addIssue({code:'custom',message:'还未获得匿名采访材料'});
 if(s.evidence.includes('survey')&&!s.visited.includes('library'))c.addIssue({code:'custom',message:'还未获得问卷材料'});
 if(s.evidence.includes('rumor')&&!s.visited.includes('cafe'))c.addIssue({code:'custom',message:'还未获得论坛材料'});
});
export type CampusState=z.infer<typeof campusSchema>;
export const initialCampus=():CampusState=>({step:'inbox',place:null,visited:[],approach:null,lead:null,evidence:[],budget:null,reply:'',publishedAt:null,answers:{}});
export const campusEventSchema=z.discriminatedUnion('kind',[
 z.object({kind:z.literal('accept'),approach:z.enum(['voices','numbers'])}),
 z.object({kind:z.literal('visit'),place:z.enum(places)}),
 z.object({kind:z.literal('collect')}),z.object({kind:z.literal('map')}),
 z.object({kind:z.literal('respond'),choice:z.enum(['listen','check'])}),
 z.object({kind:z.literal('desk')}),
 z.object({kind:z.literal('publish'),lead:z.enum(['careful','headline']),evidence:z.array(z.enum(evidenceIds)).min(1).max(3),budget:z.enum(['quiet','followup']),reply:z.string().trim().max(400)}),
 z.object({kind:z.literal('edit')})
]);
export type CampusEvent=z.infer<typeof campusEventSchema>;
export function advanceCampus(current:CampusState,event:CampusEvent,now=new Date()):CampusState{
 const s=structuredClone(current);
 const invalid=()=>{throw new Error('故事进度已变化，请读取最新进度后继续。');};
 switch(event.kind){
  case 'accept':if(s.step!=='inbox')return invalid();s.approach=event.approach;s.step='map';break;
  case 'visit':if(s.step!=='map')return invalid();s.place=event.place;s.step='interview';break;
  case 'respond':if(s.step!=='interview'||!s.place)return invalid();s.answers[s.place]=event.choice;break;
  case 'collect':if(s.step!=='interview'||!s.place)return invalid();if(!s.visited.includes(s.place))s.visited.push(s.place);s.step='map';s.place=null;break;
  case 'map':if(s.step!=='interview'&&s.step!=='desk'&&s.step!=='done')return invalid();s.step='map';s.place=null;break;
  case 'desk':if(s.step!=='map'||s.visited.length<2)return invalid();s.step='desk';break;
  case 'publish':if(s.step!=='desk')return invalid();s.lead=event.lead;s.evidence=[...new Set(event.evidence)];s.budget=event.budget;s.reply=event.reply;s.publishedAt=now.toISOString();s.step='done';break;
  case 'edit':if(s.step!=='done')return invalid();s.step='desk';break;
 }
 const parsed=campusSchema.safeParse(s);if(!parsed.success)throw new Error('请先收集所选材料，再保存报道。');return parsed.data;
}
export const campusWords={
 evidence:{meaning:'证据',example:'We need evidence before making a claim.',tip:'evidence 通常作不可数名词。故事里，采访是材料，但不能代表所有人。'},
 privacy:{meaning:'隐私',example:'We should protect their privacy.',tip:'protect privacy：保护隐私。报道可以呈现经历，不必留下可识别个人的信息。'},
 assess:{meaning:'评估',example:'Let’s assess the survey before using it.',tip:'assess the evidence：评估证据。先看来源与局限，再下结论。'},
 allocate:{meaning:'分配（时间、资源等）',example:'We can allocate more time to interviews.',tip:'allocate time to…：把时间分配给……。你的选择决定报道最后的建议。'}
} as const;
export type CampusWord=keyof typeof campusWords;
export const placeInfo:Record<Place,{name:string;time:string;person:string;role:string;line:string;translation:string;note:string;followup:string}>={
 dorm:{name:'宿舍楼下',time:'20:40',person:'小满',role:'刚结束小组作业的同学',line:'You can use my story, but please protect my privacy.',translation:'可以写我的经历，但请保护我的隐私。',note:'小满连续两晚为小组作业熬夜。她允许匿名引用，不愿留下姓名、寝室或照片。',followup:'“不是每个人都这样啦。”小满把手机收进口袋，“写成我的经历就好，别替所有人下结论。”'},
 library:{name:'图书馆门口',time:'21:05',person:'阿哲',role:'做了一个小问卷的同学',line:'We should assess this evidence before calling it a campus-wide problem.',translation:'在把它称为全校问题之前，我们应先评估这份证据。',note:'阿哲在自己班级群收到 20 份自愿回复，其中 14 人说昨晚睡得比计划晚。样本只来自一个班，且没有询问原因。',followup:'“数字看起来很整齐，但不代表全校。”阿哲把问卷页递过来，“可以写清范围，也可以再问问其他同学。”'},
 cafe:{name:'校园咖啡店',time:'21:25',person:'佳宁',role:'等室友下课的同学',line:'Let’s allocate some time to checking the source, not just the headline.',translation:'我们分一点时间核实来源，不要只看标题。',note:'论坛截图写着“全校学生都严重缺觉”，没有署名、调查方法或原始数据。佳宁说，它更适合作为追访线索，而不是结论。',followup:'佳宁推来一张空便签：“热闹的说法会传得很快。我们可以写得有意思，但也得知道自己到底知道多少。”'}
};
export function campusReport(s:CampusState){
 const title=s.lead==='headline'?'校园里，谁偷走了睡眠？':'熄灯以后：几位同学的夜晚';
 const english=s.lead==='headline'?'Late nights on campus: a closer look':'After lights-out: a few student voices';
 const sources=[s.evidence.includes('interview')?'匿名采访：保留经历，去除可识别信息。':'',s.evidence.includes('survey')?'班级问卷：20 份自愿回复，14 人昨晚睡得比计划晚；不能外推至全校。':'',s.evidence.includes('rumor')?'论坛截图：来源不明，仅作为尚待核实的线索。':''].filter(Boolean);
 return {title,english,sources,ending:s.budget==='quiet'?'你把剩余时间分给整理同学们的感受，报道附上“给夜晚留一点安静”的讨论倡议，不把它写成医学建议。':'你把剩余时间留给追访不同年级的同学，报道以一个未完的问题收尾，而不是一个过早的结论。',englishEnding:s.budget==='quiet'?'We will allocate time to collecting student suggestions.':'We will allocate more time to follow-up interviews.'};
}
