# 北师微恐怪谈 · 引路版网页入口

本目录为 Unity 6000.3.31f1 从项目分支「北师微恐怪谈」目录下的 v0.15 工程导出的 WebGL 播放器，包含《第零节课》《请交回另一把伞》《书先回来了》《最后一排，请讲》《还有人没出场》《最后一个值夜员》和《请回收影子》。

游戏用键盘和鼠标操作。点击进入夜巡，在标题选择章节。进入场景后点击画面捕获鼠标，WASD 移动、E 交互、Tab 查规则、P 暂停。第五至七幕可按回车确认入场须知，遇到困难按 Tab 查看当前步骤和补救办法。浏览器存档与 Windows 客户端独立。突然贴脸和尖叫可以通过低惊吓模式减弱。

## 发布

重新导出网页端时，使用独立的工程副本。中文字体从 Resources 加载，WebGL 版按 P 暂停、Esc 释放鼠标。天空球在运行时由 CreatePrimitive 创建，需要在 Assets/link.xml 的 UnityEngine.PhysicsModule 下保留 UnityEngine.SphereCollider，避免构建时被裁剪。

项目分支以 `python -B tools/build.py` 组装可直接静态托管的 dist 目录。调试时在仓库根目录运行 `python -m http.server 8831 --bind 127.0.0.1 --directory dist`。浏览器需支持 WebGL 2、WebAssembly、Web Crypto 和 DecompressionStream。使用 HTTPS 或本机回环地址。

unity-loader.js 是 Unity 导出的加载器。framework.gz、wasm.gz 和 data.gz 分别是原始 framework.js、wasm、data 的 gzip 压缩包。构建脚本按 BNU 静态协议生成带内容指纹的 JS 字符串资源。启动器用 JSON 解析分片，按清单校验 SHA-256，解压后交给 Unity。线上不分发原工程、Windows 程序或其他幕的开发文件。

中文字体使用 Noto Sans SC 的字形子集，许可见 OFL.txt。原校园模型来自 Xiang-Sanshan 的《风过木铎》《木铎金声 · 京师广场》，由 BNU 导出改编。模型及授权说明详见[七幕工程说明](../../北师微恐怪谈/README.md)。
