# BNU 共建地图

先定位任务，再读对应入口。日常建模从一张认领卡和该模块 README 开始。

## 分支与交付

- 先确认用户的项目。真实校园归 `main`。每个玩法、游戏或平行宇宙长期维护在 `project/<id>`，映射以 `origin/main` 的 [projects.json](projects.json) 为准。命令与授权见 [项目分支](docs/exec-plans/active/玩法项目.md)。
- 串行任务复用现有目录，用 `bash tools/ship.sh --start <id> <任务名>` 从对应远端归属分支切到新的 `task/<id>/<任务名>`。已有任务在原工作树继续。切换后读取该分支自己的 AGENTS.md、Skill 和工具。历史个人分支按真实校园处理。
- 需要并行开发或隔离其他人的在途修改时，先用 `git worktree list` 查找可复用的目录，再按需创建独立 worktree。同一任务的开发、预览、修订和交付共用一个目录。
- 本轮由 Agent 新建的临时工作树在最后一次 ship 时加 `--recycle-worktree`，交付成功后归档本地成果并移除该工作树，保留本地 Git 分支。主目录、用户长期工作树、在用的预览和待审核任务保持原位。交付时报告[归档和回收结果](docs/上线.md#临时工作树回收)。
- 归属分支在授权初始化后只接收 PR。用户要求 ship、提 PR 或发布时核对整条任务分支。协作者通过 [bnu-ship](.agents/skills/bnu-ship/SKILL.md) 创建或复用 PR。项目负责人和 Gary 等待 campus-check 通过后合并指定提交并回读网址。跨项目贡献在提交 PR 后交给负责人，返回 PR 链接和负责人。普通贡献者走 [Fork 流程](docs/试跑.md#通过-fork-贡献)。只读请求保持原范围。
- 每次 ship 在当前任务分支运行 `git fetch -q origin main && git show origin/main:tools/ship.sh | bash -s --`，参数接在末尾。先更新并运行主站交付工具；main 的任务分支合入最新主线后再提 PR，独立项目继续使用自己的构建规则和归属分支。
- 受委托创建玩法时，具有仓库写权限的成员用自己的 GitHub 账号执行 `bash tools/ship.sh --create <id> <标题>`。主站 PR 检查新条目属于 PR 作者；已有项目的登记由主站维护人管理。
- 玩法 ship 包含开通该项目在 BNU 正式域名下的 `/bnu/p/<id>/` 入口，以及入口生效后通过 PR 更新 `main` 的 README。DNS、反向代理和服务器接入按各自的基础设施维护范围处理。
- 多人联机默认采用 [6 位数字房间码](docs/exec-plans/active/玩法项目.md#联机默认约束)。房主建房后即可分享同一个房间码，其他玩家输入该码直接加入。无需交换邀请链接、回执码或手填服务器地址。

## 节点完成时

以用户约定的交付点为准。用户只提了一个目标时，整个目标算一个节点。例如搜集、撤离和结算合起来才算「能玩完一局」。过程中的保存、构建和局部修补都归入当前节点。

- 新玩法第一次能试玩时，给出当前版本的 Demo 链接和一句操作提示。已有对应预览时复用，需启动本机预览时在任务分支运行 `bash tools/ship.sh --demo`，保持服务供用户试玩。已上线的版本用回读过的项目网址。
- 默认在每个完成的节点提醒一次，写明本次成果、目标分支和可选动作。例子：「已能搜集物资并撤离。点开『看 Demo』，长按 E 搜箱。回复『ship』发布到 `project/extraction`，或回复『创建新玩法 + 玩法描述』另开项目。」给『看 Demo』附上实际地址，按当前任务给出适用的选项。只读、仅预览和已发布的任务直接交付所需结果。
- 用户已要求发布本次成果，或约定本轮每个节点自动 ship 时，完成即走 [bnu-ship](.agents/skills/bnu-ship/SKILL.md)，直接交付 PR 和发布结果。下一节点从刚合入的归属分支开新任务。自动发布范围以本次委托为限。
- 用户选择「看 Demo」时只提供预览。选择「创建新玩法」时按[建项流程](docs/exec-plans/active/玩法项目.md)在主站登记，进入新项目分支开发并在首次可玩时交付 Demo。当前成果留在原任务分支。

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
