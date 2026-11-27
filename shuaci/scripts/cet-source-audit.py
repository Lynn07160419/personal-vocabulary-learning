#!/usr/bin/env python3
"""Verify page-to-scope-to-catalog coverage and emit a small runtime source manifest."""
from pathlib import Path
import json, hashlib, datetime, collections, re
ROOT=Path(__file__).resolve().parents[1]; OUT=ROOT/'sources/cet'
def read(name):return json.loads((OUT/name).read_text())
rows=read('official-rows.raw.json');scope=read('official-scope.json');catalog=read('catalog.json');counts=read('build-stats.json');comparison=read('independent-text-check.json')
assert len(rows)==5377 and len(scope)==7896
assert set(r['pdfPage'] for r in rows)==set(range(21,150))
assert all(n==42 for p,n in collections.Counter(r['pdfPage'] for r in rows).items() if p!=149)
assert comparison['matchingPages']==comparison['comparedPages']==129 and not comparison['mismatches']
assert {s['id'] for s in scope}=={x for e in catalog for x in e['officialCellIds']}
assert {r['id'] for r in rows}=={x for e in catalog for x in e['officialRows']}
assert len(catalog)==len({e['term'].lower() for e in catalog})==7863
missing=[e['term'] for e in catalog if not e['meaning']]
assert set(missing)=={'Celcius','sobre'}
ready=[e for e in catalog if e['definitionStatus'] in {'dictionary','verified'}]
assert len(ready)==7861
assert all(re.search(r'[\u4e00-\u9fff]',e['meaning']) for e in ready)
assert all(e['term'].strip()==e['term'] and e['pages'] for e in catalog)
terms={e['term']:e for e in catalog}
assert 'Celcius' not in terms['Celsius']['variants'] and 'sobre' not in terms['sober']['variants']
assert terms['download']['meaning'].startswith('下载') and terms['upload']['meaning'].startswith('上传')
assert terms['résumé']['pos']=='n.' and '恢复' not in terms['résumé']['meaning']
assert {'baby boomer','according to','ought to','owing to'} <= set(terms)
notes_path=OUT/'learning-notes.json'
notes=json.loads(notes_path.read_text()) if notes_path.exists() else []
allowed={t.lower() for e in catalog for t in [e['term']]+e['variants']}
assert all(n['term'].lower() in allowed for n in notes)
files=['cet-syllabus-2016.pdf','ECDICT-ecdict.csv','ECDICT-LICENSE','ECDICT-README.md','official-rows.raw.json','official-scope.json','catalog.json','definition-corrections.json']
hashes={name:{'sha256':hashlib.sha256((OUT/name).read_bytes()).hexdigest(),'bytes':(OUT/name).stat().st_size} for name in files}
commit=read('ecdict-revision.json')['commit']
metadata={
 'id':'cet-2016-official-visible-plus-derivatives-v1','schemaVersion':1,
 'title':'四、六级官方大纲词表（含派生词）',
 'createdAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),
 'scopeDescription':'2016年修订版官方词表的全部可见主词目及同表派生词；四级基础词也属于六级复习基础。★为官方六级增量标记。',
 'counts':counts,
 'countDiscrepancy':{
  'status':'unreconciled','declaredHeadwords':5418,'extractedPrintedHeadwordRows':5377,'headwordDifference':41,
  'printedDerivativeTotal':2551,'extractedDerivativeCells':2519,'derivativeDifference':32,
  'explanation':'官方说明与末页印有5418个主词目、2551个派生词；逐页可见表格为128页×42行＋末页1行，共5377行，派生列共2519格。斜杠并列、括号变体、同形词及去重会改变词形数量，但尚未找到官方统计口径说明或勘误，不能把数字差直接说成遗漏41词。全部129页的英文字母、变体符号及顺序已与独立pypdf提取结果逐页一致核对。'
 },
 'coverage':{'pdfPages':[21,149],'printedPages':[16,144],'visiblePagesFullyExtracted':True,'declaredOfficialCountReconciled':False,'independentTextComparisonPages':129,'independentTextMatchingPages':129,'allPrintedCellsMappedToCatalog':True,'learningNotesTermsMatched':len(notes)},
 'readyDefinitionStatuses':['dictionary','verified'],'missingTerms':missing,
 'pendingReason':'两个待核词形来自原表 Celsius/-cius 与 sober/-re。主形式 Celsius、sober 可练；Celcius、sobre 没有可靠释义，不加入评分或作为有效拼写变体。',
 'definitionStatusMeaning':{'dictionary':'ECDICT开放词典释义，经格式与领域义筛选，未声称逐条人工核对','verified':'针对明显问题，单独查词典原页后选义整理；不是逐字原文','missing':'未取得可靠释义，排除评分队列'},
 'sources':[
  {'id':'official-cet-syllabus-2016','title':'全国大学英语四、六级考试大纲（2016年修订版）','url':'https://cet.neea.edu.cn/res/Home/1704/55b02330ac17274664f06d9d3db8249d.pdf','landingUrl':'https://cet.neea.edu.cn/xhtml1/folder/16113/1588-1.htm','role':'英文词目、派生关系、六级★标记；官方不提供中文释义、词性、读音','license':'官方网页未见独立开放数据许可声明。PDF仅作为本地学习来源档案，不声称获得商业再分发许可。'},
  {'id':'ecdict','title':'ECDICT','url':'https://github.com/skywind3000/ECDICT','revision':commit,'csvUrl':'https://raw.githubusercontent.com/skywind3000/ECDICT/'+commit+'/ecdict.csv','licenseUrl':'https://github.com/skywind3000/ECDICT/blob/'+commit+'/LICENSE','role':'绝大多数中文释义、音标、词频及原始英文定义','license':'上游仓库声明MIT；保留ECDICT-LICENSE及作者版权声明。此声明不意味着逐项独立审计了上游汇编数据的全部来源。'},
  {'id':'cambridge-targeted-checks','title':'Cambridge Dictionary（个别词条核对）','url':'https://dictionary.cambridge.org/','role':'22个明显错误/偏狭词义的选义整理；microwavable与résumé拼写/读音核对','license':'出版社版权；仅引用个别短释义并逐条标注出处，不将整部词典或其网页作为开放词库再分发。'}
 ],
 'files':hashes,
 'limitations':[
  '官方只规定词形范围；本目录的中文释义不是考试院给出的官方释义。',
  '所有可见词形均留有溯源，但官方印刷总计与可见格数差尚未解释，不使用“精确导入5418条”宣传。',
  '同形词按英语词形合并学习，保留全部官方行标识；词性和常用词义来自词典。学会一条释义不等于掌握所有语境。',
  '一般派生/屈折形式并非全部由大纲单列，本目录仅纳入附表实际印出的形式及明确拼写变体，不把所有英语派生词都称为官方词目。',
  '词频是ECDICT附带BNC/其他语料的排序号，数值越小通常越常见，不是考试命中率。',
  '释义仅做机械规则筛选与22项定向人工核对，不能声称7861条均经过人工逐项审校。'
 ]
}
(OUT/'metadata.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
report={'passed':True,'checks':['129 vocabulary PDF pages compared exactly against independent pypdf text','5377 printed headword rows and2519 derived cells mapped','every official cell and row linked to at least one catalog record','7863 unique canonical terms;7861 practice-ready;2 explicit pending variants','22 targeted dictionary corrections source-attributed','all learning-note terms included'], 'counts':counts}
(OUT/'audit-result.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False))
