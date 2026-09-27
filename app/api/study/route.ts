import {config} from '../../../server/database.mjs';
import {allowRequest,readLimitedBody} from '../../../server/public-access.mjs';
import {session,validWrite} from '../../../server/security.mjs';
import { authorize,readSnapshot,saveSnapshot } from '@/lib/storage';
import { actionSchema,transition,StudyError } from '@/lib/learning';
export const dynamic='force-dynamic';
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}});
function failure(e:unknown){if(e instanceof StudyError)return json({error:e.message},e.status);console.error('Study request failed',e instanceof Error?e.message:'unknown');return json({error:'保存服务暂时不可用。输入会保留，请稍后重试。'},503);}
export async function GET(req:Request){try{if(config().publicShared&&!allowRequest(false))return json({error:'请求过于频繁'},429);const u=await authorize();return json({...await readSnapshot(u.userId),csrf:config().publicShared?undefined:session(req.headers)?.csrf,publicShared:config().publicShared});}catch(e){return failure(e);}}
export async function POST(req:Request){
 try{
 if(config().publicShared&&!allowRequest(true))return json({error:'请求过于频繁'},429);
 if(!config().publicShared&&!session(req.headers))throw new StudyError('请先登录',401);if(config().publicShared ? (req.headers.get('origin')!==config().origin||req.headers.get('sec-fetch-site')==='cross-site') : !validWrite(req.headers))throw new StudyError('请求安全校验失败，请刷新',403);
 if(!req.headers.get('content-type')?.includes('application/json'))throw new StudyError('只接受 JSON 请求',415);
 if(Number(req.headers.get('content-length')??0)>2500000)throw new StudyError('文件过大',413);
 const raw=await readLimitedBody(req,2500000);if(raw===null)throw new StudyError('文件过大',413);
 let input;try{input=JSON.parse(raw)}catch{throw new StudyError('JSON 格式错误',400)}
 const parsed=actionSchema.safeParse(input);if(!parsed.success)throw new StudyError('提交格式不正确，请检查输入');
 const a=parsed.data,u=await authorize(),current=await readSnapshot(u.userId);
 if(current.state.operations.includes(a.operationId)||current.state.reviews.some(r=>r.id===a.operationId))return json(current);
 if(current.revision!==a.revision)throw new StudyError('另一台设备已更新记录。请刷新；你的输入仍保留。',409);
 const next=transition(current.state,a);
 if(!await saveSnapshot(u.userId,a.revision,next)){
 const latest=await readSnapshot(u.userId);
 if(latest.state.operations.includes(a.operationId)||latest.state.reviews.some(r=>r.id===a.operationId))return json(latest);
 throw new StudyError('保存时遇到新的更新，请刷新后再试',409);
 }
 return json({revision:current.revision+1,state:next});
 }catch(e){return failure(e);}
}
