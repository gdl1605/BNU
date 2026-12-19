# 木铎疑声 · 新馆门口见 | 3D Demo v1

独立离线第一人称推理游戏。标题页选“开始调查”进入双路线案件，按 G 漫游校园。操作、场景范围和存档位置见《游戏说明.txt》。三维校园取自 Xiang-Sanshan《风过木铎》与《木铎金声 · 京师广场》项目以及 BNU 校园共建副本。请保留《校园资料.txt》、场景清单和 credits 内署名、许可与修改记录。

## 构建

在 x86-64 Linux 上构建。测试环境为 Debian 13、Python 3.12、GCC 14、GNU binutils（ld 含 i386pep 目标）、ImageMagick 7（magick）、SDL2 运行库、Mesa EGL 及桌面 OpenGL。中文字形使用 /usr/share/fonts/opentype/noto 下的 NotoSansCJK-Regular.ttc、NotoSerifCJK-Regular.ttc 和 NotoSerifCJK-Bold.ttc，目录可用 NIGHTWALK_FONTS 指定。Python 构建依赖列在 requirements.txt，开发工具无需随程序安装。

```bash
python -m pip install -r requirements.txt
bash build.sh
```

程序和 assets.nw 需放在同一目录。Windows 主程序采用 GCC 的 Microsoft x64 ABI 与 GNU ld 交叉构建，使用系统 Win32、WGL 和多媒体接口。Linux 窗口使用 SDL2，三维图形使用 EGL 的桌面 OpenGL 上下文。

若只修改 C++ 或 GLSL，且已有匹配的 assets.nw 和 asset_idx.h，可直接重新编译。新增界面汉字或修改剧情、音频、场景后需先重新打包，再编译两端。

```bash
g++ -O2 -std=c++17 game.cpp linux.cpp -l:libSDL2-2.0.so.0 -ldl -o Nightwalk
bash windows-build.sh game.cpp Nightwalk.exe
```

## 资源和程序结构

- models 内为采用的 20 层校园 GLB 与 5 份纹理。场景清单中有各文件的 Git blob SHA-1 和 SHA-256。campus 内的布局、地标、机位与 12 张 Cycles 外景用于开场定位、地图与相册。
- decode.py 调用 meshoptimizer 解码并简化三角网格。buildworld.py 组装空间批次。foliage.py 重排植被，textures.py 转换纹理。landmarks.py 和 stations.py 生成补建地标和案件道具。只修改道具可用 python buildworld.py extras，再执行 python buildworld.py join。
- navigation.py 和 navhelper.cpp 从模型几何生成每格 25 cm 的步行面。trunk_nav.py 增加树干碰撞。field.h 包含调查点、物件碰撞范围、出生点和机位。统一坐标为 X 向东、Y 向上、Z 向南，单位为米。buildmap.py 把相同的地标位置投影到推理地图。
- render.h、glfunc.def 和 shaders.h 实现 OpenGL 3.3 实例绘制、几何裁剪、近远两级阴影、材质、窗光和深度后处理。walk.h 管理第一人称操作、引导和选取。调查时综合方向、距离、目标侧面及相机深度判定。界面和案卷叠加在 1280 × 720 的三维帧上。
- game.cpp、map.h、album.h、evidence.h 和 case.json 包含剧情流程、案卷和谜题。pack.py 生成 script.h、资源索引 asset_idx.h 及程序读取的 assets.nw。sound 内附原创建模音频和可选重建脚本 make.py。
- 进入剧情的下一站会切换站位。自由漫游使用同一片校园，主活动区为海淀校园室外空间。部分远景、车辆和绿植仅作陈设。与校方资料、现实精度及许可相关的说明见《校园资料.txt》。

## 回归与画面检查

```bash
mkdir -p frames cache
for target in replay routes views capture; do
    g++ -O2 -std=c++17 "$target.cpp" headless.cpp -ldl -o "$target"
done
./replay frames
./routes
./views
g++ -O2 -std=c++17 game.cpp test_sdl.cpp -l:libSDL2-2.0.so.0 -ldl -o sdlcheck
env XDG_DATA_HOME="$(mktemp -d)" SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy ./sdlcheck
```

replay 在指定观察点通过游戏输入核对证物，覆盖两条路线、读档、回访、音频与尾声。routes 按 60 Hz 模拟从各站起点连续走到两件关键证物，再向渲染帧提交调查输入。test_sdl 覆盖 Linux 窗口事件循环、音轨切换、锁定鼠标和落盘。views 导出不带界面的机位检查图。Windows 包做过 PE 结构与导入表检查，仍需在 Windows 显卡上实测。

## 录制及打包

```bash
./capture | ffmpeg -y -f rawvideo -pix_fmt bgra -s 1280x720 -r 18 -i - -stream_loop -1 -i sound/walk.wav -shortest -c:v libx264 -crf 16 -pix_fmt yuv420p -af 'afade=t=in:d=0.4,afade=t=out:st=25.6:d=1.5' -c:a aac -ar 44100 -movflags +faststart preview.mp4
python release.py
```

演示以游戏帧缓冲为画面来源，使用编排的机位移动和跨站剪辑，配上游戏内漫游音乐。视频为离线逐帧导出，帧率由导出设置决定。release.py 在上级目录输出桌面程序包及可离线重建场景的源码包，并校验解压后的每个文件。
