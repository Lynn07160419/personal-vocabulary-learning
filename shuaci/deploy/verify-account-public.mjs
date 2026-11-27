import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const origin='https://39.96.206.228',base=origin+'/words';
const status=await(await fetch(base+'/api/auth/status')).json();
for(const path of ['/api/cet','/api/cet/catalog','/api/cet/backup','/api/cet/ai','/api/notebook','/api/backup','/api/auth/account']){
 const r=await fetch(base+path,{signal:AbortSignal.timeout(10000)});assert.equal(r.status,401);await r.arrayBuffer();
}
for(const [source,expected]of [[origin,401],['https://unrelated.example',403]]){
 const r=await fetch(base+'/api/auth/account',{method:'POST',headers:{Origin:source,'Content-Type':'application/json'},body:JSON.stringify({type:'setup'}),signal:AbortSignal.timeout(10000)});assert.equal(r.status,expected);await r.arrayBuffer();
}
const html=await(await fetch(base+'/login')).text(),assets=[...new Set([...html.matchAll(/(?:src|href)="(\/words\/_next\/[^\"]+)"/g)].map(m=>m[1]))];assert(assets.length);
for(const asset of assets){const r=await fetch(origin+asset,{signal:AbortSignal.timeout(10000)});assert.equal(r.status,200);await r.arrayBuffer();}
const result={at:new Date().toISOString(),passed:true,unauthorizedAPIsDenied:7,anonymousSetupDenied:true,crossOriginSetupDenied:true,assets:assets.length,accountConfigured:status.accountConfigured};
writeFileSync(new URL('../artifacts/account-production-verification.json',import.meta.url),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
