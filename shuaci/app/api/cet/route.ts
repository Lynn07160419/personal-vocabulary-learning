import {authorize,json,readJSON,failure} from '@/server/http';
import {readCet,readCetRevision,saveCetUpdate} from '@/server/cet-store';
import {cetActionSchema} from '@/lib/cet-model';
import {cetUpdateResponse} from '@/lib/cet-sync';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(request:Request){try{authorize(request);const revision=readCetRevision();if(new URL(request.url).searchParams.get('revision')===String(revision))return json({revision,unchanged:true});return json(readCet());}catch(e){return failure(e);}}
export async function POST(request:Request){try{authorize(request,true);const input=cetActionSchema.safeParse(await readJSON(request));if(!input.success)return json({error:input.error.issues[0].message},400);const {before,next}=saveCetUpdate(input.data);return json(new URL(request.url).searchParams.get('compact')==='1'?cetUpdateResponse(before,next,input.data):next);}catch(e){return failure(e);}}
