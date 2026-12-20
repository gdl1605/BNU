# 午夜之前 · 开发入口

先定位这次要改的功能，再按需看代码和测试。当前规则以源码和回归结果为准。共享仓库上层 AGENTS.md 说明协作和发布流程。

| 要改的部分 | 从这里读起 |
| --- | --- |
| 人物外观与动作 | [角色规范与检查](Docs/Cast.md) |
| 大厅、图鉴与动画展示 | Assets/BNUCampus 下的 Lobby.cs、Showcase.cs |
| 局内界面、按住 J 的技能轮盘 | Hud.cs、CampusGame.cs、Runner.cs |
| 课程、伤害与救援 | Round.cs、Combat.cs、Server/RoomSim.cs |
| 地图、巡逻与夜怪 | Campus.cs、CampusWalls.cs、Crowd.cs、Patrols.cs |
| 构建和联机 | [联机指南](WebAndOnline.md)、Network.cs、DirectRooms.cs、Server/RoomSim.cs |

## 验收入口

- Unity 菜单 BNU → Review campus cast 可检查七种人类角色并导出图片。
- Unity 编辑器打开 Assets/Scenes/SampleScene.unity 后播放，在大厅选择角色图鉴和动画展示。角色对照图是离线检查，实际光照和交互要在运行中看。
- 玩法回归在单独测试副本运行 Trial.Start。共享仓库中的测试源码位于 Tests~。WebGL 发布时核对程序包、网站 scene.json 和实际浏览器结果，区分本机检查和线上发布。

修改入口或测试方法时一并更新对应的小文档。无需复制历史对话。
