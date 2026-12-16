---
name: bnu-release
description: 只读检查 BNU 的 项目 Actions 和腾讯云部署，核对线上版本、量化发布阻碍。生产接入、修补与回退仅适用于维护人 Gary 的明确委托。
---

# 上线与排障

成员使用只读查询。涉及部署凭据、配置、重发、回退或脚本修改时，按 [维护边界](../../../docs/维护边界.md) 交给 @gdl1605。维护人在自己的会话按 [上线手册](../../../docs/上线.md) 执行已委托的操作。

1. `bash tools/ship.sh --status 42` 查看合并提交与每个作业实际用时。`gh run list -w deploy.yml --commit SHA` 和 `gh run view RUN_ID --json status,conclusion,jobs` 补充排队与作业时间。
2. 构建问题指向具体模块或依赖。deploy 成功说明成品分支已提交。若线上仍在旧版本，核对 bnu-site 的 scene.json 和公开清单，由维护人查看 bnu-sync.timer 和 bnu-sync.service 日志。真实校园使用 BNU_SITE_URL，独立项目在其后追加 `p/<id>/`。按目标归属分支查 Actions 和成品分支，按项目网址核对场景清单。
3. `python tools/check_effect.py 站点地址 --commit 合并提交号` 读取正式入口。对照实际版本和模型响应，外观问题再核对对应机位。只返回脱敏后的耗时、阻碍与线上结果。
