import * as T from 'three';

// A diffuse shadow on a blind, not a visible actor or an interactive target.
// The upper shade and the mullions in front of it are part of hall.glb.
function deskShadow(){
 const source=document.createElement('canvas');source.width=source.height=256;
 const p=source.getContext('2d');
 const box=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
 function stroke(list,w,c){
  p.lineCap='round';p.lineJoin='round';p.strokeStyle=c;p.lineWidth=w;p.beginPath();
  for(const a of list)p.lineTo(...a);p.stroke()
 }
 function fill(list,c){p.fillStyle=c;p.beginPath();for(const a of list)p.lineTo(...a);p.closePath();p.fill()}
 function circle(x,y,r,c){p.beginPath();p.fillStyle=c;p.arc(x,y,r,0,6.284);p.fill()}
 const ink='#272727';
 box(0,0,256,256,'#aaa');
 const shade=p.createRadialGradient(112,171,0,112,171,113);
 shade.addColorStop(0,'#fff');shade.addColorStop(.51,'#ddd');shade.addColorStop(1,'#969696');
 p.fillStyle=shade;p.fillRect(0,0,256,256);
 for(let x=0;x<256;x+=11)box(x,0,1,256,'#1111110b');
 // Lamp, paper files, a chair and the profile of a reader at a desk.
 box(9,194,238,11,'#454545');box(26,204,12,52,'#444');box(225,204,12,52,'#444');
 for(let i=0;i<5;i++)box(23+10*i,149+5*(i%3),9,45-5*(i%3),'#555');
 stroke([[83,192],[68,162],[91,141]],4,ink);circle(68,162,4,ink);
 fill([[89,144],[95,138],[111,145],[99,158]],'#474747');box(73,190,21,4,'#555');
 fill([[161,186],[159,162],[167,156],[185,160],[209,175],[215,231],[152,231]],ink);
 stroke([[190,179],[214,167],[218,225]],9,'#484848');
 stroke([[166,161],[154,146]],13,ink);
 circle(151,139,14,ink);circle(157,135,12,ink);
 fill([[140,135],[136,148],[140,148],[142,154],[151,154],[162,140]],ink);
 stroke([[175,169],[160,187],[133,191]],9,ink);
 stroke([[128,173],[133,190],[149,191]],3,'#464646');
 box(97,189,30,4,'#696969');box(102,185,26,3,'#444');
 const soft=document.createElement('canvas');soft.width=soft.height=192;
 const ctx=soft.getContext('2d');ctx.filter='blur(1.05px)';ctx.drawImage(source,0,0,192,192);
 const tex=new T.CanvasTexture(soft);
 tex.colorSpace=T.NoColorSpace;tex.anisotropy=2;return tex
}

// These are the measured opaque rear faces of three existing illuminated
// windows, not extra panes. The active anomaly round never changes them.
export function officeLife(objects,dawn){
 const evening={value:0},screen={value:deskShadow()};
 function add(mat,stage,frag){
  const setup=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'|reading-room-'+stage;
  mat.onBeforeCompile=(s,r)=>{
   setup.call(mat,s,r);
   s.uniforms.occupied=evening;s.uniforms.officeClock=dawn;s.uniforms.blindMask=screen;
   if(stage==='hall'){
    s.vertexShader='varying vec3 officePos;\n'+s.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\n officePos=position;');
    s.fragmentShader='varying vec3 officePos;\n'+s.fragmentShader
   }
   s.fragmentShader='uniform float occupied,officeClock;uniform sampler2D blindMask;\n'+s.fragmentShader.replace('#include <opaque_fragment>',frag+'\n#include <opaque_fragment>')
  }
 }
 const hall=objects.hallglass?.material?.[0];
 if(hall)add(hall,'hall',`
  if(occupied>0.&&abs(officePos.z+96.88)<.006&&abs(officePos.x-34.5)<.972&&abs(officePos.y-6.624)<.984){
   vec2 local=(officePos.xy-vec2(33.53,5.644))/vec2(1.94,1.96);
   float desk=texture2D(blindMask,local).r;
   float lamp=1.-smoothstep(.26,.47,officeClock);
   vec3 light=vec3(.018,.026,.032)+vec3(.38,.199,.067)*lamp;
   vec3 room=light*mix(.18,1.,desk);
   outgoingLight=mix(outgoingLight,room,occupied);
  }
 `);
 const west=objects.districtWestCourtglass?.material;
 if(west)add(west,'court',`
  if(occupied>0.&&abs(facePos.x+68.195)<.003&&abs(facePos.z+10.45)<.836){
   bool upper=abs(facePos.y-12.26)<1.026;
   bool lower=abs(facePos.y-5.14)<1.026;
   if(upper||lower){
    vec2 cell=vec2((facePos.z+11.285)/1.67,(facePos.y-(upper?11.235:4.115))/2.05);
    float shade=upper?texture2D(blindMask,cell).r:1.;
    float on=1.-smoothstep(upper?.42:.18,upper?.62:.32,officeClock);
    vec3 light=vec3(.017,.027,.034)+vec3(.33,.185,.081)*on;
    outgoingLight=mix(outgoingLight,light*mix(.24,1.,shade),occupied);
   }
  }
 `);
 return state=>{
  const allow=!!state.tour||state.chapter===4&&state.reel?.phase==='sunrise';
  evening.value=allow?(1-T.MathUtils.smoothstep(dawn.value,.56,.82)):0
 }
}
