# 校园人物

## 看代码

以下文件在 Assets/BNUCampus。Lobby.cs 和 Showcase.cs 提供选角入口。Presentation.cs 按本机视角区分队友与对手，Crowd.cs 选择校园人物，CharacterRig.cs 定义身份和动作骨骼。Students.cs 负责骨骼、网格和缓存。CampusInk.cs 为七个身份生成线条，Resources/CampusInk.shader 负责头圈、线宽与场景照明。楼管保留 CampusWardrobe.cs 和 Resources/CampusCloth.shader 路径。

七种人形均由本项目程序生成。旧 BNUHumans.bytes、CampusHuman.shader 和 bake_valid_humans.mjs 留作历史资源。当前人形生成不再读取这些文件。夜怪资源走独立分支。

## 角色顺序与辨识点

| 图鉴 | 身份 | 线色 |
| --- | --- | --- |
| 1 | 玩家 | 蓝 |
| 2 | 队友 | 青绿 |
| 3 | 对手 | 珊瑚红 |
| 4 | 班委 | 黄绿 |
| 5 | 普通学生 | 灰白 |
| 6 | 助教 | 紫 |
| 7 | 班主任 | 金黄 |

[手绘版](Plans/Ink-cast.md)采用用户草图中的微斜空心头圈、一笔躯干和分离四肢。头圈在视图空间展开，随头部骨骼倾斜。身体使用三维细管，肘、膝和踝处混合权重。接入其他造型时复核 Skin 的局部包围盒能否覆盖着色器展开后的头圈。配色来自 Students.InkColour。队伍关系由本机判断，同一名玩家在不同客户端可以显示不同线色。

玩家全身用于图鉴和动作展示。第一人称以蓝色短线接到道具、怀中动物和车把原有握点。保持正 Z 朝前、十二根骨骼（含左右脚踝）和同身份共享网格。命中、射程和碰撞沿用原有判定，空心区域不影响命中。

## 动作与骑行

[CharacterRig.Stride](../Assets/BNUCampus/CharacterRig.cs) 共用走跑节奏，分别供其他玩家、人群、联机副本和图鉴的走跑动画调用。不要在多个入口分别复制关节角度。手绘人物站立时加大双手与腿的张角，走跑时随速度收窄。

[Cycles.cs](../Assets/BNUCampus/Cycles.cs) 根据位移更新自行车脚踏角度。CampusGame 先显示车辆，再由 Presentation 调用 RiderPose。手臂和腿根据车把与踏板位置求关节角度，电动车使用固定脚踏。车辆与玩家的位置数据和第一人称视角不变。

## 重复检查

Unity 2022.3.62f3c1，使用可渲染图形的环境。菜单 BNU → Review campus cast 或命令行运行以下方法。输出位置默认为项目 Build/Cast，可用环境变量 BNU_CAST_OUTPUT 指定目录。若编辑器已打开该工程，使用菜单。

```powershell
Unity.exe -batchmode -quit -projectPath "项目绝对路径" -executeMethod CampusCastCheck.Run -logFile "日志绝对路径"
```

检查日志 BNU CAST PASS 和 front.png、run.png、back.png、night.png 和 ride.png。night 只模拟场内人物材质亮度，不包含校园遮挡和雾。ride 展示玩家、队友和对手，在实际车架上每 15 度采样一次，核对手掌和脚部计算点。检查器验证七个角色网格互异、骨骼数、着色器支持、顶点预算和动作顶点范围。检查头圈在侧面仍然中空，肢体关节无断裂，左右手脚能对齐车把和踏板。再到 WebGL 打开图鉴逐项切换，检查大厅和夜景中的辨识度。不要只凭编译通过判断画面。

## 校园夜景

[CampusCloth.shader](../Assets/BNUCampus/Resources/CampusCloth.shader) 用相机高度区分场内和展示。场内楼管与车辆使用月光方向、实时阴影、天空色及灯位采样。高处的大厅、图鉴和展示仍使用原有固定补光。夜怪独立使用 NaiwaSkin。CharacterRig.BuildHuman 通过 Campus.GroundContact 为场内角色挂接柔和脚下阴影，随跳跃高度和观察距离减弱。图鉴不挂接。见[实景记录](Plans/Night-light.md)。

## 夜怪与野生动物

[Students.cs](../Assets/BNUCampus/Students.cs) 为场内四种动物分别缓存材质。NaiwaSkin 完成眼睛、腹部与嘴部着色后，调用与人形共用的 CampusActorLight。模型枪和图鉴继续使用原材质。BuildBeast 创建近距离脚下阴影。

[CharacterRig.CritterStride](../Assets/BNUCampus/CharacterRig.cs) 将步态相位的正弦、余弦和幅度传给 [NaiwaSkin](../Assets/BNUCampus/Resources/NaiwaSkin.shader) 的 _Atk 模式 -1。奶狗对角腿配对，奶蛙和奶鼠反向摆臂，奶鼠缩小步幅并单独处理尾巴。攻击动作优先，定身和回收复用时清除残留姿态。对照记录见[夜怪计划](Plans/Night-crowd.md)。

## 对战绿篱

[NightReview.cs](../Assets/BNUCampus/Editor/NightReview.cs) 的 cover 和 flank 在宿舍路同一段绿篱后摆放三名角色。用 1.62 米视高检查正面遮挡，转到侧翼确认人物露出。低灌木降低侧视轮廓光，减少叶片接缝。

## 大厅与造型预览

Lobby.StudioFrame 在图鉴页按 cast[uniform] 展示，其他展示页使用黄色奶蛙 ActorRole.Beast。portraitRole 变化时重建模型并清空转角，保留图鉴索引。四种夜怪沿用原模型。

[早期三版试装](Plans/Campus-paths.md)保留作设计记录。最终按用户手稿改用空心线条，并纳入普通学生。

## 雾中辨识

手绘角色、楼管、动物在场内完成受光后使用 [CampusMist](../Assets/BNUCampus/Resources/CampusMist.cginc) 叠加同一处的低雾。高处图鉴和大厅保留原来显示。参见[夜间对照](Plans/Campus-mist.md)。
