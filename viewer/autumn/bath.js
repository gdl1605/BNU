// 北师大浴室 · entrance hall only. Admission controls use the same time scale as the other venues.
export function bathScene(api){
  const s=api.s, rush=s.time>=1320
  const lanes=[
    {x:50,name:'松',main:'#367065',soft:'#83c9a0',rate:4},
    {x:137,name:'杏',main:'#a24a3f',soft:'#ff9959',rate:6},
    {x:224,name:'竹',main:'#376381',soft:'#80c5d1',rate:3}
  ]
  const spawn=[183,194]
  const solid=(x,y)=>x<16||x>351||y<87||y>224||
    (x>267&&y<107)||(x<99&&y>154&&y<211)||
    (x>245&&y>=171&&y<=202)||(x>324&&y>=134)||
    ((x<24||x>335)&&y>=214)
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
  const mod=(n,k)=>((n%k)+k)%k
  let now=0,bg,q=null,mix=null,washer=-10,dryer=-10,finished=-10,p=null,washCount=0
  // Each door admits one person per rotation. Students may join at the back.
  // A player in line freezes their own place, even when new classmates arrive.
  function lane(i,t=now){
    const l=lanes[i],interval=.18*l.rate
    const epoch=t/interval+((s.day*13+i*9)%7)/8
    const turn=Math.floor(epoch),phase=epoch-turn
    const k=mod(turn+i*4+s.day*2,10)
    const change=[0,1,0,-1,-1,0,1,2,1,0][k]
    const base=(rush?[5,4,6]:[1,1,2])[mod(i+s.day-1,3)]
    const count=clamp(base+change,rush?3:0,rush?7:3)
    const wait=Math.max(0,Math.ceil((count-phase)*l.rate-.0001))
    return {turn,phase,count,wait,interval}
  }
  function join(i){
    if(s.clean)return api.say('今天洗好啦！右边有吹风机，左边可以洗衣服。')
    if(s.time<900)return api.say('下午 3 点开放。')
    if(mix||q?.i===i)return
    const info=lane(i)
    q={i,turn:info.turn,wait:info.wait,start:now,end:now+info.wait*.18,first:info.count}
    api.sound()
    if(!q.wait)startMix()
  }
  function startMix(){
    let cold=(q.i+s.day)%2===0
    mix={i:q.i,wait:q.wait,temp:cold?1:9,at:now,last:now,stable:0,taps:0,auto:false}
    q=null;api.sound()
  }
  function tune(step){
    if(!mix)return
    mix.temp=clamp(mix.temp+step,0,10);mix.taps++
    if(Math.abs(mix.temp-5)>1.1)mix.stable=0
  }
  function steady(){
    if(!mix)return
    mix.temp=5;mix.auto=true
  }
  function finish(){
    const m=mix
    mix=null;q=null
    if(!m||s.clean)return
    s.clean=true;finished=now
    const gain=Math.max(0,Math.min(25,100-s.energy))
    api.advance(m.wait+15,25);api.changed();api.sound()
    api.say((m.wait?'排了 '+m.wait+' 分钟，':'直接入场，')+'洗浴 15 分钟。'+(gain?'体力 +'+Math.round(gain)+'！':'精神满满！'))
  }
  function update(){
    if(q){
      if(Math.hypot(p.x-lanes[q.i].x,p.y-134)>30){
        q=null;api.say('离开了队伍。可以重新选一个入口。')
      }else if(now>=q.end)startMix()
    }
    if(mix){
      const dt=Math.max(0,now-mix.last)
      mix.last=now
      if(now-mix.at>=8&&!mix.auto&&Math.abs(mix.temp-5)>1.1)steady()
      if(Math.abs(mix.temp-5)<=1.1)mix.stable+=dt
      else mix.stable=0
      if(mix.stable>=1.55)finish()
    }
  }
  function laundry(){
    if(now-washer<3.5)return api.say('洗衣机正在脱水，马上就好。')
    washer=now;washCount++;api.sound()
    api.say(washCount===1?'换洗的衣服在滚筒里翻了个跟头。':'洗衣机嗡嗡地转，小袜子又冒头了。')
  }
  function blow(){
    if(now-dryer<2.3)return
    dryer=now;api.sound()
    api.say(s.clean?'头发吹干了，发梢还带着一点暖意。':'试了下吹风机，暖风把刘海吹成了八字。')
  }
  function spots(){
    if(mix)return []
    return [
      ...(!s.clean?lanes.map((l,i)=>({id:'door'+i,x:l.x,y:134,range:22,box:[l.x-39,5,78,137],hideDot:true,
        label:q?.i===i?'等候中':l.name+'区 · '+lane(i).wait+' 分钟',run:()=>join(i)})):[]),
      {id:'dryer',x:312,y:120,range:20,label:'吹风机',box:[274,39,84,66],run:blow},
      {id:'laundry',x:73,y:146,range:21,label:'转动洗衣机',box:[9,145,83,61],run:laundry},
      {id:'bench',x:270,y:158,range:18,label:'整理洗浴篮',box:[247,154,80,46],run:()=>api.say(s.clean?'干毛巾、洗发水、校园卡，齐啦！':'有人落了一只小黄鸭，正好放在篮子旁等主人。')},
      {id:'exit',x:184,y:219,range:19,label:'离开浴室',box:[149,209,70,31],hideDot:true,run:()=>api.exit()}
    ]
  }
  const assist=()=>mix&&(now-mix.at>=4||mix.taps>=6)&&!mix.auto
  function tools(){
    if(mix)return [
      {key:'1',icon:'water',label:'调凉',run:()=>tune(-1),active:mix.temp>6.1,disabled:mix.auto},
      {key:'2',icon:'sun',label:'调热',run:()=>tune(1),active:mix.temp<3.9,disabled:mix.auto},
      ...(assist()?[{key:'3',icon:'bath',label:'自动调温',run:steady}]:[])
    ]
    if(q)return [{key:'1',icon:'walk',label:'离队',run:()=>{q=null;api.say('重新挑一队吧。')}}]
    return [{key:'1',icon:'bed',label:'回寝室',run:()=>api.open('returnHome')}]
  }
  function help(){
    if(mix)return mix.auto?'自动调温已开启，等水流稳定。':mix.stable>0?'水温合适，松开按键，让水流稳定。':'按 1 调凉、2 调热，把指针移进绿色区并保持 1.5 秒。'
    if(q)return lanes[q.i].name+'区排队中，留在队伍附近。轮到你时会打开调温台。'
    if(s.clean)return '今天洗好啦。右侧吹风，左下洗衣，也可以直接回寝室。'
    return (rush?'22 点后是高峰期。':'')+'看上方各区预计等待时间，选一队走过去。'
  }

  const ink='#342d46',dark='#274c5d',deep='#286872',sea='#387e8c',teal='#58a696',mint='#9fd9b8',ice='#d2f0d4',ivory='#fff4cf',white='#fffdea',nut='#83463e',wood='#bc6d40',gold='#efa451',honey='#ffce66',coral='#e56a48',shadow='#20374a4d'
  let c,seed
  const R=n=>Math.floor(((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)*n)
  function r(x,y,w,h,a){c.fillStyle=a;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function b(x,y,w,h,a,k=ink){r(x,y,w,h,k);r(x+1,y+1,w-2,h-2,a)}
  function z(x,y,w,h,a,k=1){r(x+k,y,w-2*k,h,a);r(x,y+k,w,h-2*k,a)}
  function o(x,y,w,h,a){
    for(let j=0;j<h;j++){let k=Math.round((1-Math.sqrt(1-((j+.5)*2/h-1)**2))*w/2);r(x+k,y+j,w-2*k,1,a)}
  }
  function line(x,y,u,v,a,w=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))))
    for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,a)
  }
  function text(msg,x,y,px=10,color=white){
    c.save();c.fillStyle=color;c.textBaseline='middle';c.textAlign='center';c.font='bold '+px+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
    c.fillText(msg,Math.round(x),Math.round(y));c.restore()
  }
  function glow(x,y,w,h,alpha=.45){
    c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'#ffca64');g.addColorStop(1,'#ffc95200');c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  function pot(x,y){
    o(x-11,y-4,22,6,shadow)
    for(let i=0;i<14;i++){
      const u=x+R(22)-11,v=y-R(19)-12
      line(x,y-7,u,v,deep);o(u-3,v-3,7,7,deep);o(u-3,v-3,6,5,i%2?'#599240':'#86b34b');r(u-2,v-2,3,1,'#e4e478')
    }
    b(x-8,y-10,16,11,coral);b(x-9,y-12,18,4,wood);r(x-7,y-11,13,1,honey);r(x-6,y-7,3,6,gold)
  }
  function lamp(x){
    r(x-1,0,2,16,ink);b(x-4,11,9,5,wood);z(x-7,14,15,16,ink,3);z(x-6,15,13,14,gold,3);r(x-3,16,7,12,ivory);r(x,17,2,10,white)
    b(x-4,29,9,4,wood);r(x,33,1,6,honey);glow(x,21,20,21,.54)
  }
  function basket(x,y){
    for(let j=0;j<3;j++){
      let u=x+j*7,v=y-8-j*3
      b(u,v,7,y-v+2,[teal,gold,coral][j]);r(u+1,v-2,5,3,ivory);r(u+1,v+2,3,3,mint)
    }
    b(x-3,y-4,28,12,sea);b(x-4,y-6,30,4,teal);r(x-3,y-5,28,1,mint)
    for(let j=0;j<5;j++)r(x+j*5,y,3,5,dark)
  }
  function duck(x,y){
    o(x-10,y-5,17,9,wood);o(x-10,y-6,16,8,honey);o(x,y-12,10,11,wood);o(x,y-13,10,10,honey)
    r(x+6,y-11,2,2,ink);r(x+8,y-8,5,2,coral);r(x-7,y-4,7,2,ivory);r(x+2,y-12,3,1,white)
  }
  function entrance(l,i){
    const x=l.x
    b(x-36,5,73,78,nut);b(x-34,7,69,75,wood);b(x-31,10,63,73,dark)
    r(x-28,43,57,37,deep);r(x-26,48,53,31,teal);r(x-22,48,45,28,mint)
    for(let j=0;j<35;j++)o(x-26+R(40),50+R(19),7+R(12),5+R(10),'#fff8db4d')
    for(let j=0;j<4;j++){
      let u=x-30+j*15
      b(u,19,16,39,l.main);r(u+2,22,3,32,l.soft);r(u+6,21,3,31,'#ffffff16')
      r(u+1,49,14,1,ivory);r(u+1,52,14,2,ivory)
    }
    b(x-34,17,69,5,wood);r(x-32,18,65,1,honey)
    b(x-29,7,59,18,l.main);r(x-27,8,55,1,l.soft)
    // Bath symbol stitched on a split curtain.
    o(x-13,37,27,10,ivory);o(x-11,36,23,8,l.main)
    for(let dx of [-6,0,6])for(let j=0;j<11;j++)r(x+dx+Math.sin(j*.58),29+j,2,1,ivory)
    for(let dx of [-34,31]){r(x+dx,23,3,57,gold);r(x+dx+1,24,1,53,honey)}
    b(x-33,77,67,7,nut);r(x-32,78,65,2,honey)
    b(x-31,83,63,8,dark);r(x-30,84,61,4,l.soft)
    for(let j=0;j<9;j++)r(x-27+j*7,84,2,4,l.main)
    for(let dx of [-32,32])for(let y=94;y<143;y+=8)r(x+dx,y,2,5,ivory)
    for(let dx of [-6,2]){
      z(x+dx,129,5,6,ivory);z(x+dx,136,5,3,ivory)
    }
  }
  function lockers(){
    // Enamel locker bank and dryer vanity.
    b(272,6,88,79,dark)
    for(let j=0;j<2;j++)for(let i=0;i<5;i++){
      const x=274+i*17,y=8+j*30
      b(x,y,17,30,(i+j)%2?sea:teal,dark)
      r(x+1,y+1,15,1,mint);r(x+1,y+2,2,26,'#ffffff29')
      for(let k=0;k<3;k++)r(x+4,y+4+3*k,9,1,dark)
      r(x+10,y+14,4,6,ink);r(x+10,y+14,3,3,honey);r(x+3,y+14,6,4,ice);r(x+4,y+16,4,1,sea)
    }
    b(274,71,84,30,nut)
    for(let j=0;j<4;j++){
      let x=275+j*20;b(x,79,21,20,wood);r(x+2,81,17,1,gold);r(x+8,85,6,2,ivory)
    }
    b(281,37,44,40,wood);b(284,40,38,34,'#82ced2');r(285,41,36,11,'#609fad')
    for(let j=0;j<19;j++){r(286+j,60-j,2,8,'#ffffff65');r(296+j,62-j,2,3,'#ffffff69')}
    b(272,73,88,7,wood);r(273,74,86,2,honey)
    o(285,70,34,8,dark);o(285,69,34,8,white);o(288,70,28,5,mint)
    b(300,64,4,8,dark);r(300,63,7,4,ice);r(305,65,2,3,white)
    // Wall-mounted dryer.
    line(343,62,350,86,ink);line(350,86,340,90,ink);line(340,90,338,81,ink)
    z(337,57,8,15,ink);z(338,58,6,13,ivory);b(328,51,16,9,coral);o(336,48,15,15,ink);o(337,49,13,13,ivory);o(340,52,7,7,nut)
    r(327,52,3,7,dark);r(340,65,2,2,coral)
  }
  function laundryArea(){
    o(7,191,92,13,shadow)
    for(let i=0;i<2;i++){
      const x=10+41*i
      b(x,150,41,53,dark);b(x+1,151,39,49,ice)
      r(x+3,153,35,7,teal);r(x+4,154,13,3,white);r(x+21,154,6,4,dark);o(x+29,154,6,6,ivory)
      o(x+4,161,33,33,dark);o(x+5,162,31,31,white);o(x+7,164,27,27,sea);o(x+9,166,23,23,dark)
      r(x+4,195,32,2,mint);r(x+2,201,4,3,ink);r(x+34,201,4,3,ink)
    }
    basket(19,142)
    for(let j=0;j<4;j++){b(56,145-j*5,30,6,[ivory,coral,teal,ivory][j]);r(58,146-j*5,18,1,white);r(78,146-j*5,3,3,honey)}
    for(let x of [255,312])b(x,183,7,19,nut)
    b(246,169,81,21,wood);r(248,171,77,12,gold);r(249,172,75,1,ivory)
    for(let y of [176,180])r(247,y,79,1,wood)
    basket(255,169);duck(305,174)
    pot(342,179)
  }
  function background(ctx){
    c=ctx;seed=901
    r(0,0,368,240,dark)
    for(let j=0;j<10;j++)for(let i=0;i<27;i++){
      let x=i*14,y=j*9
      r(x,y,14,9,ice);r(x+1,y+1,13,8,[mint,'#6fbdad','#82c4b4','#98d3bc'][R(4)])
    }
    b(0,0,368,6,wood);r(1,1,366,1,honey);b(0,76,368,7,sea)
    for(let j=0;j<14;j++)for(let i=0;i<22;i++){
      const x=i*17,y=83+j*12
      let palette=j<6?['#7dc3bc','#81c3b5','#77b4ad','#8ec8b7']:['#f2bf82','#e9b77a','#e8ad70','#edb475']
      r(x,y,17,12,j<6?sea:wood);r(x+1,y+1,16,11,palette[R(4)]);r(x+1,y+1,16,1,'#fff8b861')
      for(let k=0;k<3;k++)r(x+1+R(11),y+2+R(9),1+R(5),1,'#fffde739')
    }
    b(0,148,368,7,dark);for(let i=0;i<91;i++)r(3+i*4,149,2,4,'#70aaa6')
    b(0,0,6,240,wood);b(362,0,6,240,wood)
    lanes.forEach(entrance)
    for(let x of [8,93,180,267])lamp(x)
    lockers();laundryArea()
    for(let x of [16,349])pot(x,232)
    b(0,231,152,9,wood);b(214,231,154,9,wood);r(1,232,150,2,honey);r(215,232,151,2,honey)
    b(149,209,69,31,dark);b(152,211,63,28,teal,honey);text('出 门',184,219,10)
    for(let j=0;j<5;j++)r(177+1.5*j,228+j,14-j*3,1,ivory)
    if(rush)r(0,0,368,240,'#43396822')
  }
  function mist(x,y,t){
    for(let j=0;j<6;j++){
      const h=(t*7+j*5)%27
      o(x+8*j+Math.sin(t*2+j)*3,y-h,11,8,h<17?'#f3ffed46':'#f3ffed23')
    }
  }
  function movingObjects(t){
    for(let i=0;i<2;i++){
      const x=30+41*i,y=177,active=i||t-washer<3.5,phase=active?t*(i?2.4:7):0
      for(let j=0;j<5;j++){
        let a=phase+j*Math.PI*2/5
        o(x+Math.cos(a)*6-4,y+Math.sin(a)*6-3,9,7,[ivory,teal,coral,sea,honey][j])
      }
      o(x-6,y-6,13,12,'#7ed7d5ba');r(x-6,y-7,6,2,white);r(x-7,y-4,3,2,ivory)
      if(active){r(x+2,y-22,4,2,t%1<.5?mint:honey);r(x-15,y-22,Math.floor(t*4%12),1,sea)}
    }
    if(t-dryer<2.3)for(let i=0;i<6;i++){
      let h=(t*43+i*7)%32
      r(323-h,50+i*2+Math.sin(h*.27)*2,3+Math.floor(h*.13),1,white)
    }
    for(let i=0;i<12;i++){
      const h=(t*9+13*i)%58,x=302+i*4+Math.sin(i+t*2)*4
      o(x,87-h,7,7,'#ffffff68');o(x+1,88-h,5,5,'#73c1ca87');r(x+2,88-h,2,1,white)
    }
  }
  function renderLine(l,i){
    const x=l.x,queued=q?.i===i,m=lane(i),phase=m.phase
    const remaining=queued?Math.max(0,Math.ceil((q.end-now)/.18)):m.wait
    const n=queued?Math.max(0,q.first-(m.turn-q.turn)):m.count
    const moving=clamp((phase-.66)/.34)
    mist(x-25,75,now+i)
    if(queued){
      r(x-29,92,59,49,'#ffdd5e66')
      for(let a of [-1,1])for(let j=0;j<6;j++)r(x+a*30,91+j*9,2,5,honey)
    }
    for(let j=0;j<n;j++){
      const u=x+(j%2?-10:7),y=88+j*7-moving*7
      c.save();c.translate(Math.round(u+moving*(j===0?-6:j%2?8:-8)),Math.round(y))
      c.scale(.7,.7);c.globalAlpha=j===0?1-moving*.67:1
      window.paintHero(c,0,0,(j+m.turn+i*11+s.day)%144,'up',moving>0?1+Math.floor(4*moving)%4:0)
      c.restore()
    }
    b(x-30,6,61,21,queued?'#864433':l.main)
    text(l.name+'区 '+(remaining?remaining+'分':'空闲'),x,15,10,remaining?white:'#dcffa6')
    r(x-27,22,55,3,dark);r(x-27,22,55*(n?phase:1),3,queued?honey:mint)
    if(!s.clean){
      b(x+10,69,25,14,n===0?'#2f7956':l.main);text(n+'人',x+22,76,8,white)
    }
  }
  function indicator(t){
    r(0,0,368,240,'#15234288')
    z(58,29,252,175,ink,5);z(60,31,248,171,nut,4);z(63,34,242,165,honey,4);z(65,36,238,161,ivory,3)
    z(69,40,230,153,dark,3);z(70,41,228,151,'#234759',3)
    for(let y=45;y<190;y+=11)for(let x=73;x<295;x+=17)r(x,y,16,10,'#afe2d809')
    for(let x of [77,290])for(let y of [48,184]){o(x-3,y-3,7,7,ink);o(x-2,y-2,5,5,gold);r(x-1,y,3,1,nut)}
    let level=mix.temp,ok=Math.abs(level-5)<=1.1,warm=level>6.1
    text(lanes[mix.i].name+'区 · 调温台',184,54,12,ivory)
    // The challenge shows only the faucet, test basin and a rubber duck.
    b(101,70,10,39,teal);r(103,71,3,36,ice);b(101,66,42,10,teal)
    r(102,68,40,2,ice);b(136,70,11,10,sea);r(137,71,9,2,ivory)
    for(let j=0;j<3;j++){
      let col=warm?'#ffbd81':ok?mint:'#89daf4'
      r(137+3*j,80,2,25,col)
      r(137+3*j,80+Math.floor((10*j+t*45)%18),1,6,white)
    }
    if(warm||ok)mist(122,105,t)
    duck(172,100+Math.sin(t*5)*2)
    z(105,104,89,16,ink,4);z(106,105,87,13,ice,4)
    b(101,101,97,7,white);r(103,102,93,3,'#5ab7c3')
    for(let j=0;j<8;j++)o(121+j*5,101-Math.sin(j*9+t*4)*2,7,4,white)
    b(208,72,70,40,ink);b(210,74,66,36,dark)
    text(ok?'刚刚好':warm?'偏 热':'偏 凉',243,85,12,ok?'#caf68e':warm?'#ffaf75':'#85ddff')
    text(ok?'保持水温':warm?'1  调凉':'2  调热',243,100,10,white)
    b(87,126,194,18,ink);r(90,129,188,12,'#5aafcd')
    r(90+66,129,56,12,'#86d266');r(90+122,129,66,12,coral)
    for(let i=0;i<=10;i++)r(90+18.7*i,129,1,i%5?4:8,ivory)
    const u=90+18.7*level
    b(u-2,125,5,20,honey)
    for(let j=0;j<5;j++)r(u-5+j,121+j,11-j*2,1,ivory)
    text('凉',95,151,9,ice);text('适中',184,151,9,'#caf68e');text('热',273,151,9,'#ffbb85')
    b(92,163,184,10,ink);r(94,165,180,6,sea);r(94,165,180*clamp(mix.stable/1.55),6,'#b2ed74')
    text(ok?'水流稳定中…':assist()?'按 3 可以自动调温':'把指针移入绿色区',184,182,10,ivory)
  }
  function render(ctx,t,hero){
    now=t;p=hero
    update()
    if(!bg&&typeof document!=='undefined'){bg=document.createElement('canvas');bg.width=368;bg.height=240;background(bg.getContext('2d'))}
    if(bg)ctx.drawImage(bg,0,0);else background(ctx)
    c=ctx;movingObjects(t)
    lanes.forEach(renderLine)
    window.paintHero(c,p.x,p.y,s.style,p.dir,p.frame)
    if(now-finished<2.1){
      for(let j=0;j<11;j++){
        const a=j*2.4,radius=10+12*(now-finished)
        const x=p.x+Math.sin(a)*radius,y=p.y-18+Math.cos(a)*radius-(now-finished)*11
        o(x,y,6,6,'#f6ffffc0');o(x+1,y+1,4,4,'#83cee7');r(x+1,y+1,2,1,white)
      }
    }
    if(mix)indicator(t)
  }
  return {title:'北师大浴室 · '+(rush?'晚高峰':'更衣大厅'),spawn,solid,render,spots,tools,help,locked:()=>!!mix}
}
