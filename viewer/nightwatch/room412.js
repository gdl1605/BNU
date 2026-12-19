import * as T from 'three';
import {doorAt} from './echo.js';
import {mask} from './actor.js';

// Room-local +X points right as seen through the door. Movable pieces are kept out
// of the static batch so the top bed can go completely empty in a single exposure.
export function room412({hall,fixed,group,box,plane,shape,rod,flat,phong,alpha,tex,glowMap,pool,steel,frame,dark,inside,cream,bag,veneer,brick,bolt}){
 const z=doorAt(412).z,bed=group(fixed,1.79,0,z),live=group(hall,1.79,0,z);
 bed.rotation.y=live.rotation.y=-Math.PI/2;
 const sphere=new T.SphereGeometry(1,20,14);
 const oval=(m,x,y,z,a,b,c,p=bed)=>{
  const o=shape(sphere,m,x,y,z,p);o.scale.set(a,b,c);return o
 };
 const bone=phong(0xaa9980),iron=phong(0x425159),shade=phong(0x152526),quilt=phong(0x244447),linen=phong(0x918978),glint=flat(0xffcf8c);
 const marble=phong(0x48443f);
 const weave=tex(256,(c,n)=>{
  c.fillStyle='#8aacab';c.fillRect(0,0,n,n);
  for(let k=0;k<n;k+=4){
   c.fillStyle=k%64===0?'#26343983':'#49575348';c.fillRect(0,k,n,1);c.fillRect(k,0,1,n)
  }
 });
 const curtain=phong(0x426c71,weave);curtain.side=T.DoubleSide;
 quilt.side=T.DoubleSide;
 box(inside,0,1.53,-4.8,4.1,3.06,.18,bed);
 box(marble,0,-.065,-2.37,4.15,.13,4.86,bed);box(shade,0,3,-2.37,4.15,.13,4.86,bed);
 for(const s of [-1,1]){
  box(inside,s*2.026,1.53,-2.42,.15,3.06,4.84,bed);
  for(let k=0;k<7;k++)box(shade,k*.54-1.62,.002,-2.42,.005,.002,4.81,bed)
 }
 for(let k=0;k<9;k++)box(shade,0,.002,-4.5+k*.54,4,.002,.006,bed);
 plane(pool,0,.007,-3.23,4.7,3.6,bed,0,-Math.PI/2);
 plane(pool,0,.006,-.31,2.8,1.7,bed,0,-Math.PI/2);
 // Light through the blinds above the bed.
 box(frame,-.06,1.91,-4.65,2.48,1.93,.073,bed);
 box(flat(0x355468),-.06,1.92,-4.609,2.37,1.8,.033,bed);
 for(let i=0;i<15;i++)box(iron,-.06,1.23+i*.108,-4.56,2.3,.064,.061,bed).rotation.x=-.27;
 for(let x of [-.83,-.16,.46])box(frame,x,1.94,-4.53,.033,1.83,.079,bed);
 // Bunk frame with caps, a guard rail, a ladder and soft folds along both quilts.
 for(let x of [-1.23,.83])for(let z of [-3.07,-4.05]){
  rod(iron,x,1.21,z,.032,2.42,'y',bed);
  for(const y of [.071,.39,1.57,2.4])rod(steel,x,y,z,.04,.05,'y',bed)
 }
 for(let y of [.385,1.548]){
  box(iron,-.2,y,-3.54,2.15,.106,1.14,bed);
  box(linen,-.2,y+.102,-3.54,2.07,.114,1.02,bed);
  oval(cream,.488,y+.193,-3.463,.295,.063,.403);
  box(frame,-.2,y-.046,-2.975,2.14,.056,.058,bed);
  for(const x of [-1.23,.83])for(const h of [.216,.353])rod(iron,x,y+h,-3.566,.014,1,'z',bed);
  const g=new T.PlaneGeometry(1,1,36,30),p=g.attributes.position;
  for(let k=0;k<p.count;k++){
   const u=p.getX(k)+.5,v=p.getY(k)+.5;
   const h=.047*Math.sin(u*18+v*3)+.019*Math.sin(47*u+v*5)+.026*Math.cos(v*15-3*u);
   const drop=Math.max(.12-v,0)*2.9;
   p.setXYZ(k,-1.186+u*1.237+.022*Math.sin(7*v),y+.239+h-drop,-2.994-Math.max(.1,v)*.97+drop*.44)
  }
  g.computeVertexNormals();shape(g,quilt,0,0,0,bed)
 }
 for(let k=0;k<6;k++)rod(steel,.666,.19+k*.279,-2.944,.014,.398,'x',bed);
 for(const x of [.468,.866])rod(steel,x,.873,-2.944,.019,1.747,'y',bed);
 for(const x of [-1.132,-.785])rod(iron,x,1.73,-2.91,.02,.37,'y',bed);
 rod(iron,-.96,1.915,-2.91,.021,.39,'x',bed);
 // Curtain draped over the rail, tied away from the head of each bed.
 rod(iron,-.2,2.45,-2.96,.022,2.17,'x',bed);
 for(const top of [false,true]){
  const g=new T.PlaneGeometry(1,1,45,24),p=g.attributes.position;
  for(let k=0;k<p.count;k++){
   const u=p.getX(k)+.5,v=p.getY(k)+.5,w=(top?.54:.89)-.31*Math.sin(v*Math.PI);
   p.setXYZ(k,-1.236+w*u,(top?1.435:.21)+v*(top?1:.96*1.28)+.025*Math.sin(u*29),-2.886+.054*Math.sin(36*u+v*.87)+.016*Math.cos(15*v+u))
  }
  g.computeVertexNormals();shape(g,curtain,0,0,0,bed);
  box(iron,-1.065,top?1.96:.818,-2.828,top?.36:.59,.054,.042,bed)
 }
 // Small desk lamp, books, schoolbag, slippers and a phone charging on the lower bed.
 box(veneer,1.213,.74,-2.52,.764,.06,.836,bed);
 for(const dx of [-.298,.298])for(const dz of [-.31,.31])box(frame,1.213+dx,.367,-2.52+dz,.054,.734,.054,bed);
 for(let k=0;k<5;k++)box([brick,cream,bag,inside,linen][k],1.107,.795+k*.041,-2.436,.36,.04,.203,bed).rotation.y=.16*Math.sin(k*4);
 rod(dark,1.396,.962,-2.78,.017,.434,'y',bed);
 rod(iron,1.244,1.153,-2.78,.014,.32,'x',bed);
 shape(new T.CylinderGeometry(.064,.134,.121,18),bag,1.111,1.091,-2.78,bed);
 oval(glint,1.111,1.028,-2.78,.104,.029,.104);
 plane(alpha(glowMap,.51,0xf8ae65),1.072,1.006,-2.62,1.39,1.31,bed);
 for(const s of [-1,1]){
  oval(dark,.06+.087*s,.037,-2.42+.081*s,.081,.038,.196).rotation.y=.38;
  oval(iron,.083+.087*s,.069,-2.47+.081*s,.079,.049,.108).rotation.y=.38
 }
 box(bag,-.52,.221,-2.718,.313,.418,.235,bed).rotation.z=.147;
 box(iron,-.52,.165,-2.59,.259,.18,.045,bed);
 rod(steel,-.52,.435,-2.72,.015,.154,'x',bed);
 box(dark,.315,.586,-3.11,.093,.019,.177,bed);
 box(flat(0x77a692),.315,.598,-3.11,.08,.007,.16,bed);
 const top=group(live,0,0,0);
 const shoulder=oval(shade,-.202,1.853,-3.224,.389,.176,.261,top);
 const chin=group(top,.132,1.897,-3.003);
 chin.scale.setScalar(.87);
 const expression=mask(chin);
 const arm=group(top,-.204,1.834,-3.172);
 oval(shade,0,-.058,.157,.091,.106,.225,arm).rotation.x=.41;
 const elbow=group(arm,.002,-.124,.341);
 oval(bag,0,-.136,0,.069,.196,.079,elbow);
 for(const y of [-.284,-.3,-.316])rod(shade,0,y,0,.061,.014,'y',elbow);
 const wrist=group(elbow,0,-.36,0);
 oval(bone,0,-.031,0,.054,.081,.031,wrist);
 const digits=[];
 for(let k=0;k<5;k++){
  const finger=group(wrist,(k-1.55)*.023,k===4?-.04:-.078,.006),length=[.078,.094,.105,.092,.065][k];
  const joint=group(finger,0,-length*.61,0);
  oval(bone,0,-length*.32,0,.011,length*.41,.013,finger);
  oval(bone,0,-length*.22,0,.009,length*.28,.011,joint);
  finger.rotation.z=k===4?.85:(k-1.6)*.107;
  digits.push(joint)
 }
 const lower=oval(quilt,-.182,.663,-3.469,.443,.177,.31,live);
 const hair=oval(shade,.326,.715,-3.493,.172,.144,.177,live);
 return (g,t,open)=>{
  live.visible=open>.035;if(!live.visible)return;
  top.visible=!g.developed;
  const breath=Math.sin(t*1.8),turn=Math.max(0,Math.min(1,(g.timer-2.3)*.71));
  lower.scale.y=.178+breath*.013;hair.position.y=.715+breath*.006;
  if(!top.visible)return;
  shoulder.scale.y=.18-.012*breath;
  chin.position.y=1.883+.036*turn+.005*breath;
  chin.rotation.set(.21+.073*breath,-.22*turn,-1.48+.59*turn,'YXZ');
  expression(t,.13+.67*turn);
  elbow.rotation.z=.092*Math.sin(t*1.88)-.11;
  wrist.rotation.y=.42*Math.sin(t*.77);
  digits.forEach((d,k)=>d.rotation.x=.62+Math.sin(t*3.8-k*.72)*.41)
 }
}
