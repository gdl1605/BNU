// 课程和事件均为游戏设定。时间在行走和做选择时推进。
export const majors=[
 ['经济与工商管理学院','经管',[
 ['微观经济学','t9',480,126,'食堂只剩十分钟打烊。去打饭，放弃的最佳选择值叫什么？','机会成本','沉没成本'],
 ['管理学','t8',840,56,'小组把海报、问卷和访谈分给三个人，体现了什么？','分工','折旧'],
 ['统计学','t9',480,97,'一组饭价里有一份 99 元的套餐。哪一项更能抵抗极端值？','中位数','平均值'],
 ['会计学','main',810,40,'应付给文印店的印刷款，记在哪一类？','负债','资产']]],
 ['物理学系','物理',[
 ['力学','t7',480,66,'两辆小车发生弹性碰撞，系统的哪一项守恒？','总动能','各车的速率'],
 ['光学实验','science',810,18,'单摆振幅很小时，摆长变为四倍，周期变成几倍？','两倍','四倍'],
 ['电磁学','t9',570,92,'电子沿电场方向运动，电场力对它做什么功？','负功','正功'],
 ['计算物理','journal',870,34,'数值求导时，步长过小更容易放大哪类误差？','舍入误差','测量时间']]],
 ['文学院','中文',[
 ['现代文学','t8',570,80,'《朝花夕拾》的作者是谁？','鲁迅','老舍'],
 ['古代汉语','lib',840,38,'“学而时习之”出自哪里？','《论语》','《孟子》'],
 ['文学概论','t9',480,114,'“银杏把秋天写成了一封信”主要用了什么手法？','拟人','反问'],
 ['写作课','court',900,22,'人物只听见门外脚步声，叙述只跟着她的所见所闻。这是？','限知视角','全知视角']]],
 ['教育学部','教育',[
 ['教育心理学','ying',480,110,'学生做对题后得到一枚银杏章，之后更愿意练习。这是？','正强化','消退'],
 ['课程设计','t9',840,96,'随堂测验用来调整下一节课的教学，属于什么？','形成性评价','终结性评价'],
 ['教育史','main',570,40,'“有教无类”通常归于谁？','孔子','韩愈'],
 ['教学见习','school',810,16,'记录一节课里学生举手次数，得到的是？','计数资料','访谈文本']]],
 ['地理科学学部','地理',[
 ['自然地理','geo',480,53,'站在图书馆面向正北，双操场大致在哪边？','左边','右边'],
 ['制图实习','science',840,28,'比例尺 1∶1000 的图上 1 厘米等于实地多长？','10 米','100 米'],
 ['城市地理','t9',570,100,'卫星影像最直接记录的是什么？','地表辐射信息','居民职业'],
 ['生物地理','bio',810,20,'银杏属于哪类植物？','裸子植物','被子植物']]],
 ['艺术与传媒学院','艺术',[
 ['色彩基础','music',570,28,'颜料配色时，黄色的传统互补色是什么？','紫色','橙色'],
 ['视听语言','t9',840,107,'角色站在原地，镜头从远处逐渐靠近。这是？','推镜头','摇镜头'],
 ['摄影','plaza',480,20,'快门时间更短，更容易拍出哪种落叶？','凝固的落叶','长长的拖影'],
 ['戏剧鉴赏','club',900,66,'舞台上演员独自说出内心想法，常称为？','独白','对白']]]
]
export const fmt=t=>[Math.floor(t/60)%24,Math.floor(t%60)].map(v=>('0'+v).slice(-2)).join(':')
export const weekday=d=>'一二三四五六日'[(d-1)%7]
export const weekend=d=>(d-1)%7>4
export function courseList(s){
 if(weekend(s.day))return []
 const base=majors[s.major][2],m=(s.day-1)%2*2
 return [0,1].map(i=>{let [name,id,start,n,q,right,wrong]=base[m+i];return {name,id,start,n,q,right,wrong,end:start+90,i,status:s.signed[i]}})
}
export const lesson=s=>courseList(s).find(v=>!v.status&&s.time<v.end)
export function liftQueue(s,l){let d=l.start-s.time;return d>18||d<-12||l.n<55?0:Math.max(0,Math.round((l.n-42)*(.24-Math.abs(d-2)*.011)))}
export const lunchRush=s=>!weekend(s.day)&&s.time>=690&&s.time<780
export const bathWait=s=>s.time<900?null:s.time<1320?3:22+s.day%4*4
export const rate={walk:32,run:55,bike:108}
export const rides=['walk','run','bike'],rideName={walk:'步行',run:'跑步',bike:'骑车'}
export function scoreDay(s){return s.signed.filter(v=>v&&v!=="请假").length*2+Number(s.meal)+Number(s.clean)+Number(s.watered)+Number(s.fun)}
export function newStudent(nick,style,major,home){
 let b=Campus.byId[home]
 return {nick,style,major,home,x:b.X,y:b.Y,day:1,time:440,energy:92,charm:2,ride:'walk',dir:'down',signed:[],meal:false,clean:false,fun:false,watered:false,packed:false,plot:null,flowers:0,leaves:0,classes:0,stars:0,bagged:[],album:[],alarm:true,queue:null}
}
