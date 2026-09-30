'use client';
import {useState} from 'react';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';
import {seedWords,normalize} from '@/lib/vocabulary';
import type {ShortStory} from '@/lib/short-stories';

type Props={story:ShortStory;onBack:()=>void;onSpeak:(text:string)=>void};
export default function ShortStoryReader({story,onBack,onSpeak}:Props){
 const [step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null),[translated,setTranslated]=useState(false);
 const [word,setWord]=useState(''),[answer,setAnswer]=useState(''),[revealed,setRevealed]=useState(false);
 const scene=story.scenes[step],done=step>=story.scenes.length;
 const selected=seedWords.find(w=>normalize(w.term)===normalize(word));
 function restart(){setStep(0);setChoice(null);setTranslated(false);setAnswer('');setRevealed(false);}
 return <section className="short-story" aria-label={story.title}>
  <header><span>校园来信 / 0{story.id}</span><Button variant="outline" onClick={onBack}>返回章节选择</Button></header>
  <h1>{story.title}</h1><p>{story.background}</p>
  <p className="muted small">虚构的英语学习故事 · 本轮阅读进度不保存 · 不计入复习成绩</p>
  {!done?<article key={step}>
   <p className="eyebrow">{scene.place} · {step+1} / {story.scenes.length}</p><p>{scene.narrator}</p>
   <h2>{scene.speaker}</h2><p className="short-story-line" lang="en">{scene.line}</p>
   <div className="actions"><Button variant="outline" onClick={()=>onSpeak(choice===null?scene.line:scene.choices[choice].reply)}>朗读{choice===null?'台词':'回应'}</Button><Button variant="ghost" aria-expanded={translated} onClick={()=>setTranslated(!translated)}>中文提示</Button></div>
   {translated&&<p className="short-story-hint">{scene.translation}</p>}
   <div className="short-story-choices">{scene.choices.map((c,i)=><Button key={c.line} variant={choice===i?'default':'outline'} onClick={()=>setChoice(i)} lang="en">{c.line}</Button>)}</div>
   {choice!==null&&<div className="short-story-feedback" aria-live="polite"><p lang="en">{scene.choices[choice].reply}</p><p>{scene.choices[choice].explanation}</p><Button onClick={()=>{setStep(step+1);setChoice(null);setTranslated(false);}}>{step===story.scenes.length-1?'完成故事':'继续故事'}</Button></div>}
  </article>:<article><h2>故事收尾</h2><p>{story.ending}</p><h3>中译英：试着说出来</h3><p>{story.exercise.chinese}</p><Textarea aria-label="我的英文翻译" value={answer} onChange={e=>{setAnswer(e.target.value);setRevealed(false);}} placeholder="写下你的英文表达…"/><Button disabled={!answer.trim()} onClick={()=>setRevealed(true)}>查看参考表达</Button>{revealed&&<div className="short-story-feedback"><p lang="en">{story.exercise.english}</p><p>{story.exercise.tip}</p><p className="small">请自行对照，这里不自动判定正误。</p></div>}<Button variant="ghost" onClick={restart}>重新阅读</Button></article>}
  <aside><h2>本章词汇</h2><div className="actions">{story.words.map(t=><Button key={t} variant="outline" onClick={()=>setWord(t)}>{t}</Button>)}</div>{selected&&<p className="short-story-hint" aria-live="polite"><strong>{selected.term}</strong> · {selected.pos} {selected.meaning}<br/>{selected.collocation}</p>}</aside>
 </section>;
}
