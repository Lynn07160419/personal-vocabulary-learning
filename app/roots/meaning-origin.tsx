import type {RootItem} from '@/lib/roots-catalog';

export function MeaningOrigin({item}:{item:RootItem}){
 return item.meaningStatus==='translated'?<small className="rw-meaning-origin">非课件原文</small>:null;
}
