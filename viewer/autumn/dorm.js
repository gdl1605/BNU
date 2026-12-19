/* 京师秋日 • The small room under the ginkgo. Axes refer to foot positions. */
export function dormScene(api) {
  const s=api.s, has=item=>(s.decor||[]).includes(item)
  const title=(window.Campus?.byId?.[s.home]?.name || String(s.home||'宿舍').replace(/^d(\d+)$/,'学$1楼'))+' · 我的寝室'
  let now=0, petAt=-20, twinkleAt=-20, drapeAt=-20, lastKey, cached, climbing=null
  let curtain=s.dormCurtain?1:0, startDrape=curtain
  const night=()=>s.time>=1110 || s.time<360
  const lamp=()=>s.dormLamp??night()
  function toggleLamp(){
    s.dormLamp=!lamp();twinkleAt=now
    api.changed()
    api.say(s.dormLamp?(has('lamp')?'银杏灯亮起来了，墙上落了一片小小的秋天。':'暖黄的灯光洒在了书桌上。'):'关了灯，听见窗外自行车的铃声。')
  }
  function drawCurtain(){
    startDrape=curtain; drapeAt=now; s.dormCurtain=!s.dormCurtain;api.changed()
    api.say(s.dormCurtain?'把窗帘拉上了，寝室安静下来。':
      (api.weather==='雨'?'雨点正沿着窗玻璃往下滑。':night()?'窗外的晚自习刚刚散场。':'银杏叶贴着窗台打了个转。')+' 明天'+({风:'有风，记得收衣服。',晴:'晴，适合去拍照。',雨:'下雨，记得带伞。'}[api.tomorrow]||'见。'))
  }
  function pet(){
    petAt=now
    if(s.dormPetDay===s.day){
      api.say(has('cat')?'小橘在你送的软垫上踩了踩，又翻了个身。':'小橘发出一串咕噜声，尾巴悄悄勾住你的手。')
      return
    }
    s.dormPetDay=s.day
    const gain=Math.max(0,Math.min(6,100-s.energy))
    api.advance(2,gain);api.changed()
    api.say('陪小橘玩了 2 分钟。'+(gain?'体力 +'+gain:'今天的精神好极了！'))
  }
  async function climb(key){
    if(climbing)return
    if(typeof window.requestAnimationFrame==='function'&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
      climbing={at:now,key}
      await new Promise(done=>setTimeout(done,1150))
      climbing=null
    }
    return api.open(key)
  }
  function spots(){
    if(climbing)return []
    const o=key=>()=>api.open(key)
    return [
      {id:'exit',x:184,y:218,range:24,label:'出门',box:[151,209,66,31],run:()=>api.exit()},
      {id:'bed',x:110,y:133,range:22,label:'上床睡觉',box:[11,8,120,43],run:()=>climb('review')},
      {id:'ladder',x:110,y:133,range:22,label:'上床睡觉',box:[107,51,25,70],hideDot:true,run:()=>climb('review')},
      {id:'desk',x:54,y:132,range:19,label:'看手账',box:[10,54,62,52],run:o('journal')},
      {id:'phone',x:79,y:139,range:17,label:'躺着刷手机',box:[72,52,35,56],run:()=>climb('scroll')},
      {id:'lamp',x:148,y:130,range:18,label:lamp()?'关灯':'开灯',box:[133,50,30,66],run:toggleLamp},
      {id:'curtain',x:204,y:122,range:23,label:s.dormCurtain?'拉开窗帘':'拉上窗帘',box:[163,6,87,99],run:drawCurtain},
      {id:'game',x:278,y:131,range:21,label:'玩游戏',box:[250,52,57,62],run:o('game')},
      {id:'closet',x:331,y:129,range:23,label:'换衣服',box:[308,8,54,106],run:o('dress')},
      {id:'schedule',x:60,y:172,range:20,label:'看课表',box:[4,123,44,66],run:o('schedule')},
      {id:'cat',x:120,y:189,range:23,label:'摸摸小橘',box:[73,170,44,35],run:pet},
      {id:'meal',x:274,y:186,range:22,label:s.packed?'吃打包饭':'看手机',box:[287,150,67,54],run:()=>api.open(s.packed?'unpack':'phone')}
    ]
  }
  const solid=(x,y)=>x<16||x>352||y<113||y>226||x<54&&y<194||
    x<132&&y<126||x>=132&&x<164&&y<120||x>246&&y<119||
    (x>280&&y>=155&&y<=208)||(x>71&&x<114&&y>178&&y<201)||
    (x>302&&y>201)||(x<58&&y>201)
  const help=()=>s.packed?'餐盒在右边的矮桌上，走过去趁热吃。':
    '走到家具旁互动。向下走到门垫，出门去校园。'

  // A cached base keeps the wood grain, textiles, books and collectibles still.
  let c,seq=0
  const R=n=>Math.floor(((seq=(Math.imul(1664525,seq)+1013904223)>>>0)/4294967296)*n)
  const ink='#412e3d',brown='#77413e',nut='#a45b45',oak='#cb784c',gold='#efa951',honey='#ffce66',cream='#ffeab0',milk='#fff7d6',green='#2e655a',teal='#49977b',mint='#8ec98a',red='#d55a43',coral='#ff9162',blue='#54799a',shadow='#461d3860'
  function r(x,y,w,h,a){c.fillStyle=a;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function b(x,y,w,h,a,k=ink){r(x,y,w,h,k);r(x+1,y+1,w-2,h-2,a)}
  function z(x,y,w,h,a,k=1){r(x+k,y,w-k*2,h,a);r(x,y+k,w,h-2*k,a)}
  function line(x,y,u,v,a,w=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))))
    for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,a)
  }
  function oval(x,y,w,h,a){
    for(let i=0;i<h;i++){const dx=Math.round((1-Math.sqrt(1-((i+.5)*2/h-1)**2))*w/2);r(x+dx,y+i,w-2*dx,1,a)}
  }
  function panel(x,y,w,h,k=oak){
    b(x,y,w,h,k);r(x+1,y+1,w-2,1,honey);r(x+1,y+2,1,h-4,gold);r(x+2,y+h-2,w-3,1,nut)
  }
  function light(x,y,rx,ry,col,a){
    c.save();c.translate(x,y);c.scale(rx,ry)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha=a;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  function diamond(x,y,u,a){for(let i=-u;i<=u;i++){let q=u-Math.abs(i);r(x-q,y+i,2*q+1,1,a)}}
  function ginkgo(x,y,d=1,hi=honey,lo=gold){
    const dx=[[-5,-3,3],[-4,-4,3],[-3,-5,2],[1,-5,2],[2,-4,3],[3,-3,3]]
    for(let [a,k,w] of dx){r(x+a*d,y+k*d,w*d,3*d,hi)}
    r(x-3*d,y-2*d,7*d,2*d,lo);r(x-2*d,y,5*d,d,lo)
    line(x,y-2*d,x+2*d,y+3*d,lo,d)
  }
  function plant(x,y,d=1,pot=red){
    c.save();c.translate(x,y);c.scale(d,d)
    oval(-9,-3,19,4,shadow)
    for(let i=0;i<10;i++){
      let dx=R(21)-10,dy=-10-R(14)
      line(0,-7,dx,dy,green)
      oval(dx-3,dy-3,6,7,green);oval(dx-3,dy-3,6,5,i%2?'#599849':'#94be4e');r(dx-2,dy-2,3,1,'#def17e')
    }
    b(-5,-9,10,9,pot);r(-4,-8,2,6,gold);b(-6,-10,12,4,oak);r(-5,-9,9,1,honey)
    c.restore()
  }
  function books(x,y,n,d=1){
    const pal=[blue,red,honey,teal,mint,cream,coral,'#ab6f7f']
    for(let i=0;i<n;i++){
      let w=3+R(3),h=(7+R(7))*d
      b(x,y-h,w+1,h+1,pal[R(8)],ink);r(x+1,y-h+2,w-1,1,milk);r(x+1,y-2,w-1,1,brown);x+=w
    }
  }
  function picture(x,y,i){
    b(x,y,13,14,cream,brown);r(x+2,y+2,9,8,i%2?'#83ced7':'#659ab5')
    r(x+2,y+7,9,3,i%2?teal:gold);r(x+4,y+4,3,4,milk);r(x+7,y+6,2,3,red);r(x+5,y-1,3,3,oak)
  }
  function vine(x,y,h){
    line(x,y,x,y+h,green)
    for(let i=0;i<h;i+=4){let u=x+((i%8)?-4:0);z(u,y+i,5,5,green);z(u,y+i,5,3,i%3?'#78b449':mint)}
  }
  function paintFloor(){
    r(0,0,368,240,'#f4c286')
    for(let x=0;x<368;x+=18){r(x,4,1,96,'#e7aa70');r(x+1,4,1,96,'#ffdc95')}
    for(let i=0;i<220;i++){let x=R(368),y=R(98);r(x,y,3,1,'#a4574225')}
    panel(0,0,368,7);r(0,7,368,3,'#80303444');panel(0,81,368,27)
    for(let x=4;x<365;x+=11){r(x,85,1,21,nut);r(x+1,85,1,21,gold)}
    panel(0,102,368,7);panel(2,3,8,106);panel(358,3,8,106)
    for(let j=0;j<14;j++){
      const y=109+j*10
      r(0,y,368,10,nut)
      for(let x=-R(43);x<368;x+=59){
        const base=['#dd9054','#df9453','#de8e52','#e99f60','#d98a51'][R(5)]
        r(x,y,58,9,base);r(x,y,58,1,'#f8b66a');r(x,y+1,1,8,'#efab5e')
        for(let i=0;i<9;i++)r(x+R(38),y+1+R(8),3+R(16),1,i%2?'#ffcd702b':'#8f37332a')
        if(!R(4)){let u=x+7+R(32);oval(u,y+3,10,4,'#ab5b3f77');r(u+2,y+4,6,1,gold)}
      }
    }
    r(4,109,360,10,'#57233221');r(0,109,368,3,shadow)
    // A woven rug in the open walking area.
    oval(108,131,147,68,'#5d2e3940')
    for(const [a,k] of [[0,brown],[1,'#da6142'],[4,'#ffcd71'],[6,'#a84938'],[9,'#d76342'],[10,'#e37850'],[21,'#f29757']])oval(109+a,129+Math.floor(a*.56),145-2*a,66-Math.floor(a*.56)*2,k)
    for(let i=0;i<36;i++){
      let x=181+Math.round(Math.cos(i*Math.PI/18)*65),y=162+Math.round(Math.sin(i*Math.PI/18)*29)
      diamond(x,y,2,cream);r(x,y,1,1,red)
    }
    for(let x=144;x<=220;x+=19)for(let y of [146,178]){diamond(x,y,3,'#f4af5e');diamond(x,y,1,honey)}
    ginkgo(182,166,3,'#f8c161','#f1af57')
    for(let j=0;j<26;j++){let dx=R(73),dy=R(35);r(145+dx,145+dy,3,1,'#ffffba23')}
    panel(0,104,8,136);panel(360,104,8,136);panel(2,231,149,9);panel(217,231,149,9)
    for(let i=0;i<6;i++){r(152,231+i,64,1,['#7f4947','#e9a460','#e39a51','#b76d47','#99604d','#784552'][i])}
    r(151,237,66,3,ink)
    for(let x=156;x<213;x+=4)r(x,210,2,20,cream)
    b(154,212,60,16,green,brown);b(156,214,56,12,teal,mint)
    for(let x of [162,170,198,206])diamond(x,220,2,honey)
    for(let k=0;k<2;k++){line(178,216+4*k,184,219+4*k,cream,2);line(184,219+4*k,190,216+4*k,cream,2)}
    for(let x of [131,141,223,233]){z(x,215,8,13,brown);z(x+1,215,6,11,cream);z(x,215,8,7,x<200?teal:red);r(x+1,216,5,1,honey)}
  }
  function loft(){
    // Steel and timber upper bunk, drape, quilt and a sleepy raven.
    r(11,105,125,19,shadow);r(15,121,125,4,'#64333432')
    b(12,8,119,104,'#d89161');r(17,48,109,59,'#ad5e4a');r(17,53,107,47,'#c77954')
    for(let x of [12,124])panel(x,7,7,110)
    panel(18,12,106,15)
    for(let x=22;x<123;x+=7)r(x,16,1,9,nut)
    b(17,32,109,9,'#ecae74');r(19,33,104,4,cream)
    oval(23,23,35,12,'#d88d61');oval(24,22,32,11,milk);r(29,30,22,2,'#ffd798')
    oval(36,17,15,15,ink);r(37,16,2,5,ink);r(38,21,8,2,'#695265');r(47,23,2,2,cream);r(48,23,1,1,ink);r(50,25,5,2,gold)
    z(55,21,66,17,'#306461',2);z(56,19,65,16,teal,3)
    for(let x=59;x<121;x+=12){r(x,20,2,14,mint);r(x+3,21,1,13,'#407f6e');r(x+6,24,3,3,cream);r(x+7,29,2,2,'#8ac880')}
    b(54,20,7,18,'#ebcc81');r(56,21,2,15,cream)
    panel(11,40,120,9);panel(63,30,64,4)
    for(let x=65;x<126;x+=13)panel(x,33,4,8)
    for(let x of [12,109]){b(x,9,16,34,'#b34549');r(x+1,10,3,30,'#e6674c');r(x+6,10,3,30,coral);r(x+11,11,2,31,red);r(x-1,27,18,3,honey)}
    for(let x=17;x<116;x+=9){r(x,8,7,3,red);r(x+2,9,3,4,coral)}
    panel(10,6,122,4)
    for(let i=0;i<12;i++){const x=24+8*i,y=10+Math.round(4*Math.sin(i*Math.PI/11));r(x,y,8,1,brown);z(x+2,y,4,4,honey);r(x+3,y+1,2,2,milk)}
    // Under the loft, a string of collected photos over the screen.
    r(19,49,103,6,'#80403f');r(19,55,103,3,'#aa5346')
    const total=Math.min(5,(s.photos||[]).length)
    for(let i=0;i<5;i++){
      let x=21+i*18,y=53+(i%2)*2
      if(i<total)picture(x,y,i)
      else{b(x,y,13,10,[honey,mint,cream,coral,cream][i],nut);r(x+3,y+3,7,1,nut);r(x+3,y+6,4,1,nut);r(x+4,y-1,4,2,cream)}
    }
    panel(17,85,104,8);panel(19,92,27,21)
    for(let j=0;j<2;j++){panel(20,92+10*j,25,10);b(29,96+j*10,7,3,honey)}
    panel(100,92,12,23)
    books(20,84,5)
    b(44,65,34,19,ink);r(46,67,30,14,'#5696b2');r(46,71,30,10,'#94d1d2')
    r(48,68,5,2,milk);r(60,72,11,7,cream);r(58,71,15,2,nut);r(62,69,5,2,red);r(64,76,3,3,brown)
    for(let x of [49,52,72]){r(x,75,1,5,nut);oval(x-2,73,5,5,honey)}
    r(46,79,30,2,mint);b(41,83,40,3,'#acc6b9');b(82,76,8,9,cream);r(84,78,4,4,teal)
    b(92,68,10,17,ink);r(93,70,8,12,'#88d4ce');r(94,71,6,4,milk);r(95,77,4,2,coral);r(96,83,2,1,cream)
    // Rolling study chair.
    oval(45,112,40,9,shadow);r(61,105,5,14,ink);r(52,116,23,3,ink)
    for(let x of [51,62,73])z(x,117,5,4,ink)
    z(50,101,29,10,ink,2);z(51,102,27,7,'#418179',2);z(51,90,27,16,ink,2);z(52,91,25,14,teal,2);r(54,92,20,2,mint)
    ginkgo(64,99,1,cream,honey)
    // Staggered ladder, reached from in front of the desk.
    for(let y=48;y<121;y+=10){let x=112-Math.floor((y-48)/7);panel(x,y,20,5)}
    for(let x of [111,129]){line(x,40,x-11,119,ink,5);line(x+1,41,x-10,118,oak,3);line(x+1,41,x-10,118,honey)}
  }
  function windowView(){
    const dark=night(),rain=api.weather==='雨',sunset=s.time>1000
    b(159,7,90,77,nut);r(162,9,84,72,dark?'#423a73':rain?'#7994aa':sunset?'#f09768':'#72cde5')
    r(162,23,84,55,dark?'#605081':rain?'#adbdc8':sunset?'#ffc274':'#b8edef')
    if(dark){
      for(let i=0;i<33;i++)r(164+R(80),10+R(25),1,1,milk)
      if(!rain){oval(210,13,10,10,cream);oval(213,12,9,9,'#423a73')}
    }else for(let i=0;i<5;i++){let x=164+R(57),y=14+R(16);r(x,y,22,2,milk);r(x+5,y-2,8,3,milk)}
    // A distant roof and the golden trees along the path outside.
    for(let i=0;i<3;i++){
      let x=163+i*27,y=i===1?32:40
      r(x,y,28,29,'#c78362');r(x+1,y+2,26,28,'#ffe1a7');r(x,y,28,4,'#40717a')
      for(let j=0;j<3;j++)for(let k=0;k<4;k++){let u=x+3+k*6,v=y+5+j*7;r(u,v,4,6,milk);r(u,v,3,5,dark&&R(2)?honey:blue)}
    }
    for(let x of [168,175,191,225,239,242]){
      let y=R(22)+36;r(x,y,3,82-y,nut)
      line(x,y+24,x-6,y+3,brown,2)
      for(let j=0;j<22;j++){
        const u=Math.max(162,Math.min(235,x-13+R(22))),v=Math.min(70,y+R(18)-9)
        oval(u,v,11,10,j%2?'#e47d2e':'#e75f39');oval(u,v,10,7,R(3)?gold:honey)
        r(u+1,v+2,4,2,'#fff16c');r(u+5,v,3,2,honey)
      }
    }
    if(dark||rain)r(162,32,84,49,dark?'#302b6388':'#4b65896b')
    for(let x of [162,189,216,243])panel(x,8,4,74)
    panel(161,30,86,4);panel(161,56,86,4);panel(155,80,98,6);panel(157,7,94,4)
    r(166,11,77,67,'#fdfde31a')
    // Radiator and a little succulent on each corner of the sill.
    b(171,87,64,19,'#a36e55')
    for(let i=0;i<10;i++){let x=173+i*6;b(x,88,5,17,'#e6ab77',nut);r(x+1,89,2,15,'#ffdda4')}
    plant(174,82);plant(234,82,.8,teal)
    if(s.flowers>0)for(let i=0;i<3;i++){let u=168+i*6,y=58+i%2*3;line(174,75,u,y,green);oval(u-3,y-5,7,7,[red,coral,honey][i]);r(u-2,y-4,2,2,cream)}
    // Brass reading lamp, with a special pressed ginkgo lampshade.
    oval(134,107,29,9,shadow);oval(137,106,22,8,ink);oval(138,105,20,6,nut);oval(140,105,16,4,gold)
    b(146,55,5,54,oak);r(147,56,1,51,cream)
    for(let j=0;j<18;j++){let d=Math.floor(j/3);r(140-d,48+j,17+2*d,1,ink);if(j>0&&j<17)r(141-d,48+j,15+2*d,1,lamp()?honey:'#d08355')}
    r(138,63,21,2,lamp()?milk:gold);r(155,66,1,8,ink);diamond(155,74,1,honey)
    if(has('lamp'))ginkgo(148,58,1,'#fffacf','#e6812f')
    if(has('press')){
      panel(135,12,20,27);b(137,14,16,22,cream)
      line(145,19,145,33,green);line(145,31,140,25,teal,2);line(145,32,149,26,teal,2);oval(141,18,8,7,red);r(142,17,2,5,coral);r(146,17,2,5,coral)
    }else{oval(135,17,20,20,ink);oval(136,18,18,18,oak);oval(138,20,14,14,cream);line(145,27,145,22,ink);line(145,27,149,29,ink)}
  }
  function cupboard(){
    r(252,104,109,11,shadow);panel(308,10,50,101);panel(306,8,54,6);panel(311,15,44,74)
    b(313,17,20,69,'#6c4243');r(314,23,18,2,gold)
    for(let i=2;i>=0;i--){
      let x=315+i*5,y=24+i*3
      line(x+4,24,x+4,y+3,honey);line(x,y+5,x+4,y+3,honey);line(x+4,y+3,x+8,y+5,honey)
      z(x,y+6,9,32,ink,2);r(x+1,y+7,7,29,[red,teal,blue][i]);r(x+2,y+8,3,26,[coral,mint,'#81bed2'][i]);r(x+1,y+28,7,2,cream)
    }
    books(315,83,4);panel(333,15,22,75);b(336,19,16,60,'#74a3b4');r(337,20,13,36,'#a3d8d3')
    for(let i=0;i<12;i++){r(337+i,37-i,2,8,'#d9ebc7');r(337+i,49-i,2,2,'#e8f0ce')}
    b(333,60,4,7,honey);panel(311,89,44,19);panel(313,91,40,7);panel(313,99,40,7)
    for(let y of [93,101])b(329,y,8,3,honey)
    // Wall racks, books, pins, tapes and console.
    b(252,8,53,45,'#bf7955');b(254,10,49,41,'#774348')
    for(let y of [27,47])panel(252,y,53,5)
    books(255,26,7);books(277,46,6)
    b(285,14,16,13,teal);r(286,15,14,2,mint);b(290,18,7,5,cream)
    picture(258,33,1);vine(300,3,26)
    b(253,84,51,27,'#663947');panel(251,83,56,6);panel(252,105,54,7)
    panel(254,90,19,15);b(260,95,7,4,cream)
    books(276,104,6)
    z(255,56,42,28,ink,3);z(256,57,40,25,'#e9a556',2);b(258,59,31,21,ink)
    r(259,60,29,19,'#634e80');r(259,66,29,12,'#9270a4')
    r(259,75,29,4,green);r(259,74,29,2,mint);r(264,64,6,2,milk);r(279,67,7,2,milk)
    for(let y of [62,68]){oval(290,y,5,5,brown);r(291,y,2,2,honey)}
    for(let j=0;j<3;j++)r(290,74+j*2,5,1,nut)
    b(297,66,7,17,teal);r(298,68,5,4,mint);r(299,75,3,1,milk)
    line(297,82,297,96,ink);line(297,96,286,103,ink)
    oval(268,106,32,8,shadow)
    z(273,101,20,10,ink,2);z(274,102,18,8,cream,2);r(278,103,2,6,ink);r(276,105,6,2,ink);z(286,103,4,4,red);r(284,107,2,2,teal)
  }
  function shelves(){
    r(8,145,46,49,shadow)
    panel(6,130,41,59)
    for(let j=0;j<3;j++){
      let y=133+j*17
      b(8,y,37,17,'#7d4445');books(10,y+14,j===2?4:8)
      if(j===2){b(27,y+4,16,11,mint);r(28,y+5,14,2,teal);b(32,y+8,6,4,cream)}
      panel(7,y+14,39,4)
    }
    panel(5,125,44,6);plant(16,128,.8)
    // Flip-calendar, class timetable.
    b(25,111,21,17,cream);r(26,112,19,4,red);r(28,110,2,4,ink);r(40,110,2,4,ink)
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)r(28+i*3,117+j*3,2,2,(s.day-1)%5===i?red:nut)
    plant(29,227,1.8,teal);books(45,228,4)
    // Low table and two picnic cushions.
    for(let x of [303,328]){
      z(x,198,25,20,shadow,4);z(x,197,24,18,ink,3);z(x+1,198,22,15,red,3);z(x+3,199,18,12,coral,2)
      ginkgo(x+11,206,1,cream,honey)
    }
    oval(282,163,74,36,shadow)
    for(let x of [292,338])panel(x,178,7,21)
    panel(287,158,63,30);panel(287,184,63,7);r(289,161,59,23,'#e59a58')
    b(289,160,58,23,'#f2b96a',nut);b(292,162,52,19,'#b85e49',cream)
    if(s.packed){
      b(296,157,32,22,ink);b(297,158,30,20,'#ffe7ac',red)
      r(300,161,12,14,milk)
      for(let j=0;j<25;j++)r(300+R(10),161+R(13),2,1,j%3?cream:honey)
      oval(304,166,5,5,red)
      for(let j=0;j<34;j++)r(314+R(9),161+R(11),3,3,[honey,teal,mint,red,coral][R(5)])
      r(299,158,26,1,milk)
    }else{
      b(297,160,15,19,ink);r(299,162,11,13,'#76c7c3');r(300,163,9,3,milk);r(300,168,6,2,teal);r(302,172,7,2,cream);r(303,176,3,1,gold)
      b(314,164,14,13,honey);r(315,165,12,11,cream);r(317,168,8,1,nut);r(317,171,5,1,nut);line(315,176,324,162,red,2)
    }
    oval(329,164,15,12,brown);oval(330,162,13,12,milk);oval(331,161,11,9,cream);oval(332,162,9,6,nut);r(334,163,3,1,honey)
    plant(349,230,1.35)
    if(has('cat')){
      oval(70,178,47,25,ink);oval(71,178,45,23,teal);oval(73,179,41,20,mint);oval(76,181,35,16,teal)
      for(let i=0;i<10;i++)r(79+3*i,198,1,2,cream)
    }
  }
  function base(ctx){
    c=ctx;seq=18499
    paintFloor();loft();windowView();cupboard();shelves()
  }
  function cat(t){
    const petted=t-petAt<2.3
    c.save();c.translate(93,189)
    oval(-15,-1,33,9,shadow)
    const sw=Math.round(Math.sin(t*3)*3)
    line(9,2,18,-5+sw,ink,5);line(10,2,18,-5+sw,oak,3);r(18,-5+sw,3,3,cream)
    let h=(Math.sin(t*2)>0?1:0)+(petted?4:0)
    oval(-9,-9-h,23,15+h,ink);oval(-8,-8-h,21,13+h,oak);oval(-7,-8-h,17,11+h,gold)
    for(let j=0;j<3;j++)r(1+j*3,-8-h,2,5-j,nut)
    for(let x of [-10,-3,7]){z(x,1,6,5,ink);z(x+1,1,4,4,cream)}
    c.translate(0,-h)
    for(let x of [-15,-5]){z(x,-16,6,8,ink);r(x+1,-15,4,6,oak);r(x+2,-14,2,4,coral)}
    z(-16,-13,18,15,ink,3);z(-15,-12,16,13,gold,3);oval(-14,-7,14,8,cream)
    for(let x of [-12,-5]){if(petted||t%5<.25)r(x,-7,3,1,ink);else r(x,-8,2,3,ink)}
    r(-8,-5,2,1,brown);r(-11,-11,2,2,nut);r(-8,-12,2,4,nut);r(-5,-11,2,2,nut)
    for(let y of [-5,-3]){r(-18,y,5,1,brown);r(-1,y,5,1,brown)}
    if(petted){
      c.translate(-9,-21-Math.round((t-petAt)*6))
      for(let j=0;j<3;j++)r(-4+j,-1+j,9-2*j,2,red)
      z(-4,-4,4,5,red);z(1,-4,4,5,red);r(-3,-3,2,1,milk);r(-1,3,3,1,red);r(0,4,1,1,red)
    }
    c.restore()
  }
  function weather(t){
    const rain=api.weather==='雨',wind=api.weather==='风'
    c.save();c.beginPath();c.rect(166,11,77,69);c.clip()
    if(rain){
      for(let i=0;i<48;i++){
        let y=(i*67+t*(29+i%6*5))%82+6,x=165+(i*197)%79
        line(x,y,x-1,y+3,'#d8ffff91')
      }
    }else{
      for(let i=0;i<(wind?12:5);i++){
        let y=(t*(wind?16:8)+i*13)%80+5,x=166+(140+i*27+Math.sin(t*2+i)*9+t*(wind?30:3))%80
        r(x,y,2,2,honey);r(x+1,y-1,2,1,cream)
      }
    }
    c.restore()
    for(let side of [1,-1]){
      c.save()
      c.translate(side===1?155:253,0);c.scale(side,1)
      for(let i=0;i<70;i++){
        let shape=Math.floor(5*Math.sin(i/25)),dx=Math.floor((1-curtain)*shape),w=17-dx+Math.round(32*curtain)
        const y=10+i,shift=Math.round(i/70*(wind?2:1)*Math.sin(t*2+side))
        r(shift,y,w,1,green);r(shift+1,y,w-3,1,teal)
        for(let k=3;k<w-2;k+=7){
          r(shift+k,y,2,1,'#6cb48c')
          if((i+Math.floor(k/7)*7)%17===0)r(shift+k,y,2,2,cream)
        }
        if(i>62&&i<66)r(shift+1,y,w-2,1,mint)
      }
      if(curtain<.15){b(-2,46,15,5,gold);r(0,47,10,1,cream)}
      c.restore()
    }
  }
  function sunlight(t){
    if(night())r(0,0,368,240,'#29204b86')
    else if(api.weather==='雨')r(0,0,368,240,'#34447536')
    else if(s.time>1000)r(0,0,368,240,'#ff782228')
    if(curtain>0){c.save();c.globalAlpha=.17*curtain;r(0,0,368,240,'#3c1d50');c.restore()}
    if(!night()&&api.weather!=='雨'&&curtain<1){
      let slope=Math.max(-.57,Math.min(.56,(s.time-751)/520))
      c.save()
      c.globalAlpha=1-curtain
      for(let y=13;y<240;y++){
        const x=169+(y-13)*slope
        if(y<109){
          r(x,y,19,1,'#fffe9b19');r(x+23,y,22,1,'#ffffa71b');r(x+49,y,14,1,'#ffffbb1a')
        }else{
          let dy=y-109
          let u=x-5-dy*.16,w=22+dy*.09
          if(dy%42<38){r(u,y,w,1,'#fff6a64a');r(u+w+4,y,w+2,1,'#ffffb450');r(u+w*2+10,y,w-4,1,'#fff9ae49')}
        }
      }
      light(203,49,90,90,'#ffeb84',.17)
      for(let j=0;j<22;j++){
        let y=82+(j*73+t*(j%3+1))%133
        let x=174+Math.sin(t*.7+3*j)*6+j*17%58+(y-13)*slope
        r(x,y,j%4===0?2:1,1,'#fff9b994')
      }
      c.restore()
    }
    if(lamp()){
      light(148,63,88,98,'#ffac34',.3);light(148,70,32,47,'#ffcc4b',.32);r(138,63,21,2,milk)
      if(has('lamp')){ginkgo(147,57,1,milk,honey);light(147,56,54,54,'#ffd63e',.2)}
    }
    if(now-twinkleAt<.4)light(148,67,40,49,'#ffd63e',(.4-(now-twinkleAt))*.5)
    if(night()||curtain>.5){
      light(272,68,50,49,'#8eb8ed',.22);light(61,75,46,48,'#7be8db',.28)
      for(let i=0;i<12;i++){
        let x=28+8*i,y=11+Math.round(4*Math.sin(i*Math.PI/11))
        light(x,y,11,11,'#ffb741',.46+Math.sin(i+t*3)*.09);r(x-1,y,2,2,milk)
      }
    }
  }
  function climbingFrame(t,p){
    const a=t-climbing.at,step=1+(Math.floor(a*17)%4)
    if(a<.18){
      const f=a/.18
      window.paintHero(c,p.x+(110-p.x)*f,p.y+(121-p.y)*f,s.style,'right',step)
    }else if(a<.57){
      const f=(a-.18)/.39
      window.paintHero(c,110+10*f,121-79*f,s.style,'up',step)
    }else if(a<.78){
      const f=(a-.57)/.21
      window.paintHero(c,120-72*f,42-6*Math.sin(f*Math.PI),s.style,'left',step)
    }else{
      c.save()
      c.beginPath();c.rect(28,10,38,24);c.clip()
      window.paintHero(c,47,44,s.style,'right',0)
      c.restore()
      z(50,26,47,10,teal,2);r(51,27,44,2,mint);r(52,26,4,10,honey)
      if(climbing.key==='scroll'){
        b(57,13,9,14,ink);r(58,14,7,10,'#69dfd6');r(59,15,5,2,milk)
        r(59,19+Math.floor(a*12)%3,4,1,cream);light(55,18,16,15,'#8ffdeb',.4)
      }else{
        for(let i=0;i<2;i++){
          const x=59+7*i,y=16+4*i-Math.round((a-.78)*13)
          r(x,y,5,1,milk);line(x,y+4,x+4,y,milk);r(x,y+4,5,1,milk)
        }
      }
    }
  }
  function render(ctx,t,p){
    now=t
    const key=[api.weather,night(),s.time>1000,lamp(),s.day,s.packed,s.photos?.length,s.flowers,(s.decor||[]).join()].join('|')
    if(!cached&&typeof document!=='undefined'){
      cached=document.createElement('canvas');cached.width=368;cached.height=240
    }else if(!cached&&typeof OffscreenCanvas!=='undefined')cached=new OffscreenCanvas(368,240)
    if(cached){
      if(lastKey!==key){base(cached.getContext('2d'));lastKey=key}
      ctx.drawImage(cached,0,0)
    }else base(ctx)
    c=ctx
    const k=Math.min(1,(t-drapeAt)/.44)
    curtain=startDrape+((s.dormCurtain?1:0)-startDrape)*(k*k*(3-2*k))
    weather(t)
    // A tiny platformer looping on the console, tea and lunch steam.
    const x=261+Math.floor(t*8)%21,y=70-Math.max(0,Math.round(Math.sin(t*2.4)*5))
    r(x,y,4,4,red);r(x,y-1,4,2,honey);r(x+2,y,1,1,ink)
    for(let x of [86,336,...(s.packed?[306,319]:[])]){
      let y=x<100?74:158
      for(let j=0;j<3;j++)r(x+Math.sin(j+t*3)*2,y-(t*5+j*4)%12,2,3,'#ffffdf83')
    }
    if(climbing)climbingFrame(t,p)
    else if(p.y<183)window.paintHero(c,p.x,p.y,s.style,p.dir,p.frame)
    cat(t)
    if(!climbing&&p.y>=183)window.paintHero(c,p.x,p.y,s.style,p.dir,p.frame)
    sunlight(t)
  }
  return {title,spawn:[183,164],solid,render,spots,help,locked:()=>!!climbing}
}
