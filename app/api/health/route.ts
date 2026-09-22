import {database} from '../../../server/database.mjs';
export const dynamic='force-dynamic';
export async function GET(){try{database().prepare('SELECT 1').get();return Response.json({status:'ok'},{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({status:'unavailable'},{status:503});}}
