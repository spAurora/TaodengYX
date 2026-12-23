# 桃灯双人中继

两位玩家无法直接连接时，可共用一台自己信任的公网服务器。房主和队友使用同一个中继地址，无需注册。仓库提供服务端源码和配置示例，未附带已部署的公共服务。

## 在同一台电脑上试玩

在源码的 work/relay25 目录打开终端。推荐 Node.js 24，测试使用 Node.js 24.24。所需服务端依赖已包含，无需 npm 安装。

~~~powershell
node server.js
~~~

1. 保持终端运行，打开两个游戏窗口。两边都选择中继，填入 `ws://127.0.0.1:8787/relay`。
2. 一边建房，等提示已创建后，将游戏生成的 12 位房间码输入另一边加入。两人到齐才开始传输。
3. 任何一方退出都会解散房间。再玩时请新建房间，使用新码。终端按 Ctrl+C 退出服务。

`127.0.0.1` 和 `localhost` 只指向本机。异地联机须使用下方 WSS 地址。地址由双方手填，游戏中继适配器不会保存。支持路径 `/relay` 和 `/`，请勿在地址内附账号、密码、查询参数或片段。

## 公网部署示例

准备一台可接收公网访问的服务器和一个指向该服务器的域名。示例使用单机部署的 Caddy 2 与 Node.js，直接由 Caddy 接收公网连接。不要在这份示例前再叠加 CDN 或其他代理。

1. 将 `server.js` 和整个 `vendor/ws` 目录按原结构复制到服务器，用普通用户运行。默认只监听 `127.0.0.1:8787`，可用环境变量 `PORT` 改端口。若改了端口，须同步修改 Caddy 配置。
2. 在服务端目录开启代理模式，保持进程运行。Linux 使用 `RELAY_PROXY=1 node server.js`。PowerShell 用以下两行。

~~~powershell
$env:RELAY_PROXY='1'
node server.js
~~~

3. 在服务器本机访问 `http://127.0.0.1:8787/healthz` 应返回 `ok`。代理模式要求每次 WebSocket 升级均携带单个客户端 IP，直接连接后端端口会被拒绝。回到本机试玩模式时，请在未设置 RELAY_PROXY 的终端启动服务。
4. 将 `Caddyfile.example` 复制为 `Caddyfile`，把 `duo.example.com` 换成实际域名。公网仅向中继开放 TCP 80 和 443，后端 8787 保持仅本机可用。示例用 [Caddy 客户端地址占位符](https://caddyserver.com/docs/caddyfile/concepts) 覆盖访客传来的 X-Forwarded-For，供 Node 统计每个来源的连接限制。参考 [WebSocket 反向代理](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy) 与 [自动 HTTPS](https://caddyserver.com/docs/automatic-https)。
5. 新服务器可在配置所在目录执行下列命令。若已有 Caddy 实例，将站点合并进现有配置并按原方式校验、加载。

~~~sh
caddy validate --config Caddyfile --adapter caddyfile
caddy run --config Caddyfile --adapter caddyfile
~~~

6. 等证书签发成功，双方手填 `wss://duo.example.com/relay`，替换实际域名，按本机试玩步骤建房、加入。建议正式使用前先在两条不同网络试一次。维护时重启服务会中断现有房间。

## 隐私与容量

- 每个房间仅限房主和一名队友。相同房间码不能覆盖现有房间，加入操作不会代为建房，已解散的码保留 60 秒后才可再用。持有码者可先占空位，请私发给队友，泄露后重新建房。
- WSS 加密客户端到服务器的连接。服务器能看到双方 IP、房间码和游戏消息，请仅使用可信服务器。服务端不解析存档，不写请求日志或游戏消息，所有房间只存在于进程内存。应用层应仅传递联机所需数据。请勿另行记录房间码或消息正文。
- 同一进程最多 64 个房间。每个来源 IP 同时最多 12 个连接，新请求可突发 24 次，之后每 2 秒补充 1 次。单条 UTF-8 文本最多 32 KiB，每端每秒 60 条、896 KiB，允许短时突发 100 条、1536 KiB。队列上限 512 KiB。过载时主动断开。
- 首帧须在 8 秒内发出。建房等待最多 10 分钟，组队最长 4 小时。每 20 秒检查心跳，60 秒无回应或双方 90 秒无游戏消息会断开。
- 客户端使用 `taodeng-duo.v1` 子协议，首帧为 `H:` 或 `J:` 加 12 位大写十六进制房间码。房主先收到 `W`，双方收到 `R` 后直接互传文本。仅接受来自本地文件游戏的 Origin（null、file://）或未附 Origin 的客户端。网页托管版需要另行配置来源白名单。

## 本机回归测试

保留完整源码目录，测试会读取上一级的游戏脚本。使用含内置 [WebSocket](https://nodejs.org/api/globals.html#class-websocket) 的 Node.js 22.4 及以上版本。

~~~powershell
node test.js
~~~

测试自动启动临时本机服务，覆盖双向消息、每秒 20 次快照及 30 次输入、两房隔离、撞号、第三人、过期、断线和限流。可选的浏览器联测还需要 Python、Playwright 和 Edge。

~~~powershell
python -X utf8 pair_test.py
~~~

依赖 [ws 8.23.4](https://github.com/websockets/ws) 来自 npm，许可证随附于 `vendor/ws/LICENSE`。
