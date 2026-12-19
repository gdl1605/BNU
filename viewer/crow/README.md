# 模拟乌鸦 · BNU　V0.4.1

本版把校园精修版 V0.3.1 与本项目衣帽间分支合并。项目入口使用 `viewer/main.js`，从场景清单加载带内容哈希的 GLB。静态资源的来源和许可见 [ASSETS.md](ASSETS.md) 和 [NOTICES.md](NOTICES.md)。

## 试玩

按 Z 俯视后按 Q 投放。黑白交织的下坠主体、尾滴及两种溅痕来自同一份 Blender 工程，游戏网格随脚本打包。受击时按学生、头盔、衣物和雨伞的局部曲面调整溅痕。投放物理和分值沿用 V0.4。

在项目根目录运行 `bash tools/ship.sh --demo`。用浏览器打开终端打印的本机地址。附加 `#closet` 可直接打开衣帽间。正常游戏无需测试参数。

- 通过主菜单或局内暂停页进入「乌鸦衣帽间」。可从墨羽常服、圣诞限定、京师学士、湖畔画家、林间巡游、玫瑰假日开始，也可分别选择羽色、帽饰、眼镜和颈饰。包含不佩戴选项共 600 种组合，最多收藏 6 套。
- 展台随鼠标移动旋转，滚轮控制缩放。通过全身、眼喙、飞羽、脚爪和展翅查看装扮。选择「穿戴并进入校园」后，局内角色与左上角头像都会更新。从暂停页换装会保留原局的角色位置、骑车状态和比赛进度。
- 用 WASD 或方向键移动，空格起飞，F 降落或栖息。移动鼠标环顾，骑车时转动视角不改变车头。单击场景锁定鼠标，Esc 释放并暂停。右键或 Z 俯视，Q 投放，E 叼取，X 进食，G 骑车，B 在奖杯旁开赛。
- 衣帽间沿用本项目的 `bnu.crow.wardrobe.v1`，并兼容旧的 `bnu.skin`。只从已知 ID 恢复装扮。浏览器禁止写入时仍可当局换装。存档按浏览器来源隔离，不跨主机或端口自动传送。

## 投放物模型

在仓库根目录使用 Blender 4.5 LTS 运行 `blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python viewer/crow/art/droppings.py`，可重建 `output/crow-ink/model/` 下的 Blender 工程、GLB 与运行网格。GLB 的四个节点为方便检查分开放置。游戏加载同一批节点的局部顶点、法线、颜色和索引，数据来自 `graphics/droppings.json`。模型修改后，从导出目录复制同名文件到此路径，再构建试玩版。

## 分区数据和测试

`campus/v2/layers.json` 中的游戏数据包括 28 个场景图层、3 个材质库和 12 个独立环境采集点。保留原校园的其他分区。运行时从 Meshopt 解码索引、实例矩阵、法线、颜色、材质、UV、包围盒与栖点。各区域反射按需读取，缓存上限为三组。

从仓库根目录运行下列测试。真实浏览器回归需要 Chrome、Playwright 及运行中的本机预览，将 PORT 设为该预览的端口。

```powershell
node --test tests/crow/*.test.js tests/wardrobe.test.js tests/camera-input.test.js
node tests/crow/wardrobe-play.cjs
node tests/crow/journey.cjs
```

第二项检查换装、收藏、刷新恢复、暂停、飞行、驾驶和比赛，第三项检查连续飞行与两轮跨区访问。脚本用单独的浏览器会话，部分测试会在游戏中预设起点。检查状态的 `?test` 接口限本机回环地址。
