import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {clothSurface,cord} from './dorm-fabric.js';
const {PI,sin,cos,abs}=Math;
function scuffs(ctx,n,seed,count){
 let state=seed;
 for(let i=0;i<count;i++){
  state=Math.imul(state,1664525)+1013904223>>>0;
  const u=state/4294967296;
  state=Math.imul(state,1664525)+1013904223>>>0;
  const v=state/4294967296;
  ctx.fillStyle=i%3?'#2d241d18':'#e2dac61f';
  ctx.fillRect(u*n,v*n,i%4?.8:3,1+i%3)
 }
}
export function supplies(p){
 const {shape,phong,tex}=p;
 const rounded=(parent,mat,x,y,z,w,h,d,r=.011)=>shape(new RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z,parent);
 const contact=tex(96,(c,n)=>{
  const g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);
  g.addColorStop(0,'#000c');g.addColorStop(.38,'#0007');g.addColorStop(.79,'#0001');g.addColorStop(1,'#0000');
  c.fillStyle=g;c.fillRect(0,0,n,n)
 });
 const shadow=p.alpha(contact,.88,0x080906);
 const shade=(parent,x,y,z,w,d)=>p.plane(shadow,x,y,z,w,d,parent,0,-PI/2);
 const tube=(parent,m,arr,r=.005,steps=10)=>cord(p,parent,m,arr,r,steps,5);
 const board=tex(384,(c,n)=>{
  c.fillStyle='#75644e';c.fillRect(0,0,n,n);
  for(let i=0;i<n;i++){
   c.fillStyle=i%3?'#c1ad820a':'#14151320';
   c.fillRect(0,i,n,1+sin(i*3)*.32)
  }
  for(let i=0;i<46;i++){
   c.strokeStyle='#2f1f172e';c.lineWidth=.9;c.beginPath();c.moveTo(0,i*8.3);
   c.bezierCurveTo(84,i*8.3+4,207,i*8.3-13,n,i*8.3+3);c.stroke()
  }
  scuffs(c,n,42,16000)
 });
 const wood=phong(0xffffff,board,0x101210);wood.shininess=9;
 const enamel=phong(0x374b4c),pressed=phong(0x283334),cedar=phong(0x68533c),chalk=phong(0xb4aa8b);
 const red=phong(0x733930),steel=phong(0x58615e),paper=phong(0xc5baa0),dust=phong(0x625c51);
 return {rounded,shade,tube,wood,enamel,pressed,cedar,chalk,red,steel,paper,dust}
}

export function slippers(p,parent,s,x,y,z,rotation,color,scale=1){
 const pair=p.group(parent,x,y,z);pair.rotation.y=rotation;pair.scale.setScalar(scale);
 const strap=p.phong(color);strap.side=T.DoubleSide;
 for(const k of [-1,1]){
  const shoe=p.group(pair,.087*k,0,k*.026);
  shoe.rotation.y=k*.14;
  const geo=new T.CylinderGeometry(1,1,.025,22),pt=geo.attributes.position;
  for(let i=0;i<pt.count;i++){
   const u=pt.getX(i),v=pt.getZ(i),q=.81+.32*abs(v)-.09*v;
   pt.setXYZ(i,.074*u*q+.009*k*v,pt.getY(i)+.014+.021*Math.max(0,-v-.65),.15*v)
  }
  geo.computeVertexNormals();p.shape(geo,p.dark,0,0,0,shoe);
  const foot=p.shape(geo,s.dust,0,.023,0,shoe);foot.scale.set(.931,.3,.94);
  const sample=(u,v)=>{
   const a=PI*u,d=sin(a),l=.094*(v-.5);
   return [.068*cos(a)-.004*k,.028+.073*d-.014*v,-.046+l+.008*d]
  };
  p.shape(clothSurface(12,5,sample),strap,0,0,0,shoe);
  const edge=Array.from({length:13},(_,i)=>sample(i/12,.95));
  s.tube(shoe,s.chalk,edge,.0022,12);
  s.shade(shoe,0,.003,.004,.278,.472)
 }
}
export function kettle(p,parent,s,x,y,z,tint){
 const g=p.group(parent,x,y,z);
 const shell=p.phong(tint);
 p.rod(shell,0,.154,0,.061,.279,'y',g);
 p.rod(s.pressed,0,.012,0,.063,.023,'y',g);
 p.rod(s.steel,0,.29,0,.062,.013,'y',g);
 p.rod(s.chalk,0,.317,0,.058,.044,'y',g);
 p.rod(shell,0,.337,0,.052,.009,'y',g);
 for(let i=0;i<4;i++)p.rod(s.pressed,0,.059+i*.008,0,.062,.002,'y',g);
 s.tube(g,s.pressed,[[.043,.272,0],[.084,.258,0],[.099,.236,0],[.097,.166,0],[.06,.139,0]],.009,9);
 s.shade(g,0,.002,0,.257,.264)
}
function bag(p,bed,s){
 const pack=p.group(bed,-.478,0,-2.641);pack.rotation.y=.223;
 const clothMat=p.phong(0x304149);
 s.shade(pack,0,.004,.026,.768,.572);
 s.rounded(pack,clothMat,0,.211,.014,.332,.422,.224,.066);
 s.rounded(pack,s.pressed,0,.127,.118,.283,.194,.111,.041);
 s.rounded(pack,clothMat,0,.139,.137,.259,.137,.078,.034);
 for(const k of [-1,1]){
  s.tube(pack,p.dark,[[k*.105,.386,-.051],[k*.15,.31,-.154],[k*.188,.14,-.122],[k*.161,.047,-.067]],.019,9);
  s.tube(pack,s.enamel,[[.148*k,.067,.063],[k*.146,.288,.076],[k*.115,.389,.077],[0,.408,.083]],.006,11);
  p.box(s.steel,k*.151,.16,.092,.023,.023,.013,pack)
 }
 s.tube(pack,p.dark,[[-.069,.415,0],[-.039,.463,-.02],[.046,.459,-.024],[.066,.414,-.026]],.012,10);
 p.box(s.red,-.068,.161,.179,.077,.029,.006,pack).rotation.z=.034;
 p.box(s.chalk,-.065,.161,.183,.044,.004,.002,pack);
 p.box(s.steel,.074,.195,.169,.009,.037,.008,pack).rotation.z=-.19;
 p.box(p.dark,0,.195,.171,.184,.004,.006,pack);
}
function books(p,parent,s,x,y,z){
 const group=p.group(parent,x,y,z);let at=0;
 const colors=[s.red,p.bag,s.enamel,s.cedar,s.pressed];
 for(let j=0;j<5;j++){
  const width=.341-j*.012,depth=.221-j*.004,h=[.038,.024,.026,.044,.023][j];
  const b=p.group(group,.022*cos(j*4),at,0);b.rotation.y=.143*sin(j*3.46)-.089;
  const color=colors[j];
  p.box(j%2?s.chalk:s.paper,0,h/2,-.002,width-.01,h-.004,depth-.009,b);
  for(const v of [.0015,h-.0015])p.box(color,0,v,0,width,.003,depth,b);
  p.box(color,0,h/2,depth/2-.004,width,h,.01,b);
  p.box(s.chalk,-width*.324,h/2,depth/2+.002,width*.147,h*.51,.003,b);
  p.box(s.dust,-width*.32,h*.52,depth/2+.0036,width*.118,.002,.001,b);
  for(let t=0;t<2;t++)p.box(s.paper,width*(.302+t*.048),h/2,depth/2+.002,.003,h*.714,.001,b);
  p.box(s.chalk,0,h/2,depth/2+.002,width*.286,.003,.001,b);
  if(j===2)p.box(s.red,.036,h*.67,depth*.61,.015,.001,.088,b);
  at+=h+.0002
 }
 s.shade(group,0,.0019,.018,.647,.415)
}
function lamp(p,bed,s){
 const base=p.group(bed,1.404,.77,-2.724);
 const lid=p.phong(0x365450,null,0x181b18);
 s.shade(base,0,.001,0,.403,.392);
 p.rod(s.pressed,0,.014,0,.119,.028,'y',base);p.rod(lid,0,.031,0,.108,.018,'y',base);
 p.rod(s.steel,0,.196,0,.014,.345,'y',base);
 s.tube(base,lid,[[0,.334,0],[-.007,.421,0],[-.05,.447,.004],[-.213,.403,.021],[-.268,.38,.028]],.016,12);
 p.rod(s.steel,0,.353,0,.032,.048,'z',base);
 const head=p.group(base,-.268,.358,.028);head.rotation.z=-.169;
 const shade=new T.CylinderGeometry(.064,.136,.118,24);
 p.shape(shade,lid,0,0,0,head);
 p.rod(lid,0,.066,0,.044,.053,'y',head);
 p.rod(s.steel,0,-.059,0,.137,.008,'y',head);
 p.rod(p.flat(0xfbd89c),0,-.062,0,.121,.007,'y',head);
 p.plane(p.alpha(p.glowMap,.38,0xf7b66a),-.281,.291,.128,1.044,.889,base);
 s.tube(base,p.dark,[[0,.013,-.081],[-.014,.01,-.174],[.066,-.116,-.28],[.102,-.45,-.239],[.07,-.708,-.205]],.004,13)
}

export function studentLife(p,bed,s,idlePhone=bed){
 // Warm light comes from the existing desk lamp. Preserve the sightline over
 // the table and across the aisle to the hand on the upper bunk.
 s.rounded(bed,s.wood,1.234,.741,-2.508,.783,.058,.838,.019);
 p.box(s.cedar,1.236,.681,-2.16,.726,.094,.066,bed);
 p.box(s.steel,1.23,.682,-2.119,.102,.015,.02,bed);
 for(const dx of [-.317,.317])for(const dz of [-.324,.324]){
  p.box(p.frame,1.234+dx,.356,-2.508+dz,.043,.711,.045,bed);
  p.box(p.dark,1.234+dx,.017,-2.508+dz,.051,.033,.052,bed);
  s.shade(bed,1.234+dx,.003,-2.508+dz,.244,.243)
 }
 s.shade(bed,1.241,.002,-2.516,1.54,1.66);
 const stool=p.group(bed,1.323,0,-1.934);stool.rotation.y=.28;
 s.rounded(stool,s.wood,0,.408,0,.345,.038,.314,.012);
 for(const k of [-1,1]){
  p.box(p.veneer,k*.137,.195,0,.033,.39,.286,stool);
  s.shade(stool,.137*k,.004,0,.191,.546)
 }
 p.box(s.cedar,0,.145,0,.278,.05,.05,stool);
 books(p,bed,s,1.07,.771,-2.42);
 kettle(p,bed,s,1.472,.771,-2.291,0x424e4c);
 lamp(p,bed,s);bag(p,bed,s);
 slippers(p,bed,s,.018,.001,-2.273,.286,0x445b63);
 const paper=p.tex(256,(c,n)=>{
  c.fillStyle='#dcd5bc';c.fillRect(0,0,n,n);
  for(let i=0;i<14;i++){c.fillStyle='#51686189';c.fillRect(12,38+i*14,233,1)}
  c.fillStyle='#302d27';c.font='bold 15px KaiTi';c.fillText('电影社　借用登记',18,25);
  c.font='16px KaiTi';c.fillText('林砚　　相机',19,53);c.fillText('牛牛　　脚架',19,82);
  c.strokeStyle='#702e21';c.lineWidth=3;c.beginPath();c.ellipse(178,76,31,21,-.25,0,PI*2);c.stroke();
  scuffs(c,n,86,5700)
 });
 const pad=p.group(bed,1.228,.774,-2.242);pad.rotation.y=.169;
 p.box(s.pressed,0,.004,0,.214,.008,.214,pad);
 p.plane(p.phong(0xffffff,paper),0,.009,0,.21,.211,pad,0,-PI/2);
 p.rod(p.dark,.033,.016,.005,.005,.167,'z',pad).rotation.y=.315;
 p.rod(s.steel,.064,.016,.089,.0055,.023,'z',pad).rotation.y=.315;
 const phone=p.group(idlePhone,.354,.546,-3.144);phone.rotation.y=.117;
 s.rounded(phone,p.dark,0,.011,.012,.088,.018,.166,.008);
 p.box(p.flat(0x44706d),0,.022,.012,.079,.004,.152,phone);
 p.box(s.steel,.002,.013,.104,.016,.008,.019,phone);
 s.tube(idlePhone,s.chalk,[[.366,.559,-3.04],[.367,.56,-2.99],[.365,.529,-2.937],[.369,.424,-2.918],
  [.393,.306,-2.914],[.479,.228,-2.981],[.716,.206,-3.032],[.837,.332,-3.019],[.916,.474,-2.964],[.935,.631,-2.951],
  [.946,.747,-2.94],[.979,.797,-2.89],[1.048,.796,-2.853]],.0056,38);
 s.rounded(bed,s.chalk,1.141,.797,-2.841,.226,.048,.077,.009);
 for(let i=0;i<3;i++)p.box(p.dark,1.066+.073*i,.822,-2.838,.029,.004,.023,bed);
 p.box(s.paper,1.137,.846,-2.838,.043,.046,.041,bed);
 // Under-bed laundry crate and a faded label. No additional interactive cues.
 const box=p.group(bed,.097,0,-3.294);
 s.rounded(box,p.veneer,0,.125,0,.627,.235,.416,.022);
 s.rounded(box,s.pressed,0,.25,0,.647,.043,.429,.011);
 for(const x of [-.213,.213])p.box(s.dust,x,.108,.208,.01,.184,.01,box);
 p.box(s.chalk,.05,.161,.213,.104,.056,.004,box);
 p.box(s.dust,.05,.166,.216,.072,.007,.002,box);
 s.shade(box,0,.002,.012,1.268,.908);
 const pinned=p.group(bed,1.482,1.713,-4.636);
 for(let i=0;i<4;i++){
  const card=p.group(pinned,(i%2-.5)*.216,.17*Math.floor(i/2),.012*i);
  card.rotation.z=.105*cos(i*2.3);
  p.box(s.paper,0,0,0,.191,.131,.004,card);
  p.box(i%2?s.pressed:p.bag,0,.006,.003,.174,.101,.003,card);
  p.box(s.cedar,0,.073,.005,.031,.024,.004,card)
 }
}
