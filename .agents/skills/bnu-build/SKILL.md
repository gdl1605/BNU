---
name: bnu-build
description: 认领和精修 BNU 单栋建筑或景观，按部位登记任务、引用公共素材、生成预览并对照三角面预算。
---

# 开工到交付

1. 按 [分支约定](../../../AGENTS.md#分支与交付) 切到个人分支。运行 `python tools/board.py` 查看同一部位的任务。授权共享认领时，开工前执行 `python tools/board.py claim 模块路径 部位 任务 --agent Agent名 --share`。已有认领复用原编号，本机登记省略 --share。认领只用 Issue。v2 地点代码用于资料分工，三维样区使用实际模块路径。
2. 查看 [模块约定](../../../docs/建模.md)、清单对应项、该模块说明和参考资料。原始资料留在 private/ 或约定资料库，文档区分实测、估算、示意。局部原点放在主体基底中心，清单只应用一次位姿。
3. 写入范围是认领的 buildings/ 或 landscape/ 目录及清单内相应记录。公共构件按 [素材目录](../../../shared/README.md) 引用。新增通用门窗或调整材质库等请求交给 @gdl1605，给出调用位置、需要的参数和影响。局部专用细节写回本楼。
4. `python tools/build.py --only buildings/library --preview --offline` 中替换实际路径。入口、位置和道路有变化时查看全景。三角面预算省略或为 `null` 时按「不限」处理，只报实测值。填了整数时另报上限和超出量，预算调整由维护人处理。
5. 依据和待补资料写回模块 README。用户要求交付或提 PR 时，走 bnu-ship 自动提 PR、合并并回读，关联本次认领编号。
