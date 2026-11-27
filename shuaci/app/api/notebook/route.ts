import {actionSchema,keyFor} from '@/lib/model';
import {readSnapshot,readRevision,saveAction} from '@/server/store';
import {authorize,json,readJSON,failure} from '@/server/http';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(request:Request){try{authorize(request);const revision=new URL(request.url).searchParams.get('revision');if(revision&&/^\d+$/.test(revision)&&Number(revision)===readRevision())return json({revision:Number(revision),unchanged:true});return json(readSnapshot());}catch(e){return failure(e);}}
export async function POST(request:Request){try{
 authorize(request,true);const parsed=actionSchema.safeParse(await readJSON(request));if(!parsed.success)return json({error:parsed.error.issues[0].message},400);
 const action=parsed.data,{before,next}=saveAction(action);
 if(action.type==='review'&&next.revision===before.revision+1&&action.revision===before.revision){const key=keyFor(action.wordId,action.skill);return json({revision:next.revision,baseRevision:before.revision,delta:{event:next.state.events.at(-1),key,progress:next.state.progress[key],operationId:action.id}});}
 return json(next);
 }catch(e){return failure(e);}}
