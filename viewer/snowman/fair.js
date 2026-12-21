// 两章冬日番外。玩法状态只在当前局内保存。
(() => {
'use strict';
const leafPath=[
 [702,735],[712,637],[616,577],[506,543],[400,520],[280,508],[212,466],
 [250,380],[330,328],[430,291],[531,273],[633,272],[685,326],[720,395],
 [753,326],[809,272],[914,273],[1014,291],[1114,328],[1192,380],[1230,466],
 [1166,508],[1045,520],[937,543],[831,577],[728,637]
];
const levels=[
 {place:'雪地球场',name:'雪人全中！',hero:[209,515],want:'击倒球瓶',
 items:[345,515,688].flatMap(y=>[[1050,y],[1150,y-28],[1150,y+28]]),end:[209,515],
 hint:'上下瞄准，按空格或点雪球投球',finish:'全中！',win:'九个全倒！',
 text:'最后一球滚到看台下，长成了第十个雪人。',people:[],props:[]},
 {place:'银杏小径',name:'一枚雪地邮票',hero:[625,777],want:'描出银杏',
 items:leafPath,end:[889,725],hint:'沿着金色脚印，踩出一整片银杏叶',finish:'去印章旁盖个戳',win:'邮票印好啦！',
 text:'请把这片大得装不进信封的秋天寄给我。',people:[],props:[['tree',25,351,293],['tree',1424,513,339,3],['drift',279,746,161]]},
 {place:'镜湖',name:'倒影也逃课',hero:[147,705],want:'同步踩印',
 items:[[365,668],[609,369],[859,695],[1122,347]],end:[1308,539],hint:'你踩红圈，倒影踩蓝圈。松手让两个圈一起亮',finish:'带倒影回到镜子旁',win:'两边都到齐了！',
 text:'我往南走，它往北走。到了湖心，我们撞了个满怀。',people:[[1096,530,448,6.9,.5,1]],props:[['tree',41,368,283],['drift',1275,767,132]]},
 {place:'天文台',name:'接住一场流星雨',hero:[193,670],want:'接住流星',
 items:[[358,492],[693,347],[1018,534],[739,700],[408,642],[650,449]],end:[1099,347],
 hint:'跑进金色落点，等星星落下。错过的星星会再来',finish:'去望远镜旁看星座',win:'把星光连起来！',
 text:'望远镜里，多了一颗系着红围巾的小行星。',people:[],props:[['tree',41,341,296,2],['bench',1235,719,161],['drift',1319,480,147]]},
 {place:'校园邮局',name:'三秒前的我',hero:[127,695],want:'寄出明信片',
 items:[[265,576,552,327],[859,367,1137,650],[870,713,530,575]],end:[258,340],
 hint:'蓝章上停一秒，沿虚线去邮筒等三秒前的自己',finish:'去取最后一封回信',win:'回信到了！',
 text:'寄件人是三秒前的我，收件人是明年冬天的你。',people:[],props:[['tree',41,458,296,2],['lamp',1343,342,33],['drift',309,781,124],['bench',1185,316,160]]},
 {place:'银杏路尽头',name:'把秋天还给树',hero:[125,727],want:'唤醒伙伴',
 items:[[319,385],[1166,364],[1244,699]],end:[720,627],
 hint:'靠近唤醒伙伴，停下等它们跟上。同学看过来，它们就停',finish:'在树下停住，等大家到齐',win:'我们把秋天带回来了！',
 text:'雪人第一次见到满树金黄。原来这就是秋天。',people:[[1127,492,346,6.15,1.1,1],[369,719,1053,6.8,0,1]],
 props:[['tree',41,430,323],['tree',1410,461,318,3],['bench',312,736,161],['drift',1341,283,134],['hedge',1051,796,180]]}
].map(l=>({count:0,...l}));
const next=g=>g.items.find(a=>!a.done);
const total=g=>g.items.filter(a=>a.done).length;
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const atBox=a=>({x:a.bx,y:a.by});
const clamp=x=>Math.min(1,Math.max(0,x));
function init(g,i){
 g.extra={ball:null,shots:0,echo:{...g.p},history:[],wait:0,fall:0,bloom:0,roots:0};
 if(i===13)g.items.forEach((a,j)=>{const v=levels[4].items[j];a.bx=v[2];a.by=v[3]});
 if(i===14)g.items.forEach(a=>{a.awake=false;a.walk=0;a.frozen=false;a.waiting=false});
}
function aim(g){
 if(g.complete||g.extra.ball)return;
 g.started=true;g.extra.shots++;Foley.play('roll');
 g.extra.ball={x:262,y:g.p.y,r:26,hits:0,spin:0};
}
function targets(g,i){
 if(g.ready)return [g.end];
 if(i===9)return [];
 if(i===14){
  const sleeping=g.items.filter(a=>!a.awake);
  return sleeping.length?sleeping:[g.end]
 }
 const a=next(g);
 if(i===13&&a.stamped)return [atBox(a)];
 return [a]
}
function instruction(g,i){
 const n=total(g),a=next(g);
 if(i===10)return '描画银杏 '+Math.round(n*100/g.items.length)+'%';
 if(i===13&&a)return a.stamped?'去邮筒等分身':'盖上邮戳 '+n+' / 3';
 if(i===14){
  const w=g.items.filter(a=>a.awake).length;
  return w<3?'唤醒伙伴 '+w+' / 3':'树下集合 '+n+' / 3'
 }
}
function hint(g,i){
 const a=next(g);
 if(g.ready)return levels[i-9].finish;
 if(i===13)return a.stamped?'去邮筒等候，让分身同时踏上蓝章':levels[4].hint;
 if(i===14&&g.items.every(a=>a.awake))return levels[5].finish;
 return levels[i-9].hint
}
function interact(g,i,dt,moving,{goal,particle,setupTip,inSight}){
 const e=g.extra,p=g.p,a=next(g);
 function hit(b,sound='leaf',y=0){
  b.done=true;b.when=g.time;Foley.play(sound);
  g.spawn={...p};particle(b.x,b.y+y,'leaf');goal();
  if(g.ready)setupTip(levels[i-9].finish,2);
 }
 if(i===9){
  const b=e.ball;if(!b)return;
  b.x+=dt*810;b.spin+=dt*10;b.r=Math.min(43,b.r+dt*12);
  for(const z of g.items){
   if(z.done||Math.abs(z.x-b.x)>48||Math.abs(z.y-b.y)>b.r+10)continue;
   b.hits++;z.side=Math.sign(z.y-b.y)||1;
   hit(z,'strike',-36)
  }
  if(b.x>1320){
   e.ball=null;
   setupTip(b.hits===3?'一球三倒！':b.hits?'再对准剩下的球瓶':'让虚线穿过球瓶再投',1.25)
  }
 }else if(i===10){
  if(d(p,a)<64){hit(a,'ink');if(!g.ready&&d(p,next(g))<64)hit(next(g),'ink')}
 }else if(i===11){
  const inside=d(p,a)<65;
  a.held=inside&&!moving?clamp((a.held||0)+dt/.38):0;
  if(inside&&moving)setupTip('松手，和倒影一起站稳',.25);
  if(a.held>=1)hit(a,'reflect')
 }else if(i===12){
  e.fall+=dt/2.92;
  if(e.fall>=1){
   e.fall=0;
   if(d(p,a)<91){hit(a,'meteor',-75);g.flash=.11}
   else{setupTip('差一点！站到金圈里，它还会落下来',1.45);particle(a.x,a.y,'snow')}
  }
 }else if(i===13){
  const hist=e.history;
  hist.push({x:p.x,y:p.y,t:g.time,dir:g.dir,walk:g.walk,step:g.step});
  while(hist.length>1&&hist[1].t<=g.time-3+1e-7)hist.shift();
  e.echo=hist[0];
  const stamp=d(p,a)<69,box=d(p,atBox(a))<73;
  if(!a.stamped){
   a.held=stamp&&!moving?clamp((a.held||0)+dt/.7):0;
   if(stamp)setupTip('在蓝色邮戳上停一秒',.22);
   if(a.held>=1){a.stamped=true;a.at=g.time;goal();Foley.play('ink');setupTip('出发！沿虚线去邮筒旁等分身',1.6)}
  }else if(!stamp&&box&&d(e.echo,a)<69){
    hit(a,'post');particle(a.bx,a.by-70,'leaf');
    if(!g.ready)setupTip('寄出一张！找下一个蓝章',1.35);
  }else{
   if(stamp)a.at=g.time;
   if(box)setupTip('站稳，分身正在送信…',.22);
   if(g.time-a.at>3.08){
    a.stamped=false;a.held=0;goal();setupTip('分身走过了，回到蓝章再来一次',1.5)
   }
  }
 }else if(i===14){
  for(let k=0;k<3;k++){
   const f=g.items[k];
   if(!f.awake&&d(p,f)<82){
    f.awake=true;g.spawn={...p};Foley.play('friend');particle(f.x,f.y-58,'leaf');
    setupTip('你停下，我就偷偷跟上！',1.2);goal()
   }
   if(!f.awake)continue;
   f.walk=0;f.waiting=false;
   f.frozen=inSight(f);
   if(moving||f.done)continue;
   const end=d(p,g.end)<100;
   const dest=end?{x:720+[-101,93,12][k],y:[623,631,701][k]}:p;
   const dist=d(f,dest),reach=end?1:55+24*k;
   if(dist>reach){
    const rate=Math.min(dist-reach,dt*239)/dist;
    const dx=(dest.x-f.x)*rate,dy=(dest.y-f.y)*rate;
    // Check the entire short stride before committing it. A companion may be
    // in cover while the very next step would be beyond the edge of the bench.
    const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2));
    for(let j=1;j<=steps&&!f.frozen;j++){
     f.frozen=inSight({x:f.x+dx*j/steps,y:f.y+dy*j/steps});
    }
    if(f.frozen){f.waiting=true;continue}
    if(rate>0){
     f.dir=dest.x>f.x?1:-1;f.walk=1;
     f.x+=dx;f.y+=dy
    }
   }
   if(end&&d(f,dest)<6){hit(f,'bloom',-48);f.walk=0;f.dir=k===0?1:-1}
  }
  e.bloom+=Math.min(dt*.76,Math.max(0,total(g)/3-e.bloom));
  if(g.items.every(o=>o.awake)&&d(p,g.end)<100&&!moving&&!g.ready&&!g.ring)setupTip('再等一等，树在慢慢变金色…',.45);
 }
}
function finish(g,i){
 if(i===9)return g.ready;
 return d(g.p,g.end)<(i===14?100:76)
}
window.Fair={levels,targets,instruction,init,interact,aim,finish,hint,next};
})();
