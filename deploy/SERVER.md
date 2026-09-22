# ECS 服务器版（尚未部署）

仅根路径部署。生产构建为 `.next/`，不是 `dist/server.js`。保留 public、package.json、node_modules、scripts、server 和配置文件。

## 环境与启动

要求 Node 24；本机验证为 24.16.0，ECS 24.20.0 还须复测。Node 内置 SQLite 无需新增 native 数据库依赖。单实例运行，不启动 cluster。

环境文件放 `/etc/personal-vocabulary-learning/env`，root 所有 0600，由 systemd 读取：

```
APP_ORIGIN=https://your-vocabulary-domain.example
APP_DATA_DIR=/var/lib/personal-vocabulary-learning
PORT=3100
NODE_ENV=production
```

不包含明文密码。生产不设置 ALLOW_LOCAL_HTTP；应用拒绝 HTTP origin。必须由可信 TLS 终结代理提供 HTTPS，这项配置不能证明外部已真正部署 TLS。代理必须限制 Host，不缓存私密页面/API，限制请求体至 3 MB，覆盖转发头；不要对外开放 3100。当前只有 HTTP 的 ECS 不应启用公网登录。

本机测试可设置 APP_ORIGIN=http://127.0.0.1:3100、ALLOW_LOCAL_HTTP=1，数据目录必须为仓库外绝对路径。

```
npm ci
npm run build:server
npm run owner:create
npm run start:server
```

CLI 仅交互终端接受密码（12–256 字符、双次输入、隐藏回显）。没有公开注册，也不使用 Sites 身份头。保留的原 Cloudflare 路径尚未作双平台回归，不建议混用。

数据库文件 app.sqlite + WAL/SHM 位于独立数据目录。密码为随机 salt 的 scrypt 哈希；7 天会话 token 在数据库内只存 SHA-256；HttpOnly、SameSite=Strict、HTTPS Secure Cookie；写操作还校验固定 APP_ORIGIN 和会话 CSRF。全账户 15 分钟 10 次登录限制，存在被恶意请求暂时锁定的可用性代价。当前没有密码重置 CLI，丢失密码需维护流程，不可删除学习库来重置密码。

## 导入、备份和恢复

无真实 D1 导出，未迁移真实数据。空库使用当前内置词库与初始故事。Git 词库更新不会自动覆盖已经保存的个人快照。

```
npm run import:server -- /absolute/word-notebook.json
npm run backup:server -- /var/backups/personal-vocabulary-learning/NEW.sqlite
node scripts/restore-server.mjs /absolute/backup.sqlite /absolute/NEW-directory/app.sqlite
```

JSON 导入仅接受 format=word-notebook/schema=1 的完整导出，执行引用验证，目标 notebook 必须为空且所有者已初始化。没有从未知 D1 文件自动猜测数据格式。数据库恢复写入新文件、原文件不变，并撤销旧会话；恢复时停止本应用，校验新库，切换 APP_DATA_DIR 后重启。绝不可直接复制运行中的主 SQLite 文件而忽略 WAL。

每日通过在线 backup API 备份，保留 7 日/4 周/3 月，生成校验和，定期离机加密备份与恢复演练。备份含密码哈希及私密数据，目录 0700、文件 0600；不加入 Git。首次迁移保留 D1 JSON 原始副本。代码回滚与数据库回滚分开，回滚前再次备份，旧版须验证兼容。

## 服务器隔离

代码 /var/www/personal-vocabulary-learning；数据 /var/lib/personal-vocabulary-learning；独立账户 personal-vocabulary；服务 personal-vocabulary-learning；端口 3100（上线前查占用）。绝不使用 info-hub 的 3000/3001、目录或服务。

systemd 文件仅样例，确认 node 实际路径后使用。代码 root 所有、服务用户只读，数据用户可写。健康检查 GET /api/health 仅返回状态，不暴露数据；反向代理应限制外部访问该端点。

暂不提供可直接应用的 Nginx 修改；独立 HTTPS 域名根路径优先。/vocabulary/ 仍未支持：需统一修改资源、fetch、跳转、Cookie Path，不能仅通过 Nginx 去前缀宣称支持。

## 验收

```
npm run build:server
npm run typecheck
npm run test:unit
npm run test:server
npm run lint
```

生产集成测试使用临时仓库外 SQLite 和真实 next start，绑定 127.0.0.1:3100。必须先确认端口空闲。旧 browser 脚本仍依赖 Sites/本机 Chrome，不要用于生产库；需要后续移植浏览器回归。首次真正上线前完成 Linux、TLS 代理、跨设备浏览器验收。
