import * as T from 'three';
import {emergencyLamp} from './square-night.js';

// A small upper-hemisphere map for each parked vehicle. Stamp only the
// original canopy samples and paired lamp panels, never people, anomalies
// or a copy of the whole scene. The projection is seamless at the zenith.
function probes(cars,layout){
 const size=96,side=Math.ceil(Math.sqrt(cars.reduce((n,c)=>n+c.count,0))),n=side*size;
 if(n===0)return null;
 const pixels=new Uint8Array(n*n*4),maps=new Map();
 const xf=new T.Matrix4();
 let id=0;
 for(const car of cars){
  const keys=[];
  for(let index=0;index<car.count;index++,id++){
   car.getMatrixAt(index,xf);
   const x=xf.elements[12],z=xf.elements[14],u=(id%side+.5)*size,v=(Math.floor(id/side)+.5)*size;
   keys.push(new T.Vector4(x,z,u/n,v/n));
   function stamp(X,Y,Z,r,lamp){
    const a=X-x,h=Y-1.15,b=Z-z;
    if(h<=0)return;
    const inv=.46*size/(Math.abs(a)+Math.abs(b)+h);
    const cx=u+inv*a,cy=v+inv*b;
    const radius=Math.min(3.4,Math.max(lamp===undefined?.73:1.21,inv*r));
    for(let j=Math.floor(cy-radius);j<=cy+radius;j++)for(let i=Math.floor(cx-radius);i<=cx+radius;i++){
     const d=1-((i+.5-cx)**2+(j+.5-cy)**2)/(radius*radius);
     if(d<0)continue;
     const k=4*(j*n+i);
     if(lamp===undefined)pixels[k]=Math.min(255,pixels[k]+d*107);
     else {
      const p=255*d*d,alive=emergencyLamp(lamp);
      pixels[k+1]=Math.max(pixels[k+1],p);
      if(alive||lamp%2===0)pixels[k+2]=Math.max(pixels[k+2],p);
      if(alive)pixels[k+3]=Math.max(pixels[k+3],p)
     }
    }
   }
   for(const part of layout.foliage){
    for(const m of part.transforms){
     if((x-m[12])**2+(z-m[14])**2>25*25)continue;
     const a=part.points;
     for(let j=0;j<a.length;j+=3){
      const dx=a[j],dy=a[j+1],dz=a[j+2];
      stamp(m[0]*dx+m[4]*dy+m[8]*dz+m[12],m[1]*dx+m[5]*dy+m[9]*dz+m[13],
        m[2]*dx+m[6]*dy+m[10]*dz+m[14],part.pine?.30:.39)
     }
    }
   }
   for(const [k,[lx,lz]]of layout.lights.entries()){
    if((x-lx)**2+(z-lz)**2>31*31)continue;
    const upright=layout.lightAxis[k]==='z';
    for(const sign of [-1,1])stamp(lx+(upright?0:sign*.75),4.16,lz+(upright?sign*.75:0),.5,k)
   }
  }
  maps.set(car,keys)
 }
 const map=new T.DataTexture(pixels,n,n,T.RGBAFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.needsUpdate=true;
 return {map,maps,span:.46/side}
}

const positionVertex=`
 varying vec3 mirrorWorld,mirrorDirection;
 varying vec4 tile;
 uniform vec4 anchors[3];
`;
const positionCode=`
 vec2 parked=instanceMatrix[3].xz;
 // Instance order changes during frustum compaction. Identify the glass by
 // its physical location, not by gl_InstanceID.
 tile=anchors[0];
 if(distance(parked,anchors[1].xy)<.06)tile=anchors[1];
 if(distance(parked,anchors[2].xy)<.06)tile=anchors[2];
 mirrorWorld=(instanceMatrix*vec4(transformed,1.)).xyz;
 vec3 localNormal=normalize(mat3(instanceMatrix)*normal);
 mirrorDirection=reflect(normalize(mirrorWorld-cameraPosition),localNormal);
`;
const fragmentInputs=`
 varying vec3 mirrorWorld,mirrorDirection;
 varying vec4 tile;
 uniform sampler2D nearCampus;
 uniform vec3 powerGrid,streetTint,aim;
 uniform vec4 torchPoint,echoPoint;
 uniform float span;
`;
const fragmentCode=`
 vec3 ray=normalize(mirrorDirection);
 float dist=length(mirrorWorld-cameraPosition);
 float fade=1.-smoothstep(7.,17.,dist);
 if(fade>.001){
  // Correct for the displacement between the window and the car centre.
  vec3 d=ray+(mirrorWorld-vec3(tile.x,1.15,tile.y))*.082;
  vec2 uv=tile.zw+span*d.xz/(abs(d.x)+abs(d.z)+abs(d.y)+.001);
  vec4 probe=texture2D(nearCampus,uv);
  float sky=smoothstep(-.03,.14,d.y);
  float crown=probe.r*sky;
  vec3 image=outgoingLight*(1.-.68*crown);
  image+=streetTint*dot(probe.gba,powerGrid)*.39*sky;
  // A local light only affects the real glass while its source is near it.
  vec3 toTorch=torchPoint.xyz-mirrorWorld;
  float direct=smoothstep(.923,.997,dot(-normalize(toTorch),aim));
  direct*=torchPoint.w/(1.+dot(toTorch,toTorch)*.067);
  vec3 halfAngle=ray+normalize(cameraPosition-mirrorWorld);
  vec3 across=vec3(halfAngle.z,0.,-halfAngle.x);
  across*=inversesqrt(max(.0001,dot(across,across)));
  float driver=dot(across,normalize(toTorch)-ray);
  float strip=exp2(-89.*driver*driver-16.*pow(abs(toTorch.y-.24),2.));
  image+=vec3(.072,.093,.101)*direct*(.72+.77*strip)*(1.-.5*crown);
  // The supplied point is a light, not a billboard. Treating the curved
  // pane as an anisotropic reflector gives it a narrow lateral glint.
  if(echoPoint.w>0.){
   vec3 lamp=echoPoint.xyz-mirrorWorld;
   float range=length(lamp);
   vec3 delta=lamp/max(range,.001);
   float side=dot(across,delta-ray),vertical=lamp.y-.29;
   float line=exp2(-116.*side*side-21.*vertical*vertical);
   float glint=pow(max(0.,dot(ray,delta)),48.);
   float gain=echoPoint.w*(1.-smoothstep(2.,9.,range))*(1.-solarTime);
   image+=vec3(.084,.13,.158)*gain*(.058+.92*line+.72*glint);
  }
  outgoingLight=mix(outgoingLight,image,fade);
  diffuseColor.a=min(.97,diffuseColor.a+.105*crown*fade);
 }
`;

// Optional glassEcho supplies the previous torch's world position and gain.
// This module never invents a route or adds new interaction/event states.
export function glassLife({objects,layout,torch,field}){
 const cars=Object.entries(objects).filter(([k,o])=>k.startsWith('life_')&&Array.isArray(o.material)&&o.material[1]?.transparent).map(([,o])=>o);
 const atlas=probes(cars,layout);
 if(!atlas)return ()=>{};
 const real={value:new T.Vector4()},echo={value:new T.Vector4()},axis={value:new T.Vector3()};
 for(const car of cars){
  const pane=car.material[1],decode=pane.onBeforeCompile,cache=pane.customProgramCacheKey();
  const entries=atlas.maps.get(car);
  while(entries.length<3)entries.push(entries[0]);
  pane.customProgramCacheKey=()=>cache+'|parking-view';
  pane.onBeforeCompile=(s,renderer)=>{
   decode.call(pane,s,renderer);
   Object.assign(s.uniforms,{anchors:{value:entries},nearCampus:{value:atlas.map},span:{value:atlas.span},
    powerGrid:field.circuit,streetTint:field.tint,torchPoint:real,echoPoint:echo,aim:axis});
   s.vertexShader=positionVertex+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+positionCode);
   s.fragmentShader=fragmentInputs+s.fragmentShader.replace('#include <opaque_fragment>',fragmentCode+'\n#include <opaque_fragment>')
  }
 }
 return (state,strength,calm)=>{
  const p=torch.position,q=state.glassEcho;
  axis.value.subVectors(torch.target.position,p).normalize();
  real.value.set(p.x,p.y,p.z,strength);
  if(!state.tour&&!state.reel&&q&&Number.isFinite(q.x+q.y+q.z+q.strength)){
   echo.value.set(q.x,q.y,q.z,T.MathUtils.clamp(q.strength,0,1)*(calm?.43:1))
  }else echo.value.set(0,0,0,0)
 }
}
