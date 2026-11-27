"""Rebuild displayed supplements from reviewed material; keep raw text in its backup.

Usage: python3 scripts/audit-cet-enrichment.py /absolute/path/to/original/enrichment.json
No learning DB access. No generated etymology is accepted just because it has a URL.
"""
import csv
import hashlib
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
folder = root / 'sources/cet'
original = Path(sys.argv[1])
raw = json.loads(original.read_text())
assert len(raw) == 7861 and sum(bool(v.get('his')) for v in raw.values()) > 6000, 'Use the original backup, never the cleaned output'
notes_file = folder / 'learning-notes.json'
notes = json.loads(notes_file.read_text())
for n in notes:
    if n['term'] == 'adjacent':
        n['contextChinese'] = '我们的辅导课在语言实验室旁边的房间里上。'
notes_file.write_text(json.dumps(notes, ensure_ascii=False, indent=2) + '\n')
by_note = {n['term']: n for n in notes}
examples = {r['term']: {'en': r['en'], 'zh': r['zh']} for r in csv.DictReader((folder / 'example-corrections-20261127.tsv').open(), delimiter='\t')}
fixes = json.loads((folder / 'fact-corrections-20261127.json').read_text())
catalog = json.loads((folder / 'catalog.json').read_text())
words = {w['term'].strip().lower(): w for w in catalog}
exchange = {}
for row in csv.DictReader((folder / 'ECDICT-ecdict.csv').open()):
    if row['word'] in raw:
        exchange[row['word']] = dict(part.split(':', 1) for part in row['exchange'].split('/') if ':' in part)
labels = {'p': '过去式', 'd': '过去分词', 'i': '现在分词', '3': '第三人称单数', 's': '名词复数', 'r': '比较级', 't': '最高级'}
fields = ['root', 'his', 'mne', 'story', 'col', 'tip', 'syn', 'forms', 'family']
cleaned, audit = {}, []
for term, old in raw.items():
    entry = {**old, **{field: '' for field in fields}, 'ex': [], 'meaning': '', 'own': 0, 'ai': 0, 'curated': 0}
    sources = {}
    note = by_note.get(term)
    if term in examples:
        entry['ex'] = [examples[term]]
    if note:
        entry['ex'] = [{'en': note['contextEnglish'], 'zh': note['contextChinese']}]
        entry['col'] = note['collocation']
        entry['mne'] = note['mnemonic']
        if note.get('etymology'):
            entry['his'] = note['etymology']['text']
            sources['his'] = note['etymology']['sourceUrl']
    # Only exact-lemma, relevant inflections; derived words are not inferred.
    pos = words[term].get('pos', '')
    allowed = set()
    if re.search(r'(^|[./\s])v[ti]?\.', pos): allowed.update(['p', 'd', 'i', '3'])
    if re.search(r'(^|[/\s])n\.', pos): allowed.add('s')
    if re.search(r'(^|[/\s])(a|adj)\.', pos): allowed.update(['r', 't'])
    forms = [f'{label}：{exchange.get(term, {}).get(k)}' for k, label in labels.items() if k in allowed and re.fullmatch(r'[A-Za-z][A-Za-z ,/-]*', exchange.get(term, {}).get(k, ''))]
    if forms:
        entry['forms'] = '；'.join(forms)
        sources['forms'] = 'https://github.com/skywind3000/ECDICT#词形变化'
    fix = fixes.get(term, {})
    for field in fields:
        if field in fix:
            entry[field] = fix[field]
            sources[field] = fix['sourceUrl']
    if fix.get('meaning'):
        w = words[term]
        w.update(meaning=fix['meaning'], pos=fix['pos'], definitionSource='Merriam-Webster', definitionStatus='verified', definitionSourceUrl=fix['sourceUrl'], definitionTreatment=fix['reason'])
    withheld = [field for field in fields if old.get(field) and not entry[field]]
    malformed = sum('…' in e['en'] + e['zh'] or '...' in e['en'] + e['zh'] or len(re.findall(r'[A-Za-z]{3,}', e['zh'])) > 8 for e in old.get('ex', []))
    entry.update(own=int(bool(entry['ex'])), curated=int(bool(entry['ex'])), src='reviewed', url=fix.get('sourceUrl', ''), review={'date': '2026-11-27', 'examples': 'reviewed' if entry['ex'] else 'withheld', 'sources': sources, 'withheldFields': withheld})
    cleaned[term] = entry
    audit.append({'term': term, 'reason': fix.get('reason', ''), 'fieldSources': sources, 'withheldFields': withheld, 'originalExamples': len(old.get('ex', [])), 'displayedExamples': len(entry['ex']), 'malformedExamples': malformed, 'exampleTreatment': '编辑核对的完整双语例句' if entry['ex'] else '原补充例句尚未逐条核实，停止展示，原文保留在备份'})
assert cleaned.keys() == raw.keys()
out = folder / 'audit-20261127'
out.mkdir(exist_ok=True)
manifest = {'date': '2026-11-27', 'originalPath': str(original), 'originalSha256': hashlib.sha256(original.read_bytes()).hexdigest(), 'entriesScanned': len(raw), 'dictionaryCorrections': len(fixes), 'reviewedExampleEntries': sum(bool(v['ex']) for v in cleaned.values()), 'malformedExamplesDetected': sum(a['malformedExamples'] for a in audit), 'entriesWithUnverifiedExamplesWithheld': sum(not bool(v['ex']) for v in cleaned.values()), 'reviewedEtymologyEntries': sum(bool(v['root'] or v['his']) for v in cleaned.values()), 'structuredInflectionEntries': sum(bool(v['forms']) for v in cleaned.values()), 'records': audit}
(out / 'audit.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
(folder / 'enrichment.json').write_text(json.dumps(cleaned, ensure_ascii=False, separators=(',', ':')) + '\n')
(folder / 'catalog.json').write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({k: v for k, v in manifest.items() if k != 'records'}, ensure_ascii=False, indent=2))
