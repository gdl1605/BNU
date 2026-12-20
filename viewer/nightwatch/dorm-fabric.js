import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const {sin,cos,PI,exp,abs,pow,min,max}=Math;
const cap=x=>max(0,min(1,x)),smooth=x=>(x=cap(x),x*x*(3-2*x));
const bump=(x,width)=>exp(-((x/width)**2));
const fresh=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

// Pack solid shapes in the coordinate system of their own parent, so an
// animated door can still pivot independently with all its hardware intact.
export function cluster(root,hardware,onlyHardware=false){
 root.updateWorldMatrix(true,true);
 const inv=new T.Matrix4().copy(root.matrixWorld).invert();
 const groups=new Map();
 root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh||o.morphTargetInfluences||!o.visible)return;
  const m=o.material;
  const solid=m.isMeshPhongMaterial&&!m.map&&!m.transparent&&!m.vertexColors&&!m.emissive.getHex()&&!m.userData.separate;
  if(!solid&&onlyHardware)return;
  const key=solid?hardware:m;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(o)
 });
 for(const [mat,pieces] of groups){
  if(pieces.length<2)continue;
  const indexed=pieces.every(o=>o.geometry.index);
  const geos=pieces.map(o=>{
   const g=!indexed&&o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
   g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
   if(mat===hardware){
    const col=o.material.color,count=g.attributes.position.count;
    const values=new Float32Array(count*3);
    for(let i=0;i<count;i++)col.toArray(values,i*3);
    g.setAttribute('color',new T.BufferAttribute(values,3))
   }
   return g
  });
  const batch=mergeGeometries(geos);
  if(batch){
   for(const o of pieces)o.removeFromParent();
   root.add(new T.Mesh(batch,mat))
  }
  for(const g of geos)g.dispose()
 }
}
export const mineral=()=>new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:12,specular:0x111516});

export function clothSurface(columns,rows,sample){
 const g=new T.PlaneGeometry(1,1,columns,rows),attr=g.attributes.position;
 for(let i=0;i<attr.count;i++){
  const u=attr.getX(i)+.5,v=attr.getY(i)+.5;
  attr.setXYZ(i,...sample(u,v))
 }
 g.computeVertexNormals();return g
}
export function cord(p,parent,material,pts,radius=.006,segments=16,sides=6){
 const curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
 return p.shape(new T.TubeGeometry(curve,segments,radius,sides),material,0,0,0,parent)
}
export function cloth(p,base,accent,resolve=512){
 const random=fresh(20412);
 const map=p.tex(resolve,(c,n)=>{
  c.fillStyle=base;c.fillRect(0,0,n,n);
  for(let j=0;j<2;j++){
   if(accent)for(let i=0;i<8;i++){
    const x=i*n/8;
    c.fillStyle=accent;c.globalAlpha=i%2?.18:.41;
    c.fillRect(x+3,0,i%2?3:9,n);c.fillRect(x+15,0,1.5,n);
    if(i%2===0){c.fillStyle='#091915';c.globalAlpha=.54;c.fillRect(x,0,2,n)}
   }
   c.globalAlpha=1;
   for(let k=0;k<n;k+=3){
    c.fillStyle='#e8edda1c';c.fillRect(k,0,1,n);c.fillStyle='#0c10141e';c.fillRect(k+1,0,1,n)
   }
   c.translate(n,0);c.rotate(PI/2)
  }
  for(let j=0;j<12000;j++){
   c.fillStyle=j%2?'#1822261e':'#ffe7bf1c';c.fillRect(random()*n,random()*n,1+random()*2,.5+random()*1.5)
  }
  for(const k of [8,11,n-12,n-9]){
   c.fillStyle='#d6d5b58a';c.fillRect(k,0,1.5,n);c.fillRect(0,k,n,1.5)
  }
 });
 map.anisotropy=4;
 const m=p.phong(0xffffff,map,0x08090a);m.side=T.DoubleSide;m.shininess=8;
 return m
}
function quiltShape(base,above,rest){
 return clothSurface(52,33,(u,v)=>{
  const fold=sin(u*13+v*6),roll=sin(29*u+4*cos(v*4)+2.2*v);
  const over=smooth((.235-v)/.222),far=smooth((v-.81)/.18);
  const top=smooth((v-.11)/.18)*(1-.76*far);
  const x=-1.183+(above?1.212:1.415)*u+.029*fold*u+.016*sin(v*13)*u;
 const z=-3.014-max(0,v-.196)*1.202+.129*over+.041*bump(v-.132,.095)+.014*roll*over-.135*over*smooth((.46-u)/.21);
  const shoulder=bump(u-.788,.218)*bump(v-.531,.232)+(!above?.435*bump(u-.905,.132)*bump(v-.55,.18):0);
  const knee=bump(u-.315,.166)*bump(v-.57,.193);
  const rise=(.098*bump(v-.562,.31)+.134*shoulder+.094*knee)*(above?1.04:1);
  const wrinkled=.014*roll+.006*sin(u*52+7*v)+.009*cos(17*v-7*u)+.003*sin(81*u+21*v);
  const tucked=.037*bump(u-.908,.028)+.018*bump(v-.253,.031);
  let y=base+.184+top*((1-rest)*rise+.019+wrinkled*(1-rest*.57)+.02*fold+tucked);
  y-=over*(.106+.119*sin(PI*u)+.041*fold+.022*roll);
  y+=.015*roll*(1-.55*rest)-.019*far;
  y+=.129*smooth((u-.913)/.084)*over;
  // Roll the free edge down to the mattress instead of leaving an open shell.
  const edge=smooth((u-.93)/.072)*top;
  y=y*(1-edge)+(base+.164)*edge;
  return [x,y,z]
 })
}
function pillow(p,bed,base,material,occupied){
 const X=.452,Z=-3.543;
 const sample=(u,v,s)=>{
  const a=u*2-1,b=v*2-1;
  const x=X+a*.308*(1-.092*b*b),z=Z-b*.429*(1-.098*a*a);
  const loft=pow(max(0,(1-a*a)*(1-b*b)),.48);
  const dip=occupied?.062*bump(x-.354,.12)*bump(z+3.393,.132):.008;
  const y=base+.214+s*loft*(s>0?.089-dip:.058)+.006*sin(24*u+v*12)*abs(a*b);
  return [x,y,z]
 };
 for(const side of [1,-1])p.shape(clothSurface(18,16,(u,v)=>sample(u,v,side)),material,0,0,0,bed);
 const edge=[];
 for(let k=0;k<4;k++)for(let j=0;j<9;j++){
  const t=j/9;edge.push(sample(k===0?t:k===2?1-t:k===1?1:0,k===1?t:k===3?1-t:k===2?1:0,1))
 }
 edge.push(edge[0]);cord(p,bed,p.veneer,edge,.0034,36,4)
}
export function bedding(p,bed,live){
 const lower=cloth(p,'#496363','#c9c4a5'),upper=cloth(p,'#3e5658','#718f89');
 const stripe=cloth(p,'#8e9182','#bebaa0',256),tick=cloth(p,'#87877d','#b4b29a');
 const slate=p.phong(0x192629),flax=p.phong(0x675e52);
 const covers=[];
 for(const above of [false,true]){
  const base=above?1.548:.385;
  p.box(tick,-.2,base+.102,-3.54,2.07,.114,1.02,bed);
  p.box(slate,-.2,base+.058,-3.024,2.074,.013,.012,bed);
  pillow(p,bed,base,stripe,!above);
  const g=quiltShape(base,above,0),flat=quiltShape(base,above,1);
  g.morphAttributes.position=[flat.attributes.position];g.morphAttributes.normal=[flat.attributes.normal];
  const quilt=p.shape(g,above?upper:lower,0,0,0,live);
  covers.push(quilt)
 }
 // A sleeper facing away. The creased duvet reaches the nape, the ear and
 // hairline are partly buried in the pressure well of the striped pillow.
 const sleeping=p.group(live,.339,.712,-3.416);sleeping.rotation.z=-.129;
 const dark=p.phong(0x191a1b),locks=p.phong(0x242223),ear=p.phong(0x805940);
 const skull=new T.SphereGeometry(1,22,15),verts=skull.attributes.position;
 for(let i=0;i<verts.count;i++){
  const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);
  verts.setXYZ(i,.127*x+.012*z,.113*y-.016*x+.008*z,.139*z+.016*y)
 }
 skull.computeVertexNormals();p.shape(skull,dark,0,0,0,sleeping);
 for(let i=0;i<22;i++){
  const t=i/21,side=t*2-1;
  cord(p,sleeping,i%4?dark:locks,[
   [.104,.038*side,-.015],[.077,.084*side,.078],[.022,.097*side,.137-.041*side*side],
   [-.056,.087*side,.131-.033*side*side],[-.119,.052*side+.013*sin(i),.079-.018*side*side]
  ],.0069,7,4)
 }
 const visibleEar=p.shape(new T.SphereGeometry(1,12,7),ear,.008,-.044,.126,sleeping);
 visibleEar.scale.set(.034,.022,.017);visibleEar.rotation.z=-.19;
 const neck=p.shape(new T.CylinderGeometry(.069,.056,.166,14),slate,-.127,-.014,0,sleeping);neck.rotation.z=1.481;
 const collar=p.shape(new T.SphereGeometry(1,14,8),slate,-.151,-.02,0,sleeping);
 collar.scale.set(.104,.087,.122);
 const rim=[];
 for(let i=0;i<19;i++){
  const a=i/18*PI*1.59-.39;
  rim.push([.008+.028*cos(a),-.045+.018*sin(a),.143])
 }
 cord(p,sleeping,flax,rim,.0039,17,4);
 const fold=p.shape(new T.SphereGeometry(1,9,6),p.dark,.006,-.046,.143,sleeping);
 fold.scale.set(.013,.007,.003);
 cluster(sleeping,mineral());
 return (g,t)=>{
  const breath=.5+.5*sin(t*1.8);
  sleeping.position.y=.71+.0046*breath;sleeping.rotation.x=.017*breath;
  covers[0].morphTargetInfluences[0]=.026+.079*breath;
  covers[1].morphTargetInfluences[0]=g.developed?smooth(g.timer/1.18):.06*(1-breath)
 }
}
