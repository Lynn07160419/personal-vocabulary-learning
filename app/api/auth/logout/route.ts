import {database,config} from '../../../../server/database.mjs';
import {validWrite,session,cookie} from '../../../../server/security.mjs';
export async function POST(req:Request){if(config().publicShared)return new Response(null,{status:404});if(!validWrite(req.headers))return new Response('禁止请求',{status:403});const s=session(req.headers)!;database().prepare('DELETE FROM sessions WHERE token_hash=?').run(s.token_hash);return new Response(null,{status:204,headers:{'Set-Cookie':cookie('',true)}});}
