import * as T from 'three';

// Stable thread and leather grain across sessions. Fine detail fades before it
// drops below a screen pixel, so walking does not turn the knit into noise.
export function textileRandom(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}

// Press the compressible knit against the rigid prop after the finger bones
// have moved. The edit is in centimetres in the original Blender grip space.
export function contactMaterial(m,phone=false,canvas=false){
 const key=(phone?'phone':'torch')+(canvas?'-knit':'-pad');
 m.customProgramCacheKey=()=>key+'-7';
 m.onBeforeCompile=s=>{
  const vary='varying vec3 glovePos; varying float glovePressure;\n';
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    glovePos=position*100.;`).replace('#include <skinning_vertex>',`#include <skinning_vertex>
    vec3 g=transformed*100.;
    ${phone?`
    // A rounded cross-section runs along the long edges of the phone.
    float edge=abs(g.x)-3.28;
    float finger=g.z-.007;
    float back=step(g.y,-4.3)*step(g.z,.15);
    float side=sign(g.x);
    float front=mix(sign(finger),-1.,back);
    vec2 d=vec2(max(.0,edge),abs(finger));
    float faceZone=1.-step(.117,edge);
    vec2 q=d/vec2(.701,.638);
    float radius=pow(max(.0000001,dot(q*q*q,q*q*q)),1./6.);
    float pressure=clamp(1.-radius,0.,1.)*(1.-smoothstep(7.79,8.11,abs(g.y)));
    vec2 offset=d*pressure/max(.04,radius);
    g.x+=side*offset.x;
    if(pressure>0.)g.z=.007+front*mix(abs(finger)+offset.y,.638,faceZone);
    glovePressure=1.-smoothstep(.985,1.71,radius);
    `:`
    float lengthwise=smoothstep(-7.25,-6.91,g.z)*(1.-smoothstep(6.17,6.53,g.z));
    float bore=1.813+.172*smoothstep(4.33,4.59,g.z)+.161*(1.-smoothstep(-6.98,-6.43,g.z));
    float radius=length(g.xy);
    g.xy*=1.+lengthwise*max(0.,bore-radius)/max(.1,radius);
    glovePressure=lengthwise*(1.-smoothstep(bore-.01,bore+.45,radius));
    `}
    transformed=g*.01;
   `);
  s.fragmentShader=vary+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb*=1.-.262*glovePressure;
   ${canvas?`
    vec3 gp=glovePos;
    vec3 f=fract(gp*vec3(97.61,88.35,109.26));
    f+=dot(f,f.yzx+21.76);
    float fibre=fract((f.x+f.y)*f.z);
    float u=(gp.x*.628+gp.y*.842+gp.z*.24)*29.;
    float v=(gp.z*.861-gp.y*.316+gp.x*.41)*31.;
    float mip=1.-smoothstep(1.1,4.27,max(fwidth(u),fwidth(v)));
    float weave=sin(u+.57*sin(v))*sin(v);
    float wear=sin(gp.x*3.81+sin(gp.z*6.9))*cos(gp.y*4.88+sin(gp.z*3.31));
    float lint=sin(u*.36+v*.47)*sin(v*.487-u*.17);
    diffuseColor.rgb*=.943+.134*weave*mip+.094*wear+.164*(fibre-.5)+.061*lint;
    diffuseColor.rgb+=vec3(.016,.011,.008)*max(0.,wear+fibre-1.23);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.039,.051,.057);
    `:`
    totalEmissiveRadiance+=diffuseColor.rgb*.027;
    `}
   `);
 };
 return m
}
export function gloveMaterial(phone=false){
 return contactMaterial(new T.MeshPhongMaterial({color:0x42494a,vertexColors:true,shininess:8,specular:0x101316}),phone,true)
}

// Waxed leather, a narrow bevel along each seam, and worn-through grain on
// exposed fingertips. No canvas data is sampled from outside this game.
export function panelTexture(thumb){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=768;
 const c=canvas.getContext('2d'),rand=textileRandom(thumb?16051:41203);
 const shape=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
 const fill=(x,y,w,h,r,color)=>{shape(x,y,w,h,r);c.fillStyle=color;c.fill()};
 const stitch=(x,y,w,h,r,offset,color,line,dash)=>{
  shape(x+offset,y+offset,w-offset*2,h-offset*2,r-offset);
  c.setLineDash(dash);c.lineWidth=line;c.strokeStyle=color;c.stroke();c.setLineDash([])
 };
 fill(0,0,256,768,1,'#282e2e');
 for(let j=0;j<768;j+=7)for(let i=0;i<256;i+=7){
  const s=i+(j%14)*.42;
  fill(s,j,4,5,1.3,'#161a1c');fill(s+.3,j+.7,3.4,2,.7,'#49504b')
 }
 const edge=(x,y,w,h,r,tint)=>{
  fill(x,y,w,h,r,'#101214');
  fill(x+2,y+2,w-4,h-4,r-2,'#625d51');
  const shade=c.createLinearGradient(x,0,x+w,0);
  for(const [s,v] of [[0,'#222520'],[.19,tint],[.48,'#52544d'],[.74,tint],[1,'#272c2d']])shade.addColorStop(s,v);
  fill(x+5,y+6,w-10,h-12,r-5,shade);
  c.save();shape(x+5,y+6,w-10,h-12,r-5);c.clip();
  const bloom=c.createRadialGradient(x+w*.42,y+54,1,x+w*.42,y+54,w*.51);
  bloom.addColorStop(0,'#aa957241');bloom.addColorStop(1,'#906a4800');
  fill(x,y,w,h,r,bloom);
  for(let i=0;i<10500;i++){
   const tx=x+rand()*w,ty=y+rand()*h;
   c.fillStyle=i%3?'#18151428':'#d8c8a734';c.fillRect(tx,ty,rand()*4.2+1,rand()*1.4+.6)
  }
  for(let i=0;i<120;i++){
   const tx=x+rand()*w,ty=y+rand()*h;
   c.strokeStyle=i%4?'#211e1c27':'#d4b99f3d';c.lineWidth=.43+rand()*1.56;
   c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(tx-9*rand(),ty+9*rand(),tx-6*rand(),ty+18*rand());c.stroke()
  }
  c.restore();
  stitch(x,y,w,h,r,12.4,'#141716',6.1,[10.8,7.3]);
  stitch(x,y,w,h,r,12.1,'#ab9778',3.54,[10.2,7.9]);
  stitch(x,y,w,h,r,18.7,'#211e1da8',1.7,[])
 };
 edge(8,1,240,214,67,'#424542');
 edge(12,236,232,263,37,'#383f3d');
 edge(11,519,234,285,41,'#43433f');
 for(let j=0;j<4;j++){
  const y=266+j*51;
  fill(33,y,190,45,13,'#151919');
  fill(36,y+3,184,34,10,'#303837');
  fill(44,y+6,165,3.7,1.4,'#666655')
 }
 // Shallow staggered dimples follow the contact pad rather than a printed grid.
 for(let j=0;j<8;j++)for(let i=0;i<10;i++){
  const x=43+i*18.1+7.8*(j%2),y=43+j*18.2;
  if(Math.hypot((x-128)/96,(y-106)/87)>1.08)continue;
  fill(x,y+1.9,6.4,7.3,3.1,'#938571a9');
  fill(x,y,6.41,7.4,3,'#252826')
 }
 if(thumb){
  fill(64,593,128,57,10,'#202624');
  for(let i=0;i<3;i++){
   c.fillStyle=i===0?'#b37b48':'#7a776a';c.beginPath();c.moveTo(77+i*36,638);
   c.lineTo(95+i*36,607);c.lineTo(113+i*36,607);c.lineTo(95+i*36,638);c.fill()
  }
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;return texture
}
