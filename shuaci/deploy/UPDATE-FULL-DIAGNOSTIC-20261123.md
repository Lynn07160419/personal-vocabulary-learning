# 全词库逐词摸底（2026-11-23）

入口 https://39.96.206.228/words/cet 。代码版本 20261123-v7-full-diagnostic。

## 范围与流程

- 当前词库共 7,863 个去重词形，其中 7,861 个有释义可测，2 项待核。全库范围不再限制为 60 个抽样词。
- 先逐词完成英译中，然后依次补测已能独立完整回忆词义的词的中译英、拼写。不会／不完整／借助提示的词暂缓后两项，保留“未测”，不伪造答错事件。
- 每组最多 10 题，未测词打乱顺序；可随时退出、刷新或换设备继续。摸底不受每日新词上限截断。用户也可从计划页转入学习与复习。
- 已测数量来自全部历史事件的逐词去重结果，不从抽样推算。完成一组、已测过、一次想起和已巩固分别处理。
- 旧 60 题会话及已答结果直接计入全库覆盖。新批次使用 assessment=full，防止旧版队列迁移将进阶摸底误改为英译中。恢复旧备份仍兼容。
- 完成批次列表最多保留 250 组；所有答题事件、卡片和覆盖统计持续保留。未完成的批次不被淘汰。
- 保存时只复制被修改的状态容器，减少全量深拷贝；版本未变的同步检查只查 revision，不反复读取全部学习记录。

## 验证

- 18 项引擎及存储测试通过，含全词库循环、超过 60 题继续、三能力覆盖、不会跳过、旧 60 题保留、超过 250 个历史批次、并发条件改变、备份恢复。
- 1 项真实 HTTP 集成测试完成 70 题，并覆盖重启、丢失回执后重试、冲突和恢复备份。
- 隔离大数据测试：7,861 个词 × 3 能力，共 23,583 条事件及卡片，在 64 MB Node heap 下通过真实 HTTP 读取、新建最后一组、保存最后一题及版本轮询。测试数据没有写入生产。
- TypeScript、正式构建通过；Chrome 以隔离旧 60 题数据打开新首页，显示 60 / 7,861，可继续另一组 10 题，刷新保留同题。
- 日志 artifacts/full-diagnostic-tests.log、full-catalog-http.log、full-diagnostic-build.log。

## 部署

- 包 /Users/lynn/Documents/网页发布/刷词/20261123-v7-full-diagnostic.tar.gz。
- SHA256 5592b4cc7bb98e60da271780b3c03f405b5570d3d18c1f30b019d306dd426a55。
- 脚本 deploy/update-full-diagnostic.sh：切换时保存最新 SQLite；只更新代码、重启 shuaci，不清空或上传本地数据。
- 服务器备份 /var/backups/shuaci-full-diagnostic-20261123/cet-at-switch.sqlite。
- 本机固定备份 /Users/lynn/Documents/网页备份/刷词/20261123-full-diagnostic/cet-at-switch.sqlite。
- 后续回滚不得恢复过期数据库。v6 仍有 60 题抽样限制，且不认识 full 标记；如需撤回应在保留全库兼容性的版本上修复。

## 正式验收结果

- current 已切换至 v7-full-diagnostic；shuaci active/running，PID 5410，NRestarts 0。
- 切换前后 notebook revision 1 和 cet_state revision 73 的 payload SHA256 完全相同；60 条回答和 60 张能力卡保留，未清空任何进度。
- Chrome 正式首页显示英译中 60 / 7,861、中译英和拼写各 0 / 7,861，“继续全库摸底”入口可见。生产没有代答或新增测试会话。
- 截图 artifacts/full-diagnostic-production.jpg。
