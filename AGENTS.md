# BNU 共建地图

先定位任务，再读对应入口。日常建模从一张认领卡和该模块 README 开始。

## 分支与交付

- 先确认用户的项目。真实校园归 `main`。每个玩法、游戏或平行宇宙长期维护在 `project/<id>`，映射以 `origin/main` 的 [projects.json](projects.json) 为准。命令与授权见 [项目分支](docs/exec-plans/active/玩法项目.md)。
- 每次开工用 `bash tools/ship.sh --start <id> <任务名>` 从对应远端归属分支创建 `task/<id>/<任务名>`。切换后读取该分支自己的 AGENTS.md、Skill 和工具。已有任务在原任务分支继续。历史个人分支按真实校园处理。
- 归属分支在授权初始化后只接收 PR。任务分支通过 [bnu-ship](.agents/skills/bnu-ship/SKILL.md) 交付给自己的归属分支。用户要求 ship、提 PR 或发布时核对整条任务分支，创建或复用 PR，等待 campus-check，自动合并指定提交并回读该项目网址。只读请求保持原范围。
- 项目注册由主站维护人管理，首次创建远端归属分支需要建项委托。注册、创建项目、修改内容和对外交付依各自任务授权执行。

## 权限

成员负责认领的内容，可引用公共资源。目标分支的 [.github/CODEOWNERS](.github/CODEOWNERS) 决定本项目的维护人和维护路径，涵盖 ship、Skill、Agent 规则、共享库、CI 与部署脚本。写前运行 `python tools/access.py --check 路径…`，由脚本按归属分支和 GitHub 登录核对权限。项目外的生产机运维由主站维护人负责。详见 [维护边界](docs/维护边界.md)。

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

认领记录精确到部位，发布结果区分归属分支接收、流水线与线上回读。问题汇报写清阻碍条件、影响和实际耗时。
