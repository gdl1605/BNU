# 雾锁京师 · 雾夜突围

[项目页与交互地图](https://snapulse.cn/bnu/p/fog-campus/) · [下载战役、视频和 PDF](https://github.com/gdl1605/BNU/releases/tag/fog-campus-v3) · [校验清单](SHA256SUMS.txt) · [场景来源和改编说明](bnufight_credits.txt)

北师大海淀校园入夜，前主楼的安全屋断了电。从大南门出发，沿木铎路走到牡丹园，带回八块电池，等最后一位队友进屋再关门。

本作是《求生之路 2》玩家自制单章合作战役，支持单人带电脑队友或最多四人合作。沿用 BNU 共建校园外景，补建前主楼一层门厅、四季厅和安全屋通道，增加夜雾、路灯、植被、补给和搜集任务。建筑尺度按照片估算，玩法场景为虚构设定。

### 下载与安装

- **请下载 FogCampus-v3-Windows.zip**，每位玩家都要解压同一版本。GitHub 自动生成的 Source code 是网页仓库源码，不含可玩的地图。
- 先关闭游戏。将 `bnu_battle.vpk` 放到游戏安装目录下的 `left4dead2\addons`，启动游戏并启用附加内容。也可使用包内可选的未签名 Windows 启动器「四人联机.exe」，按 1 临时挂载。两种方式选一种。
- 单人模式选择本附加战役。联机时房主创建好友战役大厅，选择「本地服务器」，在 Steam 邀请队友。地图编号为 `75fb85573f7b`。
- **FogCampus-v3-Guide.pdf** 为一页图文教程。**FogCampus-v3-Intro.mp4** 是 23 秒无声实机短片，录制时关闭战斗和游戏界面。SHA256SUMS.txt 用于核对文件完整性。

### 路线和操作

1. 在南门外领取装备，从校名右侧进校。默认 WASD 移动、鼠标转向、左键开火、F 开关手电。
2. 京师广场 3 块、牡丹园 5 块。靠近亮黄灯的编号箱按 E，全队共享进度。离线打开包内的「雾夜任务简报.html」可以手动标记。
3. 供电后由前主楼旋转门右侧进入四季厅，面朝校训墙右转，到盆栽旁左转。等存活队友都进安全屋，清空门口，回身按 E 关门。屏幕提示「第一关完成」即通关。

已完成单人带三名电脑队友的路线通关和本机双人分屏检查，尚未做四台独立电脑实连。室内关卡只覆盖前主楼部分空间。

### 版本与来源

游戏地图为 `bnu01_storm`。VPK 的 SHA-256 为 `75fb85573f7b64778369c91a4ad6ed386012cf1fe9968844c4d31d00d1a43dae`。可选启动器源代码见 [FogCoop.cs](FogCoop.cs) 与 [BuildInfo.cs](BuildInfo.cs)。

校园原作由 Xiang-Sanshan 创作，见[《风过木铎》与《木铎金声 · 京师广场》v2.0.0](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/tree/v2.0.0)。BNU 团队整理外景，Fog Campus 改编几何、材质与灯光并制作关卡。可授权的原模型与布局沿用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，更多来源见包内署名。非官方作品，需自备 Steam 版《求生之路 2》。
