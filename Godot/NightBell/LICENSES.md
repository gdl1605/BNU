# 《第十三声》素材说明

本游戏为虚构的校园灵异调查故事。事件、封楼原因、房号分配与室内动线均为游戏设计。独立开发，未经校方背书。

## 校园模型

教二楼外楼和木铎来自 Xiang-Sanshan 的《风过木铎》与《木铎金声 · 京师广场》（A Lesson Remembered and Muduo · Jingshi Square），bnu-jingshi-blender v2.0.0。感谢原作者及 BNU 共建项目。原作者可授权的几何与布局部分及其本次改编按 CC BY 4.0 使用，相关标志、题字、建筑和雕塑权利范围以原作清单为准。

- 原作 <https://github.com/Xiang-Sanshan/bnu-jingshi-blender/releases/tag/v2.0.0>
- 原始许可 <https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/LICENSE.txt>
- 第三方权利说明 <https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/Credits.txt>
- CC BY 4.0 <https://creativecommons.org/licenses/by/4.0/>
- 本次取自仓库 campus/v2/district.glb 中教二楼的四组物体及 campus/v2/bell.glb。复用了教学楼外立面与双坡屋脊，木铎去除广场和台基、减面并缩放。两者均重新定位、烘焙为本地网格，另做夜景材质、道具、照明和气氛效果。
- 教室布置参考北京师范大学《招聘指南 2025》中的教二楼场地介绍，采用固定排椅、木质长桌和多媒体讲台。未将照片放入游戏。参考资料 <https://career.bnu.edu.cn/userfiles/22068bb8f191475587f05244bdb743fc/files/cms/article/attachment/2024/09/%E6%8B%9B%E8%81%98%E6%8C%87%E5%8D%972025.pdf#page=34> 。

室内场景、板书、印章与迹象由本项目程序生成。音效由 tests/sound_bake.gd 离线合成。标牌和手写资料为程序排版的图形。部分仪表的等宽拉丁数字优先使用本机字体，未附带系统字体文件。

## 中文字体

游戏用到的字形由 tests/subset_fonts.py 选取并重新命名。下列字库子集均按 SIL Open Font License 1.1 分发，原许可与版权声明随包提供。

- SchoolBrush 取自 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng)，Copyright 2018 The MaShanZheng Project Authors。许可见 OFL-MaShanZheng.txt。
- SchoolSong 取自 [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc)，(c) 2017–2024 Adobe，字重 580。许可见 OFL-NotoSerifSC.txt。
- SchoolSans 与 SchoolBold 取自 [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc)，(c) 2014–2021 Adobe，字重 440 和 650。许可见 OFL-NotoSansSC.txt。

## 引擎

使用 Godot Engine 4.5.1。Godot 引擎的 MIT 许可和第三方声明见随附的 Godot-Notices.txt，也可访问 <https://godotengine.org/license/> 和 <https://github.com/godotengine/godot/blob/4.5.1-stable/COPYRIGHT.txt>。上述许可适用于对应的引擎与第三方组件。

## 房间码联机

使用 [Godot WebRTC Native 1.2.2](https://github.com/godotengine/webrtc-native/releases/tag/1.2.2-stable) 的 Windows x64 发行库。原始库未修改，仅保留 Windows x64 导入配置。MIT 许可及随库第三方声明见安装目录 licenses。包含 [libdatachannel 0.24.6 源代码](https://github.com/paullouisageneau/libdatachannel/tree/v0.24.6)（MPL 2.0）及其依赖。
