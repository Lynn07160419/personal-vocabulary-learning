# 六级学习补充内容的来源与边界

`learning-notes.json` 是 60 个通用学术、校园生活词条的答后学习补充，不是完整六级词库，也不是官方大纲、真题或课件原文。它不能替代大纲词条的覆盖核对。内容编写与查阅日期：2026-11-23（上海时区）。

## 数据结构

文件顶层是 JSON 数组。每项包含：

- `term`：小写词形，用作匹配键。
- `meaningFocus`：本条语境所考的词性与重点义项，不代表该词只有此义。
- `contextEnglish`、`contextChinese`：原创英文语境与对应中文译文；译文不夹带目标英语词形。
- `collocation`：常见搭配或句法框架。
- `mnemonic`：以“助记：”明确标识的原创场景或词形联想，不作为词源事实。
- `confusable`：易混词与用法对照数组。它供答后讲解，不等于可自动接受的拼写变体或同义答案。
- 可选 `etymology`：仅 10 项，包含词源简述 `text` 和可核查的原始词典条目 `sourceUrl`。

学习内容应在作答后揭示。`contextEnglish`、`collocation`、`mnemonic`、`confusable` 可能含有目标词、近义词或其他答案线索，不应直接显示在未作答的拼写题中。若用英文例句作填空提示，必须先隐藏目标词。中文译文是对应例句的译文，可用于语境式中译英，但需要告知本轮目标词或提供词库内明确提示，不能把所有自然的同义表达武断判错。

## 释义和原创内容

60 个重点义项已与本目录 MIT 授权的 ECDICT 常见义项对照。ECDICT 的部分中文释义较旧或不够完整，因此这里用简洁的当代中文表述指定语境义，不复制其中的专科义串；它们是学习补充释义，不标称 ECDICT 原文。来源文件与许可见同目录 `ECDICT-ecdict.csv`、`ECDICT-LICENSE` 和词库主来源说明。

对较容易因旧释义产生误解的三项，另外核查了 Merriam-Webster 的当代释义：[`sustainable`](https://www.merriam-webster.com/dictionary/sustainable) 的“能够持续维持”、[`substantial`](https://www.merriam-webster.com/dictionary/substantial) 的“数量相当大”，以及 [`efficient`](https://www.merriam-webster.com/dictionary/efficient) 与 effective 的侧重点。这些中文说明仍是简要转述，并非词典原文。

英文例句、中文译文、助记和易混对照为原创，没有复制 Merriam-Webster 的例句。故事中的师生、社团、调查与研究结果均为虚构学习场景，不表示用户的真实经历或一项实际研究的发现。助记中以字形、搭配或场景建立联想的说法，不宣称历史构词来源。

`analyze` 的用法对照指出英式拼写 `analyse`；是否接受该变体仍由应用的规范化和允许变体规则决定，不能依赖学习说明的文本匹配。

## 经查核的词源

以下只简要转述 Merriam-Webster 条目中的 **Word History → Etymology**，不整段转载，也不把现代中文联想冒充历史解释：

| 词条 | 核查依据 |
| --- | --- |
| accumulate | [Merriam-Webster：accumulate](https://www.merriam-webster.com/dictionary/accumulate)；拉丁语 accumulare、cumulare，与堆积有关。 |
| adjacent | [Merriam-Webster：adjacent](https://www.merriam-webster.com/dictionary/adjacent)；拉丁语 adjacere，处于近旁。 |
| coherent | [Merriam-Webster：coherent](https://www.merriam-webster.com/dictionary/coherent)；拉丁语 cohaerens，与相接、相连有关。 |
| compensate | [Merriam-Webster：compensate](https://www.merriam-webster.com/dictionary/compensate)；拉丁语 compensare、pensare，与平衡、称量有关。 |
| consent | [Merriam-Webster：consent](https://www.merriam-webster.com/dictionary/consent)；动词词源追溯至 consentire、sentire，与共同感受、同意有关。 |
| contradict | [Merriam-Webster：contradict](https://www.merriam-webster.com/dictionary/contradict)；contradicere，由 contra 与 dicere 构成。 |
| deduce | [Merriam-Webster：deduce](https://www.merriam-webster.com/dictionary/deduce)；deducere，原义引走。 |
| derive | [Merriam-Webster：derive](https://www.merriam-webster.com/dictionary/derive)；derivare 原指引水，rivus 为溪流。 |
| empirical | [Merriam-Webster：empirical](https://www.merriam-webster.com/dictionary/empirical)；empiric 与 -al，远源为希腊语 empeirikos。 |
| hypothesis | [Merriam-Webster：hypothesis](https://www.merriam-webster.com/dictionary/hypothesis)；希腊语，与 hypotithenai（放在下面、假定）有关。 |

其余 50 项没有填 `etymology`。未核实的历史来源不靠字母切分推测。

## 内容检查

- 60 个词形唯一，必需字段齐全。
- 每个英文语境恰好出现一次目标词原形，便于生成单空提示。
- 中文语境不含目标英语词形；它保留对应句义，不把英文答案嵌在译文中。
- 每项有一条可操作的易混对照；同词多义提示明确标记具体义项。
- 10 条词源均有上述可核查来源，其余不填写。
- 这批内容只提供答后理解支持。回忆与拼写是否掌握，应依据用户实际独立作答记录，不能因看过例句或词源就算作掌握。

## 2026-11-27 首次勘误（历史状态）

首次勘误由 `scripts/audit-cet-enrichment.py` 生成，随后按下一节补齐例句。共扫描 7,861 条，展示 129 个词的核对例句、17 个词的有源构词或词源，以及 5,891 个词的 ECDICT 结构化词形。其余未经逐条核对的补充例句与 AI 事实解释暂时撤下。详见 [逐条审查记录](audit-20261127/README.md)。

复习中未独立完成的题先进入讲解，讲解确认单独保存，不产生答题分数；完整回忆仍直接继续。摸底只负责检查。

## 初次导入记录（历史版本，已被以上勘误替代）

`enrichment.json` 为**词库全部 7861 个有释义词形**提供例句、词根词缀、词源历史与记忆辅助，由 `/api/cet/note?term=...` 按词读取，不随 catalog 首屏下发。原有 60 条 `learning-notes.json` 人工札记及 10 条经 Merriam-Webster 核查的词源保持不变，展示时优先级更高。

### 来源

| 内容 | 来源 | 许可 / 说明 |
| --- | --- | --- |
| 例句（3845 条） | 本页按语感原创，见 `.shuaci-enrich` 下的 `sentences.tsv` 与 `manual-extra-*.tsv` | 原创；不与任何检索资料对照 |
| 其余例句、常用搭配、用法提示、近反义、词根分析、词缀分析、发展历史与文化背景、单词变形、记忆辅助、词族、小故事 | [vocab4u 词条页](https://vocab4u.suilang.net/)（抓取 6311 个与词库匹配的词条，0 失败）；少量缺词由 [DictionaryByGPT4](https://github.com/Ceelog/DictionaryByGPT4) 补齐 | 两者内容逐条一致、同源；底层开源词本为 **CC BY-SA 4.0**（署名 + 相同方式共享），网页已保留来源链接与许可标注 |

vocab4u 的 `robots.txt` 允许抓取 `/w/` 词条页，禁止 `/assets/` 与 `/data/`；本次只抓取了词库实际匹配的 6311 个词条页，未抓全站 13554 条。该站 `/credits` 说明正文为自行整理并保留权利，部分数据来自 ECDICT（MIT）与 Word Atlas（CC BY 4.0）；因此这里**不把新增内容标称原创或权威词典释义**。

### 准确性边界（重要）

这些词根、词源与历史段落**本身是 GPT-4 生成的公开词本内容**，不是 Etymonline、OED 或 Merriam-Webster 的权威考据，个别条目可能存在构词或年代上的错误。网页统一标注「AI 生成整理，仅供记忆参考，不保证词源准确」，并保留可点击的来源链接。原有 10 条经 Merriam-Webster 逐条核查的词源仍单独列出、优先级更高，两者不混为一谈。

### 展示与安全

补充内容只在**作答后的「放进语境里记」折叠区**与用户主动点开的词条详情中出现，不作为未作答题目的提示。例句与讲解不参与填空判分；回忆与拼写是否掌握仍以实际作答记录为准。所有分区都带来源标签（本页原创 / 人工核对 / 现成资料 / 现成公开词本），不会把引用内容冒充原创。

### 生成与复核

生成脚本：`output/hotwords-discrimination-20261127/working/merge-enrichment.py`；抓取脚本：`.shuaci-enrich/scrape.py`。复核结果：7861 词条、**0 词缺例句**；6209 词有词根词缀、6206 词有词源历史、6201 词有记忆辅助、6192 词有小故事；1551 词在现成词本中无对应词条，只有本页原创例句，不编造词源与助记。


## 2026-11-27：补齐每个可练词的语境

当前 `enrichment.json` 覆盖 7,861 个可练词，零缺例句。155 项为编辑编写或核对的内容，7,706 项为既有学习素材经 hy4-flash 辅助校订后的句子、译文和简短用法。机器校订不标作人工逐句核验。沿用素材时保留原出处，涉及公开词本的改编继续按 CC BY-SA 4.0 署名与共享。

原有句子优先保留；纠正截断、翻译错位、代词或否定意义不对应、用近义词替换目标词等问题。除批量校订外，目标词/词形覆盖与中英完整性逐条检查，抽查发现的问题另记在 `sentence-edits-20261127.json`。重点补充了 betray 的背叛与不经意流露两种用法，依据 Cambridge 词条编写原创例句。

- [Cambridge：betray](https://dictionary.cambridge.org/dictionary/english/betray)
- [Cambridge：retarded 的使用限制](https://dictionary.cambridge.org/dictionary/english/retarded)
- [Cambridge：retard 的动词义](https://dictionary.cambridge.org/dictionary/english/retard)

校订结果一次性存入词库，不在每次学习时自动调用付费模型。新字段 `sentenceUsage` 是句中用法，不能当作历史词源；旧词源继续仅显示带有查核来源的字段。没有改写主词库或学习记录。

完整覆盖记录：`sentence-review-20261127.json`。重建入口：`scripts/merge-reviewed-sentences.py`，校订检查点存于固定目录 `/Users/lynn/Documents/网页资料/刷词/20261127-sentence-review`。报告 token 数为已保留的调用用量，早期格式失败的部分调用未记入，不用于精确账单。

## 2026-11-27：同源词与可核查的词源

新增 `word-families.json`，首批六组：retain / retention / retentive，simulate / simulation / similar，receive / reception / receptive，deceive / deception / deceptive，perceive / perception / perceptive，maintain / maintenance。词义和词源按每组记录的 Merriam-Webster 词条核对，以中文概括；助记单列为“联想”。词族只按明确列出的词形关联，不根据相似拼写推断同源关系。

retention 的正文明确解释 retinēre、tenēre、retentus 与 retent- 的关系，并单独说明 retent 的名词用法。相关词作为学习讲解展示，不自动添加学习任务或改写主词库。查核链接逐条保存在 JSON 中并在网页可点开。

词族正文在揭晓答案后的“放进语境里记”、错后讲解及词条详情中直接显示；词源内容不折叠，只有依据链接折叠。揭晓前仍只展示英文例句。通过已有单词补充内容接口按需下发，不调用付费模型，不改变答题记录、能力状态或个人笔记。
