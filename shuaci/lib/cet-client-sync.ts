import {appFetch} from './paths';
import {applyCetDelta,type CetDelta} from './cet-sync';
import type {CetSnapshot} from './cet-model';

export async function resolveCetUpdate(data:CetSnapshot|CetDelta,current:CetSnapshot|undefined):Promise<CetSnapshot>{
 if(!('delta' in data))return data;
 const next=applyCetDelta(current,data);if(next)return next;
 const response=await appFetch('/api/cet',{cache:'no-store',signal:AbortSignal.timeout(20000)}),latest=await response.json();
 if(!response.ok)throw Error(latest.error||'暂未读取到最新进度，请重试保存。');
 return latest;
}
