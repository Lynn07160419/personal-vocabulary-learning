# 服务器迁移进度

- 项目：/Users/lynn/Desktop/大三上/个人词汇学习网页
- 授权：仅本地修改与测试；不连接 ECS、不部署、不提交或推送。
- 阶段：开始实现，默认回环端口 3100，保留 Cloudflare 文件。
- 未迁移任何真实 D1 数据。目标：SQLite、CLI 初始化所有者、安全会话、CSRF、独立生产启动、备份导入工具。
- 测试：尚未执行。

## 本地实现结果

- 已新增 Node/SQLite 运行路径；Cloudflare/D1/Sites 文件仍保留，未用于 ECS 运行路径。
- 已新增普通单所有者登录：scrypt 哈希、CLI 初始化、HttpOnly/SameSite 会话、CSRF、Origin 校验、登录限流。
- 已新增仓库外 SQLite 数据目录、WAL、健康检查、在线 backup、空库 JSON 导入和新文件恢复工具。
- 真实启动命令：`npm run build:server`；`APP_ORIGIN=http://127.0.0.1:3100 ALLOW_LOCAL_HTTP=1 APP_DATA_DIR=/absolute/outside/repo npm run owner:create`；`npm run start:server`。
- 真实构建产物：`.next/`；生产入口由 `scripts/start-server.mjs` 调用 `next start --hostname 127.0.0.1 --port ${PORT:-3100}`。
- 本地 Node：24.16.0；ECS 声称为 24.20.0，尚未连接验证。
- 本地结果：`npm run build:server` 通过；`npm run typecheck` 通过；`npm run test:unit` 22 项通过；`npm run test:server` 2 项通过（认证、CSRF、CAS、幂等、备份/恢复、WAL、HTTP 安全策略）。
- `npm run lint` 仍有原项目已有问题及少量迁移文件风格问题；不以 lint 作为阻断构建的条件，详见终端日志。
- 未迁移真实 D1 数据；没有 D1 导出文件。未连接 ECS、未修改 info-hub、未提交或推送 Git。
- 后续修复：数据目录仓库外检查已改为基于 server/database.mjs 的真实项目根路径；Next 构建、类型检查、服务测试在修复后再次通过。

## 公开共享模式（2026-09-27，实施中）
- 已确认目标目录与干净工作区；仅本地修改、不部署、不推送。
- 显式 PUBLIC_SHARED_MODE=1；默认私有。公开模式共用原 owner 笔记，不删除账号/数据。
- 将验证真实生产 HTTP、跨访客共享、来源防护、限流、输入、冲突与幂等。

## 公开共享模式本地验收结果

- 仓库已核对：origin = Lynn07160419/personal-vocabulary-learning；开始时工作区干净。
- 仅 PUBLIC_SHARED_MODE=1 开启公开模式；默认保留私有登录与 HTTPS 策略。
- 公开首页无登录，所有请求共用原 notebook(user_id=owner)。保留 owner、sessions、notebook，不删除或重置数据库。空库无需初始化账号。
- 页面顶部显示公开共用及 HTTP 未加密提示；禁用登录/登出 API，隐藏退出按钮。
- 写入不依赖 session：强制固定 Origin、跨站标记检查、JSON、流式 2.5 MB 上限；非法 JSON 返回 400。全进程读 600/min、写 120/min。
- 保留学习输入校验、revision CAS、operationId 幂等；不开放原始数据库、备份文件或服务器管理接口。
- 改动：server/database.mjs、server/public-access.mjs；lib/storage.ts；主页、登录页、Notebook；study/login/logout API；package.json；公开集成测试与部署文档。
- `npm run build:server -- --webpack`：通过，产物 .next/；生产启动仍为 npm run start:server（回环 3100）。
- `npm run typecheck`：通过。
- `npm run test:unit`：22/22 通过。
- `npm run test:server`：2/2 私有生产集成测试通过。
- `node --test tests/public-server.test.mjs`：1/1 通过，含空库无账号读写、主页提示、两次独立请求共享、CAS、幂等、非法来源/输入/体积、限流、私有已有数据及密码哈希保留、无文件/管理端点。
- 真实旧 D1 数据和服务器数据均未读取或迁移；测试只使用临时 SQLite。未修改 Nginx/info-hub，未 SSH/部署/提交/推送。
- 未验证：真实浏览器交互、ECS Node 版本、低内存新版构建、公网 IP 入口；此前 800 MiB/600 MiB heap/CPUQuota=50% webpack 结果是协调任务报告，不代表新版 ECS 验收。
- 风险：共享学习 JSON 允许访客导出/恢复修改（不含密码/会话）；HTTP 不加密；Origin 不是身份认证，非浏览器客户端可伪造；总量限流可能导致共享临时不可用，重启重置；原有 lint 问题未在本次修复。

## 故事学习与今日遇词（本地）
- 四章统一接入 StoryLearning：对话分支、语境填词、服务器保存反馈、显式推进。第一/二章提供学习改编版；旧 campus 字段保留，不删除旧报道/路线。
- 新增 storyLearning（旧备份默认空）：active、每章 step/ready/choice、带原句的遇词事件。学习快照与备份沿用 revision CAS / operationId。
- 今日遇词按上海日期列出练过的词、释义、原句、作答历史、补充笔记入口；原练习保留为“补充复习”。
- 新词初见/提示/24小时内错答不计独立回忆；只对允许新词或到期且未暂停的拼写能力调度FSRS；超额和未到期只记录遇词。到期先答题避免先看到原句。
- 测试：类型检查与webpack构建通过；29单测通过；真实Chrome移动尺寸完成答案提交、刷新反馈、推进、第二页面接续及今日遇词验证，无pageerror。
- 当前12道固定语境填词题；自由中译英语义评分和自动生成薄弱词剧情未实现。故事选择不是记忆评分，当前自动评分仅限确定答案的词汇拼写。
- 未部署、未推送；本地独立预览 http://127.0.0.1:3200/ ，测试数据独立于线上。

## 单词三步学习（2026-09-29，本地）
- 固定认识词义 → 语境四选一 → 拼写，每词三次；服务端按 stage 拒绝跳步，三阶段结束才进入下个剧情词。
- 每一步保存、刷新接续；旧进度缺少 stage 默认2，保留旧完成状态；新词从0开始，不清空历史。
- 意义阶段明确为阅读确认，不伪装评分；选词不计拼写；即时三步拼写不视为跨日掌握。
- 31项单测、类型检查、webpack生产构建通过；真实Chrome手机宽度完成三阶段与刷新接续验证。
- 本地3200已重启；线上未变，未推送。

## 2026-09-29 划词工具恢复（仅本地）
- 新故事三步学习组件接入 SelectionLookup：桌面划选、手机长按选词，支持连续短语；优先词库释义，手动触发 MyMemory 翻译并注明外部服务。
- 收藏复用 save-word 的版本冲突与幂等流程，保留已有词条 ID、笔记和进度，添加上下文例句；拼写阶段查询标记使用提示。
- 请求取消、超时、失败反馈、重复收藏保护；移动端底部弹窗限制高度并可滚动。
- 验证：typecheck、31 项单元测试、服务器生产构建通过；独立临时 SQLite 的 Chrome 自动验证词库释义、短语翻译（模拟外部响应）、收藏后刷新、去重、390px 布局、翻译失败禁止空释义保存。未验证外部翻译服务实时可用性。
- 本地预览 http://127.0.0.1:3200 已重启；未提交、推送或部署到 ECS。

## 2026-09-29 连续故事中的三次遇词（仅本地）
- 四篇故事各新增六段后续情节，与原三段相接：先在对话中认识三个词，再在新的事件里选择完整回应，最后通过交稿、交接便签、分享问答完成拼写。词序为 ABC → ABC → ABC，每个词跨情节出现三次。
- 新进度使用 flow=story，逐词旧进度保持原推进顺序并提供“从故事开头重读”；不清空历史事件、词库、笔记或 FSRS 数据。
- 记录对应情节原句；保留划词工具、提示标记、版本冲突和操作幂等机制。
- 验证：32 项单元测试（包含全部四篇的九段推进、序列化恢复、幂等与旧进度兼容）、TypeScript、生产构建通过；390px Chrome 完整走通药房九段，验证整句选择、拼写、刷新续读、结尾、重读、划词弹窗、无横向溢出及浏览器异常，并查看手机截图。
- 本地预览仍为 http://127.0.0.1:3200；未提交、推送或部署。

## 2026-09-30 第五、六章与 GitHub 更新
- 新增《雨声里的录音室》（dental / procedure / consent）与《闭展前的最后一页》（resistant / immune response / combat），每篇九段连续剧情，复用现有词库。
- 章节校验改为根据故事目录验证，支持六章；词库 Markdown 已在仓库中，本次没有新增词条。
- 32 项单元测试覆盖六章三次遇词、旧进度和序列化恢复；生产构建、公开模式及登录模式服务器测试通过。
- Chrome 手机尺寸完整走通两篇共十八段，验证短语拼写、刷新恢复、结尾、无横向溢出与浏览器异常。
- 本次按用户要求提交并上传最新项目至 GitHub；仅更新本地预览，未连接或部署 ECS。
