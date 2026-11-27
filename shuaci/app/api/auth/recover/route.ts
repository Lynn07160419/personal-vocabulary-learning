import {z} from 'zod';
import {authorizeOrigin,readJSON,json,failure} from '@/server/http';
import {recoveryQuestion,recoverAccount} from '@/server/auth';
export const runtime='nodejs';export const dynamic='force-dynamic';
const schema=z.discriminatedUnion('type',[z.object({type:z.literal('question'),username:z.string().min(1).max(128)}),z.object({type:z.literal('reset'),username:z.string().min(1).max(128),answer:z.string().min(1).max(512),password:z.string().max(512),confirmPassword:z.string().max(512)})]);
export async function POST(request:Request){try{authorizeOrigin(request,true);const parsed=schema.safeParse(await readJSON(request,5000));if(!parsed.success)return json({error:'请完整填写找回信息。'},400);const input=parsed.data;if(input.type==='question')return json(recoveryQuestion(request,input.username));if(input.password!==input.confirmPassword)return json({error:'两次输入的密码不一致。'},400);const cookie=await recoverAccount(request,input.username,input.answer,input.password);const res=json({ok:true});res.headers.set('Set-Cookie',cookie);return res;}catch(e){return failure(e);}}
