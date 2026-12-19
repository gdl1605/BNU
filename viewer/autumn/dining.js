// 京师秋日 · 食堂。窗口各有一支队伍，午间的座位随客流轮换。
const counters=[
 {x:64,name:'菜包',cost:0,power:22,deep:'#356557',mid:'#4e9980',light:'#9bd3a4'},
 {x:158,name:'番茄面',cost:3,power:36,deep:'#973c33',mid:'#da5940',light:'#ffad54'},
 {x:252,name:'铁板饭',cost:5,power:48,deep:'#375178',mid:'#4d7d9e',light:'#90cbd2'}
]
const tables=[53,125,243,315]
const dark='#4c3039',nut='#834536',wood='#bb6a40',amber='#eda14d',gold='#ffcf62',butter='#fff1b8',white='#fffbe9'
const clamp=(n,m,M)=>Math.max(m,Math.min(M,n))
const hit=(x,y,a,b,w,h)=>x>=a&&x<a+w&&y>=b&&y<b+h
const within=(p,x,y,r)=>!!p&&Math.hypot(p.x-x,p.y-y)<=r

// Native pixel primitives, shared by the baked dining hall and the foreground.
function painter(c){
 const f=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function box(x,y,w,h,color,edge=dark){f(x,y,w,h,edge);f(x+1,y+1,w-2,h-2,color)}
 function oval(x,y,w,h,color){
  for(let i=0;i<h;i++){let v=Math.round(w*(1-Math.sqrt(1-((i+.5)*2/h-1)**2))/2);f(x+v,y+i,w-2*v,1,color)}
 }
 function text(msg,x,y,px,color){
  c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold '+px+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';c.fillStyle=color;c.fillText(msg,Math.round(x),Math.round(y));c.restore()
 }
 function tile(x,y,w,h,color,edge=dark){
  f(x+2,y,w-4,h,edge);f(x,y+2,w,h-4,edge);f(x+1,y+1,w-2,h-2,edge)
  f(x+2,y+1,w-4,h-2,color);f(x+1,y+2,w-2,h-4,color)
 }
 function student(n,x,y,d='up',scale=.75,step=0){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);window.paintHero(c,0,0,n,d,step);c.restore()
 }
 function dish(x,y,i=0){
  oval(x-9,y-2,19,6,'#542d3666')
  oval(x-8,y-5,17,8,dark);oval(x-7,y-5,15,7,'#89b4b2');oval(x-7,y-6,15,6,white)
  if(i===0){
   for(let dx of [-5,1,-2]){let h=dx===-2?0:-2;oval(x+dx,y-6+h,6,5,'#de9752');oval(x+dx,y-7+h,6,5,butter);f(x+dx+1,y-7+h,2,2,white);f(x+dx+3,y-6+h,1,1,'#d79155')}
   f(x-6,y-2,2,1,'#5c9044');f(x+4,y-3,2,2,'#92ae3a')
  }else{
   oval(x-6,y-5,13,4,i===1?'#d84b28':'#975330')
   oval(x-4,y-7,9,5,i===1?'#ffd45b':butter)
   f(x-5,y-4,3,1,'#fc9c33');f(x-1,y-5,3,1,'#ec932c');f(x+2,y-4,2,1,'#e8a644')
   f(x+3,y-6,3,3,i===1?'#e84632':'#8f4229');f(x-4,y-7,2,2,'#62993b');f(x-6,y-5,3,2,'#9abe51');f(x,y-6,2,2,white)
   f(x-5,y,11,1,i===1?'#d56041':'#384767')
  }
 }
 function steam(x,y,t){
  for(let j=0;j<3;j++){let h=(t*8+j*3.7)%11;f(x+j*3+Math.sin(h*.58+j),y-h,1,2,h<6?'#fffadaac':'#fffaf16e')}
 }
 return {f,box,oval,text,tile,student,dish,steam}
}

function background(c,night){
 const {f,box,oval,text,tile,dish}=painter(c)
 let seed=9725
 const rnd=n=>Math.floor(((seed=(1664525*seed+1013904223)>>>0)/4294967296)*n)
 const trim='#ad6344',glass='#305464',linen='#fff1c6'
 function plant(x,y){
  oval(x-10,y-2,22,5,'#682e3b44')
  for(let j=0;j<13;j++){
   let a=x+rnd(15)-7,b=y-rnd(16)-10
   f(a,b,1,y-4-b,'#38604b');oval(a-3,b-4,7,8,'#2f5e48');oval(a-3,b-4,6,6,j%2?'#5b933f':'#759b3d')
   f(a-2,b-3,3,2,'#abd059');f(a-1,b-3,1,6,'#486c36')
  }
  box(x-6,y-9,13,10,'#cb5a34');f(x-5,y-7,8,6,'#e9944b');f(x-4,y-5,2,3,'#ffc666')
  box(x-8,y-11,17,4,'#b95336');f(x-7,y-10,14,1,'#ffb666')
 }
 function light(x,y){
  f(x,0,2,y,dark);box(x-3,y-3,8,4,nut)
  f(x-6,y,14,8,dark);f(x-8,y+2,18,4,dark);f(x-5,y+1,12,6,amber);f(x-7,y+3,16,2,amber)
  f(x-3,y+1,8,6,butter);f(x-1,y+2,4,5,white);f(x-2,y+8,6,2,wood);f(x,y+10,2,2,dark)
  oval(x-14,y-5,30,18,'#ffcb5040')
 }
 // Windowed side aisles. Floor pattern keeps all usable tiles bright and quiet.
 f(0,0,368,240,'#713d39')
 f(4,3,360,72,'#ffe0a6')
 for(let y=3;y<79;y+=8){
  f(4,y,360,1,'#d09863')
  for(let x=5+(y%16===3?0:7);x<362;x+=14)f(x,y,1,8,'#d29c65')
 }
 for(let x of [3,300]){
  const w=x===3?20:65
  box(x,8,w,60,trim);box(x+2,10,w-4,54,night?'#494e7e':'#83cde0')
  f(x+3,27,w-6,36,night?'#8c7492':'#def4df')
  for(let i=3;i<w-5;i+=3)f(x+i,12+rnd(16),2,1,night?butter:white)
  for(let i=3;i<w-4;i++){
   let y=36+rnd(6);f(x+i,y,1,53-y,night?'#7d514c':'#f6ad37')
   f(x+i,y+3+rnd(4),1,2,night?'#db8144':'#ffde50')
  }
  for(let i=12;i<w-5;i+=15)f(x+i,11,2,52,'#ab6346')
  for(let yy of [19,47,59]){f(x+2,yy,w-4,3,nut);f(x+3,yy,w-6,1,butter)}
  f(x+1,65,w-2,2,'#f7cb7a')
 }
 for(let x=3;x<365;x+=6){f(x,65,6,9,'#824034');f(x+1,66,5,8,'#b55b37');f(x+1,67,1,7,amber)}
 f(4,74,360,162,'#c08659')
 for(let j=0;j<11;j++)for(let k=0;k<18;k++){
  let x=k*20+4,y=j*15+74
  f(x,y,19,14,['#eeb876','#f2be80','#ecb477','#edb576'][rnd(4)])
  f(x,y,19,1,'#ffdc97');f(x,y,1,14,'#fdd08c')
  for(let i=0;i<5;i++)f(x+2+rnd(14),y+2+rnd(10),2,1,rnd(2)?'#d8975e66':'#ffe1a873')
 }
 f(4,74,360,7,'#8141423e')
 for(let x of [2,360]){
  f(x,73,6,160,'#733d37');f(x+2,73,3,160,'#bd6845')
  for(let j=0;j<11;j++)f(x+2,73+j*15,3,1,amber)
 }
 if(!night)for(let i=0;i<143;i++){
  let x=351-Math.floor(i*.53)
  f(x-26,75+i,28,1,'#fff4b642');f(x-33,75+i,4,1,'#ffe7a837')
 }
 // Three kitchen windows. Each tray tells its own story before ordering.
 counters.forEach(({x,name,cost,power,deep,mid,light},i)=>{
  box(x-41,4,83,73,deep);f(x-39,7,79,65,mid)
  for(let dx of [-38,35]){f(x+dx,9,4,65,nut);f(x+dx+1,11,2,63,amber)}
  box(x-35,19,71,43,'#663a3a')
  f(x-34,21,69,13,'#a6674d');f(x-34,33,69,3,dark)
  for(let j=0;j<7;j++){
   let u=x-32+j*9;let y=24+rnd(4)
   box(u,y,7,34-y,['#ea8f50','#c1d8c4','#afcb72','#eff2cb'][rnd(4)])
   f(u+1,y-1,5,1,amber);f(u+2,y+2,3,2,creamColor(i))
  }
  for(let j=0;j<5;j++){
   let u=x-30+12*j;box(u,39,9,14,'#835041');f(u+1,40,7,2,'#c9864b')
  }
  // Cook, apron, paper cap and a warm rising counter.
  let fx=x-2+i*2
  tile(fx-10,43,21,15,'#fff4d8');f(fx-5,45,11,10,mid)
  box(fx-7,32,15,13,'#ffd098');f(fx-6,34,13,4,dark);f(fx-6,36,2,5,dark)
  for(let dx of [-3,3]){f(fx+dx,38,1,3,dark);f(fx+dx-1,41,2,1,'#e58864')}
  f(fx-1,42,3,1,'#a44b41')
  for(let dx of [-5,0,5]){oval(fx+dx-4,26+(dx?1:0),9,7,white)}
  box(fx-7,32,15,3,linen);f(fx-6,32,13,1,white)
  for(let sign of [-1,1]){tile(fx+sign*9-3,45,7,7,'#f3d7a8');f(fx+sign*9-2,50,5,2,'#ffc58a')}
  box(x-40,51,81,24,'#aa623e')
  f(x-39,52,79,9,'#eeb165');f(x-39,53,79,1,butter)
  for(let dx=-36;dx<35;dx+=6){f(x+dx,63,5,10,'#d8844b');f(x+dx,63,1,9,'#f5a853')}
  box(x-40,59,81,4,nut);f(x-39,60,79,1,butter)
  for(let j=-1;j<=1;j++)dish(x+j*22,57,i)
  // Wooden price sign and smaller stamina note
  tile(x-38,3,77,20,deep)
  f(x-35,5,71,1,light);f(x-35,20,71,1,light)
  text(name,x-14,12,11,white);text(cost?cost+' 元':'免费',x+19,13,9,'#ffe290')
  tile(x+12,62,26,13,deep);text('+'+power,x+25,68,10,butter)
  for(let j=-3;j<=3;j++){
   f(x+j*10-4,21,10,3,j%2?linen:light);f(x+j*10-3,24,8,1,j%2?linen:light)
  }
  function creamColor(n){return [butter,'#ffc880','#d6f2e3'][n]}
 })
 for(let x of [17,111,205,299])light(x,9)
 // The self-service takeaway shelf.
 box(308,38,48,38,'#ac6140');box(309,39,46,16,glass)
 text('打包台',332,47,11,white)
 box(307,62,50,19,wood);f(308,63,48,6,'#ffc673')
 f(308,70,48,2,dark);f(309,72,45,1,amber)
 for(let j=0;j<4;j++){box(311,64-2*j,22,4,'#d3e6d3');f(312,65-j*2,20,1,white)}
 box(337,55,9,13,'#46a18a');f(338,56,7,3,white)
 for(let dx of [347,350,353]){f(dx,54-rnd(4),1,10,trim);f(dx,62,1,3,nut)}
 box(345,60,10,8,linen)
 f(313,74,37,4,'#7a3e35');f(327,75,8,1,amber)
 // Floor separators and sidelight.
 for(let x of [17,111,205,299]){
  for(let y=80;y<126;y+=6){f(x-1,y,4,4,'#ea9459');f(x,y,2,3,'#ffedac')}
  oval(x-5,125,12,5,'#72413844');oval(x-3,124,8,3,dark)
  f(x,109,2,17,dark);f(x,109,1,16,amber)
  box(x-2,107,6,6,nut);f(x-1,108,3,3,gold);f(x-1,108,2,1,white)
 }
 for(let x of [16,350]){plant(x,144);plant(x,226)}
 // Sunlit benches with two chairs and a tea pot each.
 for(let [i,x] of tables.entries()){
  oval(x-29,173,64,18,'#8b493e53')
  for(let z of [-24,19]){box(x+z,167,6,18,nut);f(x+z+1,170,2,11,amber)}
  for(let dx of [-17,17]){
   const y=dx<0?155:190
   box(x+dx-8,y-7,17,10,nut);tile(x+dx-10,y-11,21,10,'#39746a')
   f(x+dx-8,y-10,17,2,'#82b68a');f(x+dx-8,y-5,16,1,'#285852')
  }
  tile(x-28,155,57,23,nut);tile(x-28,153,57,21,'#cd7845')
  f(x-26,154,53,2,'#ffdb89');f(x-27,156,55,13,'#eaaa62')
  for(let dx=-23;dx<27;dx+=11)f(x+dx,156,1,13,'#c07a46')
  for(let j=0;j<15;j++)f(x-24+rnd(46),156+rnd(12),2+rnd(6),1,j%2?'#f0c27c':'#de9856')
  f(x-27,169,55,1,'#ffd782');f(x-25,175,51,1,'#b4613f')
  box(x-22,159,19,10,'#985741');dish(x-13,165,i%3)
  box(x+3,153,7,9,'#be593b');f(x+4,152,5,2,butter);f(x+5,156,3,3,white)
  tile(x+11,155,6,7,'#ffecb8');f(x+12,156,4,1,'#936047')
 }
 // Door rug
 for(let x of [5,213]){
  box(x,228,150,10,nut);f(x+1,229,148,3,amber);f(x+2,230,146,1,butter)
  for(let i=0;i<5;i++)f(x+12+i*30,232,1,5,dark)
 }
 box(157,210,54,30,'#b44839');box(160,212,48,28,'#b44839',amber)
 for(let i=0;i<4;i++)f(182-i*2,232-i*2,4+4*i,2,butter)
 text('出 门',184,220,9,white)
 if(night){f(7,71,353,157,'#43295218');for(let x of [17,111,205,299])oval(x-22,0,44,39,'#ffdc6026')}
}

export function diningScene(api){
 const s=api.s,orders=()=>api.orders?.()||[]
 const peak=()=>api.peak&&s.time<780
 const lineLength=i=>peak()?[2,3,4][(i+s.day)%3]:[(s.day+1)%2,1,0][i]
 const solid=(x,y)=>x<17||x>351||y<82||y>225||
  x>302&&y<92||[17,111,205,299].some(a=>hit(x,y,a-8,108,16,23))||
  tables.some(a=>hit(x,y,a-32,156,65,35))||
  (x<30||x>336)&&(y>203||y>=119&&y<=146)
 const spawn=[184,194]
 let bg,now=0,player,queue=null,tray=null,selected=null,stamp=null,serving=false
 const exits=[]
 const trayOpen=()=>!s.meal&&!s.packed
 function seat(i){
  const scale=peak()?5.9:8.7,open=peak()?4.8:8.7
  const phase=now%scale
  const index=(s.day+Math.floor(now/scale))%tables.length
  return {free:peak()?index===i&&phase<open:index!==i,remain:(open-phase)/open}
 }
 function flash(x,y,txt){stamp={x,y,txt,at:now}}
 const inLine=l=>within(player,counters[l.i].x,125,24)
 function ready(l){return l&&l.left===0}
 function trigger(i){
  const j=counters[i]
  if(serving)return
  if(queue?.i===i){
   if(ready(queue))return scoop()
   return api.say('前面还有 '+queue.left+' 人，轮到你时再接。')
  }
  if(!selected&&!trayOpen())return api.say(tray?'先找空座，或到右上角打包。':s.packed?'饭盒已经装好，趁热带回寝室吧。':'今天吃过了，可以帮同学带一份。')
  if(!selected&&s.coins<j.cost)return api.say('校园币不够。左边窗口的菜包免费。')
  if(selected&&!orders().some(o=>o.id===selected.id)){selected=null;return api.say('这份带饭单已经结束。')}
  let n=lineLength(i)
  queue={i,left:n,nextAt:now+.82,miss:0,readyAt:n?Infinity:now,order:selected}
  api.sound()
  if(!n)api.say('轮到你了，橙色指针进绿色区时接餐！')
 }
 function pointer(l){
  // A continuously oscillating ladle. A retry is slower and has a broader target.
  return .5-.5*Math.cos((now-l.readyAt)*(l.miss?2.3:2.9))
 }
 function target(l){return [.4,.58,.5][(s.day+l.i)%3]}
 const zone=l=>l.miss?.26:.18
 async function scoop(){
  const l=queue
  if(serving||!ready(l)||!inLine(l))return
  const j=counters[l.i],gap=Math.abs(pointer(l)-target(l))
  if(gap>zone(l)&&!l.miss){
   l.miss=1;l.readyAt=now
   api.advance(2,0);api.say('勺子划过了！再试一次，绿色区变宽了。')
   return
  }
  const perfect=gap<=.075,ok=gap<=zone(l)
  const minutes=ok?1:5
  const cost=l.order?0:j.cost
  if(!l.order&&(!trayOpen()||s.coins<cost)){
   queue=null
   return api.say('校园卡或餐盒状态变了，请重新选窗口。')
  }
  if(l.order){
   serving=true
   try{
    if(!await api.fulfill(l.order.id)){api.say('同学已经有人帮忙了。');return}
    s.leaves=(s.leaves||0)+1
    api.advance(minutes+3,0);api.sound();api.say('给'+l.order.nick+'带了'+j.name+'，银杏叶 +1。')
    flash(j.x,110,'送达！')
   }finally{queue=null;selected=null;serving=false;api.changed()}
   return
  }
  // A tray is also a valid takeaway: leaving via Esc mid-service won't lose the meal.
  tray={i:l.i,perfect}
  s.packed=true;s.packedPower=j.power+(perfect?5:0);s.coins-=cost
  if(perfect)s.leaves=(s.leaves||0)+1
  queue=null
  api.advance(minutes,0);api.changed();api.sound()
  flash(j.x,107,perfect?'好手感！':ok?'接住了！':'阿姨帮忙')
  api.say((perfect?'稳稳接住，银杏叶 +1！':ok?'接到了！':'阿姨扶了一把，多用 4 分钟。')+'去绿座吃饭或右上角打包。')
 }
 function dine(i){
  if(!tray)return api.say(s.meal?'你已经吃完了。':'先去上方窗口接一份饭。')
  if(!seat(i).free)return api.say('同学刚坐下，再找找绿色座签吧。')
  const gain=Math.max(0,Math.min(100-s.energy,s.packedPower??counters[tray.i].power))
  tray=null;s.packed=false;s.packedPower=null;s.meal=true
  api.advance(18,gain);api.changed();api.sound()
  flash(tables[i],166,'体力 +'+Math.round(gain))
  api.say('坐下来吃完了，体力 +'+Math.round(gain)+'。')
 }
 function pack(){
  if(s.packed){tray=null;api.sound();return api.open('returnHome')}
  return api.say('先到窗口端一盘饭来吧。')
 }
 function carry(){
  if(tray)return api.say('手里已经有一份饭，先找座位或去打包。')
  const list=orders()
  if(!list.length)return api.open('phone')
  const pos=selected?list.findIndex(v=>v.id===selected.id)+1:0
  selected=list[pos]||null
  api.say(selected?'帮'+selected.nick+'带饭，选一个窗口接餐。':'轮到给自己打饭了。')
 }
 function spots(){
  const v=counters.map(({x,name},i)=>{
   const line=queue?.i===i?queue:null
   return {id:'window'+i,x,y:125,range:23,box:[x-41,2,82,133],hideDot:true,
    label:line?ready(line)?'接餐！':'排队 · '+line.left+' 人':(selected?'帮带':'排队')+' · '+name,
    run:()=>trigger(i)}
  })
  v.push({id:'pack',x:332,y:106,range:21,label:s.packed?'打包回寝':'打包台',box:[305,37,54,77],hideDot:true,run:pack})
  if(tray)tables.forEach((x,i)=>v.push({id:'seat'+i,x:x+15,y:199,range:19,label:seat(i).free?'坐下吃饭':'有人了',box:[x-29,143,58,56],hideDot:true,run:()=>dine(i)}))
  v.push({id:'exit',x:184,y:221,range:18,box:[155,211,58,29],label:tray?'带走餐盘':'出门',hideDot:true,run:()=>{if(tray)api.say('已自动打包，回寝室吃饭。');api.exit()}})
  return v
 }
 function tools(){
  if(queue)return [
   {key:'1',icon:'food',label:ready(queue)?'接餐！':'等候 '+queue.left+' 人',active:ready(queue),disabled:!ready(queue),run:scoop},
   {key:'2',icon:'walk',label:'离队',run:()=>{queue=null;api.say('已离队，换个窗口看看。')}}
  ]
  if(tray)return [{key:'1',icon:'food',label:'找座位',run:()=>api.say('桌前绿座能坐，绿条耗尽后换人。')},{key:'2',icon:'bag',label:'打包台',run:()=>api.say('打包台在右上角。点它就能带走。')}]
  return [
   {key:'1',icon:'phone',label:'手机',run:()=>api.open('phone')},
   ...(orders().length?[{key:'2',icon:'group',label:selected?'换单 / 取消':'帮带饭 ×'+orders().length,active:!!selected,run:carry}]:[]),
   ...(s.packed?[{key:'3',icon:'bed',label:'回寝吃饭',run:pack}]:[])
  ]
 }
 function help(){
  if(serving)return '准备饭盒，正在送出…'
  if(queue){
   if(!ready(queue))return '前面的人陆续取餐，留在金色脚印旁。离开就要重排。'
   return '橙色指针进入绿色区，按 E 或点接餐！正中多得一片银杏叶。'
  }
  if(tray)return '绿座可以坐，绿条耗尽会被占。右上角打包带走，离开也会自动装盒。'
  if(selected)return '给'+selected.nick+'带饭，选一个窗口接餐。下方按键可切换或取消。'
  if(s.packed)return '饭盒已经放进背包，趁热带回寝室吧。'
  if(s.meal)return orders().length?'还有同学等着带饭。选「帮带饭」再去窗口。':'吃饱了。可以从下方门垫离开。'
  return (peak()?'午高峰，':'')+'点上方窗口选队。牌上是价格和体力，左边菜包免费。'
 }
 function render(c,t,p){
  now=t;player=p
  if(!bg&&typeof document!=='undefined'){
   bg=document.createElement('canvas');bg.width=368;bg.height=240
   background(bg.getContext('2d'),s.time>=1110)
  }
  c.imageSmoothingEnabled=false
  if(bg)c.drawImage(bg,0,0);else background(c,s.time>=1110)
  const {f,oval,tile,text,student,dish,steam}=painter(c)
  if(!serving&&selected&&!orders().some(o=>o.id===selected.id)){selected=null;queue=null;api.say('这份带饭单刚结束，可以选别的单。')}
  if(queue&&!serving){
   if(!inLine(queue)){queue=null;api.say('你走出了队伍。')}
   else if(queue.left&&now>=queue.nextAt){
    exits.push({at:now,x:counters[queue.i].x-23,style:(queue.i+2+s.day)%6});queue.left--;queue.nextAt=now+.82
    api.advance(peak()?4:2,0)
    if(!queue.left){queue.readyAt=now;api.sound()}
   }
  }
  for(let [i,j] of counters.entries()){
   let x=j.x,l=queue?.i===i?queue:null,n=l?l.left:lineLength(i)
   let phase=l?1-clamp((l.nextAt-now)/.82,0,1):0
   let active=!!l||within(p,x,125,23)
   f(x-26,78,52,56,active?'#fff28154':'#ffdf9260')
   for(let side of [-1,1])for(let y=81;y<133;y+=7)f(x+side*28,y,2,4,active?'#ffffc2':'#fff4b5a6')
   for(let k=0;k<3;k++)steam(x-25+k*22,46,t+i+k)
   for(let a=0;a<n;a++){
    let shift=l?clamp((phase-.72)*3.6,0,1):0,dx=a===0?-21*shift:0,dy=a?10*shift:0
    student((a*5+i+2+s.day)%6,x+(a%2?-9:4)+dx,84+a*10-dy,dx?'left':'up',.74,shift?2:0)
   }
   if(!active){
    tile(x+14,87,23,14,j.deep);text(n?n+'人':'空',x+25,94,9,white)
    if(!tray&&(trayOpen()||selected)){
     let m=Math.round(Math.sin(t*3+i)*1.5)
     for(let d=0;d<4;d++){f(x-d-1,122+d+m,2*d+3,1,'#9d5838');if(d)f(x-d,122+d+m,2*d+1,1,'#fff3a2')}
     f(x-1,126+m,3,4,'#fff3a2')
    }
   }
   if(l&&n){
    tile(x+16,79,8,51,'#855140');let y=Math.round(47*phase);f(x+18,128-y,4,y,gold)
   }
  }
  // The diner who just got their tray walks to the aisle.
  while(exits.length&&now-exits[0].at>1.05)exits.shift()
  for(let u of exits){
   let age=now-u.at,x=u.x-Math.min(8,Math.round(age*20)),y=84+Math.round(age*57)
   c.save();c.globalAlpha=clamp((1.05-age)*4,0,1)
   student(u.style,x,y,'down',.72,1+Math.floor(age*10)%4)
   f(x-7,y-6,14,2,dark);f(x-6,y-6,12,1,gold);oval(x-5,y-10,10,4,white)
   c.restore()
  }
  const front=()=>{
   for(let [i,x] of tables.entries()){
    const occ=!seat(i).free
    student(i+2,x-14,161,'down',.73)
    // The far seat is tucked behind the tabletop.
    f(x-23,153,19,4,'#ffd889');dish(x-13,165,i%3);steam(x-15,155,t+i)
    if(occ){dish(x+15,168,1);student((i+1)%6,x+16,193,'up',.78)}
    else{
     let open=seat(i);tile(x+4,177,26,15,'#276852','#3e3830')
     text('空',x+17,182,9,'#edffae')
     f(x+7,188,20,2,'#193c3e');f(x+7,188,Math.ceil(open.remain*20),2,'#acfc78')
     if(tray){
      let k=Math.round(Math.sin(now*5)*2)
      for(let a=0;a<4;a++)f(x+12+a,169+a+k,9-2*a,1,'#fefea8')
     }
    }
   }
  }
  const me=()=>{
   window.paintHero(c,p.x,p.y,s.style,p.dir,p.frame)
   if(tray){
    const x=Math.round(p.x)+(p.dir==='left'?-10:p.dir==='right'?10:0),y=Math.round(p.y)-9
    f(x-12,y,25,3,dark);f(x-11,y,23,2,'#ffd074');dish(x,y,tray.i);steam(x-3,y-9,t)
   }
  }
  if(p.y<156){me();front()}else{front();me()}
  if(ready(queue)){
   let l=queue,x=counters[l.i].x
   tile(x-47,24,94,26,dark)
   text('接 餐',x,30,9,butter)
   f(x-40,38,81,7,'#be653a')
   let mid=Math.round(x-40+80*target(l)),r=Math.round(zone(l)*80)
   f(mid-r,38,r*2+1,7,'#79c76c');f(mid-5,38,11,7,'#d5fb91');f(mid,38,1,7,white)
   let k=Math.round(x-40+80*pointer(l))
   for(let a=0;a<4;a++)f(k-4+a,34+a,9-2*a,1,'#ff9e3f')
   f(k-1,37,3,10,dark);f(k,37,1,9,'#fffacc')
  }
  if(stamp&&now-stamp.at<1.6){
   let y=Math.round(stamp.y-8*(now-stamp.at))
   tile(stamp.x-32,y-8,65,15,'#624237');text(stamp.txt,stamp.x,y,10,butter)
  }
 }
 return {title:api.name||'学五食堂',spawn,solid,render,spots,help,tools}
}
