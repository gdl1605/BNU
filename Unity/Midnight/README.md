# 午夜之前 · Unity 2022.3 联机原型

网页可用好友直连，浏览器房主按 F9 邀请好友。独立房间服、网页构建和测试见[联机指南](WebAndOnline.md)。

[开发入口](PROJECT-MAP.md) · [角色规范和一键渲染检查](Docs/Cast.md)

## 从共享仓库启动

在仓库根目录使用 Node 24 执行以下两行。模型在本地从仓库已有的 GLB 文件生成，无需下载第三方校园包。生成文件约 240 MB，不提交到 Git。

```sh
npm ci --ignore-scripts --no-audit --no-fund
node Unity/Midnight/bake.mjs
```

Unity Hub 打开 Unity/Midnight，使用 2022.3.62f3c1、内置渲染管线与旧输入系统。打开 Assets/Scenes/SampleScene.unity，点击 Play，聚焦 Game 视图。场景在运行时挂载。构建 Windows 版本时把这个场景加入 Build Settings。

已有本地工程和打包版都已带模型，可直接运行。模型来源及改动见 Assets/BNUCampus/NOTICE.txt。主要建筑使用平面碰撞，室内使用共用教室，角色为原型造型。

## 网页版与公网多人联机

详见 [WebAndOnline.md](WebAndOnline.md)。简要流程（在 `Unity/Midnight` 目录执行）：

1. 生成 WebGL 分块资源（由 `campus.bnu` 压缩为31 个渐进区块）：
   `dotnet run -c Release --project Tools/PackWebCampus/PackWebCampus.csproj -- Assets/StreamingAssets/BNUCampus/campus.bnu Assets/StreamingAssets/BNUCampus/web`
2. 在安装好同版 WebGL Build Support 的 Unity 中执行菜单 `BNU 午夜之前 → 构建 WebGL 网页版`（或 `-executeMethod Bnu.MidnightBuild.BuildWebGL`），输出到 `Build/WebGL`。
3. 启动内置静态托管 + WebSocket 权威多人房间服务：
   `dotnet run -c Release --project Server/MidnightServer.csproj -- --host 0.0.0.0 --port 8080 --webroot Build/WebGL`
4. 浏览器访问服务器网址可以测试单人和网页好友直连。六位房间号使用独立房间服。请配套构建客户端与服务端，按[验证方法](Docs/Checks.md)联测。

## 晚课与撤离

一局 20 分钟，全程夜景。18:00、18:35、19:10、19:45、20:20、20:55 开课，四栋教学楼随机排课。每节开放 100 秒，课间约 17 秒，主动听课用时 10 秒。21:30（开局 11 分 40 秒）停止巡逻抓人，夜怪分波涌向东门，东门开放。此后阵亡无法复活。24:00 封校。

各队从不同区域出发，同队在附近。12 处宿舍外停有自行车和电动车，靠近按 F 骑车，A/D 转向、鼠标环顾，W 加速，S 制动或倒车，再按 F 停车。丢失连接、被抓或阵亡时释放车辆。

## 组队

- 单人按 Enter。局域网由一人点 3v3v3v3 或 6v6v6 开房，对局立即开始，允许中途加入。其余玩家输入房主局域网 IPv4 后点加入。每个成员使用同版程序。同机第二个进程用 127.0.0.1。
- 开房会监听 TCP 27461。仅用于可信局域网测试，未提供加密、账号或公网匹配。按加入顺序轮流分队，友军免伤。房主处理移动、战斗、课程、拾取、波次和复活。联机 Esc 放开鼠标，时间仍走，F10 离开，房主离开结束房间。
- 21:30 前死亡掉落随身装备、纸质课表和学生卡。仅队友可捡卡，在学八楼刷卡救人。原型共用学八楼宿管点和广场西侧临时总务处，补卡暂扣施救者 50 元。21:30 前阵亡允许跨夜救援。掉线没有重连存档。

## 操作

WASD 行走，鼠标环顾，左 Shift 冲刺，F 骑车或下车，Tab 看课表，E 交互或拾取。个人课表暂按教学楼记录。前主楼查全校排课，图书馆 R 换书、长按 E 12 秒自学。课程每场累计六席，强制听课不占名额。主动修完一门课获得 24 支粉笔。长按 J 打开技能轮盘，鼠标方向或滚轮选择，松开或左键确认，右键取消。1 至 4 选择装备。课程效果、实验室、强化和待确认项见 [玩法说明](Docs/Design.md)。

| 武器 | 输入 | 玩家伤害 | 夜怪伤害 | 攻击间隔 | 满血理论击倒时间 |
|---|---|---:|---:|---:|---:|
| 粉笔 | 1，左键 | 9.5 | 25 | 0.5 秒 | 5 秒 |
| 签字笔 | 2，左键 | 22 | 50 | 0.8 秒 | 3.2 秒 |
| 书 | 3，左键 | 25 | 45 | 1.2 秒 | 3.6 秒 |
| 投书 | 3，右键 | 25 | 40 | 1.5 秒 | 4.5 秒 |

以 100 生命、第一击计时、全命中计算。Unity 房主模拟粉笔的抛物线飞行，书投出后可继续使用。对日间追捕者，粉笔眩晕 2.5 秒，签字笔定身 4 秒，书暂按眩晕处理。定身时仍会抓身边的人。学生不吃武器伤害。

每股下课学生在楼前至少掉落一张课表和一支蓝色签字笔，另有两次各 80% 的额外课表机会。向西沿晨曦路到杏坛路，在乌鸦下方被鸟粪命中后，回教三楼西侧按 E 领取书和咖啡，每局限一次。按 C 喝下，600 秒内冲刺耗体减半。21:30 起东门撤离，24:00 封校。

仅 Unity 编辑器单人模式可用 F4 杏坛路、F5 教三楼、F6 下一节、F7 夜间、F8 东门。Windows 包没有这些快捷键。


## 回归测试

仅在一次性工程副本中，将 Tests~/TestTools.cs 复制到 Assets/，Tests~/Editor/Trial.cs 复制到 Assets/Editor/。先按上文生成模型。关闭该副本的编辑器，执行 Unity.exe -batchmode -projectPath "副本绝对路径" -executeMethod Trial.Start -logFile "日志绝对路径"。需要可用的图形设备。测试结束自动退出，成功返回 0。日志中搜索 BNU GAMEPLAY PASS、BNU FULL LOBBY PASS 和 BNU TWO PEER PASS。后两项使用本机回环连接。
