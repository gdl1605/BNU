// An alternate, fictional school history. Money is measured in 万 at constant game prices.
export const eras=[
 [1902,'木铎初鸣','从第一间学舍和第一堂师范课开始。',1],
 [1915,'格物求知','配备实验仪器，让课堂走进自然。',2],
 [1930,'声影入校','用广播、唱片和电影扩展教学空间。',3],
 [1955,'学科并进','在专业实验室与实践基地培养教师。',5],
 [1980,'计算启蒙','把个人计算机带进海淀校园。',9],
 [2000,'网络互联','让跨校协作和资源共享成为日常。',16],
 [2020,'智慧校园','面对未来，探索智能教学和开放研究。',26]
].map(([year,name,desc,scale],id)=>({id,year,name,desc,scale}))
export const eraFor=year=>eras.findLast(e=>e.year<=year)||eras[0]
export const buildings=[
 ['学舍',520,1902,3,90,4,12,'首栋必建。提供 90 个学位与 4 个教职岗位。'],
 ['师范讲堂',570,1902,2,50,7,15,'增设师范课堂和教职岗位，支持数学教育。'],
 ['藏书楼',640,1905,2,0,2,16,'提高年度学誉，支持语言文学与馆藏研究。'],
 ['宿舍',620,1908,2,130,0,12,'扩大住宿规模，增加 130 个学位。'],
 ['实验楼',870,1915,2,20,5,25,'增设实验课，解锁自然科学与仪器。'],
 ['运动场',690,1920,2,40,2,12,'扩大活动空间，支持体育教育。'],
 ['综合礼堂',980,1930,1,80,4,20,'承办公开讲座和视听教育。'],
 ['信息中心',1350,1980,1,90,7,28,'开放计算机课程与数字资源建设。'],
 ['创新工坊',1780,2000,1,80,9,30,'支持跨学科研发、智能技术与原型设计。']
].map(([name,cost,year,limit,seats,jobs,upkeep,desc],id)=>({id,name,cost,year,limit,seats,jobs,upkeep,desc}))
export const disciplines=[
 ['教育学',180,1902,0,2,'从备课、听课到独立试讲。'],
 ['中国语言文学',255,1905,2,3,'校勘古籍，培养语文教师。'],
 ['数学',315,1907,1,4,'开设算术、几何和数学教法。'],
 ['地理科学',390,1915,4,6,'把实地测绘和地形分析带进课堂。'],
 ['体育教育',410,1920,5,8,'培养学校体育指导教师。'],
 ['心理学',480,1925,4,10,'研究记忆、注意与学习。'],
 ['艺术教育',550,1930,6,13,'开展音乐、美术和舞台实践。'],
 ['物理学',630,1940,4,16,'从光学实验到仪器设计。'],
 ['生物科学',710,1955,4,20,'建立校园生态和标本研究课程。'],
 ['外国语言文学',750,1960,2,28,'通过原声阅读促进跨文化学习。'],
 ['计算机科学',880,1980,7,40,'研究程序设计与计算思维。'],
 ['环境科学',960,1990,4,56,'用长期监测理解城市环境。'],
 ['数字媒体',1150,2000,8,85,'把互动设计融入数字教材。'],
 ['人工智能',1400,2020,8,120,'面向教学场景培养算法研究人才。']
].map(([name,cost,year,site,teachers,desc],id)=>({id,name,cost,year,site,teachers,desc:desc+' 每年增加 4 点声望。'}))
export const technologies=[
 ['石印讲义',170,1902,0,1,'批量印刷课堂笔记。','teach'],
 ['幻灯示教',260,1909,2,1,'用图像演示抽象概念。','learn'],
 ['光学显微镜',365,1915,4,1,'开展微观观察。','study'],
 ['田野测绘',420,1922,4,1,'规范实地测量与记录。','study'],
 ['校园广播',540,1930,6,1,'开设远程公开课。','reach'],
 ['教学电影',630,1948,6,1,'组织巡回课堂放映。','learn'],
 ['语音实验室',720,1955,2,2,'提供录音跟读与回放。','teach'],
 ['自动化观测',830,1970,4,2,'全天候积累研究数据。','study'],
 ['计算机辅助教学',980,1980,7,1,'开设机房练习课。','teach'],
 ['校园网络',1160,1995,7,2,'接通教学楼和宿舍。','reach'],
 ['数字图书馆',1300,2000,2,3,'共享校内外数字馆藏。','learn'],
 ['开放网络课程',1430,2012,7,3,'让更多人旁听名师课程。','reach'],
 ['智能学习助手',1600,2023,8,2,'提供个性化练习建议。','teach'],
 ['虚拟实训空间',1820,2030,8,3,'在模拟环境里反复演练。','study']
].map(([name,cost,year,site,level,desc,kind],id)=>({id,name,cost,year,site,level,kind,
 desc:desc+({teach:'每名教师可多带 5 人。',learn:'校舍学位增加 10%。',study:'每年科研收入增加 42 万。',reach:'每年额外增加 3 点声望。'})[kind]+' 每年增加 3 点基础声望。'}))
export const goals=[
 [60,'初立学堂','让第一批学生顺利入学。'],
 [300,'桃李成行','扩大教学规模，开设更多学科。'],
 [900,'书声远闻','让教学成果走出校门。'],
 [2100,'学科荟萃','为科研与人文教育奠定基础。'],
 [4200,'名师云集','沿着时代脉络建设现代大学。'],
 [6900,'誉满学林','让特色学科和研究成果相互促进。'],
 [10000,'百年名校','声望达到一万，仍可继续自由办学。']
].map(([target,name,desc],id)=>({id,target,name,desc}))
export const goalFor=s=>goals.find(g=>g.target>s.reputation)||goals.at(-1)
// Each line is an original episode in the fictional chronology, in calendar order.
// 学 教育 / 活 生活 / 科 科学. The titles and settings are intentionally not historical claims.
const letters=`
学第一块黑板|木匠带来一块试做的黑板，先生们想开一堂公开示范课。
活一盏夜读灯|晚课后仍有学生借着门房的灯誊写笔记。
学手抄教案|一叠传阅多次的教案已经卷边，校外学堂也来借阅。
学第一箱旧书|书铺愿把一批蒙学读本送到校园，条件是列出完整目录。
科院里的雨量筒|一场雨后，学生想知道院子里究竟接住了多少水。
学算筹与几何|算学课上，同一道题有人用算筹，有人用图形作答。
活远道求学|几位住在城外的学生每天清早携带干粮出门。
科白墙上的山河|一位教员带着幻灯片来校，想借一面白墙演示山川地貌。
学第一本校刊|师范生想把第一次试讲的经验汇成一本小册子。
活操场的长绳|一根长绳引来三班同学，大家希望课间也有固定游戏。
科围墙外的树叶|几片形状相近的落叶，让学生有了制作本地植物图谱的念头。
学一封问字信|邻近小学寄来孩子们常写错的字，希望师范生帮忙整理。
活宿舍的热水壶|入冬后取水要排长队，学生推选代表来商议值日安排。
科镜片下的一滴水|自然课第一次观察池水，同学们画出了不同的微小生物。
学让孩子自己提问|实习教员记下整堂课，发现留给儿童发问的时间很短。
科经纬仪的借条|测绘班借到一台仪器，想在归还前测出校园平面图。
活合唱队的音叉|校园合唱队正在排练，却缺少统一音高的小工具。
学儿童读物展|实习小学送来一箱学生自编的图画故事。
科会走动的影子|地理班连续七天在院子里标记正午的日影。
活接力的最后一棒|第一场院际接力赛结束，落后的队伍仍想继续训练。
学方言里的课堂|来自各地的师范生把同一首童谣唱出了不同韵味。
科山路的第一张图|学生交回三份比例不同的实测地图，希望合成一张。
活食堂的长桌|外地同学尝不到家乡菜，提议每月办一次风味午餐。
学讲台旁的空椅子|负责观课的教师想让家长也看看孩子如何学习。
科记忆与间隔|两班学生采用不同复习方法，教师想比较一个月后的效果。
活树荫下的读书会|午后树下常坐满读者，大家想办一场露天朗读。
学实习生的粉笔盒|几支彩色粉笔让课堂板书变得清楚，同学想分享画法。
科玻璃片上的花粉|生物课留下许多切片，老师需要一套耐久的标记办法。
学听得见的课表|广播设备试音成功，最先播送什么课成了全校的话题。
活礼堂的第一排|新学期演出开始前，学生想给勤杂员工留出最好的座位。
科一根发声的弦|物理课借来不同长度的琴弦，想用声音演示振动。
学同一首诗的三种读法|三位教师各自录下了朗诵，学生希望比较它们的节奏。
活戏剧社的幕布|戏剧社把旧幕布画成了一间教室，想请街坊来观看。
科晴天与云图|观测小组积累了一整年的素描云图，等待分类。
学教室里的小剧场|师范生用角色扮演教授生词，附近学校请求旁听。
活窗边的小花圃|学生用瓦盆种出一排小花，想在宿舍窗前继续养护。
科校园里的声音地图|同学用不同颜色标出晨读声、琴声和脚步声。
学教具箱的远行|几所学校希望轮流借用一箱自制立体几何模型。
科光穿过棱镜|实验课投出了清晰光谱，学生想把观察过程画成挂图。
活手风琴与晨操|体育教师试着用手风琴伴奏，让晨操更有节奏。
学课堂里的十分钟|教师试着把讲解分成短段，课间穿插练习。
科墨水的颜色|纸条吸上墨水后出现几种颜色，自然课多了一项新实验。
活旧衣换针线|学生会把旧布料做成布袋，想开一间缝补小屋。
学孩子们的天气日记|实习生收到一本跨越四季的观察日记。
科木桥的承重试验|学生用相同木条搭出不同结构的小桥，准备比较承重。
活校友寄来的唱片|远方来信附着几张唱片，大家想组织午间欣赏会。
学银幕里的课堂|一部教学短片展示了真实课堂，师范生希望逐段讨论。
科土壤的颜色卡|地理小组想把实习点的土样排成一张颜色表。
学教师手册的空白页|培训班建议给每章留出记录课堂变化的空间。
活球桌旁的预约本|乒乓球桌前排起队，学生提出按练习目标分组。
科标本柜的编号|新采集的标本数量翻倍，原有卡片已经难以检索。
学朗读的两面|同学把同一篇课文分别读给低年级和高年级听。
活小院里的交响乐|几个器乐兴趣组准备联合举办一次傍晚音乐会。
科磁带的回声|语音教师第一次让学生回听自己的发音。
学彩色粉笔的分寸|师范生想知道颜色变化能否帮助理解复杂板书。
活三楼的书报角|几份报刊轮流经过宿舍，常在途中忘记归还。
科河岸上的测量桩|野外实践课在河岸留下定点测量的第一组记录。
学给儿童写评语|见习生准备试用描述性评语，代替简单的等级。
学双语朗读会|外语班想让一篇故事在两种语言之间交替讲述。
科一张校园等高线图|学生测出校内地势的微小起伏，尝试绘制排水模型。
活整齐的自行车铃|骑车上课的人多了，宿舍门口需要新停车线。
学再上一遍的课|青年教师准备对同一节课做第二次教学设计。
科一瓶水里的泥沙|学生带回不同河段的水样，想观察沉降速度。
活借来的羽毛球网|一块闲置空地吸引球友，大家希望定期组织混合双打。
学实习课堂录音|教师准备将课堂录音剪成一组答疑片段。
科向日葵的方向|植物小组逐小时记录叶片朝向，想做一本翻页图册。
活校园里的修车摊|同学带着扳手为室友修车，逐渐排起了队。
学新生的第一份教案|新生希望把入学第一份教案保留到毕业时再读。
科整夜观测的气温计|自动记录仪第一次画出了夜间气温的完整曲线。
活运动会的手写名次|终点记录员提议让更多低年级同学学习计时。
学把教室搬到树下|一节户外作文课让学生第一次认真描述校园气味。
科镜头里的慢动作|体育教师希望分解起跳动作，找出练习中的难点。
活广播站的点歌单|校园广播试播音乐节目，收到一叠手绘点歌卡。
学一本书的旅行路线|图书馆借阅卡显示一本教材先后走过九个班级。
科一公里的步数|不同身高的学生走完同一段路，留下四十份步数记录。
活球衣上的号码|几支球队的球衣颜色相近，社团想统一号码规则。
学同桌互评的作业|师范生尝试让学生先评价同伴的解题过程。
科从拨盘到按键|一批电子计算器送到数理教研室，教师准备设计练习。
科第一行程序|机房屏幕上出现了学生亲手输入的一行问候。
活打印机前的队伍|期末作业开始使用打印稿，值班同学需要新的预约办法。
学会变换的函数图|教师用屏幕展示曲线变化，想编一份课堂操作指南。
科软盘里的气象站|多年气象数据开始转录，学生发现几种不同的记录格式。
活社团海报的铅字|学生会准备把手绘海报和印刷字体放到同一张版面上。
学听课后的十个问题|开放课堂收到大量匿名提问，教研组想编成实习练习。
科电子表格与问卷|统计课尝试让学生从问卷原件一直做到图表。
活一张校园导游图|新生找不到分散的选修教室，地图社提出画一张导览。
学录像带里的板书|教师回看试讲录像，发现自己总挡住黑板右下角。
科操场上的传感器|实验室把计时传感器借给短跑队一个下午。
学从字典到语料库|中文系把阅读笔记中的例句录入计算机。
活电话亭的晚高峰|每到周日晚，宿舍区的公用电话就要排队。
科校园河流的模型|水文课把纸质等高线图转换成可以修改的模型。
学投影仪的第一次备课|教师带来的幻灯片太多，学生希望保留提问时间。
活二手教材的索引卡|毕业生用纸卡列出了旧教材的版本和取书地点。
科第一封校园邮件|机房与图书馆成功互发了一封电子邮件。
学课堂资料上网|一门选修课准备在网页上发布预习材料。
活宿舍网线的最后十米|楼内布线快完成了，学生开始讨论公共机房开放时长。
科遥感图里的城市|地理课第一次把两期城市影像叠在同一块屏幕上。
学给未来教师的光盘|师范生整理出一批带解说的课堂录像。
科古籍扫描的第一页|图书馆扫描仪开始工作，纸张弯曲让书脊旁的文字变形。
活电脑桌与书桌|宿舍里的显示器占了大半张桌子，学生想重排家具。
学百年教案回顾展|展柜里摆着跨越多代课堂的教案，学生想为它们配上声音。
科校园无线信号图|网络社绘制出几处连不上网的自习角落。
活食堂的第一块电子屏|后勤处希望在取餐前告诉学生当天有何菜品。
学实习博客|带队教师试着每天写一篇带有课堂反思的短文。
科模糊照片变清晰|图像实验课尝试恢复一张褪色的集体照。
活旧手机回收箱|环保社收到一箱闲置电子设备，想安排长期回收。
学给毕业班的播客|校友愿意把求职经历录成十分钟一集的节目。
科教室的空气曲线|学生用新传感器观察开窗前后的空气变化。
活校园卡的余额提醒|同学建议为低余额校园卡增加自愿提醒。
学手写笔的颜色|平板电脑进入小班课，教师希望保留自由批注。
学第一批公开课字幕|网络课程收到外校听众来信，询问能否提供同步字幕。
科会辨认树种的相机|学生打算用校园植物照片训练分类程序。
活一场无纸迎新|志愿者把纸质报到表换成了手机指南。
学翻转课堂的一周|学生先看短片再来教室讨论，教师想比较两种课表。
科研习室里的小机器人|机器人在走廊完成了第一次自主送书。
活社团活动的直播间|校外实习的同学也想观看社团演出。
学数字板书的保存键|一键保存整节课的板书后，学生希望按知识点检索。
科人工智能与作文课|研究团队想比较人工批注与机器提示的差异。
学远程合班的第一课|两地师范生隔着屏幕共同备课，导师提出轮流执教。
活操场上的智能手环|跑团希望让学生自主决定是否记录训练数据。
科数字孪生校园|研究生把前主楼做成了可以漫游的三维模型。
学会提问的学习助手|教师希望智能工具先引导思考，再给出答案。
活毕业照的无障碍版本|影像社想用口述和触觉图让更多同学分享毕业记忆。
科实验台上的虚拟标本|学生可以在模拟空间里反复观察同一片叶子。
学跨语种课堂|实时翻译让不同语言的师范生尝试共同完成一堂课。
活宿舍楼的能源看板|学生可以看到每层楼的节能成果。
科会自己校准的仪器|实验室准备给仪器增添自动校准提示。
学教师的虚拟演练场|师范生想在模拟课堂排练一场完整的家长会。
科沉浸式野外站|新实训空间要复现山谷从清晨到日落的变化。`.trim().split('\n')
const options={
 学:['教育','开设示范课','安排教员整理教案，邀请同学观课。','小班试讲','借用一节研讨课，听取第一批反馈。','保存教案'],
 活:['生活','设立活动基金','补齐物资，让更多同学参加。','组织志愿队','由学生领队，先从一个班开始。','交班级讨论'],
 科:['科学','资助专项研究','添置必要器材，公开观察结果。','先行试验','使用现有设备完成一次验证。','列入研究备忘']
}
const future=[
 ['学','师范生课堂创新','学生设计跨地区合作教案，希望试用新的授课方式。'],
 ['活','校园记忆周','社团采访毕业生，收集新一届校园生活的片段。'],
 ['科','开放实验日','研究团队选出本年度最受欢迎的成果，邀请师生验证。'],
 ['学','学习材料共创','教师邀请不同专业学生共同编写新教材。'],
 ['活','全校创意节','学生希望把一学年的社团作品带到操场。'],
 ['科','自然观察年报','科研团队汇集一整年的环境变化记录。']
]
export function eventFor(s){
 const i=s.year-1902
 let key,title,story
 if(letters[i]){
   const [text,description]=letters[i].split('|')
   key=text[0];title=text.slice(1);story=description
 }else{
   ;[key,title,story]=future[(i-letters.length)%future.length]
   title=s.year+' · '+title
 }
 const [category,large,desc,small,brief,standard]=options[key]
 const rate=eraFor(s.year).id
 const choices=[
   {name:large,desc,money:-(75+rate*36+i%5*10),reputation:9+rate*2+i%3},
   {name:small,desc:brief,money:-(18+rate*8),reputation:3+rate},
   {name:standard,desc:'按原有条件处理，保留经费。',money:0,reputation:0}
 ]
 return {title,story,category,choices}
}
export const start=()=>({v:1,year:1902,cash:1200,students:0,teachers:0,reputation:0,land:Array(16).fill(null),
 majors:[],tech:[],decision:0,history:[],actions:[],classes:[0,0,0,0],graduates:0})
const count=(s,type)=>s.land.filter(b=>b?.type===type).length
const level=(s,type)=>s.land.reduce((max,b)=>b?.type===type?Math.max(max,b.level):max,0)
const cell=i=>Number.isInteger(i)&&i>=0&&i<16
const sum=obj=>Object.values(obj).reduce((n,x)=>n+x,0)
const rates=[1,1.6,2.4]
function resources(s){
 const era=eraFor(s.year),category=k=>s.tech.filter(i=>technologies[i].kind===k).length
 let seat=0,work=0,upkeep=0,quality=0
 for(const lot of s.land){
   if(!lot)continue
   const b=buildings[lot.type],rate=rates[lot.level-1]
   seat+=b.seats*rate;work+=b.jobs*rate;upkeep+=b.upkeep*(1+(lot.level-1)*.42)
   quality+=lot.level
 }
 const seats=Math.floor(seat*era.scale*(1+category('learn')*.1)),jobs=Math.floor(work*era.scale)
 const capacity=Math.min(seats,s.teachers*(25+category('teach')*5))
 const hire=Math.min(Math.max(0,jobs-s.teachers),Math.max(2,Math.ceil(jobs/7)))
 const admit=Math.min(Math.max(0,capacity-s.students),Math.max(40,Math.ceil(capacity/3)))
 return {era,seats,capacity,jobs,hire,admit,quality,upkeep:Math.round(upkeep),research:category('study'),reach:category('reach')}
}
export function cost(s,action,id=0){
 if(action==='build')return buildings[id%10]?.cost||0
 if(action==='upgrade'){
   const b=s.land[id]
   return b&&b.level<3?Math.round(buildings[b.type].cost*(b.level===1?.72:1.08)):0
 }
 if(action==='hire')return resources(s).hire?60+Math.ceil(28*Math.sqrt(resources(s).hire)):0
 if(action==='admit')return resources(s).admit?22+Math.ceil(5*Math.sqrt(resources(s).admit)):0
 if(action==='major')return disciplines[id]?.cost||0
 if(action==='research')return technologies[id]?.cost||0
 if(action==='decision')return -(eventFor(s).choices[id-1]?.money||0)
 return 0
}
export function forecast(s){
 const r=resources(s),event=eventFor(s),eventChoice=event.choices[(s.decision||3)-1]
 const incomeItems={'办学拨款':225+Math.floor(s.reputation/25),'学费收入':Math.floor(560*s.students/(s.students+680)),
   '学科合作':s.majors.length*32,'科研转化':r.research*42}
 const expenseItems={'教职薪酬':Math.floor(290*s.teachers/(s.teachers+55)),'校舍运维':r.upkeep}
 const gap=85+sum(expenseItems)-sum(incomeItems)
 if(gap>0)incomeItems['基础保障']=gap
 if(eventChoice.money)expenseItems['年度事务']=-eventChoice.money
 const income=sum(incomeItems),expense=sum(expenseItems),change=income-expense
 const reputationLimit=s.students?Math.min(10000,220+s.majors.length*460+s.tech.length*340+Math.min(1700,Math.floor(s.students*.33))):0
 const raw=s.students?3+Math.floor(r.quality*.75)+s.majors.length*4+s.tech.length*3+r.reach*3+
   Math.floor(28*s.students/(s.students+2200))+eventChoice.reputation:0
 const reputation=Math.min(reputationLimit,s.reputation+raw)
 const graduates=s.classes[(s.year-1902+1)%4]
 const notes=[]
 if(!s.students)notes.push(!s.land.some(Boolean)?'先在空地上建一间学舍。':!s.teachers?'聘任教师后才能招生。':'招收首批学生后开始积累声望。')
 if(graduates)notes.push(graduatesText(graduates))
 if(raw>reputation-s.reputation&&reputation<10000)notes.push('已达发展上限，开设学科、研究技术或扩大招生可提高上限。')
 if(s.reputation<goalFor(s).target&&reputation>=goalFor(s).target)notes.push('达成目标「'+goalFor(s).name+'」')
 const next=eraFor(s.year+1)
 if(r.era.id!==next.id)notes.push('次年进入「'+next.name+'」，校舍与岗位容量扩展。')
 const unlocked=[...buildings,...disciplines,...technologies].filter(b=>b.year===s.year+1)
 if(unlocked.length)notes.push('明年解锁 '+unlocked.map(x=>x.name).join('、'))
 return {...r,event,eventChoice,incomeItems,expenseItems,income,expense,change,cash:s.cash+change,
  students:s.students,teachers:s.teachers,reputation,reputationGain:reputation-s.reputation,reputationLimit,
  graduates,notes}
}
function graduatesText(n){return n.toLocaleString('zh-CN')+' 人毕业，按原额自动补录。'}
function apply(s,action,id){
 const next={...s}
 if(action==='decision'){
   next.decision=id
   next.actions=s.actions.filter(a=>a.action!=='decision')
   if(id)next.actions.push({action,id})
   return next
 }
 next.cash-=cost(s,action,id)
 next.actions=[...s.actions,{action,id}]
 if(action==='build'||action==='upgrade'){
   next.land=s.land.slice()
   if(action==='build')next.land[Math.floor(id/10)]={type:id%10,level:1}
   else next.land[id]={...s.land[id],level:s.land[id].level+1}
 }else if(action==='hire')next.teachers+=resources(s).hire
 else if(action==='admit'){
   const n=resources(s).admit
   next.classes=s.classes.slice()
   next.classes[(s.year-1902)%4]+=n
   next.students+=n
 }else if(action==='major')next.majors=[...s.majors,id]
 else if(action==='research')next.tech=[...s.tech,id]
 return next
}
export function reason(s,action,id=0){
 if(action==='undo')return s.actions.length?'':'本年尚未安排'
 if(!Number.isSafeInteger(id)||id<0)return '选择无效'
 if(action==='decision'){
   if(id>3)return '选择无效'
   if((id===1||id===2)&&!s.students)return '需先招收学生'
 }else{
   if(s.actions.filter(a=>a.action!=='decision').length>=6)return '本年已安排 6 项'
   if(action==='build'){
     const at=Math.floor(id/10),b=buildings[id%10]
     if(!b||!cell(at))return '地块或建筑无效'
     if(s.land[at])return '地块已使用'
     if(b.id&&!count(s,0))return '先建一座学舍'
     if(s.year<b.year)return b.year+' 年开放'
     if(count(s,b.id)>=b.limit)return '已达同类上限'
   }else if(action==='upgrade'){
     if(!cell(id)||!s.land[id])return '此处没有建筑'
     if(s.land[id].level>=3)return '已达最高等级'
   }else if(action==='hire'||action==='admit'){
     if(id!==0)return '选择无效'
     if(s.actions.some(a=>a.action===action))return action==='hire'?'本年已招聘':'本年已招生'
     const r=resources(s)
     if(!count(s,0))return '需先建学舍'
     if(action==='hire'&&!r.hire)return '需增加教职岗位'
     if(action==='admit'&&!r.admit)return s.students>=r.seats?'需扩大学位容量':'需先招聘教师'
   }else if(action==='major'||action==='research'){
     const major=action==='major',item=(major?disciplines:technologies)[id]
     if(!item)return '选择无效'
     if((major?s.majors:s.tech).includes(id))return major?'已开设':'已掌握'
     if(item.year>s.year)return item.year+' 年开放'
     if(level(s,item.site)<(item.level||1))return '需'+(item.level>1?item.level+' 级':'')+buildings[item.site].name
     if(!s.students)return '需先招收学生'
     if(major&&s.teachers<item.teachers)return '需 '+item.teachers+' 名教师'
   }else return '没有此项安排'
   if(s.cash<cost(s,action,id))return '可用经费不足'
 }
 if(forecast(apply(s,action,id)).cash<0)return '请预留年度事务支出'
 return ''
}
export function act(s,action,id=0){
 if(reason(s,action,id))return s
 if(action==='undo')return restore({...s,actions:s.actions.slice(0,-1)})
 if(action==='decision'&&s.decision===id)return s
 return apply(s,action,id)
}
export function advance(s){
 const f=forecast(s)
 if(f.cash<0)throw Error('请先调整年度支出')
 const entry={year:s.year,actions:s.actions,decision:s.decision,income:f.income,expense:f.expense,change:f.change,
  students:s.students,teachers:s.teachers,cash:f.cash,reputation:f.reputation,reputationGain:f.reputationGain,
  graduates:f.graduates,event:f.event.title,choice:f.eventChoice.name,notes:f.notes}
 return {...s,year:s.year+1,cash:f.cash,reputation:f.reputation,graduates:s.graduates+f.graduates,
  decision:0,actions:[],history:[...s.history,entry]}
}
// Replay the validated instructions, ignoring cached balances, building data and event text.
export function restore(data){
 if(data?.v!==1||!Array.isArray(data.history)||data.history.length+1902!==data.year)throw Error('回溯存档格式不正确')
 function replay(s,steps){
   if(!Array.isArray(steps)||steps.length>7)throw Error('年度安排超出范围')
   for(const a of steps){
     if(!a||!Number.isInteger(a.id)||a.action==='undo'||reason(s,a.action,a.id))throw Error('回溯存档含无效操作')
     if(a.action==='decision'&&(!a.id||s.decision))throw Error('年度决策重复')
     s=apply(s,a.action,a.id)
   }
   return s
 }
 let state=start()
 for(const row of data.history){
   if(row?.year!==state.year)throw Error('回溯学年顺序无效')
   state=advance(replay(state,row.actions))
 }
 return replay(state,data.actions)
}
