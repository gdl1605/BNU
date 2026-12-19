import {setupDuel} from './duel.js';
import * as THREE from 'three';
import mapData from '../../reference/v2/places.json' with {type:'json'};
import {ROUTE,LANES,sampleRoute,random} from './core.mjs';

const $=id=>document.getElementById(id);
const canvas=$('scene');
let renderer;
try { renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'}); }
catch(error){$('load-note').textContent='此浏览器未能启用 WebGL，请使用支持三维图形的浏览器。';for(const b of document.querySelectorAll('main button'))b.disabled=true;throw error;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.25));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
const scene=new THREE.Scene();scene.background=new THREE.Color('#a8d7e4');scene.fog=new THREE.Fog('#a8d7e4',55,175);
const camera=new THREE.PerspectiveCamera(55,1,.1,340);
const hemi=new THREE.HemisphereLight('#fff8e7','#819dae',2.15);scene.add(hemi);
const sun=new THREE.DirectionalLight('#ffe3b3',3.3);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
Object.assign(sun.shadow.camera,{left:-38,right:38,top:45,bottom:-32,near:1,far:150});sun.shadow.normalBias=.08;sun.shadow.bias=-.0003;scene.add(sun,sun.target);
const fill=new THREE.DirectionalLight('#d6e8ed',.8);fill.position.set(20,25,40);scene.add(fill);
const V=THREE.Vector3;
const materials={};
function mat(color,extra={}){const key=color+JSON.stringify(extra);return materials[key]??=new THREE.MeshStandardMaterial({color,roughness:.86,...extra});}
const boxGeo=new THREE.BoxGeometry(1,1,1), cylinderGeo=new THREE.CylinderGeometry(1,1,1,10), sphereGeo=new THREE.SphereGeometry(1,12,8);
function box(w,h,d,color,x=0,y=0,z=0,parent=scene,extra={}){const o=new THREE.Mesh(boxGeo,mat(color,extra));o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function cylinder(r,h,color,x=0,y=0,z=0,parent=scene){const o=new THREE.Mesh(cylinderGeo,mat(color));o.scale.set(r,h,r);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function sphere(r,color,x,y,z,parent=scene,scale=[1,1,1]){const o=new THREE.Mesh(sphereGeo,mat(color));o.scale.set(r*scale[0],r*scale[1],r*scale[2]);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
const ground=box(2400,.2,2200,'#a9ba8a',-250,-.2,-350);ground.castShadow=false;
const rng=random(284);
const boxBatches={};
function batch(w,h,d,color,x,y,z,kind='solid',rotation=0){(boxBatches[kind]??=[]).push({w,h,d,color,x,y,z,rotation});}
function flushBoxes(){
  const dummy=new THREE.Object3D();
  for(const [kind,items] of Object.entries(boxBatches)){
    const material=new THREE.MeshStandardMaterial({color:'white',roughness:kind==='window'?.38:.9,metalness:kind==='window'?.15:0});
    const mesh=new THREE.InstancedMesh(boxGeo,material,items.length);
    for(let i=0;i<items.length;i++){const p=items[i];dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.w,p.h,p.d);dummy.rotation.set(0,p.rotation,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new THREE.Color(p.color));}
    mesh.castShadow=kind!=='road'&&kind!=='window';mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);
  }
}
const palette=['#d4b99b','#d5c4a5','#bd9f83','#dcc5a3','#c6b99d'];
function building(x,y,w,d,name,index){
  if(w<9||d<9)return;
  const floors=3+(index%4),h=floors*3.2,facade=palette[index%palette.length];
  batch(w,h,d,facade,x,h/2,-y,'building');
  batch(w+.7,.65,d+.7,'#805950',x,h+.1,-y,'roof');
  batch(w+.9,.22,d+.9,'#efe0bf',x,h-.6,-y,'trim');
  batch(w+.4,.5,d+.4,'#847461',x,.25,-y,'trim');
  for(let level=0;level<floors;level++){
    const wy=2+level*3.2;
    for(let xx=-w/2+2;xx<w/2-1;xx+=3.6){
      for(const side of [-1,1]){batch(1.25,1.55,.14,'#546c6b',x+xx,wy,-y+side*(d/2+.07),'window');batch(1.6,.15,.35,'#eadbbd',x+xx,wy-.9,-y+side*(d/2+.15),'trim');}
    }
    for(let zz=-d/2+2;zz<d/2-1;zz+=4.2)for(const side of [-1,1])batch(.14,1.55,1.1,'#536c6c',x+side*(w/2+.07),wy,-y+zz,'window');
  }
  batch(2.8,2.6,.2,'#354f48',x,1.3,-y+d/2+.13,'window');
  if(index%4===0){batch(4.2,.25,2,'#95634b',x,2.85,-y+d/2+1,'roof');batch(3.9,.3,1.8,'#bdac91',x,.08,-y+d/2+.8,'trim');}
}
for(let i=0;i<mapData.length;i++){
  const [id,name,x,y,w,d]=mapData[i];
  if(id.startsWith('wing-'))building(x,y,w,d,name,i);
  if(id.startsWith('road-')){
    batch(Math.max(6,w),.07,Math.max(6,d),'#78817d',x,-.045,-y,'road');
    if(w>d){batch(w,.1,.65,'#d7cbb5',x,-.045,-y-d/2-.4,'road');batch(w,.1,.65,'#d7cbb5',x,-.045,-y+d/2+.4,'road');}
    else{batch(.65,.1,d,'#d7cbb5',x-w/2-.4,-.045,-y,'road');batch(.65,.1,d,'#d7cbb5',x+w/2+.4,-.045,-y,'road');}
  }
}
if(!mapData.length){for(let i=0;i<18;i++)building(-435+i*18,46,14,24,'宿舍',i);}
building(0,290,104,83,'图书馆',5);building(0,145,104,40,'前主楼',8);
// A readable interpretation of the library's entrance and the campus clock tower.
for(let i=-3;i<=3;i++)batch(2.4,17,2.2,'#e7d7b6',i*9,8.5,-246.6,'trim');
batch(72,1.5,5,'#e3ceb1',0,19,-247,'trim');batch(32,25,25,'#d3c1a1',0,12.5,-290,'building');
batch(34,2,27,'#886858',0,25.5,-290,'roof');
function ribbon(width,height,color){
  const vertices=[],indices=[],steps=Math.ceil(ROUTE.length/1.5);
  for(let i=0;i<=steps;i++){const p=sampleRoute(i/steps*ROUTE.length);for(const side of [-1,1])vertices.push(p.x+p.dy*width/2*side,height,-p.y+p.dx*width/2*side);}
  for(let i=0;i<steps;i++){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,mat(color,{side:THREE.DoubleSide}));mesh.receiveShadow=true;scene.add(mesh);
}
ribbon(11.7,.025,'#d1c8ab');ribbon(8.4,.05,'#46555e');
for(let d=2;d<ROUTE.length;d+=4.8){const p=sampleRoute(d),angle=Math.atan2(p.dx,-p.dy);for(const lane of [-.5,.5])batch(.09,.018,1.8,'#f3e8be',p.x+p.dy*LANES*lane,.075,-p.y+p.dx*LANES*lane,'marking',angle);}
// Painted kerbs edge the game route, including the hairpins.
for(let d=1;d<ROUTE.length;d+=2){
  const p=sampleRoute(d);
  for(const off of [-4.14,4.14])batch(.18,.09,2.04,d%4<2?'#f3e5b8':'#e2744c',p.x+p.dy*off,.08,-p.y+p.dx*off,'marking',Math.atan2(-p.dx,p.dy));
}
const treeCrowns=[];
for(let d=2;d<ROUTE.length;d+=12.5){const p=sampleRoute(d);for(const side of [-1,1]){
  const off=side*(7.1+rng()*1.7),x=p.x+p.dy*off,z=-p.y+p.dx*off;
  const h=4+rng()*1.6;treeCrowns.push({x,z,h});
  batch(.3,h,.3,'#766448',x,h/2,z,'trunk');
  if(d%25<13){batch(1.4,.22,.5,'#8e6a48',x+p.dy*.5,.7,z+p.dx*.5,'bench');batch(.12,.7,.4,'#42574a',x,.35,z,'bench');}
}}
const treeDummy=new THREE.Object3D(),leafGeo=new THREE.IcosahedronGeometry(1,1);
const leafMesh=new THREE.InstancedMesh(leafGeo,mat('#ffffff'),treeCrowns.length*2);
for(let i=0;i<treeCrowns.length;i++){
  const {x,z,h}=treeCrowns[i];
  for(let j=0;j<2;j++){treeDummy.position.set(x+(j?.7:0),h+(j?1.2:0),z);treeDummy.scale.set(2.5-j*.5,2.7-j*.4,2.4);treeDummy.rotation.set(rng(),rng(),rng());treeDummy.updateMatrix();leafMesh.setMatrixAt(i*2+j,treeDummy.matrix);leafMesh.setColorAt(i*2+j,new THREE.Color(['#75a462','#e9ad3d','#498364','#9cb845'][i%4]));}
}
leafMesh.castShadow=true;leafMesh.receiveShadow=true;leafMesh.computeBoundingSphere();scene.add(leafMesh);
function labelTexture(text,sub='',bg='#274b41',fg='#fff3d1',width=512){const c=document.createElement('canvas');c.width=width;c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,width,128);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(9,9,width-18,110);g.fillStyle=fg;g.textAlign='center';g.font='700 45px "PingFang SC",sans-serif';g.fillText(text,width/2,65);if(sub){g.font='17px sans-serif';g.fillText(sub,width/2,100);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
function sign(text,sub,distance,off=-6){const p=sampleRoute(distance);const g=new THREE.Group();g.position.set(p.x+p.dy*off,0,-p.y+p.dx*off);g.rotation.y=Math.atan2(-p.dx,p.dy);scene.add(g);cylinder(.07,3.8,'#516051',0,1.9,0,g);const m=new THREE.Mesh(new THREE.PlaneGeometry(3.8,.95),new THREE.MeshBasicMaterial({map:labelTexture(text,sub),side:THREE.DoubleSide}));m.position.set(0,3.3,.03);g.add(m);}
sign('学八 · 出发','RUN FOR YOUR CLASS',17,-6);sign('立身路 →','KEEP RUNNING',143,-6);sign('京师路 ↑','NO TIME FOR BREAKFAST',292,-6);sign('图书馆 →','YOU ARE ALMOST THERE',ROUTE.length-80,-6);
for(let d=22;d<ROUTE.length;d+=38){const p=sampleRoute(d);const x=p.x+p.dy*6,z=-p.y+p.dx*6;batch(.13,5.4,.13,'#556258',x,2.7,z,'lamp');batch(1.3,.15,.25,'#546056',x-p.dy*.55,5.35,z-p.dx*.55,'lamp');batch(.8,.04,.2,'#fff0bd',x-p.dy*.5,5.25,z-p.dx*.5,'lamp');}
flushBoxes();
// Finishing arch is a fictional game object and leaves the source map intact.
const finishP=sampleRoute(ROUTE.length-1),finish=new THREE.Group();finish.position.set(finishP.x,0,-finishP.y);finish.rotation.y=Math.atan2(-finishP.dx,finishP.dy);scene.add(finish);
box(.3,5.2,.3,'#dc593c',-4.4,2.6,0,finish);box(.3,5.2,.3,'#dc593c',4.4,2.6,0,finish);box(9,1,.3,'#25483d',0,4.8,0,finish);
const finishBanner=new THREE.Mesh(new THREE.PlaneGeometry(8.6,.8),new THREE.MeshBasicMaterial({map:labelTexture('图书馆 · 到课！','08:00  /  YOU MADE IT', '#25483d'),side:THREE.DoubleSide}));finishBanner.position.set(0,4.8,.18);finish.add(finishBanner);
function makeRunner(blue=false){
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  box(.65,.78,.38,blue?'#4274b3':'#db5b40',0,1.25,0,body);box(.19,.73,.4,'#d0dbb4',0,1.25,.23,body);
  box(.57,.55,.3,'#e5bf50',0,1.32,.4,body);box(.35,.12,.1,'#a97e39',0,1.57,.57,body);
  box(.44,.22,.09,'#e69725',0,1.22,.58,body);box(.41,.035,.1,'#fff5c1',0,1.29,.59,body);
  for(const side of [-1,1])box(.065,.56,.08,'#633f32',side*.255,1.33,.53,body);
  sphere(.295,blue?'#337ad0':'#e44929',0,2.17,0,body,[1,.69,1.06]);box(.43,.05,.26,blue?'#1d4f91':'#b53525',0,2.14,-.27,body);
  box(.21,.055,.05,'#fff1cc',0,2.2,.28,body);
  sphere(.265,'#e4b08b',0,1.97,-.02,body,[.95,1.1,.95]);sphere(.266,'#34413b',0,2.09,.03,body,[1, .78,1]);
  box(.12,.13,.1,'#34413b',-.2,1.99,.03,body);box(.12,.13,.1,'#34413b',.2,1.99,.03,body);
  for(const x of [-.095,.095])box(.035,.045,.025,'#2b3733',x,1.97,-.265,body);
  cylinder(.09,.17,'#d7a585',0,1.7,0,body);
  const arms=[],legs=[];
  for(const side of [-1,1]){
    const arm=new THREE.Group();arm.position.set(side*.4,1.53,0);body.add(arm);box(.21,.51,.23,blue?'#2b61ab':'#c54a37',0,-.2,0,arm);sphere(.115,'#e5b18b',0,-.5,-.025,arm);arms.push(arm);
    const leg=new THREE.Group();leg.position.set(side*.18,.88,0);body.add(leg);box(.24,.67,.27,'#425a66',0,-.3,0,leg);box(.27,.18,.48,'#f4ead3',0,-.7,-.09,leg);box(.29,.065,.5,'#c1b79f',0,-.79,-.09,leg);legs.push(leg);
  }
  scene.add(g);return {g,body,arms,legs};
}
const runner=makeRunner();
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.57,24),new THREE.MeshBasicMaterial({color:'#354834',transparent:true,opacity:.22,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.09;scene.add(shadow);
const coinGeo=new THREE.TorusGeometry(.365,.062,7,22);
const coinMat=mat('#ffdc44',{metalness:.28,roughness:.32,emissive:'#ffae0c',emissiveIntensity:.35});
const coinFace=new THREE.CylinderGeometry(.35,.35,.085,22).rotateX(Math.PI/2);
const faceMat=mat('#ee9414',{emissive:'#f28200',emissiveIntensity:.25});
function coinMesh(parent=scene){const o=new THREE.Mesh(coinGeo,coinMat);o.add(new THREE.Mesh(coinFace,faceMat));
  const glint=new THREE.Mesh(boxGeo,coinMat);glint.scale.set(.26,.26,.11);glint.rotation.z=Math.PI/4;o.add(glint);o.castShadow=true;parent.add(o);return o;}
function makeCrow(){const b=new THREE.Group();sphere(.21,'#303d38',0,0,0,b,[1,1,1.7]);sphere(.14,'#303d38',0,.12,-.22,b);const beak=box(.08,.07,.18,'#e4b654',0,.1,-.36,b);beak.rotation.x=.15;const wings=[];for(const side of [-1,1]){const w=box(.7,.045,.23,'#263830',side*.37,.05,.04,b);w.rotation.z=side*.12;wings.push(w);}return {b,wings};}
function makeEntity(item){
  const p=sampleRoute(item.d),group=new THREE.Group();group.position.set(p.x+p.dy*item.lane*LANES,0,-p.y+p.dx*item.lane*LANES);group.rotation.y=Math.atan2(-p.dx,p.dy);scene.add(group);
  let ring,bird,drop;
  if(item.type==='coin'){const coin=coinMesh(group);coin.position.y=item.height;group.userData.coin=coin;}
  else if(item.type==='hurdle'){box(1.45,.72,.85,'#b58c51',0,.4,0,group);box(1.55,.13,.92,'#ddc28b',0,.81,0,group);for(const x of [-.5,.5])box(.08,.7,.87,'#8b6c41',x,.42,0,group);}
  else if(item.type==='bar'){for(const x of [-.8,.8])box(.12,2.6,.12,'#b65b44',x,1.3,0,group);box(1.8,.72,.22,'#e4b45c',0,1.95,0,group);for(let x=-.65;x<.8;x+=.4){const stripe=box(.18,.75,.24,'#344e43',x,1.95,0,group);stripe.rotation.z=-.3;}}
  else if(item.type==='cone'){const cone=new THREE.Mesh(new THREE.ConeGeometry(.49,.95,8),mat('#df7646'));cone.position.y=.55;group.add(cone);box(1.1,.12,1.1,'#394d43',0,.08,0,group);cylinder(.24,.16,'#f6edcc',0,.62,0,group);}
  else if(item.type==='crow'){
    ring=new THREE.Mesh(new THREE.RingGeometry(.65,.84,28),new THREE.MeshBasicMaterial({color:'#dc593c',transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.095;group.add(ring);
    bird=makeCrow();group.add(bird.b);bird.b.scale.setScalar(1.65);bird.b.rotation.y=Math.PI;bird.b.position.y=8;
    for(const x of [-.115,.115])sphere(.042,'#ffedc0',x,.14,-.28,bird.b);
    drop=sphere(.2,'#f2edcf',0,6,0,group,[.6,1.8,.6]);const splat=group.userData.splat=new THREE.Group();group.add(splat);
    sphere(.56,'#fff5de',0,.13,0,splat,[1,.13,.85]);
    for(let i=0;i<8;i++)sphere(.125,'#fff5de',.7*Math.sin(i*2.4),.115,.64*Math.cos(i*2.4),splat,[1,.4,1.25]);group.userData.splat.visible=false;
  }else{
    const colors={magnet:'#6eaba5',coffee:'#c58a5a'};
    const pad=new THREE.Mesh(new THREE.OctahedronGeometry(.62),mat(colors[item.type],{metalness:.2,emissive:colors[item.type],emissiveIntensity:.18}));pad.position.y=1.2;group.add(pad);group.userData.power=pad;
    const badge=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTexture({magnet:'磁',coffee:'咖啡'}[item.type],'',colors[item.type],'#ffffff',256),depthWrite:false}));badge.position.y=2.15;badge.scale.set(1.2,.6,1);group.add(badge);
  }
  group.visible=false;return {item,group,ring,bird,drop};
}
let soundOn=false,audio;
function tone(frequency=600,duration=.07,volume=.04,type='sine'){
  if(!soundOn)return;
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const osc=audio.createOscillator(),gain=audio.createGain();osc.type=type;osc.frequency.value=frequency;gain.gain.setValueAtTime(volume,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration);}catch{soundOn=false;}
}
const cameraTarget=new V(),cameraPosition=new V();
let lastFrame=performance.now(),time=0;
function poseRunner(runner,state,stride,moving){
  const swing=Math.sin(stride)*.8;
  runner.legs[0].rotation.x=swing;runner.legs[1].rotation.x=-swing;runner.arms[0].rotation.x=-swing*.85-.1;runner.arms[1].rotation.x=swing*.85-.1;
  runner.body.position.y=moving?Math.abs(Math.sin(stride))*.055:Math.sin(time*2)*.035;runner.body.rotation.x=state.sliding>0?-1.1:state.height>.1?-.16:-.04;runner.body.scale.y=state.sliding>0?.58:1;
}
function resize(){const width=innerWidth,height=innerHeight;renderer.setSize(width,height,false);camera.aspect=width/height;camera.fov=width<640?64:55;camera.updateProjectionMatrix();}
window.addEventListener('resize',resize);resize();
if(mapData.length)$('load-note').textContent='';
// Two views share the campus, geometry and GPU context. Each camera follows
// its own runner; both views follow the same authoritative race clock.
const rival=makeRunner(true);
let duelObstacles=[];
const duelCameras = [camera.clone(),camera.clone()];
function prepareDuel(items){
  if(!duelObstacles.length)duelObstacles=items.map(makeEntity);
}
function placeCourse(state){
  const d=state.distance,entities=duelObstacles;
  let warning=null;
  for(const e of entities){
    const ahead=e.item.d-d;e.group.visible=ahead>-8&&ahead<95&&!state.collected.has(e.item.id);if(!e.group.visible)continue;
    if(e.group.userData.coin){e.group.userData.coin.rotation.y=time*2.5;e.group.userData.coin.position.y=e.item.height+Math.sin(time*3+e.item.id)*.08;}
    if(e.group.userData.power){e.group.userData.power.rotation.y=time;e.group.userData.power.position.y=1.2+Math.sin(time*2)*.16;}
    if(!warning&&state.phase==='running'&&(e.item.full||e.bird)&&ahead>.55&&ahead<Math.max(19,state.speed*1.15))warning=e.item;
    if(e.bird){
      const t=THREE.MathUtils.clamp((27-ahead)/27,0,1);e.bird.b.position.set(Math.sin(time*3)*.3,5.65+Math.sin(time*4)*.25,-1);for(let i=0;i<2;i++)e.bird.wings[i].rotation.z=Math.sin(time*18)*(i?-.4:.4);
      e.drop.position.y=Math.max(.17,5.6*(1-t*t));e.drop.visible=ahead>0&&ahead<23;e.ring.visible=ahead>0&&ahead<30;e.ring.material.opacity=.45+Math.sin(time*10)*.3;e.group.userData.splat.visible=ahead<1;
    }
  }
  return warning;
}
function renderPair(views,dt){
  const stacked=innerWidth<760 && innerHeight>innerWidth;
  const w=stacked?innerWidth:Math.floor(innerWidth/2);
  const h=stacked?Math.floor(innerHeight/2):innerHeight;
  const warnings=[];
  renderer.setScissorTest(true);
  for(const [i,v] of views.entries()){
    const x=stacked?0:i*w,y=stacked?(1-i)*h:0;
    const cam=duelCameras[i],character=i?rival:runner;
    const d=v.distance,p=sampleRoute(d),back=sampleRoute(d-7),ahead=sampleRoute(d+5);
    sun.position.set(p.x-30,58,-p.y+28);
    sun.target.position.set(p.x,0,-p.y);
    warnings.push(placeCourse(v));
    const offset=v.offset;
    runner.g.visible=i===0;rival.g.visible=i===1;
    const base=new V(p.x+p.dy*offset,.13,-p.y+p.dx*offset);
    character.g.position.copy(base);
    character.g.position.y+=v.height;
    character.g.rotation.y=Math.atan2(-p.dx,p.dy);
    poseRunner(character,v,d*1.16,d>0&&v.phase==="running");
    if(v.phase==="lost")character.body.rotation.x=.4;
    shadow.position.set(base.x,.09,base.z);shadow.scale.setScalar(1-v.height*.15);
    cam.aspect=w/h;cam.fov=cam.aspect<.9?63:54;cam.updateProjectionMatrix();
    const behind=Math.min(0,d-7);
    cameraPosition.set(back.x+back.dx*behind+back.dy*offset*.38,4.7+v.height*.24,
      -back.y-back.dy*behind+back.dx*offset*.38);
    if(d===0||cam.position.distanceTo(cameraPosition)>15)cam.position.copy(cameraPosition);
    else cam.position.lerp(cameraPosition,1-Math.exp(-12*dt));
    cameraTarget.set(ahead.x,1.1,-ahead.y).lerp(base,.65);
    cameraTarget.y=1.05;
    cam.lookAt(cameraTarget);
    renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);
    renderer.render(scene,cam);
  }
  renderer.setScissorTest(false);
  renderer.setViewport(0,0,innerWidth,innerHeight);
  return warnings;
}

const partnerShadow=shadow.clone();
scene.add(partnerShadow);
function lobbyView(){
  const d=7, p=sampleRoute(d);
  const forward=new V(p.dx,0,-p.dy), right=new V(p.dy,0,p.dx), base=new V(p.x,.13,-p.y);
  const small=innerWidth<=760;
  const centre=small?0:Math.min(2.2,camera.aspect*1.25);
  for(const [i,character] of [runner,rival].entries()){
    const pos=base.clone().addScaledVector(right,centre+(i?1:-1)*.94).addScaledVector(forward,i?.4:0);
    character.g.visible=true;
    character.g.position.copy(pos);character.g.rotation.y=Math.atan2(-p.dx,p.dy);
    poseRunner(character,{height:0,sliding:0},time*4+i*2.4,true);
    const sh=i?partnerShadow:shadow;
    sh.visible=true;sh.position.set(pos.x,.09,pos.z);sh.scale.setScalar(1);
  }
  sun.position.copy(base).add(new V(-30,58,28));
  sun.target.position.copy(base).addScaledVector(forward,12);
  camera.position.copy(base).addScaledVector(forward,small?-6.5:-5.2).addScaledVector(right,small?0:-.25);
  camera.position.y=small?3.8:2.8;
  cameraTarget.copy(base).addScaledVector(forward,6).addScaledVector(right,small?0:-.5);
  cameraTarget.y=small?-3.1:0;
  camera.lookAt(cameraTarget);
  renderer.render(scene,camera);
}
const duel=setupDuel({
  prepare(items){partnerShadow.visible=false;prepareDuel(items);},
  renderPair,
  leave(){for(const e of duelObstacles)e.group.visible=false;},
  sound:tone
});
$('sound').onclick=()=>{
  soundOn=!soundOn;
  $('sound').textContent=soundOn?'音效 开':'音效 关';
  $('sound').setAttribute('aria-pressed',String(soundOn));
  if(soundOn)tone(690);
};
$('guide-open').onclick=()=>$('guide').showModal();
$('close-guide').onclick=()=>$('guide').close();
$('load-note').textContent='';
window.addEventListener('keydown',event=>duel.key(event));
function frame(now){
  const dt=Math.min(.05,Math.max(0,(now-lastFrame)/1000));
  lastFrame=now;
  time+=dt;
  if(duel.active)duel.paint(dt);
  else lobbyView();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
