/** Pure simulation. Campus coordinates use metres, X east and Y north. */
export const LANES = 2.05;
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
export function rushCourse(seed=83){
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
  for(const [d,type,lane] of [[79,'magnet',1],[286,'coffee',-1],[409,'magnet',0],[539,'coffee',1]])add(type,d,lane);
  return items.sort((a,b)=>a.d-b.d);
}

export function runnerState(){
  return {phase:'running',distance:0,elapsed:0,coins:0,lane:0,offset:0,height:0,vy:0,sliding:0,
    magnet:0,boost:0,speed:13.2,collected:new Set(),resolved:new Set(),cause:''};
}

export function changeLane(s,delta){if(s.phase==='running')s.lane=Math.max(-1,Math.min(1,s.lane+delta));}
export function jump(s){if(s.phase==='running'&&s.height===0){s.vy=7.8;s.sliding=0;return true;}return false;}
export function slide(s){if(s.phase==='running'&&s.height===0){s.sliding=.85;return true;}return false;}

export const paceAt = seconds => 13.2 * 2 ** (seconds / 30);

export function advance(s,dt,items,multiplier=1){
  if(s.phase!=='running')return;
  const previous=s.distance;
  s.elapsed+=dt;
  for(const k of ['sliding','magnet','boost'])s[k]=Math.max(0,s[k]-dt);
  s.speed=paceAt(s.elapsed/multiplier)*(s.boost>0?1.2:1);
  s.distance=Math.min(ROUTE.length,s.distance+s.speed*dt);
  s.offset+=(s.lane*LANES-s.offset)*(1-Math.exp(-16*dt));
  if(s.height>0||s.vy>0){s.vy-=22*dt;s.height=Math.max(0,s.height+s.vy*dt);if(s.height===0)s.vy=0;}
  for(const item of items){
    if(item.d<previous-2||item.d>s.distance+1.6||s.resolved.has(item.id))continue;
    const aligned=Math.abs(item.lane*LANES-s.offset)<.85;
    if(item.type==='coin'){
      if((aligned||s.magnet>0&&Math.abs(item.d-s.distance)<6)&&Math.abs(item.d-s.distance)<1.65&&(item.height<1.5||s.height>.25||s.magnet>0)){
        s.coins++;s.collected.add(item.id);s.resolved.add(item.id);
      }else if(item.d<s.distance-1.6)s.resolved.add(item.id);
    }else if(['magnet','coffee'].includes(item.type)){
      if(aligned&&Math.abs(item.d-s.distance)<1.6){s.resolved.add(item.id);s.collected.add(item.id);s[item.type==='coffee'?'boost':'magnet']=item.type==='coffee'?5:10;}
    }else if(item.d<=s.distance+.55&&item.d>=previous-.9){
      s.resolved.add(item.id);
      // Resolve the nearest lane, including the seam between two adjoining barriers.
      const inLane=item.lane===Math.round(s.offset/LANES);
      const safe=!inLane||(item.type==='bar'?s.sliding>0:s.height>(item.type==='crow'?.55:.72));

      if(!safe){
        s.cause=item.type;
        s.phase='lost';
        return;
      }
    }
  }
  if(s.distance>=ROUTE.length)s.phase='won';
}
