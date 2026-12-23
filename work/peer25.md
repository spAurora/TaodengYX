# 桃灯夜行 2.5 · 双人公网直连

房主建房后把 12 位房间码私下发给队友。房间最多两人，等候时间为五分钟。接入或握手超过 30 秒会关闭连接。请只与信任的好友联机，房间码只用于找到房间，无法核实对方身份。

联机使用 [PeerJS Cloud](https://peerjs.com/client/faq) 协助两端建立 WebRTC 数据连接。信令服务可以看到连接标识和协商所需的网络信息。WebRTC 可能向对方展示网络地址，并会尝试 PeerJS 内置的 STUN 和 TURN 服务。无法直接打通时，数据可能经过 TURN 转发。游戏只建立数据通道，不需要摄像头、麦克风或屏幕共享。

如果公网连接失败，请双方确认版本和房间码，检查能否连接公网信令服务的 443 端口。公共服务和网络穿透均不保证可用。可以改用手工直连或自建中继。单机游玩不依赖外网。

## 传输接口

`Peer25.open(host,code,onOpen,onMessage,onStatus,onClose)` 返回 `{send,close}`。房主 ID 使用 `tdyx-v25-room-` 加房间码，访客另取随机 ID。双方完成有序数据通道握手后各调用一次 `onOpen()`。未入房的第三人无法收发游戏数据。

`send(str)` 接收最多 65,535 字节的 UTF-8 字符串。连接未建立时返回 false。返回 true 意味着数据已交给本地发送端，断线前尚未收到的内容无法保证送达。接收回调收到原字符串，游戏协议由上层解析。积压时仅合并尚未提交的 `["state"` 和 `["move"` 开头的同类消息。其他消息按先后顺序排队。待发送队列超出 512 条或 1 MiB 时会明确断开并说明原因。

手动 `close()` 可重复调用。异常、队友离开和超时调用 `onClose(原因)`。已建立的数据通道在信令中断后仍可使用。传输层以心跳检查断线，上层游戏也可以更早结束失联对局。

## 依赖和验证

按 `peerlib25 peer25` 顺序在 `party25` 之前作为经典脚本内嵌。PeerJS 使用 [npm 官方 1.5.5 包](https://registry.npmjs.org/peerjs/-/peerjs-1.5.5.tgz) 中的 `dist/peerjs.min.js`，外加运行环境检查与版权声明。运行时无需从 CDN 取脚本。数据通道配置参见 [Peer API](https://peerjs.com/client/api/peer) 与 [DataConnection](https://peerjs.com/client/api/data-connection)。本版本直接传递文本的序列化选项为 `raw`。

- 官方压缩脚本 SHA-256 为 `7604d8c31bec4f134b0d15c2d80b1d095ea18af005354f439f14291fcd7b4168`。
- PeerJS 的 MIT 许可证及随包组件的许可声明均位于 `peerlib25.LICENSE` 和脚本首部。组件版本按 [上游发布提交的锁文件](https://github.com/peers/peerjs/blob/2d4605470188777e15be4ea47354cf9732b5c394/package-lock.json) 核对。
- 运行 `python qa_peer25.py --source` 测试经典脚本。去掉 `--source` 测试已构建的游戏。测试使用本机三个独立的无头 Edge 实例、真实公网信令、临时随机房间码和合成消息。检查两人握手、拒绝第三人、双向流量、拥堵处理、断开清理和媒体调用。超时与队列拥堵通过模拟触发。此测试不覆盖异地运营商、所有 NAT 类型或特定 TURN 路径。
