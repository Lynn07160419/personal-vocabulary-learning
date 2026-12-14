import test from 'node:test';
import assert from 'node:assert/strict';
import {rootItemMap,studyRootItems,wordBreakdowns} from '../lib/roots-catalog';

const parts=(term:string,unit=56)=>wordBreakdowns(rootItemMap.get('word-'+term)!,unit);

test('word detail shows every slide part and links course roots',()=>{
 assert.deepEqual(parts('lymphadenitis'),[[{text:'lymph/o',gloss:undefined,rootId:'root-lympho'},{text:'aden/o',gloss:'腺',rootId:'root-adeno'},{text:'-itis',gloss:undefined,rootId:'root-itis'}]]);
 assert.deepEqual(parts('alveolar')[0].map(p=>[p.text,p.rootId]),[['alveol/o',undefined],['-ar','root-ar']]);
});

test('the same word in two slide groups is shown once with its glosses merged',()=>{
 const rows=parts('osteoblast');
 assert.equal(rows.length,1);
 assert.equal(rows[0][1].gloss,'builder cell');
});

test('unit 6 gen links to gen/o; exercise-only words fall back to families',()=>{
 assert.equal(parts('pathogen')[0][1].rootId,'root-geno');
 assert.deepEqual(parts('genomics'),[]);
});

test('every part the slides do not teach alone has a supplementary meaning',()=>{
 const missing=studyRootItems.filter(i=>i.kind==='word').flatMap(i=>wordBreakdowns(i,0).flat().filter(p=>!p.rootId&&!p.supplement).map(p=>i.term+':'+p.text));
 assert.deepEqual(missing,[]);
 assert.equal(parts('hydrocephalus')[0][1].supplement,'头；头部');
});
