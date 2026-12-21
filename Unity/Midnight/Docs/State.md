# 当前进度

## 当前任务

[楼窗和道路绿化](Plans/Campus-landscape.md)在 task/midnight/campus-landscape 完成本机画面对照，目标 project/midnight。当前线上仍是 v23。未部署独立房间服。

## 已完成

- v23 已于 2026-12-21 通过 PR #305 合入 project/midnight，合并提交 1da0301。公网已回读并进入单人游戏。[夜怪照明与步态](Plans/Night-crowd.md)包括随环境受光、按位移迈步及取消动物与掉落小模型的悬浮名称。
- 8b1be5f 完成[人物夜景与京师广场灯光](Plans/Night-light.md)，图鉴保留原亮度。共享主线 1005f68 没有新增校园精修模型。
- [七人造型与动作复核](Plans/Campus-cast.md)完成。4979d08 接入七种校园身份与图鉴，3a43daa 统一步态、骑行和衣摆，建立项目知识库。
- 2026-12-21 [独立房间服同步与回归](Plans/Room-sync.md)完成。补充协议检查和真实 WebSocket 双客户端回归。[架构](Architecture.md)记录了旧版同号协议缺少跳跃高度和九项个人字段的原因。

## 下一步

联机可继续做跨设备 WebGL 验证及 21:30 怪潮压测。可继续收集暗处和灯下的身份辨识反馈。战斗深度、撤离携带与跨局成长仍待确认，保留[现有玩法](Design.md)与[已定方向](Decisions.md)。

## 验证与风险

夜景实景对照、WebGL 构建和本机浏览器试玩通过。此前常规独立服与隔离场景服均通过 Trial.Start，覆盖单机、满房、双端回环、地图分块及 WebSocket 联测。场景服另测技能、换弹、救援和卡片清理。详见[联测记录](Plans/Room-sync.md)。未做真实 18 设备或公网压测。已有服务进程不会随源码同步自动更新。
