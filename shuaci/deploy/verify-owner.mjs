import {spawn} from 'node:child_process';
import {randomBytes,scryptSync,randomUUID} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const port=process.env.TEST_PORT||'3215';assert(/^\d+$/.test(port)&&Number(port)>=1024&&Number(port)<=65535);
const project=process.argv[2],dir=join(homedir(),'Library/Application Support/shuaci-verification','owner-'+randomUUID()),origin='http://127.0.0.1:'+port,prefix='/words';mkdirSync(dir,{recursive:true,mode:0o700});
const code=randomBytes(18).toString('hex'),salt=randomBytes(16).toString('hex');writeFileSync(join(dir,'auth-private.json'),JSON.stringify({salt,hash:scryptSync(code,salt,64).toString('hex')}),{mode:0o600});
const child=spawn(process.execPath,process.env.TEST_LIGHT_RUNTIME==='1'?['deploy/runtime.cjs']:['scripts/start.mjs'],{cwd:project,env:{...process.env,PORT:port,NEXT_PUBLIC_BASE_PATH:prefix,SHUACI_AUTH_REQUIRED:'1',SHUACI_DATA_DIR:dir,SHUACI_ORIGIN:origin},stdio:['ignore','pipe','pipe']});let logs='';child.stdout.on('data',d=>logs+=d);child.stderr.on('data',d=>logs+=d);
const req=(path,body,cookie,source=origin)=>fetch(origin+prefix+path,{headers:{...(body?{Origin:source,'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},...(body?{method:'POST',body:JSON.stringify(body)}:{})});
let checks=0;
try{
 for(let i=0;i<150;i++){if(child.exitCode!==null)throw Error(logs);try{if((await req('/api/auth/status')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 for(const path of ['/api/cet','/api/cet/catalog','/api/cet/note?term=deceive','/api/cet/backup','/api/cet/ai','/api/notebook','/api/backup']){assert.equal((await req(path)).status,401);checks++;}
 assert.equal((await req('/api/auth/login',{code:code},undefined,'https://unrelated.example')).status,403);checks++;
 assert.equal((await req('/api/auth/login',{code:'incorrect'})).status,401);checks++;
 const firstLogin=await req('/api/auth/login',{code});assert.equal(firstLogin.status,200);const initialCookie=firstLogin.headers.get('set-cookie').split(';')[0];
 const profile={type:'setup',username:'isolated-learner',password:randomBytes(20).toString('hex'),question:'Which phrase did I choose for this test?',answer:'A quiet room for reading'};
 const denied=await req('/api/auth/account',{...profile,confirmPassword:profile.password});assert.equal(denied.status,401);checks++;
 const setup=await req('/api/auth/account',{...profile,confirmPassword:profile.password},initialCookie);assert.equal(setup.status,200);assert.equal((await req('/api/cet',null,initialCookie)).status,401);assert.equal((await req('/api/auth/login',{code})).status,401);checks++;
 const ownerLogin=async()=>{const r=await req('/api/auth/login',{username:profile.username,password:profile.password});assert.equal(r.status,200);const set=r.headers.get('set-cookie');assert(set.includes('HttpOnly'));assert(set.includes('SameSite=Strict'));assert(set.includes('Path=/words'));return set.split(';')[0];};
 const desktop=await ownerLogin(),phone=await ownerLogin();assert.notEqual(desktop,phone);checks++;
 const note=await req('/api/cet/note?term=deceive',null,phone);assert.equal(note.status,200);assert((await note.json()).enrichment.his.includes('decipere'));checks++;
 const get=async cookie=>(await req('/api/cet',null,cookie)).json();let s=await get(desktop);
 const a={type:'start',kind:'diagnostic',epoch:s.state.epoch,revision:s.revision};const starts=await Promise.all([req('/api/cet',{...a,id:randomUUID()},desktop),req('/api/cet',{...a,id:randomUUID()},phone)]);for(const r of starts)assert.equal(r.status,200);s=await get(phone);assert.equal(s.state.sessions.length,1);checks++;
 const session=s.state.sessions[0],task=session.tasks[0],answer={id:randomUUID(),type:'review',epoch:s.state.epoch,revision:s.revision,sessionId:session.id,taskId:task.id,grade:2,hintLevel:0,answer:'testing',seconds:20};
 assert.equal((await req('/api/cet',answer,desktop)).status,200);assert.equal((await req('/api/cet',answer,desktop)).status,200);assert.equal((await req('/api/cet',{...answer,id:randomUUID()},phone)).status,409);checks+=3;
 const d=await get(desktop),p=await get(phone);assert.deepEqual(d,p);assert.equal(p.state.events.length,1);checks++;
 const noteAction={id:randomUUID(),type:'personal-note',epoch:p.state.epoch,revision:p.revision,wordId:task.wordId,text:'联想到图书馆的场景。\n疑问：这里为什么这样搭配？',baseVersion:0};
 assert.equal((await req('/api/cet',noteAction)).status,401);checks++;
 assert.equal((await req('/api/cet',noteAction,desktop)).status,200);assert.equal((await req('/api/cet',noteAction,desktop)).status,200);checks++;
 const phoneNote=await get(phone);assert.equal(phoneNote.state.personalNotes[task.wordId].text,noteAction.text);assert.deepEqual(phoneNote.state.events,p.state.events);assert.deepEqual(phoneNote.state.cards,p.state.cards);checks++;
 assert.equal((await req('/api/cet',{...noteAction,id:randomUUID(),text:'手机上的旧稿'},phone)).status,409);checks++;
 const backup=await(await req('/api/cet/backup',null,desktop)).json();assert.equal(backup.state.events.length,1);assert.equal(backup.state.personalNotes[task.wordId].text,noteAction.text);assert(!JSON.stringify(backup).includes(code));assert(!JSON.stringify(backup).includes('token_hash'));checks++;
 assert.equal((await req('/api/auth/logout',{},desktop)).status,200);assert.equal((await req('/api/cet',null,desktop)).status,401);assert.equal((await req('/api/cet',null,phone)).status,200);checks++;
 const html=await(await req('/cet')).text();const assets=[...html.matchAll(/(?:src|href)="(\/words\/_next\/[^\"]+)"/g)].map(m=>m[1]);assert(assets.length>0);for(const path of new Set(assets)){assert.equal((await fetch(origin+path)).status,200);}assert(!/src="\/_next\//.test(html));checks++;
 const preReset=await get(phone);const resetPassword=randomBytes(20).toString('hex');
 const question=await req('/api/auth/recover',{type:'question',username:profile.username});assert.equal((await question.json()).question,profile.question);
 const reset=await req('/api/auth/recover',{type:'reset',username:profile.username,answer:profile.answer,password:resetPassword,confirmPassword:resetPassword});assert.equal(reset.status,200);assert.equal((await req('/api/cet',null,phone)).status,401);
 profile.password=resetPassword;const afterReset=await ownerLogin();assert.deepEqual(await get(afterReset),preReset);checks+=2;
 assert.equal((await req('/词库模板.csv')).status,200);assert.equal((await req('/demo-audio/library.ogg')).status,200);checks++;
 console.log(JSON.stringify({passed:true,checks,desktopPhoneSharedState:true,concurrentAnswerConflictProtected:true,authAndSubpathPassed:true,accountSetupAndRecoveryPassed:true,isolatedDataDir:dir},null,2));
}finally{child.kill();await new Promise(resolve=>{if(child.exitCode!==null)resolve();else child.once('exit',resolve);});}
