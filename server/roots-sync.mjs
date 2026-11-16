import {config} from './database.mjs';

export function rootsSyncOrigin(){
 const value=process.env.ROOTS_SYNC_ORIGIN;
 if(!value)return null;
 const local=config(),target=new URL(value);
 if(!['localhost','127.0.0.1','[::1]'].includes(new URL(local.origin).hostname)||!local.publicShared)throw Error('Root sync proxy is only available on the local shared launcher');
 if(!['http:','https:'].includes(target.protocol)||target.username||target.password||target.pathname!=='/'||target.search||target.hash||target.origin===local.origin)throw Error('Invalid ROOTS_SYNC_ORIGIN');
 return target.origin;
}

export async function forwardRoots(method,body,revision,compact=false){
 const origin=rootsSyncOrigin();
 if(!origin)throw Error('Root sync is not configured');
 // Only this API is forwarded; never send local cookies, credentials or database files.
 const query=method==='GET'&&Number.isSafeInteger(revision)&&revision>=0?'?revision='+revision:'';
 const res=await fetch(origin+'/api/roots'+query,{method,body,headers:{Origin:origin,'Content-Type':'application/json',...(compact?{'X-Roots-Response':'delta'}:{})},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
 const data=await res.json();
 return Response.json(data,{status:res.status,headers:{'Cache-Control':'private, no-store'}});
}
