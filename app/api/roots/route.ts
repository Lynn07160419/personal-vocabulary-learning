import {config} from '../../../server/database.mjs';
import {allowRequest,readLimitedBody} from '../../../server/public-access.mjs';
import {session,validWrite} from '../../../server/security.mjs';
import {readRoots,saveRoots} from '@/lib/roots-storage';
import {applyRootsAction,rootsActionSchema} from '@/lib/roots-learning';
export const dynamic='force-dynamic';
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req:Request){
 try{if(!config().publicShared&&!session(req.headers))return json({error:'请先登录'},401);if(!allowRequest(false))return json({error:'请求频繁，请稍后重试'},429);return json({...readRoots(),csrf:config().publicShared?undefined:session(req.headers)?.csrf});}
 catch{return json({error:'无法读取学习记录。现有数据库未被替换，请检查学习服务。'},503);}
}
export async function POST(req:Request){
 try{
  const shared=config().publicShared;
  if(!shared&&!session(req.headers))return json({error:'请先登录'},401);
  if(shared?(req.headers.get('origin')!==config().origin||req.headers.get('sec-fetch-site')==='cross-site'):!validWrite(req.headers))return json({error:'请求来源不匹配，请从当前学习页面重试'},403);
  if(!allowRequest(true))return json({error:'保存过快，请稍后重试'},429);
  if(!req.headers.get('content-type')?.includes('application/json'))return json({error:'只接受 JSON'},415);
  const raw=await readLimitedBody(req,12500000);if(raw===null)return json({error:'备份文件过大'},413);
  let input;try{input=JSON.parse(raw);}catch{return json({error:'JSON 格式错误'},400);}
  const parsed=rootsActionSchema.safeParse(input);if(!parsed.success)return json({error:'记录格式不正确；现有记录未修改'},400);
  const a=parsed.data,current=readRoots();
  if(current.state.operations.includes(a.id)||current.state.events.some(e=>e.id===a.id))return json(current);
  if(a.revision!==current.revision)return json({error:'另一窗口已保存新进度。你的本次输入仍保留。',conflict:true},409);
  let next;try{next=applyRootsAction(current.state,a);}catch(e){return json({error:e instanceof Error?e.message:'无法保存此记录'},400);}
  if(!await saveRoots(current.revision,next)){
   const latest=readRoots();if(latest.state.operations.includes(a.id)||latest.state.events.some(e=>e.id===a.id))return json(latest);
   return json({error:'保存期间发生版本冲突，请核对最新进度。',conflict:true},409);
  }
  return json({revision:current.revision+1,state:next});
 }catch{return json({error:'备份或保存失败。本次操作未确认同步，请保留输入并重试。'},503);}
}
