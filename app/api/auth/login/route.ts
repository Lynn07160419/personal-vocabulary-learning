import {database,config} from '../../../../server/database.mjs';
import {validOrigin,verifyPassword,issueSession,cookie} from '../../../../server/security.mjs';
export const runtime='nodejs';
export async function POST(req:Request){
 if(config().publicShared)return new Response('公开模式不提供登录',{status:404});
 if(!validOrigin(req.headers))return new Response('请求来源无效',{status:403});
 const raw=await req.text();if(raw.length>4096)return new Response('请求过大',{status:413});
 const form=new URLSearchParams(raw),username=form.get('username')||'',password=form.get('password')||'';
 const db=database(),now=Date.now();const limit=db.prepare('SELECT attempts,expires FROM login_limits WHERE key=?').get('owner') as {attempts:number;expires:number}|undefined;
 if(limit&&limit.expires>now&&limit.attempts>=10)return new Response('请 15 分钟后重试',{status:429});
 db.prepare('INSERT INTO login_limits VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN expires<=? THEN 1 ELSE attempts+1 END,expires=CASE WHEN expires<=? THEN ? ELSE expires END').run('owner',1,now+900000,now,now,now+900000);
 const owner=db.prepare('SELECT username,password_hash FROM owner WHERE id=1').get() as {username:string;password_hash:string}|undefined;
 if(!owner||!verifyPassword(password,owner.password_hash)||owner.username!==username)return new Response('用户名或密码错误',{status:401});
 db.prepare('DELETE FROM login_limits WHERE key=?').run('owner');const {token}=issueSession();return new Response(null,{status:303,headers:{Location:config().origin+'/', 'Set-Cookie':cookie(token),'Cache-Control':'no-store'}});
}
