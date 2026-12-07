import roots from './root-audio.json';
import extraRoots from './root-audio-extra.json';
import words from './word-audio.json';
import roots56 from './root-audio-56.json';
import moreRoots from './root-audio-more-20261207.json';
import words56 from './word-audio-56.json';

export type DictionaryRecording={src:string;sourceUrl:string;sourceName:string;accent:string;headword:string;note?:string;attribution?:string;license?:string;licenseUrl?:string;assetSourceUrl?:string};
const recordings:Record<string,DictionaryRecording>={...roots,...extraRoots,...words,...roots56,...moreRoots,...words56};
export function recordingFor(itemId:string):DictionaryRecording|undefined{return recordings[itemId];}
export const hasRecording=(itemId:string)=>!!recordingFor(itemId);
