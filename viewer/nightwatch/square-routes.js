// Day-only staging. The two loops follow the east-west paved lanes in the
// exported campus, clear of the flowerbeds, bike lane and the two leads.
export const walkers=[
 {pair:1.72,radius:1.28,z:-43.95,start:35.38,travel:1.31,across:20.57,scale:.947,coat:0x913e37},
 {pair:1.72,radius:2.16,z:-43.95,start:35.82,travel:1.31,across:20.57,scale:1.045,coat:0x36576e},
 {radius:1.98,z:-88,start:61.13,travel:1.61,across:20.7,scale:1.01,coat:0x9f8561},
 {radius:1.13,z:-88,start:13.25,travel:1.2,across:20.7,scale:.93,coat:0x515547}
];

// Parameterise both lanes by the middle line. Near a bend one student takes
// shorter steps, the other longer ones. The integral below eases the speed
// over a metre while keeping the exact path length over every half lap.
const ramp=x=>x<-.5?0:x>.5?x:.5*(x+.5)**2;
const slope=x=>Math.max(0,Math.min(1,x+.5));
export function course(r,t){
 const {radius,start,travel,across:a}=r,L=a*2;
 const middle=r.pair||radius,H=L+Math.PI*middle,clock=start+travel*t;
 const count=Math.floor(clock/H),q=clock-H*count;
 const portion=ramp(q-L)-ramp(q-H)-ramp(q)+q;
 const d0=radius/middle-1;
 const physical=count*(L+Math.PI*radius)+q+portion*d0;
 const speed=travel*(1+(slope(q-L)-slope(q-H)-slope(q)+1)*d0);
 return along(r,physical-start,speed)
}
export function along(r,stride,speed=r.travel){
 const {radius,z,across:a}=r,L=a*2,physical=r.start+stride;
 const half=L+Math.PI*radius;
 const lap=Math.floor(physical/half),d=physical-lap*half,dir=lap%2?-1:1;
 if(d<L)return {x:(a-d)*dir,z:z+dir*radius,heading:-dir*Math.PI/2,speed,stride};
 const u=(d-L)/radius;
 return {x:dir*(-a-radius*Math.sin(u)),z:z+dir*radius*Math.cos(u),
  heading:-dir*Math.PI/2-u,speed,stride}
}

// Hold the ankle in world space until toe-off, including on a turn. During
// stance, distance along the path and the local step cancel exactly.
export function placeFoot(lane,at,goal){
 const h=at.heading,scale=lane.scale,next=along(lane,at.stride+goal.z*scale);
 const x=(next.x-at.x)/scale+goal.x*Math.cos(next.heading);
 const z=(next.z-at.z)/scale-goal.x*Math.sin(next.heading);
 goal.x=x*Math.cos(h)-z*Math.sin(h);
 goal.z=x*Math.sin(h)+z*Math.cos(h);
 return Math.atan2(Math.sin(next.heading-h),Math.cos(next.heading-h))
}
