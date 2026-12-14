import test from 'node:test';
import assert from 'node:assert/strict';
import finalList from '../lib/roots-final-list.json';
import {rootItemMap,rootGroups,studyRootItems,familyWords,matchesRootUnit,wordInUnit,EXAM_UNIT,courseRootIds,wordBreakdowns} from '../lib/roots-catalog';
import source12 from '../lib/roots-source-12.json';
import {filteredRoots,applyRootsAction,emptyRoots,shuffleProgress,rootsStateSchema} from '../lib/roots-learning';
import {randomUUID} from 'node:crypto';

const idOf=(term:string)=>term==='carcinogen'?'word-carcinogen':'word-'+term.toLowerCase();

test('every row of the final-exam list is practised with the list’s own Chinese',()=>{
 assert.equal(finalList.rows.length,384);
 for(const row of finalList.rows){
  const item=rootItemMap.get(idOf(row.term));assert(item,row.term);
  assert.equal(item.meaning,row.meaning);assert(item.exam?.numbers.includes(row.no));assert(item.units.includes(row.unit));
  assert(studyRootItems.includes(item));assert.equal(wordInUnit(item,EXAM_UNIT).term,row.term);
 }
 const exam=filteredRoots({unit:EXAM_UNIT,kind:'word',skill:'reading'});
 assert.equal(exam.length,342);assert.equal(new Set(exam.map(i=>i.exam!.term)).size,342);
});

test('exam scope shows each word in a course family, except the three with no slide root',()=>{
 const groups=rootGroups.filter(g=>matchesRootUnit(rootItemMap.get(g.id)!,EXAM_UNIT));
 const shown=new Map(groups.flatMap(g=>familyWords(g.id,EXAM_UNIT)).map(w=>[w.id,w]));
 const missing=studyRootItems.filter(i=>i.exam&&!shown.has(i.id)).map(i=>i.term).sort();
 assert.deepEqual(missing,['allergic','metabolic','prognostic']);
 assert.equal(shown.size,339);for(const w of shown.values())assert.equal(w.meaning,w.exam!.meaning);
 // Courseware wording that differs stays visible next to the exam answer.
 const vasectomy=familyWords('root-vaso',EXAM_UNIT).find(w=>w.id==='word-vasectomy')!;
 assert.equal(vasectomy.meaning,'输精管切断术');assert.equal(vasectomy.courseMeaning,'输精管切除术');
 assert.deepEqual(familyWords('root-fibro',1).map(w=>w.term),['fibroma','fibrosis','fibromyalgia','fibrosarcoma']);
});

test('exam shuffle covers all 342 words and keeps existing progress',()=>{
 let state=emptyRoots();state=applyRootsAction(state,{type:'review',id:randomUUID(),revision:0,itemId:'word-hydrocephalus',skill:'reading',grade:3,assisted:false,heard:false,cardVersion:0});
 const before=JSON.stringify(state.cards);
 const filter={unit:99 as const,kind:'word' as const,skill:'reading' as const};
 state=applyRootsAction(state,{type:'shuffle-start',id:randomUUID(),revision:1,filter});
 assert.equal(shuffleProgress(state,filter).total,342);assert.equal(JSON.stringify(state.cards),before);
 assert.deepEqual(rootsStateSchema.parse(JSON.parse(JSON.stringify(state))),state);
});

test('roots and affixes follow each unit’s slides, Units 1–6',()=>{
 assert.equal(source12.groups.length,30);
 const exam=filteredRoots({unit:EXAM_UNIT,kind:'root',skill:'reading'});
 assert.equal(exam.length,courseRootIds.size);assert.equal(courseRootIds.size,93);
 for(const u of [1,2,3,4,5,6])assert(rootGroups.some(g=>g.unit===u&&courseRootIds.has(g.id)),'unit '+u);
 // Reference-only supplements (thorac/o …) are not course roots; cardi/o and pulmon/o now come from Unit 1.
 assert(!courseRootIds.has('root-thoraco'));
 assert.equal(rootItemMap.get('root-cardio')!.meaning,'心脏');assert.equal(rootItemMap.get('root-pulmono')!.term,'pulm/o, pulmon/o');
 assert.equal(rootItemMap.get('root-ician')!.term,'-an');assert.equal(rootItemMap.get('root-viro')!.term,'vir');
 assert.equal(rootItemMap.get('root-electro')!.kind,'root');assert.equal(rootGroups.find(g=>g.id==='root-electro')!.kind,'前缀');
 // The exam spelling is asked; the slide spelling and Chinese stay visible.
 const prostadynia=rootItemMap.get('word-prostadynia')!;
 assert.equal(wordInUnit(prostadynia,EXAM_UNIT).term,'prostadynia');assert.equal(prostadynia.courseMeaning,'前列腺疼痛');
 assert.deepEqual(wordBreakdowns(rootItemMap.get('word-cardiopulmonary')!,1).map(p=>p.map(x=>x.rootId)),[['root-cardio','root-pulmono','root-ary']]);
 assert.deepEqual(wordBreakdowns(rootItemMap.get('word-septicemia')!,2).map(p=>p.map(x=>x.rootId??x.text)),[['root-septo','-emia']]);
});
