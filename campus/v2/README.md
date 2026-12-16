# 海淀校园外景

Xiang-Sanshan · [《风过木铎》与《木铎金声 · 京师广场》项目](https://github.com/Xiang-Sanshan/bnu-jingshi-blender)
A Lesson Remembered and Muduo · Jingshi Square projects
[v2.0.0](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/releases/tag/v2.0.0) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [原版许可](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/LICENSE.txt) · [来源及第三方权利](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/Credits.txt) · [原作修改记录](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/Iterations.txt)

本目录的 GLB 和分组数据由原作改编，沿用原作可授权部分的 CC BY 4.0。建筑尺度为估算。京师广场是原点，坐标单位为米，X 向东、Y 向北、Z 向上。GLB 内转换为 Y 向上。独立复原，校名、标志、雕塑等各自的权利范围见原版许可。

## 网页版处理

在项目 bpy 4.5.9 中读取 Blender 5.3.1 工程的第 1 帧，通过依赖图取得求值网格和实例位置，按建筑、道路和植被等分成 27 组。基础色转为顶点色，网页按面计算法线，以实时光照替代原作程序材质、环境贴图和影片灯光。发布内容仅含静态外景。重复对象使用 EXT_mesh_gpu_instancing，网格以 EXT_meshopt_compression 压缩。layers.json 中 sourceTriangles 统计原型求值后面数，triangles 计入全部实例。

日常构建直接复用本目录资产。需要更新模型时，从上游发布页解压 BNU-Campus-v2.0.0.zip 到 .cache/v2，在根目录的项目环境执行以下命令。

```bash
python tools/import_campus.py .cache/v2/BNU_Campus/BNU_Campus.blend
python tools/build.py
python -m http.server 8836 --bind 127.0.0.1 --directory dist
```

打开 [本地预览](http://127.0.0.1:8836/)。海淀校园从京师广场进入，底栏切换全景和地标。构建时按内容命名资产并写入 scene.json，视口内优先请求地面和主体建筑，镜头稳定后按可见实例分批补齐。原协作样区沿用独立坐标系、单栋脚本与离线预览。
