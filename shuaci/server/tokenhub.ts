import {readFileSync,writeFileSync,renameSync,chmodSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {z} from 'zod';
import {dataDir} from './store';
import {LearningError,normalize} from '../lib/model';
import {type AiResult} from '../lib/cet-model';
import {coachResponseFormat,parseCoachResponse,hasCoachAdjustments} from '../lib/cet-coach-response';
import {coachContextWords,coachTargets} from '../lib/cet-coach-context';
import {cetCatalog,readCet,aiDB,mutateCet} from './cet-store';
import {cetReport} from '../lib/cet-engine';
import {cetWordFamily} from './cet-word-families';
const endpoint='https://tokenhub.tencentmaas.com/v1/chat/completions';
function keyPath(){return join(dataDir(),'tokenhub-private.json');}
export function configured(){return existsSync(keyPath());}
export function saveTokenhubKey(key:string){if(!/^sk-[A-Za-z0-9_-]{20,200}$/.test(key))throw new LearningError('请填写有效的 TokenHub API Key。');const file=keyPath();writeFileSync(file+'.partial',JSON.stringify({apiKey:key}),{mode:0o600});chmodSync(file+'.partial',0o600);renameSync(file+'.partial',file);}
function getKey(){if(!configured())throw new LearningError('请先在设置中填写 TokenHub API Key。');return z.object({apiKey:z.string()}).parse(JSON.parse(readFileSync(keyPath(),'utf8'))).apiKey;}
export async function callTokenhub(messages:{role:'system'|'user';content:string}[],maxTokens=1800,responseFormat:Record<string,unknown>={type:'json_object'}){
 const key=getKey();let response:Response;
 try{response=await fetch(endpoint,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:'hy4-flash',messages,stream:false,thinking:{type:'disabled'},max_tokens:maxTokens,response_format:responseFormat}),signal:AbortSignal.timeout(45000)});}catch{throw new LearningError('模型连接超时或不可达。本次没有自动重试；可稍后手动再试。',504);}
 if(!response.ok){const reasons:Record<number,string>={401:'密钥无效或所属区域不匹配，请检查设置。',402:'TokenHub 余额或付费状态不可用，请在腾讯云控制台检查。',403:'该密钥没有模型调用权限。',429:'TokenHub 请求过多，请稍后再试。'};throw new LearningError(reasons[response.status]??'TokenHub 暂时无法响应，请稍后手动重试。',502);}
 let raw:unknown;try{raw=await response.json();}catch{throw new LearningError('模型返回格式无效，本次没有调整计划。',502);}
 const parsed=z.object({choices:z.array(z.object({finish_reason:z.string(),message:z.object({content:z.string()})})).min(1),usage:z.object({prompt_tokens:z.number().optional(),completion_tokens:z.number().optional(),total_tokens:z.number().optional()}).optional()}).safeParse(raw);
 if(!parsed.success||parsed.data.choices[0].finish_reason!=='stop')throw new LearningError('模型回答未完整结束，本次没有调整计划。',502);
 const content=parsed.data.choices[0].message.content.trim(),fenced=content.match(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i);
 try{return {content:JSON.parse(fenced?fenced[1]:content),usage:parsed.data.usage};}catch{throw new LearningError('模型未返回有效结构，本次没有调整计划。',502);}
}
const requestInput=z.object({id:z.string().uuid(),message:z.string().trim().min(1).max(3000),wordId:z.string().optional()});
export type {AiResult} from '../lib/cet-model';
function wordContext(message:string,wordId?:string,fallbackIds:string[]=[]){
 const {words,notes}=cetCatalog(),targets=coachTargets(words,message,wordId);
 const relatedTerms=targets.flatMap(word=>{
  const note=notes[normalize(word.term)] as {confusable?:{term:string}[]}|undefined;
  return [...(note?.confusable?.map(item=>item.term)??[]),...(cetWordFamily(word.term)?.members.map(item=>item.term)??[])];
 });
 return coachContextWords(words,message,{wordId,fallbackIds,relatedTerms});
}
// Revalidate old suggestions for display/application without rewriting their stored history.
function checkedResult(result:AiResult):AiResult{
 if(result.proposalIssue)return result;
 const context=wordContext(result.message),allowed=new Set((context.targets.length?context.relevant:cetCatalog().words).map(word=>word.id));
 const checked=parseCoachResponse(result.proposal,allowed);
 return checked.proposalIssue?{...result,proposal:checked.proposal,proposalIssue:checked.proposalIssue}:result;
}
export async function askCoach(input:unknown){
 const {id,message,wordId}=requestInput.parse(input),db=aiDB();
 const existing=db.prepare('SELECT status,payload FROM cet_ai_requests WHERE id=?').get(id) as {status:string;payload:string}|undefined;
 if(existing){if(existing.status==='complete')return checkedResult(JSON.parse(existing.payload) as AiResult);throw new LearningError(existing.status==='pending'?'该请求仍在处理，请稍后查看结果。':'此请求未完成，请修改后重新发送；不会自动重复调用。',409);}
 const count=db.prepare("SELECT COUNT(*) AS n FROM cet_ai_requests WHERE created_at>=?").get(new Date(Date.now()-60000).toISOString()) as {n:number};if(count.n>=5)throw new LearningError('一分钟最多发送 5 次，请稍后再试。',429);
 const createdAt=new Date().toISOString();db.prepare('INSERT INTO cet_ai_requests VALUES(?,?,?,?)').run(id,'pending','{}',createdAt);
 try{
 const snapshot=readCet(),{words,notes}=cetCatalog(),report=cetReport(snapshot.state,words);
 const weakIds=[...new Set(snapshot.state.events.filter(e=>!e.independent).slice(-50).map(e=>e.wordId))];
 const {targets,relevant}=wordContext(message,wordId,[...coachHistory().slice(0,3).flatMap(x=>x.proposal.focusWordIds),...weakIds]);
 const allowed=new Set(relevant.map(w=>w.id));
 const system=`你是用户的六级词汇学习教练。用自然简洁的中文回答，英文例句贴近大学校园生活。用户问词义或辨析时，直接解释区别和用法，给简短例句，不附带整体进度或考试承诺。词源只能引用 suppliedNote 或 suppliedWordFamily 中有来源的内容；没有依据就略过词源，不编造出处。需要助记时明确标作“联想”。回答只针对用户的问题，不复述免责声明、内部字段、词条 ID、上下文限制或页面已有操作提示。页面已标注 AI 辅助内容。不要输出 Markdown 表格。只能提出计划建议，不能宣称已经改了记录或已经掌握。计划应区分未测、短时答对与延迟回忆，不保证考前掌握所有词，不自动增加学习负担。用户仅讨论具体词时不改时间或新词上限。调整字段只能引用 suppliedWords 中提供的 ID，其他词可在 reply 中讲解。输出 JSON 且仅以下键：reply 字符串；focusWordIds 数组；confusionGroups 数组，每组 {wordIds:[至少2个不同的已提供ID],explanation:字符串}；suggestedNewWordCap 0–100整数或null；suggestedDailyMinutes 10–240整数或null；reason 字符串。所有调整由界面另行供用户预览并选择是否应用。`;
 const recentConversation=targets.length?[]:coachHistory().slice(0,4).reverse().map(x=>({user:x.message,assistant:x.proposal.reply.slice(0,1800)}));
 const context={recentConversation,settings:snapshot.state.settings,report,targetWordIds:targets.map(word=>word.id),suppliedWords:relevant.map(w=>({...w,suppliedNote:notes[normalize(w.term)]??null,suppliedWordFamily:cetWordFamily(w.term)??null})),message};
 const result=await callTokenhub([{role:'system',content:system+' 用户主要问讲解、辨析或记忆方法时，默认只给讲解：focusWordIds 和 confusionGroups 使用空数组，两项 suggested 使用 null，reason 使用空字符串。只有用户要求加入复习或调整计划时才提出调整。非目标词只是拼写相近或已有资料关联的候选，需判断是否适合当前问题，不代表同义或同源。易混组每个 ID 必须准确对应 explanation 实际比较的词，不能用无关词凑够数量；不足两个就用空数组。reply 用短段落和自然例句，不编造生硬谐音，不讲内部筛选过程。'},{role:'user',content:JSON.stringify(context)}],2400,coachResponseFormat([...allowed]));
 const {proposal,proposalIssue,issues}=parseCoachResponse(result.content,allowed);
 if(proposalIssue)console.warn(JSON.stringify({event:'coach_plan_rejected',requestId:id,code:proposalIssue,issues}));
 const saved:AiResult={id,proposal,...(proposalIssue?{proposalIssue}:{}),planVersion:snapshot.state.planVersion,...(result.usage?{usage:result.usage}:{}),message,createdAt};
 db.prepare('UPDATE cet_ai_requests SET status=?,payload=? WHERE id=?').run('complete',JSON.stringify(saved),id);return saved;
 }catch(error){db.prepare('UPDATE cet_ai_requests SET status=? WHERE id=?').run('failed',id);if(error instanceof LearningError)throw error;if(error instanceof z.ZodError)console.warn(JSON.stringify({event:'coach_reply_rejected',requestId:id,issues:error.issues.map(issue=>({path:issue.path.join('.'),code:issue.code}))}));throw new LearningError('教练没有返回可读取的讲解，本次未改动计划。请重新发送。',502);}
}
export function applyProposal(id:string,epoch:string){
 const row=aiDB().prepare('SELECT status,payload FROM cet_ai_requests WHERE id=?').get(id) as {status:string;payload:string}|undefined;
 if(!row||row.status!=='complete')throw new LearningError('建议不存在或未完成');const result=checkedResult(JSON.parse(row.payload) as AiResult);
 if(result.proposalIssue||!hasCoachAdjustments(result.proposal))throw new LearningError('这条回复只有讲解，没有可应用的计划调整。',409);
 return mutateCet(before=>{const s=before.state;if(s.appliedProposals.includes(id))return s;if(s.epoch!==epoch||s.planVersion!==result.planVersion)throw new LearningError('计划已改变，请让教练根据当前计划重新建议。学习记录未改动。',409);
 const next=structuredClone(s),p=result.proposal;next.settings={...s.settings,newWordCap:p.suggestedNewWordCap??s.settings.newWordCap,dailyMinutes:p.suggestedDailyMinutes??s.settings.dailyMinutes};
 next.focusWordIds=[...new Set([...s.focusWordIds,...p.focusWordIds])].slice(-500);next.confusionGroups=[...s.confusionGroups,...p.confusionGroups].slice(-100);next.appliedProposals=[...s.appliedProposals.slice(-499),id];next.planVersion++;return next;});
}
export function coachHistory(){return (aiDB().prepare("SELECT payload FROM cet_ai_requests WHERE status='complete' ORDER BY created_at DESC LIMIT 20").all() as {payload:string}[]).map(x=>checkedResult(JSON.parse(x.payload) as AiResult));}
