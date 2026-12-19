import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from 'three';
const set=(parent,a,x,y,z)=>{parent.add(a);a.position.set(x,y,z);return a};
const group=(...p)=>set(p[0],new T.Group(),...p.slice(1));
const cloth=new T.MeshPhongMaterial({color:0x121919,specular:0x161916,shininess:13});
const fray=new T.MeshPhongMaterial({color:0x28302d,specular:0x222421,shininess:13});
const pale=new T.MeshPhongMaterial({color:0x867662,specular:0x171712,shininess:22});
const black=new T.MeshBasicMaterial({color:0x020203}), eye=new T.MeshBasicMaterial({color:0xc3c7ab});
const ball=new T.SphereGeometry(1,16,13);
function ell(p,m,x,y,z,w,h,d){const o=set(p,new T.Mesh(ball,m),x,y,z);o.scale.set(w,h,d);return o}
function shape(p,m,x,y,z,profile,depth=.72,n=24){
 const points=[],idx=[];
 profile.forEach(([dy,r,shift=0],row)=>{
 for(let i=0;i<n;i++){
 const a=i/n*Math.PI*2,t=r*(1+.046*Math.sin(a*7+row*.38)+.025*Math.sin(a*13+row*.16));
 points.push(t*Math.cos(a),dy,t*depth*Math.sin(a)+shift);
 if(row){const j=(row-1)*n+i,k=(row-1)*n+(i+1)%n;idx.push(j,j+n,k,k,j+n,k+n)}
 }});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals();
 return set(p,new T.Mesh(g,m),x,y,z)
}
export function actor(scene,extra=false){
 const root=group(scene,0,0,0),body=group(root,0,1.07,0),upper=group(body,0,0,0);
 shape(upper,cloth,0,0,0,[[-.38,.31,-.08],[-.32,.307,-.06],[0,.228],[.18,.19],[.35,.233],[.56,.274],[.63,.22],[.71,.084],[.72,.01]],.71);
 const head=group(upper,0,.68,.041);
 const emote=extra?null:mask(head);
 if(extra){ell(head,cloth,0,.134,0,.164,.216,.163);ell(head,black,0,.104,.096,.133,.181,.116)}
 const limbs=[];
 for(const sign of [-1,1]){
 const thigh=group(body,sign*.116,-.04,0),knee=group(thigh,0,-.484,0);
 shape(thigh,cloth,0,0,0,[[-.55,.082],[-.46,.103],[-.33,.1],[-.1,.116],[.04,.122]],.98,14);
 shape(knee,fray,0,0,0,[[-.43,.081],[-.4,.094],[-.23,.081],[-.12,.098],[0,.094],[.05,.077]],.98,14);
 ell(knee,black,0,-.427,.067,.093,.084,.174);
 const arm=group(upper,sign*.249,.55,0),elbow=group(arm,0,-.415,0);
 ell(arm,cloth,0,-.158,0,.09,.273,.099);
 shape(elbow,cloth,0,0,0,[[-.477,.07],[-.4,.077],[-.38,.071],[-.16,.075],[0,.09],[.09,.03]],.97,12);
 ell(elbow,pale,0,-.505,0,.048,.096,.057);
 if(!extra)for(let f=0;f<5;f++){const d=ell(elbow,pale,sign*(f-2)*.017,-.609,.003,.009,.09-.008*Math.abs(f-2),.014);d.rotation.x=-.32}
 limbs.push({sign,thigh,knee,arm,elbow});
 }
 let phase=0;root.visible=false;
 return {root,head,upper,limbs,pose(t,dt,speed,watch,reach=0){
 emote?.(t,reach);phase+=speed*dt*3.65;
 let f=Math.min(1,speed*.42);
 body.position.y=1.05+.043*f*Math.abs(Math.sin(phase));
 upper.rotation.x=.11+.28*f;
 head.rotation.set(-.12-.21*f,.07*Math.sin(t),watch?.58:.18*Math.sin(t*2.1)+.13+(speed>0?.106*Math.sin(Math.floor(t*6)*23):0));
 for(const {sign:s,thigh,knee,arm,elbow} of limbs){
 const swing=s*Math.sin(phase);
 thigh.rotation.x=-swing*.71*f;knee.rotation.x=.06+Math.max(0,-s*Math.cos(phase))*.98*f;
 arm.rotation.z=s*(.12+.06*Math.sin(phase+.4)+.26*reach);
 arm.rotation.x=.13+swing*.76*f-reach*1.17;
 elbow.rotation.x=-.18-f*.73-.29*reach;
 }}}
}

// A hand-shaped, hollow mask with a moving jaw. The same face is used at a distance and in the lunge.
export function mask(head,closeup=false){
 const porcelain=new T.MeshPhongMaterial({color:0xaca896,specular:0x464539,shininess:11,vertexColors:true,side:T.DoubleSide});
 // Stained porcelain, fine fractures and dragged eye makeup in object space.
 porcelain.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 skinPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skinPoint = position;');
  shader.fragmentShader='varying vec3 skinPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=skinPoint.xy;
   float mottled=sin(p.y*343.+sin(p.x*128.))*cos(p.x*291.-sin(p.y*209.));
   float speckle=fract(sin(dot(floor(p*2330.),vec2(52.384,6.913)))*4150.);
   float grain=.93+.12*mottled+.18*speckle;
   float scar=abs(p.x-.016+(.213-p.y)*.17+.0027*sin(p.y*138.)+.0009*cos(p.y*359.));
   float split=abs(p.x-.015-(p.y-.194)*.72+.0028*sin(p.y*129.)+.0007*sin(p.y*547.));
   float mark=(1.-smoothstep(.0001,.00082,min(scar,split)))*smoothstep(.178,.196,p.y);
   float x=abs(p.x)+.0018*sin(p.y*162.)+.0024*cos(p.y*57.);
   float tears=1.-smoothstep(.0004,.0038,min(abs(x-.048),abs(x-.058)));
   float run=tears*smoothstep(.035,.117,p.y)*step(p.y,.149);
   diffuseColor.rgb*=grain*(1.-.89*mark)*(1.-run*vec3(.76,.95,.94));`);
 };
 const bone=new T.MeshPhongMaterial({color:0xaea887,shininess:15});
 const red=new T.MeshPhongMaterial({color:0x340f0c,shininess:33});
 const hair=new T.MeshPhongMaterial({color:0x0b0b0f,specular:0x333536,shininess:30,side:T.DoubleSide});
 const g=new T.SphereGeometry(1,84,68),pos=g.attributes.position,colors=[];
 for(let i=0;i<pos.count;i++){
  let a=pos.getX(i),b=pos.getY(i),z=pos.getZ(i);
  const x=a*(.113+.021*b+.009*Math.sin(b*5)),y=b*.177+.117;
  const hollow=Math.exp(-((Math.abs(x)-.048)**2/.00126+(y-.145)**2/.00072));
  const gape=Math.exp(-(x*x/.0012+(y-.034)**2/.0027));
  const ridge=Math.exp(-((Math.abs(x)-.064)**2/.0005+(y-.091)**2/.0006));
  const stain=Math.exp(-((Math.abs(x)-.047-.004*Math.sin(y*119))**2/.000023))*(y<.14&&y>0?.61:0);
  const lum=.93-hollow*.96-.91*gape-stain+.054*Math.sin(i*631)*Math.sin(i*19)-.35*Math.abs(a);
  colors.push(Math.max(.02,lum),Math.max(.009,lum-stain*.19),Math.max(.01,lum*.91));
  pos.setXYZ(i,x,y,.113+z*.126+(z>0?-.026*hollow-.036*gape+.011*ridge:0))
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 set(head,new T.Mesh(g,porcelain),0,0,0);
 ell(head,hair,0,.131,.038,.157,.219,.143);
 const jaw=group(head,0,.026,.207);
 ell(jaw,red,0,0,-.002,.034,.056,.019);ell(jaw,black,0,-.002,.006,.031,.055,.019);
 ell(head,porcelain.clone(),0,.109,.231,.013,.033,.014).material.vertexColors=false;
 const iris=new T.MeshBasicMaterial({color:0xffe7b7});
 for(const s of [-1,1]){
  ell(head,black,s*.048,.144,.216,.039,.021,.013).rotation.z=s*.13;
  ell(head,red,s*.048,.144,.229,.009,.011,.004);
  ell(head,iris,s*.048,.145,.233,.0036,.0038,.002);
  ell(head,black,s*.008,.085,.239,.004,.003,.002);
  if(closeup)for(let j=-3;j<=3;j++){
   const tooth=ell(jaw,bone,j*.0066,s*(.044-j*j*.0011),.018,.0029,.006+.003*Math.cos(j*27),.004);
   tooth.rotation.z=.18*Math.sin(j*6+s)
  }
 }
 const locks=[];
 for(let j=0;j<(closeup?255:55);j++){
  const side=j%2?-1:1,r=(j*.618)%1,length=.23+.29*r+.041*Math.sin(j*21);
  const inner=j%9===0,base=side*(inner?.012+r*.043:.058+.088*r);
  const pts=[];
  for(let i=0;i<10;i++){
   const k=i/9;
   pts.push(new T.Vector3(base*(.67+.38*Math.sin(k*3.1)+k*.24)+.009*Math.sin(j+k*8),.318-k*length,.144+.079*Math.sin(Math.min(1,k*3)*1.67)-r*.056+(inner?.047:0)+.009*Math.cos(k*9+j)))
  }
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,inner?.00065:.00068+.001*(j%4),4);
  const hairPos=tube.attributes.position;
  for(let ix=0;ix<hairPos.count;ix++){
   const u=Math.floor(ix/5)/12,center=tube.parameters.path.getPointAt(u);
   const pt=new T.Vector3().fromBufferAttribute(hairPos,ix).lerp(center,u*u*.98);
   hairPos.setXYZ(ix,pt.x,pt.y,pt.z)
  }
  locks.push(tube)
 }
 set(head,new T.Mesh(mergeGeometries(locks),hair),0,0,0);locks.forEach(g=>g.dispose());
 return (t,reach)=>{jaw.scale.y=1+reach*.56+.074*Math.sin(t*13);jaw.position.y=.026-.022*reach;iris.color.setHex(Math.sin(t*17)>.965?0x381916:0xfdf7d9)}
}
export function lunge(renderer){
 const room=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.015,5);
 const root=group(room,0,0,0),head=group(root,0,-.125,-.12);
 const emote=mask(head,true);
 ell(root,cloth,0,-.38,-.1,.39,.24,.2);
 const torch=new T.PointLight(0xeaf9e7,.27,1.35,1.6),rim=new T.PointLight(0xda442a,.58,1.7,1.8);
 room.add(torch,rim,new T.AmbientLight(0x6f7c7b,.45));
 return (t,f)=>{
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  const reach=Math.min(1,f*3.6);
  root.position.set(.011*Math.sin(t*99)+.17*(1-reach),-.011+.005*Math.sin(t*78),-.396-1.23*Math.pow(1-reach,2)-Math.max(0,f-.82)*2.5);
  root.rotation.set(-.072+.04*Math.cos(f*26),.15*Math.cos(f*9),.29-.6*f+.043*Math.sin(t*56));
  torch.position.set(-.18,-.08,.04);rim.position.set(.22,.15,-.36);
  emote(t,reach);
  renderer.autoClear=false;renderer.clearDepth();renderer.render(room,cam);renderer.autoClear=true
 }
}
