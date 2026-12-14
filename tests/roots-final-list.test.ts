import test from 'node:test';
import assert from 'node:assert/strict';
import finalList from '../lib/roots-final-list.json';
import {rootItemMap,rootGroups,studyRootItems,familyWords,matchesRootUnit,wordInUnit,EXAM_UNIT} from '../lib/roots-catalog';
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

test('exam scope shows each word in at least one family, with the exam answer',()=>{
 const groups=rootGroups.filter(g=>matchesRootUnit(rootItemMap.get(g.id)!,EXAM_UNIT));
 const shown=new Map(groups.flatMap(g=>familyWords(g.id,EXAM_UNIT)).map(w=>[w.id,w]));
 assert.equal(shown.size,342);for(const w of shown.values())assert.equal(w.meaning,w.exam!.meaning);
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
