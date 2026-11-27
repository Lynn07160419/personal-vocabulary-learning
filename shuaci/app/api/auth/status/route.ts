import {authorizeOrigin,json,failure} from '@/server/http';
import {accountStatus} from '@/server/auth';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(request:Request){try{authorizeOrigin(request);return json(accountStatus(request));}catch(e){return failure(e);}}
