# 校园共建项目的第三方来源与许可

## 校园模型与布局

**Xiang-Sanshan · 《风过木铎》与《木铎金声 · 京师广场》项目**

A Lesson Remembered and Muduo · Jingshi Square projects

[原项目](https://github.com/Xiang-Sanshan/bnu-jingshi-blender) · [v2.0.0](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/releases/tag/v2.0.0) · [署名样例](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/SOURCE.txt) · [原始许可](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/LICENSE.txt) · [原作修改记录](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/Iterations.txt) · [制作资料与署名](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/Credits.txt)

原作者有权许可的建模、材质、动画、布局、文档和提示词适用 [Creative Commons 署名 4.0 国际许可协议（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/)。下列校园模型和布局数据的改编沿用该许可。分享或继续改编时，请保留项目名、作者、来源、许可和已有修改记录，并说明你的改动。

| 位置 | BNU 的改动 |
|---|---|
| [校园外景](campus/v2/README.md) | 提取第 1272 帧的静态外景、材质和实例，转换坐标，分成 27 组 GLB，并为浏览器压缩网格和纹理。 |
| [镜头与光照](campus/v2/views/) | 用 Blender Cycles 按原工程相机重新渲染 12 张静帧，导出取景和光照参数，缩小天空贴图。 |
| [分区精修](docs/分区精修.md) | 从原场景拆出学 8 楼两端的起始工程，为网页预览生成轻量网格。 |
| [认领底图](reference/v2/README.md) | 提取地点名称、中心和矩形尺寸，保留原排列并添加固定编号。 |

上游代码单独适用 [GPL-3.0-or-later](https://www.gnu.org/licenses/gpl-3.0.html)。上游影片、试片、配乐、旁白和内嵌音频仅供观摩与工程核对。原建筑、雕塑、题刻、校名、校徽、国旗图案、字体等权利归各相应权利人。校园场景为独立创作，建筑尺寸为估算值。

天空、石材、草地与砂砾贴图来自 Poly Haven，按 [CC0](https://polyhaven.com/license) 提供。相关资源包括 [Qwantani Morning](https://polyhaven.com/a/qwantani_morning_puresky)、[Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy)、[Concrete Floor 02](https://polyhaven.com/a/concrete_floor_02)、[Leafy Grass](https://polyhaven.com/a/leafy_grass) 和 [Gravelly Sand](https://polyhaven.com/a/gravelly_sand)。

## 主站网页使用的第三方软件

以下许可分别适用于对应的第三方组件。各游戏使用的其他资源、字体和组件以各自项目分支中的署名和许可文件为准。

### [Three.js](https://github.com/mrdoob/three.js) 0.187.0

```text
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

### [meshoptimizer](https://github.com/zeux/meshoptimizer) 1.3.0

```text
MIT License

Copyright (c) 2016-2026 Arseny Kapoulkine

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
