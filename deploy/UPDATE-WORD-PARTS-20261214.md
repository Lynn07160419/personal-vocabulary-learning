# 例词卡片显示构词成分

例词揭晓后，按课件原拆分列出每个构词成分：课程中收录的词根显示中文释义与所在单元，本组词根高亮；课件未单列的成分只显示词形并标注“课件未单列”，不补充课件外释义。构词练习中的词没有逐段拆分，改为列出所属词族及释义。

## 正式站发布

2026-12-14 更新 http://39.96.206.228:8080/roots ，程序 commit `7248ca235baafb5b67af80e1a578282d61327b8d`，部署脚本 `deploy/deploy-word-parts-20261214.sh`（沿用 12-07 流程：隔离端口预检 → 停服一致快照 → 切换目录 → 核对进度）。

切换前后学习库 revision 均为 882，169 条答题记录、49 张卡片、乱序进度均保留，payload 未变（SHA256 `c0b3141b497c83f52916818e95829f9a3f565127d6fefd9a5561f9fed1d960a7`）。只重启医学词汇服务，未覆盖数据库。

构建在本机不含 `shuaci/` 的干净导出中完成：该目录当前的类型错误会阻断整站构建，与本次改动无关。

服务器快照：`/var/backups/vocabulary-word-parts-20261214/`；本机快照：`/Users/lynn/Documents/网页备份/词根词缀/20261214-word-parts/`。旧程序目录 `/var/www/personal-vocabulary-before-word-parts-20261214` 保留，回滚时只移回程序目录，不要恢复旧 SQLite。

## 补充释义（同日第二次发布）

课件拆分中未单列讲解的 130 个成分（如 cephal/o、-us、-itis）补充中文释义，存于 `lib/roots-part-glossary.json`，卡片上标注“补充释义”，说明为非课件原文；课件括号内的原注照常显示。程序 commit `ce90eca86553bc49f7801ac52a63c43808e0cdda`，脚本 `deploy/deploy-part-meanings-20261214.sh`。

切换前后学习库 revision 均为 890，177 条答题记录、52 张卡片、乱序进度保留，payload 未变（SHA256 `ec525ae65280c0b458bcfef5addcd3de18fa963e6a02005d7de968937b9ac2f5`）。服务器快照 `/var/backups/vocabulary-part-meanings-20261214/`，本机快照 `/Users/lynn/Documents/网页备份/词根词缀/20261214-part-meanings/`。

## 保存状态提示（同日第三次发布）

12:10 一次评分请求在用户与服务器之间延迟十余秒才到达（服务器负载约 0.05、无换页，答案最终已保存），页面期间只把按钮置灰、没有任何说明。现在卡片上依次显示“正在保存…”“网络有点慢，还在保存这次回答，不会丢失…”；超时或断线后 1.5 秒用同一答案 ID 自动重试（服务器按幂等处理，不会重复计数），并提供“立即重试”。本地以人为延迟 14 秒的请求验证：自动重试后进入下一题，该答案只记录一次。

程序 commit `ab5ec102c7b612114314dab7ec016c5f22b3a0c0`，脚本 `deploy/deploy-save-status-20261214.sh`。切换前后学习库 revision 均为 933，220 条答题记录、69 张卡片、乱序进度保留，payload 未变（SHA256 `5368e388e6b5ba3e5b41b4cc2edc7dd219098526ea366ac7a37ad2d4f1029b0e`）。服务器快照 `/var/backups/vocabulary-save-status-20261214/`，本机快照 `/Users/lynn/Documents/网页备份/词根词缀/20261214-save-status/`。

## 键盘操作与例词搜索（2026-12-14）

- 代码提交：52d21418307a6a17e10ddf90f5649960d0562ccb（上一版 ab5ec10）。
- 内容：练习、切换页面、词族浏览、开始练习都可只用键盘完成，按 `?` 查看快捷键；搜索框直接列出匹配的例词（英文或中文释义），回车跳到该词并展开释义。
- 发布脚本：`deploy/deploy-keyboard-20261214.sh`。第一次运行因临时验证服务名沿用旧名而在切换前停止，线上未受影响；改名后重跑成功。
- 只换程序，未替换学习库：切换前后同步版本 1122，答题记录 408 条，卡片 127 张，乱序进度 1 份，payloadUnchanged=true。
- 服务器备份：`/var/backups/vocabulary-keyboard-20261214/`（initial.sqlite、cutover.sqlite、verification.json）；旧程序保留在 `/var/www/personal-vocabulary-before-keyboard-20261214`。

## 期末词表（2026-12-14）

- 代码提交：2db3b41922140bb3ff2d4f2da311a4dced894631（上一版 52d2141）。
- 内容：整合《医学英语第1-6单元中英对照词表》384 行、342 个词。新增“期末词表 · 第 1–6 单元”范围（默认）和 Unit 1、Unit 2。答案以词表中文为准，课件写法不同的 61 个词在答案下方保留“课件原文”。第 1–2 单元按词表相邻词的共同成分分为 28 组，词根释义标为补充说明、非课件原文。乱序一遍的上限由 300 项提高到 1000 项。
- 发布脚本：`deploy/deploy-final-list-20261214.sh`，切换后另经正式站 API 读回学习记录核对。
- 只换程序，未替换学习库：切换前后同步版本 1250，答题记录 536 条，卡片 167 张，乱序进度 1 份，payloadUnchanged=true；API 读回 1250 / 536 / 167。
- 服务器备份：`/var/backups/vocabulary-final-list-20261214/`；旧程序保留在 `/var/www/personal-vocabulary-before-final-list-20261214`。
