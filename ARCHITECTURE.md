# 校园项目架构地图

| 从这里开始 | 数据流向 | 改动影响 |
|---|---|---|
| [开工登记](tools/board.py) | GitHub Issues 与本机卡片 → `output/board.html` | 按模块和具体部位协调分工，按所属项目分开显示认领 |
| [图书馆](buildings/library/README.md) · [教学楼](buildings/studio/README.md) · [广场](landscape/court/README.md) | 模块的 `build()` 调用 [公共构件](shared/README.md) 或 bpy → [单体导出](tools/model.py) → [压缩](tools/pack.mjs) | 单体在局部坐标建模，模块间通过世界坐标衔接 |
| [位姿清单](campus/manifest.yaml) · [三角面预算](campus/triangle-limits.json) | [构建](tools/build.py) 合并位姿、实测值和预算 → `dist/scene.json` | 调整位置和上限时可以复用已有几何 |
| [网页](viewer/main.js) | 清单 → 按视野加载各自的 GLB | 成员浏览器负责渲染。Blender 总景与单文件样板是本地产物 |
| [交付入口](tools/ship.sh) | [文件权限](.github/CODEOWNERS) → [PR 检查](.github/workflows/pr.yml) → [发布](.github/workflows/deploy.yml) | 项目注册见 [projects.json](projects.json)，任务 PR 合入各自归属分支 |
| [服务器](deploy/receive.py) | [只读拉取](deploy/pull.sh) 各项目成品分支 → 复用相同资源 → 分别切换 current → [读回](tools/check_effect.py) | 腾讯云只接收网页和模型。看板、原始资料、工程留在各自工作区 |

## 依赖方向

建筑和景观可以引用共享库。共享库只处理通用构件和材质。建筑特有的造型留在本楼，跨楼连廊单独建模。位姿由组装程序统一应用。

模块脚本的影响范围由所在目录和依赖决定。项目维护人管理共享库、发布、预算和权限配置，成员可以修改单体及其文档。详见 [维护边界](docs/维护边界.md) 和 [文档索引](docs/README.md)。
