# 木铎防线 · 京师广场

在 `task/muduo-defense/jingshi` 或相应的项目分支上，从仓库根目录运行 `npm ci --ignore-scripts --no-audit --no-fund`，使用装有 PyYAML 的 Python 3.11 环境和 Node 24。运行 `bash tools/ship.sh --demo`，打开输出的本机网址。需要支持 WebGL 2 的浏览器。`node --test viewer/defense/battle.test.js` 可单独验证关卡规则。

## 玩法

四波共 37 只墨影从南侧向前主楼推进。点两路方形加号部署执盾，开始防守后用行动点在圆形位补飞弦或霜序。点守卫可检查射程、升级或撤回。开战前撤回全额退还，开战后返还总投入的 65% 向下取整。升级提升 80% 伤害，执盾额外增加一个阻挡名额。

东侧路障只改变还未通过路口的敌人路线。第 49 秒起让行 20 秒，之后可再次设障。击杀充能，满值点木铎共鸣或按 E 定身五秒。巨型墨影会缓慢推过执盾，若突破则直接失守。守住四波且耐久全满获得三星。空格暂停，数字 1–3 选角色。

## 场景和许可

取自 Xiang-Sanshan 的[《风过木铎》v2](https://github.com/Xiang-Sanshan/bnu-jingshi-blender)，沿用原作可授权范围的 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，详见[原作与第三方权利说明](../../campus/v2/README.md)。前主楼、广场和木铎使用仓库内 GLB，构建时剔除部分远景不可辨的木铎铭文和浮雕。固定相机渲染三维底景，战斗层使用相同相机投影。两侧建筑、植被、光照和两条战术路径为玩法适配，尺寸及路线不作实地导航依据。
