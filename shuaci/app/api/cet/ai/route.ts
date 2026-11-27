import {z} from 'zod';
import {authorize,json,readJSON,failure} from '@/server/http';
import {configured,saveTokenhubKey,askCoach,applyProposal,coachHistory,callTokenhub} from '@/server/tokenhub';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(request:Request){try{authorize(request);return json({configured:configured(),model:'hy4-flash',history:coachHistory()});}catch(e){return failure(e);}}
export async function POST(request:Request){try{authorize(request,true);const raw=await readJSON(request,15000),type=z.object({type:z.enum(['key','chat','apply','test'])}).parse(raw).type;
 if(type==='key'){const input=z.object({key:z.string().max(250)}).parse(raw);saveTokenhubKey(input.key);return json({configured:true});}
 if(type==='chat')return json(await askCoach(raw));
 if(type==='apply'){const input=z.object({proposalId:z.string().uuid(),epoch:z.string().uuid()}).parse(raw);return json(applyProposal(input.proposalId,input.epoch));}
 const result=await callTokenhub([{role:'system',content:'Return JSON only.'},{role:'user',content:'Return {"ok":true}.'}],30);return json({ok:result.content?.ok===true,model:'hy4-flash',usage:result.usage});
 }catch(e){return failure(e);}}
