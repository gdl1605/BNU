# 联机维护

本分支从单人提交 `79a7826` 的 Godot/NightBell 开始。联机入口在 main.tscn，脚本为 scripts/coop_main.gd，继承原 main.gd。单人控制器、调查判定和地图继续由原工程维护。适配单人更新时保留 scripts/coop_*.gd、scripts/room_code.gd、addons/webrtc_native、入口和 menu.gd、hud.gd 的联机调用。合并后对全部脚本重跑 tests/subset_fonts.py，避免两边各自更新的字库互相覆盖。

## 连接和判定

- room_code.gd 使用 PeerJS Cloud 注册带游戏前缀的六位房间码。注册成功再显示，冲突时重新分配。加入者通过同一码协商 WebRTC 数据通道，建立连接后关闭自己的信令连接。公共 STUN 辅助直连，无 TURN 中继。联机需要能访问房间服务，严格 NAT 下可能无法直连。单人模式不连接服务。

- coop_session.gd 负责 WebRTC、名单、房间设置和开局。同一局使用同一地图、难度、种子和局次编号。改图或难度时递增 revision，作废旧的准备请求。协议字段不兼容时需升级 VERSION。
- 房间码仅向可信的朋友分享。客户端先本地移动，按每秒约 20 次上报姿态。房主检查移动距离、碰撞、工具和柜子交互。房间、结果、提示用可靠消息，连续位姿和场景快照单独使用有序非可靠通道。没有中继、房主迁移、观战、语音、认证或竞技反作弊。
- coop_rules.gd 继承 investigation.gd。房主按感知选择追猎目标，整队共用一次时钟与鬼移动。每人独立维护仪器和柜内屏息状态。新增影响判定的单人字段时同步审查 _focus、_save_person、frame_for、apply_frame 和 pose。其他纯本地美术、相册等内容不通过网络传输。
- 结算需要全员在入口。由任意队员提交个人研判，房主广播唯一报告。队友被抓时全员失败。设置和档案仍写各自电脑。

## 测试

用 Godot 4.5.1 导入项目后，在项目目录运行：

```powershell
./tests/coop_test.ps1 -Godot $godot -Seats 4
./tests/coop_test.ps1 -Godot $godot -Seats 2 -Visual
& $godot --headless --path . --script res://tests/room_code_test.gd
./tests/build.ps1 -Godot $godot -Verify
```

$godot 需指向 Windows console 版本。测试在本机启动不同进程并通过在线服务协商，使用独立模拟输入，断开时检查退出状态。第一局为真实移动、分工取证、拒绝提前撤离和共同结算。第二局切图，缩短预警并把鬼移至队员身旁，验证被抓结果的广播。图形测试还会点击联机入口、建房和加入按钮，保存画面至 captures。截图中的房间码仅在测试期间有效。
