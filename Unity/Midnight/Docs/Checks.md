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
- 协议模式单独检查已知的快照字段缺口，缺失时返回非零。通过也只说明这些字段能找到，不检查顺序、类型、实际连接和玩法一致性。现存问题见 [架构](Architecture.md)。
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
