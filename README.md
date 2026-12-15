# BNU 校园共建

面向约 8 人的协作。成员先在看板认领具体部位，再用任务分支提 PR。普通建模 PR 在检查通过后可以自行合并。公共素材、交付工具、Skill 和预算由 Gary 维护。GitHub Actions 组装模型，腾讯云分发文件，浏览器显示校园。

**当前样区为虚构演示**，由红砖图书馆、教学楼和林荫广场组成。实测原点、校区底图和视觉标准由项目负责人确定。

[打开三维校园](https://snapulse.cn/bnu/) · [团队任务](https://github.com/gdl1605/BNU/issues) · [认领流程](docs/看板.md) · [Agent 地图](AGENTS.md) · [文档索引](docs/README.md) · [站点发布](docs/上线.md)

## 在线访问与本地成果

浏览器访问 [snapulse.cn/bnu/](https://snapulse.cn/bnu/)。当前 GitHub Actions 负责构建，维护人发布静态包。浏览器读取的版本见 [线上场景清单](https://snapulse.cn/bnu/scene.json)。

下方命令在本机生成交互预览 `output/campus.html`、协作看板 `output/board.html`、带相机与日光的总工程 `output/campus.blend` 和审查图 `output/review/`。

## 新成员首次运行

使用 Python 3.11、Node.js 24 和 Git。Python 环境中的 bpy 4.5.9 执行建模，安装桌面版 Blender 4.5 LTS 可以打开总场景。参与 GitHub 提交时另用 GitHub CLI 和 `gh auth login`。

**macOS 或 Linux**

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci --ignore-scripts --no-audit --no-fund
python tools/build.py --preview --blend --offline
python tools/board.py
```

**Windows PowerShell**

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd ci --ignore-scripts --no-audit --no-fund
.\.venv\Scripts\python.exe tools\build.py --preview --blend --offline
.\.venv\Scripts\python.exe tools\board.py
```

打开 `output/campus.html` 可直接看样板。静态站点位于 `dist/`，本地 HTTP 预览命令为 `python -m http.server 8765 --bind 127.0.0.1 --directory dist`。浏览器地址为 [127.0.0.1:8765](http://127.0.0.1:8765/)。Windows 的 `python` 可以换成上面的完整解释器路径，发布命令在 Git Bash 运行。

## 日常协作

| 任务 | 在项目根目录执行 |
|---|---|
| 从主线开始任务 | `git fetch origin` 后执行 `git switch -c model/library origin/main` |
| 刷新看板，查看认领部位 | `python tools/board.py` |
| 登记本机任务 | `python tools/board.py claim buildings/library '南立面二层' '校对窗框' --agent Codex` |
| 分享给团队 | `python tools/board.py publish 本机编号` |
| 只看图书馆 | `python tools/build.py --only buildings/library --preview --offline` |
| 更新整站 | `python tools/build.py` |
| 输出审查图与可编辑总场景 | `python tools/build.py --preview --blend` |
| 查看已提交的改动范围 | `bash tools/ship.sh --plan` |
| 将当前任务分支提为 PR | `bash tools/ship.sh --pr` |
| 只读查询指定 PR | `bash tools/ship.sh --status 42` |
| 合并已审版本 | `bash tools/ship.sh --merge 42 --head 审过的完整提交号` |
| 明确授权当前分支连续提 PR、合并并跟踪 | `bash tools/ship.sh` |

发布脚本推送当前分支已有提交。建模成员用明确路径提交本次修改，PR 正文可通过 `--body-file output/pr.md` 提供。完整解决认领任务时正文中加入 `Closes #实际编号`。涉及维护文件的修改按 [维护边界](docs/维护边界.md) 交给 Gary。

## 给 Agent 的常用委托

- `$bnu-build 依据我的照片精修图书馆南立面，保留位置，给我正面图和相邻道路的俯视图。`
- `$bnu-ship 把这次图书馆修改提交为 PR，正文标注实测与推算部分。`
- `$bnu-review 只读审查 PR 42，重点看入口台阶和道路接缝。`
- `$bnu-ship 把本次普通建模修改提 PR 并合并，跟踪到网站可读。`
- `$bnu-ship 合并刚审过的 PR 42，跟踪到能从站点读回模型。`
- `$bnu-release 查 PR 42 的实际线上版本和每一步耗时。`
