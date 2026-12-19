import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Physical dimensions are in centimetres, like the existing Blender view model.
// The lens's exact vertical field is the angle subtended by the open monitor.
const ratio=1.5,glassH=8.1,glassW=glassH*ratio,glassZ=6.92,hinge=3.56;
const cx=-(hinge+.94+glassW/2),cy=7.34;
const heightFraction=aspect=>Math.min(.628,aspect*.87/ratio);
const v=(...d)=>new T.Vector3(...d);
function texture(width,height,paint){
 const c=document.createElement('canvas');c.width=width;c.height=height;
 if(paint)paint(c.getContext('2d'),width,height);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function brushed(){
 return texture(512,256,(c,w,h)=>{
  c.fillStyle='#b4b2a7';c.fillRect(0,0,w,h);
  let n=1904;const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<16000;i++){c.fillStyle=rand()<.4?'#fffce934':'#100e0b2b';c.fillRect(rand()*w,rand()*h,rand()*5+.35,rand()+.2)}
  for(let i=0;i<84;i++){const x=rand()*w,y=rand()*h;c.strokeStyle=i%3?'#14181836':'#f8ebc890';c.lineWidth=.6+rand()*.81;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*48,y+rand()*16-4);c.stroke()}
 })
}
export function recorder(parent){
 const rig=new T.Group();rig.visible=false;parent.add(rig);
 const shell=new T.Group();rig.add(shell);
 const map=brushed(),caseMat=(color,shine=12,spec=0x262924)=>new T.MeshPhongMaterial({color,map,shininess:shine,specular:spec});
 const graphite=caseMat(0x2a3030),dust=caseMat(0x49504d),silver=caseMat(0xa6aba1,19,0x686963),hard=caseMat(0x141919,8,0x141818);
 const rim=caseMat(0x777c75),rubber=caseMat(0x181818),ember=new T.MeshBasicMaterial({color:0xe0492b});
 const body=(g,m,x,y,z,p=shell)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
 function box(x,y,z,w,h,d,r,m){return body(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
 function wheel(x,y,z,r,h,m){const a=body(new T.CylinderGeometry(r,r,h,38),m,x,y,z);a.rotation.x=Math.PI/2;return a}
 function sign(s,x,y,z,w,h,light=false,turn=0){
  const bitmap=texture(512,110,(c,b,a)=>{
   if(light){c.fillStyle='#d8c9a7';c.fillRect(0,0,b,a);c.fillStyle='#141918'}
   else c.fillStyle='#c1c3b0';
   c.font='bold 75px Consolas, monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(s,b*.5,a*.56,b*.94)
  });
  const m=new T.MeshBasicMaterial({map:bitmap,transparent:true,depthWrite:false});
  body(new T.PlaneGeometry(w,h),m,x,y,z).rotation.z=turn
 }
 // The grip is the handle under the body. The lamp becomes a shoe-mounted spotlight.
 box(.08,4.26,-.26,3.28,2.5,4.7,.31,hard);
 box(.08,5.4,-.6,5.9,2.12,11.9,.4,graphite);
 box(.12,8.2,.08,6.74,7.04,11.47,.72,graphite);
 box(.12,8.3,5.59,6.16,6.6,.65,.34,dust);
 box(.17,7.2,6.24,4.91,5.36,1.72,.44,hard);
 box(.17,7.31,7.14,4.55,4.83,.23,.11,graphite);
 box(.17,5.06,7.22,3.93,.47,.16,.04,rim);
 for(let j=0;j<5;j++)box(.17,5.98+j*.244,7.25,3.72,.073,.137,.026,hard);
 box(.18,8.01,7.26,3.59,1.06,.071,.04,hard);
 sign('BATT   7.2 V',.18,8.01,7.31,3.15,.62);
 sign('CAM 03',.2,9.05,7.322,3.94,.86,true,.048);
 box(.62,11.324,3.4,3.3,2.3,5.45,.48,hard);
 for(const [z,r,w,m] of [[5.95,1.55,.6,dust],[6.52,1.57,.6,hard],[6.88,1.443,.18,rim],[7.5,1.7,1.07,rubber],[8.04,1.29,.07,hard],[8.1,.84,.034,caseMat(0x13352f,52,0x80ae96)]])wheel(.65,11.72,z,r,w,m);
 body(new T.TorusGeometry(1.401,.34,14,48),rubber,.65,11.72,7.96);
 body(new T.TorusGeometry(.9,.073,7,48),dust,.65,11.72,8.08);
 for(let i=0;i<20;i++){
  const a=i*Math.PI/10;box(.65+Math.sin(a)*1.55,11.72+Math.cos(a)*1.55,6.54,.102,.064,.62,.018,rim).rotation.z=-a
 }
 for(let i=0;i<3;i++)box(-2.25+i*.61,11.77,.14,.41,.38,2.81,.09,hard);
 wheel(-2.641,10.48,5.969,.43,.18,hard);
 wheel(-2.641,10.48,6.099,.26,.089,ember);
 box(-3.354,7.38,5.53,.524,4.337,1.314,.168,rim);
 for(let j=0;j<2;j++)box(-3.364,6.037+2.827*j,5.91,.646,1.145,1.353,.16,graphite);
 // Fold-out display with a recessed glass plane, laminated edge, tape and controls.
 box(cx,cy-.084,6.127,glassW+1.81,glassH+1.69,1.24,.298,hard);
 box(cx,cy-.084,6.545,glassW+1.691,glassH+1.62,.604,.209,rim);
 box(cx,cy-.084,6.727,glassW+1.563,glassH+1.526,.294,.126,graphite);
 box(cx,cy,6.85,glassW+.22,glassH+.246,.085,.028,hard);
 for(const k of [-1,1])for(const j of [-1,1]){
  const x=cx+k*(glassW*.5+.493),y=cy+j*(glassH*.5+.412);
  wheel(x,y,6.904,.116,.072,silver);
  box(x,y,6.951,.158,.033,.013,.005,hard).rotation.z=k*j*.72
 }
 sign('DV   /   3CCD',cx-4.186,cy-4.522,6.895,3.26,.456);
 sign('FOCUS   +',cx+1.291,cy-4.52,6.896,2.2,.422);
 sign('J S   •   0 3',cx,cy+4.393,6.919,2.9,.344);
 for(let j=0;j<3;j++){
  const x=cx+3.29+.936*j;
  box(x,cy-4.485,6.987,.763,.416,.279,.097,hard);
  box(x,cy-4.485,7.131,.26,.035,.012,0,silver);
  if(j===2)box(x,cy-4.485,7.131,.035,.26,.012,0,silver)
 }
 // Merge static geometry once. Only the glass and its overlay change.
 const groups=new Map();
 shell.updateMatrixWorld(true);
 for(const o of shell.children){
  const clone=o.geometry.clone().applyMatrix4(o.matrix);
  if(!groups.has(o.material))groups.set(o.material,[]);
  groups.get(o.material).push(clone.index?clone.toNonIndexed():clone);
  o.geometry.dispose()
 }
 shell.clear();
 for(const [m,list] of groups){
  const built=mergeGeometries(list);shell.add(new T.Mesh(built,m));list.forEach(a=>a.dispose())
 }
 const screen=texture(900,600);screen.generateMipmaps=false;screen.minFilter=T.LinearFilter;
 const c=screen.image.getContext('2d'),film=new T.MeshBasicMaterial({color:0x081812});
 body(new T.PlaneGeometry(glassW,glassH),film,cx,cy,glassZ,rig);
 body(new T.PlaneGeometry(glassW,glassH),new T.MeshBasicMaterial({map:screen,transparent:true,depthWrite:false}),cx,cy,glassZ+.009,rig);
 let key='',lastShot=-10,was=0,current=null,lift=0;
 const edgeLight=new T.PointLight(0x86dfc6,0,25,1.6);edgeLight.position.set(-3.6,6.1,12.8);rig.add(edgeLight);
 function reticle(h,clock,hot){
  const k=[h.ready,h.lens,hot,clock,h.reverse>0].join('|');if(key===k)return;key=k;
  const col=h.reverse>0?'#ff9373':h.ready?'#caffd5':'#fff3d8';
  c.clearRect(0,0,900,600);
  const g=c.createLinearGradient(0,0,0,600);
  g.addColorStop(0,'#051b1a98');g.addColorStop(.25,'#12352c09');
  g.addColorStop(.74,'#214d3807');g.addColorStop(1,'#031311a8');
  c.fillStyle=g;c.fillRect(0,0,900,600);
  c.fillStyle='#04120e29';for(let y=2;y<600;y+=5)c.fillRect(0,y,900,1.5);
  c.strokeStyle=col;c.fillStyle=col;c.lineWidth=4;c.shadowColor='#040607';c.shadowBlur=4;
  c.textAlign='left';c.font='bold 25px Consolas, monospace';c.fillText('CAM 03   |   SP',34,48);
  c.textAlign='right';c.fillText(clock||'04:12',857,48);
  c.strokeRect(782,548,62,25);c.fillRect(846,554,5,13);for(let i=0;i<4;i++)c.fillRect(788+13*i,553,9,15);
  c.strokeStyle='#cceddf84';c.lineWidth=2;
  for(let i=0;i<2;i++){
   c.beginPath();c.moveTo(135,230+i*140);c.lineTo(144,230+i*140);c.moveTo(765,230+i*140);c.lineTo(756,230+i*140);c.stroke()
  }
  c.strokeStyle=col;c.lineWidth=4;
  for(const s of [-1,1])for(const p of [-1,1]){
   const x=450+s*315,y=300+p*210;c.beginPath();c.moveTo(x-s*59,y);c.lineTo(x,y);c.lineTo(x,y-p*44);c.stroke()
  }
  c.fillStyle='#ff7c62';c.beginPath();c.arc(46,558,9,0,Math.PI*2);c.fill();
  c.textAlign='left';c.fillText(hot?'SAVE':'REC',67,566);
  c.fillStyle=col;c.font='bold 31px "Microsoft YaHei", sans-serif';c.textAlign='center';
  c.fillText(h.lens||(h.ready?'已对焦':'手动对焦'),450,566,568);
  screen.needsUpdate=true
 }
 film.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float l = dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    vec3 p = pow(max(vec3(.001),diffuseColor.rgb),vec3(.78));
    diffuseColor.rgb = mix(p,vec3(.64,1.13,.88)*pow(l,.77),.44)+vec3(.001,.006,.004);
  `)
 };
 return function align(state,t,dt,cam,right){
  const g=state.reel,h=state.card;
  if(!g||!h||h.hideHands){
   rig.visible=false;lift=0;current=null;if(g)right.visible=false;return false
  }
  if(current!==g){current=g;lift=0;lastShot=-10;was=state.shots||0;key=''}
  const raised=!!g.film,third=state.chapter===3;
  if(was!==state.shots){was=state.shots;lastShot=t}
  lift+=(Number(raised)-lift)*(1-Math.exp(-dt*(raised?23:19)));
  const upright=heightFraction(cam.aspect);
  rig.visible=third||lift>.009;
  if(!rig.visible)return false;
  if(film.map!==state.capture){
    film.map=state.capture||null;film.color.setHex(film.map?0xffffff:0x071912);film.needsUpdate=true
  }
  right.visible=true;
  const kick=Math.min(1,Math.max(0,(t-lastShot)/.17)),jolt=Math.sin(kick*Math.PI);
  const depth=glassH/(2*Math.tan(cam.fov*Math.PI/360)*upright);
  const frac=1-lift,vertical=cam.aspect<.9;
  const breath=Math.sin(t*1.37)*.019+state.walking*Math.sin(state.pace*4)*.047;
  const px=vertical?8.6:Math.min(17.4,8.13*cam.aspect);
  const py=third?(vertical?-24.5:-18.84):-21.4;
  const distance=depth+glassZ;
  const mid=4*lift*frac;
  right.position.set(-cx*lift+px*frac+.59*mid,
   -cy*lift+py*frac+breath-.13*jolt-3*mid,
   -distance*lift-(vertical?34.6:37)*frac+.29*jolt);
  right.rotation.set(.038*frac+.016*jolt,.24*frac,-.053*frac-.11*mid);
  edgeLight.intensity=lift*5;
  ember.color.setHex(t-lastShot<.32?0xfcffc6:raised?0xff5134:0x54201b);
  reticle(h,state.time,t-lastShot<.33);
  return true
 }
}

// One offscreen render per raised frame; no GPU readback until the shutter.
export function sight(renderer,camera){
 const scan=new T.PerspectiveCamera(44,ratio,.076,325);scan.layers.mask=camera.layers.mask;
 const width=innerWidth<690?648:900,height=width/ratio;
 const target=new T.WebGLRenderTarget(width,height,{depthBuffer:true,stencilBuffer:false});
 target.texture.colorSpace=T.SRGBColorSpace;
 let latest=null,lastTime=-1;
 function draw(scene,room,g,view){
  if(g.film){
   room.pass(g,true);
   scan.fov=2*Math.atan(Math.tan(camera.fov*Math.PI/360)*heightFraction(camera.aspect))*180/Math.PI;
   scan.position.copy(camera.position);scan.quaternion.copy(camera.quaternion);scan.updateProjectionMatrix();
   const old=renderer.getRenderTarget();
   try{
    renderer.setRenderTarget(target);renderer.render(scene,scan);
    latest=g;lastTime=g.elapsed;view.capture=target.texture
   }finally{renderer.setRenderTarget(old)}
  }
  room.pass(g,false);
  renderer.render(scene,camera)
 }
 function read(g){
  if(g!==latest||g.elapsed-lastTime>.6)return null;
  const img=document.createElement('canvas');img.width=width;img.height=height;
  const ctx=img.getContext('2d'),out=ctx.createImageData(width,height);
  const data=new Uint8Array(width*height*4),row=width*4;
  renderer.readRenderTargetPixels(target,0,0,width,height,data);
  for(let i=0;i<height;i++)out.data.set(data.subarray(i*row,i*row+row),(height-1-i)*row);
  ctx.putImageData(out,0,0);
  ctx.globalCompositeOperation='screen';ctx.globalAlpha=.33;ctx.drawImage(img,0,0);ctx.globalAlpha=1;
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='#bcf2cf';ctx.font='bold '+Math.round(width/38)+'px Consolas,monospace';ctx.shadowColor='#040404';ctx.shadowBlur=4;
  ctx.fillText('CAM 03   /   '+(g.hud().clock||'PLAY'),width*.044,height*.92);
  return img.toDataURL('image/jpeg',.87)
 }
 return {read,draw}
}
