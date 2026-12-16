# 海淀校园外景

Xiang-Sanshan · [《风过木铎》与《木铎金声 · 京师广场》项目](https://github.com/Xiang-Sanshan/bnu-jingshi-blender)
A Lesson Remembered and Muduo · Jingshi Square projects
[v2.0.0](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/releases/tag/v2.0.0) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [原版许可](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/LICENSE.txt) · [来源及第三方权利](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/Credits.txt) · [原作修改记录](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/Iterations.txt)

本目录的 GLB 和分组数据由原作改编，沿用原作可授权部分的 CC BY 4.0。建筑尺度为估算。京师广场是原点，坐标单位为米，X 向东、Y 向北、Z 向上。GLB 内转换为 Y 向上。独立复原，校名、标志、雕塑等各自的权利范围见原版许可。

## 分区共建

[分区精修](../../docs/分区精修.md)保留原版工程和这一层的 27 个基础 GLB。成员提交 `regions/<编号>/detail.blend` 和分区清单。PR 和发布构建自动生成轻量模型，渲染电脑直接读取精模。两端通过 `region.json` 使用同一组原对象名。下文面数为初始底模数据，合并后数据见 `dist/scene.json`。

## 线上内容

[地点页](https://snapulse.cn/bnu/) 读取 12 个镜头的缩略图，选择后进入相应机位的轻量漫游。轻量模式按地点加载建筑与环境分组，限制远景树木的绘制范围。界面可切换完整环境。[渲染单张](../../docs/单张渲染.md) 使用取景时的相机与本机完整 Blender 工程。

[京师广场原景](https://snapulse.cn/bnu/?mode=still&shot=11)是 Blender 5.3.1 在原始工程第 1272 帧的 Cycles 重渲染。「成片对照」共 12 镜，每台相机重新渲染一张 1920 × 1080 静帧，保留对应帧的材质图、天空、太阳、面光源、景深与合成。使用原作 [Rebuild.txt](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/Rebuild.txt) 的电影采样数和反弹次数，输出为网页 JPEG。网页省去影片编码阶段的字幕、声音和后期调色。

[实时三维](https://snapulse.cn/bnu/?mode=3d&shot=11)根据所选镜头读取相机矩阵、焦距、偏移与对焦距离。外景取第 1272 帧的静态几何，分 27 组，视野内分批绘制。原始底模原型求值后合计 15,724,084 个三角面，算上实例共 367,080,295 个。每个网格按实际面材质分组，保留 1,183 种用到的材质、分裂法线、金属度、粗糙度、发光和纹理。前主楼有 58 种，木铎有 12 种。原工程中其他帧的运动、着色节点与合成可通过 [完整 Blender 工程](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/releases/download/v2.0.0/BNU-Campus-v2.0.0.zip) 查看。

实时模式按镜头使用原工程的太阳、天空及对主体贡献最高的三盏局部面光源。天空降至 2048 × 1024。草坪、石材和砂砾采用世界坐标投影，叶脉与旗面使用原网格 UV。着色节点中的程序噪声、透射、间接光及景深以 Cycles 原景为准。天空与地表贴图源自 [Poly Haven](https://polyhaven.com/) 的 CC0 素材，具体来源见上方原作清单。镜头的照明索引、转角与强度在 [lighting.json](views/lighting.json)，取自上游 [镜头表](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/review/shots.json) 与原场景天空映射。

## 从原工程重新导出

日常构建直接使用仓库内的 GLB、JPG、HDR 和清单。制作新版本时，将上方 v2.0.0 校园模型包解压到项目根目录的 `.cache/v2/`，在项目环境中运行。下面的 `blender` 指 Blender 5.3.1 命令行程序。

```bash
scene=.cache/v2/BNU_Campus/BNU_Campus.blend
blender -b --factory-startup --disable-autoexec --python-exit-code 1 "$scene" --python tools/import_campus.py --
node tools/pack_campus.mjs
blender -b --factory-startup --disable-autoexec --python-exit-code 1 "$scene" --python tools/render_campus.py --
python tools/build.py
python -m http.server 8836 --bind 127.0.0.1 --directory dist
```

单镜更新时，末尾使用 `-- 11` 指定第 11 镜。默认优先使用 GPU，macOS 使用 Metal。手动选 CPU 时使用 `-- --cpu 11`。在 [本地首页](http://127.0.0.1:8836/) 选中地点进入三维漫游，底栏切换机位，拖动转向，WASD 移动，Q/E 降低和升高，Shift 加速。「成片对照」供核对原始机位，返回时保留当前视角。协作样区继续使用自己的坐标系和单体脚本，双击预览与审查 PNG 只对应样区。
