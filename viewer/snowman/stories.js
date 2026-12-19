// Locations are in the same 1440 × 840 ground plane as the first three scenes.
(() => {
'use strict';
const levels=[
 {place:'学一食堂',name:'有猫跟着我',want:'等猫靠近',hero:[132,690],items:[[329,395],[708,666],[1097,337]],end:[1272,670],count:0,
  text:'本来只想问个路，结果领回了三条尾巴。',finish:'带橘猫去吃饭',hint:'靠近橘猫，松手等它蹭你，再带它去饭碗旁',win:'开饭啦！',people:[],
  props:[['tree',45,353,345],['rack',571,281,159],['tree',1362,399,355,3],['drift',213,488,126],['bench',848,463,173],['hedge',425,740,145],['drift',1177,731,128]]},
 {place:'图书馆',name:'还书奇遇',want:'归还图书',hero:[133,647],items:[[280,651],[530,359],[1112,687]],end:[743,321],count:0,
  boxes:[[410,307],[964,584],[1241,305]],text:'翻开还书记录，借阅人一栏只有一圈水印。',finish:'到门口领借书证',hint:'一本一本送回同色书箱，书脊符号也能配对',win:'借书证办好啦！',
  people:[[1205,483,352,6.2,0,-1]],
  props:[['tree',87,372,336,2],['hedge',655,631,175],['bench',784,480,148],['lamp',1323,565,38],['tree',1444,767,290],['drift',523,793,136],['rack',1009,274,142]]},
 {place:'京师广场',name:'下课铃响了',want:'敲响编钟',hero:[160,715],items:[[260,386],[623,664],[749,305],[1140,430],[1090,728]],end:[409,728],count:0,
  text:'最后一声落下，雪人比下课的同学先一步跑了。',finish:'跑回戴耳罩的伙伴身边',hint:'按数字顺序碰响五口钟，跟着金色音符走',win:'铃响，放学！',
  people:[[1026,542,382,5.75,0,-1],[374,364,945,6.7,2,1]],
  props:[['tree',65,388,354],['tree',1415,529,357,2],['bench',497,350,157],['hedge',902,616,156],['drift',1329,726,142],['lamp',311,594,37]]},
 {place:'西操场',name:'风筝追上了风',want:'收集冰晶',hero:[128,729],items:[[412,736],[1092,736],[1340,594],[611,594],[205,452],[990,452],[544,310]],end:[1276,310],count:0,
  text:'冰面上留下两道弧线，一道是我，另一道是风。',finish:'把风筝带过拱门',hint:'沿蓝色冰道滑行会加速，松手即停。收齐七枚冰晶',win:'风筝飞起来了！',
  people:[[328,513,1132,6.9,1.2,1]],
  props:[['tree',36,343,294],['hedge',1364,332,101],['drift',41,551,95],['drift',1366,763,121]]},
 {place:'银杏路口',name:'三秒钟的模特',want:'定格留影',hero:[162,699],items:[[334,382],[753,674],[1216,337]],end:[1239,711],count:2,
  text:'摄影师数到三。等他低头看相机，模特跑光了。',finish:'到蓝围巾摄影师身边',hint:'走到三处相机的光圈里，各松手站稳一秒',win:'照片洗好啦！',
  people:[[959,428,374,5.6,0,-1],[1311,601,681,5.8,1.65,-1]],
  props:[['tree',41,353,349],['lamp',549,362,39],['tree',975,316,285,2],['rack',723,277,153],['bench',424,690,182],['hedge',979,629,173],['tree',1464,488,315,3]]},
 {place:'新春灯会',name:'把冬天点亮',want:'点亮灯笼',hero:[164,697],items:[[286,682],[417,334],[722,699],[836,321],[1142,701],[1254,353]],end:[729,478],count:2,
  text:'灯亮了。明年第一场雪，还在长椅旁边见。',finish:'和大家一起走进灯门',hint:'先碰一盏灯，沿金线在八秒内点亮它的搭档',win:'新年快乐！',
  people:[[420,535,1171,6.1,.1,1],[1215,392,456,5.4,1.5,-1],[1019,653,214,6.9,3,-1]],
  props:[['tree',42,449,377],['tree',1402,437,350,2],['bench',514,615,138],['hedge',1061,296,131],['drift',1302,772,100],['drift',159,497,116]]}
];
const colors=['#c55242','#328378','#526caa','#cc8538','#875e82'];
const labels=['红','绿','蓝'];
const near=(a,b,r)=>Math.hypot(a.x-b.x,a.y-b.y)<=r;
const lightPair=j=>j^1;
const order=g=>g.items.findIndex(a=>!a.done);
function targets(g,i){
 if(g.ready)return [g.end];
 if(i===4&&g.book!=null)return [g.boxes[g.book]];
 if(i===5)return [g.items[order(g)]];
 if(i===8&&g.spark!=null)return [g.items[lightPair(g.spark)]];
 return g.items.filter(a=>!a.done)
}
function instruction(g,i){
 if(g.ready)return levels[i-3].finish;
 if(i===4&&g.book!=null)return '送到'+labels[g.book]+'色书箱';
 if(i===5)return '下一口钟 · '+(order(g)+1)+' / 5';
 if(i===8&&g.spark!=null)return '连灯还剩 '+Math.ceil(g.wick)+' 秒';
}
function interact(g,i,dt,moving,fx){
 const {goal,setupTip,particle}=fx;
 const save=a=>{
   a.done=true;g.spawn={...g.p};particle(a.x,a.y-42,i===6?'snow':'leaf');
 };
 const done=(a,msg,sound)=>{
   save(a);goal();Foley.play(sound);
   setupTip(g.ready?levels[i-3].finish:msg,1.65)
 };
 if(i===4&&g.book!=null){
   const j=g.book,b=g.boxes[j];
   if(near(g.p,b,79)){
    g.book=null;particle(b.x,b.y-73,'leaf');done(g.items[j],'书回家了！','book');
   }else if(g.boxes.some(o=>near(g.p,o,66)))setupTip('再看看书脊，找'+labels[j]+'色书箱',1.2);
   return
 }
 if(i===8&&g.spark!=null){
   const twin=g.items[lightPair(g.spark)];
   g.wick-=dt;
   if(g.wick<=0){
     g.spark=null;g.cooldown=.5;goal();setupTip('火苗熄了，走近任一盏暗灯再来',1.8);
   }else if(near(g.p,twin,74)){
     save(g.items[g.spark]);g.spark=null;done(twin,'一对灯笼亮起来了！','lantern')
   }else goal();
   return
 }
 if(g.cooldown>0){g.cooldown-=dt;return}
 g.holding=false;
 for(let j=0;j<g.items.length;j++){
   const a=g.items[j];if(a.done)continue;
   if(i===3||i===7){
    const inside=near(g.p,a,i===3?89:76);
    if(!inside||moving){a.held=0;if(inside)setupTip(i===3?'松手等它靠近':'松手，摆好姿势',.35);continue}
    g.holding=true;a.held=Math.min(1,(a.held||0)+dt/(i===3?.7:1));
    if(a.held<1){setupTip(i===3?'再近一点…':'保持姿势…',.2);continue}
    if(i===3)g.friends.push({...a,cat:true,dir:1});
    if(i===7)g.flash=.24;
    g.holding=false;done(a,i===3?'喵，跟你走！':'咔嚓！',i===3?'meow':'shutter');
   }else if(i===4&&near(g.p,a,55)){
     g.book=j;g.spawn={...g.p};Foley.play('book');goal();setupTip('带上了'+labels[j]+'皮书，去找同色书箱');return
   }else if(i===5&&near(g.p,a,72)){
     if(j===order(g)){done(a,'听，下一口钟在闪光','chime'+j);g.ringing={j,age:0};}
     else setupTip('先去敲第 '+(order(g)+1)+' 口钟',.5);
   }else if(i===6&&near(g.p,a,58)){
     done(a,'捡到一枚冰晶！','leaf')
   }else if(i===8&&near(g.p,a,74)){
     g.spark=j;g.wick=8;goal();Foley.play('lantern');setupTip('顺着金线，去找另一盏灯！',1.7);return
   }
 }
}
function photo(ctx,i){
 if(i===3){Ch2.cat(ctx,370,221,62,{happy:true,dir:-1,t:1});Ch2.cat(ctx,118,221,50,{happy:true,dir:1,t:1.4});Ch2.cat(ctx,192,228,37,{dir:1,t:.3})}
 if(i===4){Ch2.box(ctx,412,182,79,colors[0],0);Ch2.book(ctx,300,222,38,colors[0],0)}
 if(i===5){Ch2.chime(ctx,399,186,93,colors[3]);Ch2.chime(ctx,87,186,77,colors[1])}
 if(i===6)Ch3.kite(ctx,380,115,66,1.3);
 if(i===7)Ch3.camera(ctx,414,202,69,0);
 if(i===8)for(const x of [63,429])Ch3.lantern(ctx,x,188,79,true,1);
}
window.Stories={levels,colors,labels,targets,instruction,interact,photo};
})();
