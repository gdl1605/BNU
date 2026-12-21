# 木铎疑声 · 拾铎社档案室

本项目归属 `project/muduo-echo`，站点路径为 `/bnu/p/muduo-echo/`。在仓库根目录执行 `bash tools/ship.sh --demo`，用桌面浏览器打开终端打印的本机地址。

## 拾铎社 · 调查档案

打开网页即可选案。点案卷或按 1、2 分别进入《第十三个座位》和《没有北方的地图》，两案可按任意顺序调查。按 G 自由漫游，再按 G 返回。按 H 查阅操作说明。

- 调查中可随时回档案室切换案卷。第一案结案后，回档案室收取另一份委托。两案结案后可读合卷附记。
- 选择「翻阅案卷」回顾调查记录与证物。「回到尾声」可在游戏内查看原件。重开时另存上一次结案记录，每案保留最近一份。
- 无需注册。选定合影案的身份或地图案的委托后，浏览器自动保存。两案沿用原键 `bnu.muduo-echo.seat.save.v5` 和 `bnu.muduo-echo.north.save.v6`。换设备、换浏览器或清理网站数据前，可用「存档管理」导出两案的 JSON 备份，导入时确认后生效。
- 「操作说明」中的单章体验和旧书签 `#chapter1` 都使用独立存档。历史案件《新馆门口见》的源码、桌面归档及 `bnu.muduo-echo.case1.save.v1` 保留备查，网页仅提供两份正式案卷。

## 案卷 01 · 第十三个座位

2026 年，校史展筹备组收到一组标着“1955”的照片。合影背面有十二个名字，前排却多出一把空椅。选择「开始调查」，以校史调查员、摄影社成员、物理系学生或校友后代的身份进入故事。每种身份都有自己的开场和现场发现，可独立走完六站。已有进度时选「继续调查」。

- 第一章《第十七格》可直接点击合影或按 1、2、3 查看不同位置，在相纸背面按 T 反复翻看。收好合影后走到木铎前，再用左右方向键移动取景位置，回车按下快门。核对拍摄年代，确定证据所能支持的结论。网页已有正式存档时，重玩第一章使用独立记录，原调查从「继续调查」恢复。
- 以鼠标单击、空格或回车推进对白，按 Backspace 回看。点击屏幕上的选项进行推理。
- WASD 移动，鼠标或方向键转向，按 Q 对准目标，靠近后按 E 调查。按住 Z 放大，R 返回推荐机位。日光随剧情地点变化。
- Tab 打开档案柜，点选原件放大，再拖动查看细节。F 固定左页，方向键或上方地点换右页。B 把手中这件带回现场，再按 B 收起。L 回看已发生的对话。
- D 在解谜时取得身份专属材料。H 查看提示，C 隐藏或恢复现场界面，M 切换声音，Esc 暂停。可从暂停菜单重新开局。

## 案卷 02 · 没有北方的地图

明天要印发一本校园图册。编辑请你删掉一张重复的主楼图，一位来过师大的老师却说两张都用过。选好身份，再选一封信。委托决定从哪个方向查起。后面的两条调查线也可以自选先后。

- 现场用 WASD 移动，拖动或按方向键转向，B 收放图卡，Z 放大。Q 沿推荐路线靠近，再按或用方向键、WASD 接管。E 或单击核对现场。R 回到当前路段的起点。移动过程重新载入时会回到本段的出发机位。
- Tab 开合调查笔记。按 F 并排比较，左右键更换右页。现场确认过的图卡可在单页按 T 翻看背面。L 回看已核对的结论。H 分层提示。M 开关声音。Esc 暂停。
- 拼图时依次选择写生卡，点下方已放的卡可从该处撤回，退格撤掉最后一张，C 清空。两种寄卡选择有各自尾声。

浏览器需要 WebGL 2、WebAssembly、Web Crypto 和支持 `deflate-raw` 的 DecompressionStream，请使用 HTTPS 或 localhost。触屏建议横屏游玩。

## 运行方式

地图案的案件控制、场景机位、存档及调查笔记在 engine/north.h，对话和纸背内容在 north_story.h，图卡转动及持物在 north_art.h。desktop/reading_room.py 搭建独立室内空间，north_garden.py 为共建校园增加局部细节，route_art.py 生成四张图卡。档案室封面使用 art/ 中的合影和写生卡。桌面与纸张纹理由 AI 生成。档案室、课堂活动及人物均属虚构。

`engine/` 中的 C++ 驱动剧情、相机、步行碰撞、实时光照和调查界面。首章的照片观察、现场拼接和后续核对见 `chapter.h`。首章相纸通过 `propMotion.h` 的透视投影旋转，手部由分层写实图像绘制。合影案用 `seat.h`、`desk.h`、`folder.h` 和 `seat-story.h` 管理场景、推理与对白。旧案沿用 `desktop/case.json`、`script.h` 和 `evidence.h`。`web/host.cpp` 提供 WebAssembly 内存接口，`web/webgl-bridge.js` 将 OpenGL 的子集映射到 WebGL 2，`web/runtime.js` 管理输入、合成和音频。`web/records.js` 读取两案进度，生成结案摘要，处理备份与恢复。浏览器将界面叠加到显存中的三维画面上。

网页从归档提取 `assets.nw` 的 DEFLATE 数据段，按需加载。历史桌面客户端保存在仓库中。

校园外景来自 Xiang-Sanshan《风过木铎》v2 及 BNU 共建模型。老校钟、一二·九纪念碑等地标按资料补建，位置和细节为估算。敬文讲堂旁的露天课堂是虚构展陈。室内场景借鉴早期制图教室的高窗、储物柜和木桌，按剧情重新布局。黑板反光由相机视点与窗格几何共同决定。`desktop/print-19.png` 是 AI 生成的虚构合影。校史出处、许可及改动记录见 [校园资料](desktop/校园资料.txt) 和 [credits](desktop/credits/)。

## 构建与校验

日常预览可直接使用仓库中的 `desktop.zip` 和 `web/core.wasm`。项目分支的 `tools/build.py` 调用 `package_game.py`，将这两个产物转换为带内容哈希的静态资源。每个 JS 数据文件只含一个 JSON 字符串。前端在游玩时按需加载并校验 SHA-256。场景清单中的 `game` 字段标明文件及解压偏移量。

使用 `node viewer/muduo/tests/navigation.mjs` 和 `node viewer/muduo/tests/records.mjs` 检查案卷切换、结案和存档。仅修改运行核心时可单独重建 `web/core.wasm`。修改归档内资源后，按下面的顺序同步两端。先准备 [桌面版构建环境](desktop/README.md) 和 Zig 0.14.1，再从仓库根目录运行命令。可用 `ZIG` 环境变量指定 Zig 可执行文件。

```bash
python viewer/muduo/source.py
cd output/muduo-source
python -m pip install -r requirements.txt
python sound/make.py
bash build.sh
g++ -O2 -std=c++17 north_replay.cpp headless.cpp -ldl -o north_replay
for n in 0 1 2 3; do ./north_replay "$n"; done
g++ -O2 -std=c++17 seat_replay.cpp headless.cpp -ldl -o seat_replay
./seat_replay
python release.py
cd ../..
cp output/木铎疑声-3D-Demo-v6.zip viewer/muduo/desktop.zip
cp output/muduo-source/{asset_idx.h,script.h,plan.h} viewer/muduo/engine/
bash viewer/muduo/web/build.sh
bash tools/ship.sh --demo
```

`source.py` 依据场景清单中的校验值，从仓库模型与材质组装构建目录。请在 `viewer/muduo/` 编辑源文件，再运行组装脚本。资源偏移量由 `asset_idx.h` 决定，客户端和 Wasm 均需与同一版归档配套。Windows 可执行文件由 Linux 交叉构建，仍需在目标显卡上实测。
