# 验证与知识库维护

## 换会话或交接

从 Unity 工程根目录运行以下命令。工具只使用 Python 标准库，默认只读。独立工程也可运行前三项。

```sh
python Tools/check_knowledge.py --brief
python Tools/check_knowledge.py
python Tools/check_knowledge.py --protocol
python Tools/check_knowledge.py --base HEAD
```

- 简报输出 [当前进度](State.md) 和地图。默认检查页间链接、源码引用、计划字段和关键规则是否与实现一致。结果不替代 Unity 测试。
- 协议模式比较版本号、玩家跳跃高度、九项个人字段的写入顺序和读取类型。它按源码片段匹配，重命名或重构后应复核。其余字段、实际二进制类型与连接结果仍需联测。见[架构](Architecture.md)。
- 在 Git 工作树里，提交前用 --base HEAD 检查当前变化。检查已提交分支可改用 --base origin/project/midnight。若实现更新却没有同步对应专题，会报告需复核的文档。按影响修改正文或在对应页记录复核依据。
- 持续维护 [决策](Decisions.md) 和 [当前进度](State.md)。新决定取代旧方案时说明原因和影响。跨会话计划放在 Plans，每项保留目标、状态、进展、验证、下一步和风险。新计划要从当前进度链接。只保留一个当前进度页。历史交接用于溯源。

## 按改动选检查

| 改动 | 检查 | 成功的证据 |
| --- | --- | --- |
| 外观、材质和动作 | Unity 菜单 BNU → Review campus cast，再打开 WebGL 图鉴逐项旋转 | [人物规范](Cast.md) 中的图片和日志，加实际画面目检 |
| 课程、移动、拾取、房间 | 参考 [回归测试](../README.md#回归测试) 在独立副本运行 Trial.Start | 退出码 0，核对玩法、满房、双端和分块日志 |
| WebGL 和部署包 | 按 [联机指南](../WebAndOnline.md) 构建打包，浏览器打开大厅、角色展示和单机，检查控制台及实际画面 | 加载成功，操作生效，程序包与对应构建一致 |
| 独立房间服务 | 先检查快照，再跑服务端自测。将 BNU_TEST_WS 指向隔离测试服务的 ws 地址，执行 Trial.Start，另做两客户端实测 | 需要客户端读写和实际加入、移动、技能、救援结果。健康检查只能证明进程在线 |

在实际工程中不要直接安装回归脚本。测试副本的 Trial.Start 会控制编辑器播放和退出。在共享仓库版本可从 Tests~ 获取测试脚本。

## 复跑独立服联测

1. 常规房间用[联机指南](../WebAndOnline.md)的构建和自测命令。启动回环服务后，在启动隔离副本 Trial.Start 的终端设置 `$env:BNU_TEST_WS="ws://127.0.0.1:8080/ws"`，保持 BNU_ROOM_SCENARIO 未设置。查看 BNU ONLINE WS UNITY PASS，检查两端能否同时看到客人移动。
2. 技能和救援用 Git 工程的 Tests~ 文件。先按 README 更新隔离副本的 TestTools.cs 与 Trial.cs。在 Git 工程根目录执行以下命令，单独输出到临时目录。只在本机运行这个测试版本。

```powershell
$stage = Join-Path $env:TEMP "MidnightRoomScenario"
dotnet build Server/MidnightServer.csproj -c Release -p:RoomScenario=true --artifacts-path "$stage/obj-test" -o "$stage"
dotnet "$stage/MidnightServer.dll" --host 127.0.0.1 --port 18876
```

3. 在启动隔离 Unity 的终端设置 `$env:BNU_TEST_WS="ws://127.0.0.1:18876/ws"` 和 `$env:BNU_ROOM_SCENARIO="1"`，再运行 Trial.Start。检查 BNU WS SCENARIO PASS、BNU ONLINE WS UNITY PASS 和退出码 0。测试完成后关闭该服务，清除两个环境变量。

场景编译时额外包含 Tests~/RoomScenario.cs，在四队房第二位玩家加入时安排两名玩家、课程、弹匣和一名阵亡队友。常规构建不包含该文件，编译器会移除无实现的 OnPlayerAdded 调用。场景测试使用真实 WebSocket，预置状态不代表玩家已跑过获取道具、修课和阵亡的完整流程。

## 人物实景复查

有完整桌面 campus.bnu 的工程可按[角色检查](Cast.md)的批处理命令，将执行方法换成 NightReview.Run。该入口先运行七人检查，再以真实校园、灯光和三个行人导出 evening、late、lamps、square 四张 PNG。前两张使用同一机位，后两张检查暖光方向、地面和脚下阴影。需要同时看到 BNU CAST PASS 和 BNU NIGHT REVIEW PASS。改变 CampusGame.Lighting 时同步复核 NightReview 的采样参数。

NightReview.Run 还会导出 critters.png、critters-lamp.png 与 stride-0.png 至 stride-7.png。检查两侧落脚、奶狗对角腿、奶鼠尾巴、暗处脸部及灯下反光。Trial.Start 的 BNU CRITTER GAIT PASS 4 验证四种动物的场内与武器材质隔离、移动相位、停止、攻击接管和清除姿态。浏览器可从大厅进入动画展示，切换怪物的行走、追击和攻击。

## 楼窗与路边绿化

NightReview.Run 还输出 dorm、lane、verge、west、hall、plaza。固定机位检查单块窗玻璃上的亮度是否连续，前主楼门厅是否可辨，草带是否避开路口、停车位和建筑。对照 BNU LANDSCAPE 的网格、顶点和三角面统计。该统计包含场景中的静态网格，不等同于第一人称每帧提交量。

重新生成道路位置数据时，安装 NumPy 后运行 `python Tools/bake_verges.py Assets/StreamingAssets/BNUCampus/campus.bnu`，核对位置与 [场景记录](Plans/Campus-landscape.md)。复用仓库中的 BNUVerges.bytes 时不需要运行此命令。

浏览器用相同分辨率和镜头，对比大厅及进入单人后仍在停车点的画面。记录 WebGL2 的 drawArrays、drawElements 和对应 Instanced 调用，计入阴影等重复绘制。排除已切换进教室的样本。不要将调用数量变化直接折算成帧率。

## 对战绿篱

在隔离副本运行 Trial.Start，查找 BNU HEDGE UNITY PASS 并检查单机、满房、双端与 WebSocket。独立服 --self-test 应出现 BNU HEDGE PVP PASS。检查宿舍路正面、侧翼、粉笔越顶、骑车与出生点。更换路缘数据后重新核对[固定机位](Plans/Hedge-cover.md)及盒子数量。

## 铺装与大厅

对照 NightReview.Run 的 lane、walk、gardens 和 dorm，检查路缘、步道接缝、停车位以及花丛与草坪的对齐。比较 WebGL 时等待大厅提交量稳定，再记录相同镜头的多个连续帧。进入角色图鉴，从玩家开始逐一拖动切换，返回大厅应见黄色奶蛙。参见[本轮验证](Plans/Campus-paths.md)。

## 手绘火柴人

[七人复查](Plans/Ink-cast.md)要求 CampusCastCheck 检查手绘路径、骨骼、网格、着色器和骑行握点。检查 front、run、ride 和 WebGL 旋转图鉴中的头圈，烘焙网格的包围盒检查无法替代实际着色器渲染。NightReview 额外输出 lineup 和 distance。核对 BNU SCENERY WALKERS 的数量，当前地图两种格式均有 12 个静态路人。重新打包 life.glb 后复查原型特征。

## 广场和宿舍地面

运行 NightReview.Run，用 quad、roundel、dorm-top 三张北向俯视图核对[影像参照](Plans/Campus-ground.md)。用 lawn、court 看花坛和圆形镶边，用 stepping、dorm-crossing 检查石板与墙脚、绿篱开口，用 avenue 检查沥青和路缘。记录 BNU LANDSCAPE，确认 BNU HEDGE PASS，在网页端进入单人局复查地面。

## 六区与全校成片绿化

在有 NumPy 和 Shapely 2.1.2 的环境下运行 `python Tools/bake_landscape.py Assets/StreamingAssets/BNUCampus/campus.bnu --output Build/repeat.bin`，对比 Resources/BNULandscape.bytes。底模变化时先复核设施编号、围墙边界、楼门台阶与路宽，再更新数据。核对 BNU DISTRICTS 与[成片绿化统计](Plans/Campus-greening.md)及[早期六区记录](Plans/Campus-ground.md)，看 north-row、west-court、south-walk、research、east-plan、dorm-top、boulevard 的草坪贴墙退距与步道连通，重点检查 east-court、track-plan 和 track-gate 内无新树，cover 与 flank 视线正常，joint 和 corner 过渡回原路缘。重建 WebGL 后实走出生点附近路段。

## 迷雾

运行 NightReview.Run。avenue、mist-night 对比黄昏与入夜，mist-night、mist-drift 相差 40 秒，核对远雾有变而近处路缘清晰。看 distance、mist-actors 中 28 和 50 米的人物，再检查 mist-court 和夜怪。WebGL 进大厅和单人局，查看远方路口、绿篱与灯下步道，确认无着色器报错。
