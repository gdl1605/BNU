# 木铎疑声 · 01 新馆门口见

本项目在 project/muduo-echo 上独立发布。线上入口为 /bnu/p/muduo-echo/。日常运行 bash tools/ship.sh --demo，在桌面浏览器点击「开始调查」或「自由漫游」。浏览器需要 WebGL 2、WebAssembly、Web Crypto 和支持 deflate-raw 的 DecompressionStream。建议在 HTTPS 或 localhost 下访问。存档只保存在当前浏览器。

## 运行方式

engine 里的 C++ 实现六站调查、实时光照、相机、步行碰撞、证物和案件状态。web/host.cpp 提供 WebAssembly 内存接口，web/webgl-bridge.js 负责将 OpenGL 的子集映射到 WebGL 2，web/runtime.js 管理输入、合成、音频和存档。行走时直接采样显存内的 3D 颜色纹理，再叠加界面。核对证物时另取单像素深度。

桌面客户端与浏览器共用一个归档和同一套几何数据。浏览器仅读取归档中 assets.nw 的 DEFLATE 数据段。桌面下载则保存完整原始 ZIP。客户端是未签名的 Windows x64 及 Linux x86-64 测试版。署名、授权、史料与资料变更在 desktop 及其 credits 内。校史题与虚构剧情分开编写，部分校园地标为补建。

## 构建与校验

日常构建采用仓库原有命令。项目分支上的 tools/build.py 调用 package_game.py，将两个预构建产物转换为带内容哈希的静态资源。每个 JS 数据文件只含一个 JSON 字符串，前端按数据读取，经 SHA-256 校验后使用。场景清单中的 game 字段标明各文件与解压偏移量。只在点击游玩或下载后加载归档。

以下命令在仓库根目录运行。重新生成客户端需要安装 desktop/README.md 列出的依赖，生成 Wasm 需要 Zig 0.14.1。

```bash
python viewer/muduo/source.py
cd output/muduo-source
python sound/make.py
bash build.sh
python release.py
cd ../..
cp output/木铎疑声-3D-Demo-v1.zip viewer/muduo/desktop.zip
cp output/muduo-source/{asset_idx.h,script.h,plan.h} viewer/muduo/engine/
bash viewer/muduo/web/build.sh
bash tools/ship.sh --demo
```

source.py 从仓库既有模型和材质按校验值组装可构建目录，避免复制一套 GLB。源码版本变化后请同步刷新客户端和 Wasm。可执行程序与资源索引绑定。Windows 使用微软 x64 调用约定与 GNU ld 交叉构建，实机兼容性需另测。
