import {parkingShadows,vehicleFinish} from './square-traffic.js';
import {nightGround} from './square-night.js';
import {bakePlinth,baseDetail,belowRail} from './square-plinth.js';
import {hallDetails} from './square-facade.js';
import * as T from 'three';

// Optical depth over 176 x 192 metres. Bake the plaza's existing lamp,
// trunk and canopy positions once. No shadow-map rerender for the DV pass.
const radius=88,north=-144,depth=192;
const fieldSize=1024;
function coverMap(payload,objects){
 const {layout}=payload;
 const texels=new Uint8Array(fieldSize*fieldSize*4);
 const sx=fieldSize/(radius*2),sz=fieldSize/depth;
 function add(channel,x,z,width,height,power){
  const u=(x+radius)*sx,v=(z-north)*sz;
  const a=Math.max(1.15,sx*width),b=Math.max(1.15,sz*height);
  const l=Math.max(0,Math.floor(u-a)),r=Math.min(fieldSize-1,Math.ceil(u+a));
  const top=Math.max(0,Math.floor(v-b)),bottom=Math.min(fieldSize-1,Math.ceil(v+b));
  for(let j=top;j<=bottom;j++){
   const zz=(j-v)*(j-v)/(b*b);
   for(let i=l;i<=r;i++){
    const t=1-(i-u)*(i-u)/(a*a)-zz;
    if(t<0)continue;
    const k=(j*fieldSize+i)*4+channel;
    texels[k]=Math.min(255,texels[k]+power*t*t)
   }
  }
 }
 // Same dawn sun vector as the campus renderer, shared by fixtures and trees.
 const west=16/18,south=58/18;
 const contact=(x,z,w,h,k)=>{
  add(0,x,z,w,h,k);
  add(0,x,z,w*2.42,h*2.48,k*.29)
 };
 for(const [x,z] of layout.trunks){
  contact(x,z,1.04,1.27,224);
  add(2,x,z,4.96,5.8,134);
  for(let i=0;i<97;i++){
   const y=i*.05,r=.24-.023*y;
   add(1,x-y*west,z+y*south,r,r+.107,116)
  }
 }
 for(const [i,[x,z]] of layout.lights.entries()){
  contact(x,z,.61,.64,213);
  const dx=4.21*west,dz=4.21*south;
  for(let k=0;k<=77;k++)add(1,x-dx*k/77,z+dz*k/77,.121,.254,146);
  const vertical=layout.lightAxis[i]==='z';
  add(1,x-dx,z+dz,vertical?.36:1.24,vertical?1.24:.36,176)
 }
 parkingShadows(payload,objects,add,west,south);
 for(const part of layout.foliage){
  for(const m of part.transforms){
   if(Math.abs(m[12])>96||m[14]<north-22||m[14]>55)continue;
   const a=part.points;
   for(let i=0;i<a.length;i+=6){
    const x=a[i]*m[0]+a[i+1]*m[4]+a[i+2]*m[8]+m[12];
    const y=a[i]*m[1]+a[i+1]*m[5]+a[i+2]*m[9]+m[13];
    const z=a[i]*m[2]+a[i+1]*m[6]+a[i+2]*m[10]+m[14];
    const size=part.pine?.27:.41;
    add(1,x-y*west,z+y*south,size*1.02,size*1.36,115);
    add(2,x,z,size*1.84,size*1.94,21)
   }
  }
 }
 // Project actual bell rings and legs before the pivot is moved. The shadow
 // contributes in the dawn sequence only, never for the night anomalies.
 const p=objects.bell.geometry.attributes.position;
 for(let i=0;i<p.count;i+=17){
  const y=p.getY(i);
  add(1,p.getX(i)-y*west,p.getZ(i)+y*south,.215,.323,134)
 }
 // A few long, low occluders: platform rails, mast and raised granite curb.
 for(const [x,z,w,h] of [[-44.4,-11.6,5.51,6.8],[0,-29.45,3.9,3.81],[-8.6,-8.05,3.12,3.9],[8.6,-8.05,3.12,3.9],[0,-64.6,7.45,7.2]]){
  for(const side of [-1,1]){
   for(let dx=-w;dx<w;dx+=.28)add(0,x+dx,z+side*h,.54,.88,57);
   for(let dz=-h;dz<h;dz+=.28)add(0,x+side*w,z+dz,.88,.54,57)
  }
 }
 bakePlinth(objects,payload,texels,fieldSize);
 const tex=new T.DataTexture(texels,fieldSize,fieldSize,T.RGBAFormat);
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex
}

function surfaceNoise(){
 const data=new Uint8Array(256*256*4);
 let seed=190216;
 for(let i=0;i<data.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  data[i]=seed>>>24
 }
 // The spare alpha channel carries tileable, tapered short grass. Sampling
 // it with the original fine grain keeps the floor at three texture reads.
 for(let i=3;i<data.length;i+=4)data[i]=83+(data[i]>>2);
 for(let i=0;i<11000;i++){
  const u=data[i*4],v=data[i*4+1],a=data[i*4+2];
  const n=3+(a&3),dx=(a>>4)/11-.79,dy=(a&8)?1:-1;
  for(let k=0;k<n;k++){
   const x=(u+Math.round(k*dx))&255,y=(v+dy*k)&255;
   const j=(x+256*y)*4+3;
   data[j]=Math.min(248,49+Math.floor(139*k/n)+(a&63))
  }
 }
 const map=new T.DataTexture(data,256,256);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.needsUpdate=true;
 return map
}

const barkDetail=`
 vec2 p=vec2(campus.x+.731*campus.z,campus.y);
 vec3 grain=texture2D(surfaceGrain,p*vec2(.814,.073)).rgb;
 vec3 wash=texture2D(surfaceGrain,p*vec2(.151,.054)).rgb;
 float lime=smoothstep(.155,.29,diffuseColor.g);
 float groove=smoothstep(.18,.68,grain.g*.72+wash.r*.28);
 float splinter=1.-smoothstep(.12,.28,wash.b*.7+grain.b*.3);
 float weathering=.72+.43*groove+.23*(wash.g-.5)+.19*(grain.r-.5)-splinter*(.22+.43*lime);
 diffuseColor.rgb*=mix(1.,weathering,1.-smoothstep(5.,26.,length(vViewPosition)));
`;
const groundDetail=`
 vec3 occlusion=texture2D(groundCover,(campus.xz+vec2(88.,144.))/vec2(176.,192.)).rgb;
 vec4 sampleA=texture2D(surfaceGrain,campus.xz*.496);
 vec3 sampleB=texture2D(surfaceGrain,campus.xz*.011).rgb;
 float green=smoothstep(.012,.059,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
 float nearGround=1.-smoothstep(.43,2.9,campus.y);
 float detail=1.-smoothstep(7.,28.,length(vViewPosition));
 float patchiness=dot(sampleB-vec3(.5),vec3(.25,.36,.12));
 float grit=(sampleA.r-.5)*.17+green*((sampleA.a-.46)*1.36+(sampleA.g-.5)*.28);
 float pattern=(green*.75+.28)*patchiness+grit;
 diffuseColor.rgb*=1.+detail*pattern;
 diffuseColor.rgb*=mix(vec3(1.),vec3(1.034,.92,.83),green);
 float floorShadow=1.-nearGround*(occlusion.r*.72+occlusion.b*.21-occlusion.r*occlusion.b*.14);
 float solar=.655*daylight;
 floorShadow*=1.-solar*occlusion.g*nearGround;
`;
const bellDetail=`
 vec3 p=campus;
 vec2 stone=vec2(p.x+p.z*.69,p.y);
 float spot=texture2D(surfaceGrain,.045*stone).r-.5;
 float silt=texture2D(surfaceGrain,stone*.48).g-.5;
 float weather=texture2D(surfaceGrain,stone*vec2(.092,.013)).r-.5;
 diffuseColor.rgb*=.985+.135*spot+.089*silt+.131*weather;
`;

// Preserve meshoptimizer's vertex decode and the original glass shader.
export function dressSurfaces(payload,objects,daylight,power,field){
 const cover={value:coverMap(payload,objects)},grain={value:surfaceNoise()};
 hallDetails(objects,power,daylight,grain);
 vehicleFinish(objects,payload,daylight);
 const cedar=payload.layout.foliage.find(f=>f.species==='cedar_near');
 const drooping=cedar?JSON.stringify(cedar.transforms):'';
 for(const [k,object] of Object.entries(objects)){
  const ground=['plants','paving','ground','roads'].includes(k)||k.startsWith('square')||k.startsWith('street');
  const bronze=k==='bell'||k==='base';
  const row=payload[k];
  const wood=/^(canopy|trees)/.test(k)&&row.scale[row.xf?2:1]*65535>3;
  if(!ground&&!bronze&&!wood)continue;
  if(wood){object.material.specular.setHex(0x040605);object.material.shininess=6}
  const lowTwigs=wood&&row.xf&&JSON.stringify(row.xf)===drooping;
  const mat=object.material,base=mat.onBeforeCompile;
  const oldKey=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>oldKey+(lowTwigs?'|cedar':wood?'|bark':k==='base'?'|plinth':k==='paving'?'|paving':ground?'|floor':'|iron');
  mat.onBeforeCompile=(s,renderer)=>{
   base.call(mat,s,renderer);
   s.uniforms.daylight=daylight;s.uniforms.groundCover=cover;s.uniforms.surfaceGrain=grain;
   s.vertexShader='varying vec3 campus;\n'+s.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\n campus=(modelMatrix*'+(object.isInstancedMesh?'instanceMatrix*':'')+'vec4(transformed,1.)).xyz;');
   // Preserve the silhouette of low, subpixel cedar branchlets. The v2
   // second-growth colour separates the thin wood from the trunks.
   if(lowTwigs)s.vertexShader=s.vertexShader.replace('#include <project_vertex>',
    'transformed+=normal*(.0034*(1.-step(.043,color.b))*(1.-smoothstep(2.6,3.7,transformed.z)));\n#include <project_vertex>');
   s.fragmentShader='uniform float daylight;uniform sampler2D surfaceGrain,groundCover;varying vec3 campus;\n'+s.fragmentShader.replace('#include <color_fragment>',
     '#include <color_fragment>\n'+(wood?barkDetail:k==='base'?baseDetail:k==='paving'?groundDetail+belowRail:ground?groundDetail:bellDetail));
   if(ground){
    s.uniforms.plazaLight=field.map;s.uniforms.lightCircuit=field.circuit;
    s.uniforms.lampTint=field.tint;s.uniforms.moonShade=field.shade;
    const lighting='uniform sampler2D plazaLight;uniform vec3 lightCircuit,lampTint;uniform vec2 moonShade;\n';
    s.fragmentShader=lighting+s.fragmentShader.replace('#include <opaque_fragment>',
    nightGround+'outgoingLight*=mix(vec3(.035,.047,.075),vec3(1.),floorShadow);\n#include <opaque_fragment>')
   }
  }
 }
}
