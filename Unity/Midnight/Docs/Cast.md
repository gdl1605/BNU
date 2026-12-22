# 校园人物

## 看代码

以下文件在 Assets/BNUCampus。Lobby.cs 和 Showcase.cs 提供选角入口。Presentation.cs 按本机视角区分队友与对手，Crowd.cs 选择校园人物，CharacterRig.cs 定义身份和动作骨骼。Students.cs 负责骨骼、网格和缓存。CampusWardrobe.cs 的 Face、Hair、Jacket、Limbs 分别生成脸、头发、服装和四肢。Resources/CampusCloth.shader 处理材质。

七种人形均由本项目程序生成。旧 BNUHumans.bytes、CampusHuman.shader 和 bake_valid_humans.mjs 留作历史资源。当前人形生成不再读取这些文件。夜怪资源走独立分支。

## 角色顺序与辨识点

| 位置 | 身份 | 近看 | 远看 |
| --- | --- | --- | --- |
| 1 | 玩家 | 胸前 B 字、帆布包 | 蓝白棒球衫、橙色书包 |
| 2 | 队友 | 耳机、发带 | 青色连帽衫、高马尾 |
| 3 | 对手 | 帽标 | 红针织帽与红外套 |
| 4 | 班委 | 证件、红袖标 | 绿色帽子和背心 |
| 5 | 普通学生 | 圆眼镜、斜挎包 | 短发、紫色上衣 |
| 6 | 班主任 | 眼镜、领带、口袋笔 | 灰发、驼色西装 |
| 7 | 助教 | 发髻、证件、挎包 | 深蓝马甲、浅色衬衫 |

玩家全身形象用于大厅和展示。对局仍是第一人称，其他客户端根据队伍关系显示队友或对手。没有新增外观协议。保持校园日常穿搭，避免头盔、护甲、军用背心。保留正 Z 朝前、十二根骨骼（含左右脚踝）的约定。同身份共享网格，动作由实例骨骼控制。人物比例不要改变碰撞或射程。

## 动作与骑行

[CharacterRig.Stride](../Assets/BNUCampus/CharacterRig.cs) 共用走跑节奏，分别供其他玩家、人群、联机副本和图鉴的走跑动画调用。不要在多个入口分别复制关节角度。腰部与大腿共同控制衣摆。挎包和肩带固定在上身。

[Cycles.cs](../Assets/BNUCampus/Cycles.cs) 根据位移更新自行车脚踏角度。CampusGame 先显示车辆，再由 Presentation 调用 RiderPose。手臂和腿根据车把与踏板位置求关节角度，电动车使用固定脚踏。车辆与玩家的位置数据和第一人称视角不变。

## 重复检查

Unity 2022.3.62f3c1，使用可渲染图形的环境。菜单 BNU → Review campus cast 或命令行运行以下方法。输出位置默认为项目 Build/Cast，可用环境变量 BNU_CAST_OUTPUT 指定目录。若编辑器已打开该工程，使用菜单。

```powershell
Unity.exe -batchmode -quit -projectPath "项目绝对路径" -executeMethod CampusCastCheck.Run -logFile "日志绝对路径"
```

检查日志 BNU CAST PASS 和 front.png、run.png、back.png、night.png 和 ride.png。night 只模拟场内人物材质亮度，不包含校园遮挡和雾。ride 展示玩家、队友和对手，在实际车架上每 15 度采样一次，核对手掌和脚部计算点。检查器验证七个角色网格互异、骨骼数、着色器支持、顶点预算和动作顶点范围。人工检查眼镜与刘海位置、袖标遮挡、肩带连接、跑动时裤腿和衣服交界。再到 WebGL 打开图鉴逐项切换，检查大厅和夜景中的辨识度。不要只凭编译通过判断画面。\n\n## 校园夜景

[CampusCloth.shader](../Assets/BNUCampus/Resources/CampusCloth.shader) 用相机高度区分场内和展示。场内人形与车辆使用月光方向、实时阴影、天空色及灯位采样。高处的大厅、图鉴和展示仍使用原有固定补光。夜怪独立使用 NaiwaSkin。CharacterRig.BuildHuman 通过 Campus.GroundContact 为场内角色挂接柔和脚下阴影，随跳跃高度和观察距离减弱。图鉴不挂接。见[实景记录](Plans/Night-light.md)。\n\n## 夜怪与野生动物

[Students.cs](../Assets/BNUCampus/Students.cs) 为场内四种动物分别缓存材质。NaiwaSkin 完成眼睛、腹部与嘴部着色后，调用与人形共用的 CampusActorLight。模型枪和图鉴继续使用原材质。BuildBeast 创建近距离脚下阴影。

[CharacterRig.CritterStride](../Assets/BNUCampus/CharacterRig.cs) 将步态相位的正弦、余弦和幅度传给 [NaiwaSkin](../Assets/BNUCampus/Resources/NaiwaSkin.shader) 的 _Atk 模式 -1。奶狗对角腿配对，奶蛙和奶鼠反向摆臂，奶鼠缩小步幅并单独处理尾巴。攻击动作优先，定身和回收复用时清除残留姿态。对照记录见[夜怪计划](Plans/Night-crowd.md)。

## 对战绿篱

[NightReview.cs](../Assets/BNUCampus/Editor/NightReview.cs) 的 cover 和 flank 在宿舍路同一段绿篱后摆放三名角色。用 1.62 米视高检查正面遮挡，转到侧翼确认人物露出。角色比例与受光保持原样，低灌木降低侧视轮廓光，减少叶片接缝。
