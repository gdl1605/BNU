# 《午夜之前》网页版与公网多人联机说明

## 已完成的改造

1. **校园模型 WebGL 压缩分块（229.80 MB -> 11.67 MB，压缩至 5.1%）**
   - 工具：[Tools/PackWebCampus](Tools/PackWebCampus/Program.cs)
   - 输出：`Assets/StreamingAssets/BNUCampus/web/manifest.json` + 42 个 `chunk_XX.bnuc`（按距广场中心距离排序，核心 29 块 8.30 MB 优先加载，外围 13 块 3.37 MB 后台补全）。
   - 原版 `Assets/StreamingAssets/BNUCampus/campus.bnu` 完整保留供 Windows 端使用，WebGL 构建脚本会在输出目录自动剔除未压缩大文件。

2. **WebGL 浏览器适配**
   - 异步分块加载与进度条 / 错误重试：[Campus.cs](Assets/BNUCampus/Campus.cs)、[CampusGame.cs](Assets/BNUCampus/CampusGame.cs)、[Hud.cs](Assets/BNUCampus/Hud.cs)
   - 内嵌精简中文字体（SIL OFL 1.1 Noto Sans SC，118 KB）：`Assets/BNUCampus/Resources/BNUFont.ttf`
   - WebGL 专用基础着色器（避免 Standard 变体裁剪与长时间编译）：`Assets/BNUCampus/Resources/BNUSolid.shader`
   - 浏览器指针锁定适配与可点击菜单按钮、全屏自适应模板：[Assets/WebGLTemplates/BNUMidnight/index.html](Assets/WebGLTemplates/BNUMidnight/index.html)

3. **公网多人联机、房间号与网址分享（保留原局域网 TCP 模式）**
   - 传输层与玩法分离：[OnlineSocket.cs](Assets/BNUCampus/OnlineSocket.cs)、[BnuWeb.jslib](Assets/BNUCampus/Plugins/WebGL/BnuWeb.jslib)、[Network.cs](Assets/BNUCampus/Network.cs)、[Presentation.cs](Assets/BNUCampus/Presentation.cs)
   - 支持 **3v3v3v3（12 人）** 与 **6v6v6（18 人）** 公网建房，生成 6 位房间号。
   - 支持浏览器与 Windows 端跨平台进入同一房间。
   - 进房后自动将地址栏同步为 `?room=<房间号>`，按 `F9` 或在暂停菜单点「复制邀请链接」即可发给好友点开直连。

4. **独立权威多人房间服务器 + WebGL 静态托管**
   - 项目：[Server/MidnightServer.csproj](Server/MidnightServer.csproj)
   - 直接共享 Unity 工程中的 `Round.cs`、`Runner.cs`、`Campus.cs` 碰撞/寻路/排课逻辑，按 20Hz 权威模拟并复用协议版本 `2177` 的快照与输入编码。
   - 同时提供静态 WebGL 文件服务（自动处理 `.wasm`、`.gz`、`.br`、`Content-Encoding` 与 `.bnuc` 缓存头）及 `/ws` WebSocket 端点。

---

## 常用命令

### 1. 重新打包 WebGL 校园分块（当 `campus.bnu` 更新时，在工程根目录执行）

```powershell
dotnet run -c Release --project Tools/PackWebCampus/PackWebCampus.csproj -- Assets/StreamingAssets/BNUCampus/campus.bnu Assets/StreamingAssets/BNUCampus/web
```

### 2. 构建 WebGL 网页版（需先在 Unity Hub 安装同版本 WebGL Build Support）

1. 打开 Unity Hub → **安装** → `2022.3.62f3c1` → 右上角齿轮 → **添加模块** → 勾选 **WebGL Build Support** 安装。
2. 安装完成后，在 Unity 菜单点击 **BNU 午夜之前 → 构建 WebGL 网页版**，或命令行执行：

```powershell
& 'C:\Program Files\Unity\Hub\Editor\2022.3.62f3c1\Editor\Unity.exe' -batchmode -quit -projectPath '.' -buildTarget WebGL -executeMethod Bnu.MidnightBuild.BuildWebGL -logFile 'Build/webgl-build.log'
```

输出位置：`Build/WebGL`

### 3. 启动本地 / 公网服务器（网页试玩 + 多人房间）

```powershell
dotnet run -c Release --project Server/MidnightServer.csproj -- --host 0.0.0.0 --port 8080 --webroot Build/WebGL
```

- 浏览器访问：`http://127.0.0.1:8080/`
- 好友邀请链接示例：`http://<你的域名或公网地址>/?room=A3K9M2`
- 子路径部署（例如 `/bnu/p/midnight`）：附加 `--base-path /bnu/p/midnight`，反向代理转发 HTTP 与 WebSocket（`Upgrade`/`Connection`）至该端口即可。

### 4. 运行服务器自测

```powershell
dotnet run -c Release --project Server/MidnightServer.csproj -- --self-test
```
