/** Pure simulation. Campus coordinates use metres, X east and Y north. */
export const LANES = 2.05;
export const TIME_LIMIT = 90;
export const MODES = {
  normal: {label:'普通', limit:TIME_LIMIT, penalty:0},
  rush: {label:'踩点挑战', limit:50, penalty:1.5},
};
export const ROUTE_NODES = [[-419,23],[-350,23],[-350,79],[-192,79],[-192,206],[-61.45,206],[-61.45,356],[0,356]];
export function buildRoute(nodes = ROUTE_NODES, radius = 7) {
  const points = [nodes[0]];
  for (let i=1;i<nodes.length-1;i++) {
    const a=nodes[i-1], b=nodes[i], c=nodes[i+1];
    const before=Math.hypot(b[0]-a[0],b[1]-a[1]), after=Math.hypot(c[0]-b[0],c[1]-b[1]);
    const r=Math.min(radius,before/3,after/3);
    const p=[b[0]+(a[0]-b[0])*r/before,b[1]+(a[1]-b[1])*r/before];
    const q=[b[0]+(c[0]-b[0])*r/after,b[1]+(c[1]-b[1])*r/after];
    points.push(p);
    for(let k=1;k<=12;k++){const t=k/12,u=1-t;points.push([u*u*p[0]+2*u*t*b[0]+t*t*q[0],u*u*p[1]+2*u*t*b[1]+t*t*q[1]]);}
  }
  points.push(nodes.at(-1));
  const lengths=[0];
  for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  return {points,lengths,length:lengths.at(-1)};
}
export const ROUTE = buildRoute();
export function sampleRoute(distance, route=ROUTE) {
  const d=Math.max(0,Math.min(route.length,distance));
  let lo=1,hi=route.lengths.length-1;
  while(lo<hi){const m=(lo+hi)>>1;if(route.lengths[m]<d)lo=m+1;else hi=m;}
  const i=lo,a=route.points[i-1],b=route.points[i],len=route.lengths[i]-route.lengths[i-1];
  const t=len?(d-route.lengths[i-1])/len:0;
  return {x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,dx:(b[0]-a[0])/len,dy:(b[1]-a[1])/len};
}
export function random(seed=83){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
// The gaps between groups cover the six blind bends. Every row is one beat;
// full rows are uniform, so a single well-timed action always clears them.
function rushCourse(seed){
  const items=[],rng=random(seed);
  const add=(type,d,lane,extra={})=>items.push({id:items.length,type,d,lane,...extra});
  const strip=(d,lane,count)=>{for(let i=0;i<count;i++)add('coin',d+i*2.4,lane,{height:1});};
  strip(14,0,5);
  const rows=[
    [35,'.H.'],[55,'C..'], [96,'.CB'],
    [149,'B.H'],[170,'.HC'],[192,'HHH'],[214,'CB.'],[235,'H.B'],[256,'BBB'],
    [307,'.CH'],[327,'BH.'],[347,'HHH'],[367,'C.B'],[387,'BBB'],
    [431,'HC.'],[450,'B.C'],[469,'BBB'],[488,'.BH'],[507,'HHH'],
    [558,'CB.'],[576,'H.C'],[594,'HHH'],[612,'.HB'],[630,'BC.'],[648,'BBB'],
    [705,'C.H'],[723,'HHH'],
  ];
  let guide=0;
  for(const [d,pattern] of rows){
    const full=!pattern.includes('.');
    if(!full){
      const gaps=[-1,0,1].filter(l=>pattern[l+1]==='.');
      guide=gaps[Math.floor(rng()*gaps.length)];
    }
    for(const lane of [-1,0,1]){
      const code=pattern[lane+1];
      if(code==='.')continue;
      const type=code==='C'?'crow':code==='B'?'bar':full||rng()>.4?'hurdle':'cone';
      add(type,d,lane,{full});
    }
    // A low trail through an opening, or an arc over a jump, signals the route.
    for(let k=-2;k<=2;k++)add('coin',d+k*2.4,guide,{height:full?(pattern==='HHH'?2.1-.26*k*k:.55):1});
  }
  for(const [d,type,lane] of [[79,'magnet',1],[130,'shield',0],[286,'coffee',-1],[409,'magnet',0],[539,'coffee',1],[685,'shield',-1]])add(type,d,lane);
  return items.sort((a,b)=>a.d-b.d);
}
export function makeCourse(seed=83,difficulty='normal'){
  if(difficulty==='rush')return rushCourse(seed);
  const rng=random(seed),items=[];let id=0;
  const add=(type,d,lane,extra={})=>items.push({id:id++,type,d,lane,...extra});
  for(let d=18;d<ROUTE.length-12;d+=19){
    const lane=Math.floor(rng()*3)-1;
    const type=['hurdle','bar','crow','cone'][Math.floor(rng()*4)];
    if(d>30)add(type,d+8,lane);
    const reward=lane===0?(rng()>.5?1:-1):0;
    for(let k=0;k<5;k++)add('coin',d+k*2.4,reward,{height:1});
    if(d>100&&Math.round(d)%4===0)add('coin',d+8,lane,{height:type==='hurdle'?1.8:1});
  }
  add('crow',76,0); add('hurdle',108,-1); add('bar',139,1);
  for(const [d,type,lane] of [[154,'magnet',0],[276,'shield',1],[407,'coffee',-1],[542,'magnet',1]])add(type,d,lane);
  return items.sort((a,b)=>a.d-b.d);
}
export function createState(difficulty='normal'){return {difficulty,phase:'ready',distance:0,elapsed:0,coins:0,lives:3,lane:0,offset:0,height:0,vy:0,sliding:0,invulnerable:0,slow:0,magnet:0,shield:0,boost:0,combo:0,bestCombo:0,speed:0,collected:new Set(),resolved:new Set(),cause:''};}
export function changeLane(s,delta){if(s.phase==='running')s.lane=Math.max(-1,Math.min(1,s.lane+delta));}
export function jump(s){if(s.phase==='running'&&s.height===0){s.vy=7.8;s.sliding=0;return true;}return false;}
export function slide(s){if(s.phase==='running'&&s.height===0){s.sliding=.85;return true;}return false;}
export function impact(s,cause){
  if(s.invulnerable>0)return false;
  if(s.shield){s.shield=0;s.invulnerable=1.1;return 'shield';}
  s.elapsed+=MODES[s.difficulty].penalty;
  s.lives--;s.slow=1.3;s.invulnerable=2;s.combo=0;s.cause=cause;
  if(s.lives<=0)s.phase='lost';
  return 'hit';
}
export function advance(s,dt,items){
  if(s.phase!=='running')return [];
  dt=Math.min(.05,Math.max(0,dt));
  const events=[],previous=s.distance;
  s.elapsed+=dt;
  for(const k of ['sliding','invulnerable','slow','magnet','boost'])s[k]=Math.max(0,s[k]-dt);
  const rush=s.difficulty==='rush';
  const pace=rush?13.2+6*s.distance/ROUTE.length:11.5+Math.min(4,s.distance/160);
  s.speed=pace*(s.slow>0?.48:1)*(s.boost>0?(rush?1.2:1.4):1);
  s.distance=Math.min(ROUTE.length,s.distance+s.speed*dt);
  s.offset+=(s.lane*LANES-s.offset)*(1-Math.exp(-16*dt));
  if(s.height>0||s.vy>0){s.vy-=22*dt;s.height=Math.max(0,s.height+s.vy*dt);if(s.height===0)s.vy=0;}
  for(const item of items){
    if(item.d<previous-2||item.d>s.distance+1.6||s.resolved.has(item.id))continue;
    const aligned=Math.abs(item.lane*LANES-s.offset)<.85;
    if(item.type==='coin'){
      if((aligned||s.magnet>0&&Math.abs(item.d-s.distance)<6)&&Math.abs(item.d-s.distance)<1.65&&(item.height<1.5||s.height>.25||s.magnet>0)){
        s.coins++;s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);s.collected.add(item.id);s.resolved.add(item.id);events.push({type:'coin',item});
      }else if(item.d<s.distance-1.6)s.resolved.add(item.id);
    }else if(['magnet','shield','coffee'].includes(item.type)){
      if(aligned&&Math.abs(item.d-s.distance)<1.6){s.resolved.add(item.id);s.collected.add(item.id);if(item.type==='shield')s.shield=1;else s[item.type==='coffee'?'boost':'magnet']=item.type==='coffee'?5:10;events.push({type:item.type==='shield'?'pickupShield':item.type,item});}
    }else if(item.d<=s.distance+.55&&item.d>=previous-.9){
      s.resolved.add(item.id);
      // Resolve the nearest lane, including the seam between two adjoining barriers.
      const inLane=item.lane===Math.round(s.offset/LANES);
      const safe=!inLane||(item.type==='bar'?s.sliding>0:s.height>(item.type==='crow'?.55:.72));
      if(!safe){const result=impact(s,item.type);if(result)events.push({type:result,item});}
      else if(inLane)events.push({type:'dodge',item});
    }
  }
  if(s.phase==='lost')events.push({type:'lost'});
  else if(s.elapsed>=MODES[s.difficulty].limit){s.phase='lost';s.cause='late';events.push({type:'lost'});}
  else if(s.distance>=ROUTE.length){s.phase='won';events.push({type:'won'});}
  return events;
}
export const PARK={x:-14.8,y:450,width:74,depth:52};
export const PARK_SPRINT=40;
export function parkingReward(elapsed,difficulty){
  return difficulty==='rush'&&elapsed<=PARK_SPRINT?50:25;
}
export function createCar(){return {x:PARK.x,y:PARK.y-17,yaw:0,speed:0,skid:0,bumps:0};}
export function stepCar(car,input,dt){
  dt=Math.min(.05,Math.max(0,dt));
  const throttle=(input.forward?1:0)-(input.reverse?1:0);
  const grip=input.brake?5:1.3;
  car.speed+=throttle*16*dt;
  car.speed*=Math.exp(-grip*dt);
  car.speed=Math.max(-10,Math.min(25,car.speed));
  const steer=(input.right?1:0)-(input.left?1:0);
  car.yaw+=steer*car.speed*dt*(input.brake?.21:.093);
  car.skid+=(Math.abs(steer*car.speed)*(input.brake?1:.1)-car.skid)*Math.min(1,dt*6);
  car.x+=Math.sin(car.yaw)*car.speed*dt;car.y+=Math.cos(car.yaw)*car.speed*dt;
  let hit=false;
  const x0=PARK.x-PARK.width/2+2,x1=PARK.x+PARK.width/2-2,y0=PARK.y-PARK.depth/2+2,y1=PARK.y+PARK.depth/2-2;
  if(car.x<x0||car.x>x1||car.y<y0||car.y>y1){car.x=Math.max(x0,Math.min(x1,car.x));car.y=Math.max(y0,Math.min(y1,car.y));car.speed*=-.32;car.bumps++;hit=true;}
  return hit;
}
export function formatClock(elapsed,limit=TIME_LIMIT){const total=8*3600-limit+Math.min(limit,Math.floor(elapsed));return [Math.floor(total/3600),Math.floor(total/60)%60,total%60].map(x=>String(x).padStart(2,'0')).join(':');}
