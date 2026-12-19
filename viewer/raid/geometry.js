import map from '../../unity/Assets/Resources/map.json' with {type:'json'};

export const {bounds,exits,spawn}=map;
export const cover=[
  ...map.cover,
  ...map.caches.map(({id,position:{x,z}})=>({id,type:'cache',x,z,...map.cacheSize}))
];
const boxes=cover.map(({x,z,w,d,h})=>({
  min:{x:x-w/2,y:0,z:z-d/2}, max:{x:x+w/2,y:h,z:z+d/2}
}));

export const clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const length=v=>Math.hypot(v.x,v.y,v.z);
export const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
export const subtract=(a,b)=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z});
export const unit=(v,n=length(v))=>({x:v.x/n,y:v.y/n,z:v.z/n});
export function advance(p,dir,step) {
  p.x+=dir.x*step;
  p.y+=dir.y*step;
  p.z+=dir.z*step;
  return p;
}

// Intersect the ray with the intervals along X, Y and Z. Direction is unit length.
export function wallDistance(origin,direction,limit) {
  for (const {min,max} of boxes) {
    let enter=0,leave=limit;
    for (const axis of ['x','z','y']) {
      const d=direction[axis], o=origin[axis];
      if (d===0) {
        if (o<min[axis] || o>max[axis]) {leave=-1;break;}
      } else {
        const a=(min[axis]-o)/d,b=(max[axis]-o)/d;
        enter=Math.max(enter,Math.min(a,b));
        leave=Math.min(leave,Math.max(a,b));
        if (enter>leave) break;
      }
    }
    if (enter<=leave) limit=enter;
  }
  return limit;
}

export function move(p,dx,dz) {
  // Resolve each component separately so a diagonal walk slides along a wall.
  for (const axis of ['x','z']) {
    const before=p[axis];
    p[axis]+=axis==='x'?dx:dz;
    if (boxes.some(({min,max})=>p.x>min.x-.37 && p.x<max.x+.37 &&
        p.z>min.z-.37 && p.z<max.z+.37)) p[axis]=before;
  }
  p.x=clamp(p.x,bounds.left,bounds.right);
  p.z=clamp(p.z,bounds.top,bounds.bottom);
}
