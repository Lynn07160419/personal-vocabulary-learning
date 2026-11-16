import {applyRootsAction,rootsKey,type RootsAction,type RootsSnapshot} from './roots-learning';

// Reviews append to the newest state. Restores must still match exactly.
export function prepareRootsSave(current:RootsSnapshot,action:RootsAction,now=new Date()){
 if(current.state.operations.includes(action.id)||current.state.events.some(e=>e.id===action.id))return {duplicate:true,state:current.state,rebased:false};
 if(action.revision>current.revision)throw Error('记录版本不匹配，请核对最新进度。');
 if(action.type==='restore'){
  if(action.revision!==current.revision)throw Error('另一台设备已有新进度，请重新核对恢复预览。');
  return {duplicate:false,state:applyRootsAction(current.state,action,now),rebased:false};
 }
 if(action.type==='shuffle-start'){
  const state=applyRootsAction(current.state,action,now);
  return {duplicate:state===current.state,state,rebased:false};
 }
 const version=current.state.cards[rootsKey(action.itemId,action.skill)]?.version??0;
 if(action.cardVersion>version||(action.revision===current.revision&&action.cardVersion!==version))throw Error('词条版本不匹配，请核对最新进度。');
 // A restore after the original question is not an append-only history.
 if(action.revision<current.revision){
  const tail=current.state.operations.slice(-(current.revision-action.revision));
  const reviews=new Set([...current.state.events.map(e=>e.id),...current.state.shuffleOperations??[]]);
  if(tail.some(id=>!reviews.has(id)))throw Error('另一台设备恢复过备份，请核对后重新练习。');
 }
 return {duplicate:false,state:applyRootsAction(current.state,{...action,revision:current.revision,cardVersion:version},now),rebased:version!==action.cardVersion};
}
