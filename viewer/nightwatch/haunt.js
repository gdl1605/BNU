import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {actor} from './actor.js';
import {flock,note} from './audio.js';

const m=new T.MeshPhongMaterial({color:0x0a1017,side:T.DoubleSide,specular:0x1a1e29,shininess:20});
function crow(){
 const bird=new T.Group(),wings=[];
 const oval=(x,y,z,a,b,c)=>new T.SphereGeometry(1,9,6).scale(a,b,c).translate(x,y,z);
 const form=[oval(0,0,0,.077,.081,.19),oval(0,.064,-.152,.063,.068,.076),
 new T.ConeGeometry(.032,.128,7).rotateX(-1.71).translate(0,.064,-.26),
 oval(0,-.011,.218,.077,.019,.121)];
 for(const side of [-1,1]){
  form.push(new T.CylinderGeometry(.009,.006,.102,5).rotateX(.26).translate(.035*side,-.108,.009),
   oval(.035*side,-.156,-.01,.012,.01,.043))
 }
 const folded=new T.Mesh(mergeGeometries([-1,1].map(s=>oval(.061*s,.017,.062,.037,.064,.19))),m);
 bird.add(new T.Mesh(mergeGeometries(form),m),folded);
 for(const s of [-1,1]){
  const humerus=new T.Group();bird.add(humerus);
  humerus.position.set(.047*s,.024,-.036);
  const pinion=new T.Group();humerus.add(pinion);pinion.position.set(.218*s,0,0);
  humerus.add(new T.Mesh(oval(.112*s,0,.036,.158,.025,.123),m));
  const feathers=[];
  for(let j=0;j<9;j++)feathers.push(oval(0,0,0,.151-j*.004,.009,.025).rotateY(-s*(j*.124-.19)).translate(s*(.144-j*.008),.002*j,-.055+.03*j));
  pinion.add(new T.Mesh(mergeGeometries(feathers),m));wings.push({s,humerus,pinion})
 }
 return {bird,flap(f,open){
  folded.visible=!open;
  for(const {s,humerus,pinion} of wings){
  humerus.visible=open;
  if(!open)continue;
  humerus.rotation.z=s*(.19+.81*Math.sin(f));pinion.rotation.z=s*(.41*Math.sin(f-.82)-.29)
 }}}
}
function roost(scene,layout){
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 const sticks=[],needles=[],perches=[],up=vec(0,1,0);
 function wood(a,b,r1,r2){
  const d=b.clone().sub(a),mid=a.clone().lerp(b,.5);
  const geo=new T.CylinderGeometry(r2,r1,d.length()+r2*.5,7);
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));
  sticks.push(geo.translate(mid.x,mid.y,mid.z))
 }
 function bough(a,b,r1,r2){
  const mid=a.clone().lerp(b,.46);
  mid.y-=.028;mid.x+=.041*Math.sin(a.y*12);
  wood(a,mid,r1,(r1+r2)*.5);wood(mid,b,(r1+r2)*.53,r2)
 }
 function spray(base,tip,side){
  const dir=tip.clone().sub(base);
  for(let k=0;k<8;k++){
   const p=base.clone().lerp(tip,.18+k*.115);
   const off=dir.clone().multiplyScalar(.55).add(vec((k%2?.15:-.15),.055*Math.sin(k*25.4),side*.12));
   wood(p,p.clone().add(off),.005,.0015);
   for(let j=0;j<26;j++){
    const angle=k*7+j*2.4,at=p.clone().addScaledVector(off,j/28);
    const v=vec(Math.sin(angle)*.08,Math.cos(angle)*.074,.034*Math.sin(angle*4)).addScaledVector(off,.33);
    const across=vec(.011*Math.cos(angle),-.011*Math.sin(angle),.008);
    needles.push(...at.toArray(),...at.clone().add(v).toArray(),...at.clone().add(across).toArray())
   }
  }
 }
 for(const {start,group,j} of layout.roosts){
  const side=group?1:-1,dir=j?-.79:1;
  const a=vec(...start),b=a.clone().add(vec(.44*dir,.28,-side*.64));
  const c=b.clone().add(vec(.55*dir,.08,-side*.52));
  const d=c.clone().add(vec(.53*dir,.14,-side*.56));
  const e=d.clone().add(vec(.29*dir,.22,-side*.43));
  bough(a,b,.075,.052);bough(b,c,.05,.039);bough(c,d,.041,.025);bough(d,e,.027,.008);
  for(const [k,t] of [b,c,d,e].entries()){
   const tip=t.clone().add(vec(k%2?.41:-.26,.21+.19*j,-.18*side));
   bough(t,tip,k===3?.009:.022,.005);spray(t,tip,side);
   wood(t.clone().lerp(tip,.68),tip.clone().add(vec(.16,.1,.24*side)),.008,.002)
  }
  for(const [n,p] of [b.clone().lerp(c,.46),d.clone().lerp(e,.13)].entries()){
   const i=group*4+j*2+n;
   p.y+=.213-.026*n;
   perches.push({p,i})
  }
 }
 scene.add(new T.Mesh(mergeGeometries(sticks),new T.MeshLambertMaterial({color:0x4e4339})));
 const leaves=new T.BufferGeometry();
 leaves.setAttribute('position',new T.Float32BufferAttribute(needles,3));leaves.computeVertexNormals();
 scene.add(new T.Mesh(leaves,new T.MeshLambertMaterial({color:0x46583a,side:T.DoubleSide})));
 return perches
}
export function haunt(scene,mesh,tex,glowMap,layout){
 const ghost=actor(scene,true);
 const swarm=new T.Group();scene.add(swarm);
 const birds=roost(scene,layout).map(({p,i})=>{
  const b=crow();swarm.add(b.bird);b.bird.scale.setScalar(1.06+.044*(i%3));
  const dir=i%3===0?1:-1;
  const path=new T.CubicBezierCurve3(p,
   p.clone().add(new T.Vector3(dir*(1.1+i*.14),.23,1.84)),
   new T.Vector3(-34+dir*5.4,4.5+i*.34,-6+i*1.44),
   new T.Vector3(-39+dir*(10+i*2.4),12+i*.86,14-i*3.7));
  return {...b,p,i,path}
 });
 let start=-80,stamp='',drop=false,hit=false;
 const stains=tex(256,(c)=>{
  for(let i=0;i<14;i++){
   c.fillStyle=i%3?'#34130feb':'#0c0b0dca';
   c.beginPath();c.ellipse(97+Math.sin(i)*15,53+i*11,13+10*Math.cos(i*3.1),15,.3,0,Math.PI*2);c.fill()
  }
  for(let i=0;i<5;i++){c.beginPath();c.arc(78+i*11,32+i*i,7-i*.86,0,7);c.fill()}
 });
 const tracks=new T.Group();scene.add(tracks);
 const stepMat=new T.MeshBasicMaterial({map:stains,transparent:true,depthWrite:false,opacity:.98});
 for(let i=0;i<24;i++){
  const g=mesh(new T.PlaneGeometry(.68,.73),stepMat,-27.5+(i%2)*.31-.6*Math.sin(i*.27),.067,2-i*.69,tracks);
  g.rotation.x=-Math.PI/2;g.rotation.z=.24*Math.sin(i)
 }
 const line=new T.Group();scene.add(line);
 const figures=[];
 for(let i=0;i<8;i++){
  const a=actor(line,true);a.root.visible=true;a.root.position.set(-22+i*.16,0,-8-i*3.3);
  a.root.rotation.y=-1.52;figures.push(a)
 }
 const eyes=new T.Group();scene.add(eyes);
 const ember=new T.MeshBasicMaterial({color:0xff8e64});
 for(let i=0;i<54;i++){
  const a=i*2.4,x=20*Math.sin(a),z=20*Math.cos(a),y=.65+Math.sin(i)*.4;
  for(let s of [-1,1])mesh(new T.SphereGeometry(.031,5,4),ember,x+s*.067,y+1,z,eyes)
 }
 const falling=mesh(new T.SphereGeometry(.049,6,6),new T.MeshBasicMaterial({color:0xc2c4a5}));falling.visible=false;
 const pool=mesh(new T.PlaneGeometry(1.31,.81),new T.MeshBasicMaterial({color:0,transparent:true,map:glowMap,depthWrite:false}),0,.067,0);pool.rotation.x=-Math.PI/2;
 return function(t,menu,s,camera){
  const lv=menu?0:s.level;
  tracks.visible=lv>0;line.visible=lv>=2;eyes.visible=lv>=3;
  if(eyes.visible)eyes.position.set(camera.position.x,0,camera.position.z);
  if(line.visible)figures.forEach((a,i)=>{a.pose(t+i,0,0,true);a.root.lookAt(camera.position.x,0,camera.position.z)});
  if(s.serial!==stamp){stamp=s.serial;start=-80;hit=false;drop=false}
  if(menu){ghost.root.position.set(-37.05,0,-5.4);ghost.root.rotation.y=1.4;ghost.root.visible=true}
  else {
   ghost.root.visible=!s.trial&&!s.phone&&!!s.echo&&s.elapsed>1.15&&s.elapsed<4.95;
   if(ghost.root.visible){
    const at=s.echo%2?[-36,-10]:[-31,-23];ghost.root.position.set(at[0],0,at[1]);
    ghost.root.lookAt(camera.position.x,0,camera.position.z);
    ghost.root.visible=Math.sin(t*7)>.08
   }
  }
  if(ghost.root.visible)ghost.pose(t,0,0,true);
  pool.visible=ghost.root.visible;pool.position.x=ghost.root.position.x;pool.position.z=ghost.root.position.z;
  if(!menu&&s.flushBirds){
   s.flushBirds=false;start=t;drop=Math.random()<.24;hit=false;
   const from=birds.find(b=>b.i===0).p;
   flock(Math.sin(camera.rotation.y-Math.atan2(camera.position.x-from.x,camera.position.z-from.z)))
  }
  const delta=t-start;
  swarm.visible=!(s.chapter===4)&&(menu||start<0||delta<5.25);
  if(swarm.visible)birds.forEach(({bird,flap,p,i,path})=>{
   const u=menu||start<0?-1:delta-.065*i;
   bird.visible=u<4.72;
   if(u<=0){
    bird.position.copy(p);bird.position.y+=.003*Math.sin(4*t+i);
    bird.rotation.set(.14+.047*Math.sin(t*3+i),1.82+.94*Math.cos(i*2.71)+.11*Math.sin(t*1.4+i),0);
    flap(0,false);return
   }
   if(!bird.visible)return;
   const f=u/4.72,a=path.getTangent(f);
   path.getPoint(f,bird.position);
   bird.position.y+=.38*(1-Math.exp(-8*u))+.071*Math.sin(19*u+i)*Math.min(1,u*5);
   bird.rotation.set(.29+.18*Math.exp(-3*u),Math.atan2(-a.x,-a.z),-.36*Math.sin(u*2.4+i));
   flap((27-.55*i)*u+.66,true)
  });
  falling.visible=!menu&&swarm.visible&&drop&&delta>1.04&&delta<1.64;
  if(falling.visible){
   const h=delta-1.04;
   falling.position.set(.19,1.76-4.9*h*h,-1.41+1.77*h).applyQuaternion(camera.quaternion).add(camera.position)
  }
  if(!menu&&swarm.visible&&drop&&!hit&&delta>=1.64){
   hit=true;s.splatter=true;note(-605,.16,.52);note(-231,.25,.47,.12)
  }
 }
}
