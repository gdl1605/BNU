# 早八好友赛

房主创建房间，分享六位数字房号，其他玩家输入房号和昵称加入。2–6 人同跑一条 1560 米路线。房主发令后倒数 6 秒，所有设备使用同一随机种子。朋友之间的成绩只进入本房间，公共排行榜沿用单人模式。

## 维护与验证

- Node 服务首次启动时自动按序将 `drizzle` 下的迁移应用到 SQLite 数据库。房间表由 `0002_rooms.sql` 新建，昵称屏蔽沿用 `0001_score_maintenance.sql` 。回退时可先恢复历史服务版本，既有榜单保留。
- 使用 Node 24 执行 `node --test test/rooms.test.js`。测试用内存 SQLite 检查房间并发、资格、计时、结算、超时与重赛。线上冒烟测试使用两个独立浏览器打开游戏，创建并加入同一房间，开始比赛，在第二台设备观察第一台的进度，结束后各自退出。
- 房间创建、发令和重赛时设定 20 分钟有效期。所有人主动离开时立即删除。到期后接口拒绝访问，每次新建会回收最多 16 条过期数据。若长时间没有新房间，过期记录会保留到后续清理。行内含昵称、玩家编号、单局成绩和凭证摘要。请勿公开原始表行。
- 可用 `SELECT count(*) FROM race_rooms WHERE expires_at > unixepoch()*1000` 查看仍在有效期内的房间数，含等待、比赛中、已结束和暂时无人在线的房间。关注 429（触发限流）及 503（存储暂不可用或同时写入繁忙）的占比。避免以日志记录请求正文或凭证。
- 好友赛采用短轮询以复用原服务。同步周期建议 2.5 秒，每位参赛者每分钟约 24 次同步。位置改变时写入，静止时约每 8–10 秒一次心跳。SQLite 每个房间占一行，至多六人，更新时核验版本并重试冲突。开房、加入和比赛内操作使用独立的分钟限流窗口，窗口按 服务进程计数。多人共用校园网出口时，应先查限流状态，再调整频率。
- 哪些昵称还可加入由后台屏蔽清单决定。已进入的玩家凭证到离开或房间到期失效。房号只适合熟人邀约，持有房号的人都能尝试加入。游戏运算在浏览器完成，服务端只核验计时、范围和速度上界。适合好友娱乐。

## 客户端协议

`POST /api/room` 使用 `application/json`。房号为 **字符串**，保留前导零，例如 `"005790"`。所有时间、时长以毫秒为单位，距离为整米。所有响应禁止缓存。

| action | 随请求提交 | 行为 |
| --- | --- | --- |
| create | nick | 创建房间并担任房主 |
| join | code, nick | 进入尚未开始的房间。房内昵称忽略大小写且唯一 |
| sync | code, token, round, 可选 metres | 获取状态、更新心跳。仅本轮比赛中接受递增里程 |
| start | code, token, round | 房主发令，至少两名在线玩家 |
| finish | code, token, round, metres, elapsedMs, remainingMs, hits, tokens, arrived | 提交实际游戏时间、余时、受阻次数、时钟数及是否抵达。重复提交保留首次成绩 |
| rematch | code, token, round | 房主在结算后重开等待室。保留房号和在线成员，轮次递增，重置成绩并换种子 |
| leave | code, token, round | 主动离开并废止凭证，响应为 `{"left":true}` |

除离开外，成功返回当前快照。创建及加入额外返回本人 `token`，仅在当前游戏会话中保存，邀请时只需分享房号。其他人只看到公开状态。

```json
{
  "code":"005790", "me":"6c0be976c79f0901", "hostId":"6c0be976c79f0901",
  "stage":"lobby", "round":1, "seed":3502983,
  "startAt":0, "deadline":0, "serverNow":1800000000000, "expiresAt":1800001200000,
  "players":[
    {"id":"6c0be976c79f0901","nick":"赶课鸦","status":"waiting","online":true,
     "metres":0,"remainingMs":0,"elapsedMs":0,"hits":0,"tokens":0,"rank":null}
  ]
}
```

- `stage` 依次为 `lobby`、`countdown`、`running`、`finished`。倒数期间只剩一人则恢复等待、轮次递增。迟到的旧轮同步只返回当前状态，忽略上轮里程。旧轮发令和结算被拒绝。
- `startAt` 与 `deadline` 均为服务端时间戳。客户端根据 `serverNow` 估计钟差和延迟，按统一发令时间起跑。参赛者全部提交或离开时结算，最迟开跑 160 秒后结算。游戏内时钟从 120 秒开始，每次受阻减 4 秒，拾取时钟加 3 秒。早餐排队已包含在游戏时间中。
- `status` 为 `waiting`、`racing`、`arrived`、`missed`、`offline` 或 `left`。只有 `arrived` 有名次，依次比较剩余时间多、游戏用时短、受阻少，全部相同则并列。已完赛玩家离开后保留本轮赛果。
- 25 秒未更新心跳时按离线处理，在线成员接任失联房主。等待室释放掉线名额，比赛中保留名额到截止，短暂断网可用原凭证同步状态。重赛保留仍在线的玩家。
- 失败响应形如 `{"error":"room_full","accepted":false}`。常见错误有 `invalid_code`、`nickname_unavailable`、`nick_in_use`、`room_full`、`room_started`、`room_missing`、`room_denied`、`host_only`、`need_players`、`room_state`、`invalid_room_result`、`try_later`、`room_busy`。状态冲突可先重新同步，失效凭证需重新入房。限流和存储繁忙时延后重试。
