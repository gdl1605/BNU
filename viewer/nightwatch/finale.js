import {elevation,deckCover} from './finale-fixtures.js';
import * as T from 'three';
import {angle,clamp,distance} from './engine.js';
import {plantedLegs,sunriseShadow} from './square-shadows.js';
import {looseFrames} from './finale-outtakes.js';
import {student} from './cast.js';
import {frame,v} from './cast-tools.js';
import {X,chairs,stand,doors,original,niu,niuFooting,face,green,place,rails} from './final-night.js';
import {assets,corridor,empty,theatre,workshop,closingSet,pathway} from './finale-set.js';

const cap=x=>clamp(x,0,1),mix=(a,b,t)=>a+(b-a)*t;
function smooth(n){const u=cap(n);return u*u*(3-2*u)}
const turn=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z);
const toward=(p,q,u)=>({x:mix(p.x,q.x,u),z:mix(p.z,q.z,u)});
const swivel=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u;
// The pan handle and the near wall of CAM 03 are fixed in the tripod frame.
// Keep the actor's wrists on those marks while his shoulders still breathe.
function operateCamera(root){
 const grips=[-1,1].map(s=>({
  s,arm:root.getObjectByName('take_arm'+s),elbow:root.getObjectByName('take_sleeve'+s),
  hand:root.getObjectByName('take_hand'+s),thumb:root.getObjectByName('take_thumb'+s),
  fingers:Array.from({length:4},(_,k)=>['','b'].map(end=>root.getObjectByName('take_f'+s+k+end))),
  // Fit in actor space to the pan handle from (.243,1.199,-.159)
  // to (.403,1.106,-.206), 28 mm radius, and to the case side.
  wrist:s<0?v(-.25892,1.17371,.18769):v(.169,1.458,.464),
  wristQ:s<0?new T.Quaternion(-.693344,.516919,.470027,-.176477).normalize():frame(v(-.027,.122,1),v(1,0,0))
 }));
 const down=v(0,-1,0),to=v(),axis=v(),pole=v();
 return weight=>{
  for(const {s,arm,elbow,hand,thumb,fingers,wrist,wristQ} of grips){
   const start=arm.position;
   to.copy(hand.position).lerp(wrist,weight);
   axis.subVectors(to,start);
   const d=Math.min(.58698,axis.length()),along=(.312**2+d*d-.275**2)/(2*d);
   axis.normalize();
   pole.set(s*.21,-1,-.25);pole.addScaledVector(axis,-axis.dot(pole)).normalize();
   const joint=elbow.position.copy(start).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,.312**2-along**2)));
   hand.position.copy(start).addScaledVector(axis,d);
   arm.quaternion.setFromUnitVectors(down,axis.subVectors(joint,start).normalize());
   elbow.quaternion.setFromUnitVectors(down,axis.subVectors(hand.position,joint).normalize());
   hand.quaternion.slerp(wristQ,weight);
   thumb.rotation.x=mix(thumb.rotation.x,s<0?-.63:.416,weight);
   const curl=s<0?.91:.155;
   for(const [proximal,tip] of fingers){
    proximal.rotation.x=mix(proximal.rotation.x,-.88*curl,weight);
    proximal.rotation.z*=1-weight;
    tip.rotation.x=mix(tip.rotation.x,-1.25*curl,weight)
   }
  }
 }
}

// Keep the five takes on separate floor marks. Expose the film at the bell
// and let its grain return to the surviving take, without sliding six bodies
// through one another or paying for a second render pass.
function silverPrint(root){
 const exposure={value:0};
 root.traverse(mesh=>{
  if(!mesh.isSkinnedMesh)return;
  const m=mesh.material,apply=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-exposure';
  m.onBeforeCompile=shader=>{
   apply(shader);
   shader.uniforms.exposure=exposure;
   shader.fragmentShader='uniform float exposure;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(exposure>0.){
      vec3 grit=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
      grit+=dot(grit,grit.yzx+33.33);
      float grainAt=fract((grit.x+grit.y)*grit.z);
      float band=.5+.5*sin(gl_FragCoord.y*2.094);
      float fade=smoothstep(.04,1.,exposure);
      float cut=fade+.22*(costumeXYZ.y-.82)*sin(fade*3.141593);
      if(grainAt<cut)discard;
      float mono=dot(outgoingLight,vec3(.26,.63,.11));
      outgoingLight=mix(outgoingLight,(mono+.146+.056*band)*vec3(1.27,1.,.67),smoothstep(0.,.46,exposure));
    }
    #include <opaque_fragment>`);
  }
 });
 return exposure
}
const marks=[0,-2.56,-1.71,-.86,.86,1.71].map(d=>({
 x:original.x+d*.145+.049*d*d,z:original.z+d*.989
}));
const burn=(t,i)=>cap((t-5.12-.074*i)/1.43);
function grains(parent){
 const n=126,xyz=new Float32Array(15*n),ink=new Float32Array(15*n);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
 geo.setAttribute('color',new T.BufferAttribute(ink,3).setUsage(T.DynamicDrawUsage));
 const specks=new T.Points(geo,new T.PointsMaterial({size:.022,transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false}));
 parent.add(specks);specks.frustumCulled=false;specks.visible=false;
 return (u,low)=>{
  specks.visible=!low&&u>=5.12&&u<7.98;
  if(!specks.visible)return;
  for(let i=1;i<6;i++){
   const from=marks[i];
   for(let j=0;j<n;j++){
    const a=(j*73%127)/127,b=(j*31%131)/131,c=(j*47%137)/137;
    const t=cap((u-5.24-i*.074-a*1.09)/(.83+.37*c)),f=smooth(t),glint=4*t*(1-t);
    const k=3*((i-1)*n+j),p=.45+.55*b;
    xyz[k]=mix(from.x+.122,original.x+.185,f)+glint*(c-.45)*.45;
    xyz[k+1]=mix(1.6-1.36*a+.23*(b-.5),1.22+(b-.5)*.128,f)+glint*(.042+.23*c);
    xyz[k+2]=mix(from.z+.37*(c-.5),original.z-.037,f);
    ink[k]=p*glint;ink[k+1]=ink[k]*.67;ink[k+2]=ink[k]*.32;
   }
  }
  geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true
 }
}
const contactPlane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function actor(parent,skin,theme,lightweight){
 const root=empty(parent);
 const rig=student(root,skin,{far:lightweight});
 const plant=plantedLegs(rig.root);
 let daylight;
 const grip=skin==='niu'?operateCamera(rig.root):null;
 const print=skin==='lin'?silverPrint(rig.root):null;
 const shade=new T.Mesh(contactPlane,print?theme.shadow.clone():theme.shadow);
 shade.position.set(0,.007,0);shade.scale.set(1.89,1,1.78);root.add(shade);
 // Keep each contact under the ankle and soften when the shoe lifts.
 const soles=[-1,1].map(s=>{
  const foot=rig.root.getObjectByName('take_foot'+s);
  const mark=new T.Mesh(contactPlane,shade.material);
  root.add(mark);
  return {foot,mark}
 });
 const tally=theme.glow(root,0,1.584,.372,.285,.3,0xe73319,.89);
 function at(p,angle,t,dt,pose={}){
  root.visible=true;root.position.set(p.x,(p.h??.0005)+elevation(p),p.z);root.rotation.y=angle;
  rig.root.position.y=0;
  rig.pose(t,dt,pose);tally.visible=pose.film>.93;tally.position.y=pose.seat>.5?1.144:1.566
  if(Number.isFinite(pose.walked))plant(pose.walked,pose.stepOffset,pose.weight);
  if(pose.grip)grip(pose.grip);
  if(pose.morning)daylight??=sunriseShadow(root,rig.root);
  daylight?.(pose.morning?1:0);
  if(print){print.value=pose.burn||0;shade.material.opacity=theme.shadow.opacity*(1-print.value)}
  shade.position.z=pose.seat?.423:.041;
  for(const {foot,mark} of soles){
   const y=foot.position.y+rig.root.position.y-.087;
   const length=1-cap(y/.142);
   mark.position.set(foot.position.x+.021,.009,foot.position.z+.071);
   mark.rotation.y=foot.rotation.y+.23;
   mark.scale.set(.714*length,1,1.43*length)
  }
 }
 return {root,at}
}
export function makeFinale({renderer,camera,scene,glowMap,bell}){
 const root=empty(scene),a=assets(renderer,bell,glowMap);
 const hall=corridor(root,a),theatreSet=theatre(root,a),stageSet=workshop(root,a),endingSet=closingSet(root,a),runway=pathway(root,a);
 deckCover(scene,root,runway,stageSet);
 const cast=empty(root),man=actor(cast,'first',a),friend=actor(cast,'niu',a);
 const restores=looseFrames(root,friend);
 const doubles=Array.from({length:5},()=>actor(cast,'lin',a,true));
 const dissolve=grains(cast);
 const light=(color)=>{const l=new T.PointLight(color,0,7.8,1.74);root.add(l);return l};
 const key=light(0xf9d3a6),rim=light(0xaccbe5);
 function paint(l,p,x,y,z,color,power,range=7.8){
  l.position.set(p.x+x,y,p.z+z);l.color.setHex(color);l.intensity=power;l.distance=range
 }
 const filmGhost=actor(root,'first',a,true);
 function parade(g,t,dt){
  const p=g.phase,P=g.player,u=g.timer;
  const player=(m,options={},d=dt)=>man.at(m,turn(m,P),t,d,{gazeAt:camera.position,emotion:options.human>.8?'afraid':'alert',...options});
  for(const e of [man,friend,...doubles,filmGhost])e.root.visible=false;
  dissolve(p==='sunrise'?u:0,g.low);
  if(p==='replacement'){
   player(g.foe,{human:.56+.44*smooth(u/3),film:1-smooth(u/3),reach:smooth((u-2.19)/1.6)});
   paint(key,g.foe,.35,1.82,.78,0xf4c3ad,.91,3.4);
   return
  }
  if(p==='free')return;
  if(p==='sunrise'){
   if(u<8.92){
    const release=smooth((u-3.86)/1.11);
    for(let i=0;i<6;i++){
     const position=marks[i];
     const person=i?doubles[i-1]:man;
     const exposure=i?burn(u,i):0;
     if(exposure>=1)continue;
     person.at(position,turn(position,stand),t+i*.511,dt,{human:1,cover:i?1-release:0,
      burn:exposure,pitch:i?.078*(1-release):.09*Math.sin(release*Math.PI),
      emotion:release>.88?'tired':'alert',look:i?.042*Math.sin(i*2.63):-.23*Math.sin(release*Math.PI)})
    }
    paint(key,original,1.77,2.72,-.21,0xffce91,9.94,8.3);
    paint(rim,original,-.35,1.91,-.24,0xffcd86,2.48*Math.sin(Math.PI*cap((u-5.94)/2.31)),2.7)
   }
   if(u>=8.92){
    const walk=cap((u-8.92)/5.64),a=-25.95+walk*.176,z=-10.75-walk*7.68;
    const q={x:a-.53,z},r={x:a+.54,z:z-.09};
    const walked=walk*Math.hypot(7.68,.176),speed=Math.hypot(7.68,.176)/5.64;
    const heading=Math.atan2(.176,-7.68);
    man.at(q,heading,t,dt,{human:1,morning:true,speed,walked,stepOffset:.19,look:-.53*Math.sin(walk*Math.PI*2)});
    friend.at(r,heading,t+.25,dt,{morning:true,speed,walked,stepOffset:.48,emotion:'warm',adjust:smooth((walk-.22)/.138)*(1-smooth((walk-.43)/.111)),look:.44*Math.sin(walk*Math.PI*2),talk:.51});
    paint(key,q,.48,2,1.75,0xf6daaa,2.711)
   }
   return
  }
  if(p==='reel'&&g.reels===2){
   for(let i=0;i<2;i++){
    const q={x:doors[i].x*.81+X*.19,z:-26.85};
    doubles[i].at(q,turn(q,P),t+1.25*i,dt,{cover:i===g.side?0:.97,reach:i===g.side?.86:0})
   }
   paint(key,{x:X,z:-25.44},0,2.5,0,0xdfb896,6.13);return
  }
  if(p==='reel'&&g.reels===3){
   for(let i=0;i<3;i++){
    const q=chairs[i];
    doubles[i].at({x:q.x,z:q.z+.102},0,t+.79*i,dt,{seat:1,look:turn(q,P)*.72,cover:i===1?0:.88,film:i===1?.98:0})
   }
   return
  }
  if(p==='reel'&&g.reels===4){
   for(let i=0;i<5;i++){
    const q={x:X+(i-2)*1.28,z:-62.53+.146*Math.cos(i*2.85)};
    doubles[i].at(q,turn(q,P),t+.79*i,dt,{cover:smooth((u-i*.36)/1.5),look:.13*Math.sin(i*2.19)})
   }
   return
  }
  if(g.stage===0){
   player(face,{human:g.restored,cover:.13,look:.041*Math.sin(t*1.29),talk:g.phase==='first'?.37:0});
   // The lost takes live in the viewfinder. Their marks are fixed on the
   // pavement, so the silhouettes keep parallax when the player moves.
   if(p==='first'&&g.film){
    const mark={x:face.x-.72,z:face.z-1.04};
    doubles[0].at(mark,turn(mark,P),t+.4,dt,{cover:.96,look:-.16,pitch:.18,burn:.109,emotion:'afraid'})
   }
   paint(key,face,1.42,2.16,1.26,0xb2d1cf,3.62,6);
   paint(rim,face,-.96,1.52,-.64,0xf8c885,1.83,4);
   return
  }
  if(g.stage===1){
   if(p==='black'){
    const f=smooth(u/2.92),q={x:X-1.61+3.23*f,z:-26.44};
    player(q,{human:.218,film:smooth(u*3),speed:1.52});
    paint(rim,q,.56,1.77,.5,0xb72421,.757,3)
   }
   return
  }
  if(g.stage===2&&p==='plates'){
   const q=chairs[g.phantom];
   filmGhost.at({x:q.x,z:q.z+.102},0,t,dt,{seat:1,human:.273,cover:.32+.104*Math.cos(t*2.19),look:turn(q,P)*.72+.21*Math.cos(t*3.4)});
   return
  }
  if(g.stage===3&&p==='panels'){
   const s=g.fakeSide?1:-1;
   if(g.read[g.fakeSide]&&!g.low){
    const m={x:X+s*4.34,z:-61.46};
    player(m,{human:g.restored,cover:.65,look:.179*Math.sin(t*2)})
   }
   return
  }
  if(g.stage===4){
   player(g.foe,{human:g.restored,speed:g.foeSpeed,film:p==='cover'?1:0,reach:p==='chase'?.63:0,cover:p==='stop'?g.focusTime*.286:0,talk:p==='proof'?.81:0});
   if(p==='proof'&&g.film){
    for(let i=0;i<4;i++){
     const back=i===1||i===2;
     const mark={x:g.foe.x+[-1.25,-.61,.61,1.25][i],z:g.foe.z-(back?.88:1.33)};
     doubles[i].at(mark,turn(mark,P),t-i*.33,dt,{
      cover:1,pitch:back?.19:.1,look:i<2?.18:-.18,burn:.124+i*.029,emotion:'afraid'
     })
    }
   }
   const y=turn(g.foe,P);
   paint(rim,g.foe,1.54*Math.sin(y),2.19,1.54*Math.cos(y),p==='cover'?0xff3f25:0xe1bfa7,p==='cover'?2.04:3.21,5.1);
   return
  }
  if(g.stage===5){
   const risk=p==='risk',coda=p==='trade',gone=p==='eclipse';
   const taking=cap((u-.19)/1.19);
   const way=coda?smooth((u-.22)/3.42):0;
   const shift=cap(g.handoffTime/2.68),grip=g.handGrip;
   const pivot={x:stand.x+.81,z:stand.z+1.78},end={x:stand.x+.61,z:stand.z+.04};
   const a=toward(niu,pivot,shift),b=toward(pivot,end,shift);
   const n=toward(a,b,shift);
   const travel=swivel(turn(a,b),-Math.PI/2,smooth((shift-.82)/.18));
   const yaw=swivel(turn(niu,P),travel,smooth(shift/.123));
   const weight=smooth(shift/.094)*(1-smooth((shift-.875)/.125));
   const need=gone?smooth((u-.84)/1.46):0;
   const stepZ=n.z-3.65*way;
   friend.at({x:n.x+way*.43,z:stepZ,h:.0005+niuFooting(stepZ)},shift?yaw:coda?Math.PI:turn(n,P),t,dt,
    {gazeAt:shift||coda?null:camera.position,adjust:p==='choice'?smooth((u-.54)/.76)*(1-smooth((u-1.71)/.71)):0,emotion:gone?'afraid':'tired',talk:gone?0:.53,
     speed:shift?weight*1.84:coda?1.43:0,grip,look:mix(.28*Math.sin(2.37*t),.048,grip),pitch:.155*grip,
     walked:shift>0&&shift<1?shift*(8.42-3.16*shift):undefined,stepOffset:.25,weight});
   if(need<1){
    const q={x:original.x+way*1.85,z:original.z-2.17*way,h:.0005-2*need};
    man.at(q,coda?Math.PI+.5:turn(q,P),t,dt,{human:1,gazeAt:coda?null:camera.position,emotion:risk?'alert':'afraid',cover:gone?1:.35+.228*Math.cos(t*1.217),film:risk?taking:0,speed:coda?1.51:0,talk:!coda?.316:0})
   }
   paint(key,original,1.48,2.8,1.67,0xf4c498,5.96,7.6);
   paint(rim,n,.63,2.16,.71,0xb0d8ff,2.374,5.8)
  }
 }
 function stagecraft(g,t){
  const p=g.phase,P=g.player,u=g.timer,n=g.stage;
  const shooting=n===5&&p!=='free'&&p!=='replacement'&&p!=='sunrise';
  const active=p!=='replacement'&&p!=='free'&&p!=='sunrise'&&p!=='trade';
  runway.route.visible=active&&n>0&&n<5;
  for(let i=0;i<runway.sections.length;i++)runway.sections[i].visible=i<n;
  theatreSet.g.visible=active&&n>1&&P.z<-9;
  if(theatreSet.g.visible){
   const screen=theatreSet;
   const curtain=n>2?1:0;
   screen.backdrop.position.y=curtain*7.916;screen.backdrop.visible=curtain<.99;
   screen.projection.material.opacity=.29+.018*Math.sin(t*6);
   screen.wall.color.setScalar(.53+.029*Math.sin(t*6.07));
   for(let i=0;i<3;i++){
    const b=screen.row[i],lit=g.ticket===i&&p==='plates',move=g.marks[i];
    b.c.position.x=b.col*1.62+curtain*(b.col===0?-2.74:b.col*3.97);
    b.c.position.z=curtain*(b.col===0?1.051:.37);
    b.c.rotation.y=curtain*(b.col===0?.43:-.44*b.col);
    b.bulb.color.setHex(move?0x8efabc:lit?0xff9c41:0x573223);
    b.flash.material.color.setHex(move?0x89d19d:0xfe7631);
    b.flash.material.opacity=lit?.73+.13*Math.sin(t*4):move?.37:.057
   }
   if(n===2){
    paint(key,{x:X,z:-42.89},0,2.58,0,0xfbe7ae,5.46,6.2);
    paint(rim,{x:X,z:-45.01},0,2.5,0,0xd16e51,4.96)
   }
  }
  stageSet.g.visible=active&&n>=3&&P.z<-18;
  if(stageSet.g.visible){
   for(let i=0;i<2;i++){
    const b=stageSet.boards[i],mark=i===g.fakeSide?g.badSign:-1;
    const lift=g.read[i]?1:g.trace[i]/1.02;
    b.curtain.scale.y=2.692*(1-lift);b.curtain.position.y=1.836+1.346*lift;
    b.curtain.visible=lift<.999;
    b.ctrl.position.y=0;
    b.tower.visible=mark!==2;b.tower.position.x=mark===0?-.629:0;
    b.tower.rotation.z=mark===1?Math.PI:0;
    b.twin.visible=mark===0;
    b.mica.color.setHex(mark===3?0xe25136:0xe5e6bc);b.spark.material.color.setHex(mark===3?0xf23a15:0xcee3d2);
    b.backing.color.setScalar(lift*.596+.35);b.spark.visible=lift>.91
   }
   if(n===3){
    paint(key,{x:X,z:-61.32},0,3.19,0,0xeec183,6.42,8.82);
    paint(rim,{x:X,z:-60.43},g.fakeSide?3.69:-3.69,1.37,0,0x6796b6,4,4.83)
   }
  }
  stageSet.hoops.forEach((h,i)=>{
   h.gate.visible=n===4&&active;
   if(!h.gate.visible)return;
   const pause=p==='cover'&&g.rail===i;
   const y=pause?1-smooth(u/.39):g.rail===i+1?smooth(u/.48):1;
   h.bar.position.y=1.28+1.87*y;
   h.warn.color.setHex(pause?0xff2413:0x6bc095);
   h.eye.material.color.setHex(pause?0xff3218:0x53de95);
   h.eye.material.opacity=pause?.82+.09*Math.sin(6*t):.51;
   if(pause)paint(key,{x:X,z:rails[i]},0,2.73,-.62,0xeb2f14,4.98,5.94)
  });
  endingSet.g.visible=shooting;
  if(shooting){
   const k=endingSet;
   k.id.visible=['choice','risk','card'].includes(p);
   k.camera.visible=true;k.film.visible=['join','framed'].includes(p);
   k.beacon.material.opacity=.67+.17*Math.cos(t*3.37);
   k.glowExit.material.opacity=.58+.15*Math.sin(t*2.443);
   k.target.visible=p==='join';k.frameLight.material.opacity=.65+.28*Math.sin(t*4.64);
  }
 }
 function update(g,t,dt){
  const p=g.phase,u=g.timer;
  key.intensity=0;rim.intensity=0;
  hall.g.visible=g.stage>0&&g.phase!=='free'&&g.phase!=='sunrise'&&g.phase!=='replacement';
  if(hall.g.visible){
   const f=g.stage>1?1:0;
   for(let i=0;i<2;i++){
    const h=hall.bays[i];
    h.gang.position.x=h.s*(1.67+f*3.94);
    h.gang.rotation.y=h.s*f*.42;h.gang.position.y=-.087*f;
    h.warn.color.setHex(g.beats[i]>.02?0xffce87:0x244937);
    h.beads.forEach((m,k)=>m.color.setHex(k<g.counts[i]?0xffdfa4:0x2f3734));
    h.spill.material.opacity=.182+g.beats[i]*2.637;
    h.feet.visible=g.read[i]&&g.side!==i
   }
   hall.light.material.opacity=p==='black'?.1:.54;
   hall.bulb.color.setHex(p==='black'?0x411a13:0xe5e7cb);
   if(g.stage===1){
    paint(key,{x:X,z:-25.69},0,2.52,0,p==='black'?0xc83c1a:0xa3decc,p==='black'?.921:5.34)
   }
  }
  stagecraft(g,t);parade(g,t,dt);restores.update(g,t)
 }
 function pass(g,film){
  restores.pass(g,film);
  filmGhost.root.visible=g.phase==='plates'&&film;
  if(g.phase==='first')doubles[0].root.visible=film;
  if(g.phase==='proof')for(let i=0;i<4;i++)doubles[i].root.visible=film;
  // A ticket physically crosses the frame: visible in one world only.
  for(let i=0;i<3;i++){
   const cell=theatreSet.row[i];
   cell.stub.visible=g.stage===2&&(film!==Boolean(g.marks[i]));
   cell.stub.rotation.y=.086+.04*Math.cos(g.elapsed*1.9+i)
  }
 }
 return {root,update,pass}
}
