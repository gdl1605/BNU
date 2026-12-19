# 第十三声

Windows x64 第一人称校园灵异调查游戏，支持离线单人和 1–4 人六位房间码联机。进入三楼，靠手持仪器找出异常源，从六种记录中判定类型，在铃声停下后提交报告并撤离。雨窗、粉笔、地面积水和纸片会随异常发生变化。主菜单按 L 进入联机夜巡。

[玩法和按键](PLAY.md) · [联机维护与测试](COOP.md) · [素材来源与许可](LICENSES.md)

## 地点

- **教二楼**是默认地点。主菜单展示海淀校园教二楼的雨夜外景。可探索部分为一段虚构的三层走廊，两侧各三间教室。每间教室前后门都能走通，讲台有调查物件，后排有铁柜。课桌、固定排椅、多媒体台和教学环境参考了[教二楼场地介绍](https://career.bnu.edu.cn/userfiles/22068bb8f191475587f05244bdb743fc/files/cms/article/attachment/2024/09/%E6%8B%9B%E8%81%98%E6%8C%87%E5%8D%972025.pdf#page=34)。
- **旧回廊**是另一张虚构地图。雨夜天井与木铎位于中间，六间教室沿环形走廊排列。调查物件靠窗，铁柜在门边。

菜单点调查地点或按 M 切换地图。两张图使用同一套调查规则和手记。建筑名称与部分校景来自校园项目，房号、课程、路线和故事由游戏设计决定。

## 直接运行

在 Godot 4.5.1 中导入本目录的 `project.godot`，按 F5 运行。所有游戏资源都已保存在工程内。离线单人游玩无需账号、Node.js 或 Python。首次从源代码直接运行时，先在工程目录执行资源导入。

```powershell
godot --headless --path . --import
godot --path .
```

默认使用 Forward+。如有兼容性问题可以改用 `godot --path . --rendering-method gl_compatibility --rendering-driver opengl3`，也可以在菜单选择流畅画质。进度写在 `user://night_bell.cfg`，Windows 对应 `%APPDATA%\NightBell\night_bell.cfg`。

## Windows 构建

使用与编辑器版本对应的 Windows x86_64 导出模板。配置编辑器的 rcedit 可写入 Windows 图标与产品信息。以下命令从当前目录导入资源，运行无窗口测试，导出内嵌资源的可执行文件，再附上说明和许可。用控制台版 Godot 的完整路径替换 `godot` 也可以。

```powershell
.\tests\build.ps1 -Godot godot -Verify
```

默认写入 `exports/NightBell-Windows/`。可传 `-OutputFolder` 指定新的输出目录。分发时请保留完整目录内的字体、引擎和素材声明。导出预设排除 `tests/`、`exports/` 与 `captures/`。

使用 NSIS 3.13 制作简体中文安装包。Windows x64 WebRTC 动态库和许可随安装程序一起分发。交付时同时提交安装文件和构建生成的 SHA-256 校验值。

```powershell
./installer/build.ps1 -Source exports/NightBell-Windows -Destination ../../viewer/night-bell/NightBell-Setup-x64.exe
```

## 验证

```powershell
# 在工程目录中执行。先运行上面的资源导入命令。
foreach ($suite in @("font","save","campus","annex","investigation","game","disturbances","sound")) {
    godot --path . --headless --audio-driver Dummy --script "res://tests/$($suite)_test.gd"
    if ($LASTEXITCODE -ne 0) { throw "Failed $suite" }
}
godot --path . --headless --audio-driver Dummy --script res://tests/walkthrough.gd

# 以下用例需要图形环境。测试不会写入玩家的存档。
godot --path . --windowed --audio-driver Dummy --script res://tests/interface_test.gd
godot --path . --windowed --audio-driver Dummy --rendering-method gl_compatibility --rendering-driver opengl3 --script res://tests/interface_test.gd
godot --path . --windowed --resolution 1600x900 --audio-driver Dummy --script res://tests/screens.gd -- "$PWD/captures/screens" title arrival room301 journal locker result
godot --path . --windowed --resolution 1600x900 --audio-driver Dummy --script res://tests/annex_visual.gd -- "$PWD/captures/annex" torch302 oblique302 card301
```

`investigation_test.gd` 与 `game_test.gd` 分别在两张图上通过电磁表读数定位目标，各走完六间教室、六种异常、三档难度的 108 种组合。实际视窗的点击、菜单、按键、翻页和分辨率适配由 `interface_test.gd` 覆盖。`walkthrough.gd` 使用固定案号，按正常移动、视角和交互流程完成一次教二楼夜巡。可添加 `--write-movie "$PWD/nightbell.avi" --fixed-fps 30` 代替 `--headless --audio-driver Dummy` 来录制画面和声音。

## 维护场景和美术

- `scripts/main.gd` 负责界面状态及输入。房间、碰撞和寻路在 `campus.gd`、`annex.gd`，绘制在对应的 `*_design.gd`。楼外夜景由 `annex_outside.gd` 搭建。
- `investigation.gd` 决定读数、两项证据、调查阶段和追猎行为。`player.gd` 控制行走和进出铁柜。`disturbances.gd`、`visitor.gd` 与 `sound.gd` 负责环境反馈。
- 室内的门牌、讲台卡片和板书采用离线印制的贴图。改字后可用带图形环境的 Godot 执行 `tests/plates_bake.gd`、`tests/letters_bake.gd`、`tests/furniture_cards.gd`、`tests/furniture_bake.gd`、`tests/furniture_paper.gd` 或 `tests/title_bake.gd` 重制相应资源。部分烘焙脚本会选用系统已有的中文字体，生成效果可能因本机字体而不同。游玩时直接加载现成资源。
- 修改界面或台词后运行 `font_test.gd`。如需补字，可用 Python、FontTools 4.60.x 和 [Google Fonts](https://github.com/google/fonts/tree/main/ofl) 的对应源文件运行 `python tests/subset_fonts.py <ofl 目录>`，再执行 Godot 资源导入。脚本使用的三个目录为 `mashanzheng`、`notosanssc` 和 `notoserifsc`，各自包含原始 TTF 和 OFL.txt。
- `tests/sound_bake.gd` 可重新合成音效。建筑或木铎需要重新提取时，在完整的 BNU 仓库中使用仓库的 Node 依赖运行 `tests/extract_annex.mjs` 或 `tests/extract_bell.mjs`，传入工程外的临时 GLB 输出路径。再通过相应的 `tests/annex_bake.gd` 或 `tests/bell_bake.gd` 传入相同路径，生成可独立加载的网格。
