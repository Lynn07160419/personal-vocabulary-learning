import test from 'node:test';
import assert from 'node:assert/strict';
import {coachResponseFormat,parseCoachResponse,hasCoachAdjustments} from '../lib/cet-coach-response';
import {aiResultSchema} from '../lib/cet-model';
const allowed=new Set(['stack-id','stock-id']);
const valid={reply:'stack 是堆放，stock 可指库存。',focusWordIds:['stack-id'],confusionGroups:[{wordIds:['stack-id','stock-id'],explanation:'结合例句分清。'}],suggestedNewWordCap:null,suggestedDailyMinutes:null,reason:'练习容易混淆的词。'};
test('structured output constrains plan fields and references before requesting the model',()=>{
 const format=coachResponseFormat([...allowed]);assert.equal(format.type,'json_schema');assert.equal(format.json_schema.strict,true);
 const schema=format.json_schema.schema;assert.equal(schema.additionalProperties,false);
 assert.deepEqual(schema.properties.focusWordIds.items.enum,[...allowed]);
 assert.equal(schema.properties.confusionGroups.items.properties.wordIds.minItems,2);
 assert.deepEqual(new Set(schema.required),new Set(Object.keys(valid)));
});
test('plain explanations and null optional plan fields never invent adjustments',()=>{
 for(const raw of [{reply:valid.reply},{reply:valid.reply,focusWordIds:null,confusionGroups:null,reason:null}]){
  const result=parseCoachResponse(raw,allowed);assert.equal(result.proposal.reply,valid.reply);assert.equal(result.proposalIssue,undefined);assert(!hasCoachAdjustments(result.proposal));
 }
});
test('valid explicit adjustments remain intact',()=>{
 const result=parseCoachResponse({...valid,suggestedDailyMinutes:40},allowed);
 assert.deepEqual(result.proposal,{...valid,suggestedDailyMinutes:40});assert(!result.proposalIssue);assert(hasCoachAdjustments(result.proposal));
});
test('invalid plan fields retain the explanation and reject all adjustments as one unit',()=>{
 for(const patch of [
  {confusionGroups:[{wordIds:['stack-id'],explanation:'只有一个词'}]},
  {confusionGroups:[{wordIds:['stack-id','stack-id'],explanation:'重复 ID'}]},
  {suggestedDailyMinutes:300},{suggestedNewWordCap:'20'},{reason:{why:'结构错误'}},{unsupportedAction:'erase history'}
 ]){
  const result=parseCoachResponse({...valid,...patch},allowed);
  assert.equal(result.proposalIssue,'invalid-format');assert.equal(result.proposal.reply,valid.reply);assert(!hasCoachAdjustments(result.proposal));
 }
});
test('unverified word IDs cannot be converted into a plan',()=>{
 for(const patch of [{focusWordIds:['invented-id']},{confusionGroups:[{wordIds:['stack-id','slack'],explanation:'不是提供的 ID'}]}]){
  const result=parseCoachResponse({...valid,...patch},allowed);assert.equal(result.proposalIssue,'unknown-words');assert.equal(result.proposal.reply,valid.reply);assert(!hasCoachAdjustments(result.proposal));
 }
});
test('missing or unusable explanation remains an error instead of a fabricated answer',()=>{
 for(const reply of [undefined,'',{},['answer'],'a'.repeat(5001)])assert.throws(()=>parseCoachResponse({...valid,reply},allowed));
});
test('backup schema preserves reply-only warning and continues to read previous conversations',()=>{
 const old={id:crypto.randomUUID(),proposal:valid,planVersion:0,message:'stack',createdAt:new Date().toISOString()};
 assert.equal(aiResultSchema.parse(old).proposalIssue,undefined);
 const current={...old,...parseCoachResponse({...valid,suggestedDailyMinutes:500},allowed)};
 assert.equal(aiResultSchema.parse(current).proposalIssue,'invalid-format');
});
