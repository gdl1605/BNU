# 木铎疑声 · 拾铎社 | 3D Demo v6

离线第一人称单人推理游戏。在档案室按回车进入地图案，按 2 进入《第十三个座位》，按 3 打开《新馆门口见》，G 漫游。操作和存档位置见 [游戏说明](游戏说明.txt)。

三维校园取自 Xiang-Sanshan《风过木铎》与《木铎金声 · 京师广场》及 BNU 共建副本。请保留 [校园资料](校园资料.txt)、场景清单与 `credits/` 中的署名、许可和修改记录。三个案件的档案与人物均为虚构，`print-19.png` 是 AI 生成的剧情合影。

## 构建

以下命令在解压后的独立源码目录中运行。使用 BNU 仓库时，先在仓库根目录运行 `python viewer/muduo/source.py`，再进入 `output/muduo-source/`。此目录会同时包含引擎源码、平台代码、文字、模型和纹理。

使用 x86-64 Linux，准备 Python 3.12、GCC、GNU binutils（ld 含 i386pep 目标）、ImageMagick 7（magick）、SDL2 运行库、Mesa EGL 和桌面 OpenGL。中文字形来自 `/usr/share/fonts/opentype/noto` 内的 `NotoSansCJK-Regular.ttc`、`NotoSerifCJK-Regular.ttc` 与 `NotoSerifCJK-Bold.ttc`。可用环境变量 `NIGHTWALK_FONTS` 指向字体目录。

```bash
python -m pip install -r requirements.txt
python sound/make.py
bash build.sh
```

`build.sh` 生成地图、场景、纹理、步行碰撞面和资源包，再编译两个平台的客户端。让 `assets.nw` 与程序保持在同一目录。Linux 启动 `./Nightwalk`，窗口使用 SDL2，三维图形使用 EGL 的桌面 OpenGL 上下文。Windows 启动 `Nightwalk.exe`，程序由 GCC 的 Microsoft x64 ABI 与 GNU ld 交叉构建，使用系统 Win32、WGL 和多媒体接口。Windows 测试版未签名，仍需在目标机器上验证驱动兼容性。

只改 C++ 逻辑或 GLSL 且资源索引仍与 `assets.nw` 匹配时，可执行下面两条编译命令。新增界面文字、修改对白或换图，先运行 `python pack.py` 更新字形和资源。改动音频、场景或几何缓存后应重新构建。

```bash
g++ -O2 -std=c++17 game.cpp linux.cpp -l:libSDL2-2.0.so.0 -ldl -o Nightwalk
bash windows-build.sh game.cpp Nightwalk.exe
```

## 资源和程序结构

- 地图案包括 north.h、north_story.h 和 north_art.h。reading_room.py 生成档案室，north_garden.py 生成曦园和讲堂局部模型，route_art.py 绘制四张地图。north_replay.cpp 验证各委托、调查顺序、存读档和结局。
- 合影案的四种身份、开场、现场对白、提示与尾声见 `seat-story.h`。流程和证物交互见 `seat.h` 与 `desk.h`。剧情按六站推进，光照随现场变化。底片第 17 格为木铎，第 18 格为校钟，第 19 格为合影。
- `seat_props.py` 生成海棠园旁老校钟、教七楼东侧一二·九纪念碑及敬文讲堂旁的露天课堂展陈。第十三把椅子单独实例化，便于玩家旋转。位置、比例、铭文字形和展陈细节均为游戏估算。
- 旧案保留 `case.json`、`game.cpp`、`map.h`、`album.h`、`walk.h` 和 `evidence.h` 中的来信、录音调查与路线。旧案的 `script.h` 由 `pack.py` 从 `case.json` 生成。
- `models/` 保存 20 层校园 GLB 与 5 份纹理。`campus/` 内的布局、地标、机位和 12 张 Cycles 外景用于定位、地图与相册。文件摘要见 `场景清单.tsv`。
- `decode.py` 调用 meshoptimizer 解码并简化三角网格。`buildworld.py` 组装场景批次，`foliage.py` 重排植被，`textures.py` 转换纹理。`landmarks.py`、`stations.py` 和 `seat_props.py` 生成补建地标与案件道具。
- `navigation.py` 和 `navhelper.cpp` 从模型几何生成每格 25 cm 的步行面。`trunk_nav.py` 增加树干碰撞。`field.h` 处理相机移动与物件碰撞。X 向东、Y 向上、Z 向南，单位为米。
- `render.h`、`glfunc.def` 和 `shaders.h` 实现 OpenGL 3.3 实例绘制、几何裁剪、两级阴影、材质和后处理。界面与案卷叠加在 1280 × 720 的画面上。
- `folder.h` 负责证物解锁、原件、放大、对照和回看。`contact.cpp` 从当前模型离屏拍摄四张样片。`classroom.py` 只构建回忆段的教室，局部坐标与 `shaders.h` 的右窗反射对应。`hand.ttf`、`ink.ttf`、`letter.ttf` 是随附的手写字体子集，来源见 `credits/手写字体.txt`。
- `sound/make.py` 生成配乐与拟音。`mixer.h` 混合配乐、环境声和短音效。`pack.py` 将音轨、校景、合影、字形、模型、贴图与步行面写入 `assets.nw`，同时生成索引 `asset_idx.h`。改动大号标题时也要检查脚本中的大字字符集。

## 回归与画面检查

在完成构建后运行。独立回放通过 `headless.cpp` 使用 EGL 的桌面 OpenGL 上下文。

```bash
mkdir -p frames cache
for target in north_replay seat_replay replay routes views capture; do
    g++ -O2 -std=c++17 "$target.cpp" headless.cpp -ldl -o "$target"
done
for n in 0 1 2 3; do ./north_replay "$n"; done
./seat_replay
./replay frames
./routes
./views
g++ -O2 -std=c++17 game.cpp test_sdl.cpp -l:libSDL2-2.0.so.0 -ldl -o sdlcheck
./sdlcheck
```

`seat_replay` 检查合影案流程。`replay` 检查旧案的两条路线、存档、音频和尾声。`routes` 模拟连续步行至旧案的关键证物，`views` 导出机位检查图。`sdlcheck` 在临时目录中模拟合影案第一站的 SDL 按键，检查鼠标捕获、对白和新旧存档隔离。

手动验收合影案时，可分别核对四个身份的开场、翻看案卷、暂停续读、展陈椅子转向和最后的展签选择。再进旧案查看原进度。

## 打包与旧案录制

```bash
python release.py
```

`release.py` 在上一级目录生成 `木铎疑声-3D-Demo-v6.zip` 与 `木铎疑声-3D-Demo-v6源码.zip`，并校验解压后的每个文件。网页前端及其构建脚本保存在 BNU 仓库，网页打包流程见仓库内的 `viewer/muduo/README.md`。

如需录制旧案的演示，可用 FFmpeg 合成 `capture` 输出的离线画面和游戏配乐。此处的 18 fps 为视频编码帧率。

```bash
./capture | ffmpeg -y -f rawvideo -pix_fmt bgra -s 1280x720 -r 18 -i - -stream_loop -1 -i sound/walk.wav -shortest -c:v libx264 -crf 16 -pix_fmt yuv420p -af 'afade=t=in:d=0.4,afade=t=out:st=25.6:d=1.5' -c:a aac -ar 44100 -movflags +faststart preview.mp4
```
