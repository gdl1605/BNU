// 京师异闻录 · metric character construction. Rest points are in metres, +Y up, +Z forward.
import * as T from 'three';

export const v=(...xyz)=>new T.Vector3(...xyz), pi=Math.PI;
export const {sin,cos,sqrt,abs,max,min,pow,exp}=Math;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const sat=t=>Math.min(1,Math.max(0,t));
export const smooth=(a,b,t)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u)};
export const sq=x=>x*x;
export const gauss=x=>exp(-x*x);
export const sides=[-1,1];
export const MAT={fabric:0,skin:1,hair:2,alloy:3,light:4,glass:5,enamel:6,clay:7,cornea:8,lens:9,lcd:10,lock:11,brow:12,iris:13,tear:14,lip:15,chin:16,pad:17,guard:18,cuff:19};
export const css=c=>typeof c==='number'?new T.Color(c):c;
export const shade=(color,n)=>css(color).clone().multiplyScalar(n);
export function random(seed){
 return ()=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
}
export function frame(axis,front){
 const y=axis.clone().normalize(),x=v().crossVectors(y,front).normalize(),z=v().crossVectors(x,y);
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
export function curve(rows,x,dim=1){
 let i=0;
 while(i<rows.length-2&&x>rows[i+1][0])i++;
 const p=rows[i],q=rows[i+1],a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+2)];
 const dt=q[0]-p[0],t=sat((x-p[0])/dt);
 return lerp(p[dim],q[dim],t*t*(3-2*t))+dt*t*(1-t)*(
  (1-t)*(q[dim]-a[dim])/(q[0]-a[0])-t*(b[dim]-p[dim])/(b[0]-p[0]))
}

// A single indexed, vertex-coloured skin per LOD. The same vertices and bind
// poses are shared between every copy of Lin, including the erased take.
export class Skin {
 constructor(rest,far){
  this.rest=rest;this.far=far;
  this.p=[];this.c=[];this.uv=[];this.j=[];this.w=[];this.m=[];this.i=[];this.colors=new Map()
 }
 part(name,color,mat=0){
  this.bone=this.rest[name];this.tint=color;this.mat=mat;
  if(!this.bone)throw Error('Unknown joint '+name);
  return this
 }
 point(x,y,z,color=this.tint,ao=1,other=null,weight=0){
  const {p,index}=this.bone;
  this.p.push(x+p.x,y+p.y,z+p.z);
  let tint=color;
  if(typeof color==='number'){
   tint=this.colors.get(color);
   if(!tint){tint=new T.Color(color);this.colors.set(color,tint)}
  }
  this.c.push(tint.r*ao,tint.g*ao,tint.b*ao);
  this.m.push(this.mat);
  this.uv.push(this.u??0,this.t??0);
  this.j.push(index,other?this.rest[other].index:0,0,0);
  this.w.push(1-weight,weight,0,0)
 }
 grid(u,v,write,loop=true,flip=false){
  const stride=loop?u:u+1,start=this.p.length/3;
  for(let j=0;j<=v;j++)for(let i=0;i<stride;i++){
   this.u=i/u;this.t=j/v;
   write(this.u,this.t,i,j);
   if(!j||(!loop&&i===u))continue;
   const a=start+(j-1)*stride+i,b=start+(j-1)*stride+(i+1)%stride,c=a+stride,d=b+stride;
   if(flip)this.i.push(a,c,b,b,c,d);
   else this.i.push(a,b,c,b,d,c)
  }
 }
 oval(x,y,z,w,h,d,rot,n=12,m=8){
  const o=v(),q=rot?new T.Quaternion().setFromEuler(new T.Euler(...rot)):null;
  this.grid(n,m,(u,t)=>{
   const r=sin(t*pi);
   o.set(w*sin(2*pi*u)*r,-h*cos(t*pi),d*cos(2*pi*u)*r);
   if(q)o.applyQuaternion(q);
   this.point(x+o.x,y+o.y,z+o.z)
  });
  return this
 }
 // Profiles may be asymmetric. Each row is [height,half-width,half-depth,z,x].
 lathe(rows,n=16,detail=null){
  this.grid(n,rows.length-1,(u,t,i,j)=>{
   const a=u*2*pi,[y,w,h,cz=0,cx=0]=rows[j],x=cx+w*sin(a),z=cz+h*cos(a);
   if(detail)detail(x,y,z,a,j,t);else this.point(x,y,z)
  });
  return this
 }
 // Swept, optionally tapered paths for garment piping, straps, hair and fingers.
 path(pts,radius,n=6,steps=0,wide=1,guide=null,detail=null){
  let nodes=pts.map(p=>v(...p));
  if(steps)nodes=new T.CatmullRomCurve3(nodes).getPoints(steps);
  let center,y,x,z;
  const hint=guide?v(...guide):null;
  this.grid(n,nodes.length-1,(u,t,i,j)=>{
   if(!i){
    center=nodes[j];
    y=v().subVectors(nodes[min(j+1,nodes.length-1)],nodes[max(0,j-1)]).normalize();
    x=v().crossVectors(y,hint||z||(abs(y.z)>.93?v(1,0,0):v(0,0,1))).normalize();
    if(x.lengthSq()<.5)x=v().crossVectors(y,abs(y.y)<.9?v(0,1,0):v(1,0,0)).normalize();
    z=v().crossVectors(x,y)
   }
   const r=typeof radius==='number'?radius:radius(t),a=pi*2*u;
   const loc=center.clone().addScaledVector(x,r*wide*sin(a)).addScaledVector(z,r*cos(a));
   if(detail)detail(loc.x,loc.y,loc.z,t,a,j);else this.point(loc.x,loc.y,loc.z)
  });
  return this
 }
 box(x,y,z,w,h,d,rot){
  const q=rot?new T.Quaternion().setFromEuler(new T.Euler(...rot)):null;
  const ext=[w*.5,h*.5,d*.5],pt=v();
  for(let a=0;a<3;a++)for(const s of sides){
   this.grid(1,1,(u,t)=>{
    pt.setComponent(a,s*ext[a]);
    pt.setComponent((a+1)%3,s*(u*2-1)*ext[(a+1)%3]);
    pt.setComponent((a+2)%3,(t*2-1)*ext[(a+2)%3]);
    if(q)pt.applyQuaternion(q);
    this.point(x+pt.x,y+pt.y,z+pt.z)
   },false)
  }
  return this
 }
 bake(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
  // Parametric coordinates remain continuous along a lock, skin fold or seam.
  const fields=Uint16Array.from(this.uv,x=>Math.round(65535*x));
  g.setAttribute('flow',new T.Uint16BufferAttribute(fields,2,true));
  g.setAttribute('surface',new T.Uint8BufferAttribute(this.m,1));
  g.setAttribute('skinIndex',new T.Uint8BufferAttribute(this.j,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.w,4));
  g.setIndex(this.i);g.computeVertexNormals();
  g.boundingSphere=new T.Sphere(v(0,.85,.1),1.32);
  return g
 }
}
