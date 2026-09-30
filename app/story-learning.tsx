'use client';
import {useState,useCallback} from 'react';
import SelectionLookup from './selection-lookup';
import {Button} from '@/components/ui/button';
import {seedWords} from '@/lib/vocabulary';
import {Input} from '@/components/ui/input';
import {shortStories} from '@/lib/short-stories';
import {storyTasks,storyTitle,storyOptions} from '@/lib/story-learning';
import {storyBeat} from '@/lib/story-scenes';
import {dayKey,type StudyState,type Action,type Word} from '@/lib/learning';
type Command=Action extends infer A?A extends Action?Omit<A,'revision'|'operationId'>:never:never;
type Props={state:StudyState;blocked:boolean;commit:(c:Command)=>Promise<unknown>;onSpeak:(v:string)=>void;onRecords:()=>void};
const acts:Record<number,string[]>={1:['一起寻找材料','截稿前的意外','把报道交出去'],2:['核对展示材料','追查异常读数','留下交接记录'],3:['准备药房展台','开放日彩排','一张交接便签'],4:['发现旧海报','彩排中的修改','灯下的阅读分享'],5:['雨中的试读','让声音被准确听见','雨停后的节目'],6:['展板旁的问题','留下准确的句子','把问题交给下一组']};
export default function StoryLearning(p:Props){
 const chapter=p.state.storyLearning.active;
 return <section><label className="story-picker">选择学习故事<select disabled={p.blocked} value={chapter} onChange={e=>p.commit({type:'story-select',chapter:Number(e.target.value)})}>{shortStories.map(s=><option key={s.id} value={s.id}>{s.id} · {s.title}</option>)}</select></label><StoryLesson key={chapter+':'+(p.state.storyLearning.progress[chapter]?.flow??'new')+':'+(p.state.storyLearning.progress[chapter]?.step??0)+':'+(p.state.storyLearning.progress[chapter]?.stage??0)} {...p} chapter={chapter}/></section>;
}
function StoryLesson({state,blocked,commit,onSpeak,onRecords,chapter}:Props&{chapter:number}){
 const story=shortStories.find(s=>s.id===chapter)!;
 const progress=state.storyLearning.progress[chapter]??{flow:'story',stage:0,step:0,ready:false,choice:null};
 const scene=story.scenes[progress.step],task=storyTasks[chapter][progress.step];
 const target=task&&(state.words.find(w=>w.term===task.term)??seedWords.find(w=>w.term===task.term));
 const mode=(['meaning','choice','spelling'] as const)[progress.stage];
 const [answer,setAnswer]=useState(''),[hinted,setHinted]=useState(false),[choice,setChoice]=useState<number|null>(progress.choice),[translation,setTranslation]=useState(false);
 const lookup=useCallback(()=>setHinted(true),[]);
 const saved=[...state.storyLearning.events].reverse().find(e=>e.chapter===chapter&&e.step===progress.step&&e.mode===mode);
 const feedback=progress.ready&&saved;
 const submit=(value:string)=>commit({type:'story-answer',chapter,step:progress.step,answer:value,mode,hinted,choice:choice??0});
 const beat=scene?storyBeat(chapter,progress.step,progress.stage):null;
 const legacy=progress.flow!=='story';
 const sentence=legacy&&task?task.sentence.replace('____',task.term):beat?.sentence??'';
 const blank=task?sentence.replace(new RegExp('\\b'+task.term+'\\b','i'),'____'):'';
 const index=legacy?progress.step*3+progress.stage:progress.stage*3+progress.step;
 return <SelectionLookup words={state.words} blocked={blocked} onSave={word=>commit({type:'save-word',word})} onLookup={lookup}><section className="short-story story-journey">
 <header className="journey-header"><span className="eyebrow">校园来信 · {String(chapter).padStart(2,'0')}</span><h1>{story.title}</h1><p>{story.background}</p><p className="small">在故事里认识三个词，再用它们回应同伴、完成交接。选中英文可随时查词和收藏。</p></header>
 {legacy&&<div className="journey-legacy">这篇保留着旧版逐词练习进度。可以从头体验连续剧情，已有遇词记录与笔记会保留。<Button variant="outline" disabled={blocked} onClick={()=>commit({type:'story-restart',chapter})}>从故事开头重读</Button></div>}
 {!scene?<article><span className="eyebrow">故事尾声</span><h2>这段故事，走到了尾声</h2><p>{story.ending}</p><p>这一路，你已经在不同情节里见过、选过、写过这三个词。之后仍需间隔复习。</p><div className="journey-keepsakes">{storyTasks[chapter].map(t=><p key={t.term}><strong>{t.term}</strong> · {(state.words.find(w=>w.term===t.term)??seedWords.find(w=>w.term===t.term))?.meaning}</p>)}</div><div className="actions"><Button onClick={onRecords}>翻看这一路遇到的词</Button><Button variant="ghost" disabled={blocked} onClick={()=>commit({type:'story-restart',chapter})}>再走一遍故事</Button></div></article>:<article>
 <div className="journey-location"><span>{acts[chapter][progress.stage]} · {beat!.place}</span><span>{index+1} / 9</span></div><div className="journey-progress" role="progressbar" aria-label="故事进度" aria-valuemin={0} aria-valuemax={9} aria-valuenow={index+(feedback?1:0)}><span style={{width:((index+(feedback?1:0))/9*100)+'%'}}/></div>
 <p className="journey-narrator">{beat!.narrator}</p><div className="journey-dialogue"><span className="journey-speaker">{beat!.speaker}</span><p className="short-story-line" lang="en">{beat!.line}</p></div>
 {!feedback?<>
 {mode==='meaning'?<><div className="journey-word"><strong lang="en">{task.term}</strong><span>{target?.pos} {target?.meaning}</span><Button variant="ghost" onClick={()=>onSpeak(task.term)}>听发音</Button></div><Button variant="ghost" onClick={()=>setTranslation(!translation)}>{translation?'收起中文':'看看这句话的意思'}</Button>{translation&&<p className="small">{scene.translation}</p>}<p className="journey-instruction">你会怎么回应？</p><div className="short-story-choices">{scene.choices.map((c,i)=><Button disabled={blocked} key={c.line} aria-pressed={choice===i} variant={choice===i?'default':'outline'} onClick={()=>setChoice(i)}>{c.line}</Button>)}</div><Button disabled={blocked||choice===null} onClick={()=>submit(task.term)}>这样回应</Button></>:
 <><p className="journey-instruction">{beat!.prompt}</p>{mode==='choice'?<div className="short-story-choices" role="group" aria-label="选择你的回应">{storyOptions(chapter,progress.step).map(option=><Button key={option} disabled={blocked} aria-pressed={answer===option} variant={answer===option?'default':'outline'} onClick={()=>setAnswer(option)}>{blank.replace('____',option)}</Button>)}</div>:<><p lang="en" className="journey-draft">{blank}</p><Input aria-label="故事填词答案" value={answer} onChange={e=>setAnswer(e.target.value)} autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={160} placeholder="写下前面用过的那个词"/></>}
 <div className="actions"><Button disabled={blocked||!answer.trim()} onClick={()=>submit(answer)}>{mode==='choice'?'这样回应':'把这句话写下'}</Button><Button variant="ghost" disabled={blocked} onClick={()=>setHinted(true)}>翻看前面的对话</Button></div>{hinted&&<div className="short-story-hint"><span className="small">你们之前在{scene.place}说过：</span><p lang="en">{scene.line}</p><p>{task.term} · {target?.meaning}</p></div>}</>}
 </>:<div className="journey-result" role="status">{mode==='meaning'?<><span className="journey-speaker">你的回应</span><p lang="en">{scene.choices[progress.choice??0].line}</p><span className="journey-speaker">{scene.speaker}</span><p lang="en">{scene.choices[progress.choice??0].reply}</p><p className="small">{scene.choices[progress.choice??0].explanation}</p></>:<>{!saved.correct&&<p>同伴陪你核对了刚才的表达：这里用 <strong>{task.term}</strong>（{target?.meaning}）。</p>}<p lang="en">{sentence}</p><p>{beat!.outcome}</p></>}<Button disabled={blocked} onClick={()=>commit({type:'story-next',chapter,step:progress.step})}>{legacy?'继续故事':beat!.next}</Button></div>}
 </article>}</section></SelectionLookup>;
}
export function EncounterJournal({state,onStories,onReview,onEdit}:{state:StudyState;onStories:()=>void;onReview:()=>void;onEdit:(w:Word)=>void}){
 const today=dayKey(new Date()),events=state.storyLearning.events.filter(e=>dayKey(new Date(e.at))===today);
 const words=[...new Set(events.map(e=>e.wordId))];
 return <section className="panel"><h1>今日遇词</h1><p>今天在故事中练过 {words.length} 个词，作答 {events.length} 次。记录不等于已经掌握。</p><div className="actions"><Button onClick={onStories}>继续故事学习</Button><Button variant="outline" onClick={onReview}>补充复习</Button></div>{!events.length&&<p className="hint-box">在故事中完成第一道填词题，这里就会出现原句、释义和作答记录。</p>}{words.map(id=>{const word=state.words.find(w=>w.id===id);const attempts=events.filter(e=>e.wordId===id),last=attempts.at(-1)!;return <article className="encounter-card" key={id}><h2>{last.term}</h2><p>{word?.meaning}</p><p lang="en">{last.sentence}</p><p className="small">{storyTitle(last.chapter)} · {last.correct?(last.hinted?'提示／初见后完成':'独立答对'):'需要再见一次'} · 今日 {attempts.length} 次</p>{word?.note&&<p>笔记：{word.note}</p>}<details><summary>作答记录</summary>{attempts.map(a=><p key={a.id}>{a.mode==='meaning'?'认识词义':a.mode==='choice'?'语境选词':'独立拼写'} · {a.answer} · {a.correct?'正确':'未答对'}{a.hinted?'（非独立回忆）':''}</p>)}</details>{word&&<Button variant="ghost" onClick={()=>onEdit(word)}>补充笔记</Button>}</article>})}</section>;
}
