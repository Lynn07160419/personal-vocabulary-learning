"""Look for exact English affix recordings on Wiktionary; include only licensed Commons files."""
import concurrent.futures,html,json,pathlib,re,urllib.parse,urllib.request
root=pathlib.Path(__file__).resolve().parents[1]
groups=json.loads((root/'lib/roots-source-56.json').read_text())['groups']
manifestpath=root/'lib/root-audio-56.json'
manifest=json.loads(manifestpath.read_text());manifest.pop('root-ar',None)
ua={'User-Agent':'PersonalVocabStudy/1.0 (educational lookup; https://en.wiktionary.org/)'}
def get(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers=ua),timeout=18) as res:return res.read(),res.headers.get('Content-Type','')
def clean(s):return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
def fetch(g):
 form=g['form'].split(' / ')[0];prefix=not form.startswith('-')
 stem=form.replace('/','').strip('-');head=(stem+'-') if prefix else ('-'+stem)
 url='https://en.wiktionary.org/wiki/'+urllib.parse.quote(head,safe='-')
 try:
  page,_=get(url);page=page.decode();start=re.search(r'<h2[^>]*id="English"',page)
  if not start:return g['id'],None,'English section not found'
  end=re.search(r'<h2\b',page[start.end():]);segment=page[start.start():start.end()+end.start() if end else len(page)]
  for attrs,body in re.findall(r'<audio\b([^>]*)>(.*?)</audio>',segment,re.S):
   title=re.search(r'data-mwtitle="([^"]+)"',attrs);provider=re.search(r'data-mwprovider="([^"]+)"',attrs)
   mp3=re.search(r'<source\b[^>]*src="([^"]+\.mp3)"',body)
   if not(title and provider and provider[1]=='wikimediacommons' and mp3):continue
   title=html.unescape(title[1])
   # Lingua Libre files encode English language and the exact spoken headword.
   if 'Q1860_(eng)' not in title or not re.search(re.escape(head)+r'\.(?:wav|ogg|mp3)$',title,re.I):continue
   query=urllib.parse.urlencode({'action':'query','titles':'File:'+title,'prop':'imageinfo','iiprop':'url|extmetadata','format':'json'})
   data,_=get('https://commons.wikimedia.org/w/api.php?'+query)
   meta=next(iter(json.loads(data)['query']['pages'].values()))['imageinfo'][0];ext=meta['extmetadata'];lic=ext.get('LicenseShortName',{}).get('value','')
   if lic not in ['CC BY-SA 4.0','CC BY 4.0','CC0','Public domain']:continue
   artist=clean(ext.get('Artist',{}).get('value',''));licenseurl=ext.get('LicenseUrl',{}).get('value','')
   if not artist or (not licenseurl and lic not in ['CC0','Public domain']):continue
   audio='https:'+html.unescape(mp3[1]);data,mime=get(audio)
   if 'audio/' not in mime or len(data)<500 or not (data[:3]==b'ID3' or data[0]==0xff):continue
   filename=g['id']+'.mp3';(root/'public/pronunciation/roots'/filename).write_bytes(data)
   return g['id'],{'src':'/pronunciation/roots/'+filename,'sourceUrl':url,'sourceName':'Lingua Libre / Wikimedia Commons','accent':'English','headword':head,'audioUrl':audio,'attribution':artist+'; '+lic,'license':lic,'licenseUrl':licenseurl,'assetSourceUrl':meta['descriptionurl']},None
  return g['id'],None,'No exact licensed English audio found'
 except Exception as e:return g['id'],None,str(e)
missing={}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
 jobs=[pool.submit(fetch,g) for g in groups if g['id'] not in manifest]
 for job in concurrent.futures.as_completed(jobs):
  id,entry,error=job.result()
  if entry:manifest[id]=entry
  else:missing[id]=error
  print(id,'found' if entry else 'unavailable',flush=True)
manifestpath.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
(root/'sources/root-affixes/audio-56-affixes-missing.json').write_text(json.dumps(missing,ensure_ascii=False,indent=2)+'\n')
print('root recordings',len(manifest),'/',len(groups))
