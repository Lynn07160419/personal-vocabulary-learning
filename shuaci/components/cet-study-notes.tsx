'use client';
import {useEffect,useState} from 'react';
import {appFetch} from '@/lib/paths';
import {enrichmentEntrySchema,type EnrichmentEntry,type CetWord,type LearningNote} from '@/lib/cet-model';
import {normalize} from '@/lib/model';

const cache=new Map<string,EnrichmentEntry|null>();
const loading=new Map<string,Promise<EnrichmentEntry|null>>();
export function prefetchCetStudyNotes(term:string):Promise<EnrichmentEntry|null>{
 const key=normalize(term);if(cache.has(key))return Promise.resolve(cache.get(key)??null);
 const pending=loading.get(key);if(pending)return pending;
 const request=appFetch('/api/cet/note?term='+encodeURIComponent(key),{signal:AbortSignal.timeout(20000)})
  .then(async response=>{if(!response.ok)throw Error('note');const data=await response.json(),value=data.enrichment?enrichmentEntrySchema.parse(data.enrichment):null;cache.set(key,value);return value;})
  .finally(()=>loading.delete(key));
 loading.set(key,request);return request;
}
export function CetStudyNotes({word,note,compact=false,englishOnly=false,askDisabled,onAsk}:{word:CetWord;note?:LearningNote;compact?:boolean;englishOnly?:boolean;askDisabled:boolean;onAsk:()=>void}){
 const key=normalize(word.term),[extra,setExtra]=useState(cache.get(key)),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0);
 useEffect(()=>{
  setFailed(false);
  if(cache.has(key)){setExtra(cache.get(key)??null);return;}
  let live=true;setExtra(undefined);
  prefetchCetStudyNotes(key)
   .then(value=>{if(live)setExtra(value);})
   .catch(()=>{if(live)setFailed(true);});
  return()=>{live=false;};
 },[key,attempt]);
 const reviewed=extra?.review;
 const ex=reviewed&&reviewed.examples!=='withheld'?extra?.ex??[]:[];
 const main=note?{en:note.contextEnglish,zh:note.contextChinese}:ex[0];
 const more=ex.filter(x=>x.en!==main?.en);
 if(englishOnly){
  const sentences=[...new Set([main?.en,...more.map(x=>x.en)].filter((en):en is string=>!!en?.trim()).map(en=>en.trim()))].slice(0,2);
  return <section className="cet-reading-context" aria-label="英文例句">
   {sentences.map(en=><p key={en} lang="en">{en}</p>)}
   {!sentences.length&&!failed&&extra===undefined&&<span className="muted" role="status">正在读取例句…</span>}
   {failed&&<span className="muted" role="status">例句暂未加载。<button className="text-button" onClick={()=>setAttempt(n=>n+1)}>重试例句</button></span>}
  </section>;
 }
 const fact=(field:'root'|'his'|'tip'|'forms')=>reviewed?.sources[field]?extra?.[field]:'';
 const collocation=note?.collocation||(reviewed?extra?.col:'');
 const mnemonic=note?.mnemonic||(reviewed?extra?.mne:'');
 const details=<>
  {(!compact||mnemonic)&&fact('tip')&&<p><b>用法提示</b> {fact('tip')}</p>}
  {fact('root')&&<p><b>构词</b> {fact('root')}</p>}
  {(note?.etymology||fact('his'))&&<p><b>词源</b> {note?.etymology?.text||fact('his')}</p>}
  {(!compact||main)&&fact('forms')&&<p><b>常见词形</b> {fact('forms')}</p>}
  {!!note?.confusable.length&&<div><h3>易混对照</h3>{note.confusable.map(c=><p key={c.term}><b>{c.term}</b>：{c.distinction}</p>)}</div>}
  <details className="cet-source"><summary>内容来源</summary>
   <p>{reviewed?.examples==='ai-reviewed'?'例句和译文取自原有学习素材，经 hy4-flash 辅助校订；句中用法为 AI 辅助说明。':'例句为编辑编写或核对的学习例句。'}助记是联想，词源使用所列词典依据。</p>
   {reviewed?.examples==='ai-reviewed'&&extra?.url&&<p><a href={extra.url} target="_blank" rel="noreferrer">原例句素材</a> · 改编学习材料，沿用 CC BY-SA 4.0。</p>}
   {note?.etymology&&<p><a href={note.etymology.sourceUrl} target="_blank" rel="noreferrer">词源：Merriam-Webster</a></p>}
   {reviewed&&Object.entries(reviewed.sources).filter(([field])=>!(field==='his'&&note?.etymology)).map(([field,url])=><p key={field}><a href={url} target="_blank" rel="noreferrer">{({root:'构词',his:'词源',tip:'用法',forms:'词形',usage:'用法核对'} as Record<string,string>)[field]||field}：{url.includes('ECDICT')?'ECDICT 词形数据':url.includes('cambridge.org')?'Cambridge Dictionary':url.includes('oxfordlearnersdictionaries.com')?'Oxford Learner’s Dictionaries':'Merriam-Webster'}</a></p>)}
  </details>
  <button className="text-button" disabled={askDisabled} onClick={onAsk}>请教练讲解 {word.term}</button>
  <small>AI 讲解由 TokenHub 生成，按 API 用量计费。</small>
 </>;
 return <div className="cet-notes">
  {main&&<blockquote>{main.en}<span>{main.zh}</span></blockquote>}
  {more.map((x,i)=><blockquote key={i}>{x.en}<span>{x.zh}</span></blockquote>)}
  {extra?.sentenceUsage&&<p><b>这句怎么用</b> {extra.sentenceUsage}</p>}
  {extra?.wordFamily&&<section className="cet-word-family" aria-label="同源词，一起记">
   <h3>同源词，一起记</h3>
   <dl>{extra.wordFamily.members.map(member=><div key={member.term}>
    <dt lang="en">{member.term}<span>{member.pos}</span></dt><dd>{member.meaning}</dd>
   </div>)}</dl>
   <p><b>词形变化</b> {extra.wordFamily.formNote}</p>
   <div className="cet-family-origin"><h4>词源</h4>{extra.wordFamily.etymology.map(text=><p key={text}>{text}</p>)}</div>
   {extra.wordFamily.note&&<p>{extra.wordFamily.note}</p>}
   <p><b>联想</b> {extra.wordFamily.mnemonic}</p>
   <details className="cet-source"><summary>词源与词义依据</summary>
    {[...new Map([...extra.wordFamily.members.map(member=>({label:member.term,url:member.sourceUrl})),...extra.wordFamily.sources].map(source=>[source.url,source])).values()].map(source=><p key={source.url}><a href={source.url} target="_blank" rel="noreferrer">Merriam-Webster · {source.label}</a></p>)}
   </details>
  </section>}
  {collocation&&<p><b>一起记</b> {collocation}</p>}
  {mnemonic&&<p>{mnemonic}</p>}
  {compact&&!mnemonic&&fact('tip')&&<p><b>记住这一点</b> {fact('tip')}</p>}
  {compact&&!main&&fact('forms')&&<p><b>常见词形</b> {fact('forms')}</p>}
  {!main&&!failed&&extra===undefined&&<p className="muted" role="status">正在读取讲解…</p>}
  {failed&&<p role="status">讲解暂未加载。<button className="text-button" onClick={()=>setAttempt(n=>n+1)}>重试讲解</button></p>}
  {compact?<details><summary>词形、辨析与来源</summary>{details}</details>:details}
 </div>;
}
