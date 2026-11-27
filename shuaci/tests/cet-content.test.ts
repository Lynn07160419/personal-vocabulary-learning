import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {enrichmentEntrySchema} from '../lib/cet-model';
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
