import {recorder} from './camcorder.js';
import {drawThread} from './letters.js';
import {gloveMaterial,panelTexture} from './glove.js';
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
function box(parent,w,h,d,r,mat,...pos){return add(parent,new RoundedBoxGeometry(w,h,d,3,r),mat,...pos)}
function tube(parent,r,r2,h,z,mat){
 const a=add(parent,new T.CylinderGeometry(r,r2,h,48,1),mat,0,0,z);a.rotation.x=-Math.PI/2;return a
}
function torus(parent,r,d,z,mat){return add(parent,new T.TorusGeometry(r,d,8,64),mat,0,0,z)}
function surfaceTex(x,y,draw){
 const c=document.createElement('canvas');c.width=x;c.height=y;draw(c.getContext('2d'),x,y);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
}
function leather(canvas,w,h){
 canvas.fillStyle='#898480';canvas.fillRect(0,0,w,h);
 for(let i=0;i<27000;i++){
 canvas.fillStyle=i%2?'#fff9ea34':'#0d050749';canvas.fillRect(w*Math.random(),h*Math.random(),.8+Math.random()*2,.7+Math.random())
 }
}
export async function viewmodel(renderer,bytes){
 const model=await new GLTFLoader().parseAsync(bytes,'');
 const watchLabel=surfaceTex(256,144,()=>{});
 let lastClock;
 function updateWatch(time){
   if(!time||time===lastClock)return;
   lastClock=time;
   const c=watchLabel.image.getContext('2d');
   c.fillStyle='#0d1919';c.fillRect(0,0,256,144);
   c.fillStyle='#79a18d';c.font='bold 21px Consolas';c.fillText('NIGHT   /   03',36,34);
   c.fillStyle='#bbd8ae';c.font='bold 70px Consolas';c.fillText(time,31,105);
   for(let i=0;i<13;i++)c.fillRect(36+i*15,121,10,3);
   watchLabel.needsUpdate=true
 }
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.35,110);
 scene.add(new T.HemisphereLight(0xc0dae3,0x594037,1.06));
 const rim=new T.DirectionalLight(0x9ad9ed,3.05);rim.position.set(3,6,-6);scene.add(rim);
 const fill=new T.DirectionalLight(0xffd4aa,1.12);fill.position.set(-4,4,1);scene.add(fill);
 const backlight=new T.PointLight(0xb1e4da,10,16,1.5);scene.add(backlight);
 const right=group(scene),left=group(scene);
 const skin=gloveMaterial();
 const cufftex=surfaceTex(256,256,(c,w,h)=>{leather(c,w,h);for(let i=0;i<256;i+=4){c.fillStyle='#0b1113aa';c.fillRect(i,0,2,256)}});
 const fabric=surfaceTex(256,256,leather);
 const cloth=surface(0x344a4d,5,0x0c0f10,fabric);
 const thread=surface(0xa18e71);const knit=surface(0x39383a,7,0x121514,cufftex);
 const steel=surface(0x697575,33,0x8b9999),black=surface(0x151c20,16,0x292a28);
 const metalGray=surface(0x434946,25,0x535551);const groove=surface(0x0c0d0e,9,0x151719);
 function anatomy(obj,k,wrist,forearm){
 const sleeve=group(obj);sleeve.position.copy(wrist);sleeve.quaternion.setFromUnitVectors(V(0,0,1),forearm.normalize());
 tube(sleeve,3.19,3.65,3.6,1.8,knit);torus(sleeve,3.16,.135,.09,knit);
 tube(sleeve,3.81,5.3,14,10.2,cloth);
 for(let i=0;i<5;i++){
 const wr=torus(sleeve,3.97+i*.24,.34,i*1.55+3.28,cloth);
 wr.scale.z=1.9;wr.rotation.y=.12*Math.sin(i*2);wr.rotation.x=.09*Math.cos(i*2);
 }
 torus(sleeve,3.84,.11,3.0,knit);
 {
 tube(sleeve,3.54,3.64,1.98,1.52,surface(0x393b38,13,0x252624,fabric));
 for(let i=0;i<27;i++){
 const a=i*.091-1.35;
 const sew=group(sleeve);sew.rotation.z=a;
 for(const z of [.8,2.22])box(sew,.19,.042,.045,.01,thread,0,z<1?3.57:3.65,z)
 }
 for(let i=0;i<2;i++)torus(sleeve,3.53+i*.1,.067,.55+i*1.91,groove);
 const watch=group(sleeve);watch.position.set(-1.41,3.25,1.48);watch.rotation.z=.42;if(k==='left'){watch.visible=false;const clip=group(sleeve);clip.rotation.z=-1.32;box(clip,2.9,.39,1.81,.18,metalGray,0,3.48,1.6);box(clip,2.48,.26,1.39,.11,knit,0,3.72,1.6);for(let i=-1;i<=1;i++)box(clip,.21,.07,.74,.03,metalGray,i*.54,3.87,1.59)};
 box(watch,3.05,.67,2.75,.26,steel,0,0,0);
 box(watch,2.87,.61,2.56,.22,black,0,.18,0);
 for(const x of [-1.22,1.22])for(const z of [-1.04,1.04]){
 const screw=add(watch,new T.CylinderGeometry(.095,.095,.06,12),steel,x,.48,z);
 box(watch,.128,.01,.023,.004,groove,x,.513,z)
 }
  const face=add(watch,new T.PlaneGeometry(2.43,1.65),new T.MeshBasicMaterial({map:watchLabel}),0,.5);face.rotation.x=-Math.PI/2;
 }
 }
 anatomy(right,'right',V(5.46,-.68,5.01),V(.55,-.62,1));
 anatomy(left,'left',V(-3.87,-7.23,-.68),V(-.53,-1,.56));
 const gripmap=surfaceTex(512,256,(c,w,h)=>{
 leather(c,w,h);
 for(let i=-260;i<800;i+=9){for(let s of [1,-1]){
 c.strokeStyle='#181719ab';c.lineWidth=3;c.beginPath();c.moveTo(i,0);c.lineTo(i+s*h,h);c.stroke()}}
 });
 const grip=surface(0x303639,19,0x303536,gripmap);grip.bumpMap=gripmap;grip.bumpScale=.19;
 const patina=surfaceTex(1024,512,(c,w,h)=>{
 leather(c,w,h);
 for(let j=0;j<470;j++){
 const x=Math.random()*w,y=Math.random()*h;
 c.strokeStyle=j%4?'#e0d5b859':'#12171484'; c.lineWidth=.5+Math.random()*2;
 c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.random()*50,y+Math.random()*13-6);c.stroke()
 }
 });
 const metal=surface(0x39474b,32,0x536568,patina);metal.bumpMap=patina;metal.bumpScale=.0006;
 const panel=thumb=>{
 const map=panelTexture(thumb);
 return new T.MeshPhongMaterial({map,vertexColors:true,specular:0x292722,shininess:18,
   bumpMap:map,bumpScale:.0007,side:T.DoubleSide})
 };
 const materials={Canvas:skin,ThumbPad:panel(true),Reinforced:panel(false),WaxedThread:surface(0xb8a383,6,0x151616),
 Impact:surface(0x454742,13,0x3c3930),Rubber:black,Gunmetal:metal,Steel:steel,Brass:surface(0x956d3e,33,0xa69576),Grip:grip,Glass:groove};
 function mount(name,parent,prefix){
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
  for(let i=0;i<18;i++){
 const fin=group(right);fin.rotation.z=i*Math.PI/9;
 box(fin,.31,.17,1.63,.065,black,0,3.21,-13.55)
 }
 const switchMount=group(right);switchMount.position.set(-.58,1.84,-5.33);switchMount.rotation.z=.29;
 box(switchMount,1.52,.64,2.07,.29,metal);
 const button=group(switchMount);
 box(button,1.07,.37,1.67,.15,groove,0,.34,0);
 for(let i=0;i<3;i++)box(button,.62,.066,.063,.02,metalGray,0,.53,i*.17-.05);
 const led=solid(0x98f7b2);box(button,.55,.09,.14,.03,led,0,.54,-.42);
 const edgeMat=solid(0xfdebd7);
 torus(right,3.14,.092,-14.97,edgeMat);
 const lanyard=new T.CatmullRomCurve3([V(-1,0,6.28),V(-1.76,-2,7.53),V(-1.27,-7.2,8.7),V(.6,-5.5,8.35),V(.3,-.5,6.14)]);
 add(right,new T.TubeGeometry(lanyard,32,.102,7,false),groove);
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
 const ctx=screen.image.getContext('2d');
 add(left,new T.PlaneGeometry(7.35,14.7),new T.MeshBasicMaterial({map:screen}),0,0,.66);
 box(left,1.58,.096,.06,.045,steel,0,7.66,.654);
 const lens=add(left,new T.CircleGeometry(.102,24),steel,1.3,7.66,.651);
 add(left,new T.CircleGeometry(.077,24),black,1.3,7.66,.655);
 let oldPage='';
 function page(data){
 const {heading,lines,tag,photo,time,percent}=data;
 const key=data.film?'film'+data.frame+data.number+data.status:(data.history?'chat'+(data.pin||'')+data.rev+'_'+data.offset:heading+lines.join('')+tag+time+percent)+(data.radar?Math.floor(performance.now()/160):'');
 if(oldPage===key)return;oldPage=key;
 const c=ctx;
 if(data.history){drawThread(c,data);screen.needsUpdate=true;return}
 const grad=c.createLinearGradient(0,0,540,1280);grad.addColorStop(0,'#293735');grad.addColorStop(1,'#091210');c.fillStyle=grad;c.fillRect(0,0,640,1280);
 const text=(s,y,size,color='#d0dbcc',x=48,width=550)=>{c.font='bold '+size+'px "Microsoft YaHei", sans-serif';c.fillStyle=color;c.fillText(s,x,y,width)};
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
 text(heading,231,48,'#f2f2da');
 c.fillStyle='#94aa9f5c';c.fillRect(42,267,555,2);
 let y=341;
 if(photo){c.drawImage(photo,79,302,493,278);y+=315}
 for(const s of lines){text(s.replace(/^!/,''),y,s.startsWith('!')?38:36,s.startsWith('!')?'#ff9d80':'#d1d9cd',114,456);y+=65}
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
 text(data.hasCamera?'录音    /    切换到相机  ›':tag.includes('宿舍')?'录音    /    切换到聊天  ›':'夜巡    /    切换到聊天  ›',1202,29,'#9dafa7',160);
 c.fillStyle='#819588';c.fillRect(219,1240,202,6);
 for(let i=0;i<3;i++){
 c.beginPath();c.moveTo(1,1201);c.lineTo(42+i*17,1101+i*24);c.lineTo(69+i*29,1088+i*36);c.lineTo(110+i*71,926+i*111);c.strokeStyle='#d5dedc52';c.lineWidth=1.5;c.stroke()
 }
 for(let i=0;i<1280;i+=5){c.fillStyle='#05110e16';c.fillRect(0,i,640,1)}
 screen.needsUpdate=true
 }
 let align,prevShot;
 let lift=0,lagX=0,lagY=0,prevLight,prevPhone=false;
 return function renderHands(state,t,dt){
 const {phone,light,walking,running,sway,pace,lookX,lookY}=state;
 updateWatch(state.time);
 if(phone&&!prevPhone)oldPage='';
 if(phone)page(phone);
 if(!prevPhone&&phone)unlock.play();
 if(state.reel&&prevShot!==undefined&&state.shots>prevShot)click.play();
 prevShot=state.reel?state.shots:undefined;
 if(prevLight!==undefined&&!phone&&state.switchOn!==prevLight)click.play();
 prevLight=state.switchOn;prevPhone=!!phone;
 unlock.advance(dt*1.35);
 const press=click.advance(dt);
 button.position.y=-.14*Math.sin(Math.PI*press);

 lift+=(Number(!!phone)-lift)*(1-Math.exp(-dt*15));
 const ratio=cam.aspect=innerWidth/innerHeight;
 cam.fov=ratio<.8?Math.min(94,55/ratio):52;cam.updateProjectionMatrix();
 const vertical=ratio<.82;
 const bx=Math.sin(pace*2.1)*walking,by=Math.cos(pace*4.2)*walking;
 const breath=.13*Math.sin(t*2.2)+sway*Math.sin(t*13)*.18;
 lagX=T.MathUtils.lerp(lagX,T.MathUtils.clamp(lookX,-1,1),dt*9);lagY=T.MathUtils.lerp(lagY,T.MathUtils.clamp(lookY,-1,1),dt*9);
 const x=vertical?8.3:Math.min(21,9.55*ratio);
 right.position.set(x+bx*.96+lagX*1.55+lift*5,-11.37+breath+by*.56-lift*10-running*2.3-lagY,-39.6+bx*.83);
 right.rotation.set(.18+.023*Math.sin(Math.PI*press)+by*.029+lagY*.048-running*.24,.39+lagX*.09+bx*.027,.24-.1*running+bx*.043);
 right.visible=lift<.98;left.visible=lift>.012;
 left.position.set((vertical?0:-1.2)-(1-lift)*9+bx*.16,1.38-(1-lift)*26+breath*.35+by*.08,-22.7-(1-lift)*5+(vertical?8:0));
 left.rotation.set(-.05-.56*(1-lift),.11+.22*(1-lift)+lagX*.06,.038+.24*(1-lift)+sway*.012);
 backlight.position.copy(left.position).add(V(0,0,4));backlight.intensity=lift*36;
 led.color.setHex(light?0x98fac0:0x672112);edgeMat.color.setHex(light?0xffeec3:0x181818);
 fill.intensity=light?1.3:.78;
 if(state.reel)align??=recorder(right);
 if(align){
  const holding=align(state,t,dt,cam,right);
  if(holding){
   fill.intensity=1.36;
   backlight.position.copy(right.position).add(V(-6,5,12));backlight.intensity=7
  }
 }
 renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,cam);renderer.autoClear=true
 }
}
