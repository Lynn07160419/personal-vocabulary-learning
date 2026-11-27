import {authorize,json,failure} from '@/server/http';
import {cetCatalog} from '@/server/cet-store';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(request:Request){try{authorize(request);return json(cetCatalog());}catch(e){return failure(e);}}
