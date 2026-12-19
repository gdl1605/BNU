import * as T from 'three';
import {angle,clamp,distance} from './engine.js';
import {student} from './cast.js';
import {X,chairs,stand,doors,original,niu,face,green,place,rails} from './final-night.js';
import {assets,corridor,empty,theatre,workshop,closingSet,pathway} from './finale-set.js';

const cap=x=>clamp(x,0,1),mix=(a,b,t)=>a+(b-a)*t;
function smooth(n){const u=cap(n);return u*u*(3-2*u)}
const turn=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z);
const toward=(p,q,u)=>({x:mix(p.x,q.x,u),z:mix(p.z,q.z,u)});
function actor(parent,skin,theme,lightweight){
 const root=empty(parent);
 const rig=student(root,skin,{far:lightweight});
 const shade=new T.Mesh(new T.PlaneGeometry(1.76,1.36),theme.shadow);
 shade.position.set(0,.068,0);shade.rotation.x=-Math.PI/2;root.add(shade);
 const tally=theme.glow(root,0,1.584,.372,.285,.3,0xe73319,.89);
 function at(p,angle,t,dt,pose={}){
  root.visible=true;root.position.set(p.x,p.h??.003,p.z);root.rotation.y=angle;
  rig.pose(t,dt,pose);tally.visible=pose.film>.93;tally.position.y=pose.seat>.5?1.144:1.566
 }
 return {root,at}
}
export function makeFinale({renderer,camera,scene,glowMap,bell}){
 const root=empty(scene),a=assets(renderer,bell,glowMap);
 const hall=corridor(root,a),theatreSet=theatre(root,a),stageSet=workshop(root,a),endingSet=closingSet(root,a),runway=pathway(root,a);
 const cast=empty(root),man=actor(cast,'first',a),friend=actor(cast,'niu',a);
 const doubles=Array.from({length:5},()=>actor(cast,'lin',a,true));
 const light=(color)=>{const l=new T.PointLight(color,0,7.8,1.74);root.add(l);return l};
 const key=light(0xf9d3a6),rim=light(0xaccbe5);
 function paint(l,p,x,y,z,color,power,range=7.8){
  l.position.set(p.x+x,y,p.z+z);l.color.setHex(color);l.intensity=power;l.distance=range
 }
 const filmGhost=actor(root,'first',a,true);
 function parade(g,t,dt){
  const p=g.phase,P=g.player,u=g.timer;
  const player=(m,options={},d=dt)=>man.at(m,turn(m,P),t,d,options);
  for(const e of [man,friend,...doubles,filmGhost])e.root.visible=false;
  if(p==='replacement'){
   player(g.foe,{human:.56+.44*smooth(u/3),film:1-smooth(u/3),reach:smooth((u-2.19)/1.6)});
   paint(key,g.foe,.35,1.82,.78,0xf4c3ad,.91,3.4);
   return
  }
  if(p==='free')return;
  if(p==='sunrise'){
   const together=smooth((u-3.9)/3.8);
   if(u<9.36){
    const lineup=[-2.4,-1.44,-.48,.48,1.44,2.4];
    for(let i=0;i<6;i++){
     let position={x:-34.89-.34*Math.cos(i*.7),z:-11.6+lineup[i]*(1-together)};
     const person=i?doubles[i-1]:man;
     if(i&&together>.944)continue;
     person.at(position,turn(position,stand),t+i*.511,dt,{human:1,cover:Math.max(0,.8-.51*u+.12*i),reach:.44*smooth((u-1.18)/1.65)*(1-together),speed:Math.sin(together*Math.PI)*1.22,look:.09*Math.sin(i*2.63)})
    }
    paint(key,original,1.77,2.72,-.21,0xffce91,9.94,8.3)
   }
   if(u>8.22){
    const walk=smooth((u-9.14)/6.8),a=-25.95+walk*.176,z=-10.75-walk*7.68;
    const q={x:a-.53,z},r={x:a+.54,z:z+.12*Math.cos(6*t)};
    const speed=Math.sin(walk*Math.PI)*.35+1.33;
    man.at(q,Math.PI-.054,t,dt,{human:1,speed,look:-.53*Math.sin(walk*Math.PI*2)});
    friend.at(r,Math.PI-.032,t+.25,dt,{speed,look:.44*Math.sin(walk*Math.PI*2),talk:.51});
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
    doubles[i].at(q,turn(q,P),t+.79*i,dt,{seat:1,cover:i===1?0:.88,film:i===1?.98:0})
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
   filmGhost.at(q,turn(q,P),t,dt,{seat:1,human:.273,cover:.32+.104*Math.cos(t*2.19),look:.21*Math.cos(t*3.4)});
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
   const y=turn(g.foe,P);
   paint(rim,g.foe,1.54*Math.sin(y),2.19,1.54*Math.cos(y),p==='cover'?0xff3f25:0xe1bfa7,p==='cover'?2.04:3.21,5.1);
   return
  }
  if(g.stage===5){
   const risk=p==='risk',coda=p==='trade',gone=p==='eclipse';
   const taking=cap((u-.19)/1.19);
   const way=coda?smooth((u-.22)/3.42):0;
   const shift=p==='join'||p==='framed'?p==='framed'?1:smooth(u/1.33):0;
   const n=toward(niu,{x:stand.x+.86,z:stand.z+.36},shift);
   const need=gone?smooth((u-.84)/1.46):0;
   friend.at({x:n.x+way*.43,z:n.z-3.65*way},shift?turn(n,original):coda?Math.PI:turn(n,P),t,dt,{talk:gone?0:.53,speed:shift>0&&shift<1||coda?1.43:0,reach:shift*.59,look:.28*Math.sin(2.37*t)});
   if(need<1){
    const q={x:original.x+way*1.85,z:original.z-2.17*way,h:.028-2*need};
    man.at(q,coda?Math.PI+.5:turn(q,P),t,dt,{human:1,cover:gone?1:.35+.228*Math.cos(t*1.217),film:risk?taking:0,speed:coda?1.51:0,talk:!coda?.316:0})
   }
   paint(key,original,1.48,2.8,1.67,0xf4c498,5.96,7.6);
   paint(rim,niu,1.27,1.965,-.37,0xa1ccf7,2.374,5.8)
  }
 }
 function stagecraft(g,t){
  const p=g.phase,P=g.player,u=g.timer,n=g.stage;
  const shooting=n===5&&p!=='free'&&p!=='replacement'&&p!=='sunrise';
  const active=p!=='replacement'&&p!=='free'&&p!=='sunrise'&&p!=='trade';
  runway.route.visible=active&&n>0&&n<5;
  runway.route.scale.z=n===1?.49:n===2?.762:1;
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
    h.gang.rotation.y=h.s*f*.42;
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
  stagecraft(g,t);parade(g,t,dt)
 }
 function pass(g,film){
  filmGhost.root.visible=g.phase==='plates'&&film;
  // A ticket physically crosses the frame: visible in one world only.
  for(let i=0;i<3;i++){
   const cell=theatreSet.row[i];
   cell.stub.visible=g.stage===2&&(film!==Boolean(g.marks[i]));
   cell.stub.rotation.y=.086+.04*Math.cos(g.elapsed*1.9+i)
  }
 }
 return {root,update,pass}
}
