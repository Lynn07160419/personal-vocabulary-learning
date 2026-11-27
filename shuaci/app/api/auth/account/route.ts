import {z} from 'zod';
import {authorize,readJSON,json,failure} from '@/server/http';
import {accountDetails,setupAccount,updateAccount} from '@/server/auth';
export const runtime='nodejs';export const dynamic='force-dynamic';
const schema=z.object({type:z.enum(['setup','update']),username:z.string().max(128),password:z.string().max(512),confirmPassword:z.string().max(512),question:z.string().max(240),answer:z.string().max(512),currentPassword:z.string().max(512).optional()});
export async function GET(request:Request){try{authorize(request);return json(accountDetails(request));}catch(e){return failure(e);}}
export async function POST(request:Request){try{authorize(request,true);const parsed=schema.safeParse(await readJSON(request,8000));if(!parsed.success)return json({error:'请完整填写账号信息。'},400);const input=parsed.data;if(input.password!==input.confirmPassword)return json({error:'两次输入的密码不一致。'},400);const cookie=input.type==='setup'?await setupAccount(request,input):await updateAccount(request,input,input.currentPassword??'');const res=json({ok:true});res.headers.set('Set-Cookie',cookie);return res;}catch(e){return failure(e);}}
