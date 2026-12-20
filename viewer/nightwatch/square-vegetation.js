import * as T from 'three';

// Geometry remains in the BNU v2 metre coordinate system. Large nearby
// prototypes recur across the square. Their shared bounding sphere covered
// every camera; give the high-poly trunks their own bounds and reuse the mesh.
export function placeInstances(scene,key,g,mat,transforms){
 const split=key.startsWith('canopy_')&&g.index.count>30000;
 const woodland=key.startsWith('trees_')&&transforms.length>5&&g.index.count>4000;
 const group=split?1:woodland?Math.ceil(transforms.length/4):transforms.length;
 if(woodland)transforms=transforms.slice().sort((a,b)=>((a[12]<0?0:256)+a[14])-((b[12]<0?0:256)+b[14]));
 const m=new T.Matrix4();
 let first;
 for(let i=0;i<transforms.length;i+=group){
  const count=Math.min(group,transforms.length-i);
  const batch=new T.InstancedMesh(g,mat,count);
  for(let j=0;j<count;j++)batch.setMatrixAt(j,m.fromArray(transforms[i+j]));
  scene.add(batch);first??=batch
 }
 return first
}

// Nine sprays in a single atlas. One 512² map and compact per-branch colours
// replace the two original 256² maps and floating point instance colours.
function gardenAtlas(tex){
 return tex(512,c=>{
  let seed=7719;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const grey=n=>'rgb('+n+','+n+','+n+')';
  const twig=(x,y,u,v,w,k)=>{
   c.lineWidth=w;c.strokeStyle=grey(k);c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  };
  function leaf(x,y,angle,l,w,maple){
   c.save();c.translate(x,y);c.rotate(angle);
   const tone=169+Math.floor(83*rnd());
   c.fillStyle=grey(tone);c.beginPath();c.moveTo(0,0);
   if(maple){
    for(const [u,v] of [[.21,.43],[.22,.2],[.64,.49],[.58,.21],[1,0],[.55,-.2],[.62,-.49],[.18,-.25],[.22,-.43]])c.lineTo(u*l,v*l)
   }else{
    c.bezierCurveTo(.32*l,w,.77*l,w,l,0);
    c.bezierCurveTo(.66*l,-w*.67,.25*l,-w,0,0)
   }
   c.closePath();c.fill();twig(0,0,l*.84,0,.88,tone*.72);c.restore()
  }
  for(let tile=0;tile<9;tile++){
   c.save();c.translate(512/3*(tile%3+.5),512/3*(2-Math.floor(tile/3)));
   c.beginPath();c.rect(-80,5,160,160);c.clip();c.lineCap='round';
   if(tile===8){
    for(let k=0;k<44;k++){
     const x=(rnd()-.5)*118,y=163-rnd()*17;
     const l=36+rnd()*104,bend=x*.46+(rnd()-.5)*39;
     c.fillStyle=grey(126+Math.floor(rnd()*129));
     c.beginPath();c.moveTo(x-2.3,y);
     c.quadraticCurveTo(x+bend*.25-3,y-l*.78,x+bend,y-l);
     c.quadraticCurveTo(x+bend*.39+1,y-l*.72,x+2.8,y);c.fill()
    }
    c.restore();continue
   }
   const cedar=tile===1||tile===6,cypress=tile===2||tile===7,broad=tile===0||tile===5||tile===3;
   if(!broad){
    // Pine fascicles diverge from a leader. Cedar sprays slope down from
    // longer side branches. Cypress tips stay upright and finely divided.
    const lean=(rnd()-.5)*30;
    twig(0,160,lean*.36,85,2.7,130);twig(lean*.36,85,lean,19,1.65,163);
    for(let k=0;k<(cypress?13:9);k++){
     const side=k%2?1:-1,f=(k+.21+rnd()*.53)/(cypress?13:9);
     let x=f*lean,y=154-f*111;
     const dx=side*(14+Math.sin(f*2.41+.5)*27)*(.82+rnd()*.48);
     const dy=cedar?-(5+rnd()*19):-(19+rnd()*27);
     const endX=x+dx,endY=y+dy,bend=cedar?18:3;
     c.lineWidth=1.46;c.strokeStyle='#827e62';c.beginPath();
     c.moveTo(x,y);c.quadraticCurveTo(x+.54*dx,y+.8*dy,endX,endY+bend);c.stroke();
     for(let i=0;i<(cypress?7:6);i++){
      const d=(i+rnd()*.68)/7+.101;
      const sx=x+dx*d,sy=y+dy*d+bend*d*d;
      const angle=Math.atan2(dy+2*bend*d,dx)+(rnd()-.5)*(cedar?1.7:2.24);
      const L=8+rnd()*20;
      const ex=sx+L*Math.cos(angle),ey=sy+L*Math.sin(angle);
      twig(sx,sy,ex,ey,cypress?2.62:1.67,168+Math.floor(63*rnd()));
      const n=cypress?8:10;
      for(let j=0;j<n;j++){
       const u=.12+rnd()*.85,a=angle+(rnd()-.5)*2.28;
       const px=sx+(ex-sx)*u,py=sy+(ey-sy)*u;
       const l=cypress?4+9*rnd():cedar?5+10*rnd():11+17*rnd();
       twig(px,py,px+Math.cos(a)*l,py+Math.sin(a)*l,cypress?2+1.36*rnd():.9+rnd()*1.35,148+Math.floor(107*rnd()))
      }
     }
    }
    c.restore();continue
   }
   const slant=(rnd()-.5)*21;
   twig(0,160,slant*.54,93,2.9,138);
   twig(slant*.54,93,slant,21,1.7,174);
   const n=9;
   for(let k=0;k<n;k++){
    const side=k%2?1:-1,f=(k+.1)/n;
    const x=slant*f,y=148-107*f;
    const r=(.55+.55*Math.sin((.16+f*.83)*Math.PI))*(.81+.33*rnd());
    const dx=side*49*r,dy=-26*r;
    c.strokeStyle=grey(149);c.lineWidth=1.3;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.57,y+dy*.8,x+dx,y+dy);c.stroke();
    for(let j=0;j<5;j++){
     const u=.086+j/5;
     const a=x+dx*u,b=y+dy*u;
     const dir=Math.atan2(dy,dx)+(j%2?1:-1)*(.41+rnd()*.61);
     leaf(a,b,dir,13+rnd()*12,6+rnd()*3,tile===3)
    }
   }
   c.restore()
  }
 })
}

// Static spatial index for each distinct GLB wood prototype. A batch of
// repeated trees shares one lookup, including all six source leaf shades.
function forkIndex(row,g){
 const p=g.attributes.position,cell=p.count<6500?1:3;
 const bins=new Map(),hash=(x,y,z)=>x+(y+512)*1024+(z+512)*1048576;
 const [a,b,c]=row.lo,[u,v,w]=row.scale;
 for(let j=0;j<p.count;j+=2){
  const x=a+u*p.getX(j),y=b+v*p.getY(j),z=c+w*p.getZ(j);
  const id=hash(Math.floor(cell*x),Math.floor(cell*y),Math.floor(cell*z));
  let pts=bins.get(id);if(!pts)bins.set(id,pts=[]);
  pts.push(x,y,z)
 }
 return (tip,base)=>{
  const x=tip.x,y=tip.y,z=tip.z;
  const id=hash(Math.floor(cell*x),Math.floor(cell*y),Math.floor(cell*z));
  const bound=1.45/cell;let best=bound*bound;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
   const points=bins.get(id+i+1024*j+1048576*k);if(!points)continue;
   for(let h=0;h<points.length;h+=3){
    const d=(x-points[h])**2+(y-points[h+1])**2+(z-points[h+2])**2;
    if(d<best){best=d;base.fromArray(points,h)}
   }
  }
  return best<bound*bound
 }
}

function crownMaterial(map,time,dawn){
 const m=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.265,alphaToCoverage:true});
 m.color.setRGB(.4,.45,.4);
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 m.customProgramCacheKey=()=>motion?'crown-wind':'crown-still';
 m.onBeforeCompile=s=>{
  s.uniforms.windClock=time;s.uniforms.sunUp=dawn;
  s.vertexShader='attribute float spray;uniform float windClock;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vMapUv=(uv+vec2(mod(spray,3.),floor(spray/3.)))/3.;`);
  if(motion)s.vertexShader=s.vertexShader.replace('#include <project_vertex>',
   T.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix',`
    vec3 root=instanceMatrix[3].xyz;
    float a=dot(root.xz,vec2(.34,.21))+windClock*1.18;
    float pulse=sin(a)+.35*sin(2.47*a+root.y*.72);
    float reach=max(0.,uv.y-.067);
    float sway=.062*reach*reach*smoothstep(1.2,7.,root.y);
    mvPosition.xz+=sway*vec2(pulse,.38*pulse+.29*sin(a*.72));
    mvPosition = modelViewMatrix`));
  s.fragmentShader='uniform float sunUp;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   #if NUM_DIR_LIGHTS > 0
    float reverseLight=max(0.,-dot(normal,directionalLights[0].direction));
    outgoingLight+=diffuseColor.rgb*sunUp*(.064+.25*reverseLight)*vec3(.91,1.,.73);
   #endif
   #include <opaque_fragment>`)
 };
 return m
}

function crowns(scene,payload,objects,map,rnd,time,dawn){
 const {foliage}=payload.layout,groups=new Map(),stems=new Map(),prototypes=new Map();
 const material=crownMaterial(map,time,dawn);
 const groupAt=m=>(m[12]<-40?0:m[12]<0?1:m[12]<40?2:3)+4*(m[14]<-90?0:m[14]<-44?1:m[14]<-3?2:3);
 for(const [k,row] of Object.entries(payload)){
  if(row.xf&&/^(canopy|trees)_/.test(k))prototypes.set(JSON.stringify(row.xf),k)
 }
 for(const o of foliage)for(const m of o.transforms){
  const id=groupAt(m);let set=groups.get(id);
  if(!set)groups.set(id,set={size:0,index:0});
  set.size+=o.points.length/3
 }
 for(const set of groups.values()){
  const g=new T.PlaneGeometry(1,1).translate(0,.433,0),v=g.attributes.position;
  v.setZ(0,.14);v.setZ(1,-.09);g.computeVertexNormals();
  set.variant=new T.InstancedBufferAttribute(new Uint8Array(set.size),1);
  g.setAttribute('spray',set.variant);
  const batch=set.batch=new T.InstancedMesh(g,material,set.size);
  batch.instanceColor=new T.InstancedBufferAttribute(new Uint8Array(set.size*3),3,true);
  scene.add(batch)
 }
 const V=()=>new T.Vector3(),tip=V(),support=V(),axis=V(),across=V(),out=V(),search=V();
 const xf=new T.Matrix4(),frame=new T.Matrix4();
 for(const o of foliage){
  // Two single-tree meshes were exported directly in world space.
  const key=prototypes.get(JSON.stringify(o.transforms))||o.id;
  if(!stems.has(key))stems.set(key,forkIndex(payload[key],objects[key].geometry));
  const find=stems.get(key),world=!payload[key].xf;
  const pine=o.species.startsWith('pine'),cedar=o.species.startsWith('cedar'),cypress=o.species==='cypress';
  const samples=o.points,anchors=new Float32Array(samples.length);
  for(let i=0;i<samples.length;i+=3){
   tip.fromArray(samples,i);
   if(world)tip.applyMatrix4(xf.fromArray(o.transforms[0]));
   if(find(tip,support))support.toArray(anchors,i);else anchors[i]=NaN
  }
  for(const m of o.transforms){
   const set=groups.get(groupAt(m));xf.fromArray(m);
   for(let i=0;i<samples.length;i+=3){
    const a=rnd(),b=rnd(),twist=rnd()*6.283,tilt=rnd(),tint=rnd();
    if(!Number.isFinite(anchors[i]))continue;
    tip.fromArray(samples,i).applyMatrix4(xf);
    support.fromArray(anchors,i);if(!world)support.applyMatrix4(xf);
    axis.subVectors(tip,support);const distance=axis.length();
    axis.x+=.043*(tip.x-m[12])+.21*(b-.5);
    axis.z+=.043*(tip.z-m[14])+.21*(tilt-.5);
    axis.y+=cypress?.15:cedar?-.09:pine?.094:.062;
    axis.normalize();
    out.set(Math.sin(twist),.83*(tilt-.5),Math.cos(twist));
    across.crossVectors(axis,out).normalize();out.crossVectors(across,axis);
    const scale=(cypress?.55:o.id==='canopy'?.57:.66)*(.66+.58*a);
    const height=Math.max(scale*(cypress?.83:.75),Math.min(distance+.12,.98));
    across.multiplyScalar(scale*(cedar?1.08:cypress?.8:1.02));axis.multiplyScalar(height);
    out.multiplyScalar(scale);
    frame.makeBasis(across,axis,out).setPosition(support);
    const n=set.index++;
    set.batch.setMatrixAt(n,frame);
    const shade=(.58+.55*tint)*(.81+.19*Math.min(1,tip.y/6));
    const col=o.rgb;
    set.batch.instanceColor.setXYZ(n,(.062+col[0]*.71)*shade/.4,(.094+col[1]*.72)*shade/.45,(.053+col[2]*.77)*shade/.4);
    set.variant.setX(n,cedar?(b<.5?1:6):cypress?(b<.5?2:7):pine?4:o.species==='maple'?3:b<.5?0:5)
   }
  }
 }
 for(const set of groups.values())set.batch.count=set.index
}

function turf(payload,objects,map,time){
 // The v2 mown-grass prototype is reused in a 2 m grid. Every two straight
 // blades become a single rooted spray using the original local coordinates.
 const key=Object.keys(payload).find(k=>k.startsWith('plants_')&&payload[k].xf?.length>500&&payload[k].size===payload[k].count);
 if(!key)return;
 const row=payload[key],o=objects[key],source=o.geometry;
 const p=source.attributes.position,i=source.index;
 const pos=[],norm=[],uv=[],rgb=[],idx=[];
 for(let j=0;j+5<i.count;j+=6){
  const a=i.getX(j),b=i.getX(j+1),c=i.getX(j+2);
  const u=row.lo[0]+row.scale[0]*(p.getX(a)+p.getX(b))*.5;
  const v=row.lo[1]+row.scale[1]*(p.getY(a)+p.getY(b))*.5;
  const angle=j*1.116,x=Math.max(-.89,Math.min(.89,u)),y=Math.max(-.89,Math.min(.89,v));
  const r=.083+.044*(.5+.5*Math.sin(3.77*j));
  const dx=r*Math.cos(angle),dy=r*Math.sin(angle);
  const h=.022+.62*(row.lo[2]+row.scale[2]*p.getZ(c));
  const n=pos.length/3;
  for(let k=0;k<4;k++){
   const side=k%2?1:-1,tip=k>1?1:0;
   pos.push(x+dx*side+.017*tip,y+dy*side-.012*tip,tip?h:-.007);
   uv.push((2+k%2)/3,(2+tip)/3);norm.push(0,0,1);
   if(tip)rgb.push(.144,.192,.064);else rgb.push(.067,.103,.029)
  }
  idx.push(n,n+1,n+2,n+1,n+3,n+2)
 }
 const g=new T.BufferGeometry();
 for(const [k,a,s] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));
 g.setIndex(idx);o.geometry=g;source.dispose();
 // Keep the mown rows away from the granite curb on exposed tile edges.
 const tiles=new Set(row.xf.map(m=>m[12]+512*m[14]));
 const t=new T.Matrix4();
 for(const [j,xf] of row.xf.entries()){
  const id=xf[12]+512*xf[14];
  const west=Number(!tiles.has(id-2)),east=Number(!tiles.has(id+2));
  const north=Number(!tiles.has(id-1024)),south=Number(!tiles.has(id+1024));
  // Some tiles are quarter turns of the source. Shrink both local axes
  // along the exposed world edge, preserving each tile's original yaw.
  t.fromArray(xf);
  for(const k of [0,4]){
   t.elements[k]*=1-.18*(west+east);
   t.elements[k+2]*=1-.18*(north+south)
  }
  t.elements[12]+=.18*(west-east);t.elements[14]+=.18*(north-south);
  o.setMatrixAt(j,t)
 }
 const m=o.material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.24,alphaToCoverage:true});
 const move=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 m.customProgramCacheKey=()=>move?'lawn-wind':'lawn-still';
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor.a*=texture2D(map,vMapUv).a*(1.-smoothstep(3.2,9.6,length(vViewPosition)));').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal*=faceDirection;');
  s.uniforms.windClock=time;
  if(move)s.vertexShader='uniform float windClock;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float wave=dot(instanceMatrix[3].xz,vec2(.34,.21))+windClock*1.18;
   transformed.x+=position.z*.114*sin(wave+position.x*.67);
  `)
 }
}

export function vegetation(scene,payload,objects,tex,rnd,time,dawn){
 const map=gardenAtlas(tex);
 // Preserve the seeded sequence consumed by the previous recursive sprays.
 // Slab colours, fog banks and other non-vegetation details stay in place.
 for(let i=0;i<5*(42+16*17*3)+4*(42+16*7*3);i++)rnd();
 crowns(scene,payload,objects,map,rnd,time,dawn);
 turf(payload,objects,map,time)
}
