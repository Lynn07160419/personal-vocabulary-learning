"""Additional words in the Unit 5/6 word-building exercises, with slide provenance."""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
slides={(x['unit'],x['page']):x for x in json.loads((root/'sources/root-affixes/slides-5-6.json').read_text())}
# English exercise definitions are faithfully translated and visibly labelled.
rows=[
 (5,241,'osteoplasty','骨成形术',['root-osteo','root-plasty'],'the branch of surgery concerned with bone repair or bone grafting',None),
 (5,242,'neuroblast','神经母细胞',['root-neuro','root-blast'],'an embryonic cell from which a nerve cell develops',None),
 (5,242,'transfusion','输血',['root-trans'],'the process of transferring whole blood or blood components from the donor to the recipient',None),
 (5,244,'cardiovascular','心血管的',['root-cardio','root-vasculo'],'Advances in _____________ imaging have significantly improved the accuracy of diagnosing heart-related conditions.','https://dictionary.cambridge.org/dictionary/english-chinese-simplified/cardiovascular'),
 (5,246,'hemostasis','止血',['root-hemo'],'the body’s process of stopping bleeding, involving clot formation to prevent excessive blood loss',None),
 (6,207,'panophobia','泛恐惧症；对一切事物的恐惧',['root-pan'],'a fear of everything',None),
 (6,147,'heterogeneity','异质性',['root-hetero'],'heterogeneity n. [U] (fml.) the fact of consisting of parts or things that are very different from each other 异质性','course'),
 (6,207,'proteomics','蛋白质组学',['root-ics'],'the branch of biochemistry concerned with the structure and analysis of the proteins occurring in living organisms',None),
 (6,146,'monogenic','单基因的',['root-mono'],'monogenic a. of or relating to an inherited character difference that is controlled by a single gene 单基因的','course'),
 (6,11,'genomics','基因组学',['root-geno','root-ics'],'genomics n. 基因组学','course'),
 (6,56,'epigenetic','表观遗传的',['root-epi'],'epigenetic alteration n. a change in the chemical structure of DNA that does not change the DNA coding sequence 表观遗传改变','https://medlineplus.gov/genetics/understanding/howgeneswork/epigenome/'),
 (6,208,'thrombin','凝血酶',['root-thrombo'],'Targeting the receptor for _________ is being explored as a potential future therapy for certain types of cancers.','https://www.merriam-webster.com/medical/thrombin')]
items=[]
for unit,page,term,meaning,families,quote,source in rows:
 s=slides[unit,page];assert quote in s['text'].replace('\n',' ') or (term in s['text'].lower() and page in (244,246,208)),(unit,page,term)
 original=source=='course'
 trans=None if original else {'text':meaning,'basis':'课件英文释义译文' if source is None else '结合课件语境与参考资料的译文','reference':source}
 items.append({'term':term,'meaning':meaning if original else None,'translation':trans,'families':families,'sources':[{'unit':unit,'page':page,'preview':s['preview'],'term':term,'meaning':meaning if original else '', 'breakdown':'构词练习中的词','quote':quote}]})
(root/'lib/roots-exercise-56.json').write_text(json.dumps({'checkedAt':'2026-12-07','items':items},ensure_ascii=False,indent=2)+'\n')
print('Exercise entries:',len(items),'course Chinese:',sum(x['meaning'] is not None for x in items))
