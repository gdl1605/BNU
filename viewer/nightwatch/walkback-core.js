// A take contains game-space samples, never mouse events or device/location data.
// Fixed-rate samples + explicit edges preserve rapid taps even at low framerates.
import {clamp,angle,distance} from './engine.js';
const step=80,maxStamp=120000,limit=2100;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const ms=g=>Math.round(g.elapsed*1000);
const frame=(g,phone)=>[clamp(ms(g),0,maxStamp),Math.round(g.player.x*100),Math.round(g.player.z*100),
 Math.round(1000*wrap(g.yaw)),Math.round(1000*g.pitch),(g.lamp?1:0)|(phone?2:0)|(g.running?4:0)];
const arc=(a,b,t)=>a+wrap(b-a)*t;
export function inspectTake(tape){
 if(!tape||tape.v!==1||!Array.isArray(tape.rows)||tape.rows.length>limit||tape.rows.length<2)return null;
 const a=tape.rows;
 if(a[0]?.[0]!==0)return null;
 let length=0,flips=0,phones=0,stops=0,slow=0,prev=null;
 for(const row of a){
  if(!Array.isArray(row)||row.length!==6||!row.every(Number.isSafeInteger))return null;
  const [t,x,z,y,p,bits]=row;
  if(t<0||t>maxStamp||x< -5221||x>5221||z< -8601||z>3601||Math.abs(y)>3142||Math.abs(p)>1481||bits<0||bits>7)return null;
  if(prev){
   const dt=t-prev[0],dist=Math.hypot(x-prev[1],z-prev[2])/100;
   if(dt<0||dist>.008*dt+.05)return null;
   length+=dist;
   if((bits^prev[5])&1)flips++;
   if((bits&2)&&!(prev[5]&2))phones++;
   if(dist<.012)slow+=dt;
   else{stops=Math.max(stops,slow);slow=0}
  }
  prev=row
 }
 const duration=a.at(-1)[0];
 if(duration<900||length<1.8&&flips<2)return null;
 return {v:1,rows:a,duration,length,flips,phones,stops:Math.max(stops,slow)}
}
export class Take{
 constructor(g,phone=false){
  this.rows=[frame(g,phone)];this.rows[0][0]=0
 }
 add(g,phone,edge=false){
  const prev=this.rows.at(-1);
  if(prev[0]===maxStamp||this.rows.length>=limit)return;
  const b=frame(g,phone);
  if(b[0]<prev[0]||!edge&&b[0]-prev[0]<step&&prev[5]===b[5])return;
  if(b[0]===prev[0]&&b[5]===prev[5])return;
  this.rows.push(b)
 }
 finish(g,phone){
  this.add(g,phone,true);return inspectTake({v:1,rows:this.rows})
 }
}
export function sampleAt(tape,at){
 const a=tape.rows,t=clamp(at,0,tape.duration);
 let lo=0,hi=a.length;
 while(lo+1<hi){const mid=(hi+lo)>>1;if(a[mid][0]<=t)lo=mid;else hi=mid}
 const p=a[lo],q=a[hi]||p,k=q===p?0:(t-p[0])/(q[0]-p[0]);
 const x=(p[1]+(q[1]-p[1])*k)/100,z=(p[2]+(q[2]-p[2])*k)/100;
 const yaw=arc(p[3]/1000,q[3]/1000,k),pitch=(p[4]+(q[4]-p[4])*k)/1000;
 const dt=q[0]-p[0],dx=q[1]-p[1],dz=q[2]-p[2];
 const speed=dt?Math.hypot(dx,dz)*10/dt:0;
 const facing=speed>1?Math.atan2(dx,dz):yaw+Math.PI;
 const turn=wrap(yaw+Math.PI-facing);
 return {x,z,yaw,pitch,heading:Math.abs(turn)>.98?yaw+Math.PI:facing,
  speed:Math.min(7.4,speed),lamp:!!(p[5]&1)&&!(p[5]&2),phone:!!(p[5]&2),running:!!(p[5]&4),
  cursor:lo,time:t,progress:t/tape.duration}
}
export function echoLine(tape){
 if(tape.flips>=2)return '上趟你按了'+tape.flips+'次手电。前面那人一次没差。';
 if(tape.stops>=1900)return '你上趟站了'+Math.round(tape.stops/1000)+'秒才走。那个人也在等。';
 if(tape.phones)return '你低头看手机的时候，他也正好低头。';
 return '前面那个人走的是你上一趟的路。你看他的手。'
}
export const traceKey='walkback1';
export class Walkback{
 constructor(read,save){
  this.save=save;this.last=inspectTake(read(traceKey,null));this.start()
 }
 start(){
  this.clip=null;this.record=null;this.shown=false;this.collected=false;
  this.held=0;this.lastCursor=-1;this.message=null
 }
 begin(g){
  this.clip=null;this.record=null;this.held=0;this.lastCursor=-1;
  if(g.phase!=='look')return;
  this.record=new Take(g);this.record.exercise=g.training;
  if(!this.last||g.training)return;
  const old=this.clip=this.last;
  // Give the previous take a small head start in the live world. Only the
  // archive starts on frame zero. The actor never points to the correct gate.
  const first=old.rows.find(row=>Math.hypot(row[1]-old.rows[0][1],row[2]-old.rows[0][2])>320);
  this.lead=Math.min(2700,Math.max(600,old.duration*.35),first?.[0]??1200)
 }
 edge(g,phone){this.record?.add(g,phone,true)}
 finish(g,phone=false){
  if(!this.record)return;
  const exercise=this.record.exercise,next=this.record.finish(g,phone);this.record=null;
  if(!next||exercise&&this.last)return;
  this.last=next;
  this.save(traceKey,{v:1,rows:next.rows})
 }
 forget(){this.start();this.last=null;this.save(traceKey,null)}
 tick(g,dt,phone,signal){
  this.record?.add(g,phone);
  const old=this.clip;if(!old)return null;
  const cursor=ms(g)+this.lead;
  if(cursor>old.duration+1750)return null;
  const s=sampleAt(old,cursor);
  const dist=distance(g.player,s);
  const front=Math.cos(angle(g.player,s)-g.yaw)*Math.cos(g.pitch);
  const vis=dist>1.85&&dist<45&&g.nav.clear(g.player,s);
  // A cyan afterimage has no collision, no threat volume and cannot alter SAN.
  const fall=clamp((old.duration+1750-cursor)/1250,0,1);
  s.opacity=vis?clamp((dist-1.85)/1.35,0,1)*fall*clamp(g.elapsed*2.2,0,1):0;
  if(this.lastCursor>=0){
   for(let i=this.lastCursor+1;i<=s.cursor;i++){
    if(s.opacity>.25&&((old.rows[i][5]^old.rows[i-1][5])&1))signal('switch',s)
   }
  }
  this.lastCursor=s.cursor;
  if(!this.shown&&s.opacity>.32&&front>.8&&!phone){
   this.shown=true;signal('notice',s)
  }
  const aligned=!phone&&g.lamp&&front>.92&&s.opacity>.43&&dist<25;
  this.held=clamp(this.held+dt*(aligned?1:-1.6),0,.72);
  if(!this.collected&&this.held>=.72){
   this.collected=true;
   this.message=echoLine(old);signal('recognised',s)
  }
  return s
 }
}
