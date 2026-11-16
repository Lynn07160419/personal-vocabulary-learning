import {config} from '../../../server/database.mjs';
import {allowRequest,readLimitedBody} from '../../../server/public-access.mjs';
import {session,validWrite} from '../../../server/security.mjs';
import {readRoots,readRootsRevision,saveRoots} from '@/lib/roots-storage';
import {rootsActionSchema} from '@/lib/roots-learning';
import {prepareRootsSave} from '@/lib/roots-sync';
import {reviewDelta} from '@/lib/roots-transfer';
import {rootsSyncOrigin,forwardRoots} from '../../../server/roots-sync.mjs';
export const dynamic='force-dynamic';
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req:Request){
 try{
  const shared=config().publicShared,viewer=shared?undefined:session(req.headers);
  if(!shared&&!viewer)return json({error:'请先登录'},401);
  if(!allowRequest(false))return json({error:'请求频繁，请稍后重试'},429);
  const raw=new URL(req.url).searchParams.get('revision'),revision=raw!==null&&/^\d+$/.test(raw)&&Number.isSafeInteger(Number(raw))?Number(raw):undefined;
  if(rootsSyncOrigin())return await forwardRoots('GET',undefined,revision);
  // Poll only the revision when this client already has the complete state.
  // Old clients, changed revisions and restores still receive a full snapshot.
  if(revision!==undefined&&revision===readRootsRevision())return json({revision,unchanged:true,csrf:viewer?.csrf});
  return json({...readRoots(),csrf:viewer?.csrf});
 }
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
  const compact=req.headers.get('x-roots-response')==='delta';
  if(rootsSyncOrigin())return await forwardRoots('POST',JSON.stringify(parsed.data),undefined,compact);
  const a=parsed.data;
  for(let attempt=0;attempt<5;attempt++){
   const current=readRoots();
   let prepared;try{prepared=prepareRootsSave(current,a);}catch(e){const error=e instanceof Error?e.message:'无法保存此记录';const conflict=/版本|恢复/.test(error);return json({error,conflict},conflict?409:400);}
   if(prepared.duplicate)return json(current);
   if(await saveRoots(current.revision,prepared.state)){
    const next={revision:current.revision+1,state:prepared.state};
    // A stale device or any non-review action receives the complete history.
    if(compact&&a.type==='review'&&a.revision===current.revision)return json({...reviewDelta(current.revision,next,a.id),rebased:prepared.rebased});
    return json({...next,rebased:prepared.rebased});
   }
  }
  return json({error:'进度正在同步，本次输入已保留，请重试。',conflict:true},409);
 }catch{return json({error:'备份或保存失败。本次操作未确认同步，请保留输入并重试。'},503);}
}
