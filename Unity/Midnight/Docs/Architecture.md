# 架构与数据流

下列脚本均在本项目。开局、战斗或联机问题先确认在谁的进程内模拟，再定位入口。全局玩法见 [设计](Design.md)。

```text
Lobby / Showcase                 玩家输入
        ↓                            ↓
角色图鉴                          Command (Runner.cs)
                                     ↓
                        CampusGame 的各个 partial 文件
          ┌──────────────┬───────────┴─────────┬──────────────────┐
       Round          Runner                Campus          Crowd / Patrols
    时间、排课       移动、装备与状态        导航、地标         学生流、巡逻、怪潮
          └──────────────┴───────────┬─────────┴──────────────────┘
                       Combat / LootAndRavens
                          命中、死亡、拾取与救援
                                     ↓
                      Presentation / Cycles / Hud
                     角色、第一人称、车辆和屏幕界面
```

## 从代码定位

- [CampusGame](../Assets/BNUCampus/CampusGame.cs) 串联输入与每帧流程，处理技能轮盘、课程、交互。角色创建与朝向分开，参见 [角色专题](Cast.md)。
- [Round](../Assets/BNUCampus/Round.cs) 维护时钟与角色课程状态。[Runner](../Assets/BNUCampus/Runner.cs) 持有 Round 与本人的携带、动作和车辆状态。授课结果和击倒救援涉及多个类。
- [Campus](../Assets/BNUCampus/Campus.cs) 定义地点入口。移动建筑标识时同步核对互动距离、路径、HUD、真实模型和权威服务。地图分块及启动流程见 [工程说明](../README.md)。
- [Crowd](../Assets/BNUCampus/Crowd.cs) 管理人群，[Patrols](../Assets/BNUCampus/Patrols.cs) 管巡逻相关行为。[Presentation](../Assets/BNUCampus/Presentation.cs) 控制其他玩家与第一人称可见物体，[Cycles](../Assets/BNUCampus/Cycles.cs) 绘制车辆。

## 联机边界

| 运行方式 | 谁处理玩法 | 验证边界 |
| --- | --- | --- |
| 单机 | 本地 Unity | 不能证明网络同步 |
| 局域网 TCP、网页好友直连 | Unity 房主。[Network](../Assets/BNUCampus/Network.cs) 读写输入与快照，[DirectRooms](../Assets/BNUCampus/DirectRooms.cs) 接入直连 | TCP 回环不覆盖真实网络下的 WebRTC |
| 独立 WebSocket | [RoomSim](../Server/RoomSim.cs) 模拟，[RoomManager](../Server/RoomManager.cs) 管房间，[OnlineSocket](../Assets/BNUCampus/OnlineSocket.cs) 负责客户端连接 | 与 Unity 共用的脚本见 [服务端项目](../Server/MidnightServer.csproj)。其余逻辑要单独验证 |

Network.RenderReplica 和 Crowd 使用与其他玩家同一套人形走跑动作，角色姿态只改变本机渲染。没有为服装、脚踏或关节增加网络字段。

### 已知差异

当前 RoomSim.WriteSnapshot 缺少 Unity Network.ReadSnapshot 读取的 bioCd、Boost 和 critterKind 等字段，按现有源码无法假定兼容。RoomSim 的粉笔仍走独立命中逻辑，未同步 Unity 的 StepChalks 弹道。旧版交接中的服务端自测无法证明当前客户端能完整解码。

修复时逐字段核对输入与快照两边的类型、顺序、条件分支和版本，再用实际 WebSocket 联测。不要只补上占位字段就宣布玩法一致。详见 [检查](Checks.md)。
