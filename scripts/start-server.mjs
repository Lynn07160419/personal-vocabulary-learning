import {spawn} from 'node:child_process';
import {config,database,automaticBackup} from '../server/database.mjs';
config();database();const port=process.env.PORT||'3100';if(!/^\d+$/.test(port)||+port<1024||+port>65535)throw Error('Invalid PORT');
console.log('启动备份：'+await automaticBackup());
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',port],{stdio:'inherit',env:{...process.env,NODE_ENV:'production'}});for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>child.kill(s));child.on('exit',code=>process.exit(code??1));
