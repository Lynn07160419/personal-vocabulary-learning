# 9 月底学习记录复查与固定存储

## 恢复结果

本轮没有找到可核验的 9 月底完整学习数据库或 JSON 导出，没有用测试数据、旧快照或浏览器草稿替换当前学习记录。

- 项目、桌面、下载、文稿、废纸篓、临时目录及当前持久目录中的数据库／备份候选已检查；目标 `/tmp/vocabulary-story-learning-0928` 及另一预览目录 `/tmp/vocabulary-mobile-preview-0928` 已不存在。
- 原项目 D1 数据仍为 9 月 21 日旧副本，已在此前恢复到持久目录；它不含 9 月底的新故事、计划或诊断记录。
- 在词汇网页任务的 9 月 27–30 日运行记录中确认了上述临时路径，未找到完整快照输出。运行记录中的测试数据不作为个人学习记录恢复。
- 9 月 30 日部署目录里的 before-vocabulary.html 和 after-vocabulary.html 只有页面 HTML，不含学习快照。
- 对 Codex 四处 Local Storage 和 Chrome 的 Default、Profile 1、Profile 2 做了只读副本检查（包括压缩 LevelDB 数据）。仅输出词汇网页相关键，未修改原浏览器存储；诊断副本检查后移除。
- 找到 `http://localhost:5173` 的 `campus-report-draft:local_seedy`：`base=null`、`lead=careful`、`evidence=[]`、`budget=followup`、`reply=""`。没有日期、正文或学习成绩，无法归为 9 月底记录。单独保存到持久目录 `recovery/2026-10-19-browser-draft.json`，未导入。
- Time Machine 未列出本机 APFS 快照；外部备份列表因权限错误无法确认。不能据此断言外部备份不存在。
- 历史服务器入口 39.96.206.228:8080 的 `/api/health` 返回 Nginx 404；未登录服务器或改动远程数据，不能据此判断服务器上的历史数据库是否仍在。

如果取得 9 月底导出的 JSON、旧数据库（包括配套 WAL）或外部系统备份，应先恢复到独立副本，核对日期和记录内容，再决定合并；不要直接替换现库。

## 当前数据与启动

固定目录：`/Users/lynn/Library/Application Support/personal-vocabulary-learning`。

- 主库 `app.sqlite`，489 个词条，revision 190。
- 此次重启前后 payload SHA-256 均为 `1ec4fc7226e691684053e8e5c61cefb3dcf9a1c9dc1e422332c26a12969f2c9a`，未变更个人数据。
- `npm start`、`npm run start:local` 和项目中的 `启动背词网页.command` 使用同一固定目录与 http://127.0.0.1:3200/。
- 本地入口拒绝其他 APP_DATA_DIR、目录符号链接重定向、缺失或无 owner 快照的数据库；通用服务器默认拒绝临时目录。测试需显式设置 `ALLOW_EPHEMERAL_TEST_DATA=1`，日常本地入口强制关闭它。
- 每次启动与每次写入前，在 `backups/automatic/` 生成新的 SQLite 在线备份，包含 WAL 中的已提交内容。先写 `.partial`，完成后原子改名；失败不执行待保存写入。
- 写前备份是上一个版本，最新已保存状态在主库。备份不自动删除；未提交浏览器草稿不包含在数据库备份里。此机制不是异地灾备。
- 仍是本机后台服务，没有新增开机自启或付费托管。

## 验证

- 持久化专项 4 项、原单元测试 42 项、公开服务集成 1 项、私密服务集成 2 项全部通过。
- 专项覆盖临时路径及符号链接拒绝、备份完整性、并发版本检查、备份失败不写入、缺失数据库不静默新建。
- 类型检查及 Next.js 生产构建通过。
- 当前主库、改动前备份和启动备份 SQLite integrity_check 均为 ok；本地 `/`、`/api/health`、`/api/study` 均为 HTTP 200。
- 本轮只核验数据和服务，没有改动页面布局；未用真实用户数据进行测试写入。
