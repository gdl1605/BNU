---
name: bnu-setup
description: 为 BNU 数字校园配置 Mac、Windows 建模环境或定位本机 Blender、Node、预览问题。服务器与 Actions 由 bnu-release 负责。
---

# 本地环境

从项目根目录的 [README](../../../README.md) 选择操作系统命令。优先复用项目 .venv 和锁定的 npm 依赖。建模使用 .python-version 指定的 CPython 与 requirements.txt 中的 bpy，桌面 Blender 用于手工查看与精修。

首次联调在可信工作树执行 `python tools/build.py --preview --blend`。在 dist 上启动回环 HTTP 服务，打开首页，确认图书馆、教学楼和林荫广场，给出本机链接和 output 目录。已有构建只需按用户目标启动或查看。

按实际出错阶段定位。安装轮子时核对 Python 小版本和系统架构，导入阶段查看当前解释器和 bpy 版本，GLB 已生成时从浏览器网络记录核对 scene.json、模型路径和 Meshopt 解码。反馈具体命令、首个失败点和耗时。
