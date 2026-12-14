'use client';

import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,ChevronDown,Download,Headphones,Leaf,RotateCcw,Shuffle,Volume2,X} from 'lucide-react';
import {rootGroups,studyRootItems,translatedMeaningItems,rootItemMap,inStudyScope,matchesRootUnit,wordInFamily,wordInUnit,familyWords,wordBreakdowns,distractorsFor,sourceURL,EXAM_UNIT,examSource,courseRootIds,type RootItem} from '@/lib/roots-catalog';
import {filteredRoots,cramRootQueue,cramRootStats,focusedRootReviews,linkedRootReviews,weakRootItems,continueCramRound,continueShuffleRound,shuffleProgress,shuffleQueue,shuffleKey,rootsKey,rootsStateSchema,type RootSkill,type RootFilter,type RootsAction,type RootsSnapshot} from '@/lib/roots-learning';
import {recordingFor,hasRecording} from '@/lib/roots-audio';
import {createId} from '@/lib/id';
import {MeaningOrigin} from './meaning-origin';
import {readRootsWriteReply} from '@/lib/roots-transfer';

type View='families'|'study'|'weak'|'data';
type ReturnTo={view:View;unit:number;selected:string;revealedWords:string[];rootHidden:boolean;skill:RootSkill;kind:'root'|'word';search:string;scrollY:number;listTop:number;listLeft:number};
type Round={family?:string;shuffle?:{key:string;passId:string};ids:string[];index:number;skill:RootSkill;phase:'recall'|'answer';assisted:boolean;heard:boolean;choices:boolean;completed:number;mistakes:string[];returnTo?:ReturnTo;receipt?:{grade:number;due:string}};
const draftKey='roots-learning-draft:owner:v1';
const dateLabel=(iso:string)=>new Date(iso).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
function download(value:unknown){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='词根词缀备份-'+new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Shanghai'})+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function WordParts({item,unit}:{item:RootItem;unit:number}){
 const rows=wordBreakdowns(item,unit),family=item.families.map(id=>rootItemMap.get(id)?.term).join(' · ');
 if(!rows.length){const roots=item.families.map(id=>rootItemMap.get(id)).filter((r):r is RootItem=>!!r);if(!roots.length)return null;return <div className="rw-parts" aria-label="涉及的词根"><div className="rw-parts-row">{roots.map((root,n)=><span key={root.id} className="rw-part-wrap">{n>0&&<span className="rw-part-plus" aria-hidden>·</span>}<span className="rw-part is-root is-family"><b lang="en">{root.term}</b><small>{root.meaning}</small></span></span>)}</div><p className="rw-parts-caption">{item.sources.length?'课件构词练习中的词，未给逐段拆分；以上为所属词族':'期末词表中的词，未给逐段拆分；以上为它涉及的词根词缀（补充分组，非课件原文）'}</p></div>;}
 return <div className="rw-parts" aria-label="构词拆分">{rows.map((parts,r)=><div key={r} className="rw-parts-row">{parts.map((p,n)=>{const root=p.rootId?rootItemMap.get(p.rootId):undefined;const own=!!p.rootId&&item.families.includes(p.rootId);return <span key={n} className="rw-part-wrap">{n>0&&<span className="rw-part-plus" aria-hidden>+</span>}<span className={'rw-part'+(root?' is-root':'')+(own?' is-family':'')}><b lang="en">{p.text}</b><small>{root?root.meaning:p.supplement??p.gloss??'暂无释义'}</small><em>{root?(own?'本组词根':root.units.length?'Unit '+root.units.join('/'):'补充词根'):(p.gloss&&p.supplement?'课件注 '+p.gloss+' · ':'')+'补充释义'}</em></span></span>;})}</div>)}<p className="rw-parts-caption">按课件拆分；“补充释义”为课件未单列成分的说明，非课件原文。课件词族：{family}</p></div>;
}
function SourceDetails({item}:{item:RootItem}){const audio=recordingFor(item.id);return <details className="rw-source"><summary>出处与读音{item.exam?' · 期末词表':''}{item.note?' · 有学习提示':''}<ChevronDown size={13}/></summary>{item.note&&<p className="rw-note">{item.note}{item.reference&&<> <a href={item.reference} target="_blank" rel="noreferrer">核对来源 ↗</a></>}</p>}{item.translation&&<p>补充译文：{item.translation.text}<MeaningOrigin item={item}/>{item.translation.basis}{item.translation.reference&&<> · <a href={item.translation.reference} target="_blank" rel="noreferrer">核对词义 ↗</a></>}</p>}{item.exam&&<p>期末词表 · Unit {item.exam.units.join(' / ')} · 第 {item.exam.numbers.join('、')} 号<br/><span lang="en">{item.exam.term}</span>：{item.exam.meaning}{item.courseMeaning&&<><br/><span className="rw-muted">课件原文释义：{item.courseMeaning}</span></>}</p>}{item.sources.map((s,i)=><p key={i}>Unit {s.unit} · PPT 第 {s.page} 页{s.preview===null?'（隐藏页）':` / 飞书预览第 ${s.preview} 页`}<br/><span lang="en">{s.term}</span>{s.meaning&&<>：{s.meaning}</>}{s.quote&&<><br/><span className="rw-muted">{s.quote}</span></>}</p>)}{audio?<p>读音：<a href={audio.sourceUrl} target="_blank" rel="noreferrer">{audio.sourceName} · {audio.accent}</a>（{audio.headword}）{audio.note&&<><br/>{audio.note}</>}{audio.attribution&&<><br/>{audio.attribution} {audio.assetSourceUrl&&<a href={audio.assetSourceUrl} target="_blank" rel="noreferrer">录音原页</a>} {audio.licenseUrl&&<a href={audio.licenseUrl} target="_blank" rel="noreferrer">{audio.license}</a>}</>}</p>:<p>这一项暂缺可核对的录音，仍可练看词识义。</p>}<a href={sourceURL} target="_blank" rel="noreferrer">打开课程原页 ↗</a></details>;}

const modes:{kind:'root'|'word';skill:RootSkill}[]=[{kind:'root',skill:'reading'},{kind:'root',skill:'listening'},{kind:'word',skill:'reading'},{kind:'word',skill:'listening'}];
function K({k}:{k:string}){return <kbd className="rw-key" aria-hidden="true">{k}</kbd>;}
const shortcutHelp:[string,[string,string][]][]=[
 ['任何页面',[['?','打开或关闭这份快捷键说明'],['Tab / Shift+Tab','在按钮之间移动，Space 或 Enter 按下当前按钮']]],
 ['练习中',[['Space / Enter','揭晓中文；听辨时先播放录音'],['H','想不起来，给我选项'],['A–D 或 1–4','选择选项'],['1 / 2 / 3','没想起 / 回忆不完整 / 完整想起'],['Space / Enter','用过提示时：记下来，下次再认'],['P','播放或重播读音'],['S','跳过暂缺录音的听辨题'],['Enter','保存卡住时：立即重试'],['Esc','先到这里，结束本轮']]],
 ['切换页面',[['1 / 2 / 3 / 4','词族地图 / 回忆练习 / 还不熟悉 / 记录与来源'],['U / Shift+U','切换到下一个 / 上一个单元'],['/','搜索词根或例词（Esc 退出搜索框）']]],
 ['词族地图',[['↑ ↓ 或 J K','上一个 / 下一个词根'],['M','显示或隐藏词根释义'],['Space','展开或盖住全部例词中文'],['P','播放词根读音'],['Enter','从这组练 10 词'],['L','听辨 10 词'],['R / Shift+R','只练词根词缀 / 词根词缀听辨']]],
 ['回忆练习、还不熟悉',[['← →','切换练习内容'],['Enter','按反馈复习 / 复习 10 项'],['S','全部乱序再练']]],
];
export default function RootsNotebook({local}:{local:boolean}){
 const [snapshot,setSnapshot]=useState<RootsSnapshot|null>(null),[csrf,setCsrf]=useState(''),[view,setView]=useState<View>('families');
 const [unit,setUnit]=useState(EXAM_UNIT),[selected,setSelected]=useState('root-hemo'),[revealedWords,setRevealedWords]=useState<string[]>([]),[rootHidden,setRootHidden]=useState(false);
 const [skill,setSkill]=useState<RootSkill>('reading'),[kind,setKind]=useState<'root'|'word'>('root');
 const [round,setRound]=useState<Round|null>(null),[pending,setPending]=useState<RootsAction|null>(null),[conflict,setConflict]=useState(false),[busy,setBusy]=useState(false),[slowSave,setSlowSave]=useState(false);
 const [message,setMessage]=useState(''),[loaded,setLoaded]=useState(false),[speaking,setSpeaking]=useState(false);
 const [syncError,setSyncError]=useState(false),[syncedAt,setSyncedAt]=useState('');
 const [restore,setRestore]=useState<RootsSnapshot['state']|null>(null),[search,setSearch]=useState(''),[chosen,setChosen]=useState<string|null>(null),[help,setHelp]=useState(false);
 const keyNav=useRef(false),jumpWord=useRef<string|null>(null);
 const locked=useRef(false),audioToken=useRef(0),roundRef=useRef(round),csrfRef=useRef(csrf);
 const snapshotRef=useRef(snapshot),pendingRef=useRef(pending),refreshing=useRef(false),syncTick=useRef<()=>void>(()=>{});
 const verifiedAt=useRef(0),refreshFlight=useRef<Promise<RootsSnapshot>|null>(null);
 const player=useRef<HTMLAudioElement|null>(null),rootList=useRef<HTMLDivElement|null>(null),returnPosition=useRef<ReturnTo|null>(null);
 roundRef.current=round;csrfRef.current=csrf;pendingRef.current=pending;
 const group=rootGroups.find(g=>g.id===selected)??rootGroups[0],groupRoot=rootItemMap.get(group.id)!,words=familyWords(group.id,unit);
 const rawItem=round?rootItemMap.get(round.ids[round.index]):undefined;
 const item=rawItem&&inStudyScope(rawItem)?wordInFamily(wordInUnit(rawItem,unit),round?.family):undefined;
 const stats=snapshot?cramRootStats(snapshot.state,{unit,kind,skill}):null;
 const shuffle=snapshot?shuffleProgress(snapshot.state,{unit,kind,skill}):null;
 const rootListening=filteredRoots({unit,kind:'root',skill:'listening'}),wordListening=filteredRoots({unit,kind:'word',skill:'listening'});
 const query=search.trim().toLowerCase();
 const groups=rootGroups.filter(g=>matchesRootUnit(rootItemMap.get(g.id)!,unit)&&(!query||[g.form,g.meaning,...familyWords(g.id,unit).flatMap(w=>[w.term,w.meaning])].join(' ').toLowerCase().includes(query)));
 // In the exam scope, families follow the order in which the exam list first uses them.
 if(unit===EXAM_UNIT){const first=(id:string)=>Math.min(...familyWords(id,unit).flatMap(w=>w.exam?.numbers??[]),9999);groups.sort((a,b)=>first(a.id)-first(b.id));}
 // Matching example words are listed by themselves so a word search shows the word, not only its root.
 const wordHits=query?filteredRoots({unit,kind:'word',skill:'reading'}).filter(w=>w.term.toLowerCase().includes(query)||w.meaning.toLowerCase().includes(query)).sort((a,b)=>Number(!a.term.toLowerCase().startsWith(query))-Number(!b.term.toLowerCase().startsWith(query))||a.term.localeCompare(b.term)).slice(0,8).map(w=>({word:w,group:rootGroups.find(g=>w.families.includes(g.id)&&familyWords(g.id,unit).some(x=>x.id===w.id))??rootGroups.find(g=>w.families.includes(g.id))})).filter((h):h is {word:RootItem;group:typeof rootGroups[number]}=>!!h.group):[];

 function acceptSnapshot(next:RootsSnapshot){
  if(!snapshotRef.current||next.revision>=snapshotRef.current.revision){
   if(!snapshotRef.current||next.revision>snapshotRef.current.revision){snapshotRef.current=next;setSnapshot(next);}
   verifiedAt.current=Date.now();setSyncError(false);setSyncedAt(new Date().toISOString());
  }
  return snapshotRef.current!;
 }
 function refresh():Promise<RootsSnapshot>{
  if(refreshFlight.current)return refreshFlight.current;
  const requestedRevision=snapshotRef.current?.revision;
  const request=(async()=>{try{
   const res=await fetch('/api/roots'+(requestedRevision===undefined?'':'?revision='+requestedRevision),{cache:'no-store',signal:AbortSignal.timeout(12000)});
   const data=await res.json() as {revision:number;state?:unknown;unchanged?:boolean;csrf?:string;error?:string};
   if(!res.ok)throw Error(data.error);
   if(!Number.isSafeInteger(data.revision)||data.revision<0)throw Error('学习记录版本无效，请重试。');
   if(data.csrf){csrfRef.current=data.csrf;setCsrf(data.csrf);}
   if(data.unchanged){
    const current=snapshotRef.current;
    if(!current||data.revision!==requestedRevision||data.revision>current.revision)throw Error('无法核对学习记录，请重试。');
    // A slower poll must not roll back or renew an older snapshot after a save.
    return data.revision===current.revision?acceptSnapshot(current):current;
   }
   return acceptSnapshot({revision:data.revision,state:rootsStateSchema.parse(data.state)});
  }catch(e){verifiedAt.current=0;setSyncError(true);throw e;}})();
  refreshFlight.current=request;
  const clear=()=>{if(refreshFlight.current===request)refreshFlight.current=null;};void request.then(clear,clear);
  return request;
 }
 useEffect(()=>{
  let live=true;
  refresh().catch(e=>setMessage(e.message)).finally(()=>{if(live)setLoaded(true);});
  try{const raw=localStorage.getItem(draftKey);if(raw){const d=JSON.parse(raw);if(d.round&&Array.isArray(d.round.ids)&&d.round.ids.length<=300&&d.round.ids.every((id:unknown)=>typeof id==='string'&&rootItemMap.has(id))&&Number.isInteger(d.round.index)&&d.round.index>=0&&['reading','listening'].includes(d.round.skill)&&['learn','recall','answer'].includes(d.round.phase)){const exposed=d.round.phase==='learn';setRound({...d.round,phase:exposed?'recall':d.round.phase,assisted:exposed||d.round.assisted,heard:false});setView('study');if(exposed)setMessage('这一题在旧版已显示过答案，本次会作为提示后的练习记录。');}if(d.pending){setPending(d.pending);setMessage('本轮有未确认保存的操作，请重试同步。');}}}catch{setMessage('浏览器草稿无法读取，已保存的学习记录不受影响。');}
  return()=>{live=false;audioToken.current++;player.current?.pause();};
 },[]);
 useEffect(()=>{if(!(busy&&pending)){setSlowSave(false);return;}const t=window.setTimeout(()=>setSlowSave(true),2500);return()=>clearTimeout(t);},[busy,pending]);
 syncTick.current=()=>{if(!loaded||document.visibilityState==='hidden'||locked.current||refreshing.current)return;if(pendingRef.current){if(!conflict&&pendingRef.current.type!=='restore')void commit(pendingRef.current);return;}refreshing.current=true;void refresh().catch(()=>{}).finally(()=>{refreshing.current=false;});};
 useEffect(()=>{const sync=()=>syncTick.current(),timer=window.setInterval(sync,5000);window.addEventListener('focus',sync);window.addEventListener('online',sync);document.addEventListener('visibilitychange',sync);return()=>{clearInterval(timer);window.removeEventListener('focus',sync);window.removeEventListener('online',sync);document.removeEventListener('visibilitychange',sync);};},[]);
 useEffect(()=>{if(!loaded)return;try{if(round||pending)localStorage.setItem(draftKey,JSON.stringify({round,pending}));else localStorage.removeItem(draftKey);}catch{setMessage('浏览器暂存失败；未同步时请勿关闭本页。');}},[round,pending,loaded]);
 useEffect(()=>{if(round||!returnPosition.current)return;const back=returnPosition.current;returnPosition.current=null;window.scrollTo({top:back.scrollY,behavior:'instant'});rootList.current?.scrollTo({top:back.listTop,left:back.listLeft,behavior:'instant'});},[round,view]);
 function stopAudio(){audioToken.current++;player.current?.pause();player.current=null;setSpeaking(false);}
 function speak(target:RootItem,training=false){
  const recording=recordingFor(target.id);if(!recording){setMessage('这一项暂缺可核对的录音，可以先练看词识义。');return;}
  stopAudio();const token=audioToken.current,audio=new Audio(recording.src);player.current=audio;
  if(training)setRound(r=>r?{...r,heard:false}:r);setSpeaking(true);
  audio.onended=()=>{if(token!==audioToken.current)return;setSpeaking(false);if(training)setRound(r=>r?{...r,heard:true}:r);};
  const failed=()=>{if(token!==audioToken.current)return;setSpeaking(false);if(training)setRound(r=>r?{...r,heard:false}:r);setMessage('录音没有播放完成，请重播；本次尚未记为听辨。');};
  audio.onerror=failed;void audio.play().catch(failed);
 }
 function chooseGroup(id:string){stopAudio();setSelected(id);setRootHidden(false);setRevealedWords([]);setView('families');setSearch('');}
 function selectUnit(n:number){setUnit(n);const next=rootGroups.find(g=>matchesRootUnit(rootItemMap.get(g.id)!,n));if(next){setSelected(next.id);setRootHidden(false);setRevealedWords([]);}}
 async function start(filter:RootFilter,preferredIds:string[]=[],family?:string){
  if(!snapshot||pending||busy)return;
  if(locked.current)return;locked.current=true;setBusy(true);let latest:RootsSnapshot;
  try{latest=await refresh();}catch{setMessage('暂时无法核对最新进度，连接恢复后再开始。');return;}finally{locked.current=false;setBusy(false);}
  stopAudio();const mode=filter.skill,unique=cramRootQueue(latest.state,filter,10,{preferredIds}).map(i=>i.id);
  if(!unique.length){const stats=cramRootStats(latest.state,filter);setMessage(stats.remaining?'这些题刚刚练过，先换个范围，或稍后再来。':stats.waitingConsolidation?'已完整回忆，巩固题稍后再出现。可以先练其他内容。':'这一范围已完成回忆和间隔巩固，可以换个范围继续。');return;}
  const returnTo:ReturnTo={view,unit,selected,revealedWords:[...revealedWords],rootHidden,skill,kind,search,scrollY:window.scrollY,listTop:rootList.current?.scrollTop??0,listLeft:rootList.current?.scrollLeft??0};
  setChosen(null);setMessage('');setSkill(mode);setRound({family,ids:unique,index:0,skill:mode,phase:'recall',assisted:false,heard:false,choices:false,completed:0,mistakes:[],returnTo});setView('study');window.scrollTo({top:0,behavior:'instant'});
 }
 function startShuffle(){if(!snapshot||pending||busy)return;void commit({type:'shuffle-start',id:createId(),revision:snapshot.revision,filter:{unit:unit as -1|0|1|2|3|4|5|6|56|99,kind,skill}});}
 function openShuffle(next:RootsSnapshot,filter:Extract<RootsAction,{type:'shuffle-start'}>['filter']){
  const progress=shuffleProgress(next.state,filter);if(!progress.pass||!progress.remaining.length){setMessage('这一遍已完整想起，可以重新开始一遍乱序。');return;}
  const ids=shuffleQueue(next.state,filter);if(!ids.length){setMessage('待重练的题刚刚练过。先练其他内容，隔 5 个不同题目或两分钟后再来。');return;}
  const returnTo:ReturnTo={view,unit,selected,revealedWords:[...revealedWords],rootHidden,skill,kind,search,scrollY:window.scrollY,listTop:rootList.current?.scrollTop??0,listLeft:rootList.current?.scrollLeft??0};
  stopAudio();setChosen(null);setMessage('');setSkill(filter.skill);setKind(filter.kind);setUnit(filter.unit);
  setRound({shuffle:{key:shuffleKey(filter),passId:progress.pass.id},ids,index:0,skill:filter.skill,phase:'recall',assisted:false,heard:false,choices:false,completed:0,mistakes:[],returnTo});setView('study');window.scrollTo({top:0,behavior:'instant'});
 }
 function startToday(){void start({unit,kind,skill});}
 function startRoots(mode:RootSkill='reading'){void start({unit,kind:'root',skill:mode});}
 function startFamily(mode:RootSkill){void start({unit,kind:'word',skill:mode,family:group.id},words.map(i=>i.id),group.id);}
 async function commit(action:RootsAction){
  if(locked.current)return;locked.current=true;pendingRef.current=action;setBusy(true);setPending(action);setMessage('');
  try{localStorage.setItem(draftKey,JSON.stringify({round:roundRef.current,pending:action}));}catch{setMessage('本次输入无法在浏览器暂存，保存完成前请勿关闭。');}
  try{
   const r=await fetch('/api/roots',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrfRef.current,'X-Roots-Response':'delta'},body:JSON.stringify(action),signal:AbortSignal.timeout(12000)}),data=await r.json() as {revision:number;state?:unknown;error?:string;rebased?:boolean};
   if(!r.ok){setConflict(r.status===409);throw Error(data.error??'保存失败');}
   const received=readRootsWriteReply(data,snapshotRef.current),next=received?acceptSnapshot(received):await refresh();
   if(action.type==='review'&&!next.state.events.some(e=>e.id===action.id)){setConflict(true);throw Error('本次回答后的进度已被另一台设备替换，请核对最新记录后重试。');}
   pendingRef.current=null;setPending(null);setConflict(false);
   if(data.rebased)setMessage('另一台设备也练了这一项，两次回答均已保存，已按最新反馈更新突击队列。');
   if(action.type==='review'){
    const saved=next.state.events.find(e=>e.id===action.id)!,current=roundRef.current;
    // Advance only after the server confirms this exact answer, including an
    // idempotent retry after a lost response. Never advance a different item.
    if(current&&current.ids[current.index]===action.itemId&&current.skill===action.skill&&!current.receipt){
     advanceRound({...current,completed:current.completed+1,mistakes:saved.grade<=2?[...new Set([...current.mistakes,action.itemId])]:current.mistakes},next);
    }
   }else if(action.type==='shuffle-start'){openShuffle(next,action.filter);}else{setRestore(null);setRound(null);setMessage('备份已恢复。恢复前的数据库已自动留存。');}
  }catch(e){setSyncError(true);const timedOut=e instanceof DOMException&&(e.name==='TimeoutError'||e.name==='AbortError');
   setMessage(timedOut?'网络较慢，这次回答还没确认保存。已保留，正在自动重试…':e instanceof TypeError?'学习服务暂时断开。本次输入已保留，连接恢复后会自动重试。':e instanceof Error?e.message:'尚未同步，连接恢复后会自动重试。');
   // A lost or slow reply is retried with the same id, which the server treats as idempotent.
   if((timedOut||e instanceof TypeError)&&pendingRef.current?.type==='review')window.setTimeout(()=>syncTick.current(),1500);}
  finally{locked.current=false;setBusy(false);}
 }
 async function reconcile(){
  try{const latest=await refresh();if(!pending)return;
   if(latest.state.events.some(e=>e.id===pending.id)||latest.state.operations.includes(pending.id)){await commit(pending);return;}
   if(pending.type!=='restore'){
    await commit(pending);
   }else{setPending(null);setConflict(false);setMessage('已载入最新进度。请再次核对恢复预览，然后确认恢复。');}
  }catch(e){setMessage(e instanceof Error?e.message:'无法连接学习服务');}
 }
 function grade(n:number){const current=roundRef.current,latest=snapshotRef.current;if(!latest||!current||current.phase!=='answer'||current.receipt||pendingRef.current||locked.current||(current.skill==='listening'&&!current.heard))return;const itemId=current.ids[current.index];if(!rootItemMap.has(itemId))return;void commit({type:'review',id:createId(),revision:latest.revision,itemId,skill:current.skill,grade:n,assisted:current.assisted,heard:current.heard,cardVersion:latest.state.cards[rootsKey(itemId,current.skill)]?.version??0});}
 function reveal(){if(!round||pending||busy||(round.skill==='listening'&&!round.heard))return;setRound({...round,phase:'answer'});}
 async function next(){if(!round||!snapshot||pending||locked.current)return;if(round.index+1>=round.ids.length){leave(true);return;}
  // The successful save already returned the newest shared history. Reuse it
  // within the existing five-second sync window instead of downloading twice.
  const age=Date.now()-verifiedAt.current;let latest=snapshotRef.current!;
  if(!latest||syncError||age<0||age>=5000){locked.current=true;setBusy(true);try{latest=await refresh();}catch{setMessage('暂时无法核对另一台设备的进度，连接恢复后继续。');return;}finally{locked.current=false;setBusy(false);}}
  advanceRound(round,latest);}
 function advanceRound(current:Round,latest:RootsSnapshot){
  if(current.index+1>=current.ids.length){finishRound(current,true);return;}
  const tail=current.ids.slice(current.index+1),remaining=remainingInRound(current,tail,latest.state,true);
  if(!remaining.length){finishRound(current,true);setMessage(`这一轮完成 ${current.completed} 项，其余内容已完成或刚刚练过，已返回刚才的位置。`);return;}
  stopAudio();const index=current.index+1;setChosen(null);
  const upcoming:Round={...current,ids:[...current.ids.slice(0,index),...remaining],index,phase:'recall',heard:false,assisted:false,choices:false,receipt:undefined};
  roundRef.current=upcoming;setRound(upcoming);if(remaining.length<tail.length)setMessage('已跳过已完成或刚练过的内容。');
 }
 function finishRound(current:Round|null,completed=false){stopAudio();const back=current?.returnTo;roundRef.current=null;setRound(null);if(back){setView(back.view);setUnit(back.unit);setSelected(back.selected);setRevealedWords(back.revealedWords);setRootHidden(back.rootHidden);setSkill(back.skill);setKind(back.kind);setSearch(back.search);returnPosition.current=back;}else{setView('study');if(current){setSkill(current.skill);setKind(current.ids.every(id=>rootItemMap.get(id)?.kind==='root')?'root':'word');}}if(completed)setMessage(`这一轮完成 ${current?.completed??0} 项，已返回刚才的位置。`);}
 function leave(completed=false){if(pendingRef.current||locked.current){setMessage('先保存本次操作，再结束练习。');return;}finishRound(roundRef.current,completed);}
 useEffect(()=>{
  // Older tabs may have saved an already-graded receipt while waiting for
  // “next”. Resume it without submitting or counting the answer again.
  if(loaded&&snapshot&&round?.receipt&&roundRef.current===round&&!pending&&!busy)advanceRound(round,snapshot);
 },[loaded,snapshot,round,pending,busy]);
 useEffect(()=>{
  if(!snapshot||!round||round.phase!=='recall'||round.choices||round.heard||round.receipt||pending||busy||speaking)return;
  const tail=round.ids.slice(round.index),remaining=remainingInRound(round,tail,snapshot.state);
  if(remaining[0]===tail[0])return;
  if(!remaining.length){leave();setMessage('本轮剩余内容已完成或刚刚练过，先返回刚才的位置。');return;}
  setRound({...round,ids:[...round.ids.slice(0,round.index),...remaining]});setMessage('已跳过已完成或刚练过的题目。');
 },[snapshot,round,pending,busy,speaking]);
 function openWord(wordId:string,groupId:string){stopAudio();setSelected(groupId);setRootHidden(false);setRevealedWords([wordId]);setView('families');setSearch('');jumpWord.current=wordId;}
 useEffect(()=>{const id=jumpWord.current;if(!id)return;jumpWord.current=null;const row=document.querySelector<HTMLElement>(`[data-word="${CSS.escape(id)}"]`);row?.scrollIntoView({block:'center'});row?.querySelector<HTMLElement>('.rw-word-toggle')?.focus({preventScroll:true});},[selected,revealedWords,view]);
 function selectGroup(id:string){stopAudio();setSelected(id);setRootHidden(false);setRevealedWords([]);}
 useEffect(()=>{if(!keyNav.current)return;keyNav.current=false;rootList.current?.querySelector('.is-selected')?.scrollIntoView({block:'nearest',inline:'nearest'});},[selected]);
 // Every action on the page can be done from the keyboard. Shortcuts never fire
 // while typing in a field, and Space/Enter on a focused control keep their
 // native meaning so Tab navigation still works as expected.
 useEffect(()=>{const handle=(e:KeyboardEvent)=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target instanceof HTMLElement?e.target:null;
  if(t?.closest('input,select,textarea,[contenteditable="true"]')){if(e.key==='Escape'&&t instanceof HTMLInputElement&&t.type!=='file')t.blur();return;}
  const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(k==='?'||(k==='/'&&e.shiftKey)){e.preventDefault();setHelp(h=>!h);return;}
  if(help){if(k==='Escape'){e.preventDefault();setHelp(false);}return;}
  const move=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','j','k'].includes(k);
  if(e.repeat&&!move)return;
  if(k==='Escape'&&!inPractice&&t?.closest('button,a,summary')){t.blur();return;}
  if((k===' '||k==='Enter')&&t?.closest('button,a,summary,label'))return;
  const act=(f:()=>void)=>{e.preventDefault();f();};
  if(!loaded||!snapshot)return;
  if(inPractice&&round){
   if(pending){if(k==='Enter'&&!busy)act(()=>void(conflict?reconcile():commit(pending)));return;}
   if(busy)return;
   if(k==='Escape')return act(()=>leave());
   if(!item){if(k===' '||k==='Enter')act(()=>leave(true));return;}
   const canAudio=hasRecording(item.id),listening=round.skill==='listening';
   if(k==='p'){if(canAudio)act(()=>speak(item,listening));return;}
   if(round.receipt){if(k===' '||k==='Enter')act(()=>void next());return;}
   if(round.phase==='recall'){
    if(listening&&!canAudio){if(k==='s'||k===' '||k==='Enter')act(()=>void next());return;}
    if(listening&&!round.heard){if((k===' '||k==='Enter')&&!speaking)act(()=>speak(item,true));return;}
    if(k===' '||k==='Enter')return act(reveal);
    if(k==='h'&&!round.choices)return act(()=>setRound({...round,assisted:true,choices:true}));
    const n=round.choices?Math.max('abcd'.indexOf(k),'1234'.indexOf(k)):-1;
    if(n>=0&&options[n]){const o=options[n];act(()=>{setChosen(o.id);setRound({...round,assisted:true,phase:'answer'});});}
    return;
   }
   if(listening&&!round.heard)return;
   if(round.assisted){if(k==='1'||k===' '||k==='Enter')act(()=>grade(1));return;}
   if(['1','2','3'].includes(k))act(()=>grade(Number(k)));
   return;
  }
  const views:View[]=['families','study','weak','data'];
  if(['1','2','3','4'].includes(k))return act(()=>{stopAudio();setView(views[Number(k)-1]);});
  if(k==='u')return act(()=>{const list=[EXAM_UNIT,-1,56,1,2,3,4,5,6,0],i=Math.max(0,list.indexOf(unit));selectUnit(list[(i+(e.shiftKey?list.length-1:1))%list.length]);});
  if(k==='/'){const box=document.querySelector<HTMLInputElement>('.rw-search input');if(box&&box.offsetParent)act(()=>box.focus());return;}
  if((k==='ArrowDown'||k==='ArrowUp')&&t?.closest('.rw-word-hits,.rw-root-list')){const list=[...document.querySelectorAll<HTMLElement>('.rw-word-hits button,.rw-root-list button')],i=list.indexOf(t.closest('button')!);if(i<0)return;e.preventDefault();if(k==='ArrowUp'&&i===0)document.querySelector<HTMLElement>('.rw-search input')?.focus();else list[Math.min(list.length-1,i+(k==='ArrowDown'?1:-1))]?.focus();return;}
  if(view==='families'){
   if(move){if(!groups.length)return;const i=groups.findIndex(g=>g.id===selected),d=['ArrowDown','ArrowRight','j'].includes(k)?1:-1,nx=groups[i<0?0:Math.min(groups.length-1,Math.max(0,i+d))];keyNav.current=true;return act(()=>selectGroup(nx.id));}
   if(k==='m')return act(()=>setRootHidden(h=>!h));
   if(k===' ')return act(()=>setRevealedWords(revealedWords.length===words.length?[]:words.map(w=>w.id)));
   if(k==='p'){if(hasRecording(group.id))act(()=>speak(groupRoot));return;}
   if(pending||busy)return;
   if(k==='Enter'&&words.length)return act(()=>startFamily('reading'));
   if(k==='l'&&words.some(w=>hasRecording(w.id)))return act(()=>startFamily('listening'));
   if(k==='r'){if(e.shiftKey){if(rootListening.length)act(()=>startRoots('listening'));}else act(()=>startRoots('reading'));}
   return;
  }
  if(view==='study'||view==='weak'){
   if(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown'){
    const usable=modes.filter(m=>view==='weak'||(m.skill==='reading'||(m.kind==='root'?rootListening.length:wordListening.length)>0));
    const i=usable.findIndex(m=>m.kind===kind&&m.skill===skill),d=k==='ArrowRight'||k==='ArrowDown'?1:-1,m=usable[((i<0?0:i+d)+usable.length)%usable.length];
    return act(()=>{setKind(m.kind);setSkill(m.skill);});
   }
   if(pending||busy)return;
   if(view==='study'){
    if(k==='Enter'&&(stats?.remaining||stats?.consolidation))return act(startToday);
    if(k==='s'&&stats?.total)return act(startShuffle);
   }else if(k==='Enter'&&weak.length)return act(()=>void start({unit,kind,skill}));
  }
 };window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle);});


 const options=item?distractorsFor(item,unit).sort((a,b)=>hash(item.id+a.id)-hash(item.id+b.id)).slice(0,3).concat(item).sort((a,b)=>hash(a.id+item.id)-hash(b.id+item.id)):[];
 const weak=snapshot?weakRootItems(snapshot.state,skill,unit,kind):[];
 const linked=snapshot?linkedRootReviews(snapshot.state,skill):{};
 const linkedReading=snapshot?linkedRootReviews(snapshot.state,'reading'):{};
 const focused=snapshot?focusedRootReviews(snapshot.state,skill):new Set<string>();
 const focusReadingCount=snapshot?filteredRoots({unit,kind:'root',skill:'reading'}).filter(i=>focusedRootReviews(snapshot.state,'reading').has(i.id)).length:0;
 const linkedReadingCount=filteredRoots({unit,kind:'root',skill:'reading'}).filter(i=>linkedReading[i.id]).length;
 const roundRoots=round?.ids.every(id=>rootItemMap.get(id)?.kind==='root');
 const inPractice=view==='study'&&!!round;

 return <main className={'roots-workspace'+(inPractice?' rw-practicing':'')}>
  <header className="rw-header"><a href="/" className="rw-brand"><Leaf size={21}/><span>拾词<span className="rw-brand-divider">/</span><b>词根词缀</b></span></a><span className="rw-saving" role="status" title={syncedAt?'最近同步：'+dateLabel(syncedAt):undefined}><i className={pending||syncError?'rw-unsynced':''}/>{busy?'同步中':pending?'未同步':syncError?'连接中断':local?'本机保存':'已同步'}</span></header>
  {help&&<div className="rw-help-backdrop" onClick={()=>setHelp(false)}><section className="rw-help" role="dialog" aria-modal="true" aria-label="键盘快捷键" onClick={e=>e.stopPropagation()}><div className="rw-help-head"><h2>只用键盘也能练</h2><button autoFocus onClick={()=>setHelp(false)} aria-label="关闭快捷键说明"><X size={18}/><K k="Esc"/></button></div>{shortcutHelp.map(([title,rows])=><div key={title} className="rw-help-group"><h3>{title}</h3><dl>{rows.map(([key,what],n)=><div key={n}><dt>{key.split(' ').map((part,j,all)=>all.length>1&&['/','或','·'].includes(part)?<span key={j}> {part} </span>:<kbd key={j}>{part}</kbd>)}</dt><dd>{what}</dd></div>)}</dl></div>)}<p className="rw-muted rw-small">在搜索框或下拉框里输入时，快捷键暂停，按 Esc 或 Tab 离开即可。</p></section></div>}
  {message&&<div className="rw-message" role="status"><span>{message}</span>{pending?<button onClick={()=>void(conflict?reconcile():commit(pending))} disabled={busy}>{conflict?'核对最新进度':'重试保存'}</button>:<button aria-label="关闭提示" onClick={()=>setMessage('')}><X size={16}/></button>}</div>}
  {!loaded||!snapshot?<section className="rw-empty"><h1>{!loaded?'正在打开词根笔记…':'学习服务还没连上'}</h1>{loaded&&<button onClick={()=>refresh().catch(e=>setMessage(e.message))}>重新连接</button>}</section>:
  inPractice?<section className="rw-practice" aria-label="词根词缀练习">
   <div className="rw-practice-top"><button onClick={()=>leave()} disabled={!!pending||busy}><X size={19}/><span>先到这里</span><K k="Esc"/></button><span>{round.shuffle?'乱序 · ':''}{round.skill==='listening'?(roundRoots?'词根词缀听辨':'听音识义'):roundRoots?'词根词缀识义':round.ids.every(id=>rootItemMap.get(id)?.kind==='word')?'单词识义':'看词识义'} <span className="rw-muted">/ {Math.min(round.index+1,round.ids.length)} · {round.ids.length}</span></span></div>
   <div className="rw-progress" aria-label={`已完成 ${round.completed} 次`}><span style={{width:Math.min(100,round.index/round.ids.length*100)+'%'}}/></div>
   {!item?<div className="rw-finish"><span className="rw-eyebrow">THIS ROUND, DONE.</span><h1>这一轮，先到这里。</h1><p>完成 {round.completed} 次练习。</p><button className="rw-primary" onClick={()=>leave(true)}>返回上一页 <ArrowRight size={18}/><K k="Enter"/></button></div>:
   <div className="rw-question" key={item.id+round.index}>
    <span className="rw-eyebrow">{round.phase==='answer'?'MAKE THE CONNECTION.':'WHAT DOES IT MEAN?'}</span>
    {round.skill==='listening'&&round.phase==='recall'?<><button className={'rw-listen-orb'+(speaking?' is-speaking':'')} onClick={()=>speak(item,true)} aria-label="播放读音" disabled={!hasRecording(item.id)||!!pending}><Volume2 size={42}/></button><p className="rw-muted rw-key-line" aria-hidden="true">{round.heard?<>按 <K k="P"/> 重播</>:<>按 <K k="Space"/> 播放</>}</p><h1 className="rw-listen-title">听到了什么？</h1><p className="rw-muted">先想中文，不用拼写。{round.heard?' 可以重播。':' 播放完成后再揭晓。'}</p>{!hasRecording(item.id)&&<><p className="rw-muted">这一项暂缺可核对的录音，不计听辨。</p><button className="rw-text-button" onClick={next}>跳过这一项<K k="S"/></button></>}</>:
    <><p className="rw-question-meta">{item.units.length?'Unit '+[...item.units].sort().join(' / '):'补充词根'} · {item.kind==='root'?'词根词缀':'例词'}{item.exam&&' · 期末词表'}</p><h1 lang="en" className="rw-term">{item.term}<button className="rw-audio" onClick={()=>speak(item,round.skill==='listening')} aria-label="播放读音" disabled={!hasRecording(item.id)}><Volume2 size={21}/></button></h1></>}
    {round.phase==='recall'?<>
     {round.skill==='reading'&&<p className="rw-muted">{item.kind==='root'?'这个词根或词缀是什么意思？':'这个单词是什么意思？'}先在心里想，再揭晓。</p>}
     {round.choices&&<div className="rw-options" aria-label="中文释义选项">{options.map((o,n)=><button key={o.id} disabled={!!pending} onClick={()=>{setChosen(o.id);setRound({...round,assisted:true,phase:'answer'});}}><span>{'ABCD'[n]}</span><span className="rw-option-meaning">{o.meaning}<MeaningOrigin item={o}/></span></button>)}</div>}
     <div className="rw-recall-actions"><button className="rw-primary" disabled={!!pending||busy||(round.skill==='listening'&&!round.heard)} onClick={reveal}>揭晓中文 <ArrowRight size={18}/><K k="Space"/></button>{!round.choices&&<button className="rw-text-button" disabled={!!pending||busy||(round.skill==='listening'&&!round.heard)} onClick={()=>setRound({...round,assisted:true,choices:true})}>想不起来，给我选项<K k="H"/></button>}</div>
    </>:
    <><p className="rw-definition">{item.meaning}<MeaningOrigin item={item}/></p>{item.courseMeaning&&<p className="rw-course-meaning">课件原文：{item.courseMeaning}</p>}{chosen&&<p className={chosen===item.id?'rw-good':'rw-correct'}>{chosen===item.id?'选对了。下一次试着不看选项想起它。':'这次记住这个意思就好，后面还会再遇到。'}</p>}
     {item.kind==='word'&&<WordParts item={item} unit={unit}/>}
     {item.kind==='root'&&<p className="rw-family-hint" lang="en">{familyWords(item.id,unit).slice(0,3).map(w=>w.term).join(' · ')}</p>}
     <SourceDetails item={item}/>
     {round.receipt?<p className="rw-muted" role="status">已同步，正在进入下一题…</p>:pending?.type==='review'?<p className="rw-card-saving" role="status">{busy?(slowSave?'网络有点慢，还在保存这次回答，不会丢失…':'正在保存…'):conflict?'这次回答需要先核对最新进度。':'这次回答还没确认保存，正在自动重试…'}{!busy&&<button className="rw-text-button" onClick={()=>void(conflict?reconcile():commit(pending))}>{conflict?'核对最新进度':'立即重试'}<K k="Enter"/></button>}</p>:
     <><p className="rw-grade-caption">{round.assisted?'这次用过提示，先记为需要再练。':'揭晓前，你想起来了吗？'}</p><div className="rw-grades">{(round.assisted?[1]:[1,2,3]).map(n=><button key={n} className={n===3?'rw-primary':''} disabled={busy||!!pending||(round.skill==='listening'&&!round.heard)} onClick={()=>grade(n)}><span>{round.assisted?'记下来，下次再认':['没想起','回忆不完整','完整想起'][n-1]}</span><kbd>{round.assisted?'1 / Space':n}</kbd></button>)}</div>{round.skill==='listening'&&!round.heard&&<p className="rw-muted">刷新或播放中断后，需要重新播放一次再记录。</p>}</>}
    </>}
   </div>}
  </section>:
  <><nav className="rw-nav" aria-label="词根学习导航">{([['families','词族地图'],['study','回忆练习'],['weak','还不熟悉'],['data','记录与来源']] as [View,string][]).map(([key,label],i)=><button key={key} aria-current={view===key?'page':undefined} onClick={()=>{stopAudio();setView(key);}}>{label}{key==='weak'&&weak.length>0&&<span>{weak.length}</span>}<K k={String(i+1)}/></button>)}<button className="rw-help-button" onClick={()=>setHelp(true)} aria-label="键盘快捷键"><K k="?"/>快捷键</button></nav>
  <div className="rw-layout"><aside className="rw-sidebar"><label className="rw-eyebrow" htmlFor="rw-unit">YOUR COURSE</label><select id="rw-unit" aria-label="选择单元" value={unit} onChange={e=>selectUnit(Number(e.target.value))}><option value={EXAM_UNIT}>期末词表 · 第 1–6 单元</option><option value={-1}>重点 · 易混器官词根</option><option value={56}>Unit 5–6 · 本次学习</option><option value={1}>Unit 1</option><option value={2}>Unit 2</option><option value={3}>Unit 3 · 神经与脑</option><option value={4}>Unit 4 · 肿瘤与治疗</option><option value={5}>Unit 5 · 再生医学</option><option value={6}>Unit 6 · 基因组与精准医疗</option><option value={0}>全部内容</option></select><div className="rw-course-count"><span><b>{filteredRoots({unit,kind:'root',skill:'reading'}).length}</b> 词根词缀</span><span><b>{filteredRoots({unit,kind:'word',skill:'reading'}).length}</b> 例词</span></div>
   <label className="rw-search"><span className="sr-only">搜索词根或例词</span><input placeholder="找一个词根或例词…" value={search} onChange={e=>{setSearch(e.target.value);setView('families');}} onKeyDown={e=>{if(e.nativeEvent.isComposing)return;if(e.key==='Enter'){e.preventDefault();if(wordHits[0])openWord(wordHits[0].word.id,wordHits[0].group.id);else if(groups[0])chooseGroup(groups[0].id);}else if(e.key==='ArrowDown'){e.preventDefault();document.querySelector<HTMLElement>('.rw-word-hits button, .rw-root-list button')?.focus();}}}/></label>
   {wordHits.length>0&&<div className="rw-word-hits" aria-label="匹配的例词"><span className="rw-eyebrow">例词</span>{wordHits.map(h=><button key={h.word.id} onClick={()=>openWord(h.word.id,h.group.id)}><span lang="en">{h.word.term}</span><small>{h.word.meaning} · <span lang="en">{h.group.form}</span></small></button>)}{query&&groups.length>0&&<span className="rw-eyebrow">词根词缀</span>}</div>}
   <div className="rw-root-list" ref={rootList} aria-label="词根词缀列表">{groups.map(g=><button key={g.id} className={selected===g.id?'is-selected':''} onClick={()=>chooseGroup(g.id)}><span lang="en">{g.form}</span><small>{g.kind}</small></button>)}{!groups.length&&<p className="rw-muted">没有匹配项</p>}</div>
   <a className="rw-back" href="/"><ArrowLeft size={14}/> 回到原背词页</a>
  </aside><section className="rw-main">
   {view==='families'?<>
    <div className="rw-section-heading"><span className="rw-eyebrow">{unit===EXAM_UNIT?'WORD FAMILY / 期末词表':unit===56?'WORD FAMILY / UNIT 5–6':unit>=1&&unit<=6?'WORD FAMILY / UNIT '+unit:group.unit?'WORD FAMILY / UNIT '+group.unit:'SUPPLEMENT / 重点词根'}</span><div className="rw-section-actions"><button className="rw-text-button" disabled={!!pending} onClick={()=>startRoots('reading')}>只练词根词缀 <ArrowRight size={15}/><K k="R"/></button><button className="rw-text-button" disabled={!!pending||!rootListening.length} onClick={()=>startRoots('listening')}><Headphones size={15}/> 词根词缀听辨<K k="⇧R"/></button></div></div>
    <div className="rw-root-title"><span className="rw-stem" lang="en">{group.form}<button className="rw-audio" aria-label="播放词根读音" disabled={!hasRecording(group.id)} onClick={()=>speak(groupRoot)}><Volume2 size={21}/></button></span><div><span className="rw-muted">{group.kind}</span><button className={'rw-root-meaning'+(rootHidden?' is-hidden':'')} onClick={()=>setRootHidden(!rootHidden)} aria-label="显示或隐藏词根释义">{rootHidden?'点开中文释义':group.meaning}<K k="M"/></button></div></div>
    <p className="rw-family-intro">先抓住这一小段，再认出它的例词。点一下单词，看看中文。<span className="rw-key-line" aria-hidden="true"> 键盘：<K k="↑"/><K k="↓"/> 换词根，<K k="Space"/> 展开中文，<K k="P"/> 读音</span></p>
    <div className="rw-word-list">{words.map((w,i)=><div className="rw-word-row" key={w.id} data-word={w.id}><span className="rw-word-index">{String(i+1).padStart(2,'0')}</span><button className="rw-word-toggle" onClick={()=>setRevealedWords(v=>v.includes(w.id)?v.filter(id=>id!==w.id):[...v,w.id])} aria-expanded={revealedWords.includes(w.id)}><span className="rw-word-term" lang="en">{highlight(w.term,group.form)}{w.exam&&words.some(x=>!x.exam)&&<small className="rw-exam-tag" lang="zh" title="在期末词表中">期末</small>}</span><span className={revealedWords.includes(w.id)?'rw-word-meaning':'rw-word-prompt'}>{revealedWords.includes(w.id)?<>{w.meaning}<MeaningOrigin item={w}/></>:'点开释义'}{w.note&&revealedWords.includes(w.id)&&' *'}</span></button><button className="rw-audio" disabled={!hasRecording(w.id)} onClick={()=>speak(w)} aria-label={'播放 '+w.term+' 读音'} title={hasRecording(w.id)?'播放已收录录音':'暂缺可核对的录音'}><Volume2 size={18}/></button></div>)}</div>
    {words.length>0?<div className="rw-family-actions"><button className="rw-primary" disabled={!!pending} onClick={()=>startFamily('reading')}>从这组练 10 词 <ArrowRight size={18}/><K k="Enter"/></button><button className="rw-text-button" disabled={!words.some(w=>hasRecording(w.id))||!!pending} onClick={()=>startFamily('listening')}><Headphones size={17}/> 听辨 10 词<K k="L"/></button><button className="rw-text-button" onClick={()=>setRevealedWords(revealedWords.length===words.length?[]:words.map(w=>w.id))}>{revealedWords.length===words.length?'盖住全部中文':'展开全部中文'}<K k="Space"/></button></div>:<p className="rw-muted">这个词根暂没有课件例词，单独记忆词根含义即可。</p>}
    {words.some(w=>w.note&&revealedWords.includes(w.id))&&<div className="rw-source-notes">{words.filter(w=>w.note&&revealedWords.includes(w.id)).map(w=><div key={w.id}><strong lang="en">{w.term}</strong><SourceDetails item={w}/></div>)}</div>}
    <SourceDetails item={groupRoot}/>
   </>:view==='study'?<>
    <span className="rw-eyebrow">QUIZ PREP.</span><h1>选一种方式，再练一轮。</h1><p className="rw-muted">按掌握情况复习，或把所选范围全部打乱再刷一遍。</p>
    <p className="rw-muted rw-small rw-key-line" aria-hidden="true">键盘：<K k="←"/><K k="→"/> 切换练习内容，<K k="Enter"/> 开始</p><div className="rw-mode-select" aria-label="选择练习内容"><button aria-pressed={skill==='reading'&&kind==='root'} className={skill==='reading'&&kind==='root'?'active':''} onClick={()=>{setSkill('reading');setKind('root');}}><Leaf size={20}/><span>词根词缀识义<small>{focusReadingCount?`${focusReadingCount} 项易混器官词根重点`:(linkedReadingCount?`${linkedReadingCount} 项由不熟悉的单词加入`:'回忆词根词缀本身的意思')}</small></span></button><button aria-pressed={skill==='listening'&&kind==='root'} className={skill==='listening'&&kind==='root'?'active':''} disabled={!rootListening.length} onClick={()=>{setSkill('listening');setKind('root');}}><Headphones size={20}/><span>词根词缀听辨<small>隐藏英文，听录音想中文</small></span></button><button aria-pressed={skill==='reading'&&kind==='word'} className={skill==='reading'&&kind==='word'?'active':''} onClick={()=>{setSkill('reading');setKind('word');}}><BookOpen size={20}/><span>单词识义<small>看英文，回忆中文</small></span></button><button aria-pressed={skill==='listening'&&kind==='word'} className={skill==='listening'&&kind==='word'?'active':''} disabled={!wordListening.length} onClick={()=>{setSkill('listening');setKind('word');}}><Headphones size={20}/><span>单词听辨<small>听录音，回忆中文</small></span></button></div>
    <div className="rw-stat-line"><div><strong>{stats?.mastered}<small> / {stats?.total}</small></strong><span>已完整回忆</span></div><div><strong>{stats?.remaining}</strong><span>还需练习</span></div></div>
    <div className="rw-practice-actions"><button className="rw-primary" onClick={startToday} disabled={!!pending||busy||!(stats?.remaining||stats?.consolidation)}>按反馈复习 <ArrowRight size={18}/><K k="Enter"/></button><button className="rw-text-button" onClick={startShuffle} disabled={!!pending||busy||!stats?.total}><Shuffle size={18}/>{shuffle?.remaining.length?'继续乱序再练':shuffle?.pass?'再乱序刷一遍':'全部乱序再练'}<K k="S"/></button></div>
    <p className="rw-muted rw-small">{shuffle?.pass?`乱序再练：这遍已完整想起 ${shuffle.completed} / ${shuffle.total} 项${shuffle.retry.length?`，${shuffle.retry.length} 项待重练`:''}。 `:''}从头打乱，每轮最多 10 次。没想起或回忆不完整，隔 5 道其他题或两分钟再练；完整想起，本遍不再出现。</p>
    <p className="rw-muted rw-small">本轮范围：{unit===EXAM_UNIT?'期末词表':unit===-1?'易混器官词根':unit===56?'Unit 5–6':unit?'Unit '+unit:'全部内容'} · 每轮最多 10 项，含 1–2 道已会题的间隔巩固（有合适题目时）。</p>
    {!!stats?.consolidation&&<p className="rw-muted rw-small">有 {stats.consolidation} 项可间隔巩固，本轮随机抽 1–2 项。</p>}
    {!!stats?.cooling&&<p className="rw-muted rw-small">{stats.cooling} 项刚练过，隔 5 个不同条目或两分钟后再出现。</p>}
    {skill==='listening'&&<p className="rw-muted rw-small">已有录音 {filteredRoots({unit,kind,skill}).length} / {filteredRoots({unit,kind,skill:'reading'}).length} 项。缺录音的内容保留识义练习。</p>}
    <details className="rw-source"><summary>突击怎样安排？<ChevronDown size={13}/></summary><p>新题与待加强的旧题分别打乱后交替；后半轮随机插入最多 2 道已完整回忆的题。巩固需先隔 10 个不同条目或 5 分钟，每题通过两次这样的巩固后退出；若没想起或回忆不完整，就重新进入待加强队列。普通错题仍隔 5 个不同条目或两分钟再出现，同轮不重复，手机和电脑共用记录。</p><p>看词与听辨分别记录。单词不熟悉时，组成它的词根词缀会加入识义练习，回忆完成后再移出。</p></details>
   </>:view==='weak'?<><span className="rw-eyebrow">A LITTLE MORE TIME.</span><h1>还不熟悉的，慢慢来。</h1><div className="rw-kind-select" aria-label="选择待加强内容">{([['root','reading','词根词缀识义'],['root','listening','词根词缀听辨'],['word','reading','单词识义'],['word','listening','单词听辨']] as ['root'|'word',RootSkill,string][]).map(([k,s,label])=><button key={k+s} aria-pressed={kind===k&&skill===s} onClick={()=>{setKind(k);setSkill(s);}}>{label}</button>)}</div>{weak.length?<><p className="rw-muted">{kind==='root'?(skill==='reading'?'单独复习词根词缀本身的意思，包含由不熟悉单词带出的条目。':'听录音，回忆词根词缀本身的意思。'):'复习你标记为没想起、回忆不完整的单词。'}</p><div className="rw-word-list">{weak.map(w=><div className="rw-weak-row" key={w.id}><span lang="en">{w.term}{focused.has(w.id)&&<small className="rw-linked-from">你指定的重点复习</small>}{linked[w.id]&&<small className="rw-linked-from">由 {linked[w.id].map(id=>rootItemMap.get(id)?.term).join('、')} 带出</small>}</span><span>{w.meaning}<MeaningOrigin item={w}/></span><button disabled={!!pending} onClick={()=>void start({unit,kind,skill},[w.id])}>{kind==='root'?'练词根词缀':'练单词'} ↗</button></div>)}</div><button className="rw-primary" disabled={!!pending} onClick={()=>void start({unit,kind,skill})}>复习 10 项 <RotateCcw size={17}/><K k="Enter"/></button></>:<p className="rw-empty">这一能力目前没有待加强的记录。先从一组词开始。</p>}</>:
   <><span className="rw-eyebrow">YOUR NOTES, KEPT HERE.</span><h1>记录与来源</h1><h2>{local?'保存在这台电脑上':'保存在服务器上'}</h2><p className="rw-muted">{local?'学习记录保存在固定位置，每次提交前自动备份。':'电脑和手机都使用正式站，共用这份进度。切回页面自动同步，每次提交前自动备份。'}</p>{local&&<code className="rw-path">~/Library/Application Support/personal-vocabulary-learning/app.sqlite</code>}<div className="rw-data-actions"><button className="rw-primary" onClick={()=>download({format:'roots-notebook',schema:1,exportedAt:new Date().toISOString(),state:snapshot.state})}><Download size={17}/> 导出学习记录</button><label className="rw-file-button">读取 JSON 备份<input type="file" accept=".json,application/json" aria-label="读取词根学习备份" onChange={async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>12500000)throw Error('文件超过 12.5 MB');const data=JSON.parse(await f.text());if(data.format!=='roots-notebook'||data.schema!==1)throw Error('这不是词根学习模块的备份');setRestore(rootsStateSchema.parse(data.state));}catch(e){setMessage(e instanceof Error?e.message:'备份无效，现有数据未修改');}e.target.value='';}}/></label></div>
    {restore&&<section className="rw-restore" aria-label="备份恢复预览"><h3>恢复预览</h3><p>将本模块替换为备份中的 {Object.keys(restore.cards).length} 份能力记录、{restore.events.length} 次练习。当前是 {snapshot.state.events.length} 次。旧词库不会改动。</p><button className="rw-primary" disabled={!!pending||busy} onClick={()=>commit({type:'restore',id:createId(),revision:snapshot.revision,state:restore})}>备份当前记录并恢复</button><button className="rw-text-button" onClick={()=>setRestore(null)}>取消</button></section>}
    <h2>期末词表</h2><p>已整合《{examSource.replace(/\.docx$/,'')}》：第 1–6 单元共 {studyRootItems.filter(i=>i.exam).length} 个词，在左上角选「期末词表」即可只练这些词。词表的中文释义作为答案；课件写法不同的 {studyRootItems.filter(i=>i.courseMeaning).length} 个词，在答案下方保留“课件原文”。词根词缀以各单元课件为准：选「期末词表」后，「只练词根词缀」覆盖第 1–6 单元课件中的全部 {courseRootIds.size} 个词根词缀；第 1、2 单元的 {rootGroups.filter(g=>g.unit===1||g.unit===2).length} 组按课件构词表整理。课件例词不在词表中的，只作例子展示，不出题。已有学习记录全部保留。</p><h2>课程词根与重点补充</h2><p>第三至六单元的词根词缀及例词按原课件整理，第五、六单元新增 33 组及 129 行构词表。另补充胸部、肝脏、腹部、肺、心、膀胱、阑尾和肾的易混词根，共 {rootGroups.length} 个词根词缀。补充项分别标明课件页码或参考资料来源。当前练习包含 {studyRootItems.filter(i=>i.kind==='word').length} 个课件例词，其中 {translatedMeaningItems.length} 项使用补充译文，均标注“非课件原文”。所有已有学习记录保留。</p><a href={sourceURL} target="_blank" rel="noreferrer">查看飞书课程资料 ↗</a><p className="rw-muted">原课件有隐藏页，因此 PPT 页码和飞书预览页码不同。已有课件中文的释义逐字保留。未列中文的练习词采用课件英文释义的译文或经核对的词义译文，出处单独列明。mutagen 与 mutagene 在各词族中分别保留课件写法和对应释义，已有学习进度共用。carcinogene 也保留课件写法。</p><details className="rw-source"><summary>补充译文 · {translatedMeaningItems.length} 项（非课件原文）<ChevronDown size={13}/></summary>{translatedMeaningItems.map(i=><div key={i.id}><p><strong lang="en">{i.term}</strong>：{i.meaning}<MeaningOrigin item={i}/></p><SourceDetails item={i}/></div>)}</details><h2>词根词缀和单词，都能看、能听</h2><p>两类内容分别记录识义与听辨进度，不要求拼写。单词识义或听辨时没想起、回忆不完整，涉及的词根词缀本身会加入「词根词缀识义」。词根仍需实际作答才更新记忆进度。</p><h2>已有录音，不使用合成语音</h2><p>已收录 {studyRootItems.filter(i=>i.kind==='root'&&hasRecording(i.id)).length} / {rootGroups.length} 项词根词缀录音、{studyRootItems.filter(i=>i.kind==='word'&&hasRecording(i.id)).length} / {studyRootItems.filter(i=>i.kind==='word').length} 项例词录音。录音来自词典或注明来源的真人发音资料，逐项来源见“出处与读音”。</p><p className="rw-muted">未找到可核对录音的项目暂不进入听辨；原识义内容全部保留。录音随网页提供。</p><details className="rw-source"><summary>查看暂缺录音的项目<ChevronDown size={13}/></summary><p lang="en">{studyRootItems.filter(i=>!hasRecording(i.id)).map(i=>i.term).join(' · ')||'已全部收录。'}</p></details>
   </>}
  </section></div></>}
  <footer className="rw-footer"><span>医学英语 · 课程词根与重点补充</span><span>只需认出意思，不必拼写。</span></footer>
 </main>;
}
function hash(s:string){let n=0;for(const c of s)n=(n*31+c.charCodeAt(0))>>>0;return n;}
function highlight(term:string,form:string){const primary=form.split(' / ')[0],part=primary.replaceAll('/','').replaceAll('-','');let start=term.toLowerCase().indexOf(part.toLowerCase());let size=part.length;if(start<0&&primary.includes('/')){const stem=primary.split('/')[0].replaceAll('-','');start=term.toLowerCase().indexOf(stem.toLowerCase());size=stem.length;}return start<0?term:<>{term.slice(0,start)}<mark>{term.slice(start,start+size)}</mark>{term.slice(start+size)}</>;}

function remainingInRound(round:Round,ids:string[],state:RootsSnapshot['state'],replan=false){
 if(!round.shuffle)return continueCramRound(ids,round.skill,state);
 const pass=state.shufflePasses?.[round.shuffle.key];if(!pass||pass.id!==round.shuffle.passId)return [];
 return continueShuffleRound(replan?shuffleQueue(state,pass.filter,ids.length):ids,state,round.shuffle.key,round.shuffle.passId);
}
