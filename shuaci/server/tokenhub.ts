import {readFileSync,writeFileSync,renameSync,chmodSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {z} from 'zod';
import {dataDir} from './store';
import {LearningError,normalize} from '../lib/model';
import {aiProposalSchema,type AiProposal,type AiResult} from '../lib/cet-model';
import {cetCatalog,readCet,aiDB,mutateCet} from './cet-store';
import {cetReport} from '../lib/cet-engine';
const endpoint='https://tokenhub.tencentmaas.com/v1/chat/completions';
function keyPath(){return join(dataDir(),'tokenhub-private.json');}
export function configured(){return existsSync(keyPath());}
export function saveTokenhubKey(key:string){if(!/^sk-[A-Za-z0-9_-]{20,200}$/.test(key))throw new LearningError('请填写有效的 TokenHub API Key。');const file=keyPath();writeFileSync(file+'.partial',JSON.stringify({apiKey:key}),{mode:0o600});chmodSync(file+'.partial',0o600);renameSync(file+'.partial',file);}
function getKey(){if(!configured())throw new LearningError('请先在设置中填写 TokenHub API Key。');return z.object({apiKey:z.string()}).parse(JSON.parse(readFileSync(keyPath(),'utf8'))).apiKey;}
export async function callTokenhub(messages:{role:'system'|'user';content:string}[],maxTokens=1800){
 const key=getKey();let response:Response;
 try{response=await fetch(endpoint,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:'hy4-flash',messages,stream:false,thinking:{type:'disabled'},max_tokens:maxTokens,response_format:{type:'json_object'}}),signal:AbortSignal.timeout(45000)});}catch{throw new LearningError('模型连接超时或不可达。本次没有自动重试；可稍后手动再试。',504);}
 if(!response.ok){const reasons:Record<number,string>={401:'密钥无效或所属区域不匹配，请检查设置。',402:'TokenHub 余额或付费状态不可用，请在腾讯云控制台检查。',403:'该密钥没有模型调用权限。',429:'TokenHub 请求过多，请稍后再试。'};throw new LearningError(reasons[response.status]??'TokenHub 暂时无法响应，请稍后手动重试。',502);}
 let raw:unknown;try{raw=await response.json();}catch{throw new LearningError('模型返回格式无效，本次没有调整计划。',502);}
 const parsed=z.object({choices:z.array(z.object({finish_reason:z.string(),message:z.object({content:z.string()})})).min(1),usage:z.object({prompt_tokens:z.number().optional(),completion_tokens:z.number().optional(),total_tokens:z.number().optional()}).optional()}).safeParse(raw);
 if(!parsed.success||parsed.data.choices[0].finish_reason!=='stop')throw new LearningError('模型回答未完整结束，本次没有调整计划。',502);
 try{return {content:JSON.parse(parsed.data.choices[0].message.content),usage:parsed.data.usage};}catch{throw new LearningError('模型未返回有效结构，本次没有调整计划。',502);}
}
const requestInput=z.object({id:z.string().uuid(),message:z.string().trim().min(1).max(3000),wordId:z.string().optional()});
export type {AiResult} from '../lib/cet-model';
export async function askCoach(input:unknown){
 const {id,message,wordId}=requestInput.parse(input),db=aiDB();
 const existing=db.prepare('SELECT status,payload FROM cet_ai_requests WHERE id=?').get(id) as {status:string;payload:string}|undefined;
 if(existing){if(existing.status==='complete')return JSON.parse(existing.payload) as AiResult;throw new LearningError(existing.status==='pending'?'该请求仍在处理，请稍后查看结果。':'此请求未完成，请修改后重新发送；不会自动重复调用。',409);}
 const count=db.prepare("SELECT COUNT(*) AS n FROM cet_ai_requests WHERE created_at>=?").get(new Date(Date.now()-60000).toISOString()) as {n:number};if(count.n>=5)throw new LearningError('一分钟最多发送 5 次，请稍后再试。',429);
 const createdAt=new Date().toISOString();db.prepare('INSERT INTO cet_ai_requests VALUES(?,?,?,?)').run(id,'pending','{}',createdAt);
 try{
 const snapshot=readCet(),{words,notes}=cetCatalog(),report=cetReport(snapshot.state,words),mentioned=new Set((message.match(/[a-zA-Z][a-zA-Z'-]+/g)??[]).map(normalize));
 const relevant=words.filter(w=>w.id===wordId||mentioned.has(normalize(w.term))).slice(0,20);
 for(const id of coachHistory().slice(0,3).flatMap(x=>x.proposal.focusWordIds)){const w=words.find(w=>w.id===id);if(w&&relevant.length<25&&!relevant.some(x=>x.id===id))relevant.push(w);}
 const weakIds=[...new Set(snapshot.state.events.filter(e=>!e.independent).slice(-50).map(e=>e.wordId))];
 for(const w of words.filter(w=>weakIds.includes(w.id))){if(relevant.length>=25)break;if(!relevant.some(x=>x.id===w.id))relevant.push(w);}
 const allowed=new Set(relevant.map(w=>w.id));
 const system=`你是用户的六级词汇学习教练。用自然简洁的中文回答，英文例句贴近大学校园生活。只能提出计划调整建议；不能宣称改了记录或已经掌握。根据提供的真实性能区分未测、短时答对、延迟回忆，不能保证考试前掌握所有词。词源只能引用输入 suppliedNote 中带来源的词源，没有来源就说暂无核实词源；助记标明是个人联想，不是词源。解释近义词给出自然例句与中文。不得提供虚构出处。只能引用 suppliedWords 的 ID，不认识的词可在 reply 里解释但不能编造 ID。不要建议付费开通或自动增加学习负担。用户要求仅调整具体词时，不改时间或新词上限。输出 JSON 且仅以下键：reply 字符串；focusWordIds 数组；confusionGroups 数组，每组 {wordIds:[至少2个提供的ID],explanation:字符串}；suggestedNewWordCap 0–100整数或null；suggestedDailyMinutes 10–240整数或null；reason 字符串。reply 里的学习解释属于AI辅助，需要表明不确定性；不要输出Markdown表格。所有调整均由用户预览后应用。`;
 const recentConversation=coachHistory().slice(0,4).reverse().map(x=>({user:x.message,assistant:x.proposal.reply.slice(0,1800)}));
 const context={recentConversation,settings:snapshot.state.settings,report,suppliedWords:relevant.map(w=>({...w,suppliedNote:notes[normalize(w.term)]??null})),message};
 const result=await callTokenhub([{role:'system',content:system},{role:'user',content:JSON.stringify(context)}]);
 const proposal=aiProposalSchema.parse(result.content);
 if(proposal.focusWordIds.some(x=>!allowed.has(x))||proposal.confusionGroups.some(g=>g.wordIds.some(x=>!allowed.has(x))))throw new LearningError('模型引用了不在本次上下文中的词条，本次建议未采用。',502);
 const saved:AiResult={id,proposal,planVersion:snapshot.state.planVersion,usage:result.usage,message,createdAt};
 db.prepare('UPDATE cet_ai_requests SET status=?,payload=? WHERE id=?').run('complete',JSON.stringify(saved),id);return saved;
 }catch(error){db.prepare('UPDATE cet_ai_requests SET status=? WHERE id=?').run('failed',id);if(error instanceof LearningError)throw error;throw new LearningError('模型建议未通过格式检查，本次没有调整计划。',502);}
}
export function applyProposal(id:string,epoch:string){
 const row=aiDB().prepare('SELECT status,payload FROM cet_ai_requests WHERE id=?').get(id) as {status:string;payload:string}|undefined;
 if(!row||row.status!=='complete')throw new LearningError('建议不存在或未完成');const result=JSON.parse(row.payload) as AiResult;
 return mutateCet(before=>{const s=before.state;if(s.appliedProposals.includes(id))return s;if(s.epoch!==epoch||s.planVersion!==result.planVersion)throw new LearningError('计划已改变，请让教练根据当前计划重新建议。学习记录未改动。',409);
 const next=structuredClone(s),p=result.proposal;next.settings={...s.settings,newWordCap:p.suggestedNewWordCap??s.settings.newWordCap,dailyMinutes:p.suggestedDailyMinutes??s.settings.dailyMinutes};
 next.focusWordIds=[...new Set([...s.focusWordIds,...p.focusWordIds])].slice(-500);next.confusionGroups=[...s.confusionGroups,...p.confusionGroups].slice(-100);next.appliedProposals=[...s.appliedProposals.slice(-499),id];next.planVersion++;return next;});
}
export function coachHistory(){return (aiDB().prepare("SELECT payload FROM cet_ai_requests WHERE status='complete' ORDER BY created_at DESC LIMIT 20").all() as {payload:string}[]).map(x=>JSON.parse(x.payload) as AiResult);}
