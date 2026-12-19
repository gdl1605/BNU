# 郁见京师 · 本地存档与校园接入

存储模块在 `viewer/main.js` 的 store 段中。页面内的游戏逻辑通过 `gardenStore` 读写进度，宿主校园通过 `window.BNUTulips` 调用已连接的游戏。模块只用当前浏览器的本地存储和当前页面的事件。

## 存档与恢复

| 方法 | 行为 |
| --- | --- |
| `gardenStore.read()` | 先读主档。主档缺失或损坏时读取备份。两者均不可用时返回 `null`。 |
| `gardenStore.write(db)` | 校验全库，把上一次有效的主档备份，再写入新主档。成功返回 `true`，校验失败、浏览器禁用存储或空间不足时返回 `false`。 |
| `gardenStore.dump(db)` | 校验后返回可保存为 UTF-8 JSON 文件的字符串。 |
| `gardenStore.parse(text)` | 接受最多 65,536 个 UTF-16 代码单元的 JSON 字符串。成功时返回独立的数据副本，失败时抛出带中文说明的错误。 |

主档键为 `bnu:tulips:v2`，备份键为 `bnu:tulips:v2:backup`。重复保存相同内容时保留前一份不同的进度。主档已损坏时，下一次有效保存会直接修复主档并保留旧备份。存档按浏览器及来源隔离，切换域名、迁移设备或清除站点数据前，建议先导出 JSON。多标签页同时编辑时，最后一次写入的全库生效。

导入时先调用 `parse`，确认新存档内容后再替换游戏中的全库并执行 `write`。如果本地保存返回 `false`，提醒玩家导出当前进度。

## 第 2 版数据格式

全库包含 `version`、`active`、`slots` 和 `earned`。版本号为整数 2，`slots` 保存 1 至 12 个花圃，`active` 对应其中一个花圃的编号。`earned` 为已获得纪念章的委托下标数组，允许空数组，元素为互不重复的整数 0、1、2。

| 花圃字段 | 约定 |
| --- | --- |
| `id` | 全库唯一，1 至 64 个 ASCII 字母、数字、下划线或连字符。保留字为 `__proto__`、`constructor`、`prototype`。 |
| `name` | 1 至 16 个 Unicode 码点。 |
| `cells` | 11 列、7 行的 77 个整数。0 为空地，1 至 18 为种植编码。 |
| `code` | 当前选中的种植编码，整数 1 至 18。 |
| `goal` | 当前委托下标，整数 0 至 2。 |
| `stage` | 0 设计、1 秋播完成、2 冬季、3 春芽、4 花苞、5 初放、6 盛开。 |
| `note` | 0 至 24 个 Unicode 码点。 |
| `stamp` | 布尔值，记录当前花圃是否已经领取纪念章。 |
| `manual` | 布尔值，记录是否亲手栽过第一颗种球。 |
| `updated` | 自 1970 年 1 月 1 日 UTC 起的毫秒整数，取值在 0 至 8,640,000,000,000,000 之间。 |

解析器仅提取约定的自有字段，逐项重建数据。名称和留言保留原始标点与多语言字符，拒绝控制字符及孤立的代理码元。界面用 `textContent` 或输入框的 `value` 显示原文。模板渲染时先做对应上下文的转义，始终把存档和事件中的玩家输入当作纯文本。

## 同源校园调用

游戏初始化后，调用 `gardenStore.connect({ snapshot, advance, exit })`，传入三个函数。该调用会注册一个冻结的 `window.BNUTulips` 对象。宿主与游戏在同一页面时直接访问该对象。同源内嵌页面由宿主读取对应页面的 `contentWindow.BNUTulips`。模块没有网络请求、跨域消息或远程存档功能。

| 宿主接口 | 行为 |
| --- | --- |
| `BNUTulips.version` | 接口版本 2。 |
| `BNUTulips.snapshot()` | 取得当前花圃的深复制快照。修改快照不会改变游戏进度。 |
| `BNUTulips.advance(n)` | 默认 1，允许 1 至 5 的整数。校验后只调用一次游戏回调并传入步数，返回回调结果。游戏负责具体的花期判定和存档。 |
| `BNUTulips.exit()` | 调用退出回调并返回结果。由游戏决定如何保存和返回校园。 |

宿主在游戏完成连接后可这样调用。

```js
const garden = window.BNUTulips;
if (garden?.version === 2) {
  const plot = garden.snapshot();
  if (plot && plot.stage >= 1 && plot.stage < 6) {
    garden.advance(1);
  }
}
```

## 监听花圃事件

游戏用 `gardenStore.emit(type, payload)` 发送事件。当前游戏窗口收到 `CustomEvent`，事件名为 `bnu:tulips:` 加事件类型，`event.detail` 为游戏传入数据的深副本。推荐传递可序列化的普通 JSON 数据，兼容缺少 `structuredClone` 的环境。

| 事件名 | 建议触发时机 |
| --- | --- |
| `bnu:tulips:started` | 进入花圃或开始体验。 |
| `bnu:tulips:planted` | 秋播完成。 |
| `bnu:tulips:season` | 日历带来新的生长阶段。 |
| `bnu:tulips:completed` | 花圃完成本轮体验。 |
| `bnu:tulips:exit` | 退出花圃，返回校园。 |

具体载荷由游戏在调用时提供。宿主需要最新花圃全貌时可以主动调用 `snapshot()`。

```js
window.addEventListener('bnu:tulips:season', () => {
  const plot = window.BNUTulips.snapshot();
  const label = document.getElementById('campus-garden-name');
  if (label && plot) label.textContent = plot.name;
});
```
