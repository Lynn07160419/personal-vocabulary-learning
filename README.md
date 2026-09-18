# 拾词 · 六级与医学英语

仅供所有者使用的个人词汇网页。学习记录保存在 Sites D1，浏览器存储只保存尚未同步的操作草稿。没有实时 AI 请求、广告、排行榜或断签惩罚。

## 内容与学习规则

- 医学英语 184 项，保留课程 Markdown 中的原词条；学术英语起步包 60 项，不宣称是完整官方六级词表。
- 每词两个原创学习例句、释义、词性及搭配；适用条目有拆词与易混提示。内容可在网页内修订；需新增词义时创建独立义项，不重置原义项。
- 默认每天最多 5 个新词，综合模式交替选择两个方向。额度在上海时区跨设备统一计算。
- TS-FSRS 5.4.2，默认参数，目标保留率 0.9。识义、拼写、听辨各自保留状态。此参数不等于实际记忆率保证。
- 提示或拼写错误强制 Again；连续三次未独立回忆暂停该能力，补学后手动恢复。跨日表现要求同一能力两次练习相隔至少 24 小时。
- 拼写仅接受主词与显式列出的变体，统一大小写、空白和常见连字符。不会把近似拼写判对。
- 词义依靠揭晓答案后的自评；没有伪装成 AI 的关键词语义评分。
- 场景练习是理解活动，不计入独立回忆统计。全站不提供诊疗建议。

## 私密部署与数据

只可使用 Sites owner-private 发布方式。平台在进入 Worker 前限制唯一所有者，并提供可信登录身份。应用再次核验登录，以及首次由私密入口绑定的 owner.user_id；其他用户返回 403，缺少身份返回 401。绝不能绕过私密网关公开原始 Worker，或将此站点改为共享访问而不重新设计授权。

notebook 表以所有者为主键，保存完整版本化 JSON；使用条件 UPDATE / 首次 INSERT OR IGNORE 实现原子版本比较。全部写操作携带 UUID 幂等键；答题事件同时保留永久事件 ID。跨设备旧版本返回 409，不无声覆盖。模板的本地模拟登录仅在开发服务器有效，不包含在生产鉴权入口中。

没有后台自动扣费服务或外部模型密钥。发音使用浏览器设备声音；没有英语声音时不安排听辨任务。第一版需要网络，不承诺完整离线使用。

单份云端快照限制为 1.8 MB，以避免 D1 单值限制。超限拒绝写入并保留旧数据，页面会要求备份后维护扩容；不自动裁剪历史。若长期累计逼近此限，应将答题事件迁移至独立表，保持备份兼容。词表单次导入最多 500 行；完整备份恢复上限 2.5 MB。恢复需要确认，服务端完整校验引用，不部分覆盖。

## 开发与验证

- npm run dev：本地开发（模板本地模拟账号），访问终端所示地址。
- npm run db:generate：生成追加式迁移。
- 使用 Sites build-site.mjs 构建后，按模板 README 原指令运行 Wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/迁移文件.sql。不要重复应用已执行的迁移。
- npx tsc --noEmit：类型检查。
- node_modules/.bin/tsx --test tests/learning.test.ts：词库完整性与调度逻辑。
- node tests/browser.mjs：本机 Chrome 完整 UI、断网恢复、幂等、冲突、手机布局测试。测试仅使用 localhost:5173，结束恢复测试前的本地数据；不运行于生产地址。Playwright 使用 Codex 本机依赖路径，可按其他机器环境调整。
- tests/authorization.mjs：仅对构建后的 localhost Worker 执行身份与恢复校验，不向线上发送模拟身份。
- WebMCP 提供只读统计及打开词库动作；不提供代答或自动评分工具。普通 Chrome 未暴露原生 document.modelContext 时，仅执行合同模拟测试，不能声称原生集成已验证。

## 资料与内容说明

英文例句与中文释义为本项目编辑内容，并非词典逐字转载；AI 辅助整理不等于人工专家审定。医学词汇请结合课程教材核对。重点核对资料：

- 主动回忆实验：https://pubmed.ncbi.nlm.nih.gov/18276894/
- 间隔练习综述：https://pubmed.ncbi.nlm.nih.gov/16719566/
- FSRS 实现：https://github.com/open-spaced-repetition/ts-fsrs
- NCI 医学词典：https://www.cancer.gov/publications/dictionaries/cancer-terms/
- NCBI ophthalmoplegia：https://www.ncbi.nlm.nih.gov/medgen/45205
- American Heritage neurosis 历史用法：https://ahdictionary.com/word/search.html?q=neurosis
- 六级考试内容：https://cet.neea.edu.cn/html1/report/16123/201-1.htm

原课程文件未修改。所有测试生成的数据仅存在本地开发数据库，不进入生产种子内容。
