import {readFileSync,existsSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {z} from 'zod';
import {authorize,json,readJSON,failure} from '@/server/http';
import {readSnapshot,dataDir,saveAction} from '@/server/store';
import {stateSchema,LearningError} from '@/lib/model';
import {audioExtension} from '@/server/recordings';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(request:Request){try{authorize(request);const snapshot=readSnapshot(),recordings:Record<string,string>={};let size=0;for(const word of snapshot.state.words){if(!word.audio?.src.startsWith('/api/audio/'))continue;const file=word.audio.src.split('/').at(-1)!;if(recordings[file])continue;const path=join(dataDir(),'audio',file);if(!existsSync(path))throw new LearningError(`「${word.term}」的录音文件缺失，请重新上传后再导出完整备份。`);const bytes=readFileSync(path);size+=bytes.length;if(size>50000000)throw new LearningError('录音超过 50 MB，请直接备份固定数据文件夹。',413);recordings[file]=bytes.toString('base64');}return json({format:'shuaci',schema:1,exportedAt:new Date().toISOString(),state:snapshot.state,recordings});}catch(e){return failure(e);}}
export async function POST(request:Request){try{authorize(request,true);const input=z.object({id:z.string().uuid(),revision:z.number().int().nonnegative(),epoch:z.string().uuid(),backup:z.object({format:z.literal('shuaci'),schema:z.literal(1),state:stateSchema,recordings:z.record(z.string())})}).parse(await readJSON(request,75000000));
 const current=readSnapshot();if(current.state.operations.includes(input.id))return json(current);if(input.revision!==current.revision||input.epoch!==current.state.epoch)throw new LearningError('期间有新的进度，请重新载入后再确认恢复。',409);
 const pending:{file:string;bytes:Buffer}[]=[];for(const [file,encoded]of Object.entries(input.backup.recordings)){if(!/^[a-f0-9-]{36}\.(mp3|ogg|wav|m4a)$/.test(file)||!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded))throw new LearningError('备份录音格式无效。');const bytes=Buffer.from(encoded,'base64');if(bytes.length>8000000||audioExtension(bytes)!==file.split('.').at(-1))throw new LearningError('备份录音类型或大小无效。');const dest=join(dataDir(),'audio',file);if(existsSync(dest)&&!readFileSync(dest).equals(bytes))throw new LearningError('录音文件 ID 冲突，当前文件没有被覆盖。');pending.push({file,bytes});}
 for(const word of input.backup.state.words)if(word.audio?.src.startsWith('/api/audio/')){const file=word.audio.src.split('/').at(-1)!;if(!pending.some(p=>p.file===file)&&!existsSync(join(dataDir(),'audio',file)))throw new LearningError('备份缺少词条录音文件。');}
 mkdirSync(join(dataDir(),'audio'),{recursive:true,mode:0o700});for(const p of pending)if(!existsSync(join(dataDir(),'audio',p.file)))writeFileSync(join(dataDir(),'audio',p.file),p.bytes,{mode:0o600});
 return json(saveAction({type:'restore',id:input.id,revision:input.revision,epoch:input.epoch,state:input.backup.state}).next);
 }catch(e){return failure(e);}}
