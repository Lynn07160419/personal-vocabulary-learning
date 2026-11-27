import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {dataDir} from '@/server/store';
import {authorize,failure} from '@/server/http';
export const runtime='nodejs';
export async function GET(request:Request,{params}:{params:Promise<{file:string}>}){try{authorize(request);const {file}=await params;if(!/^[a-f0-9-]{36}\.(mp3|ogg|wav|m4a)$/.test(file))return new Response('',{status:404});const type:Record<string,string>={mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav',m4a:'audio/mp4'};try{const bytes=readFileSync(join(dataDir(),'audio',file));return new Response(bytes,{headers:{'Content-Type':type[file.split('.').at(-1)!],'Content-Length':String(bytes.length),'Cache-Control':'private, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}});}catch{return new Response('',{status:404});}}catch(e){return failure(e);}}
