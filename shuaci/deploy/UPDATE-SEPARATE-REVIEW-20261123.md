# 独立摸底与复习入口

2026-11-23 已更新正式站 https://39.96.206.228/words/cet 。

## 行为

- 「全库摸底」只检查未测的词和能力，每组最多 10 题；先英译中，词义能独立回忆后才允许测中译英和拼写。
- 「复习已测词」只包含已有答题记录的薄弱能力及到期能力。摸底失败或回忆不完整后立即进入复习计划，不需要等全库摸底结束。
- 两个入口不会在同一组混题；未完成的队列分别保留，切换后从各自断点继续。
- 新建队列时，同词隔开 5 个其他词或 2 分钟才可再出现。复习不以未测词补足 10 题。
- 旧复习队列若包含未测能力，只移除未答的这些任务，留给摸底；历史评分、卡片、已答任务和摸底队列保留。迁移可重复执行。

## 数据与发布

- 发布目录：`/var/www/shuaci/releases/20261123-v8-separate-review`。
- 原版本：`/var/www/shuaci/releases/20261123-v7-full-diagnostic`。
- 仅重启 `shuaci`，PID 5961，检查时 NRestarts 0；Nginx、账号和其他站点保持原配置。
- 切换前停止服务后用 SQLite backup API 获取最新快照。切换前后 `cet_state` revision 76、62 条回答、62 张能力卡和完整 payload 哈希一致。
- 六级 payload SHA256：`76136ef45d838dd46da48dfca5933db7eee4c53c21e43f5fc2b59254b682b91d`。
- 主词库 revision 1、payload SHA256 `d828bea29e797af78dcbea89cc8dc48205713ce164ede953eece7a5e52ff5bb9`，保持不变。
- 正式页面验收时用户已继续答题，显示英译中 63 / 7,861；验证未写入真实测试答案。
- 服务器备份：`/var/backups/shuaci-separate-review-20261123/cet-at-switch.sqlite`。
- 本机备份：`/Users/lynn/Documents/网页备份/刷词/20261123-separate-review/cet-at-switch.sqlite`，0600 权限，完整性检查通过。
- 发布包：`/Users/lynn/Documents/网页发布/刷词/20261123-v8-separate-review.tar.gz`。
- 发布包 SHA256：`bd71593dd55beb9b6cba383b95847c0889ccb351347c828deddbe539a458f95d`。
- 部署脚本：`deploy/update-separate-review.sh`；保留旧静态资源供已打开的标签页使用，失败时只回滚代码、不回滚数据。

## 验证

- 23 项引擎及服务端测试通过，覆盖模式分离、即时进入复习计划、间隔、双队列续接、旧任务迁移和进度保留。
- 1 项 HTTP 集成测试通过，包含超过 60 词的逐词摸底、进程重启、重复提交、设备冲突、备份恢复及复习任务范围。
- TypeScript 检查、生产构建通过。
- 隔离浏览器验证：摸底 `severity` 与复习 `acceptable` 来回切换，各自仍在原题；390 px 手机视口无横向溢出，两个入口都可见。
- 正式站 7 个私有 API 拒绝匿名访问，7 个静态资源返回 200，原账号保持有效。
- 证据：`artifacts/separate-review-tests.log`、`separate-review-http.log`、`separate-review-build.log`、`separate-review-deploy.log`、`separate-review-public.log`、`separate-review-production.jpg`、`separate-review-mobile.jpg`。

后续发布继续使用服务器最新数据库。禁止将本机预览或验证数据上传覆盖生产。
