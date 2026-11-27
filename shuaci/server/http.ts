import {requireSession} from './auth';
import {LearningError} from '../lib/model';
export function authorizeOrigin(request:Request,write=false){
 const expected=new URL(process.env.SHUACI_ORIGIN||'http://127.0.0.1:3210');
 if(request.headers.get('host')!==expected.host)throw new LearningError('请从正式刷词地址打开。',403);
 if(write&&request.headers.get('origin')!==expected.origin)throw new LearningError('请求来源不匹配，请从当前页面重试。',403);
}
export function authorize(request:Request,write=false){authorizeOrigin(request,write);requireSession(request);}
export function json(data:unknown,status=200){return Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Cross-Origin-Resource-Policy':'same-origin'}});}
export async function readBytes(request:Request,max=2000000){
 if(Number(request.headers.get('content-length')||0)>max)throw new LearningError('文件太大，请分批上传。',413);
 const reader=request.body?.getReader();if(!reader)return new Uint8Array();const parts:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw new LearningError('文件太大，请分批上传。',413);}parts.push(value);}
 const bytes=new Uint8Array(size);let at=0;for(const part of parts){bytes.set(part,at);at+=part.length;}return bytes;
}
export async function readJSON(request:Request,max?:number){try{return JSON.parse(new TextDecoder().decode(await readBytes(request,max)));}catch(e){if(e instanceof LearningError)throw e;throw new LearningError('文件不是有效的 JSON。');}}
export function failure(error:unknown){if(error instanceof LearningError)return json({error:error.message},error.status);console.error(error instanceof Error?error.message:'Unknown error');return json({error:'保存或读取失败，输入仍保留在当前页面。请重试。'},500);}
