#!/usr/bin/env python3
"""Archive individual primary dictionary pages for small, explicit quality corrections.
This is not a bulk dictionary import; only problematic ECDICT entries are checked.
"""
from pathlib import Path
from html.parser import HTMLParser
import urllib.request, concurrent.futures, json, re
OUT=Path(__file__).resolve().parents[1]/'sources/cet'
TERMS=['affordable','app','auditing','air-conditioning','baby-boomer','cyberspace','dating','deployment','derailment','deregulate','download','facilitation','founding','funding','geographically','hacker','homo','infliction','intrinsically','laptop','networking','online','upload']
class P(HTMLParser):
 def __init__(self):super().__init__();self.stack=[];self.captures=[];self.out=[]
 def handle_starttag(self,tag,attrs):
  at=dict(attrs);cls=set(at.get('class','').split());void=tag in {'br','img','hr','meta','link','input','source','area','base','embed','param','wbr'}
  if void:return
  self.stack.append(tag)
  kind='translation' if 'trans' in cls and 'hdb' not in cls else 'definition' if 'def' in cls and 'ddef_d' in cls else 'pos' if 'pos' in cls and 'dpos' in cls else None
  if kind:self.captures.append({'kind':kind,'depth':len(self.stack),'text':[]})
 def handle_data(self,data):
  for c in self.captures:c['text'].append(data)
 def handle_endtag(self,tag):
  if tag not in self.stack:return
  depth=len(self.stack)-self.stack[::-1].index(tag)
  for c in self.captures[:]:
   if c['depth']>=depth:
    text=re.sub(r'\s+',' ',''.join(c['text'])).strip()
    if text:self.out.append({'kind':c['kind'],'text':text})
    self.captures.remove(c)
  self.stack=self.stack[:depth-1]
def fetch(term):
 url='https://dictionary.cambridge.org/dictionary/english-chinese-simplified/'+term
 path=OUT/('cambridge-'+term+'.html')
 try:
  if path.exists():html=path.read_text()
  else:
   html=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=40).read().decode()
   path.write_text(html)
  p=P();p.feed(html)
  result={'term':term,'url':url,'records':p.out,'retrieved':'2026-11-23','note':'Individual dictionary page used for targeted verification. Publisher copyright applies; not an open-licensed wordlist.'}
  print(term,json.dumps(p.out[:12],ensure_ascii=False),flush=True)
  return result
 except Exception as ex:return {'term':term,'url':url,'error':str(ex)}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:results=list(pool.map(fetch,TERMS))
(OUT/'targeted-dictionary-checks.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
