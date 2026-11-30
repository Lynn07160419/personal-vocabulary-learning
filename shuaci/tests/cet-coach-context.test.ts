import test from 'node:test';
import assert from 'node:assert/strict';
import {coachContextWords,coachTargets} from '../lib/cet-coach-context';
import {cetWordSchema} from '../lib/cet-model';
const words=['stack','stock','stick','slack','snack','stalk','automatic','ventilate','affect','effect','retention','retain'].map(term=>cetWordSchema.parse({id:term+'-id',term,meaning:'测试释义'}));
test('a new spelling-confusion question includes nearby words, not unrelated recent topics',()=>{
 const before=structuredClone(words),context=coachContextWords(words,'stack 和與之相似的有很多詞，長得很像我分不清',{fallbackIds:['automatic-id','ventilate-id']});
 assert.deepEqual(context.targets.map(word=>word.term),['stack']);
 for(const term of ['stock','stick','slack','stalk'])assert(context.relevant.some(word=>word.term===term));
 assert(!context.relevant.some(word=>['automatic','ventilate'].includes(word.term)));
 assert.deepEqual(words,before);assert.equal(new Set(context.relevant.map(word=>word.id)).size,context.relevant.length);
});
test('direct explanations preserve curated relationships and ignore unrelated history',()=>{
 const context=coachContextWords(words,'请解释 retention',{relatedTerms:['retain'],fallbackIds:['automatic-id']});
 assert.deepEqual(context.relevant.map(word=>word.term),['retention','retain']);
 assert.deepEqual(coachTargets(words,'What is the difference between affect and effect?').map(word=>word.term),['affect','effect']);
});
test('general plan questions can still use actual weak words and prior focus',()=>{
 const context=coachContextWords(words,'这周每天只能练 40 分钟',{fallbackIds:['automatic-id','ventilate-id','automatic-id']});
 assert.equal(context.targets.length,0);assert.deepEqual(context.relevant.map(word=>word.term),['automatic','ventilate']);
});
