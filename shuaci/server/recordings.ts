import {writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {dataDir} from './store';
import {LearningError,type Word} from '../lib/model';
const hosts=new Set(['api.dictionaryapi.dev','upload.wikimedia.org','ssl.gstatic.com']);
const retryAfter=new Map<string,number>();
async function remote(url:string|URL,options:RequestInit={}){const target=new URL(url);if((retryAfter.get(target.hostname)??0)>Date.now())throw Error('录音来源限流，请稍后再试');const response=await fetch(target,{...options,signal:AbortSignal.timeout(7000),redirect:'error'});if(response.status===429){const seconds=Number(response.headers.get('retry-after'));retryAfter.set(target.hostname,Date.now()+(Number.isFinite(seconds)&&seconds>0?seconds:120)*1000);throw Error('录音来源限流，请稍后再试');}return response;}
export function audioExtension(bytes:Uint8Array){const b=Buffer.from(bytes);if(b.subarray(0,4).toString()==='OggS')return 'ogg';if(b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WAVE')return 'wav';if(b.subarray(0,3).toString()==='ID3'||(b[0]===255&&(b[1]&224)===224))return 'mp3';if(b.subarray(4,8).toString()==='ftyp')return 'm4a';throw new LearningError('无法识别录音，请上传 MP3、WAV、OGG 或 M4A 文件。');}
export function storeRecording(bytes:Uint8Array){if(bytes.length>8000000)throw new LearningError('每个录音最多 8 MB。',413);const ext=audioExtension(bytes),folder=join(dataDir(),'audio');mkdirSync(folder,{recursive:true,mode:0o700});const file=randomUUID()+'.'+ext;writeFileSync(join(folder,file),bytes,{mode:0o600});return '/api/audio/'+file;}
export async function lookupRecording(term:string,store:(bytes:Uint8Array)=>string=storeRecording):Promise<NonNullable<Word['audio']>|null>{
 const response=await remote('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(term));if(response.status===404)return null;if(!response.ok)throw Error('录音词典暂时不可用');
 const data=await response.json();if(!Array.isArray(data))return null;
 for(const entry of data){if(String(entry.word).toLowerCase()!==term.toLowerCase())continue;for(const p of entry.phonetics??[]){
  const candidates:{url:string;source:string;sourceUrl:string;license?:string}[]=[];
  let source:URL|null=null;try{source=new URL(p.sourceUrl);}catch{}
  // The dictionary's media mirror can be unavailable. Resolve its exact,
  // attributed Commons source file instead of guessing pronunciation URLs.
  if(source?.hostname==='commons.wikimedia.org'&&source.protocol==='https:'){
   const pageId=source.searchParams.get('curid');
   if(pageId&&/^\d+$/.test(pageId))try{
    const result=await remote('https://commons.wikimedia.org/w/api.php?action=query&pageids='+pageId+'&prop=imageinfo&iiprop=url%7Cextmetadata&format=json',{headers:{'User-Agent':'Shuaci/0.1 (local vocabulary practice)'}});
    if(result.ok){const json=await result.json(),info=json.query?.pages?.[pageId]?.imageinfo?.[0];if(info?.url){const artist=String(info.extmetadata?.Artist?.value??'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').slice(0,200);candidates.push({url:info.url,source:'Wikimedia Commons'+(artist?' · '+artist:''),sourceUrl:source.href,license:info.extmetadata?.LicenseShortName?.value||p.license?.name});}}
   }catch{}
  }
  if(p.audio)candidates.push({url:p.audio.startsWith('//')?'https:'+p.audio:p.audio,source:'Free Dictionary API / Wiktionary',sourceUrl:source?.protocol==='https:'?source.href:'https://dictionaryapi.dev/',license:p.license?.name});
  for(const candidate of candidates){let url:URL;try{url=new URL(candidate.url);}catch{continue;}if(url.protocol!=='https:'||!hosts.has(url.hostname)||url.username||url.password||url.port)continue;
   try{const audio=await remote(url);if(!audio.ok)continue;if(Number(audio.headers.get('content-length'))>2000000)continue;
    const reader=audio.body?.getReader();if(!reader)continue;const chunks:Uint8Array[]=[];let length=0;while(true){const {value,done}=await reader.read();if(done)break;length+=value.length;if(length>2000000){await reader.cancel();throw Error('Audio too large');}chunks.push(value);}const bytes=Buffer.concat(chunks);
    return {src:store(bytes),source:candidate.source,sourceUrl:candidate.sourceUrl,license:candidate.license};
   }catch{continue;}
  }
 }}if([...retryAfter.values()].some(time=>time>Date.now()))throw Error('录音来源暂时限流，请稍后重试或上传录音');return null;
}
