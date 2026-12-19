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
