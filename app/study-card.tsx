'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowRight,Check,Lightbulb,Volume2,X,CalendarClock} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import {Progress} from '@/components/ui/progress';
import {blankExample,skillNames,spellingCorrect,type Task,type SavedCard} from '@/lib/learning';

export type ReviewReceipt={eventId:string;wordId:string;skill:Task['skill'];independent:boolean;paused:boolean;due:string};
type Props={task:Task;card?:SavedCard;receipt:ReviewReceipt|null;studying:boolean;answer:string;revealed:boolean;hinted:boolean;blocked:boolean;seconds:number;minutes:number;completed:number;voiceReady:boolean;onAnswer:(v:string)=>void;onReveal:()=>void;onHint:()=>void;onForget:()=>void;onLearned:()=>void;onGrade:(n:number)=>void;onNext:()=>void;onFinish:()=>void;onSpeak:(text:string)=>void};
export function reviewTime(due:string){return new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(due));}

export default function StudyCard(p:Props){
 const [meaningOpen,setMeaningOpen]=useState(false),[writeMeaning,setWriteMeaning]=useState(false);
 const heading=useRef<HTMLHeadingElement>(null);
 const {task,receipt,studying,revealed,hinted,answer,blocked}=p,w=task.word;
 const correct=spellingCorrect(w,answer),showAnswer=!!receipt||revealed;
 const example=w.examples[(p.card?.reps??0)%Math.max(1,w.examples.length)]??'';
 const stage=receipt?'已安排':studying?(meaningOpen?'认识':'语境'):revealed?'核对':'回忆';
 const timeUp=p.seconds>=p.minutes*60;
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[task.word.id,task.skill,studying,receipt?.eventId]);
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.defaultPrevented||e.isComposing||e.repeat||e.metaKey||e.ctrlKey||e.altKey||blocked)return;
   const target=e.target as HTMLElement;
   if(target.closest('input,textarea,button,a,summary,[role="dialog"]'))return;
   if(e.key==='Enter'||e.key===' '){
    if(receipt)p.onNext();else if(studying){if(meaningOpen)p.onLearned();else setMeaningOpen(true);}else if(!revealed&&(task.skill==='meaning'||answer.trim()))p.onReveal();else return;
    e.preventDefault();
   }else if(revealed&&!receipt&&/^[1-4]$/.test(e.key)){
    const grade=Number(e.key);if(grade===1||(!hinted&&(task.skill==='meaning'||correct))){e.preventDefault();p.onGrade(grade);}
   }
  };
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
 },[p,receipt,meaningOpen,blocked,studying,revealed,hinted,correct,answer,task.skill]);
 const audio=(text:string,label='朗读单词')=><Button variant="ghost" size="icon" className="audio-button" aria-label={label} onClick={()=>p.onSpeak(text)}><Volume2 size={22}/></Button>;
 return <section className="focus-study" aria-label="专注学习">
  <header className="focus-top"><Button variant="ghost" className="exit-study" aria-label="今天先到这里" disabled={blocked} onClick={p.onFinish}><X size={19}/><span>结束</span></Button><div className="time-track"><Progress value={Math.min(100,p.seconds/(p.minutes*60)*100)} aria-label="本轮已用时间"/><span>{Math.floor(p.seconds/60)}:{String(p.seconds%60).padStart(2,'0')} / {p.minutes}:00</span></div><span className="practice-count">已练 {p.completed} 次</span></header>
  {timeUp&&<div className="time-up" role="status">到时间了，随时可以结束。<Button variant="ghost" disabled={blocked} onClick={p.onFinish}>结束本轮</Button></div>}
  <div className="focus-meta"><span className="skill-chip">{studying?'新词':skillNames[task.skill]}</span><span>{stage}</span></div>
  <div className={'exercise-body '+(showAnswer?'is-revealed':'')} key={task.word.id+task.skill+(studying?'study':'recall')+(showAnswer?'answer':'question')}>
   {studying?<>
    <h1 ref={heading} tabIndex={-1} className="focus-word">{w.term}{audio(w.term)}</h1>
    {!meaningOpen?<><p className="exercise-prompt">先在句子里认识它</p><p className="context-sentence" lang="en">{example||'这个词暂时没有例句，先从释义开始。'}</p>{example&&<Button variant="ghost" className="sentence-audio" onClick={()=>p.onSpeak(example)}><Volume2 size={17}/>听例句</Button>}</>:<><p className="focus-meaning"><small>{w.pos}</small> {w.meaning}</p>{w.collocation&&<p className="collocation" lang="en">{w.collocation}</p>}<p className="context-sentence" lang="en">{example}</p>{(w.roots||w.note)&&<details className="memory-clue"><summary><Lightbulb size={16}/>记忆线索</summary>{w.roots&&<p>{w.roots}</p>}{w.note&&<p>我的联想：{w.note}</p>}</details>}</>}
   </>:showAnswer?<>
    <div className={'answer-status '+(hinted||task.skill!=='meaning'&&!correct?'needs-practice':task.skill==='meaning'?'neutral':'recalled')} role="status">{receipt?(receipt.independent?'独立回忆，已记录':'再见一次，多一条线索'):hinted?'借助提示完成':task.skill==='meaning'?'对照答案，判断刚才是否想起':correct?'拼写准确':'差一点，看看哪里不同'}</div>
    <h1 ref={heading} tabIndex={-1} className="focus-word">{w.term}{audio(w.term)}</h1><p className="focus-meaning"><small>{w.pos}</small> {w.meaning}</p>
    {task.skill!=='meaning'&&!correct&&<p className="spelling-diff">你的输入：<del>{answer||'（未作答）'}</del><br/>正确拼写：<strong>{w.term}</strong></p>}
    {w.variants.length>0&&<p className="accepted-variants">也接受：{w.variants.join(' / ')}</p>}
    <p className="context-sentence" lang="en">{w.examples[((p.card?.reps??0)+1)%Math.max(1,w.examples.length)]}</p>
    {(w.roots||w.note||w.collocation)&&<details className="memory-clue"><summary><Lightbulb size={16}/>搭配与记忆线索</summary>{w.collocation&&<p>{w.collocation}</p>}{w.roots&&<p>{w.roots}</p>}{w.note&&<p>{w.note}</p>}</details>}
   </>:task.skill==='meaning'?<>
    <h1 ref={heading} tabIndex={-1} className="focus-word">{w.term}</h1><p className="exercise-prompt">它是什么意思？先在心里想一想。</p>
    {!writeMeaning&&!answer?<Button variant="ghost" className="write-toggle" onClick={()=>setWriteMeaning(true)}>也可以写下来</Button>:<Textarea autoFocus aria-label="你的词义回忆" placeholder="我记得…" value={answer} onChange={e=>p.onAnswer(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.nativeEvent.isComposing){e.preventDefault();p.onReveal();}}}/>}
   </>:<>
    <h1 ref={heading} tabIndex={-1} className="recall-title">{task.skill==='spelling'?w.meaning:'听一听，写出来'}</h1>
    {task.skill==='spelling'?<><p className="exercise-prompt">补上句子里的英文</p>{blankExample(w,(p.card?.reps??0)+1)&&<p className="context-sentence" lang="en">{blankExample(w,(p.card?.reps??0)+1)}</p>}</>:<><Button variant="outline" className="listen-target" onClick={()=>p.onSpeak(w.term)}><Volume2/>播放单词</Button>{!p.voiceReady&&<p className="small muted">没有可用英语声音，可结束本轮后关闭听辨。</p>}</>}
    <Input className="spelling-input" autoFocus autoComplete="off" autoCorrect="off" spellCheck={false} aria-label="英文答案" placeholder="输入英文…" value={answer} onChange={e=>p.onAnswer(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&answer.trim()){e.preventDefault();p.onReveal();}}}/>
   </>}
   {hinted&&!showAnswer&&<p className="focus-hint">{task.skill==='meaning'?(example||w.collocation||w.meaning):`首字母 ${w.term[0]} · ${w.term.replace(/ /g,'').length} 个字符（不含空格）`}<small>用了提示，这次不计为独立回忆。</small></p>}
  </div>
  <div className="study-controls">
   {receipt?<><div className="next-review" role="status"><CalendarClock size={19}/><div><strong>{receipt.paused?'先换一种方式学':'下次复习 · '+reviewTime(receipt.due)}</strong><small>{receipt.paused?'连续未独立想起，已暂停此能力。去「记忆足迹」补充联想后再练。':'上海时间 · 根据本次回忆安排，不等于已经掌握'}</small></div></div><Button className="study-primary" onClick={p.onNext} disabled={blocked}>继续<ArrowRight size={19}/></Button>{p.completed>0&&p.completed%5===0&&<p className="micro-milestone"><Check size={16}/>完成一小段，也可以到这里。</p>}</>:
    studying?<Button className="study-primary" disabled={blocked} onClick={()=>meaningOpen?p.onLearned():setMeaningOpen(true)}>{meaningOpen?'藏起答案，试着回忆':'认识这个词'}<ArrowRight size={19}/></Button>:
    !revealed?<><Button className="study-primary" disabled={blocked||task.skill!=='meaning'&&!answer.trim()} onClick={p.onReveal}>核对我的回忆<ArrowRight size={19}/></Button><div className="recall-tools"><Button variant="ghost" disabled={blocked} onClick={p.onHint}><Lightbulb size={16}/>给我一点提示</Button><Button variant="ghost" disabled={blocked} onClick={p.onForget}>想不起来，看答案</Button></div></>:
    <><p className="rating-prompt">{hinted?'提示也是学习的一步。':task.skill==='meaning'?'刚才独立想起核心意思了吗？':'这次回忆有多费力？'}</p><div className="recall-ratings"><Button className="again-button" disabled={blocked} variant="outline" onClick={()=>p.onGrade(1)} aria-label={hinted||(!correct&&task.skill!=='meaning')?'记下，再练一次':'没想起 / 不准确'}>{hinted||(!correct&&task.skill!=='meaning')?'记下，继续':'没想起'}<kbd>1</kbd></Button>{!hinted&&(task.skill==='meaning'||correct)&&<>{([2,3,4] as const).map((n)=><Button key={n} variant={n===3?'default':'outline'} disabled={blocked} onClick={()=>p.onGrade(n)} aria-label={'想起了 · '+({2:'费力',3:'正常',4:'轻松'}[n])}>{({2:'费力',3:'正常',4:'轻松'}[n])}<kbd>{n}</kbd></Button>)}</>}</div></>}
   <p className="keyboard-help">{receipt?'Enter 继续':studying?'Enter 下一步':revealed?'数字 1–4 评价回忆':'Enter 核对'} · 随时可结束</p>
  </div>
 </section>;
}
