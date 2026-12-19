import {setupDuel} from './duel.js';
import * as THREE from 'three';
import mapData from '../../reference/v2/places.json' with {type:'json'};
import {ROUTE,LANES,MODES,PARK_SPRINT,parkingReward,PARK,createState,makeCourse,sampleRoute,advance,changeLane,jump,slide,random,createCar,stepCar,formatClock} from './core.mjs';

const $=id=>document.getElementById(id);
const canvas=$('scene');
let renderer;
try { renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'}); }
catch(error){$('load-note').textContent='此浏览器未能启用 WebGL，请使用支持三维图形的浏览器。';$('start').disabled=$('garage').disabled=true;throw error;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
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
const shieldBall=new THREE.Mesh(new THREE.SphereGeometry(1.25,16,12),new THREE.MeshBasicMaterial({color:'#afecf1',transparent:true,opacity:.18,wireframe:true}));shieldBall.position.y=1.15;runner.g.add(shieldBall);shieldBall.visible=false;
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
    const colors={magnet:'#6eaba5',shield:'#8da4db',coffee:'#c58a5a'};
    const pad=new THREE.Mesh(new THREE.OctahedronGeometry(.62),mat(colors[item.type],{metalness:.2,emissive:colors[item.type],emissiveIntensity:.18}));pad.position.y=1.2;group.add(pad);group.userData.power=pad;
    const badge=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTexture({magnet:'磁',shield:'盾',coffee:'咖啡'}[item.type],'',colors[item.type],'#ffffff',256),depthWrite:false}));badge.position.y=2.15;badge.scale.set(1.2,.6,1);group.add(badge);
  }
  group.visible=false;return {item,group,ring,bird,drop};
}
const courses=new Map();
let difficulty='rush',course,entities=[],state,mode='run',car;
function recordKey(){return 'bnu-morning-rush-best'+(difficulty==='rush'?'-rush':'');}
function chooseLevel(level){
  if(state&&state.phase!=='ready')return;
  for(const e of entities)e.group.visible=false;
  difficulty=level;
  if(!courses.has(level)){
    const items=makeCourse(83,level);
    courses.set(level,{course:items,entities:items.map(makeEntity)});
  }
  ({course,entities}=courses.get(level));
  for(const b of document.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',String(b.dataset.level===level));
  $('wake').textContent=formatClock(0,MODES[level].limit);
  $('rule').textContent=level==='rush'?'双道封锁，整排跳滑，撞一次罚时 1.5 秒。':'沿路捡金币，跳过路障，小心乌鸦空投。';
  $('best').textContent=MODES[level].label+' · 尚无纪录';
  try{const best=JSON.parse(localStorage.getItem(recordKey()));if(best)$('best').textContent=`最佳 ${best.coins} 金币 / ${best.distance} m`;}catch{}
  resetGame();updateHud();
}
for(const b of document.querySelectorAll('[data-level]'))b.addEventListener('click',()=>chooseLevel(b.dataset.level));
function makeCar(color='#df6946',parent=scene){
  const g=new THREE.Group();parent.add(g);box(1.9,.55,3.8,color,0,.72,0,g);box(1.65,.72,1.9,color,0,1.25,.08,g);
  box(1.5,.5,.035,'#587c7b',0,1.32,-.9,g);box(1.5,.49,.035,'#587c7b',0,1.32,1.05,g);
  for(const side of [-1,1]){box(.035,.45,1.55,'#668782',side*.84,1.32,.07,g);box(.11,.4,.12,color,side*.87,1.3,.07,g);}
  for(const x of [-.63,.63]){box(.36,.16,.06,'#fff3b7',x,.76,-1.93,g);box(.3,.16,.06,'#dc5040',x,.76,1.93,g);}
  box(1.1,.14,.08,'#384c45',0,.57,-1.95,g);box(.6,.18,.045,'#e9dcae',0,.55,1.96,g);
  const wheels=[];for(const x of [-.98,.98])for(const z of [-1.16,1.16]){const w=cylinder(.35,.23,'#31443c',x,.4,z,g);w.rotation.z=Math.PI/2;wheels.push(w);const hub=cylinder(.16,.24,'#a3b0a3',x,.4,z,g);hub.rotation.z=Math.PI/2;}
  return {g,wheels};
}
const playerCar=makeCar();playerCar.g.visible=false;
const drivingScene=new THREE.Scene();
drivingScene.background=new THREE.Color('#a8d7e4');drivingScene.fog=new THREE.Fog('#a8d7e4',70,210);
drivingScene.add(new THREE.HemisphereLight('#fff1dc','#8b9d78',2.8));
const drivingSun=new THREE.DirectionalLight('#ffe1b6',3.5);drivingSun.position.set(PARK.x-30,60,-PARK.y+25);drivingSun.castShadow=true;drivingSun.shadow.mapSize.set(1024,1024);Object.assign(drivingSun.shadow.camera,{left:-48,right:48,top:40,bottom:-40,near:1,far:140});drivingSun.shadow.normalBias=.08;drivingSun.target.position.set(PARK.x,0,-PARK.y);drivingScene.add(drivingSun,drivingSun.target);
box(450,.15,420,'#aaba8c',PARK.x,-.18,-PARK.y,drivingScene);
drivingScene.add(playerCar.g);
const parkingGroup=new THREE.Group();drivingScene.add(parkingGroup);
// The parking mini-game has its own scene so the chase camera cannot enter campus buildings.
for(let i=0;i<14;i++){
 const side=i%2?1:-1,x=PARK.x-55+(i%7)*17,z=-PARK.y+side*62;
 box(13,12+(i%4)*3,15,'#d2bea0',x,6+(i%4)*1.5,z,drivingScene);
 box(13.8,.6,15.8,'#8e6b55',x,12+(i%4)*3,z,drivingScene);
 for(let j=0;j<4;j++)for(let k=0;k<3;k++)box(1.4,1.6,.1,'#6b8178',x-4.5+j*3,2+k*3,z-side*7.55,drivingScene);
}
for(let i=0;i<16;i++){
 const side=i%2?1:-1,x=PARK.x-36+Math.floor(i/2)*10,z=-PARK.y+side*32;
 cylinder(.2,4,'#796a50',x,2,z,drivingScene);sphere(2.8,'#83965f',x,5,z,drivingScene,[1,1.15,1]);
}

box(PARK.width,.1,PARK.depth,'#6c7770',PARK.x,.03,-PARK.y,parkingGroup);
for(const side of [-1,1]){box(PARK.width+.4,.3,.4,'#c4c4a9',PARK.x,.2,-PARK.y+side*PARK.depth/2,parkingGroup);box(.4,.3,PARK.depth,'#c4c4a9',PARK.x+side*PARK.width/2,.2,-PARK.y,parkingGroup);}
const parkedCars=[];
for(let i=0;i<9;i++)for(const side of [-1,1]){
  const x=PARK.x-29+i*7.3,y=PARK.y+side*20;
  for(const edge of [-3,3])box(.1,.015,7,'#ede3b8',x+edge,.095,-y,parkingGroup);
  if((i+side)%3!==0){const c=makeCar(['#9caa8b','#d1be91','#8daaaa','#b37f6e'][i%4],parkingGroup);c.g.position.set(x,.1,-y);c.g.rotation.y=side>0?0:Math.PI;parkedCars.push({x,y});}
}
const parkingCoins=[[-24,-10],[-10,-10],[8,-10],[25,-8],[25,9],[8,10],[-10,10],[-25,9]].map(([x,y],id)=>{const mesh=coinMesh(parkingGroup);mesh.scale.setScalar(1.7);mesh.position.set(PARK.x+x,1.4,-PARK.y-y);return {mesh,x:PARK.x+x,y:PARK.y+y,id};});
const parkingGoal={x:PARK.x+25,y:PARK.y+10};
const parkingPad=box(7,.04,6,'#86c8a7',parkingGoal.x,.12,-parkingGoal.y,parkingGroup,{transparent:true,opacity:.65});
const parkSign=new THREE.Mesh(new THREE.PlaneGeometry(9,2.25),new THREE.MeshBasicMaterial({map:labelTexture('早八车神练习场','8 COINS  →  PARK  →  BACK TO CLASS'),side:THREE.DoubleSide}));parkSign.position.set(PARK.x,4,-PARK.y-25);parkingGroup.add(parkSign);
parkingGroup.visible=false;
let parkingCollected=new Set(),parkingDone=false,parkingElapsed=0,parkingStarted=false,noticeUntil=0,lastCrow=-1,shake=0,pausedMode='run',guideReturn='ready';
const keys=new Set(),touchKeys=new Set(),mapCanvas=$('minimap'),ctx=mapCanvas.getContext('2d');
let soundOn=false,audio;
function tone(frequency=600,duration=.07,volume=.04,type='sine'){
  if(!soundOn)return;
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const osc=audio.createOscillator(),gain=audio.createGain();osc.type=type;osc.frequency.value=frequency;gain.gain.setValueAtTime(volume,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration);}catch{soundOn=false;}
}
function toast(text,warning=false,duration=2.3){$('notice').textContent=text;$('notice').classList.remove('hidden');$('notice').classList.toggle('warning',warning);noticeUntil=performance.now()+duration*1000;}
function resetGame(){state=createState(difficulty);document.body.classList.remove('driving');$('cue').classList.add('hidden');parkingStarted=false;shake=0;mode='run';car=createCar();parkingCollected.clear();parkingDone=false;parkingElapsed=0;lastCrow=-1;keys.clear();touchKeys.clear();$('controls').innerHTML='<span><kbd>← →</kbd> 变道</span><span><kbd>SPACE</kbd> 跳跃</span><span><kbd>↓</kbd> 滑铲</span><span><kbd>E</kbd> 停车场</span><span><kbd>P</kbd> 暂停</span>';$('modal').classList.add('hidden');$('notice').classList.add('hidden');playerCar.g.visible=false;parkingGroup.visible=false;runner.g.visible=true;for(const e of entities){e.group.visible=false;if(e.group.userData.splat)e.group.userData.splat.visible=false;}}
function setPlaying(playing){document.body.classList.toggle('playing',playing);$('intro').classList.toggle('hidden',playing);for(const id of ['hud','controls','speedometer','touch-controls'])$(id).classList.toggle('hidden',!playing);}
function startGame(){resetGame();const p=sampleRoute(0);camera.position.set(p.x-7*p.dx,4.1,-p.y+7*p.dy);state.phase='running';setPlaying(true);toast('← → 变道 · ↑ 跳跃 · ↓ 滑铲',false,1.5);tone(520,.14);canvas.focus();}
function garage(){if(state.phase==='ready'){resetGame();state.phase='running';setPlaying(true);}if(state.phase!=='running')return;if(mode==='drive'){mode='run';const returnPoint=sampleRoute(state.distance);camera.position.set(returnPoint.x-returnPoint.dx*9,4.2,-returnPoint.y+returnPoint.dy*9);playerCar.g.visible=false;parkingGroup.visible=false;runner.g.visible=true;keys.clear();touchKeys.clear();toast('停车场热身结束，继续赶早八！');}else{mode='drive';camera.position.set(car.x-Math.sin(car.yaw)*11,7.5,-car.y+Math.cos(car.yaw)*11);parkingGroup.visible=true;playerCar.g.visible=true;runner.g.visible=false;keys.clear();touchKeys.clear();toast('W 加速 · A D 转向 · 空格手刹 · E 返回',false,3);}document.body.classList.toggle('driving',mode==='drive');$('cue').classList.add('hidden');updateHud();drawMap();$('controls').innerHTML=mode==='drive'?'<span><kbd>W S</kbd> 加速 / 倒车</span><span><kbd>A D</kbd> 转向</span><span><kbd>SPACE</kbd> 手刹</span><span><kbd>E</kbd> 返回跑道</span>':'<span><kbd>← →</kbd> 变道</span><span><kbd>SPACE</kbd> 跳跃</span><span><kbd>↓</kbd> 滑铲</span><span><kbd>E</kbd> 停车场</span><span><kbd>P</kbd> 暂停</span>';}
function pauseGame(){if(state.phase!=='running')return;state.phase='paused';pausedMode=mode;keys.clear();touchKeys.clear();$('modal-kicker').textContent='TAKE A BREATH';$('modal-title').textContent='歇口气？';$('modal-copy').textContent='课表先放一边，呼吸一下。计时已暂停。';$('result-stats').innerHTML='';$('resume').classList.remove('hidden');$('modal').classList.remove('hidden');$('resume').focus();}
function resumeGame(){if(state.phase!=='paused')return;state.phase='running';mode=pausedMode;$('modal').classList.add('hidden');keys.clear();touchKeys.clear();lastFrame=performance.now();}
function gameOver(){
  keys.clear();touchKeys.clear();const won=state.phase==='won';$('modal-kicker').textContent=won?'MISSION ACCOMPLISHED':'ONE MORE MORNING';$('modal-title').textContent=won?'踩点成功！':state.cause==='late'?'还是迟到了。':'早八路上，翻车。';
  const causes={crow:'乌鸦抢先完成了空投。看到红色落点时，变道或跳开。',bar:'看到横杆按 ↓ 滑铲。整排横杆要等提示变绿再滑。',hurdle:'看到木箱按空格跳。整排木箱要等提示变绿再跳。',cone:'校园锥桶也是早八拦路虎。试试变道或跳跃。',late:'08:00 已到。咖啡加速与更稳的走位能帮你赶上下一次早八。'};
  $('modal-kicker').textContent=MODES[difficulty].label+'  /  '+$('modal-kicker').textContent;
  $('modal-copy').textContent=won?'老师刚翻开点名册，你已经坐下了。今日早八，拿下。':causes[state.cause]||'三颗心都用完了。深呼吸，再跑一次。';
  $('result-stats').innerHTML=`<div><strong>${state.coins}</strong><small>本局金币</small></div><div><strong>${Math.round(state.distance)}</strong><small>奔跑距离 / m</small></div><div><strong>${state.elapsed.toFixed(1)}</strong><small>用时 / s</small></div>`;
  $('resume').classList.add('hidden');$('modal').classList.remove('hidden');$('restart').focus();tone(won?784:180,.35,.07);
  try{const old=JSON.parse(localStorage.getItem(recordKey())||'null');const current={coins:state.coins,distance:Math.round(state.distance)};if(!old||current.distance>old.distance||current.distance===old.distance&&current.coins>old.coins){localStorage.setItem(recordKey(),JSON.stringify(current));$('best').textContent=`最佳 ${current.coins} 金币 / ${current.distance} m`;}}catch{}
}
function handleAction(action){
  if(action==='interact'){garage();return;}
  if(state.phase!=='running'||mode==='drive')return;
  if(action==='left')changeLane(state,-1);if(action==='right')changeLane(state,1);
  if(action==='jump'&&jump(state))tone(380,.11,.035);if(action==='slide')slide(state);
}
$('start').addEventListener('click',startGame);$('garage').addEventListener('click',garage);$('resume').addEventListener('click',resumeGame);$('restart').addEventListener('click',startGame);$('home').addEventListener('click',()=>{resetGame();setPlaying(false);updateHud();drawMap();});$('pause').addEventListener('click',()=>state.phase==='paused'?resumeGame():pauseGame());
function toggleSound(){soundOn=!soundOn;$('sound').setAttribute('aria-label',soundOn?'关闭游戏音效':'开启游戏音效');$('sound').querySelector('.mute-line').style.display=soundOn?'none':'';if(soundOn)tone(660,.12);}
$('sound').addEventListener('click',toggleSound);
$('help').addEventListener('click',()=>{guideReturn=state.phase;if(state.phase==='running'){state.phase='paused';keys.clear();touchKeys.clear();}$('guide').showModal();});
$('close-guide').addEventListener('click',()=>$('guide').close());$('guide').addEventListener('close',()=>{if(guideReturn==='running')state.phase='running';lastFrame=performance.now();});
window.addEventListener('keydown',event=>{
  if(duel.key(event)||$('guide').open)return;
  if(event.code==='Tab'&&!$('modal').classList.contains('hidden')){const buttons=[$('resume'),$('restart'),$('home')].filter(b=>!b.classList.contains('hidden'));const i=buttons.indexOf(document.activeElement);event.preventDefault();buttons[(i+(event.shiftKey?-1:1)+buttons.length)%buttons.length].focus();return;}
  if(event.code==='Space'&&state.phase!=='running'&&document.activeElement.tagName==='BUTTON')return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(event.code))event.preventDefault();
  if(event.repeat){if(mode==='drive')keys.add(event.code);return;}
  keys.add(event.code);
  if(event.code==='KeyM')toggleSound();
  if(event.code==='KeyP'||event.code==='Escape'){state.phase==='paused'?resumeGame():pauseGame();return;}
  if(event.code==='KeyR'&&['lost','won'].includes(state.phase)){startGame();return;}
  if(event.code==='KeyE'){handleAction('interact');return;}
  if(state.phase==='ready'&&event.code==='Space'&&document.activeElement.tagName!=='BUTTON'){startGame();return;}
  if(state.phase!=='running'||mode==='drive')return;
  if(['ArrowLeft','KeyA'].includes(event.code))handleAction('left');if(['ArrowRight','KeyD'].includes(event.code))handleAction('right');if(['ArrowUp','KeyW','Space'].includes(event.code))handleAction('jump');if(['ArrowDown','KeyS'].includes(event.code))handleAction('slide');
});
window.addEventListener('keyup',event=>keys.delete(event.code));
window.addEventListener('blur',()=>{keys.clear();touchKeys.clear();if(state.phase==='running')pauseGame();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.phase==='running')pauseGame();});
let touchStart=null;
canvas.addEventListener('pointerdown',e=>{if(duel.active)return;touchStart={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointerup',e=>{if(!touchStart)return;const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y;touchStart=null;if(Math.max(Math.abs(dx),Math.abs(dy))<18){handleAction('jump');return;}handleAction(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'slide':'jump');});
canvas.addEventListener('pointercancel',()=>touchStart=null);
for(const button of document.querySelectorAll('[data-action]')){
  button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);touchKeys.add(button.dataset.action);handleAction(button.dataset.action);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>touchKeys.delete(button.dataset.action));
}
function updateDriving(dt){

  const input={forward:keys.has('KeyW')||keys.has('ArrowUp')||touchKeys.has('jump'),reverse:keys.has('KeyS')||keys.has('ArrowDown')||touchKeys.has('slide'),left:keys.has('KeyA')||keys.has('ArrowLeft')||touchKeys.has('left'),right:keys.has('KeyD')||keys.has('ArrowRight')||touchKeys.has('right'),brake:keys.has('Space')||touchKeys.has('brake')};
  if(input.forward||input.reverse)parkingStarted=true;
  if(parkingStarted&&!parkingDone)parkingElapsed+=dt;
  const oldX=car.x,oldY=car.y;let hit=stepCar(car,input,dt);
  for(const p of parkedCars)if(Math.hypot(car.x-p.x,car.y-p.y)<3.1){car.x=oldX;car.y=oldY;car.speed*=-.35;hit=true;break;}
  if(hit&&Math.abs(car.speed)>1){shake=.15;tone(110,.1,.03);}
  for(const c of parkingCoins)if(!parkingCollected.has(c.id)&&Math.hypot(car.x-c.x,car.y-c.y)<2.8){parkingCollected.add(c.id);state.coins++;c.mesh.visible=false;tone(850,.07);toast(parkingCollected.size===8?'集齐！驶入青色车位，刹车停稳。':`停车场金币 ${parkingCollected.size} / 8`,false,1.3);}
  if(parkingCollected.size===8&&!parkingDone&&Math.abs(car.x-parkingGoal.x)<3.5&&Math.abs(car.y-parkingGoal.y)<3&&Math.abs(car.speed)<1){
    parkingDone=true;
    const reward=parkingReward(parkingElapsed,difficulty);
    state.coins+=reward;toast(`校园车神！停车成功 +${reward} 金币 · 按 E 去上课`,false,5);tone(1046,.3,.05);
  }
  playerCar.g.position.set(car.x,.1,-car.y);playerCar.g.rotation.y=-car.yaw;playerCar.g.rotation.z=-Math.max(-.06,Math.min(.06,car.skid*.004))*((input.left?1:0)-(input.right?1:0));
  for(const w of playerCar.wheels)w.rotation.x+=car.speed*dt*2;
}
function streetAt(distance){if(mode==='drive')return ['乐育路 · 停车场',`金币 ${parkingCollected.size} / 8 · ${parkingDone?'车神认证通过':'集齐后停入青色车位'}`];if(distance<62)return ['学八学九之间','下一站 · 四合院西路'];if(distance<115)return ['四合院西路','下一站 · 立身路'];if(distance<270)return ['立身路','下一站 · 京师路'];if(distance<390)return ['京师路','下一站 · 晨曦路'];if(distance<520)return ['晨曦路','下一站 · 木铎路'];if(distance<ROUTE.length-65)return ['木铎路','下一站 · 乐育路'];return ['乐育路 · 图书馆','你就快赶上早八了！'];}
function updateHud(){
  const drive=mode==='drive',level=MODES[difficulty],remaining=Math.max(0,level.limit-state.elapsed),seconds=Math.ceil(remaining);
  const sprint=drive&&difficulty==='rush'&&!parkingDone&&parkingElapsed<PARK_SPRINT;
  document.querySelector('.time-card .label').textContent=drive?'停车场':level.label;
  $('remaining').textContent=drive?(sprint?`双倍 ${Math.ceil(PARK_SPRINT-parkingElapsed)}s`:'自由驾驶'):`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
  $('remaining').style.fontSize=drive?'25px':'';$('clock').textContent=drive?'计时暂停':formatClock(state.elapsed,level.limit);$('coins').textContent=String(state.coins).padStart(3,'0');$('lives').textContent='♥ '.repeat(state.lives)+'♡ '.repeat(3-state.lives);$('lives').setAttribute('aria-label',`剩余 ${state.lives} 次机会`);
  document.querySelector('.time-card').classList.toggle('urgent',!drive&&remaining<20);$('progress-bar').style.width=`${state.distance/ROUTE.length*100}%`;
  $('speed').textContent=Math.round(Math.abs(drive?car.speed:state.speed)*3.6);$('mode-label').textContent=drive?'停车场自由驾驶':level.label+' · 余 '+Math.ceil(ROUTE.length-state.distance)+' m';
  const [street,sub]=streetAt(state.phase==='ready'?0:state.distance);$('street-name').textContent=street;$('street-sub').textContent=sub;
  const power=[];if(!drive){if(state.shield)power.push('◇ 护盾就绪');if(state.magnet>0)power.push(`⊂ 磁铁 ${Math.ceil(state.magnet)}s`);if(state.boost>0)power.push(`☕ 咖啡 ${Math.ceil(state.boost)}s`);if(state.combo>=10)power.push(`✦ 连捡 ${state.combo}`);}else power.push(parkingDone?`+${parkingReward(parkingElapsed,difficulty)} 金币已领取`:sprint?'集齐停稳 +50 金币':'集齐停稳 +25 金币');
  const html=power.map(x=>`<span>${x}</span>`).join('');if($('powers').innerHTML!==html)$('powers').innerHTML=html;
  document.querySelector('.map-heading span').textContent=drive?'停车场 · 金币雷达':'你的早八路线';
  mapCanvas.setAttribute('aria-label',drive?'停车场金币与目标车位':'学八到图书馆的校园路线地图');
  $('map-status').textContent=drive?'乐育北侧停车场 · 按 E 回到跑道':'学八 → 立身路 → 京师路 → 图书馆';
}
function drawMap(){
  const w=mapCanvas.width,h=mapCanvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#eceee0';ctx.fillRect(0,0,w,h);
  if(mode==='drive'){
    const scale=Math.min((w-20)/PARK.width,(h-20)/PARK.depth);
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(scale,-scale);ctx.translate(-PARK.x,-PARK.y);
    ctx.fillStyle='#344d48';ctx.fillRect(PARK.x-PARK.width/2,PARK.y-PARK.depth/2,PARK.width,PARK.depth);
    ctx.fillStyle='#9eae9b';for(const p of parkedCars)ctx.fillRect(p.x-1,p.y-2,2,4);
    ctx.fillStyle='#39d9b2';ctx.fillRect(parkingGoal.x-3.5,parkingGoal.y-3,7,6);
    ctx.fillStyle='#ffce3b';for(const c of parkingCoins)if(!parkingCollected.has(c.id)){ctx.beginPath();ctx.arc(c.x,c.y,1.6,0,2*Math.PI);ctx.fill();}
    ctx.translate(car.x,car.y);ctx.rotate(-car.yaw);ctx.beginPath();ctx.moveTo(0,3.2);ctx.lineTo(2.4,-2.6);ctx.lineTo(0,-1.6);ctx.lineTo(-2.4,-2.6);ctx.closePath();ctx.fillStyle='#ff6043';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=.6;ctx.stroke();ctx.restore();return;
  }
  const minX=-490,maxX=95,minY=-5,maxY=492,scale=Math.min((w-36)/(maxX-minX),(h-30)/(maxY-minY));
  const tx=x=>18+(x-minX)*scale,ty=y=>h-15-(y-minY)*scale;
  ctx.fillStyle='#cfd7bd';for(const [id,,x,y,bw,bd] of mapData)if(id.startsWith('wing-')&&x>minX&&x<maxX&&y>minY&&y<maxY)ctx.fillRect(tx(x-bw/2),ty(y+bd/2),Math.max(2,bw*scale),Math.max(2,bd*scale));
  ctx.strokeStyle='#d5dcc7';ctx.lineWidth=5;for(const [id,,x,y,rw,rd] of mapData)if(id.startsWith('road-')&&x>minX&&x<maxX&&y>minY&&y<maxY){ctx.beginPath();ctx.moveTo(tx(x-rw/2),ty(y-rd/2));ctx.lineTo(tx(x+rw/2),ty(y+rd/2));ctx.stroke();}
  ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#b7c4a7';ctx.lineWidth=7;ctx.beginPath();ROUTE.points.forEach(([x,y],i)=>i?ctx.lineTo(tx(x),ty(y)):ctx.moveTo(tx(x),ty(y)));ctx.stroke();
  ctx.strokeStyle='#d75e43';ctx.lineWidth=3;ctx.beginPath();for(let d=0;d<=state.distance;d+=2){const p=sampleRoute(d);if(d===0)ctx.moveTo(tx(p.x),ty(p.y));else ctx.lineTo(tx(p.x),ty(p.y));}ctx.stroke();
  const p=sampleRoute(state.phase==='ready'?8:state.distance);
  ctx.beginPath();ctx.arc(tx(p.x),ty(p.y),6,0,Math.PI*2);ctx.fillStyle='#dc593c';ctx.fill();ctx.strokeStyle='#fff7e4';ctx.lineWidth=3;ctx.stroke();
  ctx.font='600 12px "PingFang SC",sans-serif';ctx.fillStyle='#52614e';ctx.fillText('学八',tx(-457),ty(22)+20);ctx.fillText('京师路',tx(-191)+8,ty(145));ctx.fillText('图书馆',tx(-24),ty(316));
  ctx.fillStyle='#718a63';ctx.fillRect(tx(-24)-3,ty(356)-3,6,6);
}
const cameraTarget=new V(),cameraPosition=new V();
let lastFrame=performance.now(),time=0,frameTime=0,stride=0;
function poseRunner(runner,state,stride,moving){
  const swing=Math.sin(stride)*.8;
  runner.legs[0].rotation.x=swing;runner.legs[1].rotation.x=-swing;runner.arms[0].rotation.x=-swing*.85-.1;runner.arms[1].rotation.x=swing*.85-.1;
  runner.body.position.y=moving?Math.abs(Math.sin(stride))*.055:Math.sin(time*2)*.035;runner.body.rotation.x=state.sliding>0?-1.1:state.height>.1?-.16:-.04;runner.body.scale.y=state.sliding>0?.58:1;
}
function render(now){
  const dt=Math.min(.05,Math.max(0,(now-lastFrame)/1000));lastFrame=now;time+=dt;
  if(duel.active){duel.paint(dt);requestAnimationFrame(render);return;}
  if(state.phase==='running'){
    if(mode==='drive')updateDriving(dt);
    else for(const event of advance(state,dt,course)){
      if(event.type==='coin')tone(660+(state.combo%8)*65,.045,.025);
      else if(event.type==='hit'){toast((event.item.type==='crow'?'乌鸦空投命中！':'撞到路障！')+(difficulty==='rush'?'罚时 1.5 秒':''),true,1.25);shake=.32;document.body.classList.remove('hit-flash');void document.body.offsetWidth;document.body.classList.add('hit-flash');tone(140,.16,.06,'triangle');}
      else if(event.type==='pickupShield')toast('护盾就绪 · 免疫下一次撞击');
      else if(event.type==='shield')toast('护盾帮你挡住了一次碰撞！');
      else if(event.type==='magnet')toast('磁铁上线，附近金币自动吸过来！');
      else if(event.type==='coffee')toast('冰美式续命，五秒加速！');
      else if(event.type==='dodge'&&event.item.type==='crow')toast('走位漂亮！乌鸦空投落空。');
      else if(event.type==='won'||event.type==='lost')gameOver();
    }
  }
  if(now>noticeUntil&&!$('notice').classList.contains('hidden'))$('notice').classList.add('hidden');
  const d=state.phase==='ready'?8:state.distance,p=sampleRoute(d),forward=new V(p.dx,0,-p.dy),right=new V(p.dy,0,p.dx);
  const base=new V(p.x,.13,-p.y).addScaledVector(right,state.offset);
  if(mode==='run'){
    runner.g.position.copy(base);runner.g.position.y+=state.height;runner.g.rotation.y=Math.atan2(-p.dx,p.dy);
    const moving=state.phase==='running'||state.phase==='ready';
    if(moving)stride+=dt*(state.speed||4)*1.18;
    poseRunner(runner,state,stride,moving);
    runner.g.visible=mode==='run'&&(state.invulnerable<=0||Math.sin(time*30)>-.25);shieldBall.visible=state.shield>0;
    shadow.visible=true;shadow.position.set(base.x,.09,base.z);shadow.scale.setScalar(1-state.height*.15);
    const preview=state.phase==='ready';
    if(preview){
      const narrow=innerWidth<=800;
      const side=narrow?-.65:-1.5,behind=narrow?5.7:5;
      const screenX=narrow?.51:.26;
      const yaw=Math.atan2(-side,behind)-Math.atan(screenX*camera.aspect*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
      cameraPosition.copy(base).addScaledVector(forward,-behind).addScaledVector(right,side);
      cameraPosition.y=2.65;
      cameraTarget.copy(base).addScaledVector(forward,7).addScaledVector(right,side+(behind+7)*Math.tan(yaw));
      cameraTarget.y=narrow?-.65:.2;
    }else{
      // Place the chase camera on the street behind us, not in the wall outside a turn.
      const back=sampleRoute(d-7),ahead=sampleRoute(d+7);
      cameraPosition.set(back.x+back.dx*Math.min(0,d-7),4.1+state.height*.32,-back.y-back.dy*Math.min(0,d-7));
      cameraPosition.x+=back.dy*state.offset*.56;
      cameraPosition.z+=back.dx*state.offset*.56;
      // Limit horizontal anticipation on phones, where a 90° bend can otherwise
      // take the runner outside the camera's narrow field of view.
      const lead=Math.min(.85,camera.aspect*.43);
      cameraTarget.set(ahead.x,1.15,-ahead.y).addScaledVector(right,state.offset*.47);
      cameraTarget.x=THREE.MathUtils.lerp(base.x,cameraTarget.x,lead);
      cameraTarget.z=THREE.MathUtils.lerp(base.z,cameraTarget.z,lead);
      cameraTarget.y=1.15+(1-lead)*1.35;
    }
  }else{
    shadow.visible=false;const direction=new V(Math.sin(car.yaw),0,-Math.cos(car.yaw));cameraPosition.set(car.x,7.5,-car.y).addScaledVector(direction,-11);cameraTarget.set(car.x,1,-car.y).addScaledVector(direction,5);
  }
  camera.position.lerp(cameraPosition,state.phase==='ready'?1:1-Math.exp(-9*dt));if(shake>0){shake-=dt;camera.position.x+=(Math.random()-.5)*shake;camera.position.y+=(Math.random()-.5)*shake;}camera.lookAt(cameraTarget);
  const lightBase=mode==='drive'?new V(car.x,0,-car.y):base;sun.position.copy(lightBase).add(new V(-30,58,28));sun.target.position.copy(lightBase).addScaledVector(forward,12);
  let warning=null;
  for(const e of entities){
    const ahead=e.item.d-d;e.group.visible=mode==='run'&&ahead>-8&&ahead<95&&!state.collected.has(e.item.id);if(!e.group.visible)continue;
    if(e.group.userData.coin){e.group.userData.coin.rotation.y=time*2.5;e.group.userData.coin.position.y=e.item.height+Math.sin(time*3+e.item.id)*.08;}
    if(e.group.userData.power){e.group.userData.power.rotation.y=time;e.group.userData.power.position.y=1.2+Math.sin(time*2)*.16;}
    if(!warning&&state.phase==='running'&&(e.item.full||e.bird)&&ahead>.55&&ahead<Math.max(19,state.speed*1.15))warning=e.item;
    if(e.bird){
      const t=THREE.MathUtils.clamp((27-ahead)/27,0,1);e.bird.b.position.set(Math.sin(time*3)*.3,5.65+Math.sin(time*4)*.25,-1);for(let i=0;i<2;i++)e.bird.wings[i].rotation.z=Math.sin(time*18)*(i?-.4:.4);
      e.drop.position.y=Math.max(.17,5.6*(1-t*t));e.drop.visible=ahead>0&&ahead<23;e.ring.visible=ahead>0&&ahead<30;e.ring.material.opacity=.45+Math.sin(time*10)*.3;e.group.userData.splat.visible=ahead<1;
    }
  }
  const cue=$('cue');cue.classList.toggle('hidden',!warning);
  if(warning){
    const crow=warning.type==='crow';cue.classList.toggle('crow',crow);
    const actNow=(warning.d-state.distance)/state.speed<.49;
    cue.classList.toggle('now',!crow&&actNow);
    const text=crow?`！${['左','中','右'][warning.lane+1]}道乌鸦空投`:
      warning.type==='bar'?(actNow?'↓  现在滑铲':'↓  准备滑铲'):(actNow?'↑  现在跳':'↑  准备跳跃');
    if(cue.textContent!==text)cue.textContent=text;
    if(crow&&lastCrow!==warning.id){lastCrow=warning.id;tone(330,.13,.04,'triangle');}
  }
  for(const c of parkingCoins){c.mesh.visible=!parkingCollected.has(c.id);c.mesh.rotation.y=time*2;c.mesh.position.y=1.4+Math.sin(time*3+c.id)*.12;}
  parkingPad.material.opacity=parkingCollected.size===8?.6+Math.sin(time*5)*.2:.18;
  frameTime+=dt;if(frameTime>.095){frameTime=0;updateHud();drawMap();}
  renderer.render(mode==='drive'?drivingScene:scene,camera);requestAnimationFrame(render);
}
function resize(){const width=innerWidth,height=innerHeight;renderer.setSize(width,height,false);camera.aspect=width/height;camera.fov=width<640?64:55;camera.updateProjectionMatrix();}
window.addEventListener('resize',resize);resize();
if(mapData.length)$('load-note').textContent='';
chooseLevel('rush');
// Two views share the campus, geometry and GPU context. Each camera follows
// its own runner; only player choices and host decisions cross the network.
let rival, duelObstacles = [];
const duelCameras = [camera.clone(),camera.clone()];
function prepareDuel(rows){
  for(const e of entities)e.group.visible=false;
  if(!rival)rival=makeRunner(true);
  for(const group of duelObstacles)scene.remove(group);
  duelObstacles=[];
  for(const row of rows)row.lanes.forEach(({action,value},index)=>{
    const lane=index-1;
    const {group}=makeEntity({type:action==='slide'?'bar':'hurdle',lane,d:row.d});
    if(action==='blocked'){
      box(1.8,2.75,.6,'#35403e',0,1.4,0,group);
      for(const dir of [-1,1])box(.2,2.1,.08,'#ff6845',0,1.5,.36,group).rotation.z=dir*.72;
    }else{
      const coin=coinMesh(group);
      coin.position.y=action==='slide'?.85:1.75;
      coin.scale.setScalar(value===5?1.13:.75);
      group.userData.gem=coin;
    }
    group.userData.d=row.d;
    duelObstacles.push(group);
  });
  shieldBall.visible=false;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));
  resize();
}
function renderPair(views,dt){
  const stacked=innerWidth<760 && innerHeight>innerWidth;
  const w=stacked?innerWidth:Math.floor(innerWidth/2);
  const h=stacked?Math.floor(innerHeight/2):innerHeight;
  const d=views[0].distance,p=sampleRoute(d),back=sampleRoute(d-7),ahead=sampleRoute(d+5);
  sun.position.set(p.x-30,58,-p.y+28);
  sun.target.position.set(p.x,0,-p.y);
  for(const g of duelObstacles){
    const gap=g.userData.d-d;
    g.visible=gap>-1.3&&gap<88;
    if(g.visible&&g.userData.gem)g.userData.gem.rotation.y=time*2.5;
  }
  renderer.setScissorTest(true);
  for(const [i,v] of views.entries()){
    const x=stacked?0:i*w,y=stacked?(1-i)*h:0;
    const cam=duelCameras[i],character=i?rival:runner;
    const offset=v.offset*LANES;
    runner.g.visible=i===0;rival.g.visible=i===1;
    const base=new V(p.x+p.dy*offset,.13,-p.y+p.dx*offset);
    character.g.position.copy(base);
    character.g.position.y+=v.height;
    character.g.rotation.y=Math.atan2(-p.dx,p.dy);
    poseRunner(character,v,d*1.16,d>0&&d<ROUTE.length);
    if(v.hit)character.body.rotation.x=.4;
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
}
function leaveDuel(){
  if(rival)rival.g.visible=false;
  for(const g of duelObstacles)g.visible=false;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  resize();resetGame();setPlaying(false);updateHud();drawMap();
}
const duel=setupDuel({prepare:prepareDuel,renderPair,leave:leaveDuel,sound:tone});
drawMap();requestAnimationFrame(render);
