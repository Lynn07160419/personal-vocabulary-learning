import {z} from 'zod';
import {authorize,json,readJSON,failure} from '@/server/http';
import {readCet,restoreCet,cetCatalog,exportCoachHistory} from '@/server/cet-store';
import {cetStateSchema,aiResultSchema} from '@/lib/cet-model';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(request:Request){try{authorize(request);return json({format:'shuaci-cet',version:1,exportedAt:new Date().toISOString(),...readCet(),catalog:cetCatalog(),coachHistory:exportCoachHistory()});}catch(e){return failure(e);}}
export async function POST(request:Request){try{authorize(request,true);const input=z.object({id:z.string().uuid(),revision:z.number().int(),epoch:z.string().uuid(),backup:z.object({format:z.literal('shuaci-cet'),version:z.literal(1),state:cetStateSchema,coachHistory:z.array(aiResultSchema).max(10000).default([])})}).safeParse(await readJSON(request,60000000));if(!input.success)return json({error:'六级备份格式不正确。'},400);const {backup,revision,epoch,id}=input.data;return json(restoreCet(backup.state,revision,epoch,id,backup.coachHistory));}catch(e){return failure(e);}}
