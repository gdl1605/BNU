import * as T from 'three';
import {clothSurface,cluster,mineral} from './dorm-fabric.js';

const {PI,sin,cos}=Math;
function spill(p,parent,x,y,z,w,h,tint,opacity){
 const m=p.alpha(p.glowMap,opacity,tint);
 m.blending=T.AdditiveBlending;
 p.plane(m,x,y,z,w,h,parent)
}

// The bag sits on the top book, with gusseted sides and a folded paper lip.
function supper(p,s,root){
 const bag=p.group(root,1.047,.927,-2.425);bag.rotation.y=-.071;
 const kraft=p.phong(0x765032),fold=p.phong(0x553623),twine=p.phong(0x755134);
 const paper=(u,v)=>{
  const side=Math.min(3,Math.floor(u*4)),q=8*u-2*side-1;
  const w=.12+.006*sin(8*v),d=.081-.026*v*v;
  const tuck=(1-Math.abs(q))*.028*v;
  const x=[w*q,w-tuck,-w*q,-w+tuck][side];
  const z=[d,-d*q,-d,d*q][side];
  const crease=.002*sin(u*76+v)+.002*sin(35*v-20*u);
  return [x+.007*v,.363*v+.005*v*sin(PI*u*6),z+crease]
 };
 p.shape(clothSurface(32,10,paper),kraft,0,0,0,bag);
 for(const v of [.935,1])s.tube(bag,fold,Array.from({length:33},(_,i)=>paper(i/32,v)),.003,34);
 for(const k of [-1,1]){
  const z=k*.061;
  s.tube(bag,twine,[[-.061,.333,z],[-.064,.407,z],[-.039,.441,z+.006],[.034,.45,z],[.064,.412,z],[.064,.334,z]],.0055,15);
  for(const x of [-.061,.064])p.rod(fold,x,.334,z,.009,.011,'z',bag)
 }
 const receipt=p.tex(256,(c,n)=>{
  c.fillStyle='#e1d3b2';c.fillRect(0,0,n,n);
  c.textAlign='center';c.fillStyle='#743021';c.fillRect(5,11,246,142);
  c.fillStyle='#fff5d8';c.font='900 78px Microsoft YaHei, sans-serif';c.fillText('不放葱',128,109,232);
  c.fillStyle='#492d22';c.font='bold 26px SimHei, sans-serif';c.fillText('鲜 肉 馄 饨',128,188);
  for(let i=0;i<42;i++)c.fillRect(27+i*4.8,206,1+(i*13)%4,27)
 });
 receipt.anisotropy=4;
 // Follow the front fold to keep the receipt clear of the paper.
 const tag=clothSurface(12,6,(u,v)=>{
  const [x,y,z]=paper(.015+.22*u,.454+.428*v-.015*u);
  return [x,y,z+.0045]
 });
 p.shape(tag,p.flat(0xfae8d1,{map:receipt}),0,0,0,bag);
 p.box(s.chalk,.002,.318,.069,.076,.014,.004,bag).rotation.z=.053;
 for(const y of [.043,.051])p.box(fold,.001,y,.084,.237,.004,.003,bag);
 s.shade(bag,0,.001,0,.426,.268);

 const meal=p.group(root,.98,.77,-2.205);
 p.shape(new T.CylinderGeometry(.097,.068,.083,24),s.chalk,0,.042,0,meal);
 p.shape(new T.CylinderGeometry(.092,.08,.036,24),s.red,0,.053,0,meal);
 p.rod(s.cedar,0,.086,0,.094,.005,'y',meal);
 p.shape(new T.TorusGeometry(.097,.004,5,28),s.paper,0,.085,0,meal).rotation.x=PI/2;
 const wrapper=p.phong(0xb69e75),filling=p.phong(0xaa845a);
 const dumpling=new T.SphereGeometry(1,8,5);
 const skin=clothSurface(9,4,(u,v)=>{
  const a=(u-.5)*3.42,r=.022+.007*v+.003*sin(19*u);
  return [r*sin(a),.008*v+.007*cos(16*u)*v,-r*cos(a)]
 });
 for(const [x,z,a] of [[-.034,.045,.4],[.015,.051,1.8],[-.059,.001,-.96],[-.007,.001,2.32],[-.03,-.054,1.17],[.026,-.05,-1.5]]){
  const pouch=p.group(meal,x,.088,z);pouch.rotation.y=a;
  p.shape(dumpling,filling,0,0,0,pouch).scale.set(.019,.012,.021);
  p.shape(skin,wrapper,0,.002,.007,pouch)
 }
 for(const x of [.069,.081]){
  const stick=p.rod(twine,x,.093,.005,.0037,.217,'z',meal);
  stick.rotation.set(PI/2,.16,0,'YXZ')
 }
 s.shade(meal,0,.001,.001,.331,.273)
}

// The same slack cord and paired blue curtain panels as in the earlier 412.
function readingLight(p,s,root){
 const lamp=p.group(root,.197,1.533,-2.937);
 s.rounded(lamp,s.pressed,0,0,0,.091,.09,.069);
 p.box(s.steel,0,-.032,.036,.092,.011,.006,lamp);
 s.tube(lamp,s.cedar,[[0,-.025,.021],[.045,-.036,.039],[.087,-.018,.053],[.124,-.005,.057],[.141,-.026,.054]],.01,11);
 const head=p.group(lamp,.141,-.026,.054);
 head.rotation.z=.141;
 p.rod(s.steel,0,0,0,.036,.05,'y',head);
 p.shape(new T.CylinderGeometry(.044,.087,.072,20),s.enamel,0,-.051,0,head);
 p.rod(s.cedar,0,-.087,0,.088,.008,'y',head);
 const lit=p.flat(0xffe8ab);
 p.rod(lit,0,-.093,0,.083,.007,'y',head);
 const bulb=new T.SphereGeometry(1,10,7);
 p.shape(bulb,lit,0,-.092,0,head).scale.set(.044,.041,.045);
 spill(p,head,0,-.126,.071,.477,.473,0xffa03f,.62);
 spill(p,head,-.016,-.291,.083,.84,.972,0xff9931,.12);

 const cord=u=>[-1.23+2.06*u,2.412-.143*sin(PI*u),-3.066+.037*sin(PI*u)];
 s.tube(root,p.dark,Array.from({length:13},(_,i)=>cord(i/12)),.005,19);
 const amber=p.flat(0xffbf68),halo=p.alpha(p.glowMap,.4,0xffaa45);
 halo.blending=T.AdditiveBlending;
 for(let i=1;i<=11;i++){
  const [x,y,z]=cord(i/12),on=i!==2&&i!==8;
  p.rod(s.pressed,x,y-.011,z,.012,.027,'y',root);
  p.shape(bulb,on?amber:s.dust,x,y-.039,z,root).scale.set(.014,.024,.014);
  if(on)p.plane(halo,x,y-.041,z+.02,.29,.295,root)
 }
 const curtain=p.phong(0x33505b);curtain.side=T.DoubleSide;
 for(const sign of [-1,1]){
  const fold=(u,v)=>[
   -.06+sign*(1.145-(.295-.173*sin(PI*v))*u),
   .99+.754*v+.015*sin(31*u),
   -4.42+.037*cos(u*24+.63*v)+.01*sin(13*v)];
  p.shape(clothSurface(24,9,fold),curtain,0,0,0,root);
  p.box(s.cedar,-.06+sign*1.086,1.36,-4.376,.181,.041,.019,root);
  s.tube(root,s.enamel,Array.from({length:13},(_,i)=>fold(1,i/12)),.005,13)
 }
 p.rod(s.enamel,-.06,1.741,-4.42,.014,2.43,'x',root)
}

function handset(p,s,root,ladder){
 const x=ladder?.654:.333,y=ladder?1.366:.482,z=ladder?-2.87:-2.899;
 const phone=p.group(root,x,y,z);
 phone.rotation.set(-.093,ladder?-.132:-.1,ladder?-.062:.041,'YXZ');
 s.rounded(phone,s.steel,0,0,0,.112,.208,.019,.009);
 s.rounded(phone,p.dark,0,0,.004,.111,.206,.019,.009);
 p.box(s.steel,.056,.038,0,.005,.037,.01,phone);
 const display=p.tex(256,(c,n)=>{
  const sky=c.createLinearGradient(0,0,0,n);
  sky.addColorStop(0,'#39706c');sky.addColorStop(.3,'#87b9ab');sky.addColorStop(1,'#2a554c');
  c.fillStyle=sky;c.fillRect(0,0,n,n);
  c.textAlign='center';c.fillStyle='#e2efd3';c.font='bold 23px Microsoft YaHei, sans-serif';
  c.fillText('设　备',128,47);
  c.fillStyle='#dff5df';c.fillRect(0,66,n,84);
  c.fillStyle='#001312';c.font='900 142px Arial, sans-serif';c.save();c.scale(1,.61);c.fillText('412',128,228,224);c.restore();
  for(let i=0;i<19;i++){
   const h=7+23*Math.abs(sin(i*1.784)*cos(i*.481));
   c.fillStyle=i<13?'#b9efe6':'#40706c';c.fillRect(19+i*12,192-h/2,5,h)
  }
  c.fillStyle='#9bc8b9';c.fillRect(84,240,88,3)
 });
 display.anisotropy=4;
 p.plane(p.flat(0xffffff,{map:display}),0,-.002,.014,.102,.177,phone);
 p.box(s.dust,0,.093,.014,.027,.003,.001,phone);
 p.rod(s.pressed,.031,.093,.013,.0035,.003,'z',phone);
 spill(p,phone,0,0,.02,.457,.548,0x6ba59f,.185);
 if(ladder){
  // A short loop around the top rung, secured to both corners of the case.
  for(const side of [-1,1]){
   const a=x+.071*side;
   s.tube(root,s.red,[[x+.041*side,y+.084,z-.012],[a,1.53,-2.906],[a,1.582,-2.915],[a,1.612,-2.938],[a,1.597,-2.968],[a,1.555,-2.961],[x+.04*side,y+.081,z-.012]],.0063,13);
   p.box(s.chalk,a,1.542,-2.909,.021,.036,.015,root).rotation.x=-.176;
   p.box(s.cedar,side*.042,.092,-.012,.019,.025,.016,phone)
  }
 }else{
  // Canvas sling over the mattress lip. Route the charging cable back to the original socket.
  const pouch=p.group(root,.332,.381,-2.921);
  s.rounded(pouch,s.enamel,0,0,.003,.179,.101,.077,.014);
  p.box(s.steel,0,.034,.042,.169,.011,.007,pouch);
  p.box(s.chalk,-.031,.004,.043,.071,.019,.004,pouch);
  for(const side of [-1,1])s.tube(pouch,s.pressed,[[side*.07,.006,-.018],[side*.07,.121,-.022],[side*.07,.163,-.052],[side*.07,.166,-.11]],.009,10);
  s.tube(root,s.chalk,[[.369,.361,-2.912],[.394,.304,-2.917],[.479,.228,-2.981],[.716,.206,-3.032],[.837,.332,-3.019],[.916,.474,-2.964],[.935,.631,-2.951],[.946,.747,-2.94],[.979,.797,-2.89],[1.048,.796,-2.853]],.0056,28)
 }
}

function returnedCase(p,s,root){
 const pack=p.group(root,.782,.002,-1.892);pack.rotation.y=-.184;
 s.shade(pack,0,.001,.024,.675,.483);
 const sling=new T.CatmullRomCurve3([
  [-.175,.124,.038],[-.216,.089,.043],[-.241,.009,.103],[-.194,.007,.221],[-.062,.006,.243],
  [.038,.006,.213],[.18,.007,.241],[.239,.009,.153],[.21,.098,.055],[.177,.124,.026]
 ].map(q=>new T.Vector3(...q)));
 const strap=(u,v)=>{
  const point=sling.getPoint(u),tangent=sling.getTangent(u);
  const d=.039*(v-.5)/Math.max(.01,Math.hypot(tangent.x,tangent.z));
  return [point.x+d*tangent.z,Math.max(.004,point.y),point.z-d*tangent.x]
 };
 p.shape(clothSurface(36,2,strap),s.pressed,0,0,0,pack);
 p.box(s.steel,-.076,.011,.244,.022,.006,.046,pack).rotation.y=.15;
 s.shade(pack,0,.002,.21,.703,.179);
 s.rounded(pack,s.pressed,0,.096,0,.365,.192,.22,.029);
 s.rounded(pack,s.enamel,0,.18,0,.369,.058,.223,.025);
 s.rounded(pack,p.dark,0,.088,.087,.34,.15,.083,.018);
 p.box(s.steel,0,.169,.112,.321,.004,.006,pack);
 p.box(s.cedar,0,.143,.132,.302,.005,.006,pack);
 p.box(s.steel,-.056,.142,.142,.039,.012,.009,pack).rotation.z=.18;
 s.tube(pack,s.dust,[[-.086,.204,0],[-.065,.249,.005],[.064,.249,.005],[.087,.204,0]],.009,10);
 for(const side of [-1,1]){
  p.box(s.cedar,side*.127,.121,.132,.024,.123,.012,pack);
  p.box(s.steel,side*.127,.123,.144,.034,.046,.012,pack);
  p.box(p.dark,side*.127,.124,.152,.021,.028,.007,pack)
 }
 const patch=p.tex(128,(c,n)=>{
  c.fillStyle='#171917';c.fillRect(0,0,n,n);
  c.strokeStyle=c.fillStyle='#e3d3ac';c.lineWidth=3;c.strokeRect(4,5,n-8,n-10);
  c.textAlign='center';c.font='bold 19px SimHei, sans-serif';c.fillText('京师电影社',64,44);
  c.scale(1,1.96);c.font='bold 29px monospace';c.fillText('CAM 03',64,54)
 });
 patch.anisotropy=8;
 p.plane(p.flat(0xa79978,{map:patch}),0,.091,.131,.174,.079,pack);
 const tape=p.group(root,1.315,.791,-2.49);
 p.shape(new T.CylinderGeometry(.061,.061,.04,26,1,true),s.paper,0,0,0,tape);
 p.shape(new T.RingGeometry(.036,.061,26),s.chalk,0,.02,0,tape).rotation.x=-PI/2;
 p.shape(new T.CylinderGeometry(.036,.036,.04,26,1,true),s.cedar,0,0,0,tape);
 p.box(s.paper,.041,-.002,.044,.065,.037,.002,tape).rotation.y=.379;
 s.shade(tape,0,-.019,0,.244,.193)
}

// Build each optional prop once. Reusing the hall on a replay must clear
// earlier replies, including the handset and the pulled-back curtain.
export function pactDetails(p,live,s,drapes,idlePhone){
 const solid=mineral();
 cluster(drapes,solid);cluster(idlePhone,solid);
 function layer(build,ladder=false){
  let item;
  return on=>{
   if(on&&!item){
    item=p.group(live);build(p,s,item,ladder);cluster(item,solid)
   }
   if(item)item.visible=on
  }
 }
 const kit=layer(returnedCase),meal=layer(supper),light=layer(readingLight);
 const edge=layer(handset),rung=layer(handset,true);
 let lastReply,lastSignal;
 return promise=>{
  const reply=promise?.reply,signal=promise?.signal;
  if(lastReply===reply&&lastSignal===signal)return;
  lastReply=reply;lastSignal=signal;
  drapes.scale.x=reply===2?.716:1;
  drapes.position.x=-1.236*(1-drapes.scale.x);
  idlePhone.visible=signal!==1&&signal!==2;
  kit(reply===1||reply===2||!idlePhone.visible);
  meal(reply===1);light(reply===2);
  edge(signal===1);rung(signal===2)
 }
}
