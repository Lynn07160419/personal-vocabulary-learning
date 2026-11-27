# 英译中优先摸底（2026-11-23）

正式入口 https://39.96.206.228/words/cet 。当前发布 /var/www/shuaci/releases/20261123-v6-reading-first。

- 初步摸底按原分层规则抽取 60 个词，全部先测英译中；每组 10 题。
- 后续练习中，只有最近一次英译中独立完整回忆，才安排同词的中译英和拼写。没想起、不完整或用过提示，先练词义；跳过的能力保持未测，不生成虚假评分或 FSRS 卡片。
- 各能力分开保存。已经会的词隔开至少 5 个其他词或 2 分钟才再出现。新近完整想起的词，其未测中译英、拼写会优先于完全未见词补测。
- 兼容旧队列：只改未提交题目并换任务 ID，保留已答事件、卡片、设置和已答任务。旧页面提交冲突后可读取最新记录，原草稿另存；迁移在 SQLite 事务内完成，并可处理旧备份恢复。

## 用户授权清空的七条摸底

用户在注释中明确要求清空已完成的 7 条初步摸底回答。切换时服务器仍为 revision 9、7 条回答、7 张能力卡、1 个初步摸底会话，脚本按数量及会话范围校验后才执行。

- 切换前完整在线 SQLite 备份：/var/backups/shuaci-reading-first-20261123/cet-at-switch.sqlite。
- 本机固定备份：/Users/lynn/Documents/网页备份/刷词/20261123-reading-first/cet-before-clearing-seven.sqlite，权限 0600。
- 清空这 7 条回答、对应卡片和初步摸底会话，更新 epoch 防止旧页面提交恢复旧进度；revision 10，0 条答题、0 个会话。
- 保留 CET 设置、重点词、教练记录与密钥、个人账号和原有通用词库。主词库 payload SHA256 仍为 d828bea29e797af78dcbea89cc8dc48205713ce164ede953eece7a5e52ff5bb9。
- 账号已由用户本人设置，生产仍要求登录。原医学英语服务及资料没有再次修改。

## 发布与验证

- 发布包 /Users/lynn/Documents/网页发布/刷词/20261123-v6-reading-first.tar.gz，SHA256 7a58d61db4028149a01fd8b96cfb90524912188ed94f5159bdb3452a78403e54。
- deploy/update-reading-first.sh 仅重启 shuaci；服务 active/running，验收时 PID 5007、NRestarts 0。Nginx、安全组和其他服务不变。
- 14 项引擎及存储测试、1 项完整 60 题隔离 HTTP 测试通过，包括不会／不完整／提示三种跳过、认识后开放、再次忘记重新关闭、旧队列迁移、幂等、双设备、重启、备份恢复和冲突。
- TypeScript 与正式构建通过。Chrome 隔离页面选“没想起”后自动换另一个英译中词，并显示后两项暂不测试。正式页已验证新规则与 0 记录的“开始摸底”入口，没有向生产写入测试答案。
- 页面证据 artifacts/reading-first-production.jpg；构建日志 artifacts/reading-first-build.log。
- 回滚只换兼容账号的代码目录，保留最新数据库。清空前的 7 条如需找回，从上述快照按恢复流程另存当前进度后处理。
