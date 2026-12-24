# 楼前草坪与成片绿化

## 目标

解决地图建筑周边灰色空地过宽、草坪覆盖偏小、乔木与灌木丛偏少的问题。按北师大海淀校园实景，将草坪推进至楼体墙脚散水外侧，成片覆盖全校街区可用空地，并配置多树种乔木、贴墙灌木丛与庭院灌木丛，同时保持道路、人行道、球场、广场保留区、对战绿篱、出生点和交互点规则不变。

## 状态

2026-12-23 在分支 task/midnight/campus-greening（基于 project/midnight 1ae6ae4，v27）完成离线烘焙、Unity 实景复查、回归测试与 WebGL 重建。待用户确认画面并指示上传后合并发布。

## 进展

- [Tools/bake_landscape.py](../../Tools/bake_landscape.py) 由原六区局部矩形铺草扩展为按实模四周围墙（meshes 352..356）的全校可用空地铺草：提取全校机动车道、石材广场与人行道（不含 346 旧占位块）、既有草坪、八处体育与院落设施及建筑门前台阶散水，将墙体退距由 2.5 米收窄至 0.68 米（贴合模型散水外沿），路边草带退距收至 0.76 米以消除双道牙灰缝。
- 自动识别紧邻建筑外墙的门前台阶与雨棚入口并引出步道连向最近道路或主步道；交互门点、出生点与停车位由圆形留白改为方形铺装，后主楼东侧增设衔接双旋转梯的入口广场。全校生成 376 块草坪（约 194,524 平方米，较上一版 52,784 平方米扩大约 3.7 倍）与 349 处步道铺装（约 21,262 平方米）。
- 保持 BNL1 二进制结构不变，将种植点类别扩展为 7 类并在 [Verges.cs](../../Assets/BNUCampus/Verges.cs) 合并进既有 160 米植被分区：庭院小乔木、国槐等阔叶乔木、银杏与元宝枫、油松与雪松四类乔木共 2,367 棵；沿墙脚散水成带布置的贴墙灌木丛与步道转角多株灌木丛共 4,943 组；开敞草坪草簇 1,822 组。
- 按用户选定的方案 A，新增 [Tools/bake_trunks.py](../../Tools/bake_trunks.py) 将底模原有乔木（229 棵）、行道树池乔木（965 棵）与新草坪乔木（2,283 棵）合计 **3,477 棵乔木树干**统一烘焙进 [CampusTrunks.cs](../../Assets/BNUCampus/CampusTrunks.cs)，并升级为 8 米平面 CSR 空间网格索引，接入 [Campus.cs](../../Assets/BNUCampus/Campus.cs) 与独立房间服的移动碰撞、直射弹道遮挡（`ShotRange` / `ClearGround`）、生成点纠偏（`WalkerStart`）及 AI 切向绕树（`SteerMove`）；全部低矮灌木丛与草簇保持无碰撞可穿行。

## 验证

- 连续两次运行 `Tools/bake_landscape.py` 输出相同的 1,007,962 字节（SHA256 一致），量化后地面三角形无自交、与保留区交集面积为零，球场与围栏内无新增植物。
- 本机 Unity 批处理运行 `NightReview.Run` 通过 `BNU CAST PASS`、`BNU HEDGE PASS` 与 `BNU NIGHT REVIEW PASS Linear 861`（`BNU DISTRICTS triangles=71186 trees=2367 shrubs=4940 sections=17`，静态网格 1,196 个，总三角面由 11,837,866 增至 12,156,397，约增加 2.69%）。对照 `dorm-top`、`north-row`、`east-plan`、`west-court`、`research`、`boulevard`、`avenue`、`dorm`、`north-path`、`west-walk`、`cover`、`flank`、`stepping` 与 `track-plan` 确认草坪紧贴散水、球场净空、绿篱侧翼视线无遮挡。证据保存在本机 `UnityPrototypeTools/Check/Logs/Landscape/greening-final`。
- 独立服 `MidnightServer --self-test`（含 `BNU HEDGE PVP PASS 523`、3,477 棵树干碰撞与四队出生点至东门全路径寻路断言）与隔离副本 `Trial.Start`（通过多区域新树干阻挡子弹与 AI 绕树断言、`BNU HEDGE UNITY PASS`、`BNU CRITTER GAIT PASS 4`、`BNU GAMEPLAY PASS`、`BNU FULL LOBBY PASS 18`、`BNU TWO PEER PASS`、`BNU WEB CHUNKS PASS`）全部退出码 0。
- WebGL 全量构建零报错，`WebPlayer.js.gz` 为 10,085,393 字节；本地浏览器进入黄色奶蛙大厅、单人宿舍出生路及 `M` 全校航拍大地图核验，楼前贴墙草坪、乔灌木丛与小地图/大地图实时绿地显示正常，无着色器或运行期错误。

## 下一步

请用户检视各街区楼前草坪退距及乔灌木密度反馈；用户确认并明确指示上传后，按仓库流程发 PR 合入 `project/midnight` 并核验公网版本。低配设备与 21:30 怪潮帧时间仍可在多机联测时跟进。

## 风险

全校成片草坪与新增乔灌木使场景静态三角面增加约 2.69%，近处透明叶片叠绘在集成显卡上可能带来额外片段开销（草簇已在 24 至 47 米间随着色器下沉淡出）。自动入口步道依据模型外凸台阶朝最近铺装连接，个别背街次入口与真实校门动线会有近似差异。3,477 棵树干碰撞通过 8 米空间网格实现 O(1) 查询，林间骑行需沿步道或树间空隙穿行。
