// Coordinates match world.mjs. Only solids at pedestrian height block a walk.
// Keep the carriageways around the perimeter open, but stop before the city.
const radius=.55,west=-192,east=193,north=-156,south=186
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const cells=new Map()
const tile=(x,z)=>Math.floor(x/16)+64*Math.floor(z/16)
function add(x,z,w,d,r,tall){
 const b={x,z,w,d,r,tall}
 const u=w+r+radius+.5,v=d+r+radius+.5
 for(let a=Math.floor((x-u)/16);a<=Math.floor((x+u)/16);a++)
   for(let c=Math.floor((z-v)/16);c<=Math.floor((z+v)/16);c++){
     const k=a+64*c
     if(!cells.has(k))cells.set(k,[])
     cells.get(k).push(b)
   }
}
const block=(x,z,w,d,tall=true)=>add(x,z,w/2,d/2,0,tall)
const post=(x,z,r,tall=true)=>add(x,z,0,0,r,tall)
function house(x,z,w,d){
 block(x,z,w+.52,d+.5)
 for(const s of [-1,1])post(x+s*3.53,z+d/2+2.4,.31)
}

// Match the open approaches to the perimeter in world.mjs. The walker
// already stops at the outside kerb; these solids constrain the camera arm.
function fence(side,vertical,limits,gaps){
 let a=limits[0]
 for(const t of [...gaps,null]){
   const b=t===null?limits[1]:t-(t===0?12:8.2)
   if(vertical)block(side,(a+b)/2,1.2,b-a)
   else block((a+b)/2,side,b-a,1.2)
   if(t!==null)a=2*t-b
 }
}
for(const x of [-193,194])fence(x,true,[-139,170],[-54,38,110])
fence(-157,false,[-176,177],[-48,48])
fence(187,false,[-176,177],[-48,0,48])
for(const x of [-9.4,9.4])block(x,187,2.35,2.35)

// Footprints of the imported models, sampled at ground storey height. Keep
// the steps accessible and the western courtyard of the science block open.
block(0,-6.5,63,39.2)
for(const s of [-1,1]){
 block(s*27,11.4,9.2,4.8)
 block(s*23,26,18,4.8,false)
 for(const z of [54,74,94])block(s*30.03,z,2.4,15,false)
 for(const z of [51,89,100])block(s*13,z,3.5,1.45,false)
}
for(let i=-3;i<=3;i++)block(i*6.4,15.32,1.33,1.36)
block(0,28,5.72,4.52,false)
post(0,28,.16)
post(0,70,9)
block(-82,-79,53,22.8)
block(-107,-79,7.4,13.6)
block(-57,-78,7,18)
block(-68,-91,16,8)
for(const s of [-1,1]){
 block(-2,-105+s*13,42.5,9)
 block(16,-105+s*20,12,5.5)
 block(17.5,-105+s*24,5,4.3)
 block(32,-105+s*11,13.5,6)
}
block(20,-105,28.5,23.4)
block(84,-52,36.5,29.6)
house(84,-27,46,23)
block(84,-14.7,14,2.5)
for(const x of [66,103])block(x,12,7,26,false)
for(const x of [69,75,81])block(x,-4,3.6,4.1,false)
for(const args of [
 [-154,-107,42,18],[-78,-128,46,16],[103,-121,68,18],[150,-80,43,18],
 [147,-33,48,13],[144,-2,48,17],[144,5,14,19],[-76,-33,31,15],
 [-76,7,31,15],[-112,64,76,13],[-112,91,76,13],[-53,140,53,27],
 [127,129,75,16],[127,158,75,16]
])house(...args)
for(let i=0;i<3;i++){
 house(-143,124+i*19,52,11)
 house(147,50+i*21,47,11)
 block(0,130+i*18,3,12,false)
 for(const s of [-1,1])post(70+9.7*s,121+i*20,.16)
}
block(-174,-8,7.4,51)
for(const z of [-28,-14,0,16])post(-179,z,.33)
for(const x of [-145,-137])for(const z of [-36,18])post(x,z,.15)
// Peony garden: a dry north-south path leads right through the pavilion.
for(const s of [-1,1]){
 for(const z of [70,78])post(82+s*4,z,.47)
 for(let i=0;i<13;i++){
   const edge=12.7*Math.sqrt(1-(Math.max(0,i-.5)/12.7)**2)
   if(edge<=2.1)continue
   for(const v of i?[-1,1]:[1])block(82+s*(2.1+edge)/2,74+v*i,edge-2.1,1,false)
 }
}
for(let i=0;i<34;i++){
 const dx=Math.cos(i*.185)*17
 if(Math.abs(dx)>=3)post(82+dx,74+Math.sin(i*.185)*16.6,2.12,false)
}

// One pass over the actual seeded tree and street furniture instances, without
// retaining a reference to Three.js or rebuilding any geometry during motion.
let bound=false
export function bindPaths(world){
 const scene=world?.userData?.scenery
 if(bound||!scene?.stem||!scene.box)return
 bound=true
 for(const mesh of [scene.stem,scene.box]){
   const m=mesh.instanceMatrix.array
   for(let i=0;i<mesh.count*16;i+=16){
     const x=m[i+12],z=m[i+14]
     if(x<west-5||x>east+5||z<north-5||z>south+5)continue
     if(mesh===scene.stem)post(x,z,.48*Math.abs(m[i]))
     else if(Math.abs(m[i+5]-4.3)<.001&&Math.abs(m[i+13]-2.15)<.001)post(x,z,.17)
     else if(Math.abs(m[i+5]-1.03)<.001&&Math.abs(m[i+13]-.88)<.001){
       const w=Math.abs(m[i])+Math.abs(m[i+8]),d=Math.abs(m[i+2])+Math.abs(m[i+10])
       block(x,z,w,d,Math.max(w,d)>6)
     }
   }
 }
}

// Project the pedestrian's circular footprint out along each contact normal.
// Substeps smaller than the radius prevent tunnelling, even on long frames.
export function step(pos,dx,dz){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.36))
 for(let i=0;i<n;i++){
   let x=pos.x+dx/n,z=pos.z+dz/n
   for(let pass=0;pass<4;pass++){
     x=clamp(x,west+radius,east-radius);z=clamp(z,north+radius,south-radius)
     const list=cells.get(tile(x,z))
     if(!list)break
     let pushed=false
     for(const b of list){
       const px=x-b.x,pz=z-b.z,r=b.r+radius
       if(Math.abs(px)>=b.w+r||Math.abs(pz)>=b.d+r)continue
       const a=px-clamp(px,-b.w,b.w),c=pz-clamp(pz,-b.d,b.d)
       const d2=a*a+c*c
       if(d2>=r*r-1e-8)continue
       if(d2>1e-12){
         const k=r/Math.sqrt(d2)-1
         x+=a*k;z+=c*k
       }else if(b.w-Math.abs(px)<b.d-Math.abs(pz))x=b.x+(px<0?-1:1)*(b.w+r)
       else z=b.z+(pz<0?-1:1)*(b.d+r)
       pushed=true
     }
     if(!pushed)break
   }
   pos.x=clamp(x,west+radius,east-radius);pos.z=clamp(z,north+radius,south-radius)
 }
}

// The camera arm and lines of sight span only a few 16-unit cells. Use
// the existing spatial index instead of scanning the entire campus each frame.
export function boom(x,z,dx,dz){return trace(x,z,dx,dz,.28)}
export function inSight(x,z,x2,z2){return trace(x,z,x2-x,z2-z,0)===1}
function trace(x,z,dx,dz,margin){
 const len2=dx*dx+dz*dz
 if(len2<1e-10)return 1
 const ax=Math.floor(Math.min(x,x+dx)/16),bx=Math.floor(Math.max(x,x+dx)/16)
 const az=Math.floor(Math.min(z,z+dz)/16),bz=Math.floor(Math.max(z,z+dz)/16)
 let max=1
 for(let a=ax;a<=bx;a++)for(let c=az;c<=bz;c++){
  const list=cells.get(a+64*c)
  if(!list)continue
  for(const b of list){
   if(!b.tall)continue
   const u=b.x-x,v=b.z-z
   if(Math.abs(u)>b.w+b.r+margin+Math.abs(dx)*max||Math.abs(v)>b.d+b.r+margin+Math.abs(dz)*max)continue
   if(b.r){
     const dot=dx*u+dz*v
     if(dot<=0)continue
     const disc=dot*dot-len2*(u*u+v*v-(b.r+margin)**2)
     if(disc>=0)max=Math.min(max,(dot-Math.sqrt(disc))/len2)
   }else{
     const w=b.w+margin,d=b.d+margin
     const loX=dx?(u-Math.sign(dx)*w)/dx:-Infinity,hiX=dx?(u+Math.sign(dx)*w)/dx:Infinity
     const loZ=dz?(v-Math.sign(dz)*d)/dz:-Infinity,hiZ=dz?(v+Math.sign(dz)*d)/dz:Infinity
     const lo=Math.max(loX,loZ),hi=Math.min(hiX,hiZ,max)
     if(hi>=0&&lo<=hi)max=Math.min(max,lo)
   }
  }
 }
 return clamp(max,0,1)
}

// The small rises are important at eye height. The front stairs use a ramp
// for a smooth camera while climbing; the grass pitch sits above the track.
export function ground(x,z){
 const ax=Math.abs(x),bell=Math.hypot(x,z-70)
 if(ax<=12.5&&z>=14.4&&z<22.7)return clamp(.18+(22.7-z)*.51,.18,2.08)
 if(bell<16)return .34+clamp((16-bell)*.02,0,.1)
 const pitch=Math.hypot(x+141,Math.max(0,Math.abs(z+9)-15.5))
 if(pitch<=31)return pitch<6.4?.51:pitch<=24?.425:.18+(31-pitch)*.025
 if(Math.abs(x-82)<2.1&&Math.abs(z-73)<28.5)return Math.hypot(x-82,z-74)<6?1.15:.64
 if(Math.hypot(x-82,z-74)<23)return .26
 if(Math.abs(x-70)<11.5&&z>112.5&&z<169.5)return .26
 if(ax<18.5&&z>=40&&z<=108)return .17
 return .12
}
