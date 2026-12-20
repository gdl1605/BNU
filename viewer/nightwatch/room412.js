import * as T from 'three';
import {doorAt} from './echo.js';
import {mask} from './actor.js';
import {bedding,cloth,clothSurface,cluster,mineral} from './dorm-fabric.js';
import {supplies,studentLife} from './dorm-life.js';
import {pactDetails} from './dorm-pact.js';

// The room is an invented, four-floor dormitory set, in the original door frame.
// Static details are culled together while the door is closed.
export function room412(p){
 const {hall,group,box,plane,shape,rod,flat,phong,tex,frame,dark}=p;
 const z=doorAt(412).z,bed=group(hall,1.79,0,z),live=group(hall,1.79,0,z);
 bed.rotation.y=live.rotation.y=-Math.PI/2;
 const sphere=new T.SphereGeometry(1,18,11);
 const oval=(m,x,y,z,a,b,c,parent=bed)=>{
  const o=shape(sphere,m,x,y,z,parent);o.scale.set(a,b,c);return o
 };
 const s=supplies(p),iron=s.enamel,shade=phong(0x152526);
 const curtain=cloth(p,'#415755','#96a699');
 const surface=tex(512,(c,n)=>{
  c.fillStyle='#70756c';c.fillRect(0,0,n,n);
  for(let i=0;i<110;i++){
   const x=256+238*Math.cos(i*7.3),y=256+246*Math.sin(i*.76),r=32+27*Math.sin(i*2.12);
   const gradient=c.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,'#201d1420');gradient.addColorStop(1,'#15191400');
   c.fillStyle=gradient;c.fillRect(x-r,y-r,r*2,r*2)
  }
  for(let i=0;i<2;i++){
   const g=c.createLinearGradient(0,0,n,0);
   for(const [x,a] of [[0,.53],[.18,.11],[.62,0],[.89,.13],[1,.53]])g.addColorStop(x,'rgba(9,15,15,'+a+')');
   c.fillStyle=g;c.fillRect(0,0,n,n);c.translate(n,0);c.rotate(Math.PI/2)
  }
 });
 const plaster=phong(0x838983,surface,0x0a0a0a),floor=phong(0x85877e,surface,0x161514);
 box(plaster,0,1.53,-4.8,4.1,3.06,.18,bed);
 box(floor,0,-.065,-2.37,4.15,.13,4.86,bed);box(shade,0,3,-2.37,4.15,.13,4.86,bed);
 for(const side of [-1,1]){
  box(plaster,side*2.026,1.53,-2.42,.15,3.06,4.84,bed);
  box(frame,side*1.935,.065,-2.42,.035,.13,4.84,bed)
 }
 for(let k=0;k<7;k++)box(shade,k*.54-1.62,.001,-2.42,.005,.002,4.81,bed);
 for(let k=0;k<9;k++)box(shade,0,.001,-4.5+k*.54,4,.002,.006,bed);
 s.shade(bed,-.2,.004,-3.48,3.57,2.72);s.shade(bed,0,.003,-.31,2.77,1.61);
 const windows=tex(384,(c,n)=>{
  const gradient=c.createLinearGradient(0,0,0,n);gradient.addColorStop(0,'#2b444d');gradient.addColorStop(1,'#132637');
  c.fillStyle=gradient;c.fillRect(0,0,n,n);
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   c.fillStyle=(j*5+i)%7===2?'#585e58':'#172c38';c.fillRect(8+74*i,42+104*j,45,62)
  }
  for(let i=0;i<118;i++){
   c.fillStyle='#d7f5ff0e';c.fillRect(i*31%384,i*117%384,1,31+22*Math.cos(i))
  }
 });
 box(frame,-.06,1.91,-4.65,2.48,1.93,.073,bed);
 plane(flat(0xffffff,{map:windows}),-.06,1.92,-4.605,2.37,1.8,bed);
 for(let i=0;i<15;i++)box(s.steel,-.06,1.23+i*.108,-4.56,2.3,.042,.066,bed).rotation.x=-.27+.038*Math.sin(i*2);
 for(const x of [-.83,-.16,.46])box(frame,x,1.94,-4.53,.033,1.83,.079,bed);
 for(const x of [-1.23,.83])for(const Z of [-3.07,-4.05]){
  rod(iron,x,1.21,Z,.032,2.42,'y',bed);
  for(const y of [.071,.39,1.57,2.4])rod(s.steel,x,y,Z,.04,.05,'y',bed);
  s.shade(bed,x,.004,Z,.364,.339)
 }
 for(const y of [.385,1.548]){
  box(iron,-.2,y,-3.54,2.15,.107,1.14,bed);
  box(frame,-.2,y-.043,-2.966,2.14,.029,.028,bed);
  box(s.steel,-.2,y+.04,-2.971,2.14,.009,.013,bed);
  for(let i=0;i<10;i++)box(s.pressed,-1.153+i*.207,y-.065,-3.54,.06,.027,1.094,bed);
  for(const x of [-1.23,.83])for(const h of [.216,.353])rod(iron,x,y+h,-3.566,.014,1,'z',bed);
  for(let i=0;i<4;i++)rod(s.steel,.12+i*.156,y,-2.972,.008,.016,'z',bed)
 }
 for(let k=0;k<6;k++){
  const y=.19+k*.279;
  rod(s.steel,.666,y,-2.944,.019,.398,'x',bed);
  rod(s.pressed,.666,y,-2.944,.022,.298,'x',bed);
  for(let i=0;i<7;i++)rod(iron,.557+i*.036,y,-2.944,.023,.01,'x',bed);
  for(const x of [.468,.866])rod(s.dust,x,y,-2.916,.007,.013,'z',bed)
 }
 for(const x of [.468,.866]){
  rod(iron,x,.873,-2.944,.023,1.747,'y',bed);rod(dark,x,.03,-2.944,.029,.06,'y',bed);
  s.shade(bed,x,.004,-2.944,.27,.275);
  s.tube(bed,iron,[[x,1.701,-2.944],[x,1.767,-2.954],[x,1.778,-2.992],[x,1.748,-3.035],[x,1.692,-3.035]],.021)
 }
 for(const x of [-1.132,-.785])rod(iron,x,1.73,-2.91,.02,.37,'y',bed);
 rod(iron,-.96,1.915,-2.91,.021,.39,'x',bed);
 rod(iron,-.2,2.45,-2.96,.022,2.17,'x',bed);
 const drapes=group(live),idlePhone=group(live);
 for(const above of [false,true]){
  const sample=(u,v)=>{
   const width=(above?.482:.606)-.26*Math.sin(v*Math.PI);
   return [-1.236+width*u,(above?1.41:.237)+v*(above?1.021:1.222)+.018*Math.sin(u*29),
      -2.885+.042*Math.sin(36*u+v*.87)+.015*Math.cos(15*v+u)]
  };
  shape(clothSurface(42,23,sample),curtain,0,0,0,drapes);
  const points=Array.from({length:19},(_,i)=>sample(1,i/18));
  s.tube(drapes,iron,points,.004,18);
  const tie=sample(.51,.502);
  s.rounded(drapes,s.cedar,tie[0],tie[1],-2.839,above?.247:.358,.056,.029,.01);
  rod(s.dust,tie[0]+.064,tie[1],-2.817,.013,.01,'z',drapes)
 }
 const breathe=bedding(p,bed,live);
 studentLife(p,bed,s,idlePhone);
 const pact=pactDetails(p,live,s,drapes,idlePhone);
 cluster(bed,mineral());
 // Sectioned forms keep the shoulder connected through the elbow. The crease
 // field follows the material rings, so it rotates with the moving arm.
 const top=group(live,0,0,0),clothes=cloth(p,'#293638',null,256);
 const seam=p.phong(0x475151),cuff=p.phong(0x1c2526),flesh=p.phong(0x736e5e);
 function section(parent,mat,axis,rows,wrinkle=.004){
  const geo=clothSurface(18,rows.length-1,(u,v)=>{
   const i=Math.round(v*(rows.length-1)),[at,x,y,w,d]=rows[i],a=2*Math.PI*u;
   const r=wrinkle*(Math.sin(a*6+1.7*v)+.62*Math.cos(a*9+v*4.1));
   const along=at+wrinkle*Math.sin(a*2+v*6.2);
   const A=x+(w+r)*Math.sin(a),B=y+(d+r)*Math.cos(a);
   return axis==='x'?[along,A,B]:axis==='z'?[A,B,along]:[A,along,B]
  });
  return shape(geo,mat,0,0,0,parent)
 }
 const torso=group(top,0,0,0);
 section(torso,clothes,'x',[
  [-.492,1.807,-3.24,.066,.108],[-.439,1.819,-3.223,.103,.143],[-.358,1.848,-3.211,.123,.156],
  [-.289,1.859,-3.206,.148,.186],[-.253,1.872,-3.206,.144,.179],[-.227,1.877,-3.198,.157,.186],
  [-.164,1.87,-3.205,.15,.179],[-.121,1.88,-3.201,.134,.171],[-.067,1.875,-3.195,.129,.163],
  [-.033,1.878,-3.184,.132,.145],[.002,1.885,-3.159,.108,.124],[.055,1.889,-3.116,.091,.096]
 ],.006);
 section(torso,cuff,'x',[
  [-.039,1.897,-3.119,.086,.094],[-.012,1.901,-3.116,.106,.113],[.015,1.902,-3.104,.122,.114],
  [.027,1.902,-3.088,.118,.107],[.045,1.902,-3.084,.124,.104],[.087,1.902,-3.084,.079,.085]
 ]);
 s.tube(torso,seam,[[-.369,1.944,-3.09],[-.271,1.982,-3.069],[-.161,1.971,-3.067],[-.066,1.954,-3.053],[.022,1.955,-3.011]],.0049,10);
 s.tube(torso,s.red,[[-.029,1.962,-3.079],[-.055,1.917,-3.028],[-.095,1.839,-3.017],[-.153,1.768,-3.036]],.0078,9);
 const chin=group(top,.132,1.897,-3.003);
 chin.scale.setScalar(.87);
 const expression=mask(chin);
 const arm=group(top,-.204,1.834,-3.172);
 section(arm,clothes,'z',[
  [-.06,0,.026,.043,.058],[.018,0,.033,.092,.107],[.082,-.007,.025,.103,.105],
  [.141,-.019,.011,.105,.099],[.179,-.024,-.009,.092,.091],[.208,-.022,-.03,.093,.086],
  [.263,-.018,-.058,.078,.075],[.281,-.015,-.081,.087,.082],[.31,-.012,-.097,.073,.078],
  [.355,-.009,-.125,.074,.071],[.388,-.009,-.136,.067,.058],[.405,-.009,-.134,.039,.04]
 ]);
 s.tube(arm,seam,[[-.016,.131,.093],[-.024,.098,.176],[-.025,.042,.25],[-.021,-.022,.319],[-.019,-.071,.386]],.0032,10);
 const elbow=group(arm,-.009,-.124,.341);
 section(elbow,clothes,'y',[
  [-.319,0,0,.043,.041],[-.302,.001,0,.053,.049],[-.285,.002,.001,.051,.048],
  [-.267,.002,.002,.055,.054],[-.25,-.003,.003,.056,.052],[-.219,-.008,.007,.057,.061],
  [-.167,-.012,.009,.062,.065],[-.087,-.009,.011,.068,.07],[-.068,-.003,.011,.077,.074],
  [-.044,-.003,.008,.068,.071],[-.022,-.003,.009,.076,.069],[.014,0,0,.071,.064],[.036,0,0,.047,.033]
 ]);
 for(const y of [-.288,-.302,-.316])rod(cuff,0,y,0,.057,.015,'y',elbow);
 rod(seam,0,-.309,0,.058,.004,'y',elbow);
 const wrist=group(elbow,0,-.329,0);
 section(wrist,flesh,'y',[
  [-.104,.004,0,.027,.014],[-.09,0,0,.043,.016],[-.071,0,0,.044,.018],
  [-.043,.002,0,.041,.023],[-.018,0,0,.031,.022],[.008,0,0,.032,.025],[.033,0,0,.034,.024]
 ],.001);
 oval(flesh,.031,-.059,-.009,.02,.031,.018,wrist).rotation.z=.17;
 const digits=[];
 for(let k=0;k<5;k++){
  const thumb=k===4,L=[.071,.085,.096,.082,.059][k],w=thumb?.013:.0093;
  const finger=group(wrist,thumb?.038:(k-1.5)*.019,thumb?-.052:-.084,thumb?-.01:.001);
  const joint=group(finger,0,-L*.57,0);
  oval(flesh,0,-L*.286,0,w,L*.368,w,finger);
  oval(flesh,0,-L*.226,0,w*.91,L*.30,w*.93,joint);
  finger.rotation.z=thumb?.69:(k-1.5)*.113;
  finger.rotation.x=thumb?.19:.097+k*.064;
  digits.push(joint)
 }
 return (g,t,open)=>{
  // Prepare optional props while the player enters the code, before the reveal.
  if(g.phase==='answer'||open>.02)pact(g.promise);
  bed.visible=live.visible=open>.02;if(!live.visible)return;
  top.visible=!g.developed;
  breathe(g,t);
  if(!top.visible)return;
  const breath=Math.sin(t*1.8),turn=Math.max(0,Math.min(1,(g.timer-2.3)*.71));
  torso.position.y=-.006*breath;
  chin.position.y=1.883+.036*turn+.005*breath;
  chin.rotation.set(.21+.073*breath,-.22*turn,-1.48+.59*turn,'YXZ');
  expression(t,.13+.67*turn);
  elbow.rotation.z=.055*Math.sin(t*1.88)-.303+.126*turn;
  elbow.rotation.x=-.185-.033*breath;
  wrist.rotation.set(.19+.07*breath,-.404+.168*Math.sin(t*.77),.198+.095*turn);
  digits.forEach((d,k)=>d.rotation.x=-.32-k*.1-.152*Math.sin(t*2.39-k*.72))
 }
}
