import roots from './root-audio.json';
import extraRoots from './root-audio-extra.json';
import words from './word-audio.json';

export type DictionaryRecording={src:string;sourceUrl:string;sourceName:string;accent:string;headword:string;note?:string;attribution?:string;license?:string;licenseUrl?:string;assetSourceUrl?:string};
const recordings:Record<string,DictionaryRecording>={...roots,...extraRoots,...words};
export function recordingFor(itemId:string):DictionaryRecording|undefined{return recordings[itemId];}
export const hasRecording=(itemId:string)=>!!recordingFor(itemId);
