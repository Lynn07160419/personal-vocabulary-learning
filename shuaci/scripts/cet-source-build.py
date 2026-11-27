#!/usr/bin/env python3
"""Build a provenance-preserving personal-study CET vocabulary catalog.
Official PDF supplies scope only; dictionary definitions are separately attributed.
No AI-generated meanings, examples, or etymologies.
"""
from pathlib import Path
import csv, json, re, unicodedata, hashlib, collections
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'sources/cet'
ROWS=json.loads((OUT/'official-rows.raw.json').read_text())
CORRECTIONS=json.loads((OUT/'definition-corrections.json').read_text())
OFFICIAL='https://cet.neea.edu.cn/res/Home/1704/55b02330ac17274664f06d9d3db8249d.pdf'
COMMIT='39cfb9672c0906b63569e0453c2e6abfb9ab182a'
EC='https://github.com/skywind3000/ECDICT'
# Only source layout/encoding normalization; every raw printed cell is retained.
LAYOUT={'accordingto':'according to','babyboomer':'baby boomer','oughtto':'ought to','owingto':'owing to',"coup(d'état)":"coup (d'état)","o'clock":"o'clock"}
# These are distinct lexical/grammatical forms, not universally exchangeable spellings.
SEPARATE_OPTIONAL={'alphabetic(al)','analytic(al)','auto(mobile)','autobiographic(al)',"coup (d'état)",'dad(dy)','electric(al)','exam(ination)','gym(nasium)','ironic(al)','logistic(al)','math(ematics)','mom(my)','photo(graph)','steward(ess)','stor(e)y','symbolic(al)','symmetric(al)','therapeutic(al)'}
SPELLING_SLASH={('airplane','aeroplane'),('disk','disc'),('dispatch','despatch'),('esthetic','aesthetic'),('esthetics','aesthetics'),('gray','grey'),('inquire','enquire'),('Internet','internet'),('jail','gaol'),('maneuver','manoeuvre'),('plough','plow'),('skeptical','sceptical'),('specialty','speciality'),('sulfur','sulphur'),('tyre','tire')}
# Printed notations that should not automatically broaden spelling acceptance.
UNVERIFIED_VARIANTS={'Celsius/-cius','sober/-re'}
NO_SHARED_VARIANTS={'license/-ce','practise/-ice','check/cheque'}

def norm(s):
 s=re.sub(r'[０-９]','',s)
 s=unicodedata.normalize('NFKC',s.replace('Ｇ','-').replace('\U001001b3',"'"))
 return LAYOUT.get(s,s).strip()

def optional(s):
 m=re.search(r'\(([^()]*)\)',s)
 if not m:return [s.strip()]
 return optional(s[:m.start()]+s[m.end():])+optional(s[:m.start()]+m[1]+s[m.end():])

def expand(s):
 out=[]
 pieces=s.split('/')
 for piece in pieces:
  if piece.startswith('-'):
   base=pieces[0]; suffix=piece[1:]
   if s=='connection/-xion': piece='connexion'
   else:piece=base[:-len(suffix)]+suffix
  out+=optional(piece)
 return list(dict.fromkeys(out))

def variants_allowed(s,forms):
 if s in UNVERIFIED_VARIANTS or s in NO_SHARED_VARIANTS:return False
 if '/-' in s:return True
 if '(' in s and '/' not in s:return s not in SEPARATE_OPTIONAL
 return tuple(forms) in SPELLING_SLASH

# Verified lookup aliases do not rewrite the official printed term.
ALIASES={'cliché':'cliche',"coup d'état":"coup d'etat",'microwavable':'microwaveable','résumé':'resume'}
EXTRA_VARIANTS={'cliché':['cliche'],"coup d'état":["coup d'etat"],'microwavable':['microwaveable'],'résumé':['resume','resumé']}
VERIFY_URLS={'microwavable':'https://dictionary.cambridge.org/dictionary/english/microwavable','résumé':'https://dictionary.cambridge.org/dictionary/english/resume'}
scope=[]; all_forms=set(); links=[]
for r in ROWS:
 for ci,c in enumerate(r['cells']):
  normalized=norm(c['text']); forms=expand(normalized)
  s={'id':r['id']+f'-c{ci+1}','officialRow':r['id'],'raw':c['text'],'normalized':normalized,'forms':forms,'pdfPage':r['pdfPage'],'printedPage':r['printedPage'],'kind':'headword' if ci==0 else 'derivative','starred':r['starred'],'parentHeadword':r['headword'],'spellingVariants':variants_allowed(normalized,forms)}
  if normalized in UNVERIFIED_VARIANTS:s['warning']='Printed suffix variant is ambiguous/unverified; not accepted automatically.'
  scope.append(s);all_forms.update(forms)
  if s['spellingVariants']:links.append(forms)

# Source-aware exact lookup; candidates with a collapsed space/hyphen are audited, never silently used.
lookup=collections.defaultdict(list); candidates=collections.defaultdict(list)
wanted={s.lower() for s in all_forms}|set(ALIASES.values())
row_count=0
for row in csv.DictReader((OUT/'ECDICT-ecdict.csv').open()):
 row_count+=1; key=row['word'].lower()
 if key in wanted:lookup[key].append(row)
 collapsed=re.sub(r'[\s-]','',key)
 if collapsed in wanted and key!=collapsed:candidates[collapsed].append(row['word'])

# Union only explicitly validated spelling alternatives. First printed occurrence wins the display term.
parent={s.lower():s.lower() for s in all_forms}
def find(x):
 while parent[x]!=x:parent[x]=parent[parent[x]];x=parent[x]
 return x
def union(a,b):
 a,b=find(a),find(b)
 if a!=b:parent[b]=a
for forms in links:
 for b in forms[1:]:union(forms[0].lower(),b.lower())
by_group=collections.defaultdict(list)
for s in scope:
 for form in s['forms']:by_group[find(form.lower())].append((form,s))

def definitions(d):
 raw=d['translation']
 lines=[x.strip() for x in raw.replace('\\r\\n','\n').replace('\\n','\n').replace('\\r','\n').splitlines() if x.strip()]
 # Remove specialist-only lines if general senses exist. Retain original raw text separately.
 general=[x for x in lines if not re.match(r'^\[[^\]]+\]',x) and not re.match(r'^(?:[a-z]+\.)?\s*\[[^\]]+\]',x)]
 chosen=general or lines
 typed=[x for x in chosen if re.match(r'^[a-z]+(?:\.[a-z]+)*\.\s',x)]
 if typed:chosen=typed
 # Mixed-language scraps stay in the raw source, while the learning display uses Chinese segments.
 chosen=['; '.join(p.strip() for p in line.split(';') if re.search(r'[\u4e00-\u9fff]',p)) if ';' in line else line for line in chosen]
 chosen=[x for x in chosen if x]
 pos=[]; meanings=[]
 for line in chosen:
  m=re.match(r'^([a-z]+(?:\.[a-z]+)*\.)\s*(.+)$',line)
  if m:pos.append(m[1]);line=m[2]
  meanings.append(line)
 return ('\n'.join(meanings),'/'.join(dict.fromkeys(pos)),lines,chosen)

catalog=[]; matched_raw={}; missing=[]; suspect=[]
for group,items in by_group.items():
 forms=list(dict.fromkeys(f for f,s in items)); term=forms[0]
 # Prefer a headword's primary spelling over derived/alternate appearances where possible.
 primary=[f for f,s in items if s['kind']=='headword' and f==s['forms'][0]]
 if primary:term=primary[0]
 variants=[f for f in forms if f.lower()!=term.lower()]
 sources=list({s['id']:s for _,s in items}.values())
 dicts=[]
 for form in [term]+variants+([ALIASES[term]] if term in ALIASES else []):
  ds=lookup.get(form.lower(),[])
  ds=sorted(ds,key=lambda d:(d['word']!=form,d['word'].islower()!=form.islower()))
  dicts+=ds
  for d in ds:matched_raw[d['word']]=d
 available=[d for d in dicts if re.search(r'[\u4e00-\u9fff]',d['translation'])]
 selected=available[0] if available else None
 meaning,pos,rawlines,chosen=definitions(selected) if selected else ('','',[],[])
 if term=='résumé' and selected:
  chosen=[line for line in rawlines if line.startswith('n.')]
  meaning='\n'.join(line[2:].strip() for line in chosen);pos='n.'
 if term=='a' and selected:
  meaning='一个';pos='art.'
 if term in EXTRA_VARIANTS:variants+=EXTRA_VARIANTS[term]
 flags=[]
 if not selected:flags.append('missing_dictionary_definition')
 if selected and (not re.search(r'[\u4e00-\u9fff]',meaning) or re.match(r'^(?:见|同|参见)\s*[A-Za-z]',meaning.strip())):flags.append('definition_requires_review')
 if any(s.get('warning') for s in sources):flags.append('unverified_printed_variant')
 e={'term':term,'meaning':meaning,'pos':pos,'variants':variants,'pages':sorted(set(s['pdfPage'] for s in sources)),'starred':any(s['starred'] for s in sources),'derivative':all(s['kind']=='derivative' for s in sources),'officialHeadwords':list(dict.fromkeys(s['parentHeadword'] for s in sources)),'officialRows':list(dict.fromkeys(s['officialRow'] for s in sources)),'officialCellIds':[s['id'] for s in sources],'definitionSource':'ECDICT' if selected else '', 'definitionStatus':'missing' if not selected else ('review' if 'definition_requires_review' in flags else 'dictionary'),'phonetic':selected['phonetic'] if selected else '', 'frequency':int(selected['bnc'] or 0) or int(selected['frq'] or 0) if selected else 0,'sourceTranslation':selected['translation'] if selected else '', 'dictionaryWord':selected['word'] if selected else '', 'qualityFlags':flags}
 if selected:e['definition']=selected['definition'];e['definitionSourceUrl']=EC+'/blob/'+COMMIT+'/ecdict.csv';e['definitionTreatment']='general-senses-selected'
 if term in ALIASES:e['dictionaryLookupNote']='Verified equivalent spelling; '+('noun senses only' if term=='résumé' else 'same word')
 if term in VERIFY_URLS:e['verificationUrl']=VERIFY_URLS[term]
 if term=='résumé':e['phonetic']='ˈrez.ə.meɪ';e['phoneticSource']='https://dictionary.cambridge.org/dictionary/english/resume'
 if term in CORRECTIONS:
  correction=CORRECTIONS[term]
  e['meaning']=correction['meaning'];e['pos']=correction['pos']
  e['definitionSource']='Cambridge Dictionary (targeted verification)'
  e['definitionSourceUrl']='https://dictionary.cambridge.org/dictionary/english-chinese-simplified/'+term
  e['definitionStatus']='verified'
  e['definitionTreatment']='selected-and-normalized-gloss'
  e['correctionReason']=correction['reason']
 elif not e['pos'] and selected and term not in {'am'}:
  m=re.match(r'^([nvasr])\.?\s',selected['definition'])
  if m:e['pos']={'n':'n.','v':'v.','a':'adj.','s':'adj.','r':'adv.'}[m[1]]
 e['sensesUsed']=chosen
 e['homographRows']=len(set(e['officialRows'])) if sum(s['kind']=='headword' for s in sources)>1 else 0
 catalog.append(e)
 if not selected:missing.append({'term':term,'variants':variants,'pages':e['pages'],'forms':forms,'candidates':list(dict.fromkeys(t for f in forms for t in candidates.get(f.lower(),[])))})
 if flags:suspect.append({'term':term,'flags':flags,'meaning':meaning})

catalog.sort(key=lambda e:(e['term'].lower(),e['term']))
for name,data in [('official-scope.json',scope),('catalog.json',catalog),('dictionary-matched.raw.json',matched_raw),('missing-definitions.json',missing),('definition-review.json',suspect)]:
 (OUT/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
counts={'officialDeclaredHeadwords':5418,'officialPrintedDerivedTotal':2551,'extractedHeadwordRows':len(ROWS),'extractedDerivativeCells':sum(s['kind']=='derivative' for s in scope),'extractedStarredHeadwordRows':sum(r['starred'] for r in ROWS),'expandedUniqueForms':len(all_forms),'catalogEntries':len(catalog),'practiceReadyEntries':sum(e['definitionStatus'] in {'dictionary','verified'} for e in catalog),'missingDefinitions':len(missing),'dictionaryCsvRows':row_count,'reviewEntries':len(suspect),'targetedDefinitionCorrections':len(CORRECTIONS)}
(OUT/'build-stats.json').write_text(json.dumps(counts,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(counts,ensure_ascii=False));print('MISSING',json.dumps(missing,ensure_ascii=False))
