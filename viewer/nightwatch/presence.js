// Unscored encounters on night one. Read motion only, never the answer deck.
import {angle,clamp,distance} from './engine.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const span={hush:3.18,steps:3.8,tree:4.4,hand:3.56,screen:3.8,dash:2.7,mimic:3.55};
const timings={
 hush:[0,1.56],steps:[0,.43,1.21,1.72],tree:[0,.84,2.85],
 hand:[0,1.16,2.58],screen:[0,.34,1.64,2.26],dash:[0,.41,.76,1.11,1.43,1.79],
 mimic:[0,.53,1.24,2.34]
};
const sideFor=(p,a,d,w)=>({x:p.x-d*Math.sin(a)+w*Math.cos(a),z:p.z-d*Math.cos(a)-w*Math.sin(a)});
function clear(g,to){
 return to.x>=-52&&to.x<=52&&to.z>=-85&&to.z<=35&&g.nav.legal(to.x,to.z)&&g.nav.clear(g.player,to)
}
function witness(g,trunks,fov,sign){
 let best=null,value=-100;
 for(const [x,z] of trunks){
  const trunk={x,z},d=distance(g.player,trunk);
  if(d<3.55||d>18.8)continue;
  const a=angle(g.player,trunk),off=wrap(g.yaw-a);
  if(Math.abs(off)>fov+.12)continue;
  for(const side of [sign,-sign]){
   const to=sideFor(trunk,a,.29,.87*side);
   if(!clear(g,to))continue;
   const score=.23*(sign===side)-Math.abs(off/fov-.42*side)-d*.021;
   if(score>value){value=score;best={...to,a,side,trunk}}
  }
 }
 return best
}
function place(g,kind,side,fov){
 const s=g.player,a=g.yaw;
 const width=Math.min(1.33,Math.tan(fov));
 if(kind==='dash'){
  // The plaza has planted islands. Narrow the crossing to the visible part
  // of the walkway before falling back to offscreen footsteps.
  for(const d of [9.25,7.15,11.5,5.95])for(const cover of [1.2,.86,.63,.46])for(const sign of [side,-side]){
   const w=sign*Math.min(7,d*width*cover);
   const at=sideFor(s,a,d,-w),end=sideFor(s,a,d+1.34,w);
   if(clear(g,at)&&clear(g,end)&&g.nav.clear(at,end))return {...at,a,side:sign,end}
  }
  return null
 }
 for(let k=0;k<6;k++){
  const sign=k%2?-side:side;
  const d=(kind==='screen'?5.3:7.2)+Math.floor(k/2)*2;
  const w=d*width*.45*sign;
  const at=sideFor(s,a,d,w);
  if(!clear(g,at))continue;
  return {...at,a,side:sign}
 }
 return null
}
// The Director has its own sequence. Creating or suppressing a scene never
// rerolls the eight cases or their order, including on very slow devices.
export class Presence{
 constructor(trunks=[],seed=Date.now()){
  this.trunks=trunks;this.seq=seed>>>0||412;this.restart()
 }
 random(){
  let a=this.seq;
  a^=a<<13;a^=a>>>17;a^=a<<5;
  this.seq=a>>>0;return this.seq/4294967296
 }
 restart(){
  this.history=[];this.rest=0;this.current=null;
  this.readings=[];this.sprinting=0;this.crossings=0
 }
 begin(g){
  this.current=null;
  this.time=0;this.sight=0;this.still=0;this.walk=0;this.reading=0;this.afterPhone=0;
  this.yaw=g.yaw;this.left=0;this.right=0;this.turns=0;this.count=0;
  this.straight=0;this.lit=0;this.recentStep=0;this.silentFor=0;
  this.rest=Math.min(this.rest,4.3);
  this.extra=this.random()*1.48;
  this.q=this.random();
  this.buffer=[];this.sample=0
 }
 trigger(g,kind,pin,calm){
  const e={kind,...pin,t:0,life:span[kind],beat:0,lookedAt:0,soft:calm,alpha:0,
   side:pin?.side||1,yaw:g.yaw,from:{...g.player}};
  this.current=e;this.count++;this.history.push(kind);
  this.history=this.history.slice(-4);
  if(kind==='dash')this.sprinting=0;
  if(kind==='tree')this.crossings=0;
  this.rest=e.life+(kind==='hush'?5.1:9.7)+this.random()*4.5;
  this.readings.push({kind,round:g.round,at:g.elapsed});
  return e
 }
 tick(g,rawDt,{phone=false,busy=false,calm=false,fov=.72}={},pulse=()=>{}){
  if(g.training||!['look','decide'].includes(g.phase)){this.current=null;return null}
  const dt=clamp(rawDt,0,.12);
  this.time+=dt;this.rest=Math.max(this.rest-dt,0);
  const delta=wrap(g.yaw-this.yaw),yaw=Math.abs(delta);
  this.yaw=g.yaw;
  if(this.time>=this.sample){
   this.sample=this.time+.055;this.buffer.push({t:this.time,y:g.yaw,p:g.pitch,lamp:g.lamp});
   while(this.buffer.length>2&&this.buffer[1].t<=this.time-.78)this.buffer.shift()
  }
  // Hysteresis keeps small head jitters and ±π crossings out of the count.
  // Track the farthest turn, not the first frame past 120 degrees.
  this.left=Math.max(0,this.left+delta);this.right=Math.max(0,this.right-delta);
  if(Math.max(this.left,this.right)>2.09){
   this.left=this.right=0;
   this.turns++;this.crossings++;this.straight=0
  }
  this.lit=g.lamp&&!phone?this.lit+dt:0;
  this.sight=yaw<dt*.29&&!phone?this.sight+dt:0;
  this.afterPhone=Math.max(0,this.afterPhone-dt);
  if(phone)this.reading+=dt;
  else{
   if(this.reading>.96)this.afterPhone=3.8;
   this.reading=0
  }
  if(g.moved>.001){
   this.still=0;this.walk+=g.moved;this.straight+=g.moved;
   this.recentStep=1.17;
   if(g.running)this.sprinting+=g.moved
  }else{this.still+=dt;this.recentStep=Math.max(0,this.recentStep-dt)}
  const danger=g.haunted&&g.distance<10.5;
  if(busy||phone||danger){
   if(this.current){this.current=null;this.rest=Math.max(2,this.rest)}
   if(busy||danger)this.silentFor=.78;
   return null
  }
  this.silentFor=Math.max(0,this.silentFor-dt);
  if(!this.current){
   if(this.time<3.3+this.extra*.33||this.rest>0||this.silentFor>0||this.count>=2)return null;
   const limit=clamp(fov,.18,1.23),side=this.q>.52?1:-1;
   const recent=k=>this.history.slice(-2).includes(k);
   const possible=[];
   if(this.afterPhone>0)possible.push('screen');
   if(this.turns>=2||this.turns>0&&this.crossings>=3)possible.push('tree');
   if(!calm&&g.streak>=1&&this.sprinting>14&&g.running)possible.push('dash');
   if(g.streak>=2&&this.time>3.8&&this.walk>2.2)possible.push('mimic');
   if((this.walk>=4&&this.still>.43&&this.recentStep>.07)||this.straight>15)possible.push('steps');
   if(!calm&&this.lit>6.15+this.extra&&this.sight>1.27&&Math.abs(g.pitch)<.75)possible.push('hand');
   if(this.time>8.75+this.extra)possible.push(...(this.q<.48?['hush','steps']:['steps','hush']));
   if(!possible.length)return null;
   for(const k of possible){
    if(this.history.at(-1)===k||(recent(k)&&this.time<15))continue;
    let pin={side};
    if(k==='tree')pin=witness(g,this.trunks,limit,side);
    if(k==='screen'||k==='dash'||k==='mimic')pin=place(g,k,side,limit);
    if(k==='steps')pin={side,...sideFor(g.player,g.yaw,-1.06,side*.6)};
    if(!pin)continue;
    this.trigger(g,k,pin,calm);break
   }
   if(!this.current)return null
  }
  const e=this.current;
  e.t+=dt;
  if((e.kind==='hand'&&(!g.lamp||calm))||(calm&&e.kind==='dash')){
   if(!e.retire)e.retire=e.t+.32
  }
  if(['tree','screen','mimic'].includes(e.kind)){
   const d=distance(g.player,e),a=wrap(g.yaw-angle(g.player,e));
   e.lookedAt=clamp(e.lookedAt+dt*(Math.abs(a)<.188&&Math.abs(g.pitch)<.57?1:-.55),0,1);
   const near=d<2.85;
   if(!e.retire&&(near||e.lookedAt>.55&&e.t>(e.kind==='mimic'?2.24:1.52)))e.retire=e.t+(near?.21:.82);
   if(e.kind==='mimic'){
    const then=this.buffer[0];e.copyYaw=wrap(then.y-e.yaw);e.copyPitch=then.p;e.copyLamp=then.lamp
   }
  }
  const end=e.retire||e.life;
  if(e.t>=end){this.current=null;return null}
  const s=clamp(Math.min(e.t/.68,(end-e.t)/(e.retire?.42:.84)),0,1);
  e.alpha=s*s*(3-2*s);
  while(!e.retire&&e.beat<timings[e.kind].length&&e.t>=timings[e.kind][e.beat]){
   pulse(e,e.beat++)
  }
  return e
 }
}

export function soundLabel(e){
 if(!e||e.t>2.9)return '';
 const dir=e.side===1?'右':'左';
 return ({hand:'左边有布料摩擦声',tree:dir+'边树叶在响',screen:dir+'边，手机振动',steps:'身后多了一串脚步声',
  dash:e.side>0?'脚步声从左往右':'脚步声从右往左',mimic:dir+'边，手电开关响了',hush:dir+'边有呼吸声'})[e.kind]
}
