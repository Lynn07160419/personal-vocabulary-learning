import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {enrichmentEntrySchema,wordFamilySchema} from '../lib/cet-model';
import {cetNote} from '../server/cet-store';
const read=(file:string)=>JSON.parse(readFileSync('sources/cet/'+file,'utf8'));
test('all supplemental entries have audit provenance; unsupported factual fields stay out of lessons',()=>{
 const entries=read('enrichment.json');assert.equal(Object.keys(entries).length,7861);
 for(const raw of Object.values(entries)){
  const e=enrichmentEntrySchema.parse(raw);assert(e.review);
  for(const field of ['root','his','tip','forms'] as const)if(e[field])assert(e.review.sources[field],e.term+' '+field);
  assert(e.ex.length>0,e.term+' has no example');
  assert(['reviewed','ai-reviewed'].includes(e.review.examples));
  assert(e.sentenceUsage.length>5,e.term+' has no usage explanation');
  for(const ex of e.ex){assert(ex.en.length>10&&ex.zh.length>3);assert(!ex.en.includes('…')&&!ex.zh.includes('…'));assert(!/^Example \d/.test(ex.en));}
 }
});
test('every learnable word has bilingual context; betray explains both common meanings',()=>{
 const entries=read('enrichment.json'),words=read('catalog.json');
 for(const w of words.filter((w:{meaning:string})=>w.meaning))assert(entries[w.term.toLowerCase().trim()]?.ex.length,w.term);
 assert.equal(entries.betray.ex.length,2);assert(entries.betray.sentenceUsage.includes('不经意'));
 assert.equal(entries.betray.review.sources.usage,'https://dictionary.cambridge.org/dictionary/english/betray');
 const report=read('sentence-review-20261127.json');assert.equal(report.withExamples,7861);assert.equal(report.missingExamples,0);
});
test('confirmed lexical corrections and example alignment are preserved',()=>{
 const entries=read('enrichment.json');
 assert(!entries.abandon.his.includes('donare'));assert(!entries.deceive.root.includes('-ive'));assert(entries.receive.his.includes('中古英语'));
 assert(entries.invaluable.tip.includes('invaluably'));assert.equal(entries.heir.forms,'常用名词复数：heirs');
 assert.equal(entries.index.ex.length,1);assert.equal(entries.index.ex[0].zh,'在书后的索引里查一下这个主题。');
 assert(read('catalog.json').find((w:{term:string})=>w.term==='severity').meaning.includes('严重程度'));
 const report=read('audit-20261127/audit.json');assert.equal(report.records.length,7861);assert.equal(report.reviewedExampleEntries,129);
});
test('curated word families keep lexical sources separate from learning associations',()=>{
 const families=read('word-families.json').map((raw:unknown)=>wordFamilySchema.parse(raw));
 const seen=new Set<string>();
 for(const family of families){
  assert(family.etymology.length>0);assert(family.mnemonic);
  for(const member of family.members){
   assert(!seen.has(member.term));seen.add(member.term);
   assert.equal(new URL(member.sourceUrl).hostname,'www.merriam-webster.com');
  }
  for(const source of family.sources)assert.equal(new URL(source.url).hostname,'www.merriam-webster.com');
 }
 const retain=families.find((f:{id:string})=>f.id==='retain-retention');assert(retain);
 for(const form of ['retinēre','tenēre','retentus','retent-'])assert(retain.etymology.join(' ').includes(form));
 assert(retain.sources.some((source:{url:string})=>source.url.endsWith('/retent')));
});
test('word-note response includes the same reviewed family for exact related terms and preserves other notes',()=>{
 const entries=read('enrichment.json');
 for(const term of ['retain','retention']){
  const note=enrichmentEntrySchema.parse(cetNote(term));
  assert.equal(note.wordFamily?.id,'retain-retention');
  assert.deepEqual(note.ex,entries[term].ex);assert.equal(note.sentenceUsage,entries[term].sentenceUsage);
 }
 assert.equal(enrichmentEntrySchema.parse(cetNote(' RETENTION ')).wordFamily?.id,'retain-retention');
 assert.equal(enrichmentEntrySchema.parse(cetNote('parachute')).wordFamily,undefined);
 assert.equal(cetNote('retention-test'),null);
});
