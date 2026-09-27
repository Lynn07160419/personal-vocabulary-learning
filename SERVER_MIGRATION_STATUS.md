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
