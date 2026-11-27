import {writeFileSync} from 'node:fs';
import {lookupRecording,audioExtension} from '../server/recordings';
const terms=['deadline','assignment','lecture','seminar','library','schedule','research','evidence','feedback','volunteer','accommodation','organize'];
const result:Record<string,unknown>={};
for(let i=0;i<terms.length;i+=3){await Promise.all(terms.slice(i,i+3).map(async term=>{
 try{const audio=await lookupRecording(term,bytes=>{const file=term+'.'+audioExtension(bytes);writeFileSync('public/demo-audio/'+file,bytes);return '/demo-audio/'+file;});if(audio)result[term]=audio;console.log(term,audio?'ready':'unavailable');}catch(e){console.log(term,(e as Error).message);}
}));}
writeFileSync('lib/demo-audio.json',JSON.stringify(result,null,2)+'\n');
