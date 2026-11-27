import {authorize,json,failure} from '@/server/http';
import {logout} from '@/server/auth';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function POST(request:Request){try{authorize(request,true);const res=json({ok:true});res.headers.set('Set-Cookie',logout(request));return res;}catch(e){return failure(e);}}
