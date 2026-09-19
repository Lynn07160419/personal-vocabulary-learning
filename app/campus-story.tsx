'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Check,Download,Volume2,Languages,Maximize,Minimize} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Textarea} from '@/components/ui/textarea';
import {Checkbox} from '@/components/ui/checkbox';
import {RadioGroup,RadioGroupItem} from '@/components/ui/radio-group';
import {Sheet,SheetContent,SheetHeader,SheetTitle,SheetDescription} from '@/components/ui/sheet';
import {campusWords,type CampusWord,type CampusState,type CampusEvent,places} from '@/lib/campus';
import {scenes,sourceLabels,englishReport} from '@/lib/campus-dialogue';
type Props={state:CampusState;blocked:boolean;onEvent:(event:CampusEvent)=>Promise<boolean>;onReview:()=>void;onPractice:()=>void;onSpeak:(text:string)=>void;userId:string};
const wordList=Object.keys(campusWords) as CampusWord[];
const sourcePlace={interview:'dorm',survey:'library',rumor:'cafe'} as const;
export default function CampusStory({state:s,blocked,onEvent,onReview,onPractice,onSpeak,userId}:Props){
 const [notebook,setNotebook]=useState(false),[word,setWord]=useState<CampusWord|null>(null);
 const [translated,setTranslated]=useState(false),[noteOpen,setNoteOpen]=useState(false),[askAgain,setAskAgain]=useState(false),[expanded,setExpanded]=useState(false);
 const [lead,setLead]=useState<'careful'|'headline'>(s.lead??'careful'),[evidence,setEvidence]=useState<CampusState['evidence']>(s.evidence),[budget,setBudget]=useState<'quiet'|'followup'>(s.budget??'followup');
 const [reply,setReply]=useState(s.reply),[draftReady,setDraftReady]=useState(false),[draftWarning,setDraftWarning]=useState('');
 const draftKey='campus-report-draft:'+userId,dialogueRef=useRef<HTMLDivElement>(null);
 const scene=s.place?scenes[s.place]:null,answer=s.place?s.answers[s.place]:undefined;
 const response=scene&&answer?scene.choices[answer]:null;
 useEffect(()=>{setTranslated(false);setNoteOpen(false);setAskAgain(false);},[s.step,s.place,answer]);
 useEffect(()=>{if(s.step==='interview')dialogueRef.current?.focus({preventScroll:true});},[s.step,s.place,answer,noteOpen,askAgain]);
 useEffect(()=>{
  setDraftReady(false);if(s.step==='done'){try{localStorage.removeItem(draftKey);}catch{}return;}if(s.step!=='desk')return;
  try{const raw=localStorage.getItem(draftKey),d=raw?JSON.parse(raw):null;
   if(d&&d.base===s.publishedAt&&['careful','headline'].includes(d.lead)&&['quiet','followup'].includes(d.budget)&&Array.isArray(d.evidence)&&d.evidence.every((v:unknown)=>['interview','survey','rumor'].includes(String(v)))&&typeof d.reply==='string'){
    setLead(d.lead);setEvidence(d.evidence.filter((v:keyof typeof sourcePlace)=>s.visited.includes(sourcePlace[v])));setBudget(d.budget);setReply(d.reply.slice(0,400));
   }else{setLead(s.lead??'careful');setEvidence(s.evidence);setBudget(s.budget??'followup');setReply(s.reply);}
  }catch{setDraftWarning('This browser could not load your draft. Your saved story is safe.');}finally{setDraftReady(true);}
 },[s.step,s.publishedAt,draftKey]);
 useEffect(()=>{if(!draftReady||s.step!=='desk')return;try{localStorage.setItem(draftKey,JSON.stringify({base:s.publishedAt,lead,evidence,budget,reply}));}catch{setDraftWarning('Your temporary draft could not be saved. Save your page before leaving.');}},[draftReady,s.step,s.publishedAt,lead,evidence,budget,reply,draftKey]);
 const line=(text:string)=>text.split(/\b(evidence|privacy|assess|allocate)\b/gi).map((part,i)=>wordList.includes(part.toLowerCase() as CampusWord)?<button type="button" className="inline-word" key={i} onClick={()=>setWord(part.toLowerCase() as CampusWord)} aria-label={'Look up '+part}>{part}</button>:part);
 const report=englishReport(s);
 const speech=s.step==='inbox'?'Hey, finished your evening class? I’m making a small story about late nights on campus. We need student voices and some evidence. Will you come with me?':s.step==='map'?(s.visited.length?'We have a few voices now. Where would you like to go next?':'Where should we begin? A personal story, a small survey, or a post everyone is sharing?'):noteOpen&&scene?scene.clue:response&&!askAgain?response.answer:scene?.opening??'';
 const translation=s.step==='inbox'?'晚课结束了吗？我想做一篇关于校园晚睡的小报道，需要同学们的经历和一些证据。愿意一起去吗？':s.step==='map'?'接下来想去哪儿？可以自由走访，收集至少两处材料后回编辑桌。':response&&!askAgain?response.translation:scene?.translation??'';
 const speaker=s.step==='interview'?(noteOpen?'Field notes':scene?.person):'Lin Cheng';
 const location=s.step==='interview'?scene?.name:s.step==='desk'?'The editing desk':s.step==='done'?'Your finished page':'Campus after dark';
 const immersive=['inbox','map','interview'].includes(s.step);
 const choose=async(choice:'listen'|'check')=>{if(await onEvent({kind:'respond',choice}))setAskAgain(false);};
 function exportReport(){
  const text=['# '+report.title,'','> Fictional campus learning story; not a real survey or medical advice.','',...report.sources.map(v=>'- '+v),'',report.ending,'',s.reply?'My note to Lin Cheng (not graded):\n'+s.reply:''].join('\n');
  const url=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='After-lights-out.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 }
 return <section className={'campus-story vn-story stage-'+s.step+(expanded?' vn-expanded':'')} aria-label="Campus visual novel" lang="en">
  <div className="vn-stage">
   <img className={'vn-background scene-'+(s.place??'campus')} src="/campus-evening.png" alt="An illustrated campus at dusk"/><div className="vn-shade"/>
   <header className="vn-topbar"><div><span className="vn-chapter">CAMPUS LETTERS / 01</span><h1>After lights-out</h1><p>{location}</p></div><div className="vn-tools">
    <Button variant="ghost" onClick={()=>setNotebook(true)} aria-label="Open notebook"><BookOpen size={18}/><span>Notebook {s.visited.length?'· '+s.visited.length:''}</span></Button>
    <Button variant="ghost" onClick={()=>setExpanded(v=>!v)} aria-label={expanded?'Exit cinema view':'Cinema view'}>{expanded?<Minimize size={18}/>:<Maximize size={18}/>}</Button>
    <Button variant="ghost" disabled={blocked} onClick={onReview}>Exit story</Button>
   </div></header>
   {immersive&&<>
    {(s.step==='inbox'||s.step==='map')&&<img className="vn-character" src="/lin-cheng.png" alt="Lin Cheng, your fictional campus magazine partner"/>}
    <div className="vn-playarea">
     {s.step==='interview'&&<div className="vn-location"><Button variant="ghost" disabled={blocked} onClick={()=>onEvent({kind:'map'})}><ArrowLeft size={16}/>Back to campus</Button><p>{scene?.ambience}</p></div>}
     {s.step==='map'&&<div className="vn-route" aria-label="Choose a location">{(s.approach==='numbers'?['library','dorm','cafe'] as const:places).map((p,i)=><button className={'vn-destination '+(s.visited.includes(p)?'visited':'')} key={p} disabled={blocked} onClick={()=>onEvent({kind:'visit',place:p})}><span className="vn-route-number">0{i+1}</span><strong>{scenes[p].name}</strong><small>{s.visited.includes(p)?<><Check size={14}/>In your notebook</>:scenes[p].person+' is here'}</small><ArrowRight size={18}/></button>)}</div>}
     <div className="vn-dialogue" ref={dialogueRef} tabIndex={-1} key={s.step+'-'+s.place+'-'+answer+'-'+noteOpen+'-'+askAgain}>
      <div className="vn-speaker"><span>{speaker}</span><small>{s.step==='interview'?(noteOpen?'Fictional source material':scene?.role):'Your magazine partner'}</small></div>
      {response&&!askAgain&&!noteOpen&&<p className="vn-your-line">You: “{response.question}”</p>}
      <p className="vn-speech" aria-live="polite">{line(speech)}</p>
      <div className="vn-dialogue-tools"><Button variant="ghost" onClick={()=>onSpeak(speech)} aria-label="Listen to this line"><Volume2 size={16}/>Listen</Button>{!noteOpen&&<Button variant="ghost" onClick={()=>setTranslated(v=>!v)} aria-expanded={translated}><Languages size={16}/>中文提示</Button>}<span>Fictional story · no scored choices</span></div>
      {translated&&!noteOpen&&<p className="vn-translation" lang="zh-CN">{translation}</p>}
      <div className="vn-choices">
       {s.step==='inbox'&&<><Button disabled={blocked} onClick={()=>onEvent({kind:'accept',approach:'voices'})}><span>A</span>Let’s hear someone’s story first.<ArrowRight size={17}/></Button><Button disabled={blocked} onClick={()=>onEvent({kind:'accept',approach:'numbers'})}><span>B</span>I’d like to look at the survey.</Button></>}
       {s.step==='map'&&<><Button disabled={blocked||s.visited.length<2} onClick={()=>onEvent({kind:'desk'})}>Let’s work on our page.<ArrowRight size={17}/></Button><small>{s.visited.length} / 3 sources collected · visit at least 2</small></>}
       {s.step==='interview'&&scene&&(!response||askAgain)&&(['listen','check'] as const).map((choice,i)=><Button key={choice} disabled={blocked} onClick={()=>choose(choice)}><span>{i?'B':'A'}</span>{scene.choices[choice].question}</Button>)}
       {s.step==='interview'&&response&&!askAgain&&!noteOpen&&<><Button disabled={blocked} onClick={()=>{setNoteOpen(true);setTranslated(false)}}>Let me read the source.<ArrowRight size={17}/></Button><Button variant="ghost" disabled={blocked} onClick={()=>{setAskAgain(true);setTranslated(false)}}>I have another question.</Button></>}
       {s.step==='interview'&&noteOpen&&<Button disabled={blocked} onClick={()=>onEvent({kind:'collect'})}><BookOpen size={17}/>Keep this in our notebook.<ArrowRight size={17}/></Button>}
      </div>
     </div>
    </div>
   </>}
  </div>
  {!immersive&&<div className="vn-paper-area">
   {s.step==='desk'&&<div className="editor-desk">
    <p className="vn-editor-speaker">LIN CHENG / 22:00</p><h2>What story should we tell?</h2><p>Let’s {line('assess the evidence')} and decide how to spend our last half hour.</p>
    {draftWarning&&<p role="status">{draftWarning}</p>}
    <fieldset disabled={blocked}><legend>How should we open?</legend><RadioGroup aria-label="Story angle" value={lead} onValueChange={v=>setLead(v as typeof lead)}>
     <label className="story-radio"><RadioGroupItem value="careful"/><span>Let’s start with a few student voices.<small>Make room for different experiences.</small></span></label>
     <label className="story-radio"><RadioGroupItem value="headline"/><span>Let’s open with a question.<small>“Who stole our sleep?”</small></span></label>
    </RadioGroup></fieldset>
    {lead==='headline'&&<p className="editor-response">Lin Cheng: A question can draw readers in. Let’s still be clear that we haven’t surveyed the whole university.</p>}
    <fieldset disabled={blocked}><legend>Which sources belong on the page?</legend>{(['interview','survey','rumor'] as const).filter(id=>s.visited.includes(sourcePlace[id])).map(id=><label className="story-radio" key={id}><Checkbox checked={evidence.includes(id)} onCheckedChange={v=>setEvidence(v===true?[...new Set([...evidence,id])]:evidence.filter(x=>x!==id))}/><span>{sourceLabels[id]}<small>{id==='interview'?'Keep the experience; remove identifying details.':id==='survey'?'Twenty volunteers from one class, not the entire campus.':'An unverified lead, not a confirmed finding.'}</small></span></label>)}</fieldset>
    {evidence.includes('rumor')&&<p className="editor-response">Lin Cheng: I’ll mark that post “unverified.” We can raise a question without repeating its claim as fact.</p>}
    <fieldset disabled={blocked}><legend>How should we allocate the remaining time?</legend><RadioGroup aria-label="Time allocation" value={budget} onValueChange={v=>setBudget(v as typeof budget)}>
     <label className="story-radio"><RadioGroupItem value="quiet"/><span>Let’s collect student suggestions.<small>Give our readers a way to join the conversation.</small></span></label>
     <label className="story-radio"><RadioGroupItem value="followup"/><span>Let’s arrange more interviews.<small>Hear from students in different years.</small></span></label>
    </RadioGroup></fieldset>
    <label className="story-reply-label">What would you say to Lin Cheng?<Textarea aria-label="Your English reply" value={reply} maxLength={400} disabled={blocked} onChange={e=>setReply(e.target.value)} placeholder="We should…"/></label>
    <p className="story-note">Optional English reply · saved as written, not automatically graded. This page stays private.</p>
    <div className="story-options"><Button disabled={blocked||!draftReady||!evidence.length} onClick={()=>onEvent({kind:'publish',lead,evidence,budget,reply})}>Save our page<ArrowRight size={17}/></Button><Button variant="ghost" disabled={blocked} onClick={()=>onEvent({kind:'map'})}>Let’s visit one more place.</Button></div>
   </div>}
   {s.step==='done'&&<div className="story-finish"><p className="vn-editor-speaker">LIN CHENG / END OF CHAPTER</p><h2>We made something worth keeping.</h2><article className="finished-report" aria-label="My campus report"><div className="report-masthead">CAMPUS LETTERS <span>01</span></div><h2>{report.title}</h2>{report.sources.map(v=><p key={v}>{line(v)}</p>)}<p className="report-ending">{line(report.ending)}</p>{s.reply&&<div className="report-reply"><span>Your note to Lin Cheng · not graded</span><p>{s.reply}</p></div>}<p className="story-note">Fictional people and source material. Not a real survey or medical advice.</p></article>
    <div className="story-options"><Button variant="outline" onClick={exportReport}><Download size={16}/>Download my page</Button><Button variant="ghost" disabled={blocked} onClick={()=>onEvent({kind:'edit'})}>Edit our page</Button><Button variant="ghost" disabled={blocked} onClick={()=>onEvent({kind:'map'})}>Walk around again</Button></div>
    <div className="story-afterword"><h3>The chapter ends. The words stay with you.</h3><p>Reading a word is not the same as recalling it. Ready for a little practice?</p><Button disabled={blocked} onClick={onPractice}>Recall the story’s words<ArrowRight size={16}/></Button><p className="story-note">Optional · uses your existing daily allowance and review schedule.</p></div>
   </div>}
  </div>}
  <Sheet open={notebook||!!word} onOpenChange={open=>{if(!open){setNotebook(false);setWord(null)}}}><SheetContent className="story-notebook"><SheetHeader><SheetTitle>{word?'Word notes':'Your field notebook'}</SheetTitle><SheetDescription>{word?'A little help with meaning—not a memory score.':'Collected sources and the words you met tonight.'}</SheetDescription></SheetHeader><div className="notebook-pages">{word?<><h2>{word}</h2><p lang="zh-CN">{campusWords[word].meaning}</p><p>{campusWords[word].example}</p><Button variant="ghost" onClick={()=>onSpeak(campusWords[word].example)}><Volume2 size={16}/>Listen</Button><p lang="zh-CN">{campusWords[word].tip}</p><Button variant="outline" onClick={()=>{setWord(null);setNotebook(true)}}>Open the whole notebook</Button></>:<>{s.visited.length===0?<p>No sources yet. Visit someone and keep a note.</p>:s.visited.map(p=><section className="notebook-entry" key={p}><h3>{scenes[p].clueTitle}</h3><p>{scenes[p].clue}</p>{s.answers[p]&&<blockquote>You: {scenes[p].choices[s.answers[p]!].question}</blockquote>}</section>)}<h3>Words from this chapter</h3><div className="story-word-list">{wordList.map(v=><button key={v} onClick={()=>setWord(v)}>{v}<ArrowRight size={15}/></button>)}</div><p className="story-note">Fictional materials. Audio uses your device’s voice, not a recording.</p></>}</div></SheetContent></Sheet>
 </section>;
}
