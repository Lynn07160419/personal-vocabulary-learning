# 2026-10-19 本地恢复与第四课同步

此前 3200 网页使用的 `/tmp/vocabulary-story-learning-0928` 已不存在。搜索项目、桌面、下载、文稿、用户持久目录及临时目录后，未找到该库或对应 JSON 导出。

找到的旧数据为项目 `.wrangler/state/v3/d1/miniflare-D1DatabaseObject/faaf2b0445ab934c3aac48ddf0cdfade8f9bac050be98993748742cdd2cb05fb.sqlite`，文件最后修改于 2026-09-21。只有 `local_seedy` 一份学习快照，revision 188，245 词、一条非空笔记、无复习卡和复习事件；没有后来新增的 storyLearning、studyPlan、诊断记录。它不是 9 月底最新数据。

已先通过 SQLite backup 生成完整旧库备份，再将原快照原样复制到持久化服务器格式的 notebook 表，将 local_seedy 映射为 owner。原始 D1 文件未修改。恢复副本位置：

```text
/Users/lynn/Library/Application Support/personal-vocabulary-learning/app.sqlite
```

同目录 `backups/` 保存原 D1 备份和合并前 SQLite 备份，`RECOVERY.txt` 记录来源；数据目录和备份不进入 Git。

## 第四课合并

```sh
node_modules/.bin/tsx scripts/sync-medical-lesson4.ts \
  '/Users/lynn/Library/Application Support/personal-vocabulary-learning/app.sqlite' \
  '/Users/lynn/Library/Application Support/personal-vocabulary-learning/backups'
```

脚本只接受已经存在的仓库外数据库，要求已有 owner 快照，禁止自动生成空学习库。按 normalize(term) 跳过已有词；不覆盖词义、笔记、卡片或任何其他原快照字段。先在线备份，再在事务内以 revision 和原 payload 条件写入；若并发更新则回滚。超过网页快照容量时拒绝写入。重复运行不改变 revision。

本次新增 47 项，expertise 和 chronic 保留已有内容；恢复库达到 292 词、revision 189。原 245 词及所有其他原始字段已逐项比对保持不变。最新代码的 seedWords 为 314 词，这与恢复库数量不同：既有快照不会被完整种子词表覆盖，本次仅合并第四课。

## 启动

```sh
npm run build:server -- --webpack
node scripts/start-local-persistent.mjs
```

入口 http://127.0.0.1:3200/ 。启动脚本使用上述持久目录；数据库缺失时停止，不悄悄创建空库。服务日志位于同目录 local-server.log。当前服务以后台进程启动，未配置开机自动启动。

仅本地恢复和同步，未连接或更新远程服务器、未提交或推送 Git。以后若取得最新线上导出，应单独备份并核对恢复；本次没有用旧副本覆盖线上记录。
