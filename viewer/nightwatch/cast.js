import * as T from 'three';
import {Skin,v,pi} from './cast-tools.js';
import {bind,animator} from './cast-rig.js';
import {portrait} from './cast-face.js';
import {wardrobe,camcorder} from './cast-costume.js';
import {erased} from './cast-erased.js';

const cache=new Map();
function assemble(rest,niu,ghost,far){
 const key=(ghost?'erased':niu?'niu':'lin')+(far?' silhouette':' principal');
 let geometry=cache.get(key);
 if(!geometry){
  const b=new Skin(rest,far);
  if(ghost)erased(b);else{wardrobe(b,niu);portrait(b,niu);camcorder(b)}
  geometry=b.bake();geometry.name=key;
  cache.set(key,geometry)
 }
 return geometry
}

function cloth(restored,overlay,eye){
 const m=new T.MeshPhongMaterial({vertexColors:true,specular:0x272626,shininess:18,side:T.DoubleSide});
 m.customProgramCacheKey=()=>overlay?'ink-erase-3':'ink-life-5';
 m.onBeforeCompile=s=>{
  s.uniforms.restored=restored;s.uniforms.castEye=eye;
  const share='varying vec3 costumeXYZ;\nvarying float panelCode;\n';
  s.vertexShader='attribute float surface;\n'+share+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\ncostumeXYZ=position;panelCode=surface;');
  s.fragmentShader=share+'uniform float restored;uniform vec4 castEye;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 st=costumeXYZ;
    vec3 fibre=fract(st*vec3(1853.76,1762.83,1584.32));
    fibre+=dot(fibre,fibre.yzx+23.184);
    float seed=fract((fibre.x+fibre.y)*fibre.z);
    vec3 p=st*1711.;
    float detail=1.0-smoothstep(.65,3.5,length(fwidth(p)));
    float grain=(seed-.5)*detail;
    float weave=sin(p.y+2.1*p.z)*sin(1.3*p.x-p.z);
    float lightMetal=step(2.5,panelCode)*step(panelCode,3.5);
    float lamp=step(3.5,panelCode)*step(panelCode,4.5);
    float glass=step(4.5,panelCode)*step(panelCode,5.5);
    float skin=step(.5,panelCode)*step(panelCode,1.5);
    float cotton=step(panelCode,.5);
    float dirt=sin(st.x*73.+14.*st.z)*cos(st.y*106.-st.z*41.);
    if(panelCode>7.5&&panelCode<8.5){
      vec2 pupil=(st.xy-vec2(sign(st.x)*castEye.z,1.643)-castEye.xy)*1000.;
      float r=length(pupil),a=atan(pupil.y,pupil.x);
      float radial=sin(39.*a+sin(a*7.)*7.+r*.21)+sin(a*61.-r*.63);
      vec3 iris=vec3(.042,.019,.012)*(.75+.18*radial);
      iris=mix(iris,vec3(.009,.004,.006),smoothstep(4.2,5.52,r));
      iris=mix(vec3(.004,.002,.003),iris,smoothstep(2.5,2.88,r));
      diffuseColor.rgb=mix(iris,diffuseColor.rgb,smoothstep(5.56,6.07,r));
      diffuseColor.rgb*=.78-.24*smoothstep(-2.,4.,pupil.y);
      totalEmissiveRadiance+=vec3(.017,.014,.011)*exp(-.7*pow(abs(r-4.5),2.))*(1.-smoothstep(-3.,0.,pupil.y));
    }
    if(panelCode>8.5&&panelCode<9.5){
     vec2 uv=(st.xy-vec2(-.034,1.626))/.023;
     float r=length(uv);
     vec3 lens=vec3(.011,.046,.047)*smoothstep(.29,.57,r);
     lens+=.09*vec3(.32,1.,.67)*max(0.,uv.y)*exp(-36.*pow(abs(r-.73),2.));
     lens+=vec3(.065,.04,.047)*exp(-87.*pow(abs(r-.63),2.))*max(0.,-uv.y);
     lens+=vec3(.47,.78,.72)*smoothstep(.96,1.,1.-length(uv-vec2(-.29,.28)));
     totalEmissiveRadiance+=lens;
     diffuseColor.rgb*=.13;
    }
    if(panelCode>9.5){
     vec2 uv=(st.xy-vec2(.074,1.624))/vec2(.052,.038);
     vec3 panel=vec3(.047,.095,.081)*(.96+.18*sin(uv.y*219.));
     float horizon=smoothstep(-.29,.58,uv.y);
     panel+=vec3(.117,.14,.116)*horizon;
     float humanMask=length((uv-vec2(.02,.24))*vec2(5.,3.86));
     float torso=length((uv-vec2(.03,-.57))*vec2(2.49,1.69));
     panel*=.12+.85*smoothstep(.92,1.,min(torso,humanMask));
     if(abs(uv.x)>.88||abs(uv.y)>.85)panel*=.34;
     if(length(uv-vec2(-.73,.68))<.061)panel=vec3(.87,.068,.046);
     totalEmissiveRadiance+=panel;diffuseColor.rgb*=.052;
    }
    diffuseColor.rgb*=1.+grain*(.12*skin+.07+.25*cotton)+cotton*(.067*weave*detail+.047*dirt);
    ${overlay?`
     float boundary=st.y<1.45 ? .12+.14*(st.y-.83) : .51+(st.y-1.48)*1.45;
     float dust=.025*sin(st.z*81.+st.y*87.)+.024*dirt+.041*grain;
     float alpha=boundary+dust-restored;
     if(alpha<.0)discard;
     totalEmissiveRadiance+=vec3(.48,.23,.087)*smoothstep(.01,.05,restored)*(1.-smoothstep(0.,.026,alpha));
    `:`
     float memory=smoothstep(.1,.48,restored);
     float flesh=smoothstep(.49,.85,restored);
     diffuseColor.rgb*=mix(vec3(.19,.26,.26),vec3(1.),mix(memory,flesh,skin));
    `}
    totalEmissiveRadiance+=lamp*diffuseColor.rgb*1.18;
    totalEmissiveRadiance+=skin*diffuseColor.rgb*vec3(.057,.043,.041);
   `)
   .replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
    specularStrength*=.25+lightMetal*3.8+glass*1.4+skin*.59+cotton*.12;`)
 }
 return m
}

const labels=new Map();
function label(key){
 if(labels.has(key))return labels.get(key);
 const tape=key==='dv',niu=key==='niu',c=document.createElement('canvas');
 const w=c.width=tape?384:256,h=c.height=tape?100:348;
 const g=c.getContext('2d');
 const fill=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 const write=(s,x,y,size,color,face='Microsoft YaHei')=>{
  g.font='bold '+size+'px "'+face+'", sans-serif';g.fillStyle=color;g.fillText(s,x,y)
 };
 fill(tape?'#b6a986':'#d2c8a9',0,0,w,h);
 if(tape){
  g.translate(12,19);g.rotate(-.041);
  write('CAM 03',30,66,79,'#202223','Consolas');
  fill('#302f29',29,73,272,3)
 }else{
  const sig=niu?'#335170':'#78302a';
  fill(sig,0,0,w,62);write('京 师 电 影 社',14,44,31,'#e8dbc4');
  fill('#83968f',16,82,101,129);fill('#1f2426',25,179,87,32);
  g.beginPath();g.ellipse(66,138,31,43,0,0,2*pi);g.fillStyle='#b79070';g.fill();
  g.beginPath();g.ellipse(66,130,35,40,.1,pi,2*pi);g.fillStyle='#1c2727';g.fill();
  fill('#3c332a',45,139,12,4);fill('#3c332a',75,139,12,4);
  write('412',132,142,48,sig,'Consolas');write(niu?'场  记':'摄  影',132,194,27,'#202624');
  write(niu?'牛 牛':'林 砚',28,284,64,'#161f1e');
  for(let j=0;j<48;j++)fill('#272a26',15+j*4.78,303,1+(j*j+3*j)%3,24)
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 const m=new T.MeshLambertMaterial({map:t});
 labels.set(key,m);return m
}
function lettering(r,niu,far){
 const extras={chest:new T.Group(),screen:{value:0}};
 if(typeof document==='undefined'||far)return extras;
 const badge=new T.Mesh(new T.PlaneGeometry(.076,.1),label(niu?'niu':'lin'));
 badge.position.set(0,-.056,.041);r.node.id.add(badge);
 const tape=new T.Mesh(new T.PlaneGeometry(.086,.0224),label('dv'));
 tape.position.set(.111,.002,.028);tape.rotation.set(.015,-.16,.025);
 r.node.cam.add(tape);extras.chest=badge;
 return extras
}

// Keep the three characters synchronous: no downloads, imported rigs or
// private photographs. Geometry is built once even when five copies line up.
export function student(parent,who='lin',{far=false}={}){
 const root=new T.Group(),niu=who==='niu',first=who==='first';
 root.name='412 / '+who;
 const rig=bind(root),restored={value:1},extras=lettering(rig,niu,far);
 const eye={value:new T.Vector4(0,0,niu?.03271:.03171,0)};
 const layers=[];
 for(const mask of first?[false,true]:[false]){
  const material=cloth(restored,mask,eye);
  const lod=new T.LOD();
  const add=(coarse,at)=>{
   const m=new T.SkinnedMesh(assemble(rig.rest,niu,mask,coarse),material);
   m.bind(rig.skeleton,new T.Matrix4());m.boundingSphere=m.geometry.boundingSphere;
   m.name=who+' / '+m.geometry.name;
   lod.addLevel(m,at,.095)
  };
  add(far,0);
  if(!far)add(true,5.7);
  root.add(lod);layers.push(lod)
 }
 const animate=animator(rig,who,restored,extras);
 function pose(t=0,dt=0,options={}){
  animate(t,dt,options);
  eye.value.x=rig.node.gaze.position.x;eye.value.y=rig.node.gaze.position.y-.104;
  rig.node.cam.scale.setScalar(Math.max(.00001,extras.screen.value));
  if(first)layers[1].visible=restored.value<.999
 }
 pose();
 parent.add(root);
 return {root,head:rig.node.head,pose}
}
