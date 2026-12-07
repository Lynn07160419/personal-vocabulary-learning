"""Fetch only verified existing dictionary recordings for Unit 5/6 additions."""
import concurrent.futures,html,importlib.util,json,pathlib,re,urllib.parse,urllib.request
root=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('wordaudio',root/'scripts/fetch-word-audio.py')
wordaudio=importlib.util.module_from_spec(spec);spec.loader.exec_module(wordaudio)
groups=json.loads((root/'lib/roots-source-56.json').read_text())['groups']
exercise=json.loads((root/'lib/roots-exercise-56.json').read_text())['items']
old_words=json.loads((root/'lib/word-audio.json').read_text())
old_roots={**json.loads((root/'lib/root-audio.json').read_text()),**json.loads((root/'lib/root-audio-extra.json').read_text())}
wordfile=root/'lib/word-audio-56.json';rootfile=root/'lib/root-audio-56.json'
words=json.loads(wordfile.read_text()) if wordfile.exists() else {};roots=json.loads(rootfile.read_text()) if rootfile.exists() else {}
items={}
for g in groups:
 for row in g['words']:
  term=row['term'];item_id={'carcinogene':'word-carcinogen','mutagene':'word-mutagen'}.get(term,'word-'+term.lower())
  if item_id not in old_words:items[item_id]={'id':item_id,'term':term}
for row in exercise:
 term=row['term'];item_id='word-'+term.lower()
 if item_id not in old_words:items[item_id]={'id':item_id,'term':term}
(root/'public/pronunciation/words').mkdir(parents=True,exist_ok=True)
(root/'public/pronunciation/roots').mkdir(parents=True,exist_ok=True)
def word(item):
 out=wordaudio.fetch_cambridge(item)
 return out if out[1] else wordaudio.fetch_howjsay(item)
def stem(group):
 form=group['form'].split(' / ')[0];slug=form.replace('/','').strip('-')
 page='https://dictionary.cambridge.org/us/pronunciation/english/'+urllib.parse.quote(slug)
 try:
  req=urllib.request.Request(page,headers={'User-Agent':'Mozilla/5.0'})
  with urllib.request.urlopen(req,timeout=18) as res:markup=res.read().decode();final=res.url
  heading=re.search(r'<h1\b[^>]*>(.*?)</h1>',markup,re.S)
  term=re.search(r'<b\b[^>]*>(.*?)</b>',heading[1],re.S) if heading else None
  term=html.unescape(re.sub('<[^>]+>','',term[1])).strip() if term else ''
  sources=re.findall(r'<source[^>]+src="([^"]+\.mp3)"',markup)
  audio=next((s for s in sources if '/us_pron/' in s),None) or next((s for s in sources if '/uk_pron/' in s),None)
  if term.strip('-').lower()!=slug.lower() or (form.startswith('-') and not term.startswith('-')) or (not form.startswith('-') and not term.endswith('-')) or not audio:return group['id'],None,'no exact affix recording'
  url=urllib.parse.urljoin(final,audio)
  with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=18) as res:data=res.read();mime=res.headers.get('Content-Type','')
  if 'audio/' not in mime or len(data)<500 or not (data[:3]==b'ID3' or data[0]==0xff):return group['id'],None,'invalid audio'
  filename=group['id']+'.mp3';(root/'public/pronunciation/roots'/filename).write_bytes(data)
  return group['id'],{'src':'/pronunciation/roots/'+filename,'sourceUrl':final,'sourceName':'Cambridge Dictionary','accent':'US' if '/us_pron/' in audio else 'UK','headword':term,'audioUrl':url},None
 except Exception as e:return group['id'],None,str(e)
def save(path,obj):path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
missing={}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
 jobs={pool.submit(word,item):('word',id) for id,item in items.items() if id not in words}
 jobs.update({pool.submit(stem,g):('root',g['id']) for g in groups if g['id'] not in old_roots and g['id'] not in roots})
 total=len(jobs);done=0
 for job in concurrent.futures.as_completed(jobs):
  kind,_=jobs[job];id,entry,error=job.result();done+=1
  if entry:(words if kind=='word' else roots)[id]=entry
  else:missing[id]=error
  if done%10==0 or done==total:
   save(wordfile,words);save(rootfile,roots)
   print(f'{done}/{total} checked; {len(words)} new word recordings, {len(roots)} root recordings',flush=True)
save(root/'sources/root-affixes/audio-56-missing.json',missing)
