import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {cluster,mineral,cloth,clothSurface} from './dorm-fabric.js';
import {supplies,slippers,kettle} from './dorm-life.js';

export {T,clothSurface};
export const PI=Math.PI,half=PI/2,cap=a=>Math.min(1,Math.max(0,a));
export const ease=(a,b,x)=>{const k=cap((x-a)/(b-a));return k*k*(3-2*k)};
export const mix=(a,b,k)=>a+(b-a)*k;
export const v=(...p)=>new T.Vector3(...p);
export const random=s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
const cube=new T.BoxGeometry(),card=new T.PlaneGeometry(),pipe=new T.CylinderGeometry(1,1,1,20);
const sphere=new T.SphereGeometry(1,20,12),up=v(0,1,0);
export function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;
 return m
}
export const tex=(n,f)=>texture(n,n,f);
export function print(c,text,x,y,size,fill='#232827',font='Microsoft YaHei',align='left',max=2048,weight='bold'){
 c.font=weight+' '+size+'px "'+font+'",sans-serif';c.fillStyle=fill;c.textAlign=align;c.textBaseline='middle';
 c.fillText(text,x,y,max)
}
export function grain(c,w,h,n,alpha=.107){
 const r=random(717);
 c.save();
 for(let j=0;j<n;j++){
  c.globalAlpha=r()*alpha;c.fillStyle=r()<.54?'#070608':'#fbebd2';
  c.fillRect(r()*w,r()*h,.5+r()*2.1,.4+r()*2.1)
 }
 c.restore()
}
export function paper(w,h,background,draw,detail=2000){
 return texture(w,h,(c,w,h)=>{
  c.fillStyle=background;c.fillRect(0,0,w,h);draw(c,w,h);grain(c,w,h,detail,.19)
 })
}
export function phong(color,map=null,specular=0x111416,shininess=14){
 return new T.MeshPhongMaterial({color,map,specular,shininess,side:T.DoubleSide})
}
export const lit=(color,opt={})=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...opt});
export const label=map=>phong(0xffffff,map,0x060606);
export function put(parent,o,x=0,y=0,z=0){
 parent.add(o);o.position.set(x,y,z);return o
}
export const group=(parent,...xyz)=>put(parent,new T.Group(),...xyz);
export const mesh=(g,geo,m,...xyz)=>put(g,new T.Mesh(geo,m),...xyz);
export function box(g,m,x,y,z,w,h,d){
 const o=mesh(g,cube,m,x,y,z);o.scale.set(w,h,d);return o
}
export const round=(g,m,x,y,z,w,h,d,r=.01,k=2)=>mesh(g,new RoundedBoxGeometry(w,h,d,k,r),m,x,y,z);
export function plane(g,m,x,y,z,w,h,yaw=0,pitch=0,roll=0){
 const o=mesh(g,card,m,x,y,z);o.scale.set(w,h,1);o.rotation.set(pitch,yaw,roll,'YXZ');return o
}
export function cyl(g,m,x,y,z,r,h,axis='y'){
 const o=mesh(g,pipe,m,x,y,z);o.scale.set(r,h,r);
 if(axis==='x')o.rotation.z=half;if(axis==='z')o.rotation.x=half;
 return o
}
export function ring(g,m,x,y,z,r,t,axis='z',n=28){
 const o=mesh(g,new T.TorusGeometry(r,t,7,n),m,x,y,z);
 if(axis==='y')o.rotation.x=half;if(axis==='x')o.rotation.y=half;return o
}
export function oval(g,m,x,y,z,a,b,c){
 const o=mesh(g,sphere,m,x,y,z);o.scale.set(a,b,c);return o
}
export function rod(g,m,p,q,r=.01){
 const a=v(...p),b=v(...q),d=b.clone().sub(a),mid=a.lerp(b,.5);
 const o=cyl(g,m,...mid.toArray(),r,d.length());o.quaternion.setFromUnitVectors(up,d.normalize());return o
}
export function cord(g,m,pts,r=.004,n=18,faces=6){
 const curve=new T.CatmullRomCurve3(pts.map(p=>v(...p)));
 return mesh(g,new T.TubeGeometry(curve,n,r,faces),m)
}
export function point(g,color,x,y,z,power,reach,decay=1.8){
 return put(g,new T.PointLight(color,power,reach,decay),x,y,z)
}
export function pack(g){
 cluster(g,mineral());return g
}
function surface(base,kind){
 const wood=kind==='oak',stone=kind==='stone',r=random(4011);
 const t=texture(512,512,(c,n)=>{
  c.fillStyle=base;c.fillRect(0,0,n,n);
  for(let i=0;i<(wood?1040:96);i++){
   const x=r()*n,y=r()*n;
   if(wood){
    const w=(r()-.5)*14;
    c.lineWidth=.55+r()*2.3;c.strokeStyle=r()<.46?'#22170b19':'#e6d5a90e';c.beginPath();
    c.moveTo(0,y);c.bezierCurveTo(136,y+w,281,y-2*w,512,y+1);c.stroke()
   }else{
    const a=c.createRadialGradient(x,y,0,x,y,27+81*r());
    a.addColorStop(0,i%4?'#1b17110c':'#fef6c90f');a.addColorStop(1,'#14140c00');
    c.fillStyle=a;c.fillRect(x-110,y-110,221,221)
   }
  }
  grain(c,n,n,stone?41000:25500,wood?.167:.14);
  if(stone){
   c.fillStyle='#2e312c';c.fillRect(0,0,4,n);c.fillRect(0,0,n,4);
   c.fillStyle='#c5bba455';c.fillRect(4,0,1,n);c.fillRect(0,4,n,1)
  }
 });
 t.wrapS=t.wrapT=T.RepeatWrapping;
 const m=phong(0xffffff,t,stone?0x272928:0x101110,stone?17:11);
 if(!wood){m.bumpMap=t;m.bumpScale=stone?.0018:.0023}
 return m
}
export function toolset(){
 const dark=phong(0x141a1b),frame=phong(0x332c24),veneer=phong(0x63513c);
 const alpha=(map,opacity,color)=>lit(color,{map,opacity,transparent:true,depthWrite:false});
 const p={phong,tex,dark,frame,veneer,alpha,flat:lit,
  shape:(geo,m,x,y,z,g)=>mesh(g,geo,m,x,y,z),
  plane:(m,x,y,z,w,h,g,yaw,pitch)=>plane(g,m,x,y,z,w,h,yaw,pitch),
  rod:(m,x,y,z,r,h,d,g)=>cyl(g,m,x,y,z,r,h,d),group,
  box:(m,x,y,z,w,h,d,g)=>box(g,m,x,y,z,w,h,d)
 };
 const s=supplies(p);
 const printMat=(w,h,bg,draw)=>label(paper(w,h,bg,draw));
 const brushed=phong(0x84908a,null,0x888b85,39),brass=phong(0xaa7844,null,0x967047,31);
 brushed.userData.separate=brass.userData.separate=true;
 const boards=surface('#836042','oak'),wall=surface('#b8b5a0','wall'),lower=surface('#4d6963','wall');
 const stone=surface('#858078','stone');stone.map.repeat.set(7,9);
 const blue=phong(0x314451),cherry=phong(0x812d21),ink=phong(0x272b2b),black=phong(0x090f12);
 const fabric=(base,check=null,n=256)=>cloth(p,base,check,n);
 const shadow=s.shade;
 const gradient=tex(192,(c,n)=>{
  const f=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);
  for(const [v,a]of [[0,.99],[.1,.78],[.29,.38],[.55,.12],[.82,.04],[1,0]])f.addColorStop(v,'rgba(255,255,255,'+a+')');
  c.fillStyle=f;c.fillRect(0,0,n,n)
 });
 function glow(g,c,x,y,z,w,h,opacity=.32){
  const m=new T.SpriteMaterial({map:gradient,color:c,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
  const o=put(g,new T.Sprite(m),x,y,z);o.scale.set(w,h,1);return o
 }
 const soft=lit(0x070909,{map:gradient,transparent:true,opacity:.78,depthWrite:false});
 const ao=(g,x,y,z,w,h,ry=0,rx=0)=>plane(g,soft,x,y,z,w,h,ry,rx);
 return {...s,dark,frame,veneer,brushed,brass,boards,wall,lower,stone,blue,cherry,ink,black,fabric,shadow,glow,ao,printMat,gradient,
  kettle:(g,...p0)=>kettle(p,g,s,...p0),slippers:(g,...p0)=>slippers(p,g,s,...p0)}
}
export function runBooks(g,a,x,y,z,count,horizontal=false){
 const ink=[a.enamel,a.red,a.paper,a.blue,a.cedar,a.steel,a.cherry];
 const r=random(52),root=group(g,x,y,z);let t=0;
 for(let j=0;j<count;j++){
  const w=.021+.025*r(),h=.21+.087*r(),d=.181+.039*r();
  const set=group(root,horizontal?0:t+w/2,horizontal?t+w/2:0,(r()-.5)*.032);
  const mat=ink[j%ink.length];
  if(horizontal){set.rotation.z=half;set.position.x=h*.5+.01*r();set.rotation.y=.16*r()-.084}
  box(set,a.chalk,0,h/2,0,w-.0035,h-.0035,d);
  for(let e of [-1,1])box(set,mat,e*(w*.5-.001),h/2,0,.002,h,d+.005);
  box(set,mat,0,h/2,d*.5,w,h,.009);
  box(set,j%3?a.paper:a.dust,0,.041,d*.5+.005,w*.875,.023,.002);
  for(let n=0;n<3;n++)box(set,mat,0,.034+n*.006,d*.5+.0065,w*.45,.0015,.001);
  for(let n=0;n<7;n++)box(set,j%3?a.chalk:a.dust,0,h-.037-n*.012,d*.5+.006,.007+.003*r(),.008,.001);
  t+=w+.001
 }
 return root
}
