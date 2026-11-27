#!/usr/bin/env python3
"""Extract the official 2016 CET vocabulary, preserving printed row/cell provenance.
Run with the bundled Python runtime (pdfplumber). Never edits learning state.
"""
from pathlib import Path
import json, re, unicodedata, difflib
from pypdf import PdfReader
import pdfplumber
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'sources/cet'
rows=[]; anomalies=[]
with pdfplumber.open(OUT/'cet-syllabus-2016.pdf') as pdf:
 for pno in range(21,150):
  page=pdf.pages[pno-1]
  cs=[c for c in page.chars if 70<c['top']<680 and c['x0']<480]
  ac=[c for c in cs if 80<c['x0']<84 and re.match(r'[A-Za-z]',c['text'])]
  anchors=[]
  for c in sorted(ac,key=lambda c:c['top']):
   if not anchors or c['top']-anchors[-1]>3: anchors.append(c['top'])
  grouped=[[] for _ in anchors]; stars=set()
  for c in cs:
   if not anchors:continue
   top=c['top']-(7.336224 if c['text']=='★' else 0)
   i=min(range(len(anchors)),key=lambda j:abs(anchors[j]-top))
   if abs(anchors[i]-top)>4:
    if c['text'].strip():anomalies.append({'page':pno,'text':c['text'],'x':c['x0'],'y':c['top'],'reason':'outside row'})
    continue
   if c['text']=='★':stars.add(i)
   else:grouped[i].append(c)
  for idx,chars in enumerate(grouped):
   chars.sort(key=lambda c:c['x0'])
   cells=[]; current=[]
   for c in chars:
    if current and c['x0']-current[-1]['x0']>12:
     cells.append(current);current=[]
    current.append(c)
   if current:cells.append(current)
   texts=[''.join(c['text'] for c in cell) for cell in cells]
   rows.append({'id':f'cet2016-p{pno:03d}-r{idx+1:02d}','pdfPage':pno,'printedPage':pno-5,'rowOnPage':idx+1,'starred':idx in stars,'headword':texts[0],'derivatives':texts[1:],'cells':[{'text':t,'x':round(c[0]['x0'],3),'top':round(anchors[idx],3),'characters':[[a['text'],round(a['x0'],3),round(a['size'],3)] for a in c]} for t,c in zip(texts,cells)]})
  page.close()
  if pno%20==0:print('Extracted through PDF page',pno,flush=True)
(OUT/'official-rows.raw.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
(OUT/'extraction-anomalies.json').write_text(json.dumps(anomalies,ensure_ascii=False,indent=2)+'\n')
stats={'rowCount':len(rows),'starredRows':sum(r['starred'] for r in rows),'derivedCells':sum(len(r['derivatives']) for r in rows),'anomalies':len(anomalies),'pages':[21,149]}
(OUT/'extraction-stats.json').write_text(json.dumps(stats,indent=2)+'\n')
print(json.dumps(stats))

# Independent text-layer cross-check; no coordinate/column assumptions are reused.
reader=PdfReader(OUT/'cet-syllabus-2016.pdf')
def compact(s): return re.sub(r'[\s★０-９]','',s)
mismatches=[]
for page_no in range(21,150):
 text=reader.pages[page_no-1].extract_text() or ''
 independent=compact(''.join(line for line in text.splitlines() if re.search('[A-Za-z]',line) and not re.search('[\u4e00-\u9fff]',line)))
 extracted=compact(''.join(cell['text'] for row in rows if row['pdfPage']==page_no for cell in row['cells']))
 if independent!=extracted:mismatches.append({'page':page_no,'diff':list(difflib.ndiff([independent],[extracted]))})
comparison={'comparedPages':129,'matchingPages':129-len(mismatches),'mismatches':mismatches}
(OUT/'independent-text-check.json').write_text(json.dumps(comparison,ensure_ascii=False,indent=2)+'\n')
print('Independent text comparison:',comparison['matchingPages'],'/129 pages match')
