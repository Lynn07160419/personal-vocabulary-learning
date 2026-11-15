import source from './roots-source.json';
import supplement from './roots-supplement.json';

export type SourceRef={unit:number;page:number;preview:number;term:string;meaning:string;breakdown:string};
export type RootItem={id:string;term:string;meaning:string;kind:'root'|'word';units:number[];families:string[];sources:SourceRef[];note?:string;reference?:string;aliases:string[]};
type RootGroup=typeof source.groups[number]&{supplemental?:boolean;reference?:string;note?:string;sourceKind?:string};
export const originalRootGroups=source.groups;
export const rootGroups:RootGroup[]=[...source.groups,...supplement.groups];
export const focusRootIds=supplement.groups.map(g=>g.id);
export const sourceURL=source.source;
const corrections:Record<string,{term?:string;meaning?:string;note:string;reference?:string}>={
 autopsy:{meaning:'尸检；尸体解剖',note:'auto-（自己）+ -opsy（观察、检查），原意为“亲自查看”，后来用于尸检。课件译作“尸检”；与 necropsy 的“尸体解剖”是近义表达，不据此硬分对错。',reference:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11790747/'},
 necropsy:{meaning:'尸检；尸体解剖',note:'necr/o（死亡、尸体）+ -opsy（观察、检查）。课件译作“尸体解剖”；与 autopsy 的“尸检”是近义表达。二者共用 -opsy，前面的词根不同。',reference:'https://www.tabers.com/tabersonline/view/Tabers-Dictionary/768749/all/autopsy'},
 encephalogram:{meaning:'脑部 X 射线图像',note:'课件写作“脑电图”。词典中的 encephalogram 指脑部 X 射线图像；脑电活动记录是 electroencephalogram（EEG）。',reference:'https://www.merriam-webster.com/medical/encephalogram'},
 oncocyte:{meaning:'嗜酸性颗粒细胞',note:'课件泛译为“肿瘤细胞”；医学词典的 oncocyte 特指嗜酸性颗粒细胞，不等于所有肿瘤细胞。',reference:'https://www.merriam-webster.com/medical/oncocyte'},
 mutagene:{term:'mutagen',meaning:'诱变剂；致突变因子',note:'课件 -gene 组写作 mutagene；这里与同课件中的标准常用形式 mutagen 合并练习，原写法保留在来源中。',reference:'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/mutagen'},
 carcinogene:{term:'carcinogen',meaning:'致癌物',note:'课件写作 carcinogene；这里使用 NCI 词典收录的常用英语形式 carcinogen。',reference:'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/carcinogen'},
 endoscopy:{note:'课件把本词列在 -opsy 组，但拆分写作 end/o + -scopy。保留例词关联，不把 -opsy 和 -scopy 当作同一个词缀。'},
 hepatic:{note:'课件列在 -tic 组。不要把展示的分组机械当作逐字母拼接规则。'},
 hysteria:{note:'课件用语“歇斯底里症”是历史医学术语，此处用于识别课程词汇。'},
 psychopathic:{note:'保留课件释义“精神病的”；本词不要与表示精神病性的 psychotic 混为一谈。'},
};
const extra:[number,number,number,string,string,string[]][]=[
 [3,205,93,'encephalopathic','脑病的',['root-encephalo','root-pathic']],
 [3,205,93,'perineural','神经周围的',['root-peri','root-neuro']],
 [3,205,93,'radiculopathy','神经根病',['root-radic']],
 [3,206,94,'spinalgia','脊柱痛',['root-spino','root-algia']],
 [3,207,95,'meningitic','脑膜炎的',['root-meningo','root-tic']],
 [3,208,96,'electroencephalogram','脑电图',['root-encephalo']],
 [4,220,93,'oncologist','肿瘤科医生；肿瘤学家',['root-onco']],
 [4,220,93,'myoma','肌瘤',['root-oma']],
 [4,221,94,'oncogene','癌基因',['root-onco','root-gene']],
 [4,221,94,'antigen','抗原',['root-gene']],
 [4,222,95,'esthesia','感觉',['root-esthesio','root-ia']],
 [4,222,95,'gastrectomy','胃切除术',['root-ectomy']],
 [4,222,95,'mutilation','残损；毁伤',['root-muta']],
 [4,223,96,'immunotherapy','免疫治疗',['root-therapy']],
];
const items:RootItem[]=[];
for(const g of rootGroups){
 items.push({id:g.id,term:g.form,meaning:g.meaning,kind:'root',units:g.unit?[g.unit]:[],families:[g.id],sources:g.sourceKind==='reference'?[]:[{unit:g.unit,page:g.page,preview:g.preview,term:g.form,meaning:g.meaning,breakdown:g.originalHeading}],aliases:[],reference:g.reference,note:g.note??(g.form==='-gene'?'保留课件写法 -gene。例词中还会出现 -gen；gene 独立作为单词时表示“基因”。':undefined)});
 for(const w of g.words){
  const c=corrections[w.term],term=c?.term??w.term,id='word-'+term.toLowerCase();
  const ref={unit:g.unit,page:g.page,preview:g.preview,...w};let item=items.find(i=>i.id===id);
  if(!item){item={id,term,meaning:c?.meaning??w.meaning,kind:'word',units:[],families:[],sources:[],aliases:[]};items.push(item);}
  if(!item.units.includes(g.unit))item.units.push(g.unit);if(!item.families.includes(g.id))item.families.push(g.id);if(!item.sources.some(s=>JSON.stringify(s)===JSON.stringify(ref)))item.sources.push(ref);
  if(c){item.note=c.note;item.reference=c.reference;if(c.meaning)item.meaning=c.meaning;if(c.term&&!item.aliases.includes(w.term))item.aliases.push(w.term);}
 }
}
for(const [unit,page,preview,term,meaning,families]of extra){
 const id='word-'+term;
 if(items.some(i=>i.id===id))throw Error('Duplicate extra: '+term);
 items.push({id,term,meaning,kind:'word',units:[unit],families,sources:[{unit,page,preview,term,meaning,breakdown:'构词练习中的词；中文为对应释义翻译'}],aliases:[],note:term==='mutilation'?'这是 mutation 的练习干扰项，意为“残损、毁伤”，不是“突变”。词族关联表示课件练习关联，不是语源拆分。':term==='antigen'?'课件中与 oncogene 并列的干扰项，意为“抗原”。':undefined});
}
export const rootItems=items;
export const rootItemMap=new Map(rootItems.map(i=>[i.id,i]));
// Keep historical IDs valid, but only Unit 3/4 words enter the learning UI.
export function inStudyScope(item:RootItem){return item.kind==='root'||item.sources.some(s=>s.unit===3||s.unit===4);}
export const studyRootItems=rootItems.filter(inStudyScope);
export function matchesRootUnit(item:RootItem,unit:number){return !unit||(unit===-1?item.families.some(id=>focusRootIds.includes(id)):item.units.includes(unit));}
export function familyWords(id:string){return studyRootItems.filter(i=>i.kind==='word'&&i.families.includes(id));}
rootItemMap.get('root-hepato')!.note='hepat/o 指肝脏；第三单元的 hepatic、hepatopathic 中也能见到它。';
rootItemMap.get('root-abdomino')!.note='abdomin/o 指腹部。腹部是一个区域，其中包括胃、肝等器官；gastr/o 专指胃。此处单独记忆词根含义。';
rootItemMap.get('root-neuro')!.note='neur/o 指神经；nephr/o 和 ren/o 指肾。注意 neur- 与 nephr- 的字母差别。';
// Lesson groups also contain distractors. Only actual word parts trigger linked review.
const partsToRoots=new Map(rootGroups.map(g=>[g.form,g.id]));
const extraParts:Record<string,string[]>={spinal:['root-spino'],glia:['root-glio'],thoracic:['root-thoraco'],'-gen':['root-gene'],'-gen(e)':['root-gene']};
export function relatedRootIds(item:RootItem):string[]{
 if(item.kind!=='word'||['mutilation','endoscopy'].includes(item.term))return [];
 if(item.term==='hepatic')return ['root-hepato']; // hepat- + -ic, not the lesson's -tic distractor.
 const ids=new Set<string>();
 for(const source of item.sources){
  if(source.breakdown.includes('构词练习')){for(const id of item.families)ids.add(id);continue;}
  for(const part of source.breakdown.split('+').map(p=>p.trim())){
   const id=partsToRoots.get(part);if(id)ids.add(id);
   for(const alias of extraParts[part]??[])ids.add(alias);
  }
 }
 return [...ids];
}
for(const item of rootItems.filter(i=>i.kind==='word'))for(const id of relatedRootIds(item).filter(id=>focusRootIds.includes(id))){
 if(!item.families.includes(id))item.families.push(id);
 const root=rootItemMap.get(id)!;root.units=[...new Set([...root.units,...item.units])].sort();
}
// Do not mark a synonym or a broader overlapping definition as a wrong choice.
const overlappingMeanings=[['root-cerebro','root-encephalo'],['root-onco','root-oma'],['root-abdomino','root-laparo'],['root-pneumo','root-pulmono'],['root-cysto','root-vesico'],['root-nephro','root-reno'],['root-tic','root-logical','root-ous'],['word-autopsy','word-necropsy'],['word-cerebrogram','word-encephalogram']];
export function distractorsFor(item:RootItem){const overlaps=overlappingMeanings.filter(ids=>ids.includes(item.id)).flat();return studyRootItems.filter(i=>i.kind===item.kind&&i.id!==item.id&&i.meaning!==item.meaning&&!overlaps.includes(i.id)).filter((v,i,a)=>a.findIndex(w=>w.meaning===v.meaning)===i);}
