# 京师回收线 · Unity

[浏览器试玩](https://snapulse.cn/bnu/p/extraction/) · [操作与角色](../docs/project/README.md)

使用 Unity 6000.7.1f1 和内置渲染管线。Unity Hub 打开本目录，选择 [Jingshi 场景](Assets/Scenes/Jingshi.unity) 后点击 Play。场地按 [map.json](Assets/Resources/map.json) 在运行时生成，装备与角色使用 [rules.json](Assets/Resources/rules.json)。

## 场景资源

[Campus.bytes](Assets/Resources/Campus.bytes) 来自 Xiang-Sanshan [京师广场与校园原景 v2.0.0](../campus/v2/README.md)，使用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。生成脚本从仓库的 hall、bell、district 三个 GLB 中选择可见几何，保留主要饰面、法线和建筑细部，将北向转换为 Unity 正 Z。更新原始 GLB 或选取逻辑后，在仓库根目录运行 `node unity/pack_campus.mjs`。运行时首次进场解码，后续行动复用几何与材质。[RainSky.jpg](Assets/Resources/RainSky.jpg) 从仓库已有的 Poly Haven CC0 天空贴图转制。

## 构建

Unity 菜单 BNU 提供 macOS、Windows x64 和 Web 构建，对应文件在本工程的 Build 目录。Web 使用 Unity Hub 的 WebGL 组件。在仓库根目录也可以用命令行构建。

```bash
EDITOR="/Applications/Unity/Hub/Editor/6000.7.1f1/Unity.app/Contents/MacOS/Unity"
"$EDITOR" -batchmode -quit -projectPath "$PWD/unity" -buildTarget WebGL -executeMethod RaidBuild.Web
python3 unity/pack_web.py
python3 tools/build.py
```

## 独立站发布

更改 Unity 代码、配置或资源后，执行 Web 构建与打包，将更新后的 `WebPlayer.js.gz` 与源码同一提交交付。BNU 的站点构建会展开该文件并发布一个按需加载的 JavaScript 模块，沿用现有站点的静态资源协议。访问项目首页时，浏览器还原 Unity 生成的数据、框架与 WebAssembly，再由 Unity 加载器启动游戏。旧书签 `?mode=unity` 也进入同一游戏。

[字体](Assets/Resources/Jingshi.ttf) 为 Noto Sans SC 的字重 550 子集，保留游戏界面用字、数字和拉丁字符。[字体原件](https://github.com/google/fonts/tree/main/ofl/notosanssc) · [OFL 1.1 许可](Assets/Resources/OFL.txt)。[封面](Assets/Resources/cover.jpg) 由 OpenAI 内置图像生成工具参考校园原作第 11 和第 10 镜创作。
