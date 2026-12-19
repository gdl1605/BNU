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
 bird.add(new T.Mesh(mergeGeometries(form),m));
 for(const s of [-1,1]){
  const humerus=new T.Group();bird.add(humerus);
  humerus.position.set(.047*s,.024,-.036);
  const pinion=new T.Group();humerus.add(pinion);pinion.position.set(.218*s,0,0);
  humerus.add(new T.Mesh(oval(.112*s,0,.036,.158,.025,.123),m));
  const feathers=[];
  for(let j=0;j<9;j++)feathers.push(oval(0,0,0,.151-j*.004,.009,.025).rotateY(-s*(j*.124-.19)).translate(s*(.144-j*.008),.002*j,-.055+.03*j));
  pinion.add(new T.Mesh(mergeGeometries(feathers),m));wings.push({s,humerus,pinion})
 }
 return {bird,flap(f){for(const {s,humerus,pinion} of wings){
  humerus.rotation.z=s*(.19+.81*Math.sin(f));pinion.rotation.z=s*(.41*Math.sin(f-.82)-.29)
 }}}
}
export function haunt(scene,mesh,tex,glowMap){
 const ghost=actor(scene,true);
 const swarm=new T.Group();scene.add(swarm);
 const birds=Array.from({length:9},(_,i)=>{const b=crow();swarm.add(b.bird);b.bird.scale.setScalar(1.21);return b});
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
  if(s.serial!==stamp){stamp=s.serial;start=-80;hit=false}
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
   swarm.position.copy(camera.position);swarm.position.y=0;swarm.rotation.y=camera.rotation.y;flock()
  }
  const delta=t-start;
  swarm.visible=!menu&&delta<4.3;
  if(swarm.visible)birds.forEach(({bird,flap},i)=>{
   const u=Math.max(0,delta-.061*i),a=i%2?1:-1;
   bird.position.set(a*(.45+(i%4)*.71+u*u*.93)-.87*u,.14+u*(2.41+i*.16)+.22*Math.sin(u*4.5+i)*Math.min(u,1),-5.7-i*.35+u*(4.3+i*.31));
   bird.rotation.set(.48-u*.056,Math.PI+a*.4,-a*.25*Math.sin(u*3+i));
   flap(26*u+i*1.7)
  });
  falling.visible=swarm.visible&&drop&&delta>1.04&&delta<1.64;
  if(falling.visible)falling.position.set(.21,3.4-4.9*(delta-1.04)**2,-1.42+(delta-1.04)*1.66).applyMatrix4(swarm.matrixWorld);
  if(swarm.visible&&drop&&!hit&&delta>=1.64){
   hit=true;s.splatter=true;note(-605,.16,.52);note(-231,.25,.47,.12)
  }
 }
}
