import {T,RoundedBoxGeometry,pi,tex,form,group,box,mat,lit,wire,cylinder,tile} from './cinema-kit.js';

const {sin,cos,abs,min,max,exp}=Math;
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function lines(ctx,w,h,color,n,seed){
 const rand=random(seed);
 ctx.fillStyle=color;
 for(let j=0;j<n;j++)ctx.fillRect(w*rand(),h*rand(),.6+rand()*1.2,.5+rand()*1.5)
}
// Each plank is cut along the grain. Fine end scratches run perpendicular
// to the repeated wear from the spectator's wrist.
function timber(rail){
 const rand=random(1263);
 return tex(512,512,(c,w,h)=>{
  c.fillStyle=rail?'#70402a':'#593524';c.fillRect(0,0,w,h);
  for(let i=0;i<600;i++){
   const x=rand()*w,shift=sin(x*.141)*8;
   c.strokeStyle=i%4?'#180f0c1d':'#e099501a';c.lineWidth=.2+rand()*2.28;
   c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+14+shift,133,x-15,332,x+4,h);c.stroke()
  }
  if(rail){
   for(let i=0;i<236;i++){
    const x=rand()*w,y=rand()*h;
    c.strokeStyle=i%4?'#deac7285':'#2713119b';c.lineWidth=.78+rand()*2.1;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+(rand()-.5)*23,y+(rand()-.5)*78);c.stroke()
   }
   for(let i=0;i<22;i++){
    const x=i%2?w-1:1,y=rand()*h;
    const fade=c.createRadialGradient(x,y,1,x,y,67+rand()*71);
    fade.addColorStop(0,'#c58c5a75');fade.addColorStop(1,'#b67b4800');
    c.fillStyle=fade;c.fillRect(0,0,w,h)
   }
  }else{
   c.lineWidth=8;c.strokeStyle='#301907';c.strokeRect(25,38,w-50,h-76);
   c.lineWidth=2;c.strokeStyle='#b67d4d';c.strokeRect(32,44,w-64,h-88)
  }
  lines(c,w,h,'#26171326',8000,129)
 })
}
function velour(){
 const rand=random(3017);
 return tex(512,512,(c,w,h)=>{
  c.fillStyle='#942c36';c.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){
   const x=(i+.5)*w/7;
   const g=c.createLinearGradient(x-38,0,x+38,0);
   g.addColorStop(0,'#1d070f70');g.addColorStop(.11,'#18070c13');g.addColorStop(.27,'#f87a6313');
   g.addColorStop(.81,'#f4825714');g.addColorStop(1,'#260b1066');
   c.fillStyle=g;c.fillRect(x-38,0,76,h)
  }
  for(let i=0;i<72;i++){
   const x=rand()*w,y=rand()*h;
   const g=c.createRadialGradient(x,y,.5,x,y,4+rand()*37);
   g.addColorStop(0,i%3?'#150c0619':'#d9856627');g.addColorStop(1,'#2e131200');c.fillStyle=g;c.fillRect(x-46,y-46,92,92)
  }
  for(let y=0;y<h;y+=3){c.fillStyle='#200d1212';c.fillRect(0,y,w,1)}
  lines(c,w,h,'#ffd7bc2b',21000,703);lines(c,w,h,'#190e1745',20500,44)
 })
}
function brassPlate(c,x,y,w,h,label,large=false){
 const size=min(w/11,h*.33);
 c.save();c.translate(x,y);
 const g=c.createLinearGradient(0,0,.04*w,h);
 for(const [f,col] of [[0,'#f4d99b'],[.08,'#c1975b'],[.64,'#907147'],[.9,'#ab8b5d'],[1,'#513417']])g.addColorStop(f,col);
 c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='#34231e';c.fillRect(size*.31,size*.28,w-size*.62,h-size*.56);
 c.strokeStyle='#be9261';c.lineWidth=h*.016;c.strokeRect(size*.51,size*.43,w-size*1.02,h-size*.86);
 c.font='bold '+Math.round(h*(large?.63:.67))+'px Consolas,monospace';
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f4d79a';c.fillText(label,w*.5,h*.532,w*.743);
 for(const side of [.069,.931]){
  c.fillStyle='#a27a4c';c.beginPath();c.arc(w*side,h*.5,h*.045,0,pi*2);c.fill();
  c.fillStyle='#3e2b1c';c.fillRect(w*side-h*.038,h*.495,h*.077,h*.012)
 }
 lines(c,w,h,'#0e0a0819',large?3200:290,1023);c.restore()
}
export function seatPlate(id){
 return tex(508,154,(c,w,h)=>brassPlate(c,0,0,w,h,'04 / '+id,true))
}
export function finishes(kit){
 const back=timber(false),edge=timber(true),velvet=velour();
 kit.bent=mat(0xffe2bd,{map:back,specular:0x32251c,shininess:17});
 kit.rail=mat(0xd8bd9f,{map:edge,specular:0x2c211a,shininess:16,bumpMap:edge,bumpScale:.00083});
 kit.piping=mat(0xd7b6af,{map:velvet,specular:0x241310,shininess:10});
 kit.stitch=mat(0x45171b,{specular:0x140c0e});
 kit.trim=mat(0xa67a3e,{shininess:34,specular:0x887458});
 kit.heel=mat(0x2a3130,{specular:0x49453d,shininess:16});
 kit.velvet=mat(0xf1d6d2,{map:velvet,specular:0x371c1a,shininess:13,bumpMap:velvet,bumpScale:.00075});
 kit.floorTags=mat(0xffe3bf,{map:tex(13*148,6*52,(c)=>{
  for(let row=0;row<6;row++)for(let i=0;i<13;i++){
   const number=String(i+6).padStart(2,'0');
   brassPlate(c,i*148,row*52,148,52,'0'+(row+1)+' / '+number)
  }
 }),specular:0x563a2d});
 const carpet=tex(256,768,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,w,0);
  for(const [f,color] of [[0,'#2a1715'],[.085,'#612122'],[.36,'#7f2f2b'],[.53,'#673027'],[.87,'#602221'],[1,'#241915']])grad.addColorStop(f,color);
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let side=0;side<2;side++){
   c.save();if(side){c.translate(w,0);c.scale(-1,1)}
   c.strokeStyle='#b68e5b';c.lineWidth=1.4;
   for(let j=0;j<32;j++){const y=24*j;c.strokeRect(19,y+3,8,16);c.fillStyle='#b69065';c.fillRect(22,y+8,3,6)}
   c.fillRect(17,0,1,h);c.fillRect(29,0,1,h);c.restore()
  }
  lines(c,w,h,'#debc8c24',14030,412);lines(c,w,h,'#26131252',17884,216)
 });
 kit.runner=mat(0xfbe4db,{map:carpet,specular:0x0b0a08,bumpMap:carpet,bumpScale:.002})
}

const cushion=new RoundedBoxGeometry(.678,.155,.567,1,.061);
const rear=new RoundedBoxGeometry(.729,.657,.111,1,.046);
const back=new RoundedBoxGeometry(.706,.748,.162,1,.073);
const nearbyCushion=new RoundedBoxGeometry(.68,.156,.57,3,.058);
const nearRail=new RoundedBoxGeometry(.093,.062,.536,2,.022);
const brassTip=new RoundedBoxGeometry(.089,.054,.048,1,.014);
const shell=new RoundedBoxGeometry(.719,.751,.147,2,.072);
const rolled=new RoundedBoxGeometry(.67,.684,.095,3,.047);
const shoulders=new T.PlaneGeometry(.606,.593,42,25);
const pts=shoulders.attributes.position;
for(let i=0;i<pts.count;i++){
 const x=pts.getX(i),y=pts.getY(i);
 const vertical=.0075*cos(x/.606*14*pi);
 const press=exp(-(((abs(x)-.173)/.023)**2+(y/.025)**2));
 const bow=.031*(x/.31)**2+.01*(y/.31)**2;
 pts.setZ(i,.026+vertical-.021*press-bow*.57)
}
shoulders.computeVertexNormals();
function seatNumber(seat,skin,row,number){
 const patch=new T.PlaneGeometry(.199,.068),uv=patch.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(number-6+.019+uv.getX(i)*.962)/13,1-(row+.032+(1-uv.getY(i))*.936)/6);
 form(seat,patch,skin,0,.799,.393).rotation.x=.115
}
export function chairModel(parent,x,z,kit,adjacent=false,row=3,number=12){
 const {dark,rail,brass,heel,velvet,piping,stitch,trim,bent}=kit;
 const seat=group(parent,x,0,z);
 box(seat,dark,0,.203,0,.125,.391,.25);box(seat,dark,0,.029,0,.432,.048,.375);
 const pad=form(seat,adjacent?nearbyCushion:cushion,velvet,0,.388,-.03);
 form(seat,adjacent?shell:back,velvet,0,.711,.25).rotation.x=.117;
 form(seat,rear,bent,0,.653,.316).rotation.x=.115;
 if(adjacent){
  const insert=group(seat,0,.704,.161);insert.rotation.y=pi;insert.rotation.x=.117;
  form(insert,rolled,piping,0,0,-.025);
  form(insert,shoulders,velvet,0,-.003,.013);
  for(const s of [-1,1]){
   const button=cylinder(insert,stitch,s*.173,0,.015,.012,.012,pi/2);
   button.position.z=.019;
   wire(insert,stitch,[[s*.295,-.258,.024],[s*.295,.203,.024],[s*.29,.257,.024],[s*.268,.278,.024],[s*.213,.281,.024],[0,.281,.024]],.0027);
  }
  box(seat,trim,0,.967,.157,.334,.106,.019).rotation.x=.117;
  box(seat,trim,0,.818,.399,.332,.11,.016).rotation.x=.115
 }else seatNumber(seat,kit.floorTags,row,number);
 for(const k of [-1,1]){
  const side=k*.373;
  box(seat,heel,side,.344,-.01,.049,.68,.056);
  if(!adjacent){
   box(seat,rail,side,.692,-.015,.085,.056,.521);
   box(seat,trim,side,.691,-.268,.083,.049,.023);
   continue
  }
  form(seat,nearRail,rail,side,.692,-.015);
  form(seat,brassTip,trim,side,.69,-.264);
  box(seat,dark,side,.648,-.017,.058,.027,.427);
  box(seat,heel,side,.544,.083,.04,.233,.033).rotation.x=.728;
  box(seat,heel,side,.351,.023,.06,.151,.145);
  const pivot=cylinder(seat,brass,side,.379,.023,.053,.071);pivot.rotation.z=pi/2;
  for(const dx of [-1,1]){
   cylinder(seat,heel,side+dx*.038,.379,.023,.03,.011).rotation.z=pi/2;
   cylinder(seat,trim,side+dx*.045,.379,.023,.013,.011).rotation.z=pi/2
  }
  for(let j=0;j<3;j++)box(seat,brass,side,.655,.068+j*.027,.073,.008,.007);
  for(const t of [-.249,.114]){
   cylinder(seat,trim,side,.723,t,.009,.0021);
   cylinder(seat,heel,side,.724,t,.0068,.0025);
   box(seat,dark,side,.7256,t,.009,.0008,.0017).rotation.y=t*6;
   for(const d of [-1,1])box(seat,trim,side+.023*d,.7232,t+.007*d,.0011,.0006,.014).rotation.y=.17*d
  }
  box(seat,dark,side,.018,-.015,.101,.026,.238);
  for(const t of [-.089,.065])cylinder(seat,trim,side,.032,t,.009,.007)
 }
 return {seat,pad}
}
