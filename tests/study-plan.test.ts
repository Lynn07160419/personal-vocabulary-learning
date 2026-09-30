import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,stateSchema,transition,actionSchema} from '../lib/learning';
import {planForDate,calendarDate,diagnosticExport,type DiagnosticInput} from '../lib/study-plan';
const now=new Date('2026-10-08T03:00:00Z');
const action=(v:Record<string,unknown>)=>actionSchema.parse({...v,revision:0,operationId:crypto.randomUUID()});
const entry=(extra:Partial<DiagnosticInput>={}):DiagnosticInput=>({id:crypto.randomUUID(),kind:'listening',date:'2026-10-01',paper:'诊断测试材料',minutes:30,total:25,correct:null,firstAttempt:true,prompt:'材料范围',response:'1 A, 2 C',correction:'',notes:'',errors:['pace'],...extra});
test('legacy snapshots get an empty plan and preserve vocabulary, stories and FSRS',()=>{
 const original=initialState();const backup=JSON.parse(JSON.stringify(original));delete backup.studyPlan;
 const restored=stateSchema.parse(backup);assert.deepEqual(restored.studyPlan,{startDate:null,days:[],diagnostics:[]});assert.deepEqual(restored.words,original.words);assert.deepEqual(restored.storyLearning,original.storyLearning);assert.deepEqual(restored.cards,original.cards);
});
test('all first-week and regular days total 60 with exactly 20 medical and 40 CET minutes',()=>{
 for(let i=0;i<61;i++){const date=new Date(Date.UTC(2026,9,8+i)).toISOString().slice(0,10);const p=planForDate('2026-10-08',date);assert.equal(p.tasks.reduce((n,t)=>n+t.minutes,0),60,date);assert.equal(p.tasks.filter(t=>t.id.startsWith('medical')).reduce((n,t)=>n+t.minutes,0),20);assert.equal(new Set(p.tasks.map(t=>t.id)).size,p.tasks.length);}
 assert.equal(planForDate(null,'2026-10-01').tasks.length,0);assert.equal(planForDate('2026-10-01','2026-09-30').tasks.length,0);assert.equal(planForDate('2026-10-08','2026-12-08').tasks.length,0);assert.equal(planForDate('2026-10-01','2026-10-08').phase,'集中补弱');
});
test('start and task completion are persisted and idempotent without changing learning grades',()=>{
 let s=initialState();const start=action({type:'plan-start',date:'2026-10-01'});s=transition(s,start,now);assert.deepEqual(transition(s,start,now),s);assert.throws(()=>transition(s,action({type:'plan-start',date:'2026-10-02'}),now));
 const mark=action({type:'plan-task',date:'2026-10-01',taskId:'medical-review',done:true});s=transition(s,mark,now);assert.deepEqual(transition(s,mark,now),s);assert.deepEqual(s.studyPlan.days[0].done,['medical-review']);assert.deepEqual(s.cards,{});assert.deepEqual(s.reviews,[]);
 s=transition(s,action({type:'plan-task',date:'2026-10-01',taskId:'medical-review',done:false}),now);assert.deepEqual(s.studyPlan.days[0].done,[]);
 assert.throws(()=>transition(s,action({type:'plan-task',date:'2026-10-10',taskId:'medical-review',done:true}),now));assert.throws(()=>transition(s,action({type:'plan-task',date:'2026-10-02',taskId:'cet-3',done:true}),now));
});
test('diagnostics preserve first answers, protect stale edits, and round trip in backups',()=>{
 let s=initialState();const record=entry();const save=action({type:'save-diagnostic',entry:record,expectedVersion:0});s=transition(s,save,now);assert.deepEqual(transition(s,save,now),s);assert.equal(s.studyPlan.diagnostics[0].correct,null);
 s=transition(s,action({type:'save-diagnostic',entry:{...record,correct:16,correction:'核对原文'},expectedVersion:1}),now);assert.equal(s.studyPlan.diagnostics[0].response,record.response);assert.equal(s.studyPlan.diagnostics[0].version,2);
 assert.throws(()=>transition(s,action({type:'save-diagnostic',entry:{...record,notes:'old'},expectedVersion:1}),now),/已更新/);
 const restored=transition(initialState(),action({type:'restore',state:JSON.parse(JSON.stringify(s))}),now);assert.deepEqual(restored.studyPlan,s.studyPlan);
 assert.ok(diagnosticExport(s.studyPlan.diagnostics).includes('核对原文'));assert.equal(s.reviews.length,0);
});
test('invalid dates, objective counts and artificial writing scores are rejected',()=>{
 assert.equal(calendarDate.safeParse('2026-02-30').success,false);
 for(const e of [entry({correct:26}),entry({total:null,correct:1}),entry({kind:'writing',total:25,correct:20}),entry({date:'2026-10-09'})])assert.throws(()=>transition(initialState(),action({type:'save-diagnostic',entry:e,expectedVersion:0}),now));
 const s=transition(initialState(),action({type:'save-diagnostic',entry:entry({kind:'writing',total:null,correct:null,response:'My original essay.'}),expectedVersion:0}),now);assert.equal(s.studyPlan.diagnostics[0].correct,null);
 const duplicate=structuredClone(s);duplicate.studyPlan.diagnostics.push(duplicate.studyPlan.diagnostics[0]);assert.equal(stateSchema.safeParse(duplicate).success,false);
});

test('revised timeline covers October 8 through December 7 with shifted phases',()=>{
 assert.equal(planForDate('2026-10-08','2026-10-07').tasks.length,0);
 for(const [date,phase] of [['2026-10-08','第一周诊断'],['2026-10-14','第一周诊断'],['2026-10-15','集中补弱'],['2026-11-07','集中补弱'],['2026-11-08','限时稳定'],['2026-11-22','限时稳定'],['2026-11-23','收敛与验收'],['2026-12-07','收敛与验收']])assert.equal(planForDate('2026-10-08',date).phase,phase);
 assert.equal(planForDate('2026-10-08','2026-12-07').day,61);
 assert.equal(planForDate('2026-10-08','2026-12-08').tasks.length,0);
});
