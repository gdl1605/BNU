import * as T from 'three';
import {actor} from './actor.js';
import {extraHand} from './presence-hand.js';
import {note} from './audio.js';
import {v,sin,cos,smooth,pi,lerp} from './cast-tools.js';

// Sounds are scheduled one beat at a time by the same clock as the action.
// Pausing or lifting the phone won't leave another sequence queued.
export function hearPresence(e,i){
 const amp=e.soft?.49:1;
 const pan=e.side;
 const sound=(f,d,a,p=pan*.55,delay=0)=>note(f,d,amp*a,delay,p);
 if(e.kind==='hush'){
  sound(-530,.84,.096,pan*.94);sound(-1640,.59,.082,pan*.68,.073);
  if(!i)sound(124,1.85,.023,pan*.14)
 }else if(e.kind==='steps'||e.kind==='dash'){
  const pass=e.kind==='dash',near=pass?sin(pi*i/5):i===3?.42:1;
  const p=pass?pan*(i*.37-.92):pan*(.85-.22*i);
  sound(-(464+157*(i%2)),.27,.129+.223*near,p);
  sound(58-i,.23,.086*near+.043,p);
  sound(-1450,.17,.073+.018*near,p*.75,.04)
 }else if(e.kind==='tree'){
  sound(-1220+i*73,.67,.124,pan*.72);sound(-376,.63,.14,pan*.58,.085);
  if(i===1){sound(141,1.27,.045,pan*.34);sound(136,1.85,.034,-.22*pan,.082)}
 }else if(e.kind==='screen'){
  if(i<2){sound(105,.22,.132);sound(212,.19,.072);sound(-556,.29,.079)}
  else{sound(-1143,.17,.18,pan*.29);sound(-235,.28,.084,pan*.31,.045)}
 }else if(e.kind==='mimic'){
  sound(238-i*8,.08,.049);sound(-1350,.11,.209);
  if(i===1)sound(-555,.75,.078,-pan*.5,.18)
 }else{
  sound(-443,.78,.174,-.65);sound(-1593,.34,.066,-.71,.17);
  if(!i){sound(67,2.06,.087,-.24);sound(63,2.46,.065,.12)}
  if(i===1){sound(-271,.41,.11,-.22);sound(-2166,.28,.088,-.35,.142)}
 }
}

function shadowVisitor(parent,map){
 const visitor=actor(parent,true);
 const {root,head,upper}=visitor;
 let shade;
 root.traverse(m=>{
  if(!m.isSkinnedMesh)return;
  shade=new T.MeshPhongMaterial({vertexColors:true,color:0x858c91,specular:0x272322,
   emissive:0x070912,side:T.DoubleSide,transparent:true,depthWrite:true,shininess:8});
  shade.forceSinglePass=true;
  m.material=shade
 });
 const box=(o,g,m,x,y,z)=>{
  const mesh=new T.Mesh(g,m);o.add(mesh);mesh.position.set(x,y,z);return mesh
 };
 const lamp=new T.Group(),palm=new T.Group();root.add(palm);palm.add(lamp);
 const stone=new T.MeshBasicMaterial({color:0x0d0d12,transparent:true});
 const screen=new T.MeshBasicMaterial({color:0xbfeae9,transparent:true});
 const red=new T.MeshBasicMaterial({color:0xfc5f47,transparent:true});
 box(lamp,new T.BoxGeometry(.083,.163,.012),stone,0,0,0);
 box(lamp,new T.PlaneGeometry(.073,.147),screen,0,0,.0062);
 box(lamp,new T.PlaneGeometry(.067,.087),stone,0,.012,.0064);
 box(lamp,new T.CircleGeometry(.007,12),red,-.02,.045,.0067);
 const dot=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false,
  transparent:true,color:0x9fe7e8}));dot.scale.set(.77,.77,1);lamp.add(dot);dot.position.z=.018;
 const ground=box(root,new T.PlaneGeometry(1.3,.97),new T.MeshBasicMaterial({
  map,transparent:true,depthWrite:false,color:0x010208}),0,.034,0);
 ground.rotation.x=-pi/2;
 const glints=[];
 for(const sign of [-1,1]){
  const glow=box(head,new T.SphereGeometry(.011,5,4),red,sign*.041,.121,.176);
  glints.push(glow)
 }
 const dir=v(),down=v(0,-1,0),fore=new T.Quaternion();
 const first=visitor.limbs[0];
 const aim=(e,dt,eye)=>{
  const close=e.kind==='screen',tree=e.kind==='tree',running=e.kind==='dash';
  const reach=e.kind==='mimic';
  const a=e.a,side=e.side,u=e.t;
  const move=running?T.MathUtils.clamp((u-.06)/(e.life-.12),0,1):0;
  let x=e.x,z=e.z;
  if(tree){
   const peek=side*(.86-.227*e.alpha-.034*sin(2.66*e.t));
   x-=cos(a)*peek;z+=sin(a)*peek
  }
  if(running){x=lerp(x,e.end.x,move);z=lerp(z,e.end.z,move)}
  const d=Math.hypot(eye.x-x,eye.z-z);
  const alpha=e.alpha*smooth(1.84,3.65,d)*(running?.79:.97);
  root.visible=alpha>.018;
  if(!root.visible)return;
  root.position.set(x,0,z);
  const turn=Math.atan2(eye.x-x,eye.z-z);
  const path=running?Math.atan2(e.end.x-x,e.end.z-z):turn;
  root.rotation.y=path;
  root.scale.setScalar(tree?1.08:1.005);
  const rate=running?Math.hypot(e.end.x-e.x,e.end.z-e.z)/(e.life-.12):0;
  visitor.pose(u,dt,rate,!running,reach?.42*smooth(.38,1.55,u):0);
  if(running){
   head.rotation.y+=T.MathUtils.clamp(Math.atan2(sin(turn-path),cos(turn-path)),-.88,.88)*smooth(.3,1.2,u)
  }else if(tree){
   upper.rotation.z=-side*(.19+.09*e.alpha);head.rotation.z=.29*side+.13*sin(u*1.19)
  }else if(reach){
   const stagger=.19*sin(u*3.33);
   head.rotation.z=.37-smooth(1.32,1.73,u)*.67;
   head.rotation.x=T.MathUtils.clamp(e.copyPitch||0,-.42,.45)+stagger;
   head.rotation.y=.49*(e.copyYaw||0);
   upper.rotation.z=-.09+stagger*.38
  }
  if(!running)head.rotation.x+=.05;
  shade.opacity=alpha;
  palm.visible=close;
  for(const glint of glints)glint.visible=tree||reach;
  ground.material.opacity=.95*alpha;
  red.opacity=alpha*(reach&&!e.copyLamp?.99:.75);
  red.color.setHex(reach&&!e.copyLamp?0xf8f2c0:0xfc5f47);
  if(close){
   // The visitor holds its lit screen outwards. A two-link solution in
   // coat space keeps the phone at eye level, even as the torso breathes.
   const {arm,elbow,hand}=first,lift=smooth(.14,1.47,u)*smooth(3.85,2.89,u);
   const roll=lerp(-.13,.14,lift);
   const endpoint=v(-.139,.274+lift*.354,.427+.065*lift);
   const dest=endpoint.sub(arm.position),dist=dest.length();
   dest.normalize();
   const leg=(dist*dist+.384**2-.425**2)/(2*dist);
   const radial=v(-.47,-.74,0);radial.addScaledVector(dest,-radial.dot(dest)).normalize();
   const joint=dest.clone().multiplyScalar(leg).addScaledVector(radial,Math.sqrt(.384**2-leg**2));
   arm.quaternion.setFromUnitVectors(down,dir.copy(joint).normalize());
   fore.setFromUnitVectors(down,dir.copy(dest).multiplyScalar(dist).sub(joint).normalize());
   elbow.quaternion.copy(arm.quaternion).invert().multiply(fore);
   hand.quaternion.copy(fore).invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(-.4,0,pi+.58)));
   head.rotation.z=.08-.21*lift;head.rotation.x+=.33*(1-lift);
   palm.position.copy(arm.position).addScaledVector(dest,dist).applyQuaternion(upper.quaternion);
   palm.position.add(upper.parent.position);lamp.position.set(.045,.071,.046);
   lamp.rotation.set(-.21+lift*.18,.11,roll);
   stone.opacity=screen.opacity=alpha;dot.material.opacity=alpha*(.29+.21*lift)
  }
 };
 return (e,dt,eye)=>{
  if(!e||!['tree','screen','mimic','dash'].includes(e.kind)){root.visible=false;return}
  aim(e,dt,eye)
 }
}

function follow(parent,tex){
 const map=tex(128,c=>{
  c.fillStyle='white';
  c.beginPath();c.ellipse(63,87,29,33,0,0,2*pi);c.fill();
  c.globalCompositeOperation='destination-out';
  for(let j=0;j<4;j++)c.fillRect(23,74+10*j,78,3);
  c.globalCompositeOperation='source-over';
  c.beginPath();c.ellipse(65,34,36,30,.13,0,2*pi);c.fill();
  c.globalCompositeOperation='destination-out';
  for(let j=0;j<5;j++)c.fillRect(24,11+10*j,80,3);
  c.fillRect(63,8,3,52)
 });
 const marks=Array.from({length:4},()=>{
  const m=new T.Mesh(new T.PlaneGeometry(.148,.315),new T.MeshBasicMaterial({map,transparent:true,
   color:0x020408,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1}));
  parent.add(m);m.rotation.x=-pi/2;return m
 });
 return e=>{
  for(let i=0;i<4;i++){
   const m=marks[i];
   m.visible=!!(e?.kind==='steps'&&i<e.beat);if(!m.visible)continue;
   const x=(i%2?.095:-.095),d=-1.65+.57*i;
   m.position.set(e.x+cos(e.yaw)*x-sin(e.yaw)*d,.064,e.z-sin(e.yaw)*x-cos(e.yaw)*d);
   m.rotation.z=e.yaw+(i%2?.12:-.12);m.material.opacity=.94*e.alpha
  }
 }
}
export function stagePresence(scene,map,tex){
 const root=new T.Group();root.name='Reactions';scene.add(root);
 let reach,figure,tracks;
 return (e,camera,dt)=>{
  root.visible=!!e;
  if(!e)return;
  if(e.kind==='hand')reach??=extraHand(root);
  if(e.kind==='steps')tracks??=follow(root,tex);
  if(['tree','screen','mimic','dash'].includes(e.kind))figure??=shadowVisitor(root,map);
  reach?.(e,camera);figure?.(e,dt,camera.position);tracks?.(e)
 }
}
