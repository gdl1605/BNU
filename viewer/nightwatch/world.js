import sceneData from './scene.json';
import poses from './hands.json';
import {cullCampus} from './square-culling.js';
import {moonSurface,lunarDisc,nightField,lightField,lampFade,emergencyLamp,lampMist} from './square-night.js';
import {hallWindows} from './square-facade.js';
import {zeroStages} from './zero-room.js';
import {campusLife} from './square-life.js';
import {morningRide} from './square-rider.js';
import {earlyClass} from './square-morning.js';
import {stagePresence} from './presence-stage.js';
import {makeWalkback} from './walkback-actor.js';
import {viewport} from './screen-quality.js';
import {dressSurfaces} from './square-surface.js';
import {placeInstances,vegetation} from './square-vegetation.js';
import {makeStudio} from './cast-studio.js';
import {makeCinema} from './cinema.js';
import {makeFinale} from './finale.js';
import {sight} from './camcorder.js';
import {fourthFloor} from './corridor.js';
import {MeshoptDecoder as decoder} from 'meshoptimizer';
import {plazaWalls} from './engine.js';
import {atmosphere} from './beam.js';
import {haunt} from './haunt.js';
import {lunge} from './actor.js';
import {setDress} from './set.js';
import {viewmodel} from './viewmodel.js';import * as T from 'three';

// Decode directly into a typed buffer where supported. Keep the fallback
// free of an intermediate array of one JavaScript number per compressed byte.
export function packedBytes(text){
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(text);
 const raw=atob(text),out=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);
 return out
}

export async function world(preset,report=()=>{}){
const scene=new T.Scene(), camera=new T.PerspectiveCamera(64,1,.09,325);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
document.body.prepend(renderer.domElement);camera.rotation.order='YXZ';
const v=(x,y,z)=>new T.Vector3(x,y,z);
const basic=c=>new T.MeshBasicMaterial({color:c});
function mesh(g,m,x=0,y=0,z=0,parent=scene){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
}
let seed=19;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
scene.fog=new T.FogExp2(0x203839,.018);
const hemi=new T.HemisphereLight(0x90bfba,0x474e53,.5);scene.add(hemi);
const moonLight=new T.DirectionalLight(0x95d4cf,1.25);
moonLight.position.set(-42,37,-24);scene.add(moonLight);
const sky=mesh(new T.SphereGeometry(230,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{lunarRock:{value:moonSurface()},dawn:{value:0},dimming:{value:1},time:{value:0},blood:{value:0},moon:{value:v(-.84,.44,-.49).normalize()}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform float time,blood,dimming,dawn;uniform vec3 moon;uniform sampler2D lunarRock;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=noise(p)*a;p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
 void main(){vec3 d=normalize(dir);float h=max(0.,d.y);
 vec2 uv=d.xz/(h+.12)*2.5;uv.x+=time*.009;
 float n=fbm(uv);float edge=smoothstep(.29,.72,n);
 float dist=distance(d,moon);
 vec3 light=mix(vec3(.68,.88,.96),vec3(1.,.082,.021),blood);
 vec3 col=mix(vec3(.014,.049,.051),vec3(.001,.004,.008),smoothstep(0.,.65,h));
 col+=light*(.018/(.04+dist*dist*5.))*(1.-edge*.86);
 col+=light*pow(max(0.,1.-dist*2.),4.)*.225;
 col*=1.-edge*.63;
 ${lunarDisc}
 col=mix(vec3(.011,.024,.037),col,smoothstep(-.02,.21,h));
 vec3 sunrise=normalize(vec3(.19,.12,-.96));
 float delta=distance(d,sunrise);
 vec3 warm=mix(vec3(1.,.642,.38),vec3(.226,.49,.79),smoothstep(.006,.54,h));
 warm=mix(warm,vec3(.93,.785,.627),edge*.69);
 warm+=(.19/(delta*.58+.052))*vec3(.59,.232,.084)*(.93-.5*edge);
 warm=mix(warm,vec3(1.,.95,.72),1.-smoothstep(.037,.044,delta));
 warm=mix(vec3(.54,.395,.31),warm,smoothstep(-.07,.04,d.y));
 float sunriseMix=smoothstep(0.,1.,dawn);
 vec3 blueHour=vec3(.41,.135,.058)*pow(max(0.,1.-h*2.4),3.)*(1.-.76*edge);
 warm+=blueHour*(1.-sunriseMix);
 gl_FragColor=vec4(mix(col*dimming,warm,sunriseMix),1.);
 #include <colorspace_fragment>
 }`}));
const payload={...sceneData,...poses};
document.getElementById('sceneData')?.remove();
 const objs={},layout=payload.layout,windows={value:1};
 const totalAssets=Object.keys(payload).length-1;
 let loaded=0;
 report('读取校园影像',loaded,totalAssets);
await decoder.ready;
await Promise.all(Object.entries(payload).map(async([k,row])=>{
 if(k==='layout')return;
 const {data,count,size,offset,scale,lo,xf}=row;
 const packed=packedBytes(data);
 // Reclaim the large source strings once the compressed bytes are owned.
 row.data=null;
 const raw=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 report('读取校园影像',++loaded,totalAssets);
 if(k==='rig'){objs.rig=raw;return}
 // The meshoptimizer stream stores positions at 16 bits per component.
 // Keep world geometry quantized on the GPU too. Meshes that get CPU
 // transforms, UV generation or the separate window shader keep float data.
 const quantized=!['bell','paving','banner'].includes(k)&&!k.endsWith('glass');
 const index=size<=65535?new Uint16Array(count):new Uint32Array(count);
 const buf=new Uint8Array(size*12);
 decoder.decodeIndexBuffer(new Uint8Array(index.buffer),count,index.BYTES_PER_ELEMENT,new Uint8Array(raw,0,offset));
 decoder.decodeVertexBuffer(buf,size,12,new Uint8Array(raw,offset));
 const g=new T.BufferGeometry(),q=new Uint16Array(buf.buffer);
 const p=quantized?new Uint16Array(size*3):new Float32Array(size*3),n=new Int8Array(size*3),c=new Uint8Array(size*3);
 for(let i=0;i<size;i++)for(let j=0;j<3;j++){
  p[3*i+j]=quantized?q[6*i+j]:q[6*i+j]*scale[j]+lo[j];
  n[3*i+j]=buf[12*i+6+j];c[3*i+j]=buf[12*i+9+j]
 }
 g.setIndex(new T.BufferAttribute(index,1));g.setAttribute('position',new T.BufferAttribute(p,3));
 g.setAttribute('normal',new T.BufferAttribute(n,3,true));g.setAttribute('color',new T.BufferAttribute(c,3,true));
 const surface={vertexColors:true,side:T.DoubleSide};
 const mat=k==='bell'?new T.MeshLambertMaterial(surface):
  new T.MeshPhongMaterial({...surface,shininess:9,specular:0x111519});
 if(quantized){
  const origin=new T.Vector3().fromArray(lo),delta=new T.Vector3().fromArray(scale);
  // CPU frustum tests must still use metres; no raycasting depends on these
  // visual meshes. Navigation and interactions use the original layout fields.
  g.boundingBox=new T.Box3(origin.clone(),origin.clone().addScaledVector(delta,65535));
  g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());
  mat.onBeforeCompile=s=>{
   s.uniforms.cellOrigin={value:origin};s.uniforms.cellStep={value:delta};
   s.vertexShader='uniform vec3 cellOrigin,cellStep;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n transformed = cellOrigin + transformed * cellStep;')
  }
 }
 if(k.endsWith('glass')&&k!=='hallglass'){
  mat.emissive.setHex(0x080d11);
  mat.onBeforeCompile=s=>{
   s.uniforms.gridPower=windows;
   s.uniforms.daylight=sky.material.uniforms.dawn;
   s.vertexShader='varying vec3 facePos;\n'+s.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\n facePos=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader='uniform float gridPower,daylight;varying vec3 facePos;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 direction=normalize(facePos-cameraPosition);
     float skyAmount=smoothstep(-.1,.43,direction.y);
     float variation=.083*step(.38,vColor.r)+.031*sin(facePos.x*.43+facePos.z*.81);
     vec3 glassDay=mix(vec3(.049,.077,.089),vec3(.177,.235,.272),skyAmount);
     glassDay+=vec3(.73,.85,.89)*variation;
     diffuseColor.rgb=mix(diffuseColor.rgb,glassDay,smoothstep(.01,.71,daylight));`
   ).replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\n totalEmissiveRadiance+=gridPower*vec3(.178,.091,.034)*step(.38,vColor.r);')
  }
 }
 if(xf){
  objs[k]=placeInstances(scene,k,g,mat,xf)
 }else objs[k]=mesh(g,mat)
}));
hallWindows(objs.hallglass,windows,sky.material.uniforms.dawn);
const field=nightField(layout);
const mist=lampMist(scene,layout,field);
dressSurfaces(payload,objs,sky.material.uniforms.dawn,windows,field);
performance.mark('reel-meshes');
 report('检查设备');
 const renderHands=await viewmodel(renderer,objs.rig);
 delete objs.rig;const bx=-44.4,bz=-11.6;
const bell=objs.bell;bell.geometry.translate(-bx,-6.8,-bz);bell.position.set(bx,6.8,bz);
const twin=bell.clone();twin.position.z-=8;scene.add(twin);
const light=(color,p,range,x,y,z)=>{const o=new T.PointLight(color,p,range,1.65);o.position.set(x,y,z);scene.add(o);return o};
const key=light(0xbdd3e3,12,20,-39.1,3.4,bz);
const edge=light(0xafcedc,34,24,-49,11,-9);
const torch=new T.SpotLight(0xf0f6ff,108,52,.405,.46,1.28);
scene.add(torch,torch.target);
const tex=(size,fn)=>{
 const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d');fn(ctx,size);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
// GPU instances use the crown samples and transforms exported from BNU.
async function dressPlaza(layout){
 const flag=await new T.TextureLoader().loadAsync(layout.flag);
 flag.colorSpace=T.SRGBColorSpace;flag.flipY=false;
 objs.banner.geometry.setAttribute('uv',new T.BufferAttribute(new Uint16Array(Uint8Array.from(atob(layout.uv),c=>c.charCodeAt(0)).buffer),2,true));
 objs.banner.material.map=flag;objs.banner.material.emissiveMap=flag;objs.banner.material.emissive.setHex(0x555555);
 vegetation(scene,payload,objs,tex,rand,sky.material.uniforms.time,sky.material.uniforms.dawn)
}
report('恢复广场灯光');
await dressPlaza(layout);
cullCampus(scene,objs);
const living=campusLife({scene,objects:objs,layout,torch,dawn:sky.material.uniforms.dawn,field});
const ride=morningRide(scene,renderer,camera),commute=earlyClass(scene,renderer,camera);
performance.mark('reel-square');
const glowMap=tex(128,c=>{const r=c.createRadialGradient(64,64,0,64,64,64);
 for(const [i,a] of [[0,1],[.06,.72],[.22,.25],[.52,.08],[1,0]])r.addColorStop(i,'rgba(255,255,255,'+a+')');
 c.fillStyle=r;c.fillRect(0,0,128,128)});
function glow(x,y,z,s,color,opacity){
 const m=new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,color,opacity,depthWrite:false,transparent:true});
 const sp=new T.Sprite(m);sp.position.set(x,y,z);sp.scale.set(s,s,1);scene.add(sp);return sp
}
const slab=tex(512,(c,s)=>{
 // Match the smaller pale granite pavers in BNU v2, shot 11. Keep the
 // seeded random sequence intact for all subsequent world effects.
 const texels=c.createImageData(s,s),p=texels.data;
 const tone=Array.from({length:16},()=>rand());
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  const stone=212+18*((tone[i]+tone[8+j])%1)+4*tone[(i*5+j)%16];
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const u=4*((64*j+y)*s+64*i+x);
   p[u]=p[u+1]=p[u+2]=!x||!y?stone*.739:x===1||y===1?stone+5:stone;
   p[u+3]=255
  }
 }
 for(let i=0;i<36000;i++){
  const k=(rand()-.5)*38,u=4*(Math.floor(rand()*s)*s+Math.floor(rand()*s));
  const step=rand()<.5?4:4*s;
  p[u]=p[u+1]=p[u+2]=p[u]+k;
  if(u+step<p.length)p[u+step]=p[u+step+1]=p[u+step+2]=p[u+step]+k*.45
 }
 c.putImageData(texels,0,0)
});
slab.wrapS=slab.wrapT=T.RepeatWrapping;slab.anisotropy=4;
const ground=objs.paving,verts=ground.geometry.attributes.position;
const uv=new Float32Array(2*verts.count);
for(let i=0;i<verts.count;i++){uv[i*2]=verts.getX(i)/4.8;uv[i*2+1]=verts.getZ(i)/4.8}
ground.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));ground.material.map=slab;
const shadow=new T.MeshBasicMaterial({map:glowMap,color:0x000002,opacity:1,transparent:true,depthWrite:false});
const sh=mesh(new T.PlaneGeometry(23,29),shadow,bx,.046,bz);sh.rotation.x=-Math.PI/2;
const lamps=[],obstacles=plazaWalls(layout);
for(const [x,z] of layout.lights){
 const glass=basic(0xffedbf),flares=[],vertical=layout.lightAxis[lamps.length]==='z';
 glass.transparent=true;glass.depthWrite=false;
 for(const sign of [-1,1]){
  const lx=x+(vertical?0:.75*sign),lz=z+(vertical?.75*sign:0);
  const hood=mesh(new T.PlaneGeometry(vertical?.262:.512,vertical?.512:.262),glass,lx,4.175,lz);
  hood.rotation.x=Math.PI/2;
  flares.push(glow(lx,4.157,lz,3.55,0xffbb6d,.68))
 }
 lamps.push({glass,flares,x,z});
}
const localLights=Array.from({length:4},()=>light(0xffbc72,19,14,0,4,0));
const spill=light(0xc5dbeb,165,47,0,6,-86);
const mast=light(0xffdeb8,60,28,0,6,-28);
const presence=stagePresence(scene,glowMap,tex);
const haunting=haunt(scene,mesh,tex,glowMap,layout),scare=lunge(renderer);
const {hunter,photo,crowd,update,marker}=setDress(scene,rand,mesh,tex,glow,glowMap,ground,obstacles);
// Keep the player's near-field scatter out of the separate rear camera.
camera.layers.enable(1);
// The night pass retains the original damp, blue-grey floor exposure. At
// dawn reveal the granite colour separately from the inlaid border strips.
const wetStone=new T.Color(.086,.119,.146),sunlitStone=new T.Color(.711,.657,.608);
ground.material.bumpScale=.015;
const air=atmosphere(scene,torch,tex,rand,25,true);
let mode=-1,northReady=false;
function event(id){
 mode=id;bell.visible=id!==0;twin.visible=id===1;
 bell.position.y=id===2?11:6.8;bell.rotation.set(0,0,id===3?Math.PI:0);


 sky.material.uniforms.blood.value=id===5?1:0;
 crowd.forEach(e=>e.visible=id===6);
}
let dorm,cinema,finale,dv,studio,retrace,preface;
let plan,roomReady=false;
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
function nextRoom(){
 plan??=zeroStages({renderer,camera,tex,glowMap});
 let step;
 try{step=plan.next()}catch(e){plan=null;throw e}
 if(step.done){preface=step.value;plan=null}
}
function warmZero(active){
 if(roomReady)return null;
 return (async()=>{
  // Paint the chapter card immediately. Each CPU-heavy section gets a
  // separate frame, and leaving the card suspends work until re-entry.
  await nextFrame();
  while(!preface&&active()){
   await nextFrame();
   if(!active())return;
   nextRoom()
  }
  if(!active())return;
  await preface.prime(0).catch(deferMaterials);
  roomReady=true
 })()
}
const daySky=new T.Color(0xffd699),morningHaze=new T.Color(0xefceab),clearSky=new T.Color(0xdceafa);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const worldLight=v(-42,34,-33),east=v(16,18,-58);
function still(g){return dv?.read(g)||null}
function take(room,where,t,menu,state,dt){
 const g=state.reel;
 camera.updateMatrixWorld(true);
 room.update(g,g.elapsed,menu?0:dt);
 dv??=sight(renderer,camera);
 dv.draw(where,room,g,state);
 if(!menu){
  if(state.jump>0)scare(t,state.jump);
  else if(!state.card?.hideHands||(state.chapter===3&&renderHands.thirdTail===g))renderHands(state,t,dt)
 }
}
// Compile just the visible opening view. Preserve the exact object
// parameters without copying instance matrices or doubling room lights.
function deferMaterials(e){
 // Some drivers expose async compilation but reject a particular variant.
 // A normal draw still prepares it synchronously.
 console.warn('材料将随画面载入',e?.message||e)
}
async function warmOpening(){
 camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);
 scene.onBeforeRender(renderer,scene,camera);
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const layer=new T.Group();
 scene.traverseVisible(o=>{
  if(!o.material||!o.layers.test(camera.layers))return;
  if(o.frustumCulled&&!(o.isSprite?frustum.intersectsSprite(o):frustum.intersectsObject(o)))return;
  if(o.isInstancedMesh){
   const p=new T.InstancedMesh(o.geometry,o.material,0);p.instanceColor=o.instanceColor;
   layer.add(p)
  }else if(o.isMesh||o.isSprite||o.isLine||o.isPoints)layer.add(o.clone(false))
 });
 try{await renderer.compileAsync(layer,camera,scene)}catch(e){deferMaterials(e)}
 renderer.render(scene,camera)
}
function warmFirst(){
 if(!renderer.compileAsync)return;
 const prep=job=>{try{Promise.resolve(job()).catch(deferMaterials)}catch(e){deferMaterials(e)}};
 const preview=target=>{if(target)prep(()=>renderer.compileAsync(target,camera,scene))};
 prep(renderHands.prepare);
 preview(objs.hallglass);preview(objs.hallSouth);preview(marker);
 preview(scene.getObjectByName('Film society screening notice'));
 for(const o of scene.children)if(o.isPoints&&o.layers.isEnabled(1))preview(o)
}
function draw(t,menu,flashlight,state={},dt=.033,opening=false){
 if(state.zero){
  while(!preface)nextRoom();
  if(roomReady)preface.primePassage(deferMaterials);
  preface.update(state.zero,state.zero.elapsed,dt);
  preface.pass(state.zero,false);renderer.render(preface.scene,camera);return
 }
 if(state.portrait){studio??=makeStudio(renderer);studio(state.portrait,t,dt);return}
 const third=state.chapter===3&&state.reel,final=state.chapter===4&&state.reel;
 const fov=state.reel?64+Math.max(0,Math.min(1,(1.03-camera.aspect)/.52))*43:64;
 if(state.tour)state.tour.tick(camera,dt);
 else if(Math.abs(camera.fov-fov)>.005){camera.fov=fov;camera.updateProjectionMatrix()}
 if(finale)finale.root.visible=!!final;
 if(third){
  cinema??=makeCinema({renderer,camera,tex,glowMap});
  take(cinema,cinema.scene,t,menu,state,dt);return
 }
 if(state.dorm){
  dorm??=fourthFloor(renderer,camera,tex,glowMap);
  dorm(state.dorm,t,dt,!!flashlight&&!menu,menu);
  if(!menu){if(state.jump>0)scare(t,state.jump);else renderHands(state,t,dt)}
  return
 }
 const past=state.tour?.roll?state.tour.ghost:menu||final?null:state.past;
 if(past&&!retrace)retrace=makeWalkback(scene,glowMap);
 retrace?.(past,!!state.tour?.roll,state);
 presence(menu||final||state.jump>0?null:state.presence,camera,dt);
 const vertical=innerWidth/innerHeight<.88;
 const level=menu||final?0:state.level||0,blackout=level>=3;
 const dawn=state.tour?state.tour.dawn:final?T.MathUtils.clamp(final.dawn||0,0,1):0;
 sky.material.uniforms.dawn.value=dawn;
 ground.material.color.copy(wetStone).lerp(sunlitStone,dawn*dawn);
 moonLight.position.copy(worldLight).lerp(east,dawn);
 moonLight.color.setHex(0x95d4cf).lerp(daySky,dawn);
 hemi.color.setHex(0x90bfba).lerp(clearSky,dawn);
 hemi.groundColor.setHex(0x474e53).lerp(daySky,dawn*.68);
 const tint=blackout?.13:level===2?.44:level===1?.66:1;
 const sanity=menu?1:(state.san??100)/100;
 const calm=!!(state.low||state.steady||state.reel?.low||state.noFlash||reduced.matches);
 const strain=calm||state.freeze?0:1-T.MathUtils.smoothstep(sanity,.15,.38);
 const sag=T.MathUtils.smoothstep(Math.sin(t*2.83),.38,.97);
 const strength=flashlight&&!menu?1-.23*strain*sag:0;
 const beam=final?strength*T.MathUtils.clamp(final.torchScale??1,0,1):strength;
 lightField(field,level,mode===4,dawn,beam);
 mist.visible=!blackout&&dawn<.74;
 hemi.intensity=(menu?.43:.29)*tint;moonLight.intensity=(menu?.87:.58)*tint;
 key.intensity=(menu?18:6.5)*tint;edge.intensity=38*tint;mast.intensity=33*tint;spill.intensity=265*tint;
 windows.value=blackout?0:tint;
 scene.fog.density=blackout?.028:.01145+level*.00342;
 scene.fog.color.setHex(blackout?0x120f16:level===2?0x25212a:level===1?0x19232e:0x192a37);
 if(final||state.tour){
  scene.fog.color.lerp(morningHaze,.84*T.MathUtils.smoothstep(dawn,.01,.97));
  scene.fog.density=.0125-dawn*.00725;
  hemi.intensity=.45+1.12*dawn;moonLight.intensity=.68+1.68*dawn;
  key.intensity=11+7*dawn;edge.intensity=40;
  windows.value=1-T.MathUtils.smoothstep(dawn,0,.65);
  spill.intensity*=1-T.MathUtils.smoothstep(dawn,.12,.73);
  mast.intensity*=1-.95*dawn
 }
 if(menu&&!final&&!state.tour){
  camera.position.set(-27,1.64,2.95);
  camera.rotation.set(vertical?.31:.17,(vertical?.85:1.27)+.022*Math.sin(t*.18),0,'YXZ');
 }
 const lampEnergy=1-T.MathUtils.smoothstep(dawn,.15,.76);
 const nearest=[];
 lamps.forEach(({flares,glass,x,z},i)=>{
 const active=!blackout&&(!level||emergencyLamp(i)||level===1&&i%2===0);
 const pulse=level>0&&!calm?1-.34*T.MathUtils.smoothstep(Math.sin(t*1.73+i),.61,.99):1;
 const blood=mode===4;
 glass.visible=dawn<.76&&active;glass.opacity=lampEnergy;
 glass.color.setHex(!active?0x161719:blood?0xff2b17:0xffefc3).multiplyScalar(active?pulse:1);
 for(const sp of flares){
 sp.visible=active&&dawn<.76;sp.material.opacity=pulse*.62*(1-T.MathUtils.smoothstep(dawn,.17,.76));sp.material.color.setHex(blood?0xff1104:0xffbb6d)
 }
 if(active)nearest.push({x,z,pulse,d:(camera.position.x-x)**2+(camera.position.z-z)**2})
 });
 nearest.sort((a,b)=>a.d-b.d);
 localLights.forEach((o,i)=>{
  const m=nearest[i];o.intensity=m?m.pulse*14.8*lampFade(m.d,nearest[4]?.d)*lampEnergy:0;
  if(m)o.position.set(m.x,3.98,m.z);o.color.setHex(mode===4?0xff1d0d:0xffbe7d)
 });
 haunting(t,menu&&!state.tour,state,camera);
 update(t,menu,state);
 sky.material.uniforms.dimming.value=blackout?.21:.52+.25*sanity;

 sky.position.copy(camera.position);
 sky.material.uniforms.time.value=t;
 sky.material.uniforms.moon.value.copy(menu&&!state.tour?v(-.84,vertical?.96:.66,-.65):v(-.84,.68,-.66)).normalize();
 if(mode===7)bell.rotation.y=t*1.22;
 torch.position.copy(camera.position).add(v(.18,-.16,0).applyQuaternion(camera.quaternion));
 torch.target.position.copy(camera.position).add(camera.getWorldDirection(v()).multiplyScalar(12));
 torch.intensity=(blackout?163:117)*strength;
 if(final)torch.intensity*=final.torchScale??1;
 air(t,camera.position,beam,level,dawn,calm);
 living(t,state,beam,calm);
 const clipStep=state.tour?.hold?0:dt;
 ride(state,clipStep,calm);
 commute(state,clipStep);
 if(final&&final.phase==='sunrise'&&final.timer>=1.65&&final.timer<8.92&&!northReady){
  northReady=true;
  for(const object of [objs.hallSouth,objs.hallglass,objs.banner,scene.getObjectByName('Film society screening notice')]){
   if(object)renderer.compileAsync?.(object,camera,scene)
  }
 }
 if(state.takePhoto){state.photo=photo(renderer,camera.position,camera.rotation.y);state.takePhoto=false}

 if(final){
  finale??=makeFinale({scene,renderer,camera,tex,glowMap,obstacles,bell});
  finale.root.visible=true;
  take(finale,scene,t,menu,state,dt);return
 }
 if(opening&&renderer.compileAsync)return warmOpening();
 renderer.render(scene,camera);if(!menu){if(state.jump>0)scare(t,state.jump);else renderHands(state,t,dt)}
}
const quality=viewport(renderer,camera,preset);
event(-1);
return {quality,hunter,camera,canvas:renderer.domElement,draw,event,obstacles,trunks:layout.trunks,bx,bz,still,warmZero,warmFirst}
}
