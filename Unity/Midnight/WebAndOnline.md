# 《午夜之前》联机指南

网页入口为 https://snapulse.cn/bnu/p/midnight/ 。推荐使用桌面浏览器、鼠标及键盘。点击左右箭头可查看七种人物外观，拖动人物旋转。图鉴只展示身份，实际队伍按加入顺序分配。

## 和好友玩

- **好友直连**　适合只提供静态文件的站点。房主选 12 人四队或 18 人三队。进入校园后按 F9 复制邀请链接，也可以分享左上角 P 开头的九位房间号。好友打开链接，在大厅点击「加入房间」。需要保持房主页面在前台，退出会结束对局。只和信任的朋友分享房间号。
- **房间服务器**　请使用同一版本的客户端与房间服。旧服即使显示相同协议号也可能[无法同步](Docs/Architecture.md)。服务器开房后生成六位房间号。网页默认访问同一目录下的 ws，也可以通过可信的 `?server=wss://地址/ws` 链接指定服务。静态站本身不运行 ASP.NET。Windows 客户端另保留 TCP 27461 局域网模式。
- **单人**　按 Enter 或点击单人进入，无需连接房间。WASD 移动，Shift 冲刺，F 骑车或下车，E 交互，Tab 查课表，1/2/3/4 选装备，长按 J 选择技能，左键攻击，右键掷书，C 喝咖啡。Esc 暂停操作，联机对局仍会继续。F10 离开联机。
- 直连由房主模拟。浏览器通过 PeerJS Cloud 交换协商信息，并使用 Google STUN 辅助建立 WebRTC 数据通道。点击建房或加入时才发起连接。对等端可能得知彼此的网络地址。无 TURN 中继，网络隔离、信令不可达、房主带宽不足或后台节流都可能导致直连失败。换网络重试或使用已部署的房间服务器。

对局规则和分队出生见 [晚课与撤离](README.md#晚课与撤离)。本版包含车辆快照，客户端、房主和独立房间服都须更新，旧版协议不兼容。

## 运行与构建

从 Unity/Midnight 目录执行。当前 web_chunks 包含 33 块 861 个网格，前 16 块为核心区。使用 Unity 2022.3.62f3c1、WebGL Build Support 和 .NET 10。

```powershell
New-Item -ItemType Directory -Force Assets/StreamingAssets/BNUCampus/web
Copy-Item web_chunks/* Assets/StreamingAssets/BNUCampus/web/
# 用 Unity 打开工程并从 BNU 菜单构建 WebGL 后再打包
python Tools/pack_bnu_web.py Build/WebGL/Build WebPlayer.js.gz
dotnet build Server/MidnightServer.csproj -c Release
dotnet Server/bin/Release/net10.0/MidnightServer.dll --self-test
dotnet Server/bin/Release/net10.0/MidnightServer.dll --host 127.0.0.1 --port 8080 --webroot Build/WebGL
```

本机打开 http://127.0.0.1:8080/ 。独立房间服由 RoomManager 管理房间与传输，RoomSim 维护权威状态，WebSocket 入口 /ws，状态入口 /health。为避免慢连接积压，每个客户端同时只发送一份状态快照。浏览器直连使用 DirectRooms.cs 和 WebGL 模板中的 midnight-peer.js，经 BnuWeb.jslib 桥接，复用 Network.cs 的输入与快照格式。模板内附 PeerJS 1.5.5 的 MIT 许可。打包脚本会把直连库与 Unity 播放器一并嵌入站点。

## 可选的专用服务器接入

仅在主站维护人授权的环境下部署。建议独立低权限账户运行服务，监听回环地址和独立端口，设置 --base-path /bnu/p/midnight，保留原静态页面托管。将 /bnu/p/midnight/ws 的 WebSocket 升级请求及 /bnu/p/midnight/health 反代至此服务，使用 HTTPS/WSS，限制来源和连接频率。项目部署不会自行更改主站代理。上线前在两台不同网络的设备验证房间创建、加入、移动、战斗、救援和掉线，并用整场夜怪波次压测。当前无账户体系、持久化重连或比赛级反作弊。
