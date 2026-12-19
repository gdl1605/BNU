# 模拟乌鸦 · BNU　校园资产与来源

V0.4.1 的投放主体、尾滴、两种落地痕迹和储备图标为本项目原创。模型在 Blender 4.5.9 LTS 中制作，黑白交界沿曲面切分。游戏、GLB 均使用同一组模型网格，没有新增第三方素材。

V0.4 合入本项目衣帽间分支的 6 套装扮、羽色、帽饰、眼镜和颈饰。装扮预览、缩略图和游戏头像均由同一只游戏乌鸦实时绘制，原角色与装扮代码来自本项目，未另行导入商业角色素材。校园网格及场景贴图沿用 V0.3.1。

## 校园底模和位置

本游戏沿用 Xiang-Sanshan 的 [《风过木铎》与《木铎金声 · 京师广场》v2.0.0](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/releases/tag/v2.0.0)（A Lesson Remembered and Muduo · Jingshi Square）。校园网格及地点表经本仓库的 campus/v2 和 reference/v2 导入。可授权的模型及派生布局沿用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。原作的标识、雕塑和其他素材各有其权利边界，请保留[原许可](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/LICENSE.txt)、[原作素材清单](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/Credits.txt)与[原作修改记录](https://github.com/Xiang-Sanshan/bnu-jingshi-blender/blob/v2.0.0/campus/Iterations.txt)。

本版对网格分区、三角形索引、材质、树干、叶簇、碰撞和栖点进行了改编。以京师广场地雕中心为原点，游戏 X 向东，Y 向上，Z 向南。原场景的草地、叶脉和旗帜分别转换为 grass、leaf 和 flag。草地源自上游随附的 Poly Haven CC0 贴图。旗帜和校名沿用校园场景语境，未将校徽或其他标识作为游戏授权背书。新增门窗、屋面、家具、花株、导视排版、手提纸袋和课堂笔记为本次制作，银杏扇叶按叶脉分叉另绘。公告栏是游戏内虚构信息。

## 新增扫描材质

新增照片级贴图来自 [Poly Haven 素材许可](https://polyhaven.com/license) 和 [ambientCG 素材许可](https://docs.ambientcg.com/license/)，采用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。表中链接指向资产本身。没有使用商业游戏中的模型、纹理、人物或音频。

| 使用处 | 来源 | 游戏内处理 |
| --- | --- | --- |
| 落叶乔木树皮 | [Poly Haven · Bark Brown 01](https://polyhaven.com/a/bark_brown_01) | 2K 漫反射、AO、法线和粗糙度，另有 1K 版 |
| 针叶树皮 | [Poly Haven · Pine Bark](https://polyhaven.com/a/pine_bark) | 1K 双轴投影 |
| 花岗岩、铺装、窗洞边缘 | [ambientCG · Granite001B](https://ambientcg.com/view?id=Granite001B) | 2K 和 1K 版 |
| 道路和地面 | [Poly Haven · Asphalt Floor](https://polyhaven.com/a/asphalt_floor) · [ambientCG · AsphaltDamageSet001](https://ambientcg.com/view?id=AsphaltDamageSet001) | 沥青图块与局部裂缝遮罩 |
| 砖墙、屋面、长椅 | [Brick Wall 02](https://polyhaven.com/a/brick_wall_02) · [Concrete Floor 01](https://polyhaven.com/a/concrete_floor_01) · [Oak Wood Planks](https://polyhaven.com/a/oak_wood_planks) | 与沥青共用 2K 图集，每格有效宽 992 像素，低档图集为 1K |
| 阔叶和针叶 | [LeafSet005](https://ambientcg.com/view?id=LeafSet005) · [LeafSet010](https://ambientcg.com/view?id=LeafSet010) · [LeafSet019](https://ambientcg.com/view?id=LeafSet019) | 从 2K 扫描提取叶片、透明度与微表面信息，重排成 1K 枝簇。形态相近的叶片用于模拟树种 |
| 落叶与草叶 | [LeafSet030](https://ambientcg.com/view?id=LeafSet030) · [Foliage008](https://ambientcg.com/view?id=Foliage008) | 扫描落叶图集、弯曲草叶条带和短草簇 |
| 天光和玻璃反射 | [Poly Haven · Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | 2K 浮点 HDR，搭配游戏内静态六面环境采样。天空为通用天气资源 |
| 分区反射 | 由上述 CC BY 4.0 校园改编场景和 CC0 天空生成 | 12 个室外采集点，每面 256 至 512 像素。无行人或玩家。按区切换并渐变，缓存最多三组 |
| 校园人物与门窗配件 | 本次在 Blender 中制作的关节分件、背包、眼镜、外机护网和窗框剖面 | 保留原游戏的动作、物品和竞技判定。校园门窗的位置取自原作窗面，未使用其他游戏资产 |

漫反射用 WebP，压缩包中的法线图用 JPEG 4:4:4，RG 储存法线的两个分量，B 储存粗糙度。前主楼的 2048 × 2048 遮蔽图由 Blender 对模型投射半球和太阳方向的射线烘焙得到，RGB 分别是局部环境遮蔽、日光能见度和天空开敞度。图集分辨率与单个图块的实际分辨率分别列出。

配套的 Jingshi-Landscape.blend 从同一游戏缓存读回 16 种树形、枝叶和位置。以关联数据布置广场周边的 59 棵树，保留额外的隐藏树形和候选栖点集合。编辑工程中校园改编部分沿用上列 CC BY 4.0 署名。角色分件与广场设施可独立编辑。Blender 中只有选取的周边场景和预览材质。

## 只用于核对外观的资料

- [北师大校园基础地理信息图件下载站](https://www.bnu.edu.cn/map/)及[学校迎新报道](https://news.bnu.edu.cn/zx/ttgz/129280.htm)用于对照道路、前后主楼和广场轴线。
- [北师大京师广场活动照片](https://news.bnu.edu.cn/zx/zhxw/2e87275f8c394bce9ee6fdcece264fca.htm)与 [N509FZ 的主楼照片](https://commons.wikimedia.org/wiki/File:Main_building_of_Beijing_Normal_University_(20200921154115).jpg)用于核对悬挑、开窗、立面和楼前空间。
- [海淀区绿化资料](https://hdrd.bjhd.gov.cn/zyfb/gzbg/202309/P020230919370865006646.pdf#page=12)提供适用乔木种类。游戏保留原场景树位，按组模拟国槐、悬铃木、银杏与松柏类。物种分配、设施位置、分缝和设备尺寸为视觉估计，未进行逐棵树调查或工程测绘。

## 运行库与制作工具

游戏在项目原有的 Three.js 与 three-mesh-bvh 上运行，许可正文见 [NOTICES.md](NOTICES.md)。以 Blender 4.5.9 LTS 制作新增网格。离线处理用 glTF Transform、meshoptimizer、sharp 与 @napi-rs/canvas，构建用 esbuild。独立试玩版无需安装这些制作工具。
