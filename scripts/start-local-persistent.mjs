import {existsSync,readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {fixedLocalDataDir} from '../server/data-path.mjs';
import {spawn} from 'node:child_process';
const root=resolve(import.meta.dirname,'..');
const dir=fixedLocalDataDir(process.env.APP_DATA_DIR);
if(!existsSync(join(dir,'app.sqlite')))throw Error('Local database missing. Restore an existing backup first; refusing to create an empty notebook.');
const check=new DatabaseSync(join(dir,'app.sqlite'),{readOnly:true});
try{if(check.prepare('PRAGMA quick_check').get().quick_check!=='ok'||!check.prepare("SELECT 1 FROM notebook WHERE user_id='owner'").get())throw Error('Existing notebook is missing or damaged; restore a verified backup first.');}finally{check.close();}
const syncFile=join(dir,'roots-sync.json');
const syncOrigin=process.env.ROOTS_SYNC_ORIGIN||(existsSync(syncFile)?JSON.parse(readFileSync(syncFile,'utf8')).origin:'');
console.log(`学习数据：${dir}\n本地网址：http://127.0.0.1:3200/`+(syncOrigin?'\n词根词缀进度：与正式站同步':''));
const child=spawn(process.execPath,['scripts/start-server.mjs'],{cwd:root,stdio:'inherit',env:{...process.env,ROOTS_SYNC_ORIGIN:syncOrigin||'',ALLOW_EPHEMERAL_TEST_DATA:'0',APP_REQUIRE_EXISTING_DB:'1',PUBLIC_SHARED_MODE:'1',APP_DATA_DIR:dir,APP_ORIGIN:'http://127.0.0.1:3200',PORT:'3200'}});
child.on('error',error=>{console.error(error);process.exitCode=1;});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal));
child.on('exit',code=>process.exit(code??1));
