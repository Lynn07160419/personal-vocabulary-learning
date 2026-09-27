import {config} from '../../server/database.mjs';
import {redirect} from 'next/navigation';
export const dynamic='force-dynamic';
export default function Login(){if(config().publicShared)redirect('/');return <main style={{maxWidth:420,margin:'80px auto',padding:24}}><h1>登录拾词</h1><p>使用所有者账户登录。登录失败时请检查账户、密码，或稍后重试。</p><form action="/api/auth/login" method="post"><label>用户名<input name="username" required autoComplete="username" maxLength={100}/></label><label>密码<input name="password" type="password" required autoComplete="current-password" maxLength={256}/></label><button type="submit">登录</button></form></main>}
