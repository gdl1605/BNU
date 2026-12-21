# 快跑鸦 · 自托管联机服务

使用 Node.js 22.13 或更高版本及其内置 SQLite，无需安装依赖。在 `server.mjs` 所在目录运行，首次尝试使用临时测试数据。以下命令适用于 Linux 和 macOS。

```bash
node --version
node --test test/*.test.js
export DATA_DIR="$(mktemp -d)"
node server.mjs
```

另一终端运行 `curl -fsS http://127.0.0.1:2086/api/health`。就绪时返回 `{"ok":true,"version":6,"rooms":true,"leaderboard":true}`。管理页在同机打开 <http://127.0.0.1:2087/>。测试完成后在服务终端按 Ctrl+C 停止。

## 长期运行

- 正式进程使用专用系统用户和持久目录，例如 `DATA_DIR=/var/lib/crow-dash`。启动时自动建立 `crow-dash.sqlite`，进入 WAL 模式，按文件名顺序事务执行 `drizzle/*.sql`。每个迁移执行一次并记下校验摘要。历史迁移保持原样，修改表结构时追加下一个编号的迁移。新建空库与其他托管服务上的数据库相互独立。
- 只运行一个进程。数据库、WAL 和备份均放在 Web 根目录与 Git 工作区之外。升级前可使用 SQLite 的在线备份，或正常停服后复制整个数据目录。在隔离目录试恢复并检查管理页与健康接口。若迁移报错，请保存错误信息、核对历史文件与数据目录，避免覆盖现有成绩。使用 SIGINT 或 SIGTERM 正常退出。
- 玩家接口默认绑定 `127.0.0.1:2086`（`PUBLIC_PORT` 或 `PORT`）。本机同源反向代理只转发 `/api/board`、`/api/run`、`/api/finish`、`/api/room`、`/api/health`。进入 Node 时保留浏览器的 Host，将 X-Forwarded-Proto 设置为实际访问协议，将 X-Real-IP 设置为可信客户端地址，覆盖外来同名头。客户端提交的 CF-Connecting-IP 和 X-Forwarded-For 会被忽略。
- 管理端默认绑定 `127.0.0.1:2087`（`ADMIN_PORT`），禁止公开反代。远程维护可执行 `ssh -N -L 127.0.0.1:22087:127.0.0.1:2087 用户@游戏服务器`，在管理电脑打开 <http://127.0.0.1:22087/>。页面只通过同源 POST `/manage` 访问，进程自动生成内部密钥。**可在服务器或该 SSH 隧道所在电脑访问本机管理端口的用户都具有管理权限**，限可信人员使用，结束后关闭隧道。
- 命令行管理属于可选功能。设置服务器环境变量 `ADMIN_TOKEN` 后，本机管理端才会开放带 Bearer 验证的 `POST /api/admin`。令牌使用至少 32 字节的随机值并编码为十六进制，通过受保护的环境配置传入。请勿将凭据写进网页、仓库、日志或命令行参数。
- 对局协议和排查见 [ROOMS.md](ROOMS.md)，成绩复核见 [OPERATIONS.md](OPERATIONS.md)。
