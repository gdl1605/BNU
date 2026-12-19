# 京师回收线 · Unity

[浏览器试玩](https://snapulse.cn/bnu/p/extraction/) · [操作与角色](../docs/project/README.md)

使用 Unity 6000.7.1f1 和内置渲染管线。Unity Hub 打开本目录，选择 [Jingshi 场景](Assets/Scenes/Jingshi.unity) 后点击 Play。场地按 [map.json](Assets/Resources/map.json) 在运行时生成，装备与角色使用 [rules.json](Assets/Resources/rules.json)。

## 场景资源

[Campus.bytes](Assets/Resources/Campus.bytes) 来自 Xiang-Sanshan [京师广场与校园原景 v2.0.0](../campus/v2/README.md)，使用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。生成脚本从仓库的 hall、bell、district 三个 GLB 中选择可见几何，保留主要饰面、法线和建筑细部，将北向转换为 Unity 正 Z。更新原始 GLB 或选取逻辑后，在仓库根目录运行 `node unity/pack_campus.mjs`。运行时首次进场解码，后续行动复用几何与材质。[RainSky.bytes](Assets/Resources/RainSky.bytes) 从仓库已有的 Poly Haven CC0 天空贴图转制。

## 东侧档案馆

[Archive.cs](Assets/Scripts/Archive.cs) 在独立场地中组装校史档案馆。楼体、库架、工作台、入口牌匾和密匣是本游戏的原创建模。楼体局部原点为大厅中心，西门和北门净宽 3.8 米，建筑尺寸为 12×12 米（墙体轴线）。静态部分与场地一起合批，密匣的拨盘、锁闩、门轴及托盘由开锁进度控制。碰撞和地图使用 map.json 中的 archive 记录。

## 构建

Unity 菜单 BNU 提供 macOS、Windows x64 和 Web 构建，对应文件在本工程的 Build 目录。Web 使用 Unity Hub 的 WebGL 组件。在仓库根目录也可以用命令行构建。

```bash
EDITOR="/Applications/Unity/Hub/Editor/6000.7.1f1/Unity.app/Contents/MacOS/Unity"
"$EDITOR" -batchmode -quit -projectPath "$PWD/unity" -buildTarget WebGL -executeMethod RaidBuild.Web
python3 unity/pack_web.py
python3 tools/build.py
```

## 独立站发布

更改 Unity 代码、配置或资源后，用上述命令生成 `WebPlayer.zip`，将其与源文件放在同一提交中。归档中含 Unity 加载器和经过 Brotli 压缩的 WebAssembly、框架、数据三个文件。校园几何采用增量编码，直接打进数据文件，随 Unity 加载器一起解压。启动时通过 [Cover.jslib](Assets/Plugins/Cover.jslib) 把网页已下载的封面交给大厅，桌面版直接读 StreamingAssets 下的 JPEG。

[站点构建](../tools/build.py)将压缩流拆成带内容指纹的 JavaScript 模块并把地址写进游戏首页。浏览器并发读取，按文件内顺序拼回原始压缩流，交给 Unity 加载器。游戏和 `?mode=unity` 旧书签使用同一个入口，`?mode=places` 等校园页面独立加载原景查看器。

[字体](Assets/Resources/Jingshi.ttf) 为 Noto Sans SC 的字重 550 子集，保留游戏界面用字、数字和拉丁字符。[字体原件](https://github.com/google/fonts/tree/main/ofl/notosanssc) · [OFL 1.1 许可](Assets/Resources/OFL.txt)。[封面](Assets/StreamingAssets/cover.jpg) 由 OpenAI 内置图像生成工具参考校园原作第 11 和第 10 镜创作。
