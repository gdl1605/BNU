;(()=>{
const {W,H,roads,buildings,fields}=Campus
const palettes=[
 ['#995127','#ba6323','#df8623','#f3aa23','#ffd039','#ffdf58','#fff094'],
 ['#854834','#aa512a','#cc662d','#ea8434','#ffac45','#ffc85a','#ffe29d'],
 ['#365b45','#487049','#618747','#86a446','#adc44e','#c7da73','#e0e799'],
 ['#863f32','#9d4030','#bb4530','#d65c31','#ee793a','#ff9e50','#ffca72'],
 ['#304f46','#346247','#467c50','#609854','#85b45a','#a9c96c','#d3df89']
]
function makeLand(c){
 let seed=9634;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const I=n=>Math.floor(n*rand()),pick=a=>a[I(a.length)],R=Math.round
 function f(x,y,w,h,color){c.fillStyle=color;c.fillRect(R(x),R(y),R(w),R(h))}
 function oval(x,y,a,b,color){for(let i=-b;i<=b;i++){let v=R(a*Math.sqrt(1-i*i/(b*b)));f(x-v,y+i,v*2+1,1,color)}}
 function box(x,y,w,h,col,L='#6e4939'){f(x,y,w,h,L);f(x+1,y+1,w-2,h-2,col)}
 function ring(x,y,w,h,r,col){f(x+r,y,w-r*2,h,col);f(x,y+r,w,h-r*2,col);for(let a of [x+r,x+w-r])for(let b of [y+r,y+h-r])oval(a,b,r,r,col)}
 function grass(x,y,clr){f(x,y,3,1,clr);f(x+4,y+1,2,1,clr);f(x+2,y-2,1,2,clr)}
 f(0,0,W,H,'#a9c665')
 for(let i=0;i<5800;i++){let x=I(W),y=I(H),w=8+I(26),cl=pick(['#b1ca67','#a1c164','#a7c561','#acca6b','#bbc963','#9cbb5f']);f(x,y,w+8,7,cl);f(x+5,y-5,w,14,cl);f(x-4,y+3,w,9,cl)}
 for(let i=0;i<35400;i++){let x=I(W),y=I(H);let cl=pick(['#93b454','#95b34e','#bccf6a','#c6da76','#d2de7a','#83a95a']);if(i%4)f(x,y,I(4)+1,1,cl);else grass(x,y,cl)}
 for(let i=0;i<1880;i++){let x=I(W),y=I(H),cl=pick(['#fff6c2','#ffdd60','#f68a42','#fff9c6']);for(let j=0;j<4;j++){let u=x+I(16),v=y+I(10);f(u-1,v,4,1,'#779843');f(u,v-2,2,2,cl)}}
 function rd(r,k,col){let t=R(r.w/2)+k;f(r.x-t,r.y-t,r.x2-r.x+t*2,r.y2-r.y+t*2,typeof col==='function'?col(r):col)}
 for(let r of roads){rd(r,4,'#879f51');rd(r,3,'#bd8e5b');rd(r,2,'#ffe9ae')}
 for(let r of roads)rd(r,0,r=>r.kind==='path'?'#f9d899':r.w>30?'#e7b87d':'#f2c886')
 for(let r of roads){
 const hor=r.y===r.y2,s=r.w>=26,len=Math.abs(r.x-r.x2)+Math.abs(r.y-r.y2)
 for(let i=0;i<len*(s?.5:.28);i++){
 let x=I(len),y=I(r.w-4)-r.w/2+2,l=2+I(7)
 f(r.x+(hor?x:y),r.y+(hor?y:x),l,I(2)+1,pick(['#f3cb8b','#ffe09f','#dca871','#ecb67d']))
 }
 if(r.w>30)for(let j=0;j<len;j+=14){
 let tj=I(2)+2;for(let k of [-1,1]){
 let z=r.w/2*k-(k>0?3:0),x=r.x+(hor?j:z),y=r.y+(hor?z:j)
 f(x,y,hor?13:3,hor?3:13,'#d39a65');f(x,y,hor?13:3,hor?2:12,'#ffe3a5')
 if(I(4)===0)f(x+2,y,2,tj,'#c99254')
 }}
 }
 for(let x of [245,488,786,1108,1392])for(let y of [695,1354,1622]){
 if(x<=488&&y===695)continue;
 for(let i=-13;i<15;i+=6)for(let j of [-33,23])f(x+j,y+i,10,3,'#fff0c4')
 }
 // Two stadiums and their separate southern ball courts.
 for(let [x,y,w,h] of fields){
 f(x-5,y-6,w+10,h+13,'#8a9c51');f(x-4,y-5,w+8,h+9,'#d7b27a')
 h-=73
 for(let a=0;a<=6;a++){
 let k=a*4
 ring(x+k,y+k,w-2*k,h-2*k,R(w/2-k-2),a===6?'#729f54':'#c36348')
 if(a<6)ring(x+k+1,y+k+1,w-2*k-2,h-2*k-2,R(w/2-k-3),a%2?'#e78560':'#dc7957')
 }
 const X=x+w/2,Y=y+h/2
 for(let j=0;j<12;j++) f(x+27,y+56+j*(h-112)/12,w-54,(h-112)/12+1,j%2?'#80b35b':'#8dbb5e')
 let line='#f7edaf'
 const border=(x,y,w,h)=>{f(x,y,w,1,line);f(x,y+h,w,1,line);f(x,y,1,h,line);f(x+w,y,1,h+1,line)}
 border(x+31,y+57,w-62,h-114);f(x+31,Y,w-62,1,line);oval(X,Y,19,19,line);oval(X,Y,17,17,'#87b756');f(X-1,Y-1,3,3,line)
 for(let k of [-1,1]){border(X-28,Y+k*(h/2-57)-(k>0?23:0),56,23);border(X-15,Y+k*(h/2-57)-(k>0?9:0),30,9);border(X-12,Y+k*(h/2-57)-(k>0?0:7),24,7)}
 for(let j=0;j<4;j++){let a=R(x+5+j*(w-7)/4),d=R((w-7)/4)-4;box(a,y+h+10,d,58,j%2?'#659976':'#5d9985','#936342');border(a+3,y+h+13,d-7,50);f(a+4,y+h+38,d-8,1,line);border(a+d/2-4,y+h+13,8,9);border(a+d/2-4,y+h+54,8,9)}
 }
 function fence(x,y,w){for(let j=0;j<2;j++)box(x,y-6+j*4,w,3,'#e1944e','#864b2b');for(let i=0;i<=w-2;i+=9){box(x+i,y-10,4,12,'#f8c777','#985a38');f(x+i+1,y-9,1,9,'#ffe6a5')}}
 function bush(x,y,p=2,r=8){let pal=palettes[p];oval(x,y,r+1,4,'#647c43');oval(x,y-3,r,6,pal[0]);oval(x,y-5,r-1,5,pal[2]);oval(x-2,y-7,r-3,4,pal[4]);for(let i=0;i<14;i++)f(x-r+2+I(r*2-4),y-3-I(7),3,2,pal[2+I(4)])}
 function grove(x,y,a,b){for(let j=0;j<=a;j+=12)bush(x+j,y,b)}
 function bench(x,y){f(x,y,21,4,'#94774577');for(let a of [1,16])f(x+a,y-11,3,13,'#544339');for(let j=0;j<3;j++){box(x-1,y-11+j*4,23,4,'#da874a');f(x,y-10+j*4,19,1,'#ffc972')}}
 const lamps=[]
 function lamp(x,y){lamps.push([x,y-26]);oval(x+3,y,6,2,'#4b533c66');f(x-3,y-2,7,4,'#354543');f(x-1,y-23,3,23,'#485053');f(x,y-21,1,17,'#a69063');box(x-4,y-29,9,9,'#ffcb60','#333c42');f(x-2,y-28,3,6,'#fff7c6');f(x-5,y-30,11,2,'#3e4745');f(x-3,y-32,7,2,'#56615d');f(x-1,y-34,3,2,'#3d4245')}
 for(const b of buildings){
 if(['garden','plaza','park'].includes(b.type))continue
 let x=b.x,y=b.y,w=b.w,h=b.h
 f(x+2,y+9,w+7,h-3,'#56604450');f(x+6,y+h-12,w+12,15,'#62754055')
 f(x-4,y+h-5,w+7,10,'#ceb181');f(x-3,y+h-4,w+5,7,'#f7dd9c')
 if(b.type!=='gate'){grove(x+4,y+h+2,Math.min(52,w*.28),4);grove(x+w*.7+3,y+h+2,Math.min(53,w*.28-4),2);lamp(x+R(w*.34),y+h+8)}
 }
 function tree(x,y,k=0,scale=1){
  let p=palettes[k];let r=R(23*scale),h=R(r*1.6)
  oval(x+7,y+2,r,R(r*.38),'#49533748');oval(x+2,y,r-5,5,'#4c523a5c')
  f(x-4,y-h,9,h+1,'#653b2c');f(x-3,y-h+4,6,h-5,'#9d5b35');f(x-2,y-h+7,2,h-11,'#d38a49')
  for(let a of [-1,1])for(let j=0;j<12;j++){f(x+a*(j+2),y-11-j,3,4,'#673d2b');f(x+a*(j+2)+1,y-11-j,1,2,'#ad7138')}
  f(x-6,y-2,3,4,'#693b2e');f(x+4,y-2,3,4,'#794232')
  let lobes=[[-.48,.23,.54],[-.07,.40,.62],[.47,.20,.54],[.44,-.3,.49],[-.25,-.24,.66],[.08,-.66,.52]]
  for(let [ux,uy,sz] of lobes){
   let u=x+R(ux*r),v=y-h+R(uy*r),a=R(r*sz),b=R(a*.89);
   oval(u,v+1,a+1,b+1,p[0]);oval(u,v,a,b,p[1]);oval(u-1,v-2,a-1,b-1,p[2]);oval(u-2,v-4,a-3,b-3,p[3]);oval(u-3,v-6,a-5,b-5,p[4])
   for(let i=0;i<a*2;i++){let t=I(a*2)-a,l=I(b*2)-b;if(t*t+l*l>a*a)continue
    let c=Math.min(6,Math.max(0,R(2.3-(l+t*.5)/b*2)+I(3)-1))
    f(u+t-1,v+l-1,3+I(3),2,p[c]);f(u+t,v+l-2,2,4,p[c]);if(i%3===1)f(u+t-1,v+l-2,2,1,p[Math.min(c+1,6)])
   }
  }
  for(let j=0;j<11;j++)f(x+I(r*2)-r,y-I(8)+5,I(3)+1,1,p[I(5)+1])
 }
 const objs=[],trees=[]
 function plant(x,y,k,s=1,force=false){
 if(!force&&(buildings.some(b=>x>b.x-7&&x<b.x+b.w+7&&y>b.y-3&&y<b.y+b.h+9||Math.abs(x-b.X)<25&&Math.abs(y-b.Y)<49)||fields.some(([a,b,w,h])=>x>a&&x<a+w&&y>b&&y<b+h)||roads.some(r=>r.kind!=='path'&&x>r.x-r.w/2-2&&x<r.x2+r.w/2+2&&y>r.y-r.w/2-2&&y<r.y2+r.w/2+2)))return
 if(trees.some(t=>(t.x-x)**2+(t.y-y)**2<25**2))return
 trees.push({x,y});Campus.avoidTree(x,y);objs.push({y,draw:()=>tree(x,y,k,s)})
 }
 for(let x=22;x<W;x+=39)for(let y of [695,970,1354,1622,1914]){
 if(y===970&&x<788)continue
 plant(x,y-30,pick([0,1,0,0,2]),.88+rand()*.27);plant(x+6,y+36,pick([0,1,2,4,0]),.78+rand()*.34)}
 for(let x of [45,245,488,786,1108,1392,1660,1872])for(let y=21;y<H;y+=48){for(let j of [-1,1])plant(x+j*30,y,x===1108?0:pick([0,1,0,2,4]),.89+rand()*.25)}
 for(let i=0;i<2850;i++){let x=I(W),y=I(H);if(I(5)>1&&trees.some(t=>(t.x-x)**2+(t.y-y)**2<41**2))continue;plant(x,y,pick([0,1,2,3,4,4,2,0]),.72+rand()*.42)}
 for(let i=0;i<3;i++){
 for(let x=4;x<W;x+=31)for(let y of [9+i*17,H+15-i*12])plant(x,y,pick([0,2,1,4]),1.1,true)
 for(let y=20;y<H;y+=30)for(let x of [5+i*10,W-i*13])plant(x,y,pick([0,2,1,4]),1.1,true)}
 for(let i=0;i<2;i++){fence(275+i*256,1261,172);fence(279+i*254,841,165)}
 for(let x of [303,562,696,855,1029,1450,1595])for(let y of [1329,1596]){bench(x,y);lamp(x-7,y)}
 for(let i=0;i<8500;i++){let x=I(W),y=I(H);f(x,y,I(3)+1,1,pick(['#ebb94b','#ffda5e','#d49033','#ffd07b']))}
 for(const b of buildings)objs.push({y:b.y+b.h,draw:()=>{
 if(b.type==='garden'){
  let {x,y,w,h}=b;box(x,y,w,h,'#c4874a','#966239');fence(x,y,w);for(let i=0;i<4;i++){box(x+5,y+5+19*i,w-10,14,'#995933','#804e35');for(let j=0;j<31;j++)f(x+7+I(w-15),y+8+i*19+I(10),2,1,'#cc8349')}
  for(let j=0;j<3;j++)for(let a of [0,w-4])bush(x+a,y+10+j*27,2,6)
 }else if(b.type==='plaza'||b.type==='park'){
  let {X:x,y,w,h}=b;y+=R(h*.5)
  oval(x,y,R(w*.49),R(h*.47),'#f0ce88');oval(x,y,48,39,'#fcdfaa');oval(x,y,33,26,'#af9c75');oval(x,y-3,32,26,'#faf1d0');oval(x,y-4,29,22,'#53a7ad');oval(x,y-6,25,19,'#84d1c4')
  for(let i=0;i<47;i++) f(x-17+I(32),y-17+I(21),4,1,'#d7f9da')
  box(x-3,y-33,7,34,'#ffeece');oval(x,y-25,15,5,'#ba945c');oval(x,y-27,15,4,'#fff6c9');oval(x,y-28,11,3,'#65bbbe')
  for(let a of [-1,1]){lamp(x+a*52,y+9);bench(x+a*52-10,y+27);grove(x+a*48-17,y-26,42,4)}
 }else{c.save();window.paintBuilding(c,b);c.restore()}
 }})
 objs.sort((a,b)=>a.y-b.y).forEach(o=>o.draw())
 return lamps
}
window.makeLand=makeLand
})();
