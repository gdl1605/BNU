# BNU 共建地图

先定位任务，再读对应入口。日常建模从一张认领卡和该模块 README 开始。

## 分支与交付

- 所有 Agent（含维护人）把 `main` 当作受保护主线。只从主线同步代码，所有改动只经 PR 合入。即使 GitHub 允许直推，也执行这条约定。
- 每位成员默认复用自己的一个工作分支。已有个人分支就沿用，首次从最新 `origin/main` 创建，例如 `work/<GitHub账号>`。上轮合入后，在该分支执行 `git fetch origin` 和 `git merge --ff-only origin/main` 再开下一轮。需要并行独立交付时另开分支。
- Gary 或其明确委托的授权人批准玩法项目后，负责人可从最新 `origin/main` 创建并复用 `play/<项目编号>`。成员按分工用个人分支协作，项目和个人分支均用现有 ship 向 `main` 交付。项目作品放在 `worlds/<项目编号>/`，公共维护范围沿用下方权限。分支规则与待建设的网站能力见[玩法项目](docs/exec-plans/active/玩法项目.md)。
- 用户要求 ship、提 PR 或发布当前改动时，统一走 [bnu-ship](.agents/skills/bnu-ship/SKILL.md)。先核对该分支相对主线的全部提交，交付范围只含本次委托。通过 `bash tools/ship.sh` 创建或复用 PR，等待 `campus-check` 通过，自动合入对应提交并回读结果。审查、查状态和本地预览保持各自的范围。

## 权限

成员默认维护自己的建筑、景观、局部资源和清单中对应的位姿。共享素材可直接引用。

**维护人是 Gary（GitHub @gdl1605）。** 发布工具、Skill、Agent 指令、公共素材库、CI、部署与三角面预算只由 Gary 维护。路径以 [.github/CODEOWNERS](.github/CODEOWNERS) 为准。成员 Agent 开工前可用 `python tools/access.py 路径…` 查看归属。

涉及维护范围时，成员 Agent 对相关文件保持只读，向当前用户给出交给 Gary 的路径、需求和影响。其余独立的建模工作照常进行。维护操作由 Gary 本人在自己的登录会话明确委托，写前执行 `python tools/access.py --check 目标路径` 核对身份。详见 [维护边界](docs/维护边界.md)。

## 按需进入

| 当前工作 | 入口 |
|---|---|
| 安装、看样板 | [bnu-setup](.agents/skills/bnu-setup/SKILL.md) |
| 开工登记、查看同一区域的任务 | [协作看板](docs/看板.md) · `python tools/board.py` |
| 海淀校园分区精修、合并漫游、导出总工程 | [bnu-build](.agents/skills/bnu-build/SKILL.md) → [分区精修](docs/分区精修.md) → `campus/v2/regions/<地点编号>/` |
| 本地样区建筑与景观 | [bnu-build](.agents/skills/bnu-build/SKILL.md) → [场景清单](campus/manifest.yaml) → 本模块 README |
| 引用公共构件 | [素材目录](shared/README.md) |
| 只读审查 | [bnu-review](.agents/skills/bnu-review/SKILL.md) |
| 交付当前分支、继续合并已有 PR | [bnu-ship](.agents/skills/bnu-ship/SKILL.md) |
| 查生效状态、维护人接入部署 | [bnu-release](.agents/skills/bnu-release/SKILL.md) |
| 跨模块变更与项目知识 | [架构地图](ARCHITECTURE.md) · [文档索引](docs/README.md) |

认领记录精确到部位，发布结果区分主线接收、流水线与线上回读。问题汇报写清阻碍条件、影响和实际耗时。
