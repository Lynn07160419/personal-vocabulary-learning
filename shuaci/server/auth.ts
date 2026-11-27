import {createHash,randomBytes,scrypt,scryptSync,timingSafeEqual} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {z} from 'zod';
import {database,dataDir} from './store';
import {LearningError} from '../lib/model';
const cookieName='shuaci_owner';
const legacySchema=z.object({salt:z.string().regex(/^[a-f0-9]{32}$/),hash:z.string().regex(/^[a-f0-9]{128}$/)});
const kdf={N:16384,r:8,p:5,maxmem:32*1024*1024}; // OWASP's 16 MiB scrypt profile; bounded concurrency below.
type Account={id:number;username:string;username_key:string;password_salt:string;password_hash:string;question:string;answer_salt:string;answer_hash:string;version:number};
let initialized=false,hashesRunning=0;
function authDB(){const db=database();if(!initialized){db.exec(`
 CREATE TABLE IF NOT EXISTS auth_sessions(token_hash TEXT PRIMARY KEY,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS auth_limits(id TEXT PRIMARY KEY,attempts INTEGER NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS auth_session_versions(token_hash TEXT PRIMARY KEY,version INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS auth_owner(id INTEGER PRIMARY KEY CHECK(id=1),username TEXT NOT NULL,username_key TEXT NOT NULL,password_salt TEXT NOT NULL,password_hash TEXT NOT NULL,question TEXT NOT NULL,answer_salt TEXT NOT NULL,answer_hash TEXT NOT NULL,version INTEGER NOT NULL);
 `);initialized=true;}return db;}
function account(){return authDB().prepare('SELECT * FROM auth_owner WHERE id=1').get() as Account|undefined;}
export function accountConfigured(){return !!account();}
export function authRequired(){const host=new URL(process.env.SHUACI_ORIGIN||'http://127.0.0.1:3210').hostname;return process.env.SHUACI_AUTH_REQUIRED==='1'||!['localhost','127.0.0.1','[::1]'].includes(host)||accountConfigured();}
export function accessConfigured(){return existsSync(join(dataDir(),'auth-private.json'));}
const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
const usernameKey=(value:string)=>value.normalize('NFKC').trim().toLowerCase();
const answerKey=(value:string)=>value.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
function token(request:Request){return request.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1)||'';}
export function hasSession(request:Request){if(!authRequired())return true;const value=token(request);if(!/^[a-f0-9]{64}$/.test(value))return false;const row=authDB().prepare('SELECT s.expires,COALESCE(v.version,0) AS credential_version FROM auth_sessions s LEFT JOIN auth_session_versions v ON v.token_hash=s.token_hash WHERE s.token_hash=?').get(digest(value)) as {expires:number;credential_version:number}|undefined;return !!row&&row.expires>Date.now()&&row.credential_version===(account()?.version??0);}
export function requireSession(request:Request){if(!hasSession(request))throw new LearningError('请先登录个人学习账号。',401);}
export function sessionCookie(value:string,seconds:number){const path=process.env.NEXT_PUBLIC_BASE_PATH||'/';const secure=new URL(process.env.SHUACI_ORIGIN||'http://127.0.0.1:3210').protocol==='https:';return `${cookieName}=${value}; Path=${path}; Max-Age=${seconds}; HttpOnly; SameSite=Strict${secure?'; Secure':''}`;}
function newSession(version:number,replace=false){const db=authDB(),now=Date.now(),value=randomBytes(32).toString('hex'),seconds=30*86400;if(replace)db.prepare('DELETE FROM auth_sessions').run();db.prepare('DELETE FROM auth_sessions WHERE expires<=?').run(now);db.prepare('DELETE FROM auth_session_versions WHERE token_hash NOT IN (SELECT token_hash FROM auth_sessions)').run();db.prepare('INSERT INTO auth_sessions(token_hash,expires) VALUES(?,?)').run(digest(value),now+seconds*1000);db.prepare('INSERT INTO auth_session_versions VALUES(?,?)').run(digest(value),version);return sessionCookie(value,seconds);}
function limit(request:Request,scope:string,max:number,window=900000,globalMax=40){
 const db=authDB(),now=Date.now(),ip=digest(request.headers.get('x-real-ip')||'local'),ids=[`${scope}:${ip}`,`${scope}:global`];
 db.prepare('DELETE FROM auth_limits WHERE expires<=?').run(now);
 for(const [i,id]of ids.entries()){const row=db.prepare('SELECT attempts FROM auth_limits WHERE id=?').get(id) as {attempts:number}|undefined;if(row&&row.attempts>=(i?globalMax:max))throw new LearningError('尝试次数较多，请稍后再试（最多 15 分钟）。',429);}
 for(const id of ids)db.prepare('INSERT INTO auth_limits VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET attempts=attempts+1').run(id,1,now+window);
 return ()=>{for(const id of ids)db.prepare('DELETE FROM auth_limits WHERE id=?').run(id);};
}
async function derive(value:string,salt:string){if(hashesRunning>=2)throw new LearningError('正在处理其他登录，请稍后重试。',429);hashesRunning++;try{return await new Promise<string>((resolve,reject)=>scrypt(value,salt,64,kdf,(error,key)=>error?reject(error):resolve(key.toString('hex'))));}finally{hashesRunning--;}}
async function matches(value:string,salt:string,hash:string){return timingSafeEqual(Buffer.from(await derive(value,salt),'hex'),Buffer.from(hash,'hex'));}
function currentVersion(version:number){if(account()?.version!==version)throw new LearningError('账号已在另一台设备更新，请重新登录。',409);}
function validatePassword(value:string){if([...value].length<12||[...value].length>128||!value.trim())throw new LearningError('密码请使用 12–128 个字符，可以是一句好记的话。');if(/^(.)\1+$/.test(value)||['password1234','123456789012','1234567890123456','qwertyuiop123'].includes(value.toLowerCase()))throw new LearningError('这个密码太容易猜到，请换一句只用于这里的密码。');}
function validateProfile(input:Profile){
 const username=input.username.normalize('NFKC').trim(),question=input.question.trim(),answer=answerKey(input.answer);
 if([...username].length<2||[...username].length>32||/[\p{Cc}\p{Cf}]/u.test(username))throw new LearningError('用户名请使用 2–32 个字符。');
 validatePassword(input.password);
 if([...question].length<6||[...question].length>120)throw new LearningError('密保问题请使用 6–120 个字符。');
 const answerMinimum=(answer.match(/\p{Script=Han}/gu)||[]).length>=2?2:6;
 if([...answer].length<answerMinimum||[...answer].length>128||answer===usernameKey(username)||answer===answerKey(input.password)||/^(.)\1+$/.test(answer)||['123456','12345678','password','不知道','我不知道'].includes(answer))throw new LearningError('密保答案支持中文：至少 2 个汉字，或 6 个其他字符；不要与用户名或密码相同。');
 if(answerKey(question).includes(answer)||question.includes(input.password))throw new LearningError('请不要把密码或密保答案直接写在问题里。');
 return {username,question,answer};
}
export type Profile={username:string;password:string;question:string;answer:string};
export function accountStatus(request:Request){const a=account(),authenticated=hasSession(request);return {authenticated,required:authRequired(),accountConfigured:!!a,setupAllowed:authenticated&&!a,...(authenticated&&a?{username:a.username}:{})};}
export function accountDetails(request:Request){requireSession(request);const a=account();return {configured:!!a,...(a?{username:a.username,question:a.question}:{})};}
// A legacy session grants first-time setup. There is no anonymous registration.
export async function setupAccount(request:Request,input:Profile){
 requireSession(request);if(account())throw new LearningError('账号已经设置，请直接登录。',409);
 limit(request,'setup',5);const profile=validateProfile(input),passwordSalt=randomBytes(16).toString('hex'),answerSalt=randomBytes(16).toString('hex');
 const passwordHash=await derive(input.password,passwordSalt),answerHash=await derive(profile.answer,answerSalt),db=authDB();
 db.exec('BEGIN IMMEDIATE');try{requireSession(request);if(account())throw new LearningError('账号已在另一台设备设置，请直接登录。',409);
 db.prepare('INSERT INTO auth_owner VALUES(1,?,?,?,?,?,?,?,1)').run(profile.username,usernameKey(profile.username),passwordSalt,passwordHash,profile.question,answerSalt,answerHash);
 const cookie=newSession(1,true);db.exec('COMMIT');return cookie;}catch(e){db.exec('ROLLBACK');throw e;}
}
export async function passwordLogin(request:Request,username:string,password:string){
 const clear=limit(request,'login',10),a=account();
 const valid=await matches(password,a?.password_salt??'0'.repeat(32),a?.password_hash??'0'.repeat(128));
 if(!a||!valid||usernameKey(username)!==a.username_key)throw new LearningError('用户名或密码不正确。',401);
 currentVersion(a.version);clear();return newSession(a.version);
}
// Compatibility is restricted to the migration window and disabled permanently on setup.
export function login(request:Request,code:string){
 if(account())throw new LearningError('请使用用户名和密码登录。',401);
 if(!accessConfigured())throw new LearningError('请先在已登录的电脑上设置账号。',403);
 const clear=limit(request,'legacy',10),config=legacySchema.parse(JSON.parse(readFileSync(join(dataDir(),'auth-private.json'),'utf8'))),normalized=code.replace(/[\s-]/g,'').toLowerCase(),actual=scryptSync(normalized,config.salt,64);
 if(!timingSafeEqual(actual,Buffer.from(config.hash,'hex')))throw new LearningError('验证未通过。',401);
 clear();return newSession(0);
}
export function recoveryQuestion(request:Request,username:string){limit(request,'question',10,900000,30);const a=account();return {question:a&&usernameKey(username)===a.username_key?a.question:'你为这个学习账号设置的密保答案是什么？'};}
export async function recoverAccount(request:Request,username:string,answer:string,password:string){
 validatePassword(password);const clear=limit(request,'recover',5,900000,15),a=account();
 const valid=await matches(answerKey(answer),a?.answer_salt??'0'.repeat(32),a?.answer_hash??'0'.repeat(128));
 if(!a||!valid||usernameKey(username)!==a.username_key)throw new LearningError('用户名或密保答案不正确。',401);
 if(answerKey(password)===answerKey(answer))throw new LearningError('新密码不能与密保答案相同。');
 const salt=randomBytes(16).toString('hex'),hash=await derive(password,salt),db=authDB();
 db.exec('BEGIN IMMEDIATE');try{currentVersion(a.version);db.prepare('UPDATE auth_owner SET password_salt=?,password_hash=?,version=version+1 WHERE id=1 AND version=?').run(salt,hash,a.version);db.prepare('DELETE FROM auth_sessions').run();db.prepare('DELETE FROM auth_session_versions').run();clear();db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}
 return sessionCookie('',0);
}
export async function updateAccount(request:Request,input:Profile,currentPassword:string){
 requireSession(request);const clear=limit(request,'change',5),a=account();if(!a)throw new LearningError('请先设置账号。');
 if(!await matches(currentPassword,a.password_salt,a.password_hash))throw new LearningError('当前密码不正确。',401);
 const profile=validateProfile(input),passwordSalt=randomBytes(16).toString('hex'),answerSalt=randomBytes(16).toString('hex');
 const passwordHash=await derive(input.password,passwordSalt),answerHash=await derive(profile.answer,answerSalt),db=authDB();
 db.exec('BEGIN IMMEDIATE');try{requireSession(request);currentVersion(a.version);
 db.prepare('UPDATE auth_owner SET username=?,username_key=?,password_salt=?,password_hash=?,question=?,answer_salt=?,answer_hash=?,version=version+1 WHERE id=1 AND version=?').run(profile.username,usernameKey(profile.username),passwordSalt,passwordHash,profile.question,answerSalt,answerHash,a.version);
 const cookie=newSession(a.version+1,true);clear();db.exec('COMMIT');return cookie;}catch(e){db.exec('ROLLBACK');throw e;}
}
export function logout(request:Request){const db=authDB(),hash=digest(token(request));db.prepare('DELETE FROM auth_sessions WHERE token_hash=?').run(hash);db.prepare('DELETE FROM auth_session_versions WHERE token_hash=?').run(hash);return sessionCookie('',0);}
