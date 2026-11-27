'use client';
import {useEffect,useState} from 'react';
import {Leaf} from 'lucide-react';
import {appPath} from '@/lib/paths';
type Mode='login'|'setup'|'recover'|'manage';
export default function Login(){
 const [mode,setMode]=useState<Mode>('login'),[loading,setLoading]=useState(true),[configured,setConfigured]=useState(false),[username,setUsername]=useState(''),[password,setPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState(''),[question,setQuestion]=useState(''),[answer,setAnswer]=useState(''),[currentPassword,setCurrentPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 function destination(){const next=new URLSearchParams(location.search).get('next');if(next&&!next.includes('\\')){const url=new URL(next,location.origin);if(url.origin===location.origin&&url.pathname.startsWith(appPath('/'))&&!url.pathname.startsWith(appPath('/login')))return url.pathname+url.search;}return appPath('/cet');}
 async function request(path:string,body?:unknown){const r=await fetch(appPath(path),{cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});const data=await r.json();if(!r.ok)throw Error(data.error||'暂时无法连接，请重试。');return data;}
 useEffect(()=>{let disposed=false;async function load(){try{const status=await request('/api/auth/status');if(disposed)return;setConfigured(status.accountConfigured);if(status.setupAllowed)setMode('setup');else if(status.authenticated){if(new URLSearchParams(location.search).get('manage')==='1'){const info=await request('/api/auth/account');if(disposed)return;setUsername(info.username);setQuestion(info.question);setMode('manage');}else{location.replace(destination());return;}}}catch(e){if(!disposed)setError((e as Error).message);}finally{if(!disposed)setLoading(false);}}void load();return()=>{disposed=true;};},[]);
 function clearSecrets(){setPassword('');setConfirmPassword('');setAnswer('');setCurrentPassword('');}
 function switchMode(next:Mode){setMode(next);setQuestion('');setError('');setNotice('');clearSecrets();}
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;setBusy(true);setError('');setNotice('');try{
  if(mode==='login'){await request('/api/auth/login',{username,password});clearSecrets();location.replace(destination());return;}
  if(mode==='recover'&&!question){const result=await request('/api/auth/recover',{type:'question',username});setQuestion(result.question);return;}
  if(password!==confirmPassword)throw Error('两次输入的密码不一致。');
  if(mode==='recover'){await request('/api/auth/recover',{type:'reset',username,answer,password,confirmPassword});clearSecrets();setQuestion('');setMode('login');setNotice('密码已重设，请重新登录。其他设备也需要使用新密码登录。');return;}
  await request('/api/auth/account',{type:mode==='setup'?'setup':'update',username,password,confirmPassword,question,answer,...(mode==='manage'?{currentPassword}:{})});clearSecrets();location.replace(destination());
 }catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 const profile=mode==='setup'||mode==='manage',newPassword=profile||(mode==='recover'&&!!question);
 return <main className="owner-login"><Leaf size={30}/><p className="cet-eyebrow">刷词 · 个人学习空间</p>
 <h1>{loading?'正在打开…':mode==='setup'?'设一个自己的账号。':mode==='manage'?'账号与密保。':mode==='recover'?'找回你的密码。':'接着上次，继续记。'}</h1>
 {!loading&&<><p>{mode==='setup'?'填一次就好。电脑和手机用这个账号，接着已有进度学习。':mode==='manage'?'修改后，其他设备需要重新登录，学习进度照常保留。':mode==='recover'?'通过密保答案设置新密码，原有学习记录会保留。':'用用户名和密码登录，电脑与手机共享学习进度。'}</p>
 {notice&&<p role="status" className="owner-notice">{notice}</p>}
 {mode==='login'&&!configured&&<p className="owner-notice">首次设置请在已经登录的电脑上完成。设置后，这里就能用新账号登录。</p>}
 <form onSubmit={submit}>
 <div className="owner-field"><label htmlFor="owner-name">用户名</label><input id="owner-name" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={32} minLength={profile?2:undefined} value={username} onChange={e=>{setUsername(e.target.value);if(mode==='recover')setQuestion('');}} placeholder={profile?'起一个你记得住的名称':undefined}/></div>
 {mode==='manage'&&<div className="owner-field"><label htmlFor="current-password">当前密码</label><input id="current-password" name="current-password" type="password" autoComplete="current-password" required value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)}/></div>}
 {mode==='recover'&&question&&<><p className="owner-question">{question}</p><div className="owner-field"><label htmlFor="recovery-answer">密保答案</label><input id="recovery-answer" name="recovery-answer" type="text" inputMode="text" autoCorrect="off" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={128} required value={answer} onChange={e=>setAnswer(e.target.value)}/><small>可直接输入中文；输入时显示答案。不区分英文大小写，忽略首尾空格。</small></div></>}
 {(mode==='login'||newPassword)&&<div className="owner-field"><label htmlFor="owner-password">{mode==='login'?'密码':mode==='setup'?'自设密码':'新密码'}</label><input id="owner-password" name="password" type="password" autoComplete={mode==='login'?'current-password':'new-password'} required minLength={newPassword?12:undefined} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} aria-describedby={newPassword?'password-help':undefined}/>{newPassword&&<small id="password-help">至少 12 个字符，可以用一句好记的话。</small>}</div>}
 {newPassword&&<div className="owner-field"><label htmlFor="confirm-password">再输入一次密码</label><input id="confirm-password" name="confirm-password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></div>}
 {profile&&<><div className="owner-field"><label htmlFor="security-question">密保问题</label><input id="security-question" name="security-question" required minLength={6} maxLength={120} autoComplete="off" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="写一个只有自己知道答案的问题"/><small>忘记密码时使用。问题里不要写出答案。</small></div><div className="owner-field"><label htmlFor="security-answer">密保答案</label><input id="security-answer" name="security-answer" type="text" inputMode="text" autoCorrect="off" autoComplete="off" autoCapitalize="none" spellCheck={false} required minLength={2} maxLength={128} value={answer} onChange={e=>setAnswer(e.target.value)}/><small>可直接输入中文，输入时显示答案。中文至少 2 字；英文至少 6 个字符、不区分大小写。</small></div></>}
 {error&&<p role="alert" className="error">{error}</p>}
 <button className="primary" disabled={busy}>{busy?'正在处理…':mode==='setup'?'保存并继续学习':mode==='manage'?'保存账号设置':mode==='recover'?(question?'重设密码':'查看密保问题'):'登录'}</button>
 </form>
 <div className="owner-actions">{mode==='login'?<button className="text-button" disabled={busy||!configured} onClick={()=>switchMode('recover')}>忘记密码？</button>:mode==='recover'?<button className="text-button" disabled={busy} onClick={()=>switchMode('login')}>返回登录</button>:<a className="text-button" href={destination()}>先继续学习</a>}</div>
 <small>{profile?'密码和密保答案只用于账号验证，不会明文保存。':'每台设备可保持登录 30 天。'}</small></>}
 {loading&&error&&<p role="alert" className="error">{error}</p>}
 </main>;
}
