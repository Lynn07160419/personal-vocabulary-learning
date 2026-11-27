// Run only after the HTTPS route is live. Reads real records; never answers a question.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const base='https://39.96.206.228/words';
const accessFile='/Users/lynn/Documents/网页备份/刷词/20261123-deploy/正式站访问方式.md';
const accessText=readFileSync(accessFile,'utf8');
const match=accessText.match(/```[^\n]*\n([^`]+)\n```/)||accessText.match(/`([^`\n]+)`/);
assert(match,'Access-code block missing');
const code=match[1].trim();
const request=(path,cookie,body)=>fetch(base+path,{signal:AbortSignal.timeout(15000),headers:{...(cookie?{Cookie:cookie}:{}),...(body?{Origin:'https://39.96.206.228','Content-Type':'application/json'}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});
const login=async()=>{const r=await request('/api/auth/login',null,{code});assert.equal(r.status,200);const cookie=r.headers.get('set-cookie');assert(cookie?.includes('Secure'));assert(cookie?.includes('HttpOnly'));return cookie.split(';')[0];};
for(const path of ['/api/cet','/api/cet/catalog','/api/cet/backup','/api/cet/ai','/api/notebook','/api/backup'])assert.equal((await request(path)).status,401,path);
const desktop=await login(),phone=await login();assert.notEqual(desktop,phone);
try{
 const a=await(await request('/api/cet',desktop)).json(),b=await(await request('/api/cet',phone)).json();assert.deepEqual(a,b);
 const catalog=await request('/api/cet/catalog',desktop);assert.equal(catalog.status,200);
 const exported=await(await request('/api/cet/backup',desktop)).json();assert.equal(exported.state.events.length,a.state.events.length);
 const html=await(await request('/cet')).text();const assets=[...html.matchAll(/(?:src|href)="(\/words\/_next\/[^\"]+)"/g)].map(m=>m[1]);assert(assets.length>0);
 for(const p of new Set(assets))assert.equal((await fetch('https://39.96.206.228'+p,{signal:AbortSignal.timeout(15000)})).status,200,p);
 const result={at:new Date().toISOString(),passed:true,https:true,privateAPIs:true,twoIndependentDeviceSessions:true,snapshotsEqual:true,revision:a.revision,events:a.state.events.length,sessions:a.state.sessions.length,staticAssets:new Set(assets).size};
 writeFileSync(new URL('../artifacts/production-verification.json',import.meta.url),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{await request('/api/auth/logout',desktop,{});await request('/api/auth/logout',phone,{});}
