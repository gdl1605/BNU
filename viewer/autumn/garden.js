// 教九东侧的秋季花圃。每块地的操作点在左下角，人物不会挡住正在照料的花。
const colours=['珊瑚红','蜂蜜黄','浅丁香']
const petals=[
  ['#8d3545','#dc4345','#ff7160','#ffb895'],
  ['#a85324','#ee9228','#ffd344','#fff78b'],
  ['#6e426b','#a566ae','#e699df','#ffd8f5']
]
const beds=Array.from({length:6},(_,i)=>[105+(i%3)*79,108+Math.floor(i/3)*61])
const ink='#51313b',nut='#86453a',oak='#bd6f3e',cedar='#d98e4b',sun='#ffd474',cream='#ffefbb',white='#fffae8'
const pine='#275648',green='#438452',leaf='#83bd53',lime='#c5d65e',sea='#327583',aqua='#55bbb6',sky='#b7f1dd'
const rnd=Math.round,pi=Math.PI
function pen(c){
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(rnd(x),rnd(y),rnd(w),rnd(h))}
  const dot=(x,y,col)=>r(x,y,1,1,col)
  const box=(x,y,w,h,col,line=ink)=>{r(x,y,w,h,line);r(x+1,y+1,w-2,h-2,col)}
  const soft=(x,y,w,h,col)=>{r(x+1,y,w-2,h,col);r(x,y+1,w,h-2,col)}
  function oval(x,y,w,h,col){
    for(let j=-h;j<=h;j++){const n=rnd(Math.sqrt(1-j*j/(h*h))*w);r(x-n,y+j,n*2+1,1,col)}
  }
  function line(x,y,u,v,col,k=1){
    const n=Math.max(1,Math.abs(x-u),Math.abs(y-v))
    for(let j=0;j<=n;j++)r(x+(u-x)*j/n,y+(v-y)*j/n,k,k,col)
  }
  function glint(x,y,col=white){r(x-2,y,5,1,col);r(x,y-2,1,5,col)}
  function bulb(x,y){
    soft(x-4,y-4,9,7,nut);soft(x-3,y-5,7,8,oak);r(x-1,y-6,3,7,sun)
    r(x-2,y-3,2,4,cream);r(x,y-7,1,2,leaf);r(x-2,y+2,5,1,nut)
  }
  function tulip(x,y,colour,stage=3,sway=0){
    const [dark,med,pale,lit]=petals[colour]||petals[0]
    const h=[0,4,11,16][stage],a=x+sway,b=y-h
    // A single bulb grows a pair of folded leaves, a closed bud, then an open cup.
    line(x-1,y,a-1,b,pine,3);line(x,y-1,a,b,leaf)
    for(const d of [-1,1]){
      const w=stage===1?5:8,ly=stage===1?4:d<0?7:10
      for(let k=0;k<=w;k++){
        const u=rnd(x+k*d),v=y-rnd(ly*(k/w)**1.65),z=1+rnd(Math.sin(k*pi/w)*(stage===1?2:4))
        r(u,v-z,z>1?2:1,z+2,pine);r(u,v-z,1,z,green);dot(u,v-z,leaf)
        if(k>1&&k<w-1)dot(u,v-z+1,d===1?lime:leaf)
      }
    }
    if(stage===1)return
    if(stage===2){
      soft(a-4,b-6,8,9,dark);soft(a-3,b-7,6,9,med);r(a-2,b-6,3,6,pale);r(a-2,b-5,1,3,lit)
      line(a-4,b-1,a-1,b+3,leaf);line(a+3,b,a,b+3,green);return
    }
    soft(a-7,b-7,14,10,dark);soft(a-5,b+1,10,4,dark);r(a-3,b+4,6,2,pine)
    for(const [dx,dy] of [[-7,-9],[-2,-10],[3,-9]]){
      soft(a+dx,b+dy,5,9,dark);r(a+dx+1,b+dy+1,3,8,pale);r(a+dx+1,b+dy+1,2,2,lit)
    }
    soft(a-6,b-5,12,7,med);r(a-4,b,8,4,med)
    r(a-6,b-6,3,5,pale);r(a-5,b-2,4,4,pale);r(a-3,b,5,3,pale)
    r(a-5,b-5,2,3,lit);r(a-4,b-2,1,2,lit);r(a+4,b-5,2,4,pale);dot(a+2,b+1,dark)
  }
  return {r,dot,box,soft,oval,line,glint,bulb,tulip}
}
function background(c){
  const {r,dot,box,soft,oval,line,glint,bulb,tulip}=pen(c)
  let seed=829
  const rand=n=>Math.floor(((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)*n)
  const pick=a=>a[rand(a.length)]
  // Packed earth, lawn, footpaths, paths of fallen leaves.
  r(0,0,368,240,'#a6c15a')
  for(let i=0;i<340;i++){
    const x=rand(368),y=rand(240),clr=pick(['#acc960','#b5c860','#97b252','#9fbc58','#b9c962'])
    soft(x,y,6+rand(18),4+rand(7),clr)
  }
  for(let i=0;i<1500;i++){
    const x=rand(368),y=rand(240),clr=pick(['#91ac4d','#d1da69','#859e4a','#c3d968'])
    r(x,y,rand(4)+1,1,clr);if(!(i%4)){r(x,y-2,1,2,clr);dot(x+2,y-1,clr)}
  }
  const path=(x,y,w,h)=>{
    soft(x-2,y-2,w+4,h+4,'#d2af65');soft(x-1,y-1,w+2,h+2,'#ffe09b');soft(x,y,w,h,'#f0c77c')
    for(let i=0;i<w*h/28;i++)r(x+rand(w-4),y+rand(h),rand(4)+1,1,pick(['#e8b270','#ffe39e','#f7d58f']))
  }
  path(68,71,230,130);path(26,126,318,16);path(27,187,311,14);path(165,192,38,56)
  for(let i=0;i<7;i++){
    const x=80+i*31;soft(x,75,24,6,'#d6a466');soft(x,74,24,6,'#ffdfa1');r(x+3,74,12,1,cream)
  }
  const shrub=(x,y,size=9)=>{
    oval(x,y,size+1,4,'#59633666');oval(x,y-3,size,6,pine);oval(x,y-5,size-1,6,'#628f43')
    for(let i=0;i<18;i++)r(x-size+2+rand(size*2-5),y-10+rand(8),3,2,pick([leaf,lime,green,'#a9bf4f']))
    r(x-3,y-10,4,1,'#e0e872')
  }
  const crown=(x,y,k,pal)=>{
    for(let j=0;j<6;j++){
      const a=x+rand(k)-k/2,b=y+rand(k)-k/2
      oval(a,b,k,rnd(k*.77),pal[0]);oval(a-1,b-3,k-1,rnd(k*.72),pal[1]);oval(a-2,b-6,k-3,rnd(k*.55),pal[2])
      for(let u=-k+2;u<k;u+=3){
        const v=rnd(Math.sqrt(1-u*u/(k*k))*k*.72)
        r(a+u,b+v-4,2,3,pal[1]);r(a+u-2,b+v-7,3,2,pal[2]);r(a+u-1,b+v-5,2,1,pal[3])
      }
      for(let i=0;i<46;i++){
        const q=a+rand(k*2-6)-k+2,f=b+rand(k)-k*.78
        r(q,f,2+rand(4),1+rand(3),pal[rand(3)+1])
      }
    }
  }
  const yellow=['#ad572b','#e58228','#ffb929','#ffe050'],orange=['#8f3f32','#c95e2b','#ec8332','#ffb646'],dark=['#345144','#486f44','#699243','#98ad4a']
  const tree=(x,y,k,pal)=>{
    oval(x+4,y,k,6,'#54563055')
    for(let d of [-1,1]){line(x-2,y-2,x+d*9,y,nut,3);line(x-2,y-16,x+d*15,y-31,nut,4)}
    r(x-5,y-39,10,39,ink);r(x-4,y-39,7,39,nut);r(x-3,y-31,2,29,cedar);r(x,y-21,1,15,oak)
    crown(x,y-k-17,k,pal);crown(x+6,y-k-30,Math.max(9,k-3),pal)
  }
  function fence(x,y,n){
    box(x,y-9,n*11+5,4,cedar,nut);r(x,y-8,n*11+5,1,sun)
    box(x,y-4,n*11+5,4,oak,nut)
    for(let i=0;i<=n;i++){
      let a=x+i*11;box(a,y-13,5,16,cedar,nut);r(a+1,y-14,3,3,sun);r(a+1,y-11,1,12,cream);dot(a+2,y-7,nut)
    }
  }
  for(let x=-8;x<390;x+=25)crown(x,16,18,pick([dark,orange,yellow]))
  fence(0,68,33)
  for(let i=0;i<6;i++)for(let x of [8,360])shrub(x,75+i*27)
  for(let x=0;x<368;x+=14)shrub(x,63)
  tree(16,81,27,orange);tree(342,81,28,yellow)
  tree(76,72,25,yellow);tree(287,67,19,orange)
  // The brass-framed glasshouse behind the beds.
  const metal='#325659',turq='#4b9388'
  box(113,33,142,36,sea,metal)
  for(let j=0;j<8;j++){
    const x=116+j*17
    box(x,36,17,29,'#78c8b4',metal)
    r(x+1,38,2,19,sky);r(x+2,50,12,1,white)
    for(let k=0;k<13;k++)r(x+1+rand(14),55+rand(8),2,3,pick([green,pine,leaf]))
    for(let k=0;k<4;k++)r(x+2+rand(11),52+rand(7),2,2,pick(['#ff9879',cream,sun]))
    r(x+2,37,1,24,'#dcffe799')
  }
  for(let j=0;j<25;j++){
    const left=125-rnd(j*.63),w=2*(184-left)
    r(left-1,j+11,w+2,1,metal);r(left+1,j+11,w-2,1,j<15?'#87d1bf':'#5fb1a9')
    for(let a=0;a<9;a++){
      const x=rnd(left+a*w/8)
      r(x-1,j+11,2,1,metal);dot(x-1,j+11,cream)
      if(a!==8&&j<15&&j>4)r(x+3,j+11,3,1,sky)
    }
  }
  box(123,9,123,4,cream,metal);box(107,34,155,5,turq,metal);r(108,35,153,1,cream)
  box(110,64,148,6,oak,nut);r(111,65,146,1,sun)
  for(let j=0;j<19;j++){
    const w=1+j*3
    r(184-(w>>1),9+j,w,2,metal)
    if(j>2)r(187-(w>>1),11+j,w-6,1,j<16?sky:cream)
  }
  box(160,28,49,43,turq,metal);box(165,31,39,40,metal);box(168,34,33,36,'#305b54')
  for(let x of [168,185]){
    box(x,35,16,32,aqua,metal);box(x+2,37,12,18,sky,metal)
    r(x+7,38,1,16,turq);r(x+3,45,10,1,turq);r(x+2,57,12,8,turq)
  }
  r(181,56,2,3,sun);r(186,56,2,3,sun);box(159,67,51,4,cedar,nut)
  oval(184,24,10,10,metal);oval(184,24,9,9,sun);oval(184,24,8,8,'#365e50')
  r(183,20,2,11,leaf);line(183,29,179,25,leaf,2);line(184,29,189,25,lime)
  r(180,19,8,5,'#ff6b55');r(181,22,6,3,'#fb6955');for(let x=180;x<188;x+=3)r(x,18,2,3,'#ffc096')
  for(let x of [109,256]){
    box(x-1,37,7,32,turq,metal);r(x,37,1,31,cream);shrub(x,70)
    for(let j=0;j<13;j++)r(x-4+rand(9),36+rand(15),3,2,pick([lime,green,leaf]))
  }
  for(let j=0;j<37;j++){
    const dir=j%2===0?1:-1,a=dir===1?112:256,m=j%17,b=36+Math.abs(9-m)*.2
    r(a+dir*m,b,3,2,j%3===0?lime:green)
    if(j%4===1)r(a+dir*m,b-1,2,2,cream)
  }
  // Seed stall with a striped awning and three varieties on the counter.
  oval(39,117,29,6,'#57483444')
  box(18,86,42,34,oak);box(22,89,34,15,nut)
  for(let x of [20,56])r(x,88,2,29,sun)
  box(14,100,50,8,cedar,nut);r(15,101,48,2,cream)
  for(let i=0;i<3;i++){
    let x=26+13*i
    box(x-5,90,11,13,cream,nut);r(x-4,94,9,6,petals[i][2]);r(x-4,91,9,2,sun)
    r(x-2,96,5,2,petals[i][0])
  }
  for(let j=0;j<14;j++){
    const x=17-rnd(j*.36)
    r(x,72+j,2*(39-x),2,ink)
    for(let i=0;i<7;i++){const a=rnd((78-2*x-2)*i/7),b=rnd((78-2*x-2)*(i+1)/7);r(x+1+a,72+j,b-a,1,i%2?cream:'#e75743')}
  }
  for(let j=0;j<7;j++){let x=12+j*8;r(x,85,7,4,nut);r(x,84,7,3,j%2?cream:'#ef7450')}
  box(17,106,44,12,cedar,nut);r(18,107,42,1,sun);r(20,115,38,1,oak)
  for(let x of [24,53]){r(x,109,3,4,nut);r(x,109,3,2,sun)}
  bulb(39,113)
  // Stone water trough and pump.
  oval(327,117,26,6,'#53472e55')
  for(let j=0;j<9;j++)oval(327,114-j,23,6,j===0?ink:j===8?'#ffdeb0':'#c29575')
  for(let x=308;x<=345;x+=7)r(x,111+Math.floor(2*Math.cos((327-x)*.1)),1,6,nut)
  oval(327,106,22,6,ink);oval(327,106,21,5,cream);oval(327,106,18,4,sea);oval(327,107,17,3,aqua)
  r(314,107,7,1,sky);r(331,109,6,1,sky)
  box(338,80,8,26,turq,metal);box(336,79,12,6,sea,metal)
  r(339,85,2,18,sky);box(324,87,17,6,turq,metal);r(325,88,14,1,sky)
  box(323,90,6,5,sea,metal);r(324,91,1,3,sky)
  line(341,80,351,74,metal,3);box(350,72,5,5,cedar,ink)
  // Field notebook and a resting place beneath the trees.
  for(let x of [27,51])box(x,169,5,12,cedar,nut)
  box(18,150,47,24,oak,nut);box(20,152,43,19,cedar,nut);box(24,154,34,15,cream,nut)
  for(let i=0;i<3;i++){
    const x=28+10*i;r(x+2,161,2,5,green);r(x,159,6,4,petals[i][1]);r(x,157,2,3,petals[i][2]);r(x+4,157,2,3,petals[i][2])
  }
  box(16,147,51,5,sea,metal);r(17,148,49,1,sky)
  for(let x of [310,341])box(x,156,4,23,nut)
  for(let j=0;j<4;j++){box(305,154+j*5,45,5,cedar,nut);r(306,155+j*5,43,1,sun)}
  for(let x of [2,207])fence(x,224,14)
  for(let i=0;i<24;i++)for(const x of [rand(146),222+rand(146)])shrub(x,239-rand(9))
  for(let i=0;i<95;i++){
    const x=rand(368),y=rand(240)
    if(y<72||x>70&&x<298&&y<205)continue
    const k=pick([sun,cream,'#faa33f','#e49827'])
    r(x,y,3,1,k);r(x+1,y-1,2,1,k)
  }
  for(const x of [14,77,151,219,297,352]){
    box(x-5,213,11,10,oak,nut);box(x-7,211,15,4,cedar,nut)
    r(x-5,212,10,1,cream);tulip(x,213,rand(3),2)
  }
  for(let i=0;i<6;i++)for(let side of [-1,1]){
    const x=side>0?355+rand(8):3+rand(9),y=97+i*19
    for(let n=0;n<3;n++){
      const a=x+rand(9)-4,b=y+rand(11)-6
      r(a,b,1,4,green);r(a-1,b-1,3,3,pick([cream,'#ff8748','#ffde62']));dot(a,b,oak)
    }
  }
  glint(120,19);glint(246,22);glint(112,35)
}
function drawBed(p,i,plot,tilled,owner,empty,t,focus){
  const {r,box,soft,dot,glint,tulip,oval,line}=p,[x,y]=beds[i]
  const damp=plot?.watered
  const ground=empty?'#8ca750':damp?'#784238':tilled||plot?'#aa5e3b':'#cd874a'
  const shade=damp?'#472537':tilled||plot?'#7e4136':'#b66d3f'
  soft(x-26,y-10,57,27,'#6c49344d')
  soft(x-28,y-14,56,29,ink);soft(x-27,y-13,54,27,oak)
  r(x-26,y-13,52,1,sun);r(x-26,y+10,52,2,cedar);r(x-26,y+10,52,1,sun)
  soft(x-25,y-11,50,21,shade);soft(x-24,y-10,48,18,ground)
  if(tilled||plot)for(let j=-19;j<=20;j+=8){
    r(x+j,y-9,2,16,shade);r(x+j+2,y-9,1,15,damp?'#935343':'#d78a48')
    r(x+j-1,y+6,2,1,shade)
  }
  for(let j=0;j<34;j++){
    let a=x-22+(j*19+7*i)%43,b=y-8+(j*j*11+7*i+j*5)%15
    r(a,b,1+j%2,1,empty?green:j%2?shade:damp?'#975242':'#f2b465')
    if(!plot&&!tilled&&j%8===0){line(a-2,b-2,a,b,green);line(a+2,b-3,a,b,green);dot(a+2,b-3,lime)}
  }
  for(let a of [-27,22])for(let b of [-15,9]){box(x+a,y+b,5,6,cedar,nut);r(x+a+1,y+b+1,3,1,sun);dot(x+a+2,y+b+3,nut)}
  if(focus){
    for(let d of [-1,1])for(let e of [-1,1]){
      let a=x+30*d,b=y+16*e
      line(a,b,a-6*d,b,white,2);line(a,b,a,b-4*e,white,2)
    }
  }
  if(plot){
    oval(x,y+3,9,3,'#39273760')
    tulip(x,y+3,plot.color,plot.stage,rnd(Math.sin(t*2+i)))
    if(plot.stage===3){let q=Math.floor(t*2+i)%3;glint(x+[11,-11,7][q],y+[-21,-11,-26][q],cream)}
    else if(plot.watered)for(let k=0;k<3;k++){
      const v=(k*1.7+t+i)%3
      if(v<1)glint(x+[13,-14,8][k],y+[2,0,-7][k]-v*3,sky)
    }
  }
  // Tiny signs use colour and shape, so a dry plot reads without an extra HUD label.
  let a=x+18,b=y-13
  r(a-1,b,3,10,nut);box(a-6,b-5,13,11,empty?'#a6976a':owner?cream:'#b4ece0',nut)
  if(plot){
    if(plot.stage===3){r(a-3,b-2,7,4,petals[plot.color][1]);r(a-2,b+2,5,1,petals[plot.color][1]);dot(a,b-2,cream)}
    else if(damp){line(a-3,b,a-1,b+2,pine,2);line(a-1,b+2,a+3,b-2,pine,2)}
    else{soft(a-2,b,5,4,sea);r(a-1,b-2,3,4,aqua);r(a,b-3,1,3,sea);dot(a-1,b+1,white)}
  }else if(empty){r(a-3,b,7,1,cream)}
  else if(tilled){soft(a-2,b-1,5,5,nut);r(a-1,b-2,3,5,cedar);r(a,b-2,1,3,white)}
  else{line(a-2,b+3,a+2,b-3,oak,2);r(a-2,b-2,6,2,ink);r(a+2,b,2,2,sea)}
}
function drawEffect(ctx,brush,e,f){
  const {r,box,soft,glint,line,tulip,bulb}=brush,{x,y,kind,color}=e
  const hop=Math.sin(pi*f)
  ctx.save()
  if(f>.65)ctx.globalAlpha=Math.max(0,(1-f)/.35)
  if(kind==='dig'){
    const u=x-10+Math.sin(f*2.1)*12,v=y-16+Math.min(1,f*4)*16
    line(x-14,y-6,u,v,nut,3);line(x-14,y-6,u,v,sun,1)
    box(u-2,v-4,9,5,sea);r(u,v-3,6,1,sky)
    for(let j=0;j<10;j++)r(x+Math.cos(j*4)*f*18,y-2-(6+j)*hop,3,2,j%2?nut:cedar)
  }else if(kind==='plant'||kind==='gift')bulb(x+(kind==='plant'?12*(f-1):0),y-3-hop*19)
  else if(kind==='harvest'){
    tulip(x,y-21*f,color)
    for(let i=0;i<5;i++)glint(x+16*Math.cos(1.2*i)*hop,y-24*f-12+Math.sin(1.2*i)*13*hop,sun)
  }else if(kind==='cat'){
    const b=y-hop*13;r(x-3,b-3,3,4,'#fe5c5b');r(x+1,b-3,3,4,'#fe5c5b');r(x-2,b,5,2,'#fe5c5b');r(x,b+2,1,1,'#fe5c5b')
  }else if(kind==='page')glint(x,y-hop*7)
  else{
    if(kind==='water'||kind==='fill')window.paintIcon(ctx,'water',x+3,y-21-hop*4)
    for(let j=0;j<12;j++){
      const v=(f*2+j/12)%1,u=x+5-v*(4+j%6)+Math.sin(j*5)*7
      r(u,y-16+v*v*19,2,3,sky);r(u,y-14+v*v*19,2,1,aqua)
    }
  }
  ctx.restore()
}
export function gardenScene(api){
  const s=api.s,online=!!api.online
  let tool=1,colour=0,busy=false,now=0,page=0,catUntil=-1,back=null
  const fx=[]
  const emit=(kind,x,y,color=0)=>fx.push({kind,x,y,color,start:now})
  const plots=()=>online?(api.plots()||[]):[]
  function slots(){
    if(!online)return s.beds
    const all=plots(),mine=api.me(),others=all.filter(p=>p.owner!==mine)
    const start=(page%Math.max(1,Math.ceil(others.length/5)))*5
    return [all.find(p=>p.owner===mine)||null,...others.slice(start,start+5)]
  }
  function solid(x,y){
    if(x<15||x>353||y<74||y>231||y>208&&(x<162||x>205))return true
    if((x<68||x>298)&&(y<122||y>=148&&y<181))return true
    return beds.some(([a,b])=>Math.abs(x-a)<30&&Math.abs(y-b)<16)
  }
  function choose(t){
    if(busy)return
    tool=t
    if(tool>=2&&tool<=4)colour=tool-2
    api.sound()
  }
  function tools(){
    return ['松土',...colours.map((c,i)=>c+' '+s.seeds[i]),'水壶 '+s.can+'/'+s.canMax].map((label,i)=>({
      key:String(i+1),label,icon:i===0?'hoe':i===4?'water':'seed'+(i-1),active:tool===i+1,run:()=>choose(i+1)
    }))
  }
  function label(v,i){
    const visitor=online&&i>0
    if(!v&&visitor)return '等同学种花'
    if(!v)return !s.tilled[i]?'松土':(tool>=2&&tool<=4?'种'+colours[colour]:'选种球播种')
    const name=visitor?Array.from(v.nick||'同学').slice(0,4).join(''):''
    if(v.stage===3)return visitor?name+'的花':'采摘'+colours[v.color]
    if(v.watered)return visitor?name+' · 已浇':'泥土湿润'
    return visitor?'帮'+name+'浇水':'浇水'
  }
  function done(msg,n,e){
    api.advance(n,e);api.sound();api.say(msg)
  }
  async function tend(i,owner){
    if(busy)return
    const current=slots()[i],visitor=online&&i>0,[x,y]=beds[i]
    if(online&&current?.owner!==owner)return api.say('花圃有变化，重新看看这块地吧。')
    if(!current&&visitor)return api.say('这是同学的花地。自己的地在左上角。')
    if(current?.stage===3&&visitor)return api.say(current.nick+'的'+colours[current.color]+'开花了，等主人来摘。')
    if(current?.watered&&current.stage<3)return api.say(visitor?current.nick+'的花今天已经喝过水啦。':'泥土湿润，明早会长成'+(current.stage===1?'花苞':'一朵郁金香')+'。')
    busy=true
    try{
      if(!current&&!s.tilled[i]){
        if(tool!==1)return api.say('先选 1 松土，再对着花地挥锄头。')
        if(s.energy<2)return api.say('松土需要 2 点体力，吃点东西再来吧。')
        s.tilled[i]=true;emit('dig',x,y)
        return done('土松好了！选一颗喜欢的种球，再种到这块地里。',3,-2)
      }
      if(!current){
        if(tool<2||tool>4)return api.say('选 2、3 或 4 号种球，决定这株花的颜色。')
        const color=colour
        if(s.seeds[color]<1)return api.say('这种花的种球用完了，去左边小摊领一颗吧。')
        if(online&&!await api.act('plant',{color}))return
        s.seeds[color]--;s.tilled[i]=false
        let wet=api.weather==='雨'
        if(!online){
          s.beds[i]={stage:1,color,watered:wet}
          if(i===0)s.plot=s.beds[0]
        }else if(wet)wet=!!await api.act('water',{target:api.me()})
        if(wet)s.watered=true
        emit('plant',x,y,color)
        return done(colours[color]+'种下了。'+(wet?'雨水已浇透，明早来看花苞。':'选 5 水壶，给新芽浇点水。'),2,-1)
      }
      if(current.stage===3){
        if(online){if(!await api.act('harvest',{}))return}
        else{s.beds[i]=null;if(i===0)s.plot=null}
        s.tilled[i]=false
        s.flowers++;s.bouquet[current.color]++;s.charm++
        emit('harvest',x,y,current.color)
        return done(colours[current.color]+'郁金香 +1 · 隐身符 +1',2,0)
      }
      if(tool!==5)return api.say('选 5 水壶，给'+(visitor?current.nick+'的':'这株')+'郁金香浇水。')
      const rain=api.weather==='雨'
      if(!rain&&s.can<=0)return api.say('水壶空了，到右侧水泵装水。')
      if(online){
        if(!await api.act('water',{target:current.owner}))return
      }else{
        current.watered=true
        if(i===0)s.plot=current
      }
      if(!rain)s.can--
      if(!visitor)s.watered=true
      emit('water',x,y)
      return done(visitor?'给'+current.nick+'的郁金香浇好水啦！':'浇透了，明早来看看'+(current.stage===1?'花苞':'盛开的花')+'。',2,-1)
    }finally{busy=false}
  }
  function refill(){
    if(busy)return
    if(s.can>=s.canMax){choose(5);return api.say('水壶已经满了，去找标着水滴的花地吧。')}
    s.can=s.canMax;tool=5;emit('fill',326,108)
    done('水壶装满了，可以浇 '+s.can+' 块地。',2,0)
  }
  function gift(){
    if(busy)return
    if(s.seedGiftDay===s.day)return api.say('今天的种球已领，明天再来吧。')
    if(tool<2||tool>4)return api.say('选好喜欢的花色再领，每天可领一颗种球。')
    s.seeds[colour]++;s.seedGiftDay=s.day;emit('gift',39,103)
    done('温室赠礼 · '+colours[colour]+'种球 +1',1,0)
  }
  function board(){
    const count=plots().filter(v=>v.owner!==api.me()).length
    emit('page',42,160);api.sound()
    if(count>5){
      let total=Math.ceil(count/5);page=(page+1)%total
      api.say('同学的花地 · 第 '+(page+1)+' / '+total+' 页')
    }else api.say(online?'左上角是你的地，带上水壶就能给同学浇花。':'松土、种球、浇水。连续浇两天，第三天就能摘花换隐身符。')
  }
  function spots(){
    const arr=slots()
    const list=beds.map(([x,y],i)=>({
      id:'bed'+i,x:x-15,y:y+22,range:19,label:label(arr[i],i),box:[x-30,y-22,60,39],hideDot:!!arr[i]||online&&i>0,run:()=>tend(i,arr[i]?.owner)
    }))
    list.push(
      {id:'seeds',x:43,y:131,range:17,label:s.seedGiftDay===s.day?'明日再来':'领取种球',box:[12,72,55,49],run:gift},
      {id:'pump',x:321,y:131,range:17,label:'水壶装水',box:[301,72,55,50],run:refill},
      {id:'sign',x:42,y:191,range:17,label:online&&plots().filter(v=>v.owner!==api.me()).length>5?'切换花地':'花圃手记',box:[16,144,53,35],run:board},
      {id:'cat',x:325,y:191,range:17,label:'摸摸橘猫',box:[303,146,50,33],run:()=>{catUntil=now+2;emit('cat',329,154);api.sound();api.say('呼噜噜……小橘把爪子搭在了你的手背上。')}},
      {id:'exit',x:184,y:226,range:12,label:'离开花圃',box:[162,217,44,23],run:()=>{if(!busy)api.exit()}}
    )
    return list
  }
  function help(){
    if(busy)return '正在照看这株花……'
    if(tool===1)return online?'左上角是你的地。松土后，选种球播种。':'走到花地旁松土，再选一颗种球播种。'
    if(tool===5)return api.weather==='雨'?'下雨啦！新播的种球会自动浇透。':s.can?'给有水滴的花地浇水，睡一晚就会长大。':'水壶空了，去右边的水泵装水。'
    return s.seeds[colour]?'把'+colours[colour]+'种在松好的土里，再换水壶浇水。':'左侧小摊每天可以领一颗喜欢的种球。'
  }
  function render(ctx,t,p){
    now=t
    if(!back&&typeof document!=='undefined'){
      back=document.createElement('canvas');back.width=368;back.height=240;background(back.getContext('2d'))
    }
    if(back)ctx.drawImage(back,0,0)
    else background(ctx)
    const brush=pen(ctx),{r,dot,line,soft,glint,oval}=brush
    const arr=slots()
    for(let i=0;i<6;i++){
      const [x,y]=beds[i],v=arr[i]
      drawBed(brush,i,v,(!online||!i)&&s.tilled[i],!online||!i,online&&i>0&&!v,t,Math.hypot(p.x-x+15,p.y-y-22)<19)
    }
    const b=rnd(Math.cos(t*4))
    // Cat dozes on the bench; its tail curls when petted.
    oval(327,172,13,2,'#48263866');soft(317,162+b,18,10,ink);soft(318,163+b,16,8,cedar)
    line(319,168,313,165+b,ink,3);line(319,168,313,165+b,sun,2)
    for(let i=0;i<3;i++)r(320+i*4,163+b,2,3,nut)
    let y=t<catUntil?158:161
    soft(327,y,13,10,ink);r(327,y-3,4,5,ink);r(336,y-3,4,5,ink);r(328,y-2,2,4,cedar);r(337,y-2,2,4,cedar)
    soft(328,y+1,11,7,sun);soft(330,y+5,7,4,cream);r(330,y+4,2,t<catUntil?2:1,ink);r(335,y+4,2,t<catUntil?2:1,ink);dot(333,y+6,nut)
    r(325,96+(Math.floor(t*16)%11),2,2,sky)
    if(Math.floor(t*3)%2)glint(319,107,sky)
    if(s.seedGiftDay!==s.day)glint(39,84+b)
    for(let i=0;i<2;i++){
      line(179,217+b+i*4,184,220+b+i*4,cream,2);line(184,220+b+i*4,189,217+b+i*4,cream,2)
    }
    const dig=fx.find(e=>e.kind==='dig'&&t-e.start<.4)
    window.paintHero(ctx,p.x,p.y+(dig?rnd(Math.sin((t-dig.start)*8)*2):0),s.style,p.dir,p.frame)
    for(let i=fx.length-1;i>=0;i--){
      const f=(t-fx[i].start)/.82
      if(f>=1)fx.splice(i,1)
      else drawEffect(ctx,brush,fx[i],Math.max(0,f))
    }
    if(api.weather==='雨'){
      r(0,0,368,240,'#30326324')
      for(let j=0;j<62;j++){const x=(17+j*127)%372-(t*45)%9,y=(j*87+t*(99+j%6*5))%246;line(x,y,x-1,y+4,'#d6fdffbb')}
    }else{
      const windy=api.weather==='风'
      for(let j=0;j<(windy?22:8);j++){
        const x=(j*91+t*(windy?46:8)+Math.sin(t*2+j)*7+368)%373,y=(j*73+t*(10+j%5))%246
        r(x,y,3,2,j%2?'#ffca34':'#ed8b27');r(x+1,y-1,2,1,cream);dot(x+3,y+2,nut)
      }
    }
  }
  return {title:'教九花圃',spawn:[184,205],solid,render,spots,help,tools}
}
