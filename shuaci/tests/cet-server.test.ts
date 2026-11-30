import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {statSync,readFileSync} from 'node:fs';
process.env.SHUACI_DATA_DIR=join(homedir(),'Library/Application Support/shuaci-verification','cet-'+randomUUID());
const {readCet,saveCet,restoreCet,cetCatalog,aiDB}=await import('../server/cet-store');
const {saveTokenhubKey,configured,askCoach,applyProposal,coachHistory}=await import('../server/tokenhub');
test('CET records survive restore and conflicting changes; AI key stays out of learning data',async()=>{
 const first=readCet(),catalog=cetCatalog();assert(catalog.words.length>7000);
 const base={revision:first.revision,epoch:first.state.epoch};let s=saveCet({...base,id:randomUUID(),type:'start',kind:'diagnostic'});const session=s.state.sessions[0],task=session.tasks[0];
 const a={...base,id:randomUUID(),revision:s.revision,type:'review' as const,sessionId:session.id,taskId:task.id,grade:3,hintLevel:0,answer:'wrong',seconds:20};
 s=saveCet(a);assert.equal(s.state.events.length,1);assert.deepEqual(saveCet(a),s);assert.throws(()=>saveCet({...a,id:randomUUID()}),/另一个页面/);
 const backup=structuredClone(s.state),oldEpoch=s.state.epoch;s=restoreCet(backup,s.revision,oldEpoch,randomUUID());assert.notEqual(s.state.epoch,oldEpoch);assert.deepEqual(s.state.events,backup.events);
 const key='sk-TEST-DO-NOT-USE-'+randomUUID();saveTokenhubKey(key);assert(configured());assert.equal(statSync(join(process.env.SHUACI_DATA_DIR!,'tokenhub-private.json')).mode&0o777,0o600);assert(!JSON.stringify(readCet()).includes(key));
 const originalFetch=globalThis.fetch;let calls=0;const focus=catalog.words[0].id;
 globalThis.fetch=async(_url,opts)=>{calls++;const sent=JSON.parse(String(opts?.body));assert.equal(sent.model,'hy4-flash');assert.equal(sent.thinking.type,'disabled');assert.equal(sent.response_format.type,'json_schema');assert.equal(sent.response_format.json_schema.strict,true);assert.equal((opts?.headers as Record<string,string>).Authorization,'Bearer '+key);return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({reply:'这是测试建议。',focusWordIds:[focus],confusionGroups:[],suggestedNewWordCap:15,suggestedDailyMinutes:null,reason:'根据反馈减量'})}}],usage:{total_tokens:100}});};
 try{
  const id=randomUUID(),result=await askCoach({id,message:'测试',wordId:focus});assert.equal(calls,1);assert.deepEqual(await askCoach({id,message:'重复请求',wordId:focus}),result);assert.equal(calls,1);
  const before=readCet(),applied=applyProposal(id,before.state.epoch);assert.equal(applied.state.settings.newWordCap,15);assert.deepEqual(applied.state.events,before.state.events);assert.deepEqual(applied.state.cards,before.state.cards);assert.equal(applyProposal(id,before.state.epoch).revision,applied.revision);
  const stale=await askCoach({id:randomUUID(),message:'测试',wordId:focus});const cur=readCet();saveCet({id:randomUUID(),revision:cur.revision,epoch:cur.state.epoch,type:'settings',settings:{...cur.state.settings,dailyMinutes:40}});assert.throws(()=>applyProposal(stale.id,cur.state.epoch),/计划已改变/);
  globalThis.fetch=async()=>Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({reply:'坏ID',focusWordIds:['invented'],confusionGroups:[],suggestedNewWordCap:null,suggestedDailyMinutes:null,reason:''})}}]});
  const invalidId=randomUUID(),beforeInvalid=readCet(),invalid=await askCoach({id:invalidId,message:'测试',wordId:focus});
  assert.equal(invalid.proposal.reply,'坏ID');assert.equal(invalid.proposalIssue,'unknown-words');assert.deepEqual(invalid.proposal.focusWordIds,[]);
  assert.deepEqual(await askCoach({id:invalidId,message:'测试',wordId:focus}),invalid);
  assert.throws(()=>applyProposal(invalidId,beforeInvalid.state.epoch),/没有可应用/);assert.deepEqual(readCet(),beforeInvalid);
 }finally{globalThis.fetch=originalFetch;}
 assert(!JSON.stringify(readCet()).includes(key));assert(!JSON.stringify(aiDB().prepare('SELECT * FROM cet_ai_requests').all()).includes(key));
});
test('coach context rejects unrelated historical group members and never rewrites saved progress or replies',async()=>{
 const {words}=cetCatalog(),stack=words.find(word=>word.term==='stack')!,stock=words.find(word=>word.term==='stock')!,automatic=words.find(word=>word.term==='automatic')!;
 const before=readCet(),oldId=randomUUID(),createdAt=new Date().toISOString();
 const legacy={id:oldId,message:'stack 和與之相似的有很多詞，長得很像我分不清',createdAt,planVersion:before.state.planVersion,proposal:{reply:'stack 是堆，stock 是库存。',focusWordIds:[],confusionGroups:[{wordIds:[stack.id,automatic.id],explanation:'stack 和 stock 的区别'}],suggestedNewWordCap:null,suggestedDailyMinutes:null,reason:''}};
 const payload=JSON.stringify(legacy);aiDB().prepare('INSERT INTO cet_ai_requests VALUES(?,?,?,?)').run(oldId,'complete',payload,createdAt);
 const displayed=coachHistory().find(item=>item.id===oldId)!;
 assert.equal(displayed.proposalIssue,'unknown-words');assert.equal(displayed.proposal.reply,legacy.proposal.reply);assert.deepEqual(displayed.proposal.confusionGroups,[]);
 assert.throws(()=>applyProposal(oldId,before.state.epoch),/没有可应用/);
 assert.equal((aiDB().prepare('SELECT payload FROM cet_ai_requests WHERE id=?').get(oldId) as {payload:string}).payload,payload);
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async(_url,options)=>{
  const request=JSON.parse(String(options?.body)),context=JSON.parse(request.messages[1].content);
  const provided=context.suppliedWords.map((word:{id:string})=>word.id);
  assert(provided.includes(stack.id));assert(provided.includes(stock.id));assert(!provided.includes(automatic.id));assert.deepEqual(context.recentConversation,[]);
  return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({reply:'stack 是一摞；stock 是库存。',focusWordIds:[stack.id,stock.id],confusionGroups:[{wordIds:[stack.id,stock.id],explanation:'stack 是堆，stock 是库存。'}],suggestedNewWordCap:null,suggestedDailyMinutes:null,reason:'应用户要求加进复习。'})}}]});
 };
 try{
  const result=await askCoach({id:randomUUID(),message:'stack 和相似的词容易混淆，请放进复习'});
  assert(!result.proposalIssue);assert.deepEqual(result.proposal.confusionGroups[0].wordIds,[stack.id,stock.id]);assert.deepEqual(readCet(),before);
 }finally{globalThis.fetch=originalFetch;}
});
test('old queue upgrades once for both devices and restore while preserving all saved progress',()=>{
 const before=readCet(),legacy=structuredClone(before.state),answered=new Set(legacy.events.map(e=>e.taskId));
 delete legacy.sessions[0].assessment;const task=legacy.sessions[0].tasks.find(t=>!answered.has(t.id))!;task.skill='spelling';
 aiDB().prepare('UPDATE cet_state SET payload=? WHERE id=1').run(JSON.stringify(legacy));
 const desktop=readCet(),phone=readCet();assert.equal(desktop.revision,before.revision+1);assert.deepEqual(phone,desktop);assert.deepEqual(desktop.state.events,legacy.events);assert.deepEqual(desktop.state.cards,legacy.cards);assert.deepEqual(desktop.state.settings,legacy.settings);assert.deepEqual(desktop.state.operations,legacy.operations);
 assert(!desktop.state.sessions[0].tasks.some(t=>t.id===task.id));assert.equal(desktop.state.sessions[0].tasks.find(t=>t.wordId===task.wordId)!.skill,'reading');
 const restored=restoreCet(legacy,phone.revision,phone.state.epoch,randomUUID());assert.deepEqual(restored.state.events,legacy.events);assert.deepEqual(restored.state.cards,legacy.cards);assert(restored.state.sessions[0].tasks.filter(t=>!answered.has(t.id)).every(t=>t.skill==='reading'));
});
