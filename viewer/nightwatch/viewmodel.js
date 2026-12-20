import {recorder} from './camcorder.js';
import {replyTap} from './phone-replies.js';
import {drawThread,playbackStrip} from './letters.js';
import {gloveMaterial,panelTexture,textileRandom,contactMaterial} from './glove.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const V=(...p)=>new T.Vector3(...p);
function group(parent){const m=new T.Group();parent.add(m);return m}
function add(parent,g,m,x=0,y=0,z=0){
 const a=new T.Mesh(g,m);a.position.set(x,y,z);parent.add(a);return a
}
function surface(color,shine=12,spec=0x292929,map=null){return new T.MeshPhongMaterial({color,specular:spec,shininess:shine,map})}
function solid(c){return new T.MeshBasicMaterial({color:c})}
function box(parent,w,h,d,r,mat,...pos){return add(parent,new RoundedBoxGeometry(w,h,d,r<.08?1:2,r),mat,...pos)}
function tube(parent,r,r2,h,z,mat){
 const a=add(parent,new T.CylinderGeometry(r,r2,h,48,1),mat,0,0,z);a.rotation.x=-Math.PI/2;return a
}
function torus(parent,r,d,z,mat){return add(parent,new T.TorusGeometry(r,d,8,64),mat,0,0,z)}
function surfaceTex(x,y,draw){
 const c=document.createElement('canvas');c.width=x;c.height=y;draw(c.getContext('2d'),x,y);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
}
function leather(c,w,h,seed=412){
 const rand=textileRandom(seed);
 const bitmap=c.createImageData(w,h),pixels=bitmap.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;
  const base=164+33*(rand()-.5)+6*Math.sin(.156*x+Math.cos(.39*y))+5*Math.sin(.79*x-.43*y);
  pixels[i]=base+2;pixels[i+1]=base;pixels[i+2]=base-5;pixels[i+3]=255
 }
 c.putImageData(bitmap,0,0);
 for(let i=0;i<280;i++){
  const x=w*rand(),y=h*rand();
  c.strokeStyle=i%4?'#2119121c':'#ddd1af52';c.lineWidth=.53+.74*rand();
  c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*8,y+3.5*rand());c.stroke()
 }
}
// Gather the sleeve into the cuff with a continuous, non-circular profile.
function outerSleeve(parent,mat){
 const seams=48,steps=27,positions=[],uv=[],triangles=[];
 for(let j=0;j<=steps;j++)for(let i=0;i<=seams;i++){
  const t=j/steps,a=i*Math.PI*2/seams,z=2.69+15.22*t;
  const gather=Math.exp(-3.8*t),wave=.61*Math.sin(a-.48)+.32*Math.cos(3*a+.68);
  const shoulder=3.68+1.66*t+.266*Math.exp(-Math.pow((z-3.72)/.65,2));
  const ridge=.305*Math.sin((z-2.89)*3.36+wave)+.126*Math.sin(5*a-1.3*z);
  const lengthwise=.118*Math.cos(9*a+Math.sin(.64*z)*1.1)+.061*Math.sin(5*a-2.51);
  const r=shoulder+gather*ridge+lengthwise;
  positions.push(r*Math.cos(a),r*Math.sin(a),z+.174*wave);
  uv.push(i/seams*3.25,t*1.85);
  if(i&&j){
   const k=j*(seams+1)+i;
   triangles.push(k-seams-2,k-seams-1,k-1,k-seams-1,k,k-1)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(triangles);g.computeVertexNormals();add(parent,g,mat)
}
function cuffStitch(parent,mat){
 const n=68,rows=2,geo=new T.BoxGeometry(.202,.033,.039);
 const thread=new T.InstancedMesh(geo,mat,n*rows),guide=new T.Object3D();
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
  const a=i*Math.PI*2/n,r=j?3.65:3.576;
  guide.position.set(r*Math.cos(a),r*Math.sin(a),j?2.245:.802);
  guide.rotation.set(.025,Math.sin(i*4.3)*.062,a+Math.PI/2);
  guide.updateMatrix();thread.setMatrixAt(n*j+i,guide.matrix)
 }
 parent.add(thread)
}
// Sew the thumb gusset into the cuff behind the phone. Its inner edge runs
// outside the bumper, so the fabric cannot cover the display during a tap.
function thumbGusset(left,fabric,thread){
 const rows=[
  [-7.25,-5.83,-.48,1.86],[-6.94,-5.98,-.46,1.8],[-6.6,-6.04,-.43,1.69],
  [-6.28,-6,-.38,1.59],[-5.94,-5.95,-.35,1.42],[-5.56,-5.926,-.32,1.29],
  [-5.31,-5.88,-.36,1.24],[-5.09,-5.92,-.41,1.26],[-4.79,-5.98,-.43,1.23],
  [-4.45,-5.93,-.49,1.19],[-4.08,-5.82,-.51,1.21],[-3.78,-5.67,-.52,1.19]
 ];
 const pts=[],uv=[],ix=[],line=[],n=13;
 for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++){
  const u=i/n,[y,l,z,r]=rows[j];
  const x=l+(-4.038-l)*u,bend=.117*Math.sin(4.1*u+j*.69);
  const front=z+r*Math.sin(Math.PI*(.97*u+.021))**.57;
  pts.push(x,y+bend,front);uv.push(u*.52,j*.053);
  if(i===4)line.push(V(x,y+bend,front+.01));
  const k=j*(n+1)+i;if(i&&j)ix.push(k-n-2,k-n-1,k-1,k-n-1,k,k-1)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const cloth=surface(0x535e5f,8,0x111616,fabric);cloth.side=T.DoubleSide;add(left,g,cloth);
 const seam=new T.CatmullRomCurve3(line);
 add(left,new T.TubeGeometry(seam,18,.038,5,false),surface(0x1e2424,8,0x090909));
 const tacking=new T.InstancedMesh(new T.BoxGeometry(.037,.117,.024),thread,11);
 const needle=new T.Object3D();
 for(let i=0;i<11;i++){
  const t=.04+i*.087;needle.position.copy(seam.getPoint(t));needle.position.z+=.043;
  needle.quaternion.setFromUnitVectors(V(0,1,0),seam.getTangent(t));
  needle.updateMatrix();tacking.setMatrixAt(i,needle.matrix)
 }
 left.add(tacking)
}
export async function viewmodel(renderer,bytes){
 const model=await new GLTFLoader().parseAsync(bytes,'');
 const watchLabel=surfaceTex(384,256,()=>{});
 let lastClock;
 function updateWatch(time,chapter){
   const key=time+'-'+chapter;
   if(!time||key===lastClock)return;
   lastClock=key;
   const c=watchLabel.image.getContext('2d');
   c.fillStyle='#0b1919';c.fillRect(0,0,384,256);
   for(let y=0;y<256;y+=6){c.fillStyle='#739d8611';c.fillRect(0,y,384,2)}
   c.fillStyle='#9cb59f';c.font='bold 31px Consolas';c.fillText('NIGHT  /  0'+chapter,30,47);
   c.fillStyle='#cb8b52';c.fillRect(312,26,33,18);
   c.fillStyle='#c0e3c9';c.font='bold 118px Consolas';c.fillText(time,29,174,327);
   c.fillStyle='#91b8a0';for(let i=0;i<13;i++)c.fillRect(29+i*25,205,18,8);
   watchLabel.needsUpdate=true
 }
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.35,110);
 scene.add(new T.HemisphereLight(0xc0dae3,0x594037,1.06));
 const rim=new T.DirectionalLight(0x9ad9ed,3.05);rim.position.set(3,6,-6);scene.add(rim);
 const fill=new T.DirectionalLight(0xffd4aa,1.12);fill.position.set(-4,4,1);scene.add(fill);
 const backlight=new T.PointLight(0xb1e4da,10,16,1.5);scene.add(backlight);
 const right=group(scene),left=group(scene);
 const cufftex=surfaceTex(256,256,(c,w,h)=>{leather(c,w,h);for(let i=0;i<256;i+=4){c.fillStyle='#0b1113aa';c.fillRect(i,0,2,256)}});
 const fabric=surfaceTex(256,256,leather);
 const cloth=surface(0x3c4d50,7,0x0d1011,fabric);
 const thread=surface(0x988261);const knit=surface(0x404442,8,0x121514,cufftex);
 const steel=surface(0x5c6868,26,0x555e5e),black=surface(0x151c20,16,0x292a28);
 const metalGray=surface(0x434946,25,0x535551);const groove=surface(0x0c0d0e,9,0x151719);
 function anatomy(obj,k,wrist,forearm){
 const sleeve=group(obj);sleeve.position.copy(wrist);sleeve.quaternion.setFromUnitVectors(V(0,0,1),forearm.normalize());
 tube(sleeve,3.19,3.65,3.6,1.8,knit);torus(sleeve,3.16,.135,.09,knit);
 outerSleeve(sleeve,cloth);
 torus(sleeve,3.73,.131,2.86,knit);
 {
 tube(sleeve,3.54,3.64,1.98,1.52,surface(0x433f39,14,0x242423,fabric));
 cuffStitch(sleeve,thread);
 for(let i=0;i<2;i++)torus(sleeve,3.53+i*.1,.067,.55+i*1.91,groove);
 const watch=group(sleeve);watch.position.set(-1.78,3.13,1.54);watch.rotation.z=.507;if(k==='left'){watch.visible=false;const clip=group(sleeve);clip.rotation.z=-1.32;box(clip,2.9,.39,1.81,.18,metalGray,0,3.48,1.6);box(clip,2.48,.26,1.39,.11,knit,0,3.72,1.6);for(let i=-1;i<=1;i++)box(clip,.21,.07,.74,.03,metalGray,i*.54,3.87,1.59)};
 box(watch,3.25,.67,2.81,.26,steel,0,0,0);
 box(watch,3.08,.61,2.63,.22,black,0,.18,0);
 box(watch,2.84,.061,2.12,.091,metalGray,0,.486,0);
 for(const x of [-1.34,1.34])for(const z of [-1.112,1.112]){
 const screw=add(watch,new T.CylinderGeometry(.095,.095,.06,12),steel,x,.48,z);
 box(watch,.128,.01,.023,.004,groove,x,.513,z)
 }
  const face=add(watch,new T.PlaneGeometry(2.68,1.94),new T.MeshBasicMaterial({map:watchLabel}),0,.529);face.rotation.x=-Math.PI/2;
 }
 }
 anatomy(right,'right',V(5.46,-.68,5.01),V(.55,-.62,1));
 anatomy(left,'left',V(-3.87,-7.23,-.68),V(-.53,-1,.56));
 thumbGusset(left,fabric,thread);
 const gripmap=surfaceTex(512,256,(c,w,h)=>{
 leather(c,w,h);
 for(let i=-260;i<800;i+=9){for(let s of [1,-1]){
 c.strokeStyle='#181719ab';c.lineWidth=3;c.beginPath();c.moveTo(i,0);c.lineTo(i+s*h,h);c.stroke()}}
 });
 const grip=surface(0x525a5c,14,0x26292a,gripmap);grip.bumpMap=gripmap;grip.bumpScale=.0023;
 // Contact occlusion on the milled barrel in grip-local centimetres.
 grip.onBeforeCompile=s=>{
  const shared='varying vec3 barrelPos;\n';
  s.vertexShader=shared+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbarrelPos=position*100.;');
  s.fragmentShader=shared+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float z=barrelPos.z;
   float fingers=1.-smoothstep(-1.2,-.24,barrelPos.y);
   float wrap=smoothstep(-4.85,-3.41,z)*(1.-smoothstep(3.37,4.22,z));
   float thumb=smoothstep(.62,1.83,barrelPos.y)*smoothstep(-5.91,-4.13,z);
   float groove=.846+.154*cos((z+1.06)*2.99);
   diffuseColor.rgb*=1.-wrap*groove*.53*fingers-.41*thumb;
  `);
 };
 const patina=surfaceTex(1024,512,(c,w,h)=>{
 const rand=textileRandom(286);leather(c,w,h,68);
 for(let j=0;j<470;j++){
 const x=rand()*w,y=rand()*h;
 c.strokeStyle=j%4?'#e0d5b859':'#12171484'; c.lineWidth=.5+rand()*2;
 c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*50,y+rand()*13-6);c.stroke()
 }
 });
 const metal=surface(0x3c494c,26,0x414c4b,patina);metal.bumpMap=patina;metal.bumpScale=.0006;
 const pads=[panelTexture(false),panelTexture(true)];
 const panel=(map,phone)=>contactMaterial(new T.MeshPhongMaterial({
  map,vertexColors:true,specular:0x242422,shininess:15,bumpMap:map,bumpScale:.00077,side:T.DoubleSide
 }),phone);
 function mount(name,parent,prefix){
 const phone=prefix==='L';
 const materials={Canvas:gloveMaterial(phone),ThumbPad:panel(pads[1],phone),Reinforced:panel(pads[0],phone),
  WaxedThread:contactMaterial(surface(0xbda379,5,0x191918),phone),
  Impact:contactMaterial(surface(0x484d47,11,0x2d2e2b),phone),
  Rubber:black,Gunmetal:metal,Steel:steel,Brass:surface(0x765330,23,0x6d6147),Grip:grip,Glass:groove};
 const root=model.scene.getObjectByName(name);
 parent.add(root);root.position.set(0,0,0);root.scale.setScalar(100);
 root.traverse(m=>{
 if(!m.isMesh)return;
 if(!materials[m.material.name])throw new Error('Unknown grip material '+m.material.name);
 m.material=materials[m.material.name];
 if(m.isSkinnedMesh)m.frustumCulled=false
 });
 const mixer=new T.AnimationMixer(root);
 const clip=model.animations.find(c=>c.name===prefix+'_Bones');
 const action=mixer.clipAction(clip);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;
 return {play:()=>action.reset().play(),advance(dt){mixer.update(dt);return action.time/clip.duration}}
 }
 const click=mount('RightGrip',right,'R'),unlock=mount('LeftGrip',left,'L');
 const fins=new T.InstancedMesh(new RoundedBoxGeometry(.31,.17,1.63,1,.065),black,18);
 const fin=new T.Object3D();
 for(let i=0;i<18;i++){
  const a=i*Math.PI/9;
  fin.position.set(-3.21*Math.sin(a),3.21*Math.cos(a),-13.55);
  fin.rotation.z=a;fin.updateMatrix();fins.setMatrixAt(i,fin.matrix)
 }
 right.add(fins);
 const switchMount=group(right);switchMount.position.set(-.58,1.84,-5.33);switchMount.rotation.z=.29;
 box(switchMount,1.52,.64,2.07,.29,metal);
 const button=group(switchMount);
 box(button,1.07,.37,1.67,.15,groove,0,.34,0);
 for(let i=0;i<3;i++)box(button,.62,.066,.063,.02,metalGray,0,.53,i*.17-.05);
 const led=solid(0x98f7b2);box(button,.55,.09,.14,.03,led,0,.54,-.42);
 const edgeMat=solid(0xffe1a6);
 torus(right,3.172,.047,-14.809,edgeMat);
 torus(right,3.155,.043,-14.84,metalGray);
 // Fold the cord through the tail lug and keep both roots tied to the cap.
 const pivot=group(right);pivot.position.set(-.99,-1.56,6.075);
 box(pivot,.81,.54,.34,.114,metal,-.024,-.052,.133);
 const eye=torus(pivot,.198,.061,.291,metalGray);eye.position.y=-.114;
 const cord=group(pivot),braid=surface(0x373b39,8,0x161d1d,cufftex);
 const lanyard=new T.CatmullRomCurve3([V(-.112,-.125,.264),V(-.278,-.59,.41),
  V(-.421,-1.34,.48),V(-.807,-3.07,.58),V(-.718,-4.55,.56),
  V(-.186,-4.84,.559),V(.306,-4.016,.527),V(.217,-2.54,.501),
  V(-.113,-1.36,.452),V(-.123,-.611,.414),V(.104,-.132,.273)]);
 add(cord,new T.TubeGeometry(lanyard,44,.088,7,false),braid);
 box(cord,.542,.688,.257,.087,black,-.222,-.906,.422).rotation.z=-.131;
 box(cord,.546,.139,.261,.042,metalGray,-.213,-.808,.424).rotation.z=-.131;
 // Phone shell and screen sit between the thumb and the curled fingers.
 for(const x of [-3.96,3.96]){
 for(const y of [-6.41,6.41]){
 box(left,.18,1.55,1,.08,black,x,y,-.12);
 for(let j=-2;j<3;j++)box(left,.205,.081,.9,.04,metalGray,x,y+j*.23,-.09)
 }}
 for(let i=-4;i<=4;i++)box(left,.091,.067,.019,.027,groove,i*.146,7.67,.683);
  box(left,.21,1.77,.39,.08,steel,3.99,2.6,-.04);
 box(left,.19,2.08,.28,.08,steel,-4,3.15,-.02);
 const screen=surfaceTex(640,1280,()=>{});screen.generateMipmaps=true;
 screen.wrapS=screen.wrapT=T.ClampToEdgeWrapping;
 screen.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 // Do not let trilinear filtering erase the thin strokes in Chinese text.
 screen.minFilter=T.LinearMipmapLinearFilter;
 const ctx=screen.image.getContext('2d');
 const thumbShade={value:0};
 const panelMaterial=new T.MeshBasicMaterial({map:screen});
 panelMaterial.customProgramCacheKey=()=>'phone-text-2';
 panelMaterial.onBeforeCompile=shader=>{
  shader.uniforms.thumbShade=thumbShade;
  shader.fragmentShader='uniform float thumbShade;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    diffuseColor *= texture2D( map, vMapUv, -.55 );
    vec2 p=(vMapUv-.5)*vec2(7.35,14.7);
    float shade=1.-smoothstep(.84,1.47,length(p-vec2(-3.71+thumbShade,1.09)));
    vec4 gap=abs(vec4(p.y)-vec4(3.29,.84,-1.27,-3.39));
    float nearTip=min(min(gap.x,gap.y),min(gap.z,gap.w));
    float edge=smoothstep(2.64,3.62,p.x)*(1.-smoothstep(.47,1.21,nearTip));
    diffuseColor.rgb*=1.-.194*shade-.23*edge;
  `)
 };
 const phoneDisplay=add(left,new T.PlaneGeometry(7.35,14.7),panelMaterial,0,0,.66);
 const tap=new T.Raycaster(),point=new T.Vector2();
 let activeChat=null;
 function phoneHit(x,y,page){
  if(!left.visible)return null;
  tap.setFromCamera(point.set(x/innerWidth*2-1,1-y/innerHeight*2),cam);
  const hit=tap.intersectObject(phoneDisplay,false)[0];
  if(!hit)return null;
  const px=hit.uv.x*640,py=(1-hit.uv.y)*1280;
  if(page===1&&activeChat){
   if(activeChat.recording&&py>=707&&py<=1081)return 'message';
   const action=replyTap(px,py,activeChat.replay&&!activeChat.offer);
   if(action==='message'&&activeChat.replay)return action;
   if(action?.startsWith('reply')&&activeChat.offer)return action
  }
  if(page===1&&py>=146&&py<285)return 'repeat';
  if(py>1161)return px<321?'repeat':'flip';
  if(py<162&&px<110)return null;
  return 'read'
 }
 box(left,1.58,.096,.06,.045,steel,0,7.66,.654);
 const lens=add(left,new T.CircleGeometry(.102,24),steel,1.3,7.66,.651);
 add(left,new T.CircleGeometry(.077,24),black,1.3,7.66,.655);
 let oldPage='';
 function page(data){
 activeChat=data.history?data:null;
 const {heading,lines,tag,photo,time,percent}=data;
 const playback=data.clip?[data.clip.group,data.clip.played,Number(data.clip.lit)].join('-'):'';
 const key=data.film?'film'+data.frame+data.number+data.status:(data.history?'chat'+(data.pin||'')+data.rev+'_'+data.offset:heading+lines.join('')+tag+time+percent)+(data.radar?Math.floor(performance.now()/160):'')+'|'+Number(data.large)+'|'+playback+'|'+time+'|'+percent+'|'+(data.interaction||'')+'|'+(data.recording?.frame??'-');
 if(oldPage===key)return;oldPage=key;
 const c=ctx;
 if(data.history){drawThread(c,data);screen.needsUpdate=true;return}
 const grad=c.createLinearGradient(0,0,540,1280);grad.addColorStop(0,'#293735');grad.addColorStop(1,'#091210');c.fillStyle=grad;c.fillRect(0,0,640,1280);
 const text=(s,y,size,color='#d0dbcc',x=48,width=550)=>{c.font='bold '+size+'px "Microsoft YaHei",sans-serif';c.fillStyle=color;c.fillText(s,x,y,width)};
 text(time,63,32);text(percent+'%',63,29,'#ccdfcb',487);
 c.strokeStyle='#98ac99';c.lineWidth=3;c.strokeRect(562,39,39,21);c.fillStyle='#cfdabe';c.fillRect(566,43,Math.max(1,percent*.30),13);
 if(data.film){
  // The view is the rendered virtual corridor, sampled before the hand overlay.
  const src=renderer.domElement,w=src.width,h=src.height;
  const sh=Math.min(h*.86,w*1.33),sw=sh*536/730;
  const col=data.ready?'#c8ffc4':'#ffb999';
  text('●  REC     /     CAM  03',150,31,'#efa38b');
  text('0'+data.number,154,42,col,513);
  // Reuse a single live frame until the shutter saves it to this run's chat.
  const plate=data.plate;
  if(plate.width!==536){plate.width=536;plate.height=730}
  const a=plate.getContext('2d');
  a.drawImage(src,(w-sw)/2,(h-sh)/2,sw,sh,0,0,536,730);
  a.save();a.globalCompositeOperation='screen';a.globalAlpha=.35;
  a.drawImage(plate,0,0);a.restore();
  c.drawImage(plate,52,207);
  c.fillStyle='#61dfbc12';c.fillRect(52,207,536,730);
  for(let y=207;y<937;y+=6){c.fillStyle='#02131024';c.fillRect(52,y,536,1)}
  c.strokeStyle='#b4d1b586';c.lineWidth=2;c.strokeRect(52,207,536,730);
  c.strokeStyle=col;c.lineWidth=5;
  for(const dx of [-1,1])for(const dy of [-1,1]){
   const x=320+dx*116,y=572+dy*122;
   c.beginPath();c.moveTo(x-dx*35,y);c.lineTo(x,y);c.lineTo(x,y-dy*35);c.stroke()
  }
  text(data.distance+' m',900,30,col,84);
  c.textAlign='center';text(data.status,1016,37,col,320);
  c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.arc(320,1126,50,0,Math.PI*2);c.stroke();
  c.fillStyle=data.ready?col:'#abb8ae';c.beginPath();c.arc(320,1126,39,0,Math.PI*2);c.fill();
  c.textAlign='left';c.fillStyle='#819588';c.fillRect(219,1240,202,6);
  screen.needsUpdate=true;return
 }
 text(tag,150,30,'#e7a688');
 if(data.clip)playbackStrip(c,data.clip);
 else text(heading,231,48,'#f2f2da');
 c.fillStyle='#94aa9f5c';c.fillRect(42,267,555,2);
 let y=341;
 if(photo){c.drawImage(photo,79,302,493,278);y+=315}
 for(const s of lines){text(s.replace(/^!/,''),y,data.large?43:38,s.startsWith('!')?'#ffad96':'#dae3de',88,477);y+=65}
 if(data.radar){
 const {x,z,fx,fz,yaw}=data.radar;
 c.save();c.beginPath();c.rect(54,808,532,310);c.clip();c.fillStyle='#101c1a';c.fillRect(54,808,532,310);
 c.translate(320,955);c.strokeStyle='#36433f';c.lineWidth=1;
 for(let j=-7;j<=7;j++){c.beginPath();c.moveTo(-270,j*42);c.lineTo(270,j*42);c.moveTo(j*42,-160);c.lineTo(j*42,180);c.stroke()}
 c.rotate(yaw);
 const px=fx-x,pz=fz-z,k=Math.min(11,128/(Math.hypot(px,pz)||1));
 c.beginPath();c.arc(px*k,pz*k,13,0,Math.PI*2);c.fillStyle='#fa6349';c.fill();
 c.restore();c.fillStyle='#c5eed3';c.beginPath();c.moveTo(320,926);c.lineTo(303,972);c.lineTo(320,965);c.lineTo(337,972);c.fill();
 text('附近设备　'+Math.round(Math.hypot(px,pz))+' m',1101,26,'#ee947f',71);
 }
 const next=data.hasCamera?'相机':'聊天';
 text((data.mobile?'点「重听」':'R 重听敲门声')+'       '+(data.mobile?'':'Tab ')+next+'  ›',1202,29,'#b9d6ce',86,477);
 c.fillStyle='#819588';c.fillRect(219,1240,202,6);
 for(let i=0;i<3;i++){
 c.beginPath();c.moveTo(1,1201);c.lineTo(42+i*17,1101+i*24);c.lineTo(69+i*29,1088+i*36);c.lineTo(110+i*71,926+i*111);c.strokeStyle='#d5dedc52';c.lineWidth=1.5;c.stroke()
 }
 for(let i=0;i<1280;i+=5){c.fillStyle='#05110e16';c.fillRect(0,i,640,1)}
 screen.needsUpdate=true
 }
 let align,prevShot;
 let lift=0,lagX=0,lagY=0,prevLight,prevPhone=false;
 renderHands.prepare=()=>renderer.compileAsync?.(right,cam,scene);
 return renderHands;
 function renderHands(state,t,dt){
 const {phone,light,walking,running,sway,pace,lookX,lookY}=state;
 updateWatch(state.time,state.chapter||(state.dorm?2:1));
 if(phone&&!prevPhone)oldPage='';
 state.phoneHit=phone?phoneHit:null;
 if(phone)page(phone);
 if(!prevPhone&&phone)unlock.play();
 if(state.reel&&prevShot!==undefined&&state.shots>prevShot)click.play();
 prevShot=state.reel?state.shots:undefined;
 if(prevLight!==undefined&&!phone&&state.switchOn!==prevLight)click.play();
 prevLight=state.switchOn;prevPhone=!!phone;
 thumbShade.value=.96*Math.sin(Math.PI*unlock.advance(dt*1.35));
 const press=click.advance(dt);
 button.position.y=-.14*Math.sin(Math.PI*press);

 lift+=(Number(!!phone)-lift)*(1-Math.exp(-dt*15));
 const ratio=cam.aspect=innerWidth/innerHeight;
 cam.fov=ratio<.8?Math.min(94,55/ratio):52;cam.updateProjectionMatrix();
 const vertical=ratio<.82;
 const bx=state.steady?0:Math.sin(pace*2.1)*walking,by=state.steady?0:Math.cos(pace*4.2)*walking;
 const breath=state.steady?0:.13*Math.sin(t*2.2)+sway*Math.sin(t*13)*.18;
 lagX=T.MathUtils.lerp(lagX,T.MathUtils.clamp(lookX,-1,1),dt*9);lagY=T.MathUtils.lerp(lagY,T.MathUtils.clamp(lookY,-1,1),dt*9);
 const x=vertical?7.64:Math.min(21,9.55*ratio);
 right.position.set(x+bx*.96+lagX*1.55+lift*5,-11.37+breath+by*.56-lift*10-running*2.3-lagY,-39.6+bx*.83);
 right.rotation.set(.18+.023*Math.sin(Math.PI*press)+by*.029+lagY*.048-running*.24,.39+lagX*.09+bx*.027,.24-.1*running+bx*.043);
 right.visible=lift<.98;left.visible=lift>.012;
 // Keep the phone at a consistent readable fraction across portrait, narrow
 // tablets and wide desktop views. Leave room for the virtual thumb and HUD.
 const readSize=phone?.large&&!phone.film?1:0;
 const portraitDepth=Math.max(12.6,7.35/(2*Math.tan(cam.fov*Math.PI/360)*ratio*.67)+.76);
 const depth=vertical?Math.max(portraitDepth,13.9-readSize*.85):21.7-readSize*1.25;
 left.position.set((vertical?0:-.75)-(1-lift)*9+bx*.14,1.06-(1-lift)*26+breath*.19+by*.065,-depth-(1-lift)*5);
 left.rotation.set(-.036-.56*(1-lift),.069+.22*(1-lift)+lagX*.055,.024+.24*(1-lift)+(state.steady?0:sway*.009));
 backlight.position.copy(left.position).add(V(0,0,4));backlight.intensity=lift*36;
 cord.rotation.z=state.steady?-.051:-.056+.124*bx-.104*lagX+.037*Math.sin(t*2.21);
 cord.rotation.x=state.steady?0:.063*by+.07*lagY;
 led.color.setHex(light?0x98fac0:0x672112);edgeMat.color.setHex(light?0xd4bd8a:0x171918);
 fill.intensity=light?1.41:.91;
 if(state.reel)align??=recorder(right);
 if(align){
  const holding=align(state,t,dt,cam,right);
  renderHands.thirdTail=holding&&state.chapter===3?state.reel:null;
  if(!holding&&state.reel&&state.card?.hideHands)return;
  if(holding){
   fill.intensity=1.36;
   backlight.position.copy(right.position).add(V(-6,5,12));backlight.intensity=7
  }
 }
 renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,cam);renderer.autoClear=true
 }
}
