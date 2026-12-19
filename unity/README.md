# 京师回收线 · Unity

[浏览器试玩](https://snapulse.cn/bnu/p/extraction/?mode=unity) · [操作与角色](../docs/project/README.md)

使用 Unity 6000.7.1f1 和内置渲染管线。Unity Hub 打开本目录，选择 [Jingshi 场景](Assets/Scenes/Jingshi.unity) 后点击 Play。场地按 [map.json](Assets/Resources/map.json) 在运行时生成，公开站的 Three.js 客户端与此工程共享 [rules.json](Assets/Resources/rules.json)。存档分开保存。

## 构建

Unity 菜单 BNU 提供 macOS、Windows x64 和 Web 构建，对应文件在本工程的 Build 目录。Web 使用 Unity Hub 的 WebGL 组件。在仓库根目录也可以用命令行构建。

```bash
EDITOR="/Applications/Unity/Hub/Editor/6000.7.1f1/Unity.app/Contents/MacOS/Unity"
"$EDITOR" -batchmode -quit -projectPath "$PWD/unity" -buildTarget WebGL -executeMethod RaidBuild.Web
python3 unity/pack_web.py
python3 tools/build.py
```

## 独立站发布

更改 Unity 代码、配置或资源后，执行 Web 构建与打包，将更新后的 `WebPlayer.js.gz` 与源码同一提交交付。BNU 的站点构建会展开该文件并发布一个按需加载的 JavaScript 模块，沿用现有站点的静态资源协议。访问 `?mode=unity` 时，浏览器还原 Unity 生成的数据、框架与 WebAssembly，再由 Unity 加载器启动游戏。默认入口只加载 Three.js 客户端的场景。

[字体](Assets/Resources/Jingshi.ttf) 为 Noto Sans SC 的字重 550 子集，保留游戏界面用字、数字和拉丁字符。[字体原件](https://github.com/google/fonts/tree/main/ofl/notosanssc) · [OFL 1.1 许可](Assets/Resources/OFL.txt)。[封面](Assets/Resources/cover.jpg) 由 OpenAI 内置图像生成工具参考校园原作第 11 和第 10 镜创作。
