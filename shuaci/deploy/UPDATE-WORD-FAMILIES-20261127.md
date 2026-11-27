# 同源词与词源讲解（2026-11-27）

正式入口：https://39.96.206.228/words/cet

北京时间 2026-11-27 18:05 发布 `20261127-v13-word-families`，目录 `/var/www/shuaci/releases/20261127-v13-word-families`。

揭晓后的语境讲解、错后学习与词库详情新增“同源词，一起记”。首批六组展示相关词、词性、核心意思、词形变化、词源及单独标注的联想，逐项保留 Merriam-Webster 依据。retention 明确说明 retinēre、tenēre、retentus、retent- 与 retent 的关系；词源正文默认展开。揭晓前仍只有英文例句。

数据独立存于 `sources/cet/word-families.json`，由词条补充接口按需附加；不改主词库、队列或学习记录，不自动调用付费 AI。新增关联只匹配已核对词形。

类型检查、正式构建及 67 项测试全部通过。浏览器检查了揭晓前不渲染词族释义、揭晓后默认显示词源、390 px 手机布局无横向溢出，以及正式站 retention 详情的实际展示。匿名请求七类私有接口返回 401，静态资源与构建匹配，医学站返回 200。

发布前在线读取并备份，切换前停止 shuaci 后再次取一致快照。最终 revision 364，279 条回答、220 张能力卡、23 组会话、7 条个人笔记及复习 9/10 断点全部保留。CET payload SHA256 切换前后均为 `9078553ba8f29981ec82d45ab5b412fe360f4509c19ed0db084b09a050348b95`；账号与通用词库不变。只重启 shuaci（PID 28912、NRestarts 0）；医学 PID 728、Nginx PID 966 不变。

服务器备份：`/var/backups/shuaci-word-families-20261127/cet-at-switch.sqlite`。本机备份：`/Users/lynn/Documents/网页备份/刷词/20261127-word-families/cet-at-switch.sqlite`。备份权限 0600，发布包不含数据库、笔记或密钥。

发布包 SHA256：`bc43e20a87675acee132805aa48c9367eb423960356d0183aa684ea95045e82e`。如需回退，只切回 v12-reading-context 的代码并重启 shuaci，保留当前 `/var/lib/shuaci` 数据。
