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
  c.fillStyle='#b0b2aa';c.fillRect(0,0,w,h);
  let n=1904;const rand=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<16000;i++){c.fillStyle=rand()<.4?'#fffce934':'#100e0b2b';c.fillRect(rand()*w,rand()*h,rand()*5+.35,rand()+.2)}
  for(let y=0;y<h;y+=2){c.fillStyle=y%6?'#12171312':'#ceceba1a';c.fillRect(0,y,w,1)}
  for(let i=0;i<121;i++){const x=rand()*w,y=rand()*h;c.strokeStyle=i%3?'#14181836':'#f8ebc890';c.lineWidth=.6+rand()*.81;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*48,y+rand()*16-4);c.stroke()}
 })
}
export function recorder(parent){
 const rig=new T.Group();rig.visible=false;parent.add(rig);
 const shell=new T.Group();rig.add(shell);
 const map=brushed(),caseMat=(color,shine=11,spec=0x252827)=>{
  const m=new T.MeshPhongMaterial({color,map,shininess:shine,specular:spec});
  m.customProgramCacheKey=()=>'dv-wear-8';
  m.onBeforeCompile=s=>{
   const shared='varying vec3 dvPos; varying vec3 dvNormal;\n';
   s.vertexShader=shared+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\ndvPos=position;dvNormal=normal;');
   s.fragmentShader=shared+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 stone=fract(dvPos*vec3(12.86,15.13,19.11));
    stone+=dot(stone,stone.zxy+31.143);
    float wear=fract((stone.x+stone.z)*stone.y);
    vec3 facing=abs(normalize(dvNormal));
    float bevel=1.-smoothstep(.805,.993,max(max(facing.x,facing.y),facing.z));
    float rubbed=.42+.31*sin(dvPos.x*4.3+dvPos.y*2.6)+.22*cos(dvPos.z*9.1+dvPos.x);
    diffuseColor.rgb+=vec3(.077,.072,.06)*bevel*rubbed*(.37+.63*wear);
    diffuseColor.rgb*=.963+.067*wear;
   `)
  };
  return m
 };
 const graphite=caseMat(0x343c3b),dust=caseMat(0x495654),silver=caseMat(0x9aa194,19,0x545752),hard=caseMat(0x191e1e,8,0x141818);
 const rim=caseMat(0x777c75),rubber=caseMat(0x181818),ember=new T.MeshBasicMaterial({color:0xe0492b});
 const body=(g,m,x,y,z,p=shell)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
 function box(x,y,z,w,h,d,r,m){return body(r?new RoundedBoxGeometry(w,h,d,r<=.13?1:2,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
 function wheel(x,y,z,r,h,m){const a=body(new T.CylinderGeometry(r,r,h,38),m,x,y,z);a.rotation.x=Math.PI/2;return a}
 function sign(s,x,y,z,w,h,light=false,turn=0){
  const bitmap=texture(512,110,(c,b,a)=>{
   if(light){
    c.fillStyle='#c6b696';c.beginPath();c.moveTo(0,4);c.lineTo(b,0);
    for(let j=0;j<=12;j++)c.lineTo(b-(j*7)%11,a*j/12);
    c.lineTo(2,a-4);c.closePath();c.fill();
    for(let j=0;j<73;j++){
     c.fillStyle=j%2?'#72574543':'#faf4d938';c.fillRect((j*79)%b,(j*37)%a,1+(j*17)%21,1+(j%2))
    }
    c.fillStyle='#171d19'
   }
   else c.fillStyle='#c1c3b0';
   c.font='bold 75px Consolas, monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(s,b*.5,a*.56,b*.94)
  });
  const m=new T.MeshBasicMaterial({map:bitmap,transparent:true,depthWrite:false});
  body(new T.PlaneGeometry(w,h),m,x,y,z).rotation.z=turn
 }
 // The glove holds the torch barrel. Split saddles land on its two collars,
 // leaving the thumb and the moving switch clear under the camera rail.
 for(const [z,radius,top] of [[-7.037,2.13,5.63],[5.025,2.088,5.63]]){
  body(new T.TorusGeometry(radius,.148,7,32,Math.PI),rubber,0,0,z);
  const foot=z>0?.31:0;
  box(foot,(top+1.91)/2,z,1.55,top-1.91,.952,.158,hard);
  box(0,2.33,z,2.24,.68,1.059,.143,graphite);
  box(0,4.89,z,2.27,.77,1.11,.106,dust);
  wheel(foot,3.27,z+.487,.232,.117,rim);
  wheel(foot,3.27,z+.554,.137,.034,hard);
  box(foot,3.27,z+.58,.168,.039,.021,.006,dust).rotation.z=.64;
  box(0,5.49,z,3.51,.42,1.36,.103,hard)
 }
 box(.08,5.681,-.613,5.94,.463,13.89,.154,graphite);
 box(.12,8.74,.08,6.74,5.96,11.47,.67,graphite);
 box(.12,5.865,.06,6.44,.095,11.27,.039,rubber);
 box(.12,8.57,5.59,6.16,5.96,.65,.274,dust);
 box(.17,7.2,6.24,4.91,5.36,1.72,.44,hard);
 box(.17,7.31,7.14,4.55,4.83,.23,.11,graphite);
 box(.17,5.06,7.22,3.93,.47,.16,.04,rim);
 for(let j=0;j<5;j++)box(.17,5.98+j*.244,7.25,3.72,.073,.137,.026,hard);
 for(const s of [-1,1])box(.17+2.06*s,7.28,7.22,.096,4.38,.11,.039,rubber);
 box(-1.77,9.49,7.23,.73,.215,.186,.065,rim);
 box(.18,8.01,7.26,3.59,1.06,.071,.04,hard);
 sign('BATT   7.2 V',-.551,8.01,7.31,2.32,.488);
 sign('CAM 03',-.504,9.04,7.322,2.495,.71,true,.042);
 box(-1.674,5.34,7.36,.791,.177,.102,.044,rubber);
 for(let i=0;i<4;i++)box(-1.926+.136*i,5.34,7.418,.043,.099,.02,.007,dust);
 box(.62,11.324,3.4,3.3,2.3,5.45,.48,hard);
 for(const [z,r,w,m] of [[5.95,1.55,.6,dust],[6.52,1.57,.6,hard],[6.88,1.443,.18,rim],[7.5,1.7,1.07,rubber],[8.04,1.29,.07,hard],[8.1,.84,.034,caseMat(0x13352f,52,0x80ae96)]])wheel(.65,11.72,z,r,w,m);
 body(new T.TorusGeometry(1.401,.34,14,48),rubber,.65,11.72,7.96);
 body(new T.TorusGeometry(.9,.073,7,48),dust,.65,11.72,8.08);
 for(let i=0;i<20;i++){
  const a=i*Math.PI/10;box(.65+Math.sin(a)*1.55,11.72+Math.cos(a)*1.55,6.54,.102,.064,.62,.018,rim).rotation.z=-a
 }
 for(let i=0;i<3;i++)box(-2.25+i*.61,11.77,.14,.41,.38,2.81,.09,hard);
 wheel(-2.641,10.48,5.969,.421,.18,rim);
 wheel(-2.641,10.48,6.033,.34,.163,rubber);
 wheel(-2.641,10.48,6.155,.214,.102,ember);
 body(new T.TorusGeometry(.226,.029,6,20),dust,-2.641,10.48,6.159);
 box(-3.354,7.38,5.53,.524,4.337,1.314,.168,rim);
 for(let j=0;j<2;j++){
  const y=6.037+2.827*j;
  box(-3.364,y,5.91,.646,1.145,1.353,.16,graphite);
  for(const side of [-1,1])box(-3.364,y+side*.436,5.926,.656,.068,1.36,.027,rim)
 }
 box(-3.364,7.42,5.998,.618,1.562,1.245,.12,hard);
 for(let j=0;j<5;j++)box(-3.367,7.012+j*.188,6.604,.521,.048,.087,.018,dust);
 // Fold-out display with a recessed glass plane, laminated edge, tape and controls.
 box(cx,cy-.084,6.127,glassW+1.81,glassH+1.69,1.24,.298,hard);
 box(cx,cy-.084,6.545,glassW+1.691,glassH+1.62,.604,.209,rim);
 box(cx,cy-.084,6.727,glassW+1.563,glassH+1.526,.294,.126,graphite);
 box(cx,cy,6.85,glassW+.22,glassH+.246,.085,.028,hard);
 for(const k of [-1,1])for(const j of [-1,1]){
  const x=cx+k*(glassW*.5+.493),y=cy+j*(glassH*.5+.412);
  wheel(x,y,6.888,.153,.051,rubber);
  wheel(x,y,6.904,.106,.072,silver);
  box(x,y,6.951,.158,.033,.013,.005,hard).rotation.z=k*j*.72
 }
 for(const s of [-1,1]){
  box(cx+s*(glassW*.5+.198),cy,6.892,.033,7.917,.047,.012,dust);
  box(cx,cy+s*(glassH*.5+.194),6.89,11.932,.036,.039,.014,dust)
 }
 for(let j=0;j<7;j++){
  const x=cx-5.424+j*.189;
  box(x,cy+4.388,6.89,.077,.273,.036,.026,rubber)
 }
 for(let j=0;j<5;j++)wheel(cx-1.714+j*.219,cy-4.53,6.89,.056,.034,rubber);
 sign('DV   /   3CCD',cx-4.186,cy-4.522,6.895,3.26,.456);
 sign('FOCUS   +',cx+1.291,cy-4.52,6.896,2.2,.422);
 sign('J S   •   0 3',cx,cy+4.393,6.919,2.9,.344);
 for(let j=0;j<3;j++){
  const x=cx+3.29+.936*j;
  box(x,cy-4.485,6.923,.876,.509,.107,.065,rubber);
  box(x,cy-4.485,6.998,.715,.367,.249,.089,graphite);
  if(j===0)wheel(x,cy-4.485,7.132,.063,.035,rim);
  else box(x,cy-4.485,7.131,.26,.035,.012,0,silver);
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
 const overlay=body(new T.PlaneGeometry(glassW,glassH),new T.MeshBasicMaterial({map:screen,transparent:true,depthWrite:false}),cx,cy,glassZ+.009,rig);
 let key='',lastShot=-10,was=0,current=null,lift=0;
 const localCentre=v(cx,cy,glassZ),offset=v(),pose=v(),turn=new T.Quaternion(),angles=new T.Euler();
 let lastAligned=-Infinity;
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
    #ifdef USE_MAP
     float sheen=1.-smoothstep(.012,.099,abs(vMapUv.y-.59*vMapUv.x-.706));
     diffuseColor.rgb+=vec3(.004,.009,.008)*sheen;
    #endif
  `)
 };
 return function align(state,t,dt,cam,right){
  const g=state.reel,h=state.card,third=state.chapter===3;
  const tail=third&&current===g&&g&&!g.film&&!g.locked&&h?.camera&&!h.cinematic;
  if(!g||!h||(h.hideHands&&!tail)){
   rig.visible=false;lift=0;current=null;if(g)right.visible=false;return false
  }
  if(current!==g||t-lastAligned>.245||t<lastAligned){
   current=g;lift=0;lastShot=-10;was=state.shots||0;key=''
  }
  lastAligned=t;
  const raised=!!g.film;
  if(was!==state.shots){was=state.shots;lastShot=t}
  const steady=!!state.steady;
  // One reversible travel coordinate. A press in mid-travel reverses
  // direction without resetting the prop or moving the world camera.
  const duration=third?(raised?.204:.172):(raised?.241:.213);
  const delta=Math.min(.12,Math.max(0,dt))/duration;
  lift=steady?Number(raised):T.MathUtils.clamp(lift+(raised?delta:-delta),0,1);
  if(lift===0){rig.visible=false;return false}
  const join=third?0:.172;
  const exchange=third?1:T.MathUtils.smoothstep(lift,0,join);
  const phase=Math.max(0,(lift-join)/(1-join));
  const a=1-(1-phase)*(1-phase)*(1+.643*phase);
  rig.visible=a>0;
  right.visible=true;
  // Cutting the signal immediately keeps a lowered monitor from exposing
  // the other world. The response of the body and shutter stays independent.
  if(raised&&state.capture&&film.map!==state.capture){
   film.map=state.capture;film.needsUpdate=true
  }
  film.color.setHex(raised&&state.capture?0xffffff:0x000000);
  overlay.visible=raised;
  const frac=1-a,arc=4*a*frac,vertical=cam.aspect<.86;
  const kick=T.MathUtils.clamp((t-lastShot)/.149,0,1);
  const impulse=steady?0:Math.sin(kick*Math.PI)*(1-kick)*a;
  const tan=Math.tan(cam.fov*Math.PI/360);
  const focused=glassH/(2*tan*heightFraction(cam.aspect));
  const rest=vertical?25.93:30.08;
  const depth=T.MathUtils.lerp(rest,focused,a)+.086*impulse;
  const height=2*tan*depth;
  const sway=steady?0:arc*Math.sin(t*1.37)*.038;
  // Pivot at the glass centre to avoid sideways jumps on narrow devices.
  angles.set(.087*frac+.0023*impulse,.231*frac,-.057*frac-.047*arc);
  turn.setFromEuler(angles);
  offset.copy(localCentre).applyQuaternion(turn);
  const dx=height*cam.aspect*((vertical?.163:.159)*frac+.015*arc);
  const dy=-height*((vertical?.632:.732)*frac+.013*arc)+sway-.043*impulse;
  pose.set(dx,dy,-depth).sub(offset);
  right.position.lerp(pose,exchange);right.quaternion.slerp(turn,exchange);
  edgeLight.intensity=raised?a*4.3:0;
  ember.color.setHex(!raised?0x321918:t-lastShot<.234?0xfdcb91:0xf3442c);
  if(raised)reticle(h,state.time,t-lastShot<.33);
  return rig.visible
 }
}

// One offscreen render per raised frame; no GPU readback until the shutter.
export function sight(renderer,camera){
 const scan=new T.PerspectiveCamera(44,ratio,.076,325);scan.layers.mask=camera.layers.mask;
 const width=innerWidth<690?648:900,height=width/ratio;
 const target=new T.WebGLRenderTarget(width,height,{depthBuffer:true,stencilBuffer:false});
 target.texture.colorSpace=T.SRGBColorSpace;
 let latest=null,lastTime=-1,physical=null,lastScene=null,stamp='';
 function draw(scene,room,g,view){
  if(g.film){
   room.pass(g,true);
   scan.fov=2*Math.atan(Math.tan(camera.fov*Math.PI/360)*heightFraction(camera.aspect)/Math.max(1,g.detailZoom||1))*180/Math.PI;
   scan.position.copy(camera.position);scan.quaternion.copy(camera.quaternion);scan.updateProjectionMatrix();
   const old=renderer.getRenderTarget();
   try{
    renderer.setRenderTarget(target);renderer.render(scene,scan);
    latest=g;lastScene=scene;lastTime=g.elapsed;stamp=view.time;view.capture=target.texture
   }finally{renderer.setRenderTarget(old)}
  }else{
   // End the exposure after any synchronous shot event from this tick.
   latest=null;lastScene=null;view.capture=null
  }
  room.pass(g,false);
  renderer.render(scene,camera)
 }
 // The second exposure uses the same lens, position, and animation instant.
 // The main scene has already returned to its physical pass. We can draw it
 // here without rendering a second camera on every frame or including hands.
 function read(g){
  if(g!==latest||!lastScene||g.elapsed-lastTime>.6)return null;
  const img=document.createElement('canvas');img.width=width;img.height=height;
  const ctx=img.getContext('2d'),out=ctx.createImageData(width,height);
  const data=new Uint8Array(width*height*4),row=width*4;
  function expose(buffer,other){
   renderer.readRenderTargetPixels(buffer,0,0,width,height,data);
   for(let i=0;i<height;i++)out.data.set(data.subarray(i*row,i*row+row),(height-1-i)*row);
   ctx.putImageData(out,0,0);
   ctx.save();
   ctx.globalCompositeOperation='screen';ctx.globalAlpha=.33;ctx.drawImage(img,0,0);ctx.globalAlpha=1;
   ctx.globalCompositeOperation='source-over';
   ctx.fillStyle=other?'#e9d9ad':'#bcf2cf';
   ctx.font='bold '+Math.round(width/38)+'px Consolas,monospace';
   ctx.shadowColor='#040404';ctx.shadowBlur=4;
   ctx.fillText((other?'EYE   ':'CAM 03')+'   /   '+(stamp||'PLAY'),width*.044,height*.92);
   ctx.restore();
   return img.toDataURL('image/jpeg',.89)
  }
  const still=expose(target,false);
  const old=renderer.getRenderTarget();
  try{
   physical??=target.clone();
   renderer.setRenderTarget(physical);
   renderer.render(lastScene,scan);
   return {still,other:expose(physical,true)}
  }finally{renderer.setRenderTarget(old)}
 }
 return {read,draw}
}
