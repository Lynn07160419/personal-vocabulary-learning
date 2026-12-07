"""Extract Unit 5/6 word-building tables verbatim from audited slide extraction."""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
slides=json.loads((root/'sources/root-affixes/slides-5-6.json').read_text())
# Chinese meanings translate each slide's English heading; examples below are exact source text.
forms={
 5:[('hem/o','血液','词根'),('vas/o','管；血管','词根'),('vascul/o','血管','词根'),('oste/o','骨','词根'),('hist/o','组织','词根'),('chondr/o','软骨','词根'),('angi/o','血管','词根'),('hydr/o','水；液体','词根'),('con-','一起；共同','前缀'),('pluri-','几个；多个','前缀'),('trans-','穿过；横跨','前缀'),('neo-','新的','前缀'),('-ar','属于……的；与……有关的','后缀'),('-blast / -blasto / -blastic','胚胎或未成熟细胞；芽','后缀'),('-cyte / -cytic','细胞；与细胞有关的','后缀'),('-genesis','形成；发育；生成','后缀'),('-plasty','手术修复；重建','后缀')],
 6:[('cis','切','词根'),('gen/o','产生；起源','词根'),('lymph/o','淋巴组织','词根'),('aden/o','腺','词根'),('thromb/o','血液凝块','词根'),('myel/o','脊髓；骨髓','词根'),('pan','全部；每一个','词根'),('syn-','一起；同时','前缀'),('mon/o','一个；单一','前缀'),('heter/o','其他；不同；相反','前缀'),('ep/i-','在……上；在……旁；附着于','前缀'),('leuk/o','白色','前缀'),('erythr/o','红色','前缀'),('poly-','多个；许多','前缀'),('all/o','其他；不同','前缀'),('-ics','……的科学研究或应用','后缀')]
}
groups=[]
for unit,defs in forms.items():
 selected=[s for s in slides if s['unit']==unit and any(t and t[0]==['Medical Term','Breakdown','Meaning'] for t in s['tables'])]
 assert len(selected)==len(defs)
 for slide,(form,meaning,kind) in zip(selected,defs):
  table=next(t for t in slide['tables'] if t and t[0]==['Medical Term','Breakdown','Meaning'])
  primary=form.split(' / ')[0];slug=primary.replace('/','').strip('-').lower()
  heading=slide['text'].split('\n')[1]
  # For multi-form headings verify each distinctive primary form is on the slide.
  assert primary in heading,(unit,slide['page'],primary,heading)
  rows=[]
  for row in table[1:]:
   assert len(row)==3 and all(row),(unit,slide['page'],row)
   term,breakdown,wordMeaning=row
   rows.append({'term':term,'breakdown':breakdown,'meaning':wordMeaning})
  groups.append({'id':'root-'+slug,'form':form,'meaning':meaning,'kind':kind,'unit':unit,'page':slide['page'],'preview':slide['preview'],'originalHeading':heading,'words':rows})
assert len({g['id'] for g in groups})==len(groups)==33
out={'source':'https://my.feishu.cn/wiki/KDTgwSHtkiyvnZkDnxecpTsLnuc','extractedAt':'2026-12-07','groups':groups}
(root/'lib/roots-source-56.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print('new groups:',len(groups),'table rows:',sum(len(g['words']) for g in groups),'unique words:',len({w['term'].lower() for g in groups for w in g['words']}))
