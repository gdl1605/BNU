# 海淀校园 v2 认领底图

《风过木铎》与《木铎金声 · 京师广场》项目
A Lesson Remembered and Muduo · Jingshi Square projects
https://github.com/Xiang-Sanshan/bnu-jingshi-blender
v2.0.0 · https://github.com/Xiang-Sanshan/bnu-jingshi-blender/releases/tag/v2.0.0
CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/

原作者 Xiang-Sanshan。范围见 [原始许可](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/LICENSE.txt)。本项目从 [v2.0.0 的布局表](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/review/districts.json) 提取名称、中心与矩形尺寸，保留每类原始排列并添加固定编号，供私有协作看板检索和认领。该派生布局数据沿用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。原作的代码、音频、影片各有许可范围，此处只引用布局。

[places.json](places.json) 每行依次为编号、名称、中心 X、中心 Y、宽、深。单位米，X 东 Y 北，原点为京师广场铺装中心。wing、landmark、road 分别表示楼翼、地标预留区、道路。编号对应原表同类从 1 开始的行号。同名楼翼靠编号区分。图上几何仅表示上游布局范围，实测资料放在相应认领任务里。

本轮接入到认领层。校园 v2 与现有虚构样区的原点各自独立。后续导入可从京师学堂或一栋楼翼开始，先对照锚点和实体照片，再逐栋移交。保留原几何精度，按地块和视野分批加载，共用树种按原型和实例变换处理。
