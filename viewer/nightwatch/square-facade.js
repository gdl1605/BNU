import * as T from 'three';

// The v2 hall glass export also includes opaque room backs. The six recessed
// planes and the little gallery at the rear are from hall.glb, not new walls.
// Identify them in metres after meshoptimizer decode (quantisation < 1 mm).
function backing(x,z){
 const a=Math.abs(x);
 return Math.abs(z+128.8)<.002||Math.abs(z+150)<.002||Math.abs(z+96.88)<.002||
  Math.abs(a-32.15)<.002||Math.abs(a-43.7)<.002||Math.abs(a-7.85)<.002||
  z< -149.30&&z> -149.42&&a<4.5
}

// Reuse the actual quad limits even for the angled opening sashes.
function panes(g){
 const p=g.attributes.position,n=g.attributes.normal,index=g.index.array;
 const sizes=new Uint8Array(p.count),uv=new Uint8Array(p.count*4);
 const rear=[],front=[];
 for(let i=0;i<index.length;i+=3){
  const a=index[i],b=index[i+1],c=index[i+2];
  const west=Math.abs(n.getX(a))>Math.abs(n.getZ(a));
  const axis=j=>west?p.getZ(j):p.getX(j);
  const back=backing(p.getX(a),p.getZ(a))&&backing(p.getX(b),p.getZ(b))&&backing(p.getX(c),p.getZ(c));
  (back?rear:front).push(a,b,c);
  const minX=Math.min(axis(a),axis(b),axis(c)),maxX=Math.max(axis(a),axis(b),axis(c));
  const minY=Math.min(p.getY(a),p.getY(b),p.getY(c)),maxY=Math.max(p.getY(a),p.getY(b),p.getY(c));
  const x=p.getX(a),z=p.getZ(a);
  const curtain=Math.abs(z+94.5)<.003||Math.abs(z+150.8)<.003||(Math.abs(x)<7.15&&z< -133.4&&z> -138);
  for(const j of [a,b,c]){
   if(sizes[j]++)continue;
   uv[4*j]=maxX-minX<.08?128:Math.round(255*(axis(j)-minX)/(maxX-minX));
   uv[4*j+1]=maxY-minY<.08?128:Math.round(255*(p.getY(j)-minY)/(maxY-minY));
   uv[4*j+2]=curtain?255:0;
   uv[4*j+3]=Math.round(127*(1+Math.sin(14.716*(minX+maxX)+2.39*minY)))
  }
 }
 g.setAttribute('reveal',new T.BufferAttribute(uv,4,true));
 const split=new index.constructor(index.length);
 split.set(rear);split.set(front,rear.length);
 g.setIndex(new T.BufferAttribute(split,1));
 g.clearGroups();g.addGroup(0,rear.length,0);g.addGroup(rear.length,front.length,1)
}

const paneVertex=`
 varying vec4 border;varying vec3 reflectView;
 varying float grazing;
 attribute vec4 reveal;
`;
const paneFragment=`
 varying vec4 border;varying vec3 reflectView;varying float grazing;
 float edgeShade(vec2 uv){
  vec2 nearEdge=min(uv,1.-uv);
  float d=min(nearEdge.x,nearEdge.y);
  return mix(.58,1.,smoothstep(.0,.064,d))*(1.-.23*smoothstep(.81,.995,uv.y));
 }
`;

export function hallWindows(mesh,power,dawn){
 const g=mesh.geometry;
 panes(g);
 const rear=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 const pane=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false});
 pane.forceSinglePass=true;
 // No extra scene render for the glass. Existing blinds, casement frames,
 // documents, pots and fluorescent fixtures are visible behind it.
 rear.onBeforeCompile=s=>{
  s.uniforms.daylight=dawn;s.uniforms.gridPower=power;
  s.fragmentShader='uniform float daylight,gridPower;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float lit=step(.38,vColor.r);
   diffuseColor.rgb=mix(vec3(.001,.002,.004),vec3(.017,.024,.031),daylight)
      +vec3(.156,.083,.041)*gridPower*lit;
  `)
 };
 pane.onBeforeCompile=s=>{
  s.uniforms.daylight=dawn;s.uniforms.gridPower=power;
  s.vertexShader=paneVertex+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec3 ray=normalize(position-cameraPosition);
   vec3 paneNormal=normalize(normal);
   reflectView=reflect(ray,paneNormal);
   grazing=1.-abs(dot(paneNormal,ray));
   border=reveal;
  `);
  s.fragmentShader='uniform float daylight,gridPower;\n'+paneFragment+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float skylight=smoothstep(-.06,.48,reflectView.y);
   float edge=edgeShade(border.xy);
   float rim=grazing*grazing*grazing;
   float curtain=border.z;
   float lit=step(.38,vColor.r)*(1.-curtain*.74);
   vec3 morning=mix(vec3(.019,.038,.050),vec3(.094,.176,.227),skylight);
   vec3 night=mix(vec3(.0017,.004,.007),vec3(.014,.031,.047),skylight);
   vec3 tint=mix(night,morning,daylight)*(.79+.32*border.w);
   tint+=gridPower*lit*vec3(.121,.069,.031);
   diffuseColor.rgb=tint*edge;
   diffuseColor.a=clamp(.26+curtain*.26+rim*.47+(1.-edge)*.44,.22,.91);
  `)
 };
 mesh.material=[rear,pane]
}

// Use the same granite, soffit, tube lights and window furniture already in
// the hall meshes. Classify by the original material palette before lighting.
const masonryVertex=`
 vec3 p=transformed;
 float code=floor(color.r*255.+.5);
 float stone=(code==145.&&color.g<.54||code==154.||code==163.||code==99.)?1.:0.;
 float fixture=(code==242.||code==201.)?1.:0.;
 float side=abs(normal.x)>.74?1.:0.;
 vec2 wall=abs(normal.y)>.74?p.xz:vec2(mix(p.x,p.z,side),p.y);
 stoneCoord=vec3(wall,stone);
 // The v2 canopy starts at 30.13 m, the gallery lip at -88.43 m. Approximate
 // diffuse sky visibility using the measured courtyard and skylight extents.
 float inset=max(0.,min(51.57-abs(p.x),-88.43-p.z));
 float cavity=smoothstep(0.,12.,inset);
 float inner=1.-smoothstep(31.,44.,abs(p.x));
 float back=smoothstep(91.22,127.,-p.z)*inner;
 float high=smoothstep(21.,30.13,p.y);
 float recess=1.-smoothstep(1.,3.,abs(abs(p.x)-31.2));
 float corner=(1.-smoothstep(0.,4.2,abs(p.z+128.)))*recess;
 float roof=1.-smoothstep(.2,19.,max(0.,30.13-p.y));
 float shade=1.-cavity*(.27+.23*roof)-back*.13-.18*corner;
 shade*=1.-.19*(1.-smoothstep(.2,1.1,p.y));
 shade*=1.-.25*high*step(.12,inset);
 shade*=1.-.3*step(.35,-normal.y)*step(29.9,p.y);
 lighting=vec2(clamp(shade,.22,1.),fixture);
`;
const masonryFragment=`
 float stone=stoneCoord.z;
 if(stone>.5){
  vec2 uv=stoneCoord.xy*vec2(1.114,1.067);
  vec2 fw=max(fwidth(uv),vec2(.002));
  vec2 d=abs(fract(uv+.5)-.5);
  vec2 line=(1.-smoothstep(vec2(.001),vec2(.006)+fw,d))*min(vec2(1.),vec2(.017)/fw);
  float seam=max(line.x,line.y);
  float grit=texture2D(surfaceGrain,(floor(uv)+.5)/256.).r-.5;
  float stain=texture2D(surfaceGrain,uv*vec2(.086,.018)).g-.5;
  diffuseColor.rgb*=vec3(.985,1.01,1.044)*(1.-.23*seam+.098*grit+.115*stain);
 }
`;

export function hallDetails(objects,power,dawn,grain){
 for(const k of ['hallSouth','hallEast','hallWest','hallEaves']){
  const mat=objects[k].material,decode=mat.onBeforeCompile;
  const key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'|court';
  mat.onBeforeCompile=(s,r)=>{
   decode.call(mat,s,r);
   s.uniforms.daylight=dawn;s.uniforms.gridPower=power;s.uniforms.surfaceGrain=grain;
   const shared='varying vec3 stoneCoord;varying vec2 lighting;\n';
   s.vertexShader=shared+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+masonryVertex);
   s.fragmentShader=shared+'uniform float daylight,gridPower;uniform sampler2D surfaceGrain;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+masonryFragment)
    .replace('#include <opaque_fragment>',`
      outgoingLight*=mix(vec3(1.),vec3(1.19,1.15,1.13)*lighting.x,daylight);
      outgoingLight+=gridPower*lighting.y*vec3(.274,.225,.154);
      #include <opaque_fragment>
    `)
  }
 }
}
