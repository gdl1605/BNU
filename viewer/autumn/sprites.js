;// Hand-drawn sprites. Coordinates are in native, unscaled pixels.
(() => {
'use strict'
const ink='#482e3a',white='#fff6da',black='#352639',gold='#ffc546',yellow='#ffea8b',amber='#dc7c2d',
  pink='#ff9981',red='#df5253',wine='#963f47',leaf='#81bd57',green='#418455',pine='#285445',light='#a5f0eb',
  lake='#45aeb3',sea='#326882',iron='#56536b',metal='#92869a',brown='#975039',wood='#d28a4d',sand='#f9c477'
const cache = new Map()
function raster(c,x,y,w,h,key,draw){
  x=Math.round(x); y=Math.round(y)
  let cached=cache.get(key)
  if (cached && c.drawImage) { c.drawImage(cached,x,y); return }
  const a=Array(w*h).fill(null)
  function dot(i,j,k){if(i>=0&&i<w&&j>=0&&j<h)a[i+j*w]=k}
  function r(i,j,u,v,k){for(let l=j;l<j+v;l++)for(let m=i;m<i+u;m++)dot(m,l,k)}
  function b(i,j,u,v,k){r(i+1,j,u-2,v,k); r(i,j+1,u,v-2,k)}
  function l(i,j,u,v,k){
    const n=Math.max(Math.abs(i-u),Math.abs(j-v),1)
    for(let t=0;t<=n;t++)dot(Math.round(i+(u-i)*t/n),Math.round(j+(v-j)*t/n),k)
  }
  function circle(i,j,rad,k,fill=true){
    for(let p=-rad;p<=rad;p++)for(let q=-rad;q<=rad;q++){
      const d=Math.round(Math.hypot(p,q))
      if(fill?d<=rad:d===rad)dot(i+p,j+q,k)
    }
  }
  function edge(color=ink){
    const src=a.slice()
    for(let i=0;i<w*h;i++)if(!src[i]&&(src[i-w]||src[i+w]||i%w&&src[i-1]||i%w<w-1&&src[i+1]))a[i]=color
  }
  draw(r,b,l,circle,edge,dot)
  edge()
  let ctx=c,offsetX=x,offsetY=y
  if(typeof document!=='undefined'&&c.drawImage){
    cached=document.createElement('canvas');cached.width=w;cached.height=h
    ctx=cached.getContext('2d');offsetX=0;offsetY=0
    // A busy room can cycle through thousands of poses and outfits.
    if(cache.size>=512) cache.delete(cache.keys().next().value)
    cache.set(key,cached)
  }
  ctx.save()
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const color=a[j*w+i]
    if(!color)continue
    let end=i+1
    while(end<w&&a[j*w+end]===color)end++
    ctx.fillStyle=color
    ctx.fillRect(offsetX+i,offsetY+j,end-i,1)
    i=end-1
  }
  ctx.restore()
  if(cached)c.drawImage(cached,x,y)
}
// hair shadow / hair / glint / coat / coat shade / trim / bag / skin / warm shadows
const looks=[
  ['#392639','#57313c','#90514b','#ffcd47','#dc762a','#fff2bb','#b75538','#ffd8ae','#ed956d'],
  ['#302638','#413749','#695162','#629ce0','#34568d','#f5faff','#374866','#ffcc94','#da8059'],
  ['#682e3b','#a54937','#db793d','#62c5a0','#37716a','#ffd9be','#f29457','#f9c696','#ca7257'],
  ['#302839','#493844','#89614c','#f36550','#ad3844','#fff0bf','#313650','#c9885d','#a15448'],
  ['#483358','#68476e','#ad758b','#cd8acc','#8b568f','#fff8d3','#6b879f','#ffe1bc','#ed9e80'],
  ['#59343b','#894737','#ba6950','#98b85b','#47664c','#ffe693','#b65539','#ffd3a0','#dc8963']
]
// Jacket, folds and lining. Palette zero uses the character's original outfit.
const coats=[
  null,
  ['#ec485b','#9f294c','#ffe3cd'],
  ['#6ac2ef','#3867a5','#e4ffff'],
  ['#82dfad','#388c77','#faffdc'],
  ['#fff2ce','#c9936e','#fffaf2'],
  ['#ffb725','#bf5e2e','#fff394']
]
window.paintHero=function(c,x,y,style=0,dir='down',frame=0,ride='walk'){
  const look=Math.abs(Math.floor(Number(style)||0))%144||0
  style=look%6
  const coat=Math.floor(look/6)%6,extra=Math.floor(look/36)
  const side=dir==='right'||dir==='left',back=dir==='up',bike=ride==='bike',run=ride==='run'
  const left=dir==='left',step=[0,1,0,-1,0][Math.floor(frame)%5]||0
  const bob=step?1:0
  c.save()
  c.translate(Math.round(x),Math.round(y))
  if(left)c.scale(-1,1)
  c.fillStyle='rgba(54,32,43,.25)'
  c.fillRect(side&&bike?-13:-9,-2,side&&bike?26:18,2)
  c.fillRect(-6,-3,12,4)
  const id='hero'+look+(side?'s':back?'b':'f')+step+(bike?'b':run?'r':'w')
  raster(c,-17,-36,35,37,id,(rect,box,line,circle,edge,dot)=>{
    const [H,M,L,baseC,baseD,baseT,B,F,S]=looks[style]
    const [C,D,T]=coats[coat]||[baseC,baseD,baseT]
    const skirt=style%2===0
    const trouser=style===5?'#92624e':style===4?'#643e60':style===0?'#395674':'#3b3a55'
    const dy=Math.max(0,3-bob-(bike?2:0)-(run&&bob?1:0)),dx=5+(side&&run?1:0)
    const r=(x,y,w,h,k)=>rect(x+dx,y+dy,w,h,k),b=(x,y,w,h,k)=>box(x+dx,y+dy,w,h,k)
    const d=(x,y,k)=>r(x,y,1,1,k)
    const l=(x,y,i,j,k)=>line(x+dx,y+dy,i+dx,j+dy,k)
    const o=(x,y,i,k)=>circle(x+dx,y+dy,i,k)
    if(bike){
      function wheel(x){
        circle(x,30,4,iron,false);circle(x,30,3,white,false)
        rect(x-1,29,3,3,metal);dot(x,30,iron)
      }
      if(side){
        wheel(6);wheel(28)
        line(6,30,14,22,lake);line(6,30,16,30,sea)
        line(14,22,16,30,lake);line(24,22,16,30,lake)
        line(25,22,28,30,sea);rect(24,18,2,6,iron)
        rect(11,21,5,2,ink);rect(24,19,6,1,ink)
        rect(27,20,5,3,wood);rect(27,20,5,1,sand)
        circle(16,30,2,iron);dot(16,30,white)
      }else{
        box(15,24,5,11,iron);rect(16,29,1,5,metal)
        rect(13,24,9,2,lake);rect(16,22,3,8,sea)
      }
      edge()
    }
    // Feet, socks and cuff details
    for(const dir of [-1,1]){
      const stride=step*dir
      const foot=side?11+stride*(run?5:3)+(bike?1:0):11+dir*3
      const base=bike?30-stride*2:(31+bob-(side&&stride===-1?(run?4:2):stride===1&&!side?(run?3:2):0))
      const leg=dir===-1?iron:trouser
      if(side){
        l(11,25,foot,base-1,leg);l(12,25,foot+1,base-1,leg)
        l(13,25,foot+2,base-1,leg)
      }else r(foot,24,3,base-24,leg)
      if(skirt)r(foot,base-3,3,2,dir<0?white:'#eacabb')
      r(foot-(side?0:1),base-1,4,2,style===2?wine:ink)
      r(foot-(side?0:1),base,4,1,dir<0?T:'#d49e80')
      if(dir===-1&&side&&step===0)r(foot-1,base,1,1,S)
    }
    // Jacket and pleated skirt
    b(7,16,11,10,D);b(7,17,10,8,C)
    r(8,24,9,2,D)
    if(skirt){
      r(7,25,11,2,trouser);r(6,26,13,2,trouser)
      for(let i=7;i<18;i+=3)r(i,26,1,2,iron)
      r(7,27,10,1,style===0?'#738398':metal)
    }
    if(!back&&!side){
      r(11,18,3,7,T);r(12,21,1,4,D)
      r(10,17,5,2,S);r(11,18,3,2,F)
      r(9,18,1,6,B);r(15,18,1,6,B)
      r(8,20,1,3,B);r(16,20,1,3,B)
      r(14,22,2,1,T)
    }
    const sleeve=(x,y,w)=>{
      b(x,y,w,6,D);r(x,y+1,w-1,3,C);r(x,y+4,w,1,T)
      r(x,y+5,w-1,2,S);r(x,y+5,w-2,1,F)
    }
    if(side){
      b(3,17,7,8,ink);b(3,18,6,6,B);r(3,19,2,4,D);r(4,20,1,2,sand)
      r(7,18,2,6,H);r(9,18,4,1,B)
      if(run&&step<0){
        b(7,18,7,5,D);r(7,19,6,3,C);r(5,19,3,2,T);r(4,19,2,2,F)
      }else if(bike||run){
        b(11,18,6,5,D);r(12,19,5,3,C);r(16,20,4,2,T);r(19,20,2,2,F)
      }else{
        sleeve(10-step*2,18,4);r(10,18,4,3,C)
      }
    }else{
      for(const sign of [-1,1])sleeve(sign<0?5:16,18+(bike?-1:step*sign*(run?2:1)),4)
      if(back){
        b(7,17,11,9,ink);b(8,17,9,8,B)
        r(9,18,6,1,wood);r(9,21,7,3,H);r(9,22,6,2,B)
        r(10,22,4,1,sand);r(12,19,2,1,white)
      }else if(bike){
        r(4,22,17,2,iron);r(5,21,3,2,F);r(17,21,3,2,F)
        b(8,22,9,6,brown);r(8,23,9,3,wood);r(8,23,9,1,yellow);r(11,25,3,2,sand)
      }
    }
    edge()
    // Hair silhouette
    const X=side?1:0
    if(style===2){
      const top=Math.max(-2,2-dy)
      b(6,top,8,5,H);r(7,top,5,3,M);r(8,top,3,1,L);r(6,top+3,8,1,pink)
    }
    b(5+X,3,15,12,H);b(4+X,5,17,8,H);r(7+X,2,11,3,M);r(9+X,1,7,2,M)
    b(5+X,4,14,8,M);b(7+X,3,10,3,M)
    if(style===4){b(4,7,17,10,H);r(5,8,15,7,M)}
    if(style===0){
      function braid(i,j){
        const s=step*(i===5?1:-1)
        b(i-1,j,4,4,H);r(i,j+1,2,1,L)
        b(i-1+s,j+3,4,4,H);r(i+s,j+4,2,1,M)
        r(i-1+s,j+5,4,1,red);r(i+s,j+6,2,2,H)
      }
      braid(side?6:5,12)
      if(!side)braid(18,12)
    }
    if(!back){
      const fx=side?10:6,fw=side?11:13
      b(fx,7,fw,9,S);r(fx+2,15,fw-4,2,S)
      b(fx+1,8,fw-1,7,F); r(fx+2,14,fw-4,2,F)
      if(side){r(20,11,2,2,F);b(9,11,3,4,S);r(10,12,2,1,F);r(9,9,3,3,M)}
      else{r(5,11,2,3,S);r(18,11,2,3,S)}
      for(const i of side?[17]:[9,14]){
        r(i,10,2,4,black);r(i,11,1,1,white);d(i+1,13,H)
        if(style===5&&extra!==1){
          r(i-1,10,4,1,ink);r(i-1,13,4,1,ink)
          r(i-1,11,1,2,ink);r(i+2,11,1,2,ink);d(i,11,light)
        }
      }
      if(style===5&&extra!==1)r(12,11,side?5:2,1,black)
      r(side?14:7,13,2,1,pink)
      if(!side)r(16,13,2,1,pink)
      r(side?19:12,15,side?1:2,1,wine)
      r(side?6:5,5,14,3,M)
      if(style===4){
        r(6+X,6,13,3,M);r(10+X,8,1,1,F)
        for(const k of [5,6,7,17,18,19])r(k+X,7,1,4-(k%2),M)
        const ax=side?9:5
        if(extra!==2){r(ax,7,3,1,white);r(ax+1,6,1,3,white);d(ax+1,7,gold)}
      }else if(style===1||style===5){
        for(const i of [6,10,14,18]){
          b(i,6,3,3,M);d(i,9,H);d(i+1,8,H)
        }
        if(style===1){r(9+X,0,2,2,M);r(7+X,1,3,1,M);r(6,4,2,1,M)}
      }else{
        r(7+X,7,6,1,M);r(6+X,8,5,1,M);r(6+X,9,3,1,H)
        r(15+X,7,4,2,M);r(17+X,9,2,1,H)
        d(13+X,8,M);d(12+X,9,H)
      }
      if(side){r(6,8,4,4,M);r(10,7,3,3,M)}
    }else{
      b(6,9,13,6,M);r(8,15,9,2,H);r(9,16,6,1,M)
      if(style===2){b(8,8,8,5,H);b(9,8,6,4,M);r(10,9,3,1,L);r(10,12,4,1,pink)}
    }
    r(8+X,4,4,1,L);r(6+X,5,3,1,L);r(14+X,4,2,1,L);d(10+X,5,L)
    if(style===0&&!back&&extra!==2){r(6+X,7,2,1,gold);d(8+X,6,white)}
    if(style===3){
      b(5+X,2,15,6,wine);b(7+X,1,11,6,baseC);r(9+X,0,7,2,baseC)
      r(6+X,4,4,2,baseC);r(8+X,2,3,1,pink)
      r(5+X,6,15,1,baseD)
      if(!back){r(7+X,6,side?16:12,2,red);r(9+X,7,side?14:9,1,wine);r(12+3*X,3,3,2,baseT);d(13+3*X,2,baseT)}
      else{r(10,4,5,2,H);r(9,6,7,1,baseT)}
    }
    if(extra===1){
      // Bridge, rounded rims, reflections and folded temples.
      if(back){
        r(5,11,2,1,iron);r(18,11,2,1,iron)
      }else{
        r(side?11:6,11,side?5:13,ink)
        for(const x of side?[18]:[9,15]){
          o(x,11,2,black);o(x,11,1,'#cce2da')
          r(x,10,1,3,black);d(x-1,10,white);d(x+1,10,light)
          d(x-1,9,metal);d(x+1,12,'#efd6b5');d(x-1,12,'#fce5ca')
        }
      }
    }else if(extra===2){
      // Golden fan pin, mirrored with the side pose.
      const x=side?9:back?18:6,y=style===3?5:6
      r(x-2,y,5,2,amber);r(x-1,y+2,3,1,amber)
      r(x-2,y-1,2,2,yellow);r(x+1,y-1,2,2,gold)
      r(x-1,y,3,2,gold);d(x,y+2,yellow);d(x-2,y-1,white)
      d(x+1,y+3,gold);d(x+2,y+4,sand)
    }else if(extra===3){
      const ruby='#ba253c',bright='#f3463a',shadow='#85233d'
      if(side){
        // The loose end streams backwards as the character moves.
        const lift=(run||bike?2:0)+bob
        b(4,16,8,4,shadow);r(3,17-lift,5,3,ruby)
        r(2,17-lift,4,2,bright);r(3,17-lift,1,2,sand)
        r(1,17-lift,1,1,bright);d(1,19-lift,ruby)
        b(9,16,9,4,shadow);r(10,16,5,2,bright)
        r(12,17,6,2,ruby);r(14,17,4,1,bright);r(12,16,2,1,pink)
      }else{
        const knot=back?8:14,end=back?7:15
        b(knot,18,4,5,shadow);r(end,19,3,4,ruby);r(end,20,3,1,bright)
        r(end,22,3,1,sand);d(end,23,ruby);d(end+2,23,ruby)
        b(7,16,11,4,shadow);r(8,17,9,2,ruby);r(9,17,8,1,bright)
        r(8,16,2,1,bright);r(15,16,2,1,bright);r(10,17,2,1,pink)
        r(knot,18,3,1,bright)
      }
    }
  })
  c.restore()
}
// Cat palettes are fur, shade, markings, chest and eyes.
const catFur=[
  ['#ffb347','#d77633','#b6532f','#ffefcd',ink],
  ['#fff3da','#daab84','#de7c31','#fff6e9',ink],
  ['#494055','#34293e','#76657d','#736073','#ffe377']
]
window.paintCat=function(ctx,x,y,kind=0,dir='left',frame=0){
  const k=Math.abs(Math.floor(Number(kind)||0))%3||0
  const f=Math.floor(frame)&3
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  if(dir==='right')ctx.scale(-1,1)
  ctx.fillStyle='rgba(53,32,46,.26)'
  ctx.fillRect(-6,-1,12,2)
  raster(ctx,-9,-15,18,16,'cat'+k+':'+f,(r,b,l,o,edge,d)=>{
    const [fur,shade,stripe,cream,eye]=catFur[k]
    const hop=f&1,motion=[0,-1,0,1][f],top=4-hop
    // Curved tail, tufts and the far pair of legs.
    const tip=3-motion
    b(12,top+3,5,4,shade);r(15,tip,2,top+5-tip,fur)
    r(14,tip,2,2,fur);r(14,tip,2,1,k===2?stripe:cream)
    r(15,tip+2,2,1,k===1?ink:stripe)
    r(7+motion,11-hop,2,3,shade);r(12-motion,11-hop,2,3,shade)
    b(4,top+2,11,7,shade);b(4,top+2,10,5,fur)
    r(5,top+6,6,2,cream)
    for(const i of [4-motion,10+motion]){
      r(i,top+6,2,4,fur);r(i-1,13,3,1,cream)
    }
    if(k===1){
      b(9,top+2,5,4,black);r(12,top+5,2,1,brown)
      r(9,top+3,2,2,stripe)
    }else{
      r(10,top+2,1,3,stripe);r(12,top+2,1,2,stripe)
    }
    // Ears, cheek tufts and nose.
    r(4,top+5,6,2,k===0?sea:red);d(5,top+7,gold)
    b(1,top,9,6,fur);r(2,top-2,2,3,fur);r(7,top-2,2,3,k===1?iron:fur)
    r(3,top-1,1,1,pink);r(7,top-1,1,1,pink)
    if(k===1){r(2,top,3,2,stripe);r(7,top,2,3,iron)}
    else{r(4,top,1,1,stripe);r(6,top,1,1,stripe)}
    r(2,top+4,6,2,cream);r(3,top+5,4,1,cream)
    for(const i of [3,7])r(i,top+2,1,2,eye)
    d(5,top+4,k===2?pink:wine);d(2,top+4,pink);d(8,top+4,pink)
    if(f===2){r(14,tip-1,2,1,fur);d(14,tip-1,cream)}
  })
  ctx.restore()
}
window.paintIcon=function(ctx,key,x=0,y=0){
  raster(ctx,x,y,20,20,'icon'+key,(r,b,l,o,edge,d)=>{
    const sparkle=(x,y,k)=>{r(x,y-1,1,3,k);r(x-1,y,3,1,k)}
    const tulip=(x,y)=>{
      r(x-4,y-3,9,5,wine);r(x-3,y+1,7,2,wine);r(x-2,y+3,5,1,wine)
      r(x-4,y-4,2,4,pink);r(x+3,y-4,2,3,red);r(x-1,y-4,3,4,pink)
      r(x-3,y-2,7,4,red);r(x-2,y+2,5,1,red);r(x-3,y-2,2,2,pink);d(x-3,y-2,white)
    }
    switch(key){
      case 'rain':
        o(10,6,4,light);o(6,8,4,light);o(14,8,3,sea)
        b(3,8,15,4,sea);r(4,8,12,3,lake)
        b(7,3,6,6,white);b(3,6,8,4,white);b(11,6,5,4,light)
        for(const i of [5,10,15]){r(i,13,1,2,lake);r(i-1,14,1,2,light);d(i-1,16,sea)}
        break
      case 'wind':
        b(7,3,6,5,sea);b(7,3,6,4,light);r(8,5,3,2,null);r(3,7,9,1,lake)
        b(13,6,5,6,sea);b(13,6,5,5,white);r(13,8,3,2,null)
        r(1,10,15,2,lake);r(2,10,14,1,light)
        b(9,13,6,5,sea);b(9,13,6,4,light);r(9,15,4,1,null)
        r(5,13,8,1,white)
        break
      case 'camera':
        b(2,6,16,10,iron);b(7,3,6,5,metal);r(8,4,4,2,iron)
        r(3,5,3,1,red);r(2,7,16,2,'#cbcad0');r(3,6,14,1,white)
        r(3,10,2,5,black);r(15,7,2,1,gold)
        o(10,11,4,ink);o(10,11,3,metal);o(10,11,2,sea)
        r(9,10,2,2,lake);d(9,10,white);d(11,12,light)
        break
      case 'coin':
        o(10,10,7,brown);o(9,9,7,amber);o(9,9,6,gold)
        o(9,9,4,amber,false);r(8,6,2,7,yellow);r(7,7,1,2,yellow)
        r(7,12,5,1,white);r(10,7,1,5,wood)
        r(5,4,3,1,white);r(4,5,1,2,white);d(13,13,yellow)
        sparkle(15,4,white)
        break
      case 'cat':
        b(2,6,16,10,amber);b(3,5,14,10,sand)
        r(3,3,3,5,sand);r(14,3,3,5,sand);r(4,4,1,3,pink);r(15,4,1,3,pink)
        r(8,5,1,3,amber);r(11,5,1,3,amber)
        b(5,11,10,5,white);r(6,9,1,3,ink);r(13,9,1,3,ink);r(9,12,2,1,wine)
        r(4,12,2,1,pink);r(14,12,2,1,pink);d(8,13,brown);d(11,13,brown)
        break
      case 'hoe':
        l(3,16,15,4,brown);l(4,16,16,4,brown);l(3,15,15,3,wood)
        r(2,15,3,2,wood);d(3,15,sand)
        for(let i=0;i<5;i++){
          r(9+i,2+i,5,1,i<3?iron:metal)
          r(8+i,2+i,2,1,'#ded5cf')
        }
        l(13,6,14,11,iron);l(14,6,15,11,metal);l(15,6,16,11,metal)
        r(13,11,4,1,white);r(13,6,2,1,black)
        break
      case 'heart':
        b(2,4,8,8,wine);b(10,4,8,8,wine);r(8,6,4,8,wine)
        b(2,4,8,6,red);b(10,4,8,6,red)
        for(let i=0;i<8;i++){
          r(2+i,9+i,16-i*2,1,wine)
          if(i<6)r(3+i,9+i,14-i*2,1,red)
        }
        r(8,7,4,3,red);r(4,5,4,1,pink);r(3,6,2,3,pink)
        r(5,6,2,1,white);d(4,7,white);r(12,5,3,1,pink)
        break
      case 'radio':
        l(13,7,5,1,metal);r(4,1,2,1,iron);r(4,6,3,1,amber)
        b(2,7,16,10,wine);b(2,7,16,9,red);r(3,7,14,1,pink)
        o(7,12,3,iron);o(7,12,2,black);r(5,11,5,1,metal);r(5,13,5,1,metal)
        r(11,9,5,3,sea);r(12,9,4,2,light);r(14,9,1,2,red)
        r(12,13,2,2,white);r(15,13,1,2,gold)
        break
      case 'lantern':
        r(9,1,2,17,brown);r(8,15,4,2,red);r(8,17,1,1,red);d(11,17,red)
        r(6,3,8,2,wood);r(6,13,8,2,wood);r(7,14,6,1,gold)
        b(3,5,14,8,wine);b(4,4,12,10,red);b(7,4,6,10,wine)
        r(8,5,4,8,'#ff7251');r(5,6,1,4,pink)
        sparkle(10,9,yellow);d(10,9,white);r(7,3,6,1,gold)
        break
      case 'postcard':
        b(1,4,18,12,wood);r(2,4,16,11,white);r(2,14,16,1,sand)
        r(3,5,7,8,light);r(3,10,7,3,leaf);r(4,6,2,2,gold)
        l(3,11,6,8,green);l(6,8,9,11,green);r(6,10,2,2,green)
        r(14,5,3,4,red);d(15,6,white);d(15,7,sand)
        r(11,10,6,1,wood);r(11,12,4,1,wood)
        break
      case 'album':
        b(4,2,13,16,wine);r(5,3,11,13,red);r(5,15,11,2,sand)
        r(7,4,8,9,white);r(8,5,6,6,lake);r(9,6,2,2,yellow)
        r(8,9,6,2,green);r(11,8,2,2,leaf)
        for(let y=4;y<15;y+=4){r(2,y,4,2,iron);r(2,y,3,1,white)}
        break
      case 'map':
        r(2,4,16,12,white);r(3,3,4,2,white);r(7,5,5,12,sand);r(12,3,5,12,white)
        r(3,5,3,5,leaf);r(4,12,4,3,green);r(13,11,4,2,leaf)
        l(2,12,6,8,lake);l(6,8,11,13,lake);r(11,13,6,1,lake)
        r(6,3,1,13,wood);r(11,5,1,12,wood);edge()
        o(13,5,4,wine);o(13,5,3,red);r(12,8,3,2,red);d(13,10,wine);o(13,5,1,white);d(11,3,pink)
        break
      case 'bag':
        b(7,2,6,4,brown);r(8,3,4,2,null)
        b(2,9,16,7,brown);b(4,5,12,13,wine);b(5,5,10,12,wood)
        b(4,4,12,7,brown);b(4,4,12,6,amber);r(6,5,8,1,sand);r(5,6,1,2,sand)
        r(8,8,4,4,brown);r(9,9,2,2,yellow)
        r(6,12,8,4,brown);r(6,13,7,2,amber);r(7,13,4,1,sand)
        break
      case 'phone':
        b(5,1,10,17,iron);r(6,2,8,14,black);r(6,3,8,11,lake)
        r(6,3,8,6,light);l(7,10,13,4,'#7bd2d5');l(8,10,13,5,'#7bd2d5')
        r(8,3,4,1,iron);r(9,15,2,1,white);r(7,12,6,1,white)
        o(15,4,3,wine);o(15,4,2,red);r(15,2,1,3,white);d(15,5,pink)
        break
      case 'bike':
        for(const i of [5,14]){
          o(i,13,4,iron);o(i,13,3,white);o(i,13,2,'#b2d8da')
          r(i,11,1,5,metal);r(i-2,13,5,1,metal)
        }
        l(5,13,8,8,sea);l(8,8,13,8,sea);l(9,13,13,8,pine)
        l(5,13,9,13,sea);l(7,6,9,13,pine);l(8,7,12,7,lake)
        l(15,14,12,4,sea);r(12,4,4,1,iron);r(5,5,4,2,brown)
        r(14,6,4,3,wood);r(14,6,4,1,gold);r(9,13,2,1,ink)
        break
      case 'shoe':case 'walk':case 'run':{
        const a=key==='walk'?lake:key==='shoe'?gold:red,s=key==='walk'?sea:key==='shoe'?amber:wine
        if(key==='run'){
          r(2,4,5,1,gold);r(1,7,2,1,gold);r(1,10,2,1,gold)
        }
        b(4,9,8,7,s);r(4,6,3,7,a);r(8,5,3,6,a);r(10,8,2,3,a)
        r(10,10,5,6,s);b(12,11,6,5,a);r(11,10,2,2,a)
        r(5,10,6,3,a);r(6,8,3,1,white);r(9,9,2,1,white);r(11,11,2,1,white)
        r(5,11,2,1,white);r(6,12,2,1,white);l(8,12,10,10,white)
        r(4,14,14,2,white);r(4,16,13,1,brown);r(15,13,3,1,white)
        break
      }
      case 'leaf':
        // Fan of a fallen ginkgo leaf
        l(10,14,15,18,amber);l(9,14,13,18,wood)
        r(3,6,14,5,amber);r(4,4,5,7,gold);r(10,5,7,7,gold);r(2,7,15,4,gold)
        r(7,3,2,2,yellow);r(12,3,3,3,yellow);r(15,5,2,2,yellow)
        r(5,4,3,1,yellow);r(3,6,2,1,yellow);r(2,8,1,3,yellow)
        r(5,11,10,1,gold);r(7,12,7,1,gold);r(9,13,4,1,amber)
        l(11,12,7,6,amber);l(11,12,13,6,amber);l(9,12,4,9,amber)
        break
      case 'flower':
        r(9,9,2,9,pine);r(9,10,1,7,leaf)
        for(let i=0;i<4;i++){
          r(4+i,11+i,2,3,green);r(4+i,11+i,2,1,leaf)
          r(14-i,10+i,2,4,green);r(14-i,10+i,2,2,leaf)
        }
        tulip(10,6)
        break
      case 'food':
        b(2,8,16,6,brown);b(4,6,12,7,white);r(6,5,7,1,white)
        r(5,8,9,3,sand);b(6,6,6,5,white);o(9,8,1,gold);r(4,8,2,2,leaf);r(13,7,2,3,red)
        l(12,8,16,2,brown);l(13,9,18,3,wood)
        r(3,11,14,3,sea);r(4,13,12,2,lake);r(6,14,8,2,sea);r(7,16,6,1,white)
        r(3,11,14,1,light);r(5,12,2,2,white)
        break
      case 'bath':
        for(const x of [5,10,15]){r(x,3,1,2,white);r(x-1,5,1,2,light)}
        b(3,9,14,7,sea);r(4,11,12,4,lake);r(4,15,2,2,iron);r(14,15,2,2,iron)
        r(2,9,16,2,white);r(3,10,14,1,light);r(5,12,3,1,light)
        o(13,8,2,light);o(11,8,2,white);o(6,8,1,white)
        break
      case 'bed':
        b(2,5,3,12,brown);r(2,6,2,7,wood);r(3,6,1,2,sand)
        r(16,10,2,7,brown);r(4,10,12,5,wood);r(4,11,13,2,white)
        b(5,7,5,4,white);r(5,10,5,1,sand)
        b(9,8,8,5,sea);r(9,9,7,3,lake);r(10,8,5,1,light);r(10,9,1,4,white)
        break
      case 'clock':
        b(2,2,6,5,wine);b(12,2,6,5,wine);r(3,3,4,2,red);r(13,3,4,2,red)
        r(5,15,2,3,brown);r(13,15,2,3,brown)
        o(10,10,7,wine);o(10,10,6,red);o(10,10,5,white)
        r(10,6,1,5,iron);l(10,10,13,12,iron);d(10,10,red);d(6,10,brown);d(14,10,brown)
        break
      case 'book':
        b(3,3,14,15,brown);r(4,3,12,14,white);r(5,15,11,1,sand)
        b(3,2,14,13,sea);r(5,2,11,11,lake);r(4,3,1,10,light)
        r(7,5,7,4,white);r(8,7,5,1,sea);r(11,13,3,5,red);d(12,17,null)
        break
      case 'group':
        for(const [x,y,f,h,c] of [[14,6,sand,brown,red],[6,8,'#ffd8ac',iron,lake]]){
          b(x-4,y+4,9,5,c);r(x-1,y+4,3,2,white)
          o(x,y,4,h);b(x-3,y-1,7,5,f);r(x-3,y-2,4,2,h);d(x-1,y,h);d(x+2,y,h)
          edge()
        }
        break
      case 'seed':
        b(4,6,12,12,brown);r(4,7,11,9,sand);r(5,6,10,1,gold);r(5,8,9,1,white)
        o(10,12,3,white);r(8,11,4,3,green);r(9,11,2,2,leaf)
        r(10,4,1,3,green);b(5,2,5,4,green);r(6,2,3,2,leaf);b(11,1,5,4,leaf)
        break
      case 'seed0':case 'seed1':case 'seed2':{
        const [bud,shade,shine]=[
          ['#ff695e','#bc3852','#ffb89a'],
          ['#ffd53c','#e89221','#fff49e'],
          ['#d3acfa','#9359b5','#f7eaff']
        ][Number(key[4])]
        b(3,2,14,16,brown);r(4,3,12,14,sand);r(4,5,12,10,white)
        r(4,2,12,2,bud);r(4,4,12,1,shade);r(4,16,12,1,shade)
        for(let i=5;i<16;i+=3)d(i,2,shine)
        r(9,10,2,5,green);r(7,12,2,2,leaf);r(6,12,2,1,green);r(11,12,2,2,green);r(12,11,2,1,leaf)
        b(6,7,8,5,shade);r(6,6,2,3,bud);r(9,6,2,3,bud);r(12,6,2,3,bud)
        r(7,8,6,2,bud);r(8,10,3,1,bud);r(7,7,1,2,shine);d(10,6,shine)
        break
      }
      case 'water':
        o(14,11,4,sea);o(14,11,2,null);b(6,4,7,6,sea);r(8,5,3,3,null)
        l(7,14,2,9,sea);l(7,13,2,8,lake);l(7,12,3,8,light)
        l(1,9,4,6,iron);b(6,8,9,9,sea);r(6,9,8,6,lake);r(7,10,2,4,light);r(7,8,7,1,white)
        break
      case 'charm':
        b(7,1,6,5,wine);r(9,2,2,2,null);r(9,4,2,3,gold)
        b(5,6,10,10,wine);r(6,8,8,7,red);r(6,6,8,2,gold)
        sparkle(10,11,yellow);d(10,11,white);r(8,16,4,2,gold);r(9,16,2,2,red)
        break
      case 'sun':
        for(const [a,b] of [[2,10],[10,2],[17,10],[10,17],[4,4],[15,4],[4,15],[15,15]])r(a-1,b-1,2,2,gold)
        o(10,10,5,amber);o(10,9,4,gold);r(7,7,3,1,white);r(7,8,1,2,yellow);d(8,11,wood);d(12,11,wood);r(9,12,3,1,amber)
        break
      case 'moon':
        o(9,10,7,amber);o(9,9,7,gold);o(12,6,6,null);r(16,11,1,2,null)
        l(3,9,5,6,yellow);sparkle(14,6,yellow);sparkle(17,10,white)
        break
      case 'game':
        b(3,5,14,9,iron);b(2,8,5,8,iron);b(13,8,5,8,iron)
        b(3,6,14,7,'#bdaab0');r(4,6,12,1,white)
        r(6,8,1,4,black);r(4,9,5,1,black);o(14,9,1,red);o(12,11,1,lake)
        r(9,10,2,1,white)
        break
      case 'music':case 'mute':
        r(6,5,2,10,pine);r(14,3,2,10,pine);l(6,5,15,3,lake);l(6,6,15,4,light);l(6,7,15,5,lake)
        b(3,13,5,4,sea);b(11,11,5,4,sea);r(4,13,3,2,lake);r(12,11,3,2,lake)
        if(key==='mute'){l(3,3,16,16,red);l(4,3,17,16,wine);l(3,4,16,17,white)}
        break
      case 'star': default:
        for(let i=0;i<5;i++){
          r(9-i,2+i*2,2+i*2,4,gold)
          r(2+i,8+i,16-i*2,1,gold)
          r(6-i%2,11+i,8+i%2*2,1,amber)
        }
        r(6,11,8,3,gold);r(5,13,3,3,gold);r(12,13,3,3,gold);r(9,14,2,2,null)
        r(4,16,3,1,amber);r(13,16,3,1,amber);r(9,15,2,1,null)
        r(9,5,1,4,yellow);r(5,8,4,1,white)
    }
  })
}
})();
