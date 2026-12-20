import * as T from 'three';
import {Skin,v,pi} from './cast-tools.js';
import {bind,animator} from './cast-rig.js';
import {portrait,eyeCenter} from './cast-face.js';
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

function cloth(restored,overlay,eye,mood,express){
 const m=new T.MeshPhongMaterial({vertexColors:true,specular:0x272626,shininess:18,side:T.DoubleSide});
 m.customProgramCacheKey=()=>overlay?'ink-erase-4':'ink-life-10';
 m.onBeforeCompile=s=>{
  s.uniforms.restored=restored;s.uniforms.castEye=eye;s.uniforms.castMood=mood;s.uniforms.expression=express;
  const share='varying vec3 costumeXYZ;\nvarying float panelCode;\nvarying vec2 flowAt;\nuniform vec4 expression;\n';
  s.vertexShader='attribute float surface;attribute vec2 flow;uniform vec4 castMood;uniform vec4 castEye;\n'+share+s.vertexShader.replace('#include <begin_vertex>',
    `#include <begin_vertex>
     costumeXYZ=position;panelCode=surface;flowAt=flow;
     if((surface==1.||surface==15.||surface==14.||surface==8.)&&position.z>.047){
      float x=abs(position.x);
      float cheek=position.y-1.615;
      float oral=position.y-(1.57731+.00357*castEye.w);
      float mask=smoothstep(.048,.086,position.z);
      float corner=.02472+.00201*castEye.w;
      float pull=exp(-2460.*oral*oral)*smoothstep(.003,corner,x)*(1.-smoothstep(corner,.05,x))*mask;
      float smile=castMood.y+.061*sin(expression.z*2.41)+.074*expression.w;
      smile*=mix(.89,.934,castEye.w)+sign(position.x)*(.087-.164*castEye.w);
      float tension=castMood.x+.61*castMood.z;
      transformed.y+=pull*(.00205*smile-.00152*tension+.00108*expression.w*sign(position.x)*sin(expression.z*6.31));
      float roundVowel=expression.w*(.51+.49*sin(expression.z*12.47));
      transformed.x+=pull*sign(position.x)*(.00153*smile+.00082*tension+.00074*expression.w-.00394*roundVowel);
      transformed.z+=.00117*roundVowel*mask*exp(-2846.*oral*oral-2250.*x*x);
      float rise=exp(-1930.*(cheek*cheek+(x-.041)*(x-.041)))*mask;
      transformed.y+=rise*(.00271*smile-.00129*castMood.x+.00164*expression.w);
      transformed.z+=rise*(.00143*smile+.00061*expression.w);
      float dimple=exp(-13000.*oral*oral-15500.*pow(abs(position.x-.031),2.));
      transformed.z-=dimple*castEye.w*.00135*smile*mask;
      float lift=exp(-4800.*pow(abs(position.y-1.635),2.))*exp(-3700.*pow(abs(x-.032),2.))*mask;
      float lowerLid=exp(-20971.*pow(abs(position.y-1.6372),2.));
      transformed.y+=lift*(.00077*smile+.00039*castMood.z+lowerLid*(.00076*smile+.00051*expression.w));
      float arch=exp(-9221.*pow(abs(position.y-1.6446),2.))*(1.-smoothstep(.035,.052,x))*mask;
      transformed.y+=arch*.00069*castMood.x;
     }`);
  s.fragmentShader=share+'uniform float restored;uniform vec4 castEye;uniform vec4 castMood;\n'+s.fragmentShader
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
      float blink=st.x<0.?expression.x:expression.y;
      float level=1.64285+sign(st.x)*(.0003-.00056*castEye.w);
      vec2 pupil=(st.xy-vec2(sign(st.x)*castEye.z,level)-castEye.xy)*1000.;
      float r=length(pupil),a=atan(pupil.y,pupil.x);
      float melanin=castEye.w;
      float rings=sin(31.*a+sin(a*7.)*6.+r*.21)+sin(a*67.-r*.67);
      vec3 iris=mix(vec3(.038,.021,.013),vec3(.093,.047,.021),melanin)*(.92+.119*rings);
      iris=mix(iris,vec3(.011,.007,.005),smoothstep(4.42,5.47,r));
      float aperture=2.55+.172*melanin+.49*castMood.x-.26*castMood.y+.38*castMood.z;
      iris=mix(vec3(.003,.002,.002),iris,smoothstep(aperture-.18,aperture+.17,r));
      float inner=1.-smoothstep(0.,.348,flowAt.x);
      float outer=smoothstep(.73,1.,flowAt.x);
      vec3 sclera=mix(vec3(.281,.258,.224),vec3(.179,.081,.059),inner*.89+outer*.48);
      float shadow=1.-.721*smoothstep(.367,.993,flowAt.y+blink*.82);
      shadow*=1.-.33*(inner+outer);
      shadow*=.827+.173*smoothstep(0.,.193,flowAt.y);
      diffuseColor.rgb=mix(iris,sclera,smoothstep(5.3,5.81,r-.19*melanin))*shadow;
      vec2 gl=pupil+vec2(1.71,-1.49)+castEye.xy*172.+normalize(vViewPosition).xy*3.;
      gl.y+=.122*gl.x;
      float spot=1.-smoothstep(.178,.986,length(gl*vec2(.96,1.11)));
      float strip=exp(-dot(gl*gl,vec2(.142,3.64)))*.105;
      vec2 small=gl-vec2(3.59,-2.29);
      float fill=exp(-dot(small*small,vec2(3.24,2.91)))*.207;
      float bounce=(1.-smoothstep(-4.,-.39,pupil.y))*(1.-smoothstep(4.44,5.31,r));
      totalEmissiveRadiance+=vec3(.69,.77,.84)*(spot*.83+strip)*shadow;
      totalEmissiveRadiance+=vec3(.93,.61,.391)*(fill+.033*bounce)*shadow;
      totalEmissiveRadiance+=diffuseColor.rgb*.043;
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
    if(panelCode>9.5&&panelCode<10.5){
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
    if(panelCode>10.5&&panelCode<11.5){
      // Shade parallel fibres in the coordinates of each swept lock. Fade
      // them before the strand spacing falls below a screen pixel.
      float comb=flowAt.x*55.+sin(flowAt.y*5.3+flowAt.x*8.41)*1.65;
      float amount=1.-smoothstep(.94,5.04,fwidth(comb));
      float strand=sin(comb)+.56*cos(comb*1.72+flowAt.y*5.);
      float sheen=sin(flowAt.y*3.14);
      float low=sin(flowAt.x*14.+2.1*flowAt.y);
      vec3 fibreAxis=dFdx(vViewPosition)*dFdy(flowAt.x)-dFdy(vViewPosition)*dFdx(flowAt.x);
      fibreAxis*=inversesqrt(max(dot(fibreAxis,fibreAxis),1.e-18));
      float side=abs(dot(fibreAxis,normalize(vViewPosition)));
      float band=1.-smoothstep(.09,.61,abs(side-.29+.077*low));
      diffuseColor.rgb*=.84+.18*sheen+.203*amount*strand+.099*low;
      totalEmissiveRadiance+=diffuseColor.rgb*(.046+.144*band)*sheen*(.95+.19*low);
    }
    if(panelCode>11.5&&panelCode<12.5){
      float centre=sin(flowAt.y*3.14159);
      float bed=cos(flowAt.x*246.-flowAt.y*19.+sin(flowAt.y*3.2)*5.);
      diffuseColor.rgb*=1.-.184*centre+.136*bed;
    }
    if(panelCode>13.5&&panelCode<14.5){
     float wet=.009*max(0.,sin(flowAt.x*3.14159))*pow(max(0.,sin(flowAt.y*3.14159)),9.);
     totalEmissiveRadiance+=vec3(wet,wet*.77,wet*.57);
    }
    if(panelCode>14.5&&panelCode<15.5){
      float h=flowAt.y*3.;
      float u=flowAt.x*2.-1.;
      float folds=sin(187.*u+h*4.93+sin(u*24.));
      float fine=1.-smoothstep(1.7,6.1,fwidth(u)*187.);
      if(h<1.){
       // The strip sits against the moving jaw. Teeth catch only a little
       // reflected light when the mouth opens, never a solid white band.
       float shape=(1.-smoothstep(.39,.789,abs(u)))*smoothstep(.14,.52,expression.w);
       float enamel=smoothstep(.49,.741,h)*shape*(.91-.16*pow(max(0.,cos(u*20.2)),8.));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.28,.204,.156),enamel);
       diffuseColor.rgb+=vec3(.063,.019,.022)*shape*(1.-smoothstep(.09,.52,h));
       totalEmissiveRadiance+=vec3(.026,.018,.011)*enamel;
      }else{
       float layer=fract(h);
       float glow=pow(max(0.,sin(layer*3.14159)),5.)*smoothstep(2.,2.2,h);
       diffuseColor.rgb*=1.+.039*folds*fine;
       totalEmissiveRadiance+=vec3(.004,.003,.002)*glow*(1.+.17*folds*fine);
      }
    }
    if(panelCode>16.5&&panelCode<19.5){
     vec2 uv=flowAt;
     float handPlate=1.-step(17.5,panelCode);
     float keeper=step(18.5,panelCode);
     float seam=handPlate>.5?abs(uv.y-.751):abs(min(uv.y,1.-uv.y)-.148);
     float thread=1.-smoothstep(.014,.065,seam);
     float pitch=mix(7.,24.,handPlate);
     float dash=smoothstep(-.49,.19,sin(6.283*uv.x*pitch));
     float detailScale=1.-smoothstep(.074,.524,fwidth(uv.x)*pitch);
     float rib=.85+.093*sin((uv.y+uv.x*.12)*41.82)+.032*sin(uv.x*84.);
     if(handPlate>.5){
      vec2 palm=st.xy*1000.;
      float notch=abs(fract((palm.x+1.67*sin(.216*palm.y))*.087)-.5);
      float groove=1.-smoothstep(.028,.13,notch);
      float rubbed=smoothstep(.32,.72,uv.y)*(1.-smoothstep(.648,.741,uv.y));
      rib=1.-.36*groove*(1.-smoothstep(.33,.61,uv.y))+.25*rubbed;
     }
     diffuseColor.rgb*=rib+.196*grain;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.211,.152,.089),thread*dash*detailScale*(.56+.21*keeper));
    }
    diffuseColor.rgb*=1.+grain*(.046*skin+.065+.25*cotton)+cotton*(.067*weave*detail+.047*dirt);
    if(cotton>.5 && st.y>1.455 && st.y<1.53 && abs(st.x)<.101 && abs(st.z)<.087){
     float rib=atan(st.x,st.z)*152.;
     float stitch=1.-smoothstep(1.77,4.42,fwidth(rib));
     float band=smoothstep(1.461,1.491,st.y);
     diffuseColor.rgb*=1.+band*stitch*(.087*cos(rib)+.031*sin(2.*rib));
    }
    if(skin>.5){
     float cheek=st.y-1.616;
     float region=max(0.,1.-abs(cheek)*23.)*smoothstep(.046,.091,st.z);
     diffuseColor.rgb+=vec3(.018,-.009,-.006)*region*(.16+.72*castMood.y+.46*castMood.x+.29*dirt);
     diffuseColor.rgb*=1.+.032*dirt+.026*sin(p.x*.35)*sin(.21*p.y)*detail;
     vec2 orbit=vec2(abs(st.x)-castEye.z,st.y-1.6406)*1000.;
     float socket=exp(-dot(orbit*orbit,vec2(.0023,.0071)))*smoothstep(.047,.089,st.z);
     diffuseColor.rgb*=vec3(1.)-socket*vec3(.091,.152,.166);
     float shadow=exp(-abs(st.y-(1.679+.014*castEye.w)) * 61.);
     diffuseColor.rgb*=1.-shadow*smoothstep(.04,.084,st.z)*.096;
     // Pigment is sampled in bind space: pores stay still during speech.
     vec2 uv=vec2(st.x+.24*st.z,st.y)*218.;
     vec2 tile=floor(uv);
     vec3 n=fract(tile.xyx*vec3(.1031,.103,.0973));
     n+=dot(n,n.yzx+33.33);
     n=fract((n.xxy+n.yzz)*n.zyx);
     float radius=length(fract(uv)-(.23+.54*n.xy));
     float marks=(1.-smoothstep(.038,.208,radius))*smoothstep(.53,.87,n.z);
     marks*=region*detail*(.29+.71*smoothstep(.004,.029,abs(st.x)));
     diffuseColor.rgb*=1.-marks*vec3(.12,.18,.197);
     float stubble=(1.-smoothstep(1.547,1.576,st.y))*(1.-castEye.w);
     stubble*=smoothstep(.032,.083,st.z)*smoothstep(1.52,1.539,st.y);
     diffuseColor.rgb*=1.-.094*stubble*detail*smoothstep(.69,.98,seed);
    }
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
    if(glass>.5&&st.y>1.649&&st.z<.146){
     totalEmissiveRadiance+=vec3(.093,.109,.117)*sin(3.14159*flowAt.y);
    }
    totalEmissiveRadiance+=skin*diffuseColor.rgb*vec3(.073,.064,.059);
   `)
   .replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
    specularStrength*=.083+lightMetal*1.83+glass*.93+skin*.061+cotton*.052;
    if(panelCode>10.5&&panelCode<12.5||panelCode>13.5&&panelCode<15.5)specularStrength*=.38;
    if(panelCode>7.5&&panelCode<8.5)specularStrength*=.28;`)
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
 const extras={chest:new T.Group(),screen:{value:0},mood:new T.Vector4(),face:new T.Vector4()};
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
 const rig=bind(root,niu),restored={value:1},extras=lettering(rig,niu,far);
 const eye={value:new T.Vector4(0,0,(eyeCenter(niu)+.125)*.001,niu?1:0)},mood={value:extras.mood},express={value:extras.face};
 const layers=[];
 for(const mask of first?[false,true]:[false]){
  const material=cloth(restored,mask,eye,mood,express);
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
