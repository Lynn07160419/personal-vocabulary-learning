import source from './roots-source.json';
import source56 from './roots-source-56.json';
import source12 from './roots-source-12.json';
import supplement from './roots-supplement.json';
import exercise from './roots-exercise-source.json';
import exercise56 from './roots-exercise-56.json';
import partGlossary from './roots-part-glossary.json';
import finalList from './roots-final-list.json';

export type SourceRef={unit:number;page:number;preview:number|null;term:string;meaning:string;breakdown:string;quote?:string};
export type MeaningTranslation={text:string;basis:string;reference:string|null};
export type RootItem={id:string;term:string;meaning:string;kind:'root'|'word';units:number[];families:string[];sources:SourceRef[];note?:string;reference?:string;aliases:string[];meaningStatus?:'pending'|'translated';translation?:MeaningTranslation;exam?:ExamEntry;courseMeaning?:string};
// One word of the final-exam list, with every unit and row number it appears under.
export type ExamEntry={term:string;meaning:string;units:number[];numbers:number[]};
type RootGroup=typeof source.groups[number]&{supplemental?:boolean;reference?:string;note?:string;sourceKind?:string};
export const originalRootGroups=source.groups;
// A course group that shares its id with an earlier supplement (cardi/o, pulmon/o)
// replaces that supplement's text in place; the supplement's study note stays.
function mergeGroups(list:RootGroup[]):RootGroup[]{
 const out:RootGroup[]=[];
 for(const g of list){
  const i=out.findIndex(o=>o.id===g.id);
  if(i<0){out.push(g);continue;}
  const old=out[i];if(g.supplemental)throw Error('Supplement after course group: '+g.id);
  out[i]={...g,note:old.note,reference:old.reference,words:[...g.words,...old.words.filter(w=>!g.words.some(x=>x.term===w.term))]};
 }
 return out;
}
export const rootGroups:RootGroup[]=mergeGroups([...source.groups,...supplement.groups,...source56.groups,...source12.groups] as RootGroup[]);
/** Roots and affixes taught in a unit's own slides (Units 1–6), without the reference-only supplements. */
export const courseRootIds=new Set(rootGroups.filter(g=>!g.supplemental).map(g=>g.id));
export const examSource=finalList.source;
/** Scope id for the final-exam word list (all of Units 1–6). */
export const EXAM_UNIT=99;
export const focusRootIds=supplement.groups.map(g=>g.id);
export const sourceURL=source.source;
// Historic IDs are stable storage keys, never a reason to rewrite course text.
const historicalWordIds:Record<string,string>={mutagene:'word-mutagen',carcinogene:'word-carcinogen',prostatodynia:'word-prostadynia'};
const notes:Record<string,{note:string;reference?:string}>={
 autopsy:{note:'课件拆分为 auto- + -opsy，释义为“尸检”。auto- 表示自己，-opsy 表示观察、检查；本词原意是“亲自查看”，后来用于尸检。',reference:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11790747/'},
 necropsy:{note:'课件拆分为 necr/o + -opsy，释义为“尸体解剖”。necr/o 表示死亡、尸体，-opsy 表示观察、检查；与 autopsy 共用 -opsy，前面的词根不同。',reference:'https://www.tabers.com/tabersonline/view/Tabers-Dictionary/768749/all/autopsy'},
 mutagene:{note:'课件 mut/a 组写作 mutagen，释义为“诱变剂”；-gene 组写作 mutagene，释义为“致突变因子”。各组分别按原文展示。'},
 endoscopy:{note:'课件分组为 -opsy；构词拆分写作 end/o + -scopy。'},
};
const items:RootItem[]=[];
for(const g of rootGroups){
 items.push({id:g.id,term:g.form,meaning:g.meaning,kind:'root',units:g.unit?[g.unit]:[],families:[g.id],sources:g.sourceKind==='reference'?[]:[{unit:g.unit,page:g.page,preview:g.preview,term:g.form,meaning:g.meaning,breakdown:g.originalHeading}],aliases:[],reference:g.reference,note:g.note??(g.form==='-gene'?'保留课件写法 -gene。例词中还会出现 -gen；gene 独立作为单词时表示“基因”。':undefined)});
 for(const w of g.words){
  const c=notes[w.term],term=w.term,id=historicalWordIds[term]??'word-'+term.toLowerCase();
  const ref={unit:g.unit,page:g.page,preview:g.preview,...w};let item=items.find(i=>i.id===id);
  if(!item){item={id,term,meaning:w.meaning,kind:'word',units:[],families:[],sources:[],aliases:[]};items.push(item);}
  if(!item.units.includes(g.unit))item.units.push(g.unit);if(!item.families.includes(g.id))item.families.push(g.id);if(!item.sources.some(s=>JSON.stringify(s)===JSON.stringify(ref)))item.sources.push(ref);
  if(item.term!==w.term&&!item.aliases.includes(w.term))item.aliases.push(w.term);
  if(c){item.note=c.note;item.reference=c.reference;}
 }
}
for(const {term,meaning,translation,families,sources}of [...exercise.items,...exercise56.items]){
 const id='word-'+term;
 // A Unit 1–2 slide table can list a word that a later exercise also uses: keep the table's Chinese, add the exercise as a source.
 const known=items.find(i=>i.id===id);
 if(known){if(!known.sources.some(s=>s.unit<=2))throw Error('Duplicate extra: '+term);for(const s of sources){known.sources.push(s);if(!known.units.includes(s.unit))known.units.push(s.unit);}for(const f of families)if(!known.families.includes(f))known.families.push(f);continue;}
 // Keep the original Chinese field empty when the slides do not provide it.
 // Supplementary translations are separate provenance, not rewritten sources.
 const translated=meaning===null?translation:undefined;
 items.push({id,term,meaning:meaning??translated?.text??'课件未列中文释义',meaningStatus:meaning===null?(translated?'translated':'pending'):undefined,translation:translated,kind:'word',units:[...new Set(sources.map(s=>s.unit))],families,sources,aliases:[],note:meaning===null&&!translated?'对应练习页未列中文释义，暂不出题；已有学习记录保留。':undefined});
}
// The exam list is authoritative for the exam: its Chinese becomes the answer,
// and any differing courseware wording is kept alongside as courseMeaning.
const examEntries=new Map<string,ExamEntry>();
for(const r of finalList.rows){const e=examEntries.get(r.term)??{term:r.term,meaning:r.meaning,units:[],numbers:[]};if(!e.units.includes(r.unit))e.units.push(r.unit);e.numbers.push(r.no);examEntries.set(r.term,e);}
for(const e of examEntries.values()){
 const id=historicalWordIds[e.term]??'word-'+e.term.toLowerCase();let item=items.find(i=>i.id===id);
 if(!item){item={id,term:e.term,meaning:e.meaning,kind:'word',units:[],families:[],sources:[],aliases:[]};items.push(item);}
 if(item.meaning!==e.meaning&&item.meaningStatus!=='pending'&&!item.translation)item.courseMeaning=item.meaning;
 if(item.meaningStatus){item.meaningStatus=undefined;item.note=undefined;}
 item.meaning=e.meaning;item.exam=e;
 const fams=(finalList.extraFamilies as Record<string,string[]>)[e.term]??[];
 for(const f of fams)if(!item.families.includes(f))item.families.push(f);
 for(const u of e.units)if(!item.units.includes(u))item.units.push(u);
}
// Exam words with no slide breakdown: also link the word roots (4+ letters) they visibly contain.
const examStems=rootGroups.filter(g=>g.kind==='词根').map(g=>({id:g.id,stem:g.form.split('/')[0].replace(/[^a-z]/gi,'').toLowerCase()})).filter(g=>g.stem.length>=4);
for(const i of items)if(i.exam&&!i.sources.length)for(const g of examStems)if(i.term.toLowerCase().includes(g.stem)&&!i.families.includes(g.id))i.families.push(g.id);
export const rootItems=items;
export const rootItemMap=new Map(rootItems.map(i=>[i.id,i]));
// Keep historical IDs valid. Words enter practice from the exam list or from Units 3–6 slides;
// Unit 1–2 slide words that are not on the exam list stay as examples only.
export function inStudyScope(item:RootItem){return item.kind==='root'||!!item.exam||(item.meaningStatus!=='pending'&&item.sources.some(s=>s.unit>=3&&s.unit<=6));}
export const studyRootItems=rootItems.filter(inStudyScope);
export const pendingMeaningItems=rootItems.filter(i=>i.meaningStatus==='pending');
export const translatedMeaningItems=studyRootItems.filter(i=>i.meaningStatus==='translated');
export function matchesRootUnit(item:RootItem,unit:number){if(unit===EXAM_UNIT)return item.kind==='word'?!!item.exam:courseRootIds.has(item.id);return !unit||(unit===-1?item.families.some(id=>focusRootIds.includes(id)):unit===56?item.units.some(u=>u===5||u===6):item.units.includes(unit));}
// When a shared historical word is spelled or translated differently in a
// later unit, display that unit's own slide text without changing its record ID.
// Exam words always answer with the exam list's Chinese; a different slide wording stays visible.
function examView(base:RootItem,shown:RootItem):RootItem{
 if(!base.exam||shown===base)return shown;
 const course=shown.meaning!==base.exam.meaning?shown.meaning:base.courseMeaning;
 return {...shown,meaning:base.exam.meaning,courseMeaning:course};
}
export function wordInUnit(item:RootItem,unit:number):RootItem{
 if(item.kind!=='word')return item;
 if(unit===EXAM_UNIT)return item.exam&&item.exam.term!==item.term?{...item,term:item.exam.term}:item;
 if(![5,6,56].includes(unit))return item;
 const ref=item.sources.find(s=>(unit===56?s.unit===5||s.unit===6:s.unit===unit)&&s.meaning);
 return ref?examView(item,{...item,term:ref.term,meaning:ref.meaning}):item;
}
export function wordInFamily(item:RootItem,family?:string):RootItem{
 const group=family?rootGroups.find(g=>g.id===family):undefined;
 const row=group?.words.find(w=>(historicalWordIds[w.term]??'word-'+w.term.toLowerCase())===item.id);
 return row?examView(item,{...item,term:row.term,meaning:row.meaning}):item;
}
export function familyWords(id:string,unit=0){return studyRootItems.filter(i=>i.kind==='word'&&i.families.includes(id)&&matchesRootUnit(i,unit)).map(i=>{const word=wordInFamily(wordInUnit(i,unit),id);return unit===5||unit===6||unit===EXAM_UNIT?wordInUnit(word,unit):word;});}
rootItemMap.get('root-hepato')!.note='hepat/o 指肝脏；第三单元的 hepatic、hepatopathic 中也能见到它。';
rootItemMap.get('root-abdomino')!.note='abdomin/o 指腹部。腹部是一个区域，其中包括胃、肝等器官；gastr/o 专指胃。此处单独记忆词根含义。';
rootItemMap.get('root-neuro')!.note='neur/o 指神经；nephr/o 和 ren/o 指肾。注意 neur- 与 nephr- 的字母差别。';
// Lesson groups also contain distractors. Only actual word parts trigger linked review.
const partsToRoots=new Map(rootGroups.map(g=>[g.form,g.id]));
for(const [part,id] of Object.entries({'pulm/o':'root-pulmono','pulmon/o':'root-pulmono','electr/o':'root-electro','bio':'root-bio','lip/o':'root-lipo','sept/ic':'root-septo','phag/e':'root-phago','-ar/-ary':'root-ary',therapy:'root-therapy','-blast':'root-blast','-blasto':'root-blast','-blastic':'root-blast','blast/o':'root-blast','-cyte':'root-cyte','-cytic':'root-cyte','epi-':'root-epi','mon/o-':'root-mono','heter/o-':'root-hetero','leuk/o-':'root-leuko','erythr/o-':'root-erythro','all/o-':'root-allo'}))partsToRoots.set(part,id);
const extraParts:Record<string,string[]>={spinal:['root-spino'],glia:['root-glio'],thoracic:['root-thoraco'],'-gen':['root-gene'],'-gen(e)':['root-gene']};
export function relatedRootIds(item:RootItem):string[]{
 if(item.kind!=='word'||['mutilation','endoscopy'].includes(item.term))return [];
 if(item.term==='hepatic')return ['root-hepato']; // hepat- + -ic, not the lesson's -tic distractor.
 const ids=new Set<string>();
 if(!item.sources.length)return [...item.families];
 for(const source of item.sources){
  if(source.breakdown.includes('构词练习')){for(const id of item.families)ids.add(id);continue;}
  for(const part of source.breakdown.split('+').map(p=>p.trim())){
   const id=partsToRoots.get(part.replace(/\s*[（(].*$/,''));if(id)ids.add(id);
   if(source.unit===6&&part.trim()==='gen')ids.add('root-geno');
   for(const alias of extraParts[part]??[])ids.add(alias);
  }
 }
 return [...ids];
}
// Word-detail view: each part of the slide's own breakdown, linked to a
// course root when one exists. Glosses in brackets are the slide's text.
export type WordPart={text:string;gloss?:string;rootId?:string;supplement?:string};
const supplementMeanings:Record<string,string>=partGlossary.parts;
export function wordBreakdowns(item:RootItem,unit=0):WordPart[][]{
 if(item.kind!=='word'||['mutilation','endoscopy'].includes(item.term))return [];
 const inUnit=item.sources.filter(s=>unit===56?s.unit===5||s.unit===6:unit>0?s.unit===unit:true);
 const seen=new Map<string,WordPart[]>(),out:WordPart[][]=[];
 for(const s of inUnit.length?inUnit:item.sources){
  if(s.breakdown.includes('构词练习')||!s.breakdown.includes('+'))continue;
  const parts:WordPart[]=s.breakdown.split('+').map(raw=>{
   const part=raw.trim(),m=part.match(/^(.*?)\s*[（(]\s*(.*?)\s*[）)]\s*$/),text=(m?m[1]:part).trim(),gloss=m?.[2];
   let rootId=partsToRoots.get(text)??extraParts[text]?.[0];
   if(s.unit===6&&text==='gen')rootId='root-geno';
   return rootId?{text,gloss,rootId}:{text,gloss,supplement:supplementMeanings[text]};
  });
  // The same word can sit in two slide groups with or without a bracketed gloss.
  const key=parts.map(p=>p.text).join('+'),prev=seen.get(key);
  if(prev){prev.forEach((p,n)=>{p.gloss??=parts[n].gloss;});continue;}
  seen.set(key,parts);out.push(parts);
 }
 return out;
}
for(const item of rootItems.filter(i=>i.kind==='word'))for(const id of relatedRootIds(item).filter(id=>focusRootIds.includes(id))){
 if(!item.families.includes(id))item.families.push(id);
 const root=rootItemMap.get(id)!;root.units=[...new Set([...root.units,...item.units])].sort();
}
// Do not mark a synonym or a broader overlapping definition as a wrong choice.
const overlappingMeanings=[['root-cerebro','root-encephalo'],['root-onco','root-oma'],['root-abdomino','root-laparo'],['root-pneumo','root-pulmono'],['root-cysto','root-vesico'],['root-nephro','root-reno'],['root-tic','root-logical','root-ous','root-ar','root-al','root-ary'],['root-patho','root-pathy','root-pathic'],['root-logist','root-ician'],['root-genic','root-gene','root-genesis','root-geno'],['root-vaso','root-vasculo','root-angio'],['root-con','root-syn'],['root-pluri','root-poly'],['root-hetero','root-allo'],['word-autopsy','word-necropsy'],['word-cerebrogram','word-encephalogram']];
export function distractorsFor(item:RootItem,unit=0){const overlaps=overlappingMeanings.filter(ids=>ids.includes(item.id)).flat();return studyRootItems.filter(i=>i.kind===item.kind&&i.id!==item.id&&!overlaps.includes(i.id)&&matchesRootUnit(i,unit)).map(i=>wordInUnit(i,unit)).filter(i=>i.meaning!==item.meaning).filter((v,i,a)=>a.findIndex(w=>w.meaning===v.meaning)===i);}
