import {T,cap,pi,mix,rand,mat,lit,group,form,lamp,tools} from './cinema-kit.js';
import {auditorium,backWall,projectorModel} from './cinema-room.js';
import {projection} from './cinema-film.js';
import {rowZ,sides,panes} from './screen-night.js';
import {student} from './cast.js';

const ease=x=>{x=cap(x);return x*x*(3-2*x)};
const smooth=(t,a,b)=>ease((t-a)/(b-a));
const aim=(x,z,p)=>Math.atan2(p.x-x,p.z-z);

import {finishes} from './cinema-upholstery.js';
import {audience} from './cinema-spectators.js';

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
 const scene=new T.Scene(),kit=tools(glowMap);finishes(kit);
 scene.background=new T.Color(0x13191b);scene.fog=new T.FogExp2(0x192323,.031);
 const room=auditorium(scene,kit),wall=backWall(scene,kit);
 const machine=projectorModel(scene,kit),art=projection(scene,kit,room,wall);
 const guests=audience(scene,room.audience);
 const echo=student(scene,'lin'),neighbour=student(scene,'niu'),assailant=student(scene,'first');
 const seatedLegs=[-1,1].map(side=>['calf','foot'].map(name=>neighbour.root.getObjectByName('take_'+name+side)));
 const torso=neighbour.root.children.filter(node=>node.isBone&&/^take_(spine|arm|sleeve|hand|cam)/.test(node.name));
 const pivot=neighbour.root.getObjectByName('take_hips').position;
 const twist=new T.Quaternion(),up=new T.Vector3(0,1,0),centre=new T.Vector3(),gaze=new T.Vector3();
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
   const turn=smooth(g.sunk,.032,.974);
   // The pelvis descends with the compressed cushion. The soles stay on the aisle.
   const compression=.049*g.sunk;
   neighbour.root.position.set(s*1.07,-compression,rowZ-.078);
   neighbour.root.rotation.y=pi+s*.15;
   // The eye rig runs before the shoulder twist. Transform its sightline
   // back through the same pivot to keep both pupils on the player's lens.
   const yaw=s*.49*turn;
   neighbour.root.localToWorld(centre.set(0,.556,-.051));
   gaze.copy(camera.position).sub(centre).applyAxisAngle(up,-yaw).add(centre);
   neighbour.pose(t,dt,{seat:1,impostor:true,emotion:turn>.48?'alert':'tired',gazeAt:turn>.38?gaze:null,look:s*(.052+.956*turn),pitch:.371*(1-turn)+.097*turn,
    reach:g.low?0:.243*turn,talk:turn*(.2+.14*Math.sin(t*3.2))})
   // Follow the viewer with the shoulders, keeping knees clear of the
   // cushion and both boots planted while the face turns toward the lens.
   twist.setFromAxisAngle(up,yaw);
   for(const bone of torso){
    bone.position.sub(pivot).applyQuaternion(twist).add(pivot);
    bone.quaternion.premultiply(twist)
   }
   for(const [knee,ankle] of seatedLegs){
    knee.position.y+=compression*.91;
    ankle.position.y+=compression
   }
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
   echo.pose(t,dt,{seat:1,emotion:extra?'afraid':'tired',gazeAt:camera.position,film:extra?1-turn:rise,look:extra?turn*.39:0,cover:extra?turn*.92:0})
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
   assailant.pose(t,dt,{human:0,gazeAt:camera.position,speed,seat:bend,film:shoot,reach:reaching,pitch:charge?.05:.058});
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
  machine.pass(film);
  room.sky.color.setHex(film?0x9fdacc:0xc2c6c8);room.sky.groundColor.setHex(film?0x213b39:0x36262a);
  room.accent.color.setHex(film?0x87b9b3:0x9eb4c3);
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
