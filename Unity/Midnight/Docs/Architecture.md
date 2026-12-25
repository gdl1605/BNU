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

### 快照兼容性

Unity 房主和 RoomSim 共用协议 2178。客户端按 Network.ReadSnapshot 的顺序读取。旧版独立工程也曾使用 2178，单看版本号不能判断兼容性。排查时应对照实际运行的服务端构建和客户端源码。

- 输入在版本号后依次写入按钮位图、x、z、yaw、pitch。Unity 的 ReceiveKeys 和独立服 ApplyControls 都合并尚未消费的单次按键，包括六门技能。
- 两处 WriteSnapshot 都在每位玩家的平面坐标与朝向之间写入浮点跳跃高度 jumpY。少写这一项会让后面的字节错位。
- 本人卡片数量后依次写入三个 Single（bioCd、aiCd、selfStun）、四个 Int32（copiedSkill、Boost、critterKind、critterMag）、一个 Single（critterReload）和一个 Boolean（aiming），再写人群数量。其他玩家的个人字段不下发给本人。
- 粉笔由各自模拟端的 LaunchChalk 和 StepChalks 推进。快照不包含在途粉笔列表。独立服仍单独实现战斗与巡逻，后续改动应继续核对两端。

本机旧 RoomSim 与 bbc3fbc 一致，缺少上述跳跃高度和九项个人状态。Git 版已包含这些逻辑。本次补齐本机源码及服务端项目对 CampusTrunks、CampusWalls 的引用。验证范围见[房间联测](Plans/Room-sync.md)和[复跑方法](Checks.md)。\n\n## 京师广场灯位

[CampusLamps.cs](../Assets/BNUCampus/CampusLamps.cs) 按本机 campus.bnu 中材质标签 252 的顶点位置记录灯位。广场 24 组灯的中心高约 4.1 米，南侧两排共 30 处灯具高约 2.39 米。首次建图生成 256×320 的线性 RGBA 纹理，记录相对水平位移、灯高和衰减。相邻灯位取较强者。[CampusLamp.cginc](../Assets/BNUCampus/Resources/CampusLamp.cginc) 供人形、车和 [BNUExterior](../Assets/BNUCampus/Resources/BNUExterior.shader) 共用。没有增加实时点光源。若更新 GLB 中的灯位，需要按新坐标复核这组数据。\n\n## 怪物移动表现

Crowd.WalkCritter 按当帧实际移动距离与体型推进步态，相位与寻路参数分开。联机客户端在 Network.RenderReplica 中取插值后的位移，使用快照提供的缩放系数。独立服继续模拟原移动和攻击，步态无需传输。原协议用 5 表示夜怪，用 6 到 9 区分四种野生动物，夜怪的具体外观由客户端本地创建。

## 楼窗和道路

[Tools/bake_campus.mjs](../Tools/bake_campus.mjs) 由上游 `campus/v2` GLB 生成 `campus.bnu`（保持 861 个网格槽位），原位补齐北区红瓦坡顶与老虎窗、西南宿舍青灰瓦坡顶与红砖白线脚、老教学楼挑檐琉璃瓦顶、邱季端与京师大厦天窗冠顶、后主楼高区亮窗及学八月洞门廊架、曦园月洞门、敬文讲堂外阶、牡丹园深绿廊架与北师报亭，再由 [Tools/bake_colliders.mjs](../Tools/bake_colliders.mjs) 同步烘焙 1 米精度 [CampusWalls.cs](../Assets/BNUCampus/CampusWalls.cs)，经 `PackWebCampus` 输出 `web_chunks/` 33 个渐进分块。详见[楼体与微景观校修](Plans/Campus-buildings.md)。

Campus.AddMesh 是桌面和 WebGL 解码汇合点。PrepareFacade 在上传前按连续四个顶点检查矩形玻璃，96 与 112 分别是普通和宿舍玻璃。符合条件的玻璃改用 100 与 116 标签，RGB 保存局部坐标和房间种子，由 BNUExterior 处理窗帘与光照。Campus.SetSkyPalette 驱动熄灯进度。

CampusLamps 与 CampusLamp.cginc 共同定义灯光场的编码，RG 是相对灯位，B 是灯高，A 是强度。BNUVerges.bytes 依次存放灯头、树池和路缘。每组从小端 int32 数量开始，前两组每条为 X、Z 两个 float32，最后一组为两端点的四个 float32。Verges.cs 向 Foliage.cs 已有网格追加草坪、草丛和行道树。叶片网格负 U 对应草丛遮罩。没有新增导航障碍或联机数据。更新方法见[检查](Checks.md)。

## 对战绿篱

[HedgeCover.cs](../Assets/BNUCampus/HedgeCover.cs) 从 BNUVerges.bytes 的路缘段生成轴对齐包围盒。Unity 经 Resources 加载，独立服通过 MidnightServer.csproj 内嵌相同资源。布局绕开门口、停车位和出生点，无需发送额外快照。12 米网格索引限制查询范围，Verges.cs 使用同一批盒子在原有 160 米分区内合并绘制。

Campus.Free 和 FreeAI 预留角色半径及寻路间距。Slide 检查整段位移。WalkerStart 为巡逻和怪潮修正落在绿篱里的生成点。Clear 处理视线及近战，ShotRange 限制每条直射射线和曳光轨迹，ClearGround 保留墙体与树干检查。粉笔和预览共用 ProjectileClear，按三维线段判断能否越顶。

## 铺装和草坪

BNUExterior.shader 用世界坐标区分人行道错缝砖和广场方砖，对远处接缝做抗锯齿，并调整沥青、标线和草坪。Verges.PlantRoads 在已有分区拼入边石和草簇。CycleBay 使用原始停车行两端定位，Flowers 沿广场东侧四块草坪的两条长边分组生成。更新广场模型或停车排列时复核[实景机位](Plans/Campus-paths.md)。没有改动绿篱判定、导航或房间协议。

[影像复核](Plans/Campus-ground.md)后，Verges.cs 的 DormLawn 在已有种植循环之后生成四块绿地并沿用分区网格。石板、边石使用 145 取石材细节，跳过 140 的连续砖缝。BNUExterior.shader 按世界坐标定位主草坪边缘、花坛和半径 11.55 米的圆形广场。底模换坐标时联动复核。草坪额外采样一次已有贴图，无新增纹理文件。

Tools/bake_landscape.py 在离线环境中按校园四周围墙内的可用空地扣除建筑散水（约 0.68 米）与外凸台阶、道路、石材广场、球场、停车点及原绿化等保留范围，自动连接楼门入口步道并三角化。BNULandscape.bytes（BNL1）依次记录材质与 1/32 米坐标的地面三角形、7 类种植点（四类乔木、贴墙与庭院灌木丛、草簇）及路缘区间。Verges.cs 的 Districts 在原种植循环之后复用 Foliage.cs 树冠与灌木网格拼入现有 160 米分区，ExtendWalk 扩宽人行道，端部渐变回原路缘。[Tools/bake_trunks.py](../Tools/bake_trunks.py) 将底模乔木、行道树池乔木及草坪新增乔木统一烘焙进 [CampusTrunks.cs](../Assets/BNUCampus/CampusTrunks.cs)（共 3,477 棵实体圆柱树干，内置 8 米空间网格索引供双端移动碰撞、直射弹道遮挡与 AI 切向绕树共用）；低矮灌木丛与草簇保持可穿行、无碰撞。

## 手绘角色与地图路人

Students.Make 先处理夜怪，再按 DrawInInk 选择七种手绘人形或旧版楼管。手绘角色共享材质，每个身份缓存一份带骨骼权重的网格。CampusInk.shader 在视图空间用 UV 的前两项定位头圈中心线、后两项控制笔画宽度。该材质使用深度测试、雾和 CampusActorLight。角色动画与现有房间数据的关系见[角色](Cast.md)。

Campus.AddMesh 仍逐个统计桌面和 WebGL 地图源记录。life.glb 中的 Walker 被烘焙成独立静态网格，导出时丢失名称。IsSceneryWalker 依据三种已核实原型的顶点数、索引数和首末顶点颜色跳过这些装饰网格，避免与 Crowd 生成的可互动学生混淆。网格更新时检查 SceneryWalkers 和广场图，不影响实际行人数量与导航。

## 室外低雾

CampusGame.Lighting 以 Match.Seconds 和夜色进度调用 Campus.SetMist，写入全局 _CampusMist。各室外着色器在原有雾之后调用 CampusMist.cginc，按视线上的世界坐标和高度近似漂移雾层，BNUSky 在地平线混合相同远雾色。无额外贴图、透明粒子、全屏绘制或逐帧网络字段。实景检查见[夜雾](Plans/Campus-mist.md)。
