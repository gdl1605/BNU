# 图书馆 · 示范模块

[build.py](build.py) 从基底、砖墙、层间线脚和各面开窗开始，随后构建南向门廊、台阶与采光顶。共用构件来自 [shared/kit.py](../../shared/kit.py)。

样板主体为 32 × 16 米、三层。门廊朝局部负 Y，台阶向南伸出主体。参数用于验证生成、组合和交付，真实性标注为示意。下一步需要校区、轮廓底图、南立面照片和首层入口标高。

本地单体验证命令为 `python tools/build.py --only buildings/library --preview --offline`。入口与广场的关系见全场俯视图。
