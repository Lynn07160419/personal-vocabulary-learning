import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const slides=JSON.parse(readFileSync(resolve(root,'sources/root-affixes/slides.json'),'utf8'));
const definitions={
 'neur/o':['神经；神经系统','词根'], 'cerebr/o':['脑，尤指大脑','词根'], 'encephal/o':['脑','词根'], 'crani/o':['颅骨','词根'],
 'gli/o':['胶；神经胶质','词根'], 'spin/o':['脊柱；背部','词根'], 'mening/o':['膜，尤指脑膜、脊膜','词根'], 'radic':['根，尤指神经根','词根'],
 'hypo-':['低于正常；在……之下','前缀'], 'latero-':['侧；侧面','前缀'], 'peri-':['周围；附近','前缀'], '-algia':['疼痛','后缀'],
 '-pathic':['与疾病或病变有关的','后缀'], '-tic':['与……有关的；类似……的','后缀'], '-graphy':['记录；成像的过程或方法','后缀'], '-tomy':['切开；切开术','后缀'], '-logical':['与某学科或研究有关的','后缀'],
 'onc/o':['肿瘤','词根'], 'radi/o':['射线','词根'], 'mast/o':['乳房','词根'], 'chem/o':['化学；化学物质','词根'], 'mut/a':['变化；突变','词根'], 'esthesi/o':['感觉','词根'],
 '-oma':['瘤；肿块','后缀'], '-ectomy':['手术切除','后缀'], '-ia':['状态，常指疾病或异常状态','后缀'], '-therapy':['治疗','后缀'], '-ous':['具有……性质的','后缀'], '-gene':['产生的事物；与产生、起源有关','后缀'], '-opsy':['检查；观察','后缀']
};
const groups=slides.flatMap(s=>s.tables.filter(t=>JSON.stringify(t[0])===JSON.stringify(['Medical Term','Breakdown','Meaning'])).map(t=>{
 const form=s.text.match(/([a-z/]+-?|-[a-z]+)\s+\(/)[1];
 if(!definitions[form])throw Error('Unknown root: '+form);
 return {id:'root-'+form.replaceAll('/','').replaceAll('-',''),form,meaning:definitions[form][0],kind:definitions[form][1],unit:s.unit,page:s.page,preview:s.preview,originalHeading:s.text.split('\n')[0],words:t.slice(1).map(([term,breakdown,meaning])=>({term,breakdown,meaning}))};
}));
if(groups.length!==30||new Set(groups.map(g=>g.id)).size!==30)throw Error('Expected 30 source families');
const output={source:'https://my.feishu.cn/wiki/KDTgwSHtkiyvnZkDnxecpTsLnuc',extractedAt:'2026-11-15',groups};
writeFileSync(resolve(root,'lib/roots-source.json'),JSON.stringify(output,null,2)+'\n');
console.log({groups:groups.length,sourceExampleRows:groups.reduce((n,g)=>n+g.words.length,0)});
