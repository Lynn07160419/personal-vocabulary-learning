'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Button} from '@/components/ui/button';
import {normalize,seedWords} from '@/lib/vocabulary';
import {createId} from '@/lib/id';
import type {Word} from '@/lib/learning';

type Selection={term:string;sentence:string};
export default function SelectionLookup({children,words,blocked,onSave,onLookup}:{children:ReactNode;words:Word[];blocked:boolean;onSave:(word:Word)=>Promise<unknown>;onLookup:()=>void}){
 const root=useRef<HTMLDivElement>(null),request=useRef<AbortController|null>(null),saving=useRef(false);
 const [selected,setSelected]=useState<Selection|null>(null),[meaning,setMeaning]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[saved,setSaved]=useState(false);
 const current=useRef('');
 useEffect(()=>{
  const capture=()=>{
   const selection=window.getSelection();
   if(!selection?.rangeCount||selection.isCollapsed||saving.current)return;
   const range=selection.getRangeAt(0),container=root.current;
   if(!container?.contains(range.startContainer)||!container.contains(range.endContainer))return;
   const element=range.startContainer.nodeType===1?range.startContainer as Element:range.startContainer.parentElement;
   if(element?.closest('input,textarea,select,[data-lookup-panel]'))return;
   const term=selection.toString().trim().replace(/\s+/g,' ');
   if(!/[a-z]/i.test(term)||term.length>160||term===current.current)return;
   request.current?.abort();request.current=null;current.current=term;
   const match=[...words,...seedWords].find(w=>normalize(w.term)===normalize(term)||w.variants.some(v=>normalize(v)===normalize(term)));
   setSelected({term,sentence:(element?.closest('p,h2,button')?.textContent??term).slice(0,1000)});
   setMeaning(match?.meaning??'');setStatus(match?'已有词库释义':'');setSaved(false);setBusy(false);onLookup();
  };
  let timer:ReturnType<typeof setTimeout>;
  const delayed=()=>{clearTimeout(timer);timer=setTimeout(capture,200);};
  document.addEventListener('selectionchange',delayed);
  document.addEventListener('pointerup',capture);
  return()=>{clearTimeout(timer);document.removeEventListener('selectionchange',delayed);document.removeEventListener('pointerup',capture);};
 },[words,onLookup]);
 useEffect(()=>()=>request.current?.abort(),[]);
 function close(){request.current?.abort();request.current=null;current.current='';setSelected(null);window.getSelection()?.removeAllRanges();}
 async function translate(){
  if(!selected)return;
  request.current?.abort();const controller=new AbortController();request.current=controller;setBusy(true);setStatus('正在翻译…');
  const timeout=setTimeout(()=>controller.abort(),12000);
  try{
   const response=await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(selected.term)+'&langpair=en|zh-CN',{signal:controller.signal});
   const data=await response.json() as {responseStatus?:number|string;responseData?:{translatedText?:string}};
   if(!response.ok||Number(data.responseStatus)!==200||typeof data.responseData?.translatedText!=='string'||!data.responseData.translatedText.trim())throw new Error('translation');
   if(request.current!==controller||controller.signal.aborted)return;
   setMeaning(data.responseData.translatedText.slice(0,1000));setStatus('机器翻译，可修改后收藏');
  }catch{if(request.current===controller)setStatus('翻译未成功，请重试或手动填写释义。');}
  finally{clearTimeout(timeout);if(request.current===controller)setBusy(false);}
 }
 async function save(){
  if(!selected||!meaning.trim()||blocked||saving.current)return;
  saving.current=true;setStatus('正在保存…');
  const existing=words.find(w=>normalize(w.term)===normalize(selected.term));
  const seed=seedWords.find(w=>normalize(w.term)===normalize(selected.term));
  const base=existing??seed;
  const word:Word=base?{...base,id:existing?.id??createId()}:{id:createId(),term:selected.term,meaning:meaning.trim(),pos:'',decks:['medical'],examples:[],collocation:'',roots:'',variants:[],note:'',source:'故事划词收藏'};
  // Preserve an existing word's definition, notes and learning identity.
  if(!existing)word.meaning=meaning.trim();
  if(selected.sentence!==selected.term&&!word.examples.includes(selected.sentence))word.examples=[...word.examples,selected.sentence].slice(-6);
  try{const result=await onSave(word);setSaved(!!result);setStatus(result?'已加入我的词库，可在那里补充笔记':'未确认保存，请查看页面同步提示并重试。');}
  catch{setStatus('保存失败，请重试。');}finally{saving.current=false;}
 }
 return <div ref={root}>{children}{selected&&<aside className="word-lookup" data-lookup-panel role="dialog" aria-label="划词翻译与笔记">
 <div className="word-lookup-heading"><strong lang="en">{selected.term}</strong><Button variant="ghost" aria-label="关闭划词工具" disabled={blocked} onClick={close}>×</Button></div>
 <label>中文释义<textarea aria-label="划词中文释义" maxLength={1000} value={meaning} disabled={busy||saved||blocked} placeholder="点击翻译，或填写你理解的意思" onChange={e=>setMeaning(e.target.value)}/></label>
 <div className="actions"><Button variant="outline" disabled={busy||saved||blocked} onClick={translate}>{busy?'翻译中…':'翻译'}</Button><Button disabled={busy||blocked||saved||!meaning.trim()} onClick={save}>{saved?'已加入笔记':'加入笔记'}</Button></div>
 <p role="status">{status}</p><small>翻译按钮会将选中文字发送至 MyMemory。</small>
 </aside>}</div>;
}
