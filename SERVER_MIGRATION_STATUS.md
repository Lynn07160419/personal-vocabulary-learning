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
