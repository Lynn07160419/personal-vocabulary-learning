import {randomBytes,scryptSync,createHash,timingSafeEqual} from 'node:crypto';
import {database,config} from './database.mjs';
export const cookieName='vocabulary_session';
export const digest=v=>createHash('sha256').update(v).digest('hex');
export function passwordHash(password){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:67108864}).toString('hex');}
export function verifyPassword(password,encoded){try{const [salt,hash]=encoded.split(':');return timingSafeEqual(Buffer.from(hash,'hex'),scryptSync(password,salt,64,{N:32768,r:8,p:1,maxmem:67108864}));}catch{return false;}}
export function session(headers){const token=(headers.get('cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(cookieName+'='))?.slice(cookieName.length+1);if(!token)return null;return database().prepare('SELECT * FROM sessions WHERE token_hash=? AND expires>?').get(digest(token),Date.now())||null;}
export function issueSession(){const token=randomBytes(32).toString('hex'),csrf=randomBytes(32).toString('hex');database().prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());database().prepare('INSERT INTO sessions VALUES (?,?,?)').run(digest(token),csrf,Date.now()+7*86400000);return {token,csrf};}
export function cookie(token,clear=false){return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${clear?0:604800}${config().secure?'; Secure':''}`;}
export function validOrigin(headers){return headers.get('origin')===config().origin;}
export function validWrite(headers){const s=session(headers);return !!s&&validOrigin(headers)&&headers.get('x-csrf-token')===s.csrf;}
