'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {appFetch} from '@/lib/paths';
import {cetActionSchema,type CetAction,type CetSnapshot} from '@/lib/cet-model';
import {resolveCetUpdate} from '@/lib/cet-client-sync';

type NoteAction=Extract<CetAction,{type:'personal-note'}>;
export type NoteDraft={text:string;baseVersion:number;pending?:NoteAction;error?:string;conflict?:boolean};
type Drafts=Record<string,NoteDraft>;

// This outbox belongs to the page, not the current card, so advancing a question
// never drops an unsaved note. A lost response retries the same operation ID.
export function useCetPersonalNotes(snapshot:CetSnapshot|undefined,onSnapshot:(s:CetSnapshot)=>void){
 const [drafts,setDrafts]=useState<Drafts>({}),[readyEpoch,setReadyEpoch]=useState(''),[saving,setSaving]=useState(''),[storageError,setStorageError]=useState('');
 const ref=useRef<Drafts>({}),stateRef=useRef(snapshot),acceptRef=useRef(onSnapshot),epochRef=useRef(''),inFlight=useRef(false);
 stateRef.current=snapshot;acceptRef.current=onSnapshot;
 const epoch=snapshot?.state.epoch;
 const persist=useCallback((next:Drafts)=>{
  ref.current=next;setDrafts(next);
  try{localStorage.setItem('shuaci:cet:personal-notes:'+epochRef.current,JSON.stringify(next));setStorageError('');}
  catch{setStorageError('浏览器暂时存不下草稿。请保持此页开启，等笔记同步后再离开。');}
 },[]);
 useEffect(()=>{
  if(!epoch||epochRef.current===epoch)return;
  epochRef.current=epoch;
  try{
   const raw=JSON.parse(localStorage.getItem('shuaci:cet:personal-notes:'+epoch)||'{}'),next:Drafts={};
   for(const [id,value]of Object.entries(raw)){
    const d=value as NoteDraft;
    if(typeof d.text!=='string'||d.text.length>5000||!Number.isInteger(d.baseVersion)||d.baseVersion<0)throw Error('draft');
    let pending:NoteAction|undefined;
    if(d.pending){const parsed=cetActionSchema.parse(d.pending);if(parsed.type!=='personal-note'||parsed.epoch!==epoch||parsed.wordId!==id)throw Error('draft');pending=parsed;}
    next[id]={text:d.text,baseVersion:d.baseVersion,pending,conflict:!!d.conflict};
   }
   ref.current=next;setDrafts(next);setReadyEpoch(epoch);setStorageError('');
  }catch{setStorageError('笔记草稿暂时无法读取，原草稿仍保留在此设备。');}
 },[epoch]);

 useEffect(()=>{
  if(!snapshot||readyEpoch!==epoch)return;
  let changed=false;const next={...ref.current};
  for(const [id,d]of Object.entries(next)){
   if(d.pending)continue;
   const remote=snapshot.state.personalNotes?.[id];
   if(d.text===(remote?.text??'')){delete next[id];changed=true;}
   else if(d.baseVersion!==(remote?.version??0)&&!d.conflict){next[id]={...d,conflict:true};changed=true;}
  }
  if(changed)persist(next);
 },[snapshot,epoch,readyEpoch,persist]);

 const flush=useCallback(async(force=false,wordId?:string)=>{
  const current=stateRef.current,operationEpoch=epochRef.current;
  if(!current||current.state.epoch!==operationEpoch||inFlight.current)return;
  const entry=Object.entries(ref.current).find(([id,d])=>(!wordId||id===wordId)&&!d.conflict&&(force||!d.error));
  if(!entry)return;
  const [id,d]=entry;
  const action:NoteAction=d.pending??{id:crypto.randomUUID(),revision:current.revision,epoch:operationEpoch,type:'personal-note',wordId:id,text:d.text,baseVersion:d.baseVersion};
  inFlight.current=true;setSaving(id);persist({...ref.current,[id]:{...d,pending:action,error:undefined}});
  try{
   const response=await appFetch('/api/cet?compact=1',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(action),signal:AbortSignal.timeout(20000)}),data=await response.json();
   if(!response.ok){
    if(response.status===409){
     const latest=await appFetch('/api/cet',{cache:'no-store',signal:AbortSignal.timeout(20000)});
     if(!latest.ok)throw Error(data.error||'未同步，草稿已保留');
     const next:CetSnapshot=await latest.json();acceptRef.current(next);
     if(epochRef.current!==operationEpoch)return;
     const live=ref.current[id];
     if(live)persist({...ref.current,[id]:{...live,pending:undefined,conflict:true,error:data.error}});
     return;
    }
    throw Error(data.error||'笔记暂未同步');
   }
   const next=await resolveCetUpdate(data,stateRef.current);acceptRef.current(next);
   if(epochRef.current!==operationEpoch)return;
   const live=ref.current[id];if(!live)return;
   const remaining={...ref.current};
   if(live.text===action.text)delete remaining[id];
   else remaining[id]={text:live.text,baseVersion:next.state.personalNotes[id].version};
   persist(remaining);
  }catch(e){
   if(epochRef.current===operationEpoch&&ref.current[id])persist({...ref.current,[id]:{...ref.current[id],error:e instanceof Error?e.message:'未同步，草稿已保留'}});
  }finally{inFlight.current=false;setSaving('');}
 },[persist]);
 useEffect(()=>{
  if(!readyEpoch||readyEpoch!==epoch||saving||!Object.values(drafts).some(d=>!d.error&&!d.conflict))return;
  const timer=setTimeout(()=>void flush(),900);return()=>clearTimeout(timer);
 },[drafts,readyEpoch,epoch,saving,flush]);
 useEffect(()=>{
  const retry=()=>{if(document.visibilityState==='visible'){
   const next={...ref.current};let changed=false;
   for(const [id,d]of Object.entries(next))if(d.error&&!d.conflict){next[id]={...d,error:undefined};changed=true;}
   if(changed)persist(next);
   void flush(true);
  }};
  window.addEventListener('online',retry);window.addEventListener('focus',retry);
  return()=>{window.removeEventListener('online',retry);window.removeEventListener('focus',retry);};
 },[flush,persist]);
 const edit=useCallback((id:string,text:string)=>{
  const remote=stateRef.current?.state.personalNotes?.[id],existing=ref.current[id];
  persist({...ref.current,[id]:{...existing,text,baseVersion:existing?.baseVersion??remote?.version??0,error:existing?.conflict?existing.error:undefined}});
 },[persist]);
 const resolve=useCallback((id:string,choice:'mine'|'remote')=>{
  const d=ref.current[id];if(!d)return;
  const next={...ref.current};
  if(choice==='remote')delete next[id];
  else next[id]={text:d.text,baseVersion:stateRef.current?.state.personalNotes?.[id]?.version??0};
  persist(next);if(choice==='mine')void flush(true,id);
 },[persist,flush]);
 return {drafts,ready:!!epoch&&readyEpoch===epoch,saving,storageError,hasPending:Object.keys(drafts).length>0,edit,resolve,save:(id:string)=>flush(true,id)};
}
