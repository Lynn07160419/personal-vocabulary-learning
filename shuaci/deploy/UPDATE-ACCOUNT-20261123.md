# 用户名、密码与密保登录

2026-11-23（Asia/Shanghai）正式站代码已更新；真实账号的首次设置由用户在网页完成。

## 当前版本

- 正式学习入口 https://39.96.206.228/words/cet 。账号设置 https://39.96.206.228/words/login?manage=1 。
- 发布 /var/www/shuaci/releases/20261123-v5-ime，current 已切换。服务 shuaci，127.0.0.1:3216，原 64 MB heap / 192 MB 内存上限 / 70% CPU 配额不变。
- 只重启 shuaci，不改 Nginx、安全组或其他应用。原有缓存资源随新版本保留，旧学习页仍可请求已加载版本的资源。
- 发布包 /Users/lynn/Documents/网页发布/刷词/20261123-v5-ime.tar.gz。
- SHA256 4b1f3df6b0696b7f82dee7ba6a6385c510b17107b353889c3a188fe8cc15ee77。

## 登录与恢复

- 一个私人账号。首次设置必须持有既有登录会话，匿名不能注册或认领学习记录。设置后旧访问码登录立即停用。
- 用户名 2–32 字符，密码 12–128 字符，密保问题 6–120 字符，答案支持至少 2 个汉字，非中文至少 6 字符，上限 128 字符；密码支持 Unicode 与空格，服务端不裁剪或忽略密码字符。
- 用户名按 NFKC、小写与首尾空格归一化。密保答案额外折叠连续空白、忽略大小写，页面说明这些规则。
- 密码与答案独立随机盐，scrypt N=16384、r=8、p=5、64 字节哈希，最多 2 个并行 KDF，避免耗尽服务器内存。
- 账号信息 auth_owner、会话版本 auth_session_versions 保存在原 SQLite 中；学习表完全不改。既有 auth_sessions 表结构不变。
- 账号设置或修改更换当前会话并注销其他会话；密保重设使所有旧会话失效，之后需新密码登录。修改账号必须再次验证当前密码。
- API 校验 Host / Origin，使用 HttpOnly / Secure / SameSite=Strict Cookie；登录和找回分别持久限速，密保尝试每 IP 5 次 / 15 分钟，全站 15 次 / 15 分钟。
- 密码、密保答案不进 URL、前端持久存储、日志或学习 JSON 备份。它们不是多因素认证，强度仍取决于用户选择的秘密。
- 设计参考：[OWASP 密码存储](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)、[密保问题](https://cheatsheetseries.owasp.org/cheatsheets/Choosing_and_Using_Security_Questions_Cheat_Sheet.html)。

## 备份与进度

- 更新前两库在线备份 /var/backups/shuaci-account-20261123/，已下载到 /Users/lynn/Documents/网页备份/刷词/20261123-account/，完整性通过。
- 切换时再保存 cet-at-switch.sqlite。上线后主词库 revision 1、六级 revision 2 的 payload SHA256 与切换前完全一致；保留 1 份摸底、0 条答题。
- 原医学英语站点未改动，主词库 488 项仍保留。本次没有再次清空任何学习记录。
- 没有为真实账号代设密码或密保答案；生产页面已打开并交给用户本人填写。

## 验证

- 30 项账号及学习逻辑测试通过；会话表兼容调整后 12 项账号测试再次通过。
- 22 项隔离 HTTP 检查通过：迁移、密码登录、密保恢复、双设备同库、旧登录失效、幂等与并发冲突、原有进度完全一致。
- TypeScript 与正式构建通过；64 MB heap 下完整接口测试通过。
- Chrome 验证首次设置表单、用户名密码登录、密保问题展示和进入学习页。390 px 手机布局无横向溢出。
- 真实生产学习库未写入测试账号、测试密码或虚假答案；凭据流程的修改测试均使用隔离数据。

## 回滚边界

在真实用户名密码未设置前，可回到 v2-light 并保留最新数据库。真实账号一旦设置，不得回滚到仍接受旧访问码的版本；应在兼容当前账号表的版本上修复。完整 SQLite 包含账号哈希与会话，应按私有备份保存。

## 中文短答案调整

根据用户反馈，中文答案允许 2 个汉字起填，英文仍需 6 字符；前端 minlength 为 2，服务端按文字类型校验。中文「纸船」的设置、保存与恢复测试通过。两次代码更新均未改动学习 payload。补充备份 /var/backups/shuaci-account-cn-20261123/cet-at-switch.sqlite。新的正式设置页已另开，未刷新用户正在填写的原标签页。


## 中文输入法修复（v5-ime）

- 原答案框使用 password 类型，触发 macOS Chrome 对密码字段的输入法限制。首次设置和密保找回的答案框现在从首次渲染起均为 text / inputmode=text；输入时显示答案。真正的密码框保持原样。
- 仅修改输入控件与说明文字；密保答案仍只保存独立盐与 scrypt 哈希。没有修改账号校验、学习状态或数据库结构。
- TypeScript 与生产构建通过。Chrome 正式页确认 type=text、inputmode=text、autocomplete=off；本地文本框保留中文示例。自动化未完成微信输入法的原生拼音合成验收，最终由用户继续输入确认。
- 只重启 shuaci；current 指向 20261123-v5-ime，检查时 MainPID 4478、NRestarts 0。切换前后 notebook revision 1、cet_state revision 2 的 payload 哈希完全一致。
- 服务器备份 /var/backups/shuaci-ime-20261123/cet-at-switch.sqlite。发布脚本 deploy/update-ime.sh。
- 正式新标签页显示新说明，保留给用户本人完成账号设置。未刷新用户已填写的旧标签页，未代填或提交凭据。截图 artifacts/ime-input-production.jpg。
