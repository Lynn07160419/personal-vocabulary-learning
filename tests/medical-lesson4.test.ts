import test from 'node:test';
import assert from 'node:assert/strict';
import {medicalLesson4} from '../lib/medical-lesson4';
import {seedWords,normalize} from '../lib/vocabulary';
import {initialState,stateSchema,spellingCorrect} from '../lib/learning';

test('lesson four has 49 source forms and adds 47 entries without duplicate identities',()=>{
 assert.equal(medicalLesson4.length,49);
 assert.equal(new Set(medicalLesson4.map(w=>normalize(w.term))).size,49);
 assert.equal(seedWords.length,488);
 for(const row of medicalLesson4){
  const found=seedWords.filter(w=>normalize(w.term)===normalize(row.term));
  assert.equal(found.length,1,row.term);assert.ok(found[0].decks.includes('medical'));
  assert.ok(row.meaning&&row.pos&&row.collocation&&row.examples.length===2);
 }
 assert.equal(seedWords.filter(w=>w.source.startsWith('医学英语第四课')).length,47);
 for(const term of ['expertise','chronic'])assert.ok(!seedWords.find(w=>w.term===term)!.source.startsWith('医学英语第四课'));
 assert.deepEqual(stateSchema.parse(initialState()).words,seedWords);
});
test('original inflections stay distinct from spelling variants',()=>{
 for(const [term,lemma] of [['surgeries','surgery'],['unravels','unravel'],['evolves','evolve'],['plaguing','plague'],['triggers','trigger']]){
  const word=medicalLesson4.find(w=>w.term===term)!;assert.ok(word);assert.equal(spellingCorrect(word,lemma),false);
 }
 for(const [us,uk] of [['slipped disk','slipped disc'],['energize','energise'],['optimize','optimise'],['utilize','utilise']])assert.equal(spellingCorrect(medicalLesson4.find(w=>w.term===us)!,uk),true);
});
