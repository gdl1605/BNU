# 快跑鸦！V5

游戏入口继续使用 viewer/main.js；正式 BNU 构建流程保持原样，单文件离线版的 HTML 根标记 data-edition="offline"。离线版不发出排行榜请求，直接游玩。

联网名册使用独立公开分数 API https://bnu-crow-dash-score-v5.gdl1605.chatgpt.site 。网站部署在独立站点，数据按 V5 赛季与四种玩法分开，以同一公开昵称的最佳结果排名；昵称不绑定实名或账户。API 限制昵称格式、启动票据与有效时间、重复提交、频率和基本成绩/时间一致性。轻量校验无法防止所有客户端作弊。正常玩家在 API 故障时也能照常本地玩。

- POST /api/run 传 mode（classic/angel/late/history）、nick，返回 id、token、seed。
- POST /api/finish 提交一次票据及整局统计。GET /api/board?mode=...&limit=30 获取公开榜单。
- 排序：经典距离、天使路最少中招/连躲、早八余时、时空跑双印/印章数。
- 旧版 V2/V3/V4 的印章和鸦报保存兼容。早八和时空跑的赛道目标修改，V5 各自的新纪录键独立；旧键留存。天使路沿用 V4 本地纪录。独立域名的浏览器存储与 BNU 原站隔离。

测试：node --test tests/crow-dash.mjs；node tests/crow-dash-late-v5.mjs；node tests/crow-dash-history-v5.mjs。
校史场景为题材演绎；鸦报中史料与虚构故事有独立说明及原文链接。
