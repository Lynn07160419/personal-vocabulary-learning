'use client';
import {PencilLine} from 'lucide-react';
import {useId} from 'react';
import type {PersonalNote} from '@/lib/cet-model';
import type {NoteDraft} from './use-cet-personal-notes';

export function CetPersonalNote({note,draft,saving,ready,onEdit,onSave,onResolve,onRead,beforeAnswer=false}:{
 note?:PersonalNote;draft?:NoteDraft;saving:boolean;ready:boolean;beforeAnswer?:boolean;
 onEdit:(text:string)=>void;onSave:()=>void;onResolve:(choice:'mine'|'remote')=>void;onRead?:()=>void;
}){
 const id=useId(),text=draft?.text??note?.text??'',hasText=!!text.trim();
 return <details className="cet-personal-note" onToggle={e=>{if(e.currentTarget.open&&hasText)onRead?.();}}>
  <summary><PencilLine size={17}/><span>我的笔记</span><small>{draft?'未同步':hasText?'已记':''}</small></summary>
  {beforeAnswer&&hasText&&<p className="muted">作答前查看已存笔记，会记为借助提示。</p>}
  <label htmlFor={id}>记忆方法或疑问</label>
  <textarea id={id} value={text} onChange={e=>onEdit(e.target.value)} disabled={!ready} rows={4} maxLength={5000} placeholder="例如：我会想到哪个场景？它和哪个词容易混？还有什么没弄明白？"/>
  <div className="cet-note-actions"><span role="status">{saving?'正在保存…':draft?.conflict?'另一台设备改过这份笔记':draft?.error?'未同步，草稿已留在此设备':draft?'自动保存中…':hasText?'已保存 · 电脑手机同步':'写下后会自动保存'}</span><button type="button" className="text-button" disabled={!ready||saving||!draft||draft.conflict} onClick={onSave}>{draft?.error?'重试保存':'保存'}</button></div>
  {draft?.conflict&&<div className="cet-note-conflict" role="alert"><p>你的草稿还在上面。云端最新内容：</p><pre>{note?.text||'（空笔记）'}</pre><div className="cet-note-actions"><button type="button" className="text-button" disabled={saving} onClick={()=>onResolve('mine')}>保存我编辑的版本</button><button type="button" className="text-button" disabled={saving} onClick={()=>onResolve('remote')}>采用云端版本</button></div></div>}
 </details>;
}
