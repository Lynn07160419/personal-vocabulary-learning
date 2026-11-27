import {authorize,json,failure} from '@/server/http';
import {cetNote} from '@/server/cet-store';
export const runtime='nodejs';export const dynamic='force-dynamic';
// 按需返回单个词条的例句、词根词缀、词源与记忆辅助；内容来自 sources/cet/enrichment.json。
export async function GET(request:Request){try{
 authorize(request);
 const term=new URL(request.url).searchParams.get('term')||'';
 return json({enrichment:term?cetNote(term):null});
}catch(e){return failure(e);}}
