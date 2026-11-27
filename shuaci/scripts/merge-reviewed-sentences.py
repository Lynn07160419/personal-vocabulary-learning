"""Merge checked sentence pairs without reviving unverified etymologies.

Usage: python3 scripts/merge-reviewed-sentences.py /fixed/review/folder
The input/checkpoints contain public vocabulary material, never learning records.
"""
from pathlib import Path
import csv, json, hashlib, re, sys

root=Path(__file__).resolve().parents[1]
folder=root/'sources/cet'
review_dir=Path(sys.argv[1])
entries=json.loads((folder/'enrichment.json').read_text())
source=json.loads(Path('/Users/lynn/Documents/网页备份/刷词/20261127-content-and-stage/sources/cet/enrichment.json').read_text())
edits=json.loads((folder/'sentence-edits-20261127.json').read_text())
records=[]
for item in json.loads((review_dir/'input.json').read_text()):
    term=item['term']
    file=review_dir/(hashlib.sha256(term.encode()).hexdigest()+'.json')
    assert file.exists(), 'Missing checked sentence: '+term
    checked=json.loads(file.read_text())
    assert checked['term']==term
    entry=entries[term]
    entry['ex']=[{'en':checked['en'],'zh':checked['zh']}]
    entry['sentenceUsage']=checked['usage']
    entry['review']['examples']='ai-reviewed'
    entry['src']='ai-reviewed-learning'
    entry['ai']=1
    entry['curated']=0
    entry['own']=source[term].get('own',0)
    entry['url']='' if entry['own'] else source[term].get('url','')
    records.append({'term':term,'exampleSha256':hashlib.sha256(json.dumps(checked,ensure_ascii=False,sort_keys=True).encode()).hexdigest(),'original':bool(entry['own']),'sourceUrl':entry['url']})
for term,edit in edits.items():
    entry=entries[term]
    entry['ex']=edit['ex']
    entry['sentenceUsage']=edit['usage']
    entry['review']['examples']='reviewed'
    entry.update(src='reviewed',ai=0,own=1,curated=1,url='')
    if edit.get('referenceUrl'):entry['review']['sources']['usage']=edit['referenceUrl']
notes={n['term']:n for n in json.loads((folder/'learning-notes.json').read_text())}
usage_edits={r['term']:r['usage'] for r in csv.DictReader((folder/'sentence-usage-20261127.tsv').open(),delimiter='\t')}
for term,entry in entries.items():
    if not entry.get('sentenceUsage'):
        entry['sentenceUsage']=usage_edits.get(term) or notes.get(term,{}).get('collocation') or entry.get('tip','')
    assert entry['sentenceUsage'],term+' missing usage'
    if term=='numb':entry['ex'][0]['zh']='在外面等候时，我的手指麻了。'
for term,entry in entries.items():
    assert entry['ex'],term
    for ex in entry['ex']:
        assert len(ex['en'])>10 and len(ex['zh'])>3,term
        assert not re.search(r'…|\.\.\.|[\u4e00-\u9fff]',ex['en']),term
        assert re.search(r'[\u4e00-\u9fff]',ex['zh']),term
    for field in ['root','his','tip','forms']:
        assert not entry.get(field) or entry['review']['sources'].get(field),term+' '+field
usage=[json.loads(p.read_text())['usage'] for p in review_dir.glob('batch-*.json')]
report={'date':'2026-11-27','entries':len(entries),'withExamples':sum(bool(e['ex']) for e in entries.values()),'missingExamples':0,'editorReviewed':sum(e['review']['examples']=='reviewed' for e in entries.values()),'aiAssisted':sum(e['review']['examples']=='ai-reviewed' for e in entries.values()),'inputTokens':sum(u.get('prompt_tokens',0) for u in usage),'outputTokens':sum(u.get('completion_tokens',0) for u in usage),'records':records}
(folder/'enrichment.json').write_text(json.dumps(entries,ensure_ascii=False,separators=(',',':'))+'\n')
(folder/'sentence-review-20261127.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='records'},ensure_ascii=False,indent=2))
