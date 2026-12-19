# 京师大富翁

项目编号 `campus-dice`，正式入口为 `/bnu/p/campus-dice/`。在项目任务分支用 `bash tools/ship.sh --demo` 预览，运行 `node --test viewer/dice/game.test.js` 检查对局规则。

## 玩法

2–4 位同学从京师广场出发。骑车可使本次点数加二，经过起点领 180 经费。每栋楼有专属事件。创办、扩建社团后，同学来访会付活动费。经费余额、社团投入和每学分 35 分共同决定排名。同分并列。

## 联机

房主点击创建并为每名同学单独生成邀请，好友打开链接后生成回执，房主粘贴回执完成直连。双方需要支持 WebRTC 与 Compression Streams 的现代浏览器。邀请和回执含候选网络地址，仅私发给认识的玩家。外网地址通过公共 STUN 探测，未配置 TURN 中继，部分校园网或严格 NAT 可能无法直连。浏览器房主主持游戏，适合好友娱乐。客人离开后电脑接管，房主关闭页面则结束。没有服务器存档。

## 素材

基于仓库 `reference/v2/places.json` 的建筑位置绘制二维背景。布局源自 Xiang-Sanshan 的[《风过木铎》v2.0.0](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/releases/tag/v2.0.0)，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名使用。为棋盘重新安排站点顺序和间距。SVG 建筑与故事为本项目创作，情节虚构。
