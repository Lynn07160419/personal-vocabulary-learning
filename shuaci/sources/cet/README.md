# 六级词库来源与核对记录

这份数据以考试院《全国大学英语四、六级考试大纲（2016年修订版）》的英文词表为范围，收录主词目和同一表内实际列出的派生词。官方没有提供中文释义、词性、读音；这些字段另行标明来源。四级基础词不能从六级复习范围中简单删掉，★只表示官方六级增量标记。

## 当前可用数据

- `catalog.json`：7863 条合并纯拼写变体后的词条，7861 条有可练释义，2 个异常变体待核。
- `metadata.json`：来源、数量口径、许可、覆盖状态、文件哈希与局限，适合随应用保留。
- `official-scope.json`：每个印刷单元格的原写法、规范化词形、主词/派生词身份、页码及行标识，共 7896 格。
- `official-rows.raw.json`：5377 个印刷行，保留各单元格与字符位置，可检查表格提取。
- `dictionary-matched.raw.json`：命中的 ECDICT 原始记录，包含未删改的中文和英文释义。
- `definition-corrections.json`：22 个经过词典原页定向核对的释义修正及原因。
- `missing-definitions.json`、`definition-review.json`：显式待核项目。
- `independent-text-check.json`、`audit-result.json`：独立提取比对及覆盖检查结果。

运行时只需要 catalog 和 metadata。`definitionStatus` 为 `dictionary` 或 `verified` 且 meaning 非空才能加入评分。`dictionary` 表示词典资料经过格式与领域义筛选，不代表逐条人工审校；`verified` 表示针对已发现问题进行原页核对后选义整理，并不声称文字是词典逐字原文。

## 完整性与数量口径

[官方目录](https://cet.neea.edu.cn/xhtml1/folder/16113/1588-1.htm)链接到[官方完整 PDF](https://cet.neea.edu.cn/res/Home/1704/55b02330ac17274664f06d9d3db8249d.pdf)。下载文件共 215 页，词表位于 PDF 第 21–149 页（印刷页 16–144）。

官方说明和末页印刷总数为 **5418 主词目、2551 派生词**。实际可见表格为 128 个完整页面各 42 行，加末页 zoom 一行，即 **5377 个印刷行**；派生列实际提取 **2519 个单元格**。主词行和派生格合计 7896 格。展开括号、斜杠形式并按词形去重后为 8018 个不同形式，合并可互换的英美拼写后形成 7863 条学习记录。

数字差不能直接说成漏了 41 个词，也不能把 7863 条称为官方主词目数。尚未找到能把印刷总计与实际格数完全对应的官方统计说明或勘误，因此 metadata 明确记录 `declaredOfficialCountReconciled: false`。市场上的“6500词”“8000词”可能使用不同的词形/派生计数，未用这些标签替代实际覆盖核对。

提取采用 pdfplumber 字符坐标定位行与列，并与独立 pypdf 文本逐页比较：129 个词表页面的英文字符、变体符号与排列次序全部一致。原始的主词行和派生格全部能映射到 catalog，未通过补造词目凑总数。

规范化包括：将 PDF 特殊字体编码的 `Ｇ` 恢复为连字符，将私用字形恢复为撇号，将 `accordingto`、`babyboomer`、`oughtto`、`owingto` 中因 PDF 字体定位丢失的空格恢复。原字符、坐标与原写法全部保留。`hero/heroine`、`a/an`、`insure/ensure` 等不是无条件互换的拼写，因此拆为不同词；`license/licence`、`practice/practise`、`story/storey` 也未粗暴互设为所有语境的可接受答案。

## 待核两项

原表确实印有 `Celsius/-cius` 与 `sober/-re`，页面已渲染检查。按这个写法机械展开会产生 **Celcius、sobre**，但未找到可靠释义或可接受英语变体依据。两项保留在审计及待完善清单中，meaning 为空；不会作为练习题或正确拼写答案。正常的 **Celsius、sober** 已纳入练习。没有悄悄把官方原文改成猜测的其他词。

## 释义与许可

主体中文释义来自 [ECDICT](https://github.com/skywind3000/ECDICT)，固定提交 `39cfb9672c0906b63569e0453c2e6abfb9ab182a`。完整 CSV 有 770611 条记录。[上游该版本 LICENSE](https://github.com/skywind3000/ECDICT/blob/39cfb9672c0906b63569e0453c2e6abfb9ab182a/LICENSE) 声明 MIT，版权声明保存在 `ECDICT-LICENSE`。该项目是汇编词典，不能将上游许可声明等同于我们逐项核验了其全部历史数据来源。

显示规则在脚本中公开：保留原译义；有普通义时不让 `[医]`、`[计]` 等专门领域义独占；删除混入的命令使用说明；同义词、词性及普通多义项仍然保留。发现 affordable、funding、download、upload、laptop 等有明显错误或只有偏狭专业义后，逐个查 [Cambridge Dictionary](https://dictionary.cambridge.org/) 原页，形成 22 个选义整理的修正。每条有 `definitionSourceUrl`、`definitionTreatment` 和 `correctionReason`。这是个别短释义的来源引用，不是开放许可的剑桥词典整表；未下载商业六级词书词库。

microwavable 的字典查找使用已核实的英式拼写 microwaveable；résumé 只选择 resume 记录的名词义，并单独核对读音，不把动词“恢复”的读音/释义套给简历。cliché、coup d'état 的不带重音符查找也显式记录。

官方 PDF 没有发现独立开放数据许可；PDF、整份 ECDICT CSV、网页 HTML、页面截图是本地来源档案，已在本目录 `.gitignore` 中排除，避免不必要地放进部署包或公开 GitHub。公开页面应展示来源链接和 ECDICT 致谢，不宣称中文释义来自考试院。

## 复现

在项目根目录运行：

```sh
/Users/lynn/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3 scripts/cet-source-extract.py
python3 scripts/cet-source-build.py
python3 scripts/cet-source-audit.py
```

`cet-source-extract.py` 只读官方 PDF，并生成原始行；`cet-source-build.py` 只读来源数据并建立 catalog；`cet-source-audit.py` 检查全页/全格映射和生成 metadata。源文件已固定哈希。语境例句、助记和词源由独立文件提供，不在这里虚构成词典或考纲内容。当前 60 条学习补充均已验证属于提取范围。
