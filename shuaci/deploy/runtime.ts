import {createServer, type IncomingMessage, type ServerResponse} from 'node:http';
import {Readable} from 'node:stream';
import type {ReadableStream as NodeReadableStream} from 'node:stream/web';
import {readFileSync,existsSync,realpathSync,statSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import * as notebook from '../app/api/notebook/route';
import * as recordings from '../app/api/recordings/route';
import * as audio from '../app/api/audio/[file]/route';
import * as backup from '../app/api/backup/route';
import * as cet from '../app/api/cet/route';
import * as catalog from '../app/api/cet/catalog/route';
import * as cetNote from '../app/api/cet/note/route';
import * as ai from '../app/api/cet/ai/route';
import * as cetBackup from '../app/api/cet/backup/route';
import * as login from '../app/api/auth/login/route';
import * as logout from '../app/api/auth/logout/route';
import * as status from '../app/api/auth/status/route';
import * as account from '../app/api/auth/account/route';
import * as recover from '../app/api/auth/recover/route';
const prefix=process.env.NEXT_PUBLIC_BASE_PATH||'',origin=process.env.SHUACI_ORIGIN||'http://127.0.0.1:3210',port=Number(process.env.PORT||3216);
const routes:Record<string,Record<string,unknown>>={'/api/notebook':notebook,'/api/recordings':recordings,'/api/backup':backup,'/api/cet':cet,'/api/cet/catalog':catalog,'/api/cet/note':cetNote,'/api/cet/ai':ai,'/api/cet/backup':cetBackup,'/api/auth/login':login,'/api/auth/logout':logout,'/api/auth/status':status,'/api/auth/account':account,'/api/auth/recover':recover};
const mime:Record<string,string>={html:'text/html; charset=utf-8',rsc:'text/x-component',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',ico:'image/x-icon',woff:'font/woff',woff2:'font/woff2',csv:'text/csv; charset=utf-8',ogg:'audio/ogg',mp3:'audio/mpeg',txt:'text/plain; charset=utf-8'};
function file(root:string,relative:string,immutable=false):Response|null{
 const base=realpathSync(resolve(root)),target=resolve(base,relative);if(!target.startsWith(base+sep)||!existsSync(target)||!statSync(target).isFile())return null;
 if(!realpathSync(target).startsWith(base+sep))return null;
 const bytes=readFileSync(target),ext=target.split('.').at(-1)!;
 return new Response(bytes,{headers:{'Content-Type':mime[ext]||'application/octet-stream','Content-Length':String(bytes.length),'Cache-Control':immutable?'public, max-age=31536000, immutable':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}});
}
async function handle(req:IncomingMessage,res:ServerResponse){try{
 if(!req.url?.startsWith('/'))throw Error('Invalid request target');
 const url=new URL(origin+req.url);let path=decodeURIComponent(url.pathname);
 if(prefix){if(path===prefix)path='/';else if(path.startsWith(prefix+'/'))path=path.slice(prefix.length);else {res.writeHead(404).end();return;}}
 const headers=new Headers();for(const [key,value]of Object.entries(req.headers)){if(Array.isArray(value))value.forEach(v=>headers.append(key,v));else if(value!==undefined)headers.set(key,value);}
 const input:RequestInit&{duplex?:string}={method:req.method,headers};if(req.method!=='GET'&&req.method!=='HEAD'){input.body=Readable.toWeb(req) as ReadableStream<Uint8Array>;input.duplex='half';}
 const request=new Request(url,input),route=routes[path];let response:Response|undefined;
 if(route){const fn=route[req.method||'GET'];response=typeof fn==='function'?await fn(request):new Response('',{status:405});}
 else if(path.startsWith('/api/audio/'))response=req.method==='GET'?await audio.GET(request,{params:Promise.resolve({file:path.slice('/api/audio/'.length)})}):new Response('',{status:405});
 else if(req.method==='GET'||req.method==='HEAD'){
  const page=({'/':'index','/cet':'cet','/login':'login'} as Record<string,string>)[path];
  if(page)response=file('.next/server/app',page+(headers.get('rsc')==='1'?'.rsc':'.html'))??undefined;
  else if(path.startsWith('/_next/static/'))response=file('.next/static',path.slice('/_next/static/'.length),true)??undefined;
  else response=file('public',path.slice(1))??undefined;
 }
 response??=new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
 res.writeHead(response.status,Object.fromEntries(response.headers));
 if(req.method==='HEAD'||!response.body){res.end();return;}
 const stream=Readable.fromWeb(response.body as NodeReadableStream<Uint8Array>);stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
 }catch{if(!res.headersSent)res.writeHead(500,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({error:'暂时无法处理请求，输入已保留。'}));}}
const server=createServer((req,res)=>{void handle(req,res);});server.requestTimeout=75000;server.headersTimeout=15000;server.keepAliveTimeout=5000;
server.listen(port,'127.0.0.1',()=>console.log(`Shuaci runtime ready on 127.0.0.1:${port}${prefix}`));
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),10000).unref();});
