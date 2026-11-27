import {z} from 'zod';
import {authorizeOrigin,readJSON,json,failure} from '@/server/http';
import {login,passwordLogin} from '@/server/auth';
export const runtime='nodejs';export const dynamic='force-dynamic';
const credentials=z.object({username:z.string().min(1).max(128),password:z.string().min(1).max(512)});
export async function POST(request:Request){try{authorizeOrigin(request,true);const raw=await readJSON(request,3000);const parsed=credentials.safeParse(raw);let cookie:string;
 if(parsed.success)cookie=await passwordLogin(request,parsed.data.username,parsed.data.password);
 else{const legacy=z.object({code:z.string().min(1).max(200)}).safeParse(raw);if(!legacy.success)return json({error:'请输入用户名和密码。'},400);cookie=login(request,legacy.data.code);}
 const res=json({ok:true});res.headers.set('Set-Cookie',cookie);return res;}catch(e){return failure(e);}}
