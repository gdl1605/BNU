# 午夜之前 · 项目地图

先读 [当前进度](Docs/State.md)。换会话只需这个入口、当前任务和涉及的专题。维护方式见 [AGENTS.md](AGENTS.md)。

| 要回答的问题 | 读哪一页 |
| --- | --- |
| 上一次做到哪，什么还没验证 | [进度与待办](Docs/State.md) · [人物计划](Docs/Plans/Campus-cast.md) |
| 玩一局要做什么，技能、救人、撤离如何计算 | [玩法与实现](Docs/Design.md) |
| 哪些设计已经拍板，哪些只是原型 | [决策与未决问题](Docs/Decisions.md) |
| 该改哪个类，几种联机方式有什么差别 | [架构与数据流](Docs/Architecture.md) |
| 地图地面与楼体怎么改、哪里查卫星图和校方照片 | [校园楼体与地标微景观校修](Docs/Plans/Campus-buildings.md) · [楼前草坪与成片绿化](Docs/Plans/Campus-greening.md) · [地面与固定机位](Docs/Plans/Campus-ground.md) · [实景索引](Docs/Campus-photos.md) · [绿篱掩体](Docs/Plans/Hedge-cover.md) |
| 迷雾随时间、视距如何变化 | [室外低雾与测试](Docs/Plans/Campus-mist.md) |
| 人物身份、造型、动作和对照图 | [角色规范](Docs/Cast.md) |
| 怎么启动、怎么和好友玩 | [工程说明](README.md) · [联机指南](WebAndOnline.md) |
| 如何复查、发现资料过期 | [验证与维护](Docs/Checks.md) |

在 Unity 工程根目录运行 `python Tools/check_knowledge.py --brief` 可以打印当前进度和专题入口。
