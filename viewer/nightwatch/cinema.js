import {T,cap,pi,mix,rand,mat,lit,group,form,lamp,tools} from './cinema-kit.js';
import {auditorium,backWall,projectorModel} from './cinema-room.js';
import {projection} from './cinema-film.js';
import {rowZ,sides,panes} from './screen-night.js';
import {student} from './cast.js';

const ease=x=>{x=cap(x);return x*x*(3-2*x)};
const smooth=(t,a,b)=>ease((t-a)/(b-a));
const aim=(x,z,p)=>Math.atan2(p.x-x,p.z-z);

// Fifty people can be visible in the viewfinder. Their bodies and heads
// are instanced independently so the heads turn in a ripple down the row.
function audience(scene,seats){
 const roots=group(scene);
 const bodyG=new T.SphereGeometry(1,12,8),faceG=new T.SphereGeometry(1,13,11);
 const bodies=new T.InstancedMesh(bodyG,mat(0x222b2f),seats.length);
 const heads=new T.InstancedMesh(faceG,mat(0x191c1c),seats.length);
 const eyes=new T.InstancedMesh(new T.SphereGeometry(1,5,4),lit(0xcdc4a6),2*seats.length);
 const bones=new T.Object3D();
 roots.add(bodies,heads,eyes);
 for(const m of [heads,eyes]){
  m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 const people=seats.map(([x,z],i)=>{
  const h=.98+.09*rand(),tilt=(rand()-.5)*.29;
  bones.position.set(x,.851,z-.04);bones.rotation.set(.18,pi,tilt*.29);
  bones.scale.set(.253*h,.355*h,.147*h);bones.updateMatrix();bodies.setMatrixAt(i,bones.matrix);
  bodies.setColorAt(i,new T.Color().setHSL(.035+.63*rand(),.1+rand()*.11,.41+rand()*.33));
  return {x,z,h,tilt,offset:7*rand(),start:rand()*.68+.18}
 });
 return {
  root:roots,
  pose(g,t){
   const corrupted=(100-g.san)/100;
   people.forEach(({x,z,h,tilt,start,offset},i)=>{
    const look=smooth(g.timer,start,start+.81),turn=g.stage<=1?.18:1;
    const ripple=cap(turn*look+corrupted*.62);
    const dir=aim(x,z,g.player);
    const a=pi+Math.atan2(Math.sin(dir-pi),Math.cos(dir-pi))*ripple;
    const y=1.172+.11*(h-1)+.092*(h-.97)+.004*Math.sin(t*2.34+offset);
    bones.position.set(x+tilt*.09,y,z+.077*Math.cos(a));bones.rotation.set(.155,a,tilt,'YXZ');
    bones.scale.set(.124*h,.168*h,.136*h);bones.updateMatrix();heads.setMatrixAt(i,bones.matrix);
    for(const j of [-1,1]){
     bones.position.set(x+tilt*.09+.129*h*Math.sin(a)+.046*j*Math.cos(a),y+.012+tilt*.042*j,z+.207*Math.cos(a)-.046*j*Math.sin(a));
     bones.scale.setScalar(.0074);bones.updateMatrix();eyes.setMatrixAt(2*i+Number(j===1),bones.matrix)
    }
   });
   eyes.visible=g.stage>=2||g.san<=50;
   heads.instanceMatrix.needsUpdate=eyes.instanceMatrix.needsUpdate=true
  }
 }
}

function cameraPrint(renderer,scene,room,wall,art,kit,guests,players){
 const {echo,neighbour,assailant}=players;
 const rt=new T.WebGLRenderTarget(816,388);
 rt.texture.colorSpace=T.SRGBColorSpace;
 const head=new T.PerspectiveCamera(31,816/388,.089,42);
 const backLamp=lamp(scene,.38,1.96,rowZ+.73,0xf8d1a6,0,3.9);
 let current=null,last=-1,photo='',initialized=false;
 function draw(g,t,dt){
  if(current!==g){current=g;last=-1;photo='';initialized=false}
  const delay=['screen','test','delay','predict'].includes(g.phase);
  const negative=g.phase==='captured'?'captured':g.phase==='rise'||g.walking?'away':'';
  if(!delay&&!negative)return;
  // Freeze the reverse photograph. Sample the moving projection at cine speed
  // without retaining a history of colour/depth buffers.
  if(negative===photo&&(!delay||t-last<(g.mobile?.095:.063)))return;
  photo=negative;last=t;
  const time=g.timer;
  const mem=g.memory;
  const orbit=g.guest?1:-1;
  const test=g.tested?1:-1;
  const first=g.phase==='delay'?smooth(time,2.71,3.14)*(1-smooth(time,3.79,4.42)):0;
  const next=g.phase==='predict'?1:g.phase==='delay'?smooth(time,4.52,4.95):0;
  const regular=cap(-mem.yaw,-1.13,1.13);
  const turn=mix(mix(regular,test,first),orbit,next);
  if(delay){
   // The camera is behind the player. Its shadow always follows the input
   // recorded three seconds earlier until it reaches the unrecorded frame.
   head.position.set(-.037,1.737,rowZ+1.845);
   head.fov=33;head.lookAt(0,1.133,rowZ-.042);
   echo.root.position.set(0,0,rowZ-.063);echo.root.rotation.y=pi-turn*.346;
   echo.pose(t,dt,{seat:1,film:mem.film?1:0,pitch:-mem.pitch*.45,look:-turn*.94});
   room.heroSeat.rotation.y=-turn*.346
  }else{
   // Deliberately not from the player's eye. It is the other camera's frame.
   const x=cap(g.other.x,0,3.9);
   head.position.set(x*.87,2.05,10.871);head.fov=24;head.lookAt(0,1.022,rowZ);
   const yaw=aim(0,rowZ,head.position);
   echo.root.position.set(0,0,rowZ);echo.root.rotation.y=yaw;
   echo.pose(t,dt,{seat:1,film:1});
   room.heroSeat.rotation.y=yaw-pi
  }
  head.updateProjectionMatrix();
  const visible=[room.front,wall.monitor,room.spill,wall.lampHalo,art.decorate,art.staticMark,
   neighbour.root,assailant.root,guests.root];
  const was=visible.map(o=>o.visible),old=renderer.getRenderTarget(),previous=room.heroSeat.visible;
  const sky=room.sky.intensity;
  visible.forEach(o=>o.visible=false);
  room.heroSeat.visible=true;
  echo.root.visible=delay||negative==='captured';
  room.sky.intensity=1.28;backLamp.intensity=negative?1.12:1.39;
  try{
   renderer.setRenderTarget(rt);renderer.render(scene,head);initialized=true
  }finally{
   renderer.setRenderTarget(old);backLamp.intensity=0;room.sky.intensity=sky;
   visible.forEach((o,i)=>o.visible=was[i]);
   echo.root.visible=false;room.heroSeat.visible=previous;room.heroSeat.rotation.y=0
  }
 }
 return {draw,get feed(){return initialized&&!photo?rt.texture:null},get photo(){return initialized&&photo?rt.texture:null}}
}

function directionLights(scene,kit){
 const warning=group(scene);
 const hot=lit(0xff5034);

 const switchBeam=lamp(scene,0,1.54,11.62,0xeec1a1,1.15,3.33);
 form(warning,new T.SphereGeometry(.019,10,8),hot,0,0,0);
 const halo=kit.glow(warning,0,0,.012,.64,.64,0xf44228,.9);

 const shadow=kit.floor(scene,0,.024,11.76,1.706,1.61);
 return {warning,switchBeam,halo,shadow}
}
export function makeCinema({renderer,camera,glowMap}){
 const scene=new T.Scene(),kit=tools(glowMap);
 scene.background=new T.Color(0x13191b);scene.fog=new T.FogExp2(0x192323,.031);
 const room=auditorium(scene,kit),wall=backWall(scene,kit);
 const machine=projectorModel(scene,kit),art=projection(scene,kit,room,wall);
 const guests=audience(scene,room.audience);
 const echo=student(scene,'lin'),neighbour=student(scene,'niu'),assailant=student(scene,'first');
 const players={echo,neighbour,assailant};
 const projectionRig=cameraPrint(renderer,scene,room,wall,art,kit,guests,players);
 const fx=directionLights(scene,kit);
 const nav=room.near.map((pad,i)=>{
  const shade=kit.floor(scene,sides[i].x,.023,rowZ,1.19,1.57);
  const light=kit.glow(scene,sides[i].x,.829,rowZ-.149,.19,.137,0xf3af68,.5);
  return {shade,light,pad}
 });
 const tally=assailant.root.getObjectByName('take_cam');
 function update(g,t,dt){
  const p=g.phase,flash=g.low?0:g.impact;
  const monitor=g.stage>=4&&!g.developed;
  machine(g,t,dt);art.tick(g,t,dt);
  room.sideLight.intensity=g.play?3.04:2.06;
  room.spill.material.opacity=g.play?.094:.043;
  room.accent.intensity=g.play?.73:.62;
  room.sky.intensity=(g.play?.827:.663)*(.57+.43*g.san/100);
  room.bounce.intensity=g.play?3.75:1.52;
  room.heroSeat.visible=true;room.heroSeat.rotation.y=0;
  if(p==='rise')room.heroSeat.rotation.y=pi*smooth(g.timer,.27,1.94);
  if(p==='walk')room.heroSeat.rotation.y=pi*(1-smooth(g.player.z,rowZ+.72,rowZ+2.1));
  wall.emergency.intensity=(p==='charge'?6.1:g.developed?2.86:3.63)+(g.low?0:.22*Math.cos(t*5.11));
  wall.red.material.opacity=cap(.59+.45*flash+.064*Math.sin(t*3.31));
  wall.spill.intensity=g.play?3.84:2.25;
  wall.lampHalo.material.opacity=g.play?.159:.09;
  for(let i=0;i<2;i++){
   const v=nav[i],sink=i===g.guest?g.sunk:0;
   v.pad.position.y=.388-.031*sink;
   v.pad.scale.y=1-.393*sink;
   v.pad.rotation.x=-.097*sink;
   v.light.material.opacity=.2+.34*Number(g.stage===1);
   room.sideWindows[i].marker.material.opacity=g.gallery?.62:.122;
   room.sideWindows[i].bulb.material.color.setHex(g.gallery?0xe54129:0x4c2117)
  }
  guests.pose(g,t);
  // Someone with your roommate's face occupies a seat only in the viewfinder.
  // Once you put it down the velvet retains his weight.
  if(g.activeSeat){
   const s=g.guest?1:-1;
   const turn=p==='again'?smooth(g.timer,.02,.594):g.sunk;
   neighbour.root.position.set(s*1.07,0,rowZ-.06);
   neighbour.root.rotation.y=pi+s*(.16+.48*turn);
   neighbour.pose(t,dt,{seat:1,look:s*(.052+.956*turn),pitch:.371*(1-turn)+.097*turn,
    reach:g.low?0:.243*turn,talk:turn*(.2+.14*Math.sin(t*3.2))})
  }
  // The delayed shadow is now sitting on the chair you got up from.
  projectionRig.draw(g,t,dt);
  if(g.leave){
   const turn=smooth(g.timer,.01,.86);
   const extra=p==='coda';
   const rise=g.phase==='look'?turn:1;
   const look=aim(0,rowZ,g.player);
   room.heroSeat.rotation.y=(look-pi)*rise;
   echo.root.position.set(0,0,rowZ);echo.root.rotation.y=room.heroSeat.rotation.y+pi;
   echo.pose(t,dt,{seat:1,film:extra?1-turn:rise,look:extra?turn*.39:0,cover:extra?turn*.92:0})
  }
  const threat=p==='threat',charge=p==='charge';
  if(monitor||p==='review'||p==='attack'||threat||charge){
   const other=g.other;
   let x=other.x,z=other.z,shoot=0,speed=0,bend=0,reaching=0,heading=aim(x,z,g.player);
   if(threat){
    const target=panes[g.lastWindow];
    x=target.x*.69;z=mix(rowZ,target.z,.64);
    heading=aim(x,z,g.player);shoot=1
   }else if(charge){
    const advance=smooth(g.timer,.08,2.79);
    const lane=smooth(g.timer,0,1.04);
    x=g.trapX*(1-lane);
    z=mix(11.72,rowZ+(g.low?2.15:.722),advance);
    heading=aim(x,z,g.player);
    speed=advance>.98?0:2.01;
    bend=smooth(g.timer,2.01,2.94);
    reaching=g.low?.1:.88*bend
   }else if(p==='review'||p==='attack'){
    shoot=p==='attack'?1:smooth(g.watch,.1,1.09);
    heading=aim(x,z,g.player)+(1-shoot)*.45
   }else{
    speed=g.play?g.drift<1?1.12:0:g.drift>0?1.12:0;
    heading+=speed?(g.play?-1:1)*.78:0
   }
   assailant.root.position.set(x,0,z);assailant.root.rotation.y=heading;
   assailant.pose(t,dt,{human:0,speed,seat:bend,film:shoot,reach:reaching,pitch:charge?.05:.058});
   if(charge&&!g.low)assailant.head.rotation.z+=bend*.327;
   fx.shadow.position.set(x,.025,z);
   fx.switchBeam.position.set(x-.34,charge?1.72:2.02,z-.804);
   fx.switchBeam.color.setHex(charge?0xc5d7b0:0xc8e4d1);
   if(threat||p==='attack')tally.localToWorld(fx.warning.position.set(.041,.034,.079));
   fx.halo.material.opacity=g.low?.38:.65+.21*Math.cos(g.timer*9.21);
  }
 }
 function pass(g,film){
  const p=g.phase,flash=g.low?0:g.impact;
  const threat=p==='threat',charge=p==='charge',danger=p==='attack';
  const open=p!=='captured'&&(g.developed!==film);
  wall.real.visible=!open;wall.behind.visible=open;wall.hallLamp.intensity=open?13:0;
  room.bounce.color.setHex(film?0xa3dcc7:0xbed3c9);
  room.sideLight.color.setHex(film?0xd3f3e0:g.san<=50?0xdd8c6b:0xf6cca1);
  wall.emergency.color.setHex(film?0x7fc8a8:0xff7351);
  scene.fog.color.setHex(film?0x14342e:0x151c1d);
  scene.fog.density=film?.034:.025+flash*.012;
  guests.root.visible=film&&!g.leave||(!film&&g.san<=25&&g.stage>=1&&g.stage<4);
  neighbour.root.visible=g.activeSeat&&(film||g.san<=50&&g.impact>.16);
  assailant.root.visible=charge||film&&['gate','threat','review','attack'].includes(p);
  fx.warning.visible=film&&(danger||threat);
  fx.shadow.visible=assailant.root.visible;
  fx.switchBeam.intensity=assailant.root.visible?(charge?.99:1.18):0;
  echo.root.visible=g.leave&&(!g.extra||film);
  art.pass(g,film,projectionRig.feed,projectionRig.photo)
 }
 return {scene,update,pass}
}
