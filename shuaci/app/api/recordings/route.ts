import {z} from 'zod';
import {authorize,json,readJSON,readBytes,failure} from '@/server/http';
import {readSnapshot,saveAudio} from '@/server/store';
import {lookupRecording,storeRecording} from '@/server/recordings';
import {LearningError} from '@/lib/model';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function POST(request:Request){try{
 authorize(request,true);const current=readSnapshot();
 if(request.headers.get('content-type')?.startsWith('application/json')){
  const input=z.object({wordIds:z.array(z.string().uuid()).min(1).max(4),epoch:z.string().uuid()}).parse(await readJSON(request));if(input.epoch!==current.state.epoch)throw new LearningError('记录已更新，请刷新后重试。',409);
  const results=await Promise.all(input.wordIds.map(async id=>{const w=current.state.words.find(w=>w.id===id);if(!w)return {id,status:'missing'};if(w.audio)return {id,status:'ready'};try{const audio=await lookupRecording(w.term);if(!audio)return {id,status:'missing'};saveAudio(w.id,w.term,input.epoch,audio);return {id,status:'ready'};}catch{return {id,status:'unavailable'};}}));return json({snapshot:readSnapshot(),results});
 }
 const id=new URL(request.url).searchParams.get('wordId'),word=current.state.words.find(w=>w.id===id);if(!word)throw new LearningError('没有找到词条。');if(request.headers.get('x-word-version')!==String(word.version)||request.headers.get('x-epoch')!==current.state.epoch)throw new LearningError('词条已更新，请重新打开编辑。',409);
 const bytes=await readBytes(request,8000000),audio={src:storeRecording(bytes),source:'用户上传的录音'};return json({snapshot:saveAudio(word.id,word.term,current.state.epoch,audio)});
 }catch(e){return failure(e);}}
