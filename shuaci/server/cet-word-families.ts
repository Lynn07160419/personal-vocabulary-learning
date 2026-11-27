import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {z} from 'zod';
import {normalize} from '../lib/model';
import {wordFamilySchema,type WordFamily} from '../lib/cet-model';

let families:Map<string,WordFamily>|undefined;
export function cetWordFamily(term:string):WordFamily|undefined{
 if(!families){
  const rows=z.array(wordFamilySchema).parse(JSON.parse(readFileSync(join(process.cwd(),'sources/cet/word-families.json'),'utf8')));
  const index=new Map<string,WordFamily>();
  for(const row of rows)for(const member of row.members){
   const key=normalize(member.term);
   if(index.has(key))throw Error('Duplicate word-family membership: '+key);
   index.set(key,row);
  }
  families=index;
 }
 return families.get(normalize(term));
}
