import sceneData from './scene.json';
import poses from './hands.json';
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

export async function world(){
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
 side:T.BackSide,depthWrite:false,uniforms:{dawn:{value:0},dimming:{value:1},time:{value:0},blood:{value:0},moon:{value:v(-.84,.44,-.49).normalize()}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform float time,blood,dimming,dawn;uniform vec3 moon;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float noise(vec2 p){vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=noise(p)*a;p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
 void main(){vec3 d=normalize(dir);float h=max(0.,d.y);
 vec2 uv=d.xz/(h+.12)*2.5;uv.x+=time*.009;
 float n=fbm(uv);float edge=smoothstep(.29,.72,n);
 float dist=distance(d,moon);
 vec3 light=mix(vec3(.61,.86,.81),vec3(1.,.10,.026),blood);
 vec3 col=mix(vec3(.014,.049,.051),vec3(.001,.004,.008),smoothstep(0.,.65,h));
 col+=light*(.028/(.04+dist*dist*5.))*(1.-edge*.86);
 col+=light*pow(max(0.,1.-dist*2.),4.)*.24;
 col*=1.-edge*.63;
 float disc=1.-smoothstep(.060,.062,dist);
 col=mix(col,light*(.88+.27*fbm(d.xy*85.))*(1.-.65*edge),disc);
 col=mix(vec3(.008,.018,.026),col,smoothstep(-.02,.21,h));
 vec3 sunrise=normalize(vec3(.19,.12,-.96));
 float delta=distance(d,sunrise);
 vec3 warm=mix(vec3(1.,.642,.38),vec3(.226,.49,.79),smoothstep(.006,.54,h));
 warm=mix(warm,vec3(.93,.785,.627),edge*.69);
 warm+=(.19/(delta*.58+.052))*vec3(.59,.232,.084)*(.93-.5*edge);
 warm=mix(warm,vec3(1.,.95,.72),1.-smoothstep(.037,.044,delta));
 warm=mix(vec3(.54,.395,.31),warm,smoothstep(-.07,.04,d.y));
 gl_FragColor=vec4(mix(col*dimming,warm,dawn),1.);
 #include <colorspace_fragment>
 }`}));
const payload={...sceneData,...poses};
const objs={},layout=payload.layout,windows={value:1};
await decoder.ready;
await Promise.all(Object.entries(payload).map(async([k,row])=>{
 if(k==='layout')return;
 const {data,count,size,offset,scale,lo,xf}=row;
 const packed=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 const raw=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 if(k==='rig'){objs.rig=raw;return}
 const index=new Uint32Array(count),buf=new Uint8Array(size*12);
 decoder.decodeIndexBuffer(new Uint8Array(index.buffer),count,4,new Uint8Array(raw,0,offset));
 decoder.decodeVertexBuffer(buf,size,12,new Uint8Array(raw,offset));
 const g=new T.BufferGeometry(),q=new Uint16Array(buf.buffer);
 const p=new Float32Array(size*3),n=new Int8Array(size*3),c=new Uint8Array(size*3);
 for(let i=0;i<size;i++)for(let j=0;j<3;j++){
  p[3*i+j]=q[6*i+j]*scale[j]+lo[j];n[3*i+j]=buf[12*i+6+j];c[3*i+j]=buf[12*i+9+j]
 }
 g.setIndex(new T.BufferAttribute(index,1));g.setAttribute('position',new T.BufferAttribute(p,3));
 g.setAttribute('normal',new T.BufferAttribute(n,3,true));g.setAttribute('color',new T.BufferAttribute(c,3,true));
 const surface={vertexColors:true,side:T.DoubleSide};
 const mat=k==='bell'?new T.MeshLambertMaterial(surface):
  new T.MeshPhongMaterial({...surface,shininess:9,specular:0x111519});
 if(k.endsWith('glass')){
  mat.emissive.setHex(0x080d11);
  mat.onBeforeCompile=s=>{
   s.uniforms.gridPower=windows;
   s.fragmentShader='uniform float gridPower;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\n totalEmissiveRadiance+=gridPower*vec3(.178,.091,.034)*step(.38,vColor.r);')
  }
 }
 if(xf){
  const batch=new T.InstancedMesh(g,mat,xf.length);
  xf.forEach((m,i)=>batch.setMatrixAt(i,new T.Matrix4().fromArray(m)));
  scene.add(batch);objs[k]=batch
 }else objs[k]=mesh(g,mat)
}));
const renderHands=await viewmodel(renderer,objs.rig);const bx=-44.4,bz=-11.6;
const bell=objs.bell;bell.geometry.translate(-bx,-6.8,-bz);bell.position.set(bx,6.8,bz);
const twin=bell.clone();twin.position.z-=8;scene.add(twin);
const light=(color,p,range,x,y,z)=>{const o=new T.PointLight(color,p,range,1.65);o.position.set(x,y,z);scene.add(o);return o};
const key=light(0xbdd3e3,12,20,-39.1,3.4,bz);
const edge=light(0xafcedc,34,24,-49,11,-9);
const torch=new T.SpotLight(0xf0f6ff,108,52,.394,.35,1.28);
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
 for(const pine of [true,false]){
 const leafTex=tex(256,(ctx)=>{
  ctx.translate(128,166);
  function twig(x,y,angle,len,level){
   const ex=x+Math.cos(angle)*len,ey=y+Math.sin(angle)*len;
   ctx.beginPath();ctx.lineWidth=1.15+level*.65;ctx.strokeStyle='#847c68';ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();
   if(level>0){
    for(let j=0;j<4;j++){
     const v=.28+j*.24;
     twig(x+(ex-x)*v,y+(ey-y)*v,angle+(j%2?1:-1)*(.28+rand()*.79),len*(.6+rand()*.36),level-1)
    }
   }else{
    const n=pine?17:7;
    for(let j=0;j<n;j++){
     const f=j/n;
     const a=angle+(j%2?1:-1)*(.21+rand()*1.03);
     const l=pine?8+rand()*5:7+rand()*6;
     ctx.fillStyle='hsl(83,9%,'+(47+rand()*47)+'%)';ctx.beginPath();
     ctx.ellipse(x+(ex-x)*f+Math.cos(a)*l*.74,y+(ey-y)*f+Math.sin(a)*l*.74,l,pine?1.18:3.2,a,0,6.29);ctx.fill()
    }
   }
  }
  for(let j=0;j<(pine?5:4);j++)twig(0,0,-2.74+j*.63+rand()*.28,42+rand()*7,2)
 });
 const parts=layout.foliage.filter(f=>f.pine===pine);
 const g=new T.PlaneGeometry(1,1);
 const mat=new T.MeshLambertMaterial({map:leafTex,side:T.DoubleSide,alphaTest:.29,alphaToCoverage:true});
 const batch=new T.InstancedMesh(g,mat,parts.reduce((sum,p)=>sum+p.transforms.length*p.points.length/3,0));
 let ix=0;const o=new T.Object3D(),matrix=new T.Matrix4(),point=v(),tint=new T.Color();
 for(const p of parts)for(const xf of p.transforms){
  matrix.fromArray(xf);
  for(let j=0;j<p.points.length;j+=3){
   o.position.copy(point.fromArray(p.points,j).applyMatrix4(matrix));
   const s=(p.id==='canopy'?.60:.74)*(.58+.89*rand());
   o.scale.set(s,s*(pine?.88:1.05),1);
   o.rotation.set((rand()-.5)*2.5,rand()*6.29,(rand()-.5)*2.5);
   o.updateMatrix();batch.setMatrixAt(ix,o.matrix);
   const c=p.rgb;tint.setRGB(.041+c[0]*.39,.064+c[1]*.43,.046+c[2]*.62).multiplyScalar(.54+rand()*.51);
   batch.setColorAt(ix++,tint)
  }
 }
 scene.add(batch)
 }
}
await dressPlaza(layout);
const glowMap=tex(128,c=>{const r=c.createRadialGradient(64,64,0,64,64,64);
 for(const [i,a] of [[0,1],[.06,.72],[.22,.25],[.52,.08],[1,0]])r.addColorStop(i,'rgba(255,255,255,'+a+')');
 c.fillStyle=r;c.fillRect(0,0,128,128)});
function glow(x,y,z,s,color,opacity){
 const m=new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,color,opacity,depthWrite:false,transparent:true});
 const sp=new T.Sprite(m);sp.position.set(x,y,z);sp.scale.set(s,s,1);scene.add(sp);return sp
}
const slab=tex(512,(c,s)=>{
 c.fillStyle='#646f75';c.fillRect(0,0,s,s);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){let k=Math.floor(rand()*14)+74;
 c.fillStyle='rgb('+k+','+(k+10)+','+(k+16)+')';c.fillRect(i*128,j*128,127,127);
 c.strokeStyle='#394952';c.strokeRect(i*128,j*128,128,128)}
 for(let i=0;i<36000;i++){c.fillStyle=rand()<.5?'#c4d4df25':'#0b151a3b';c.fillRect(rand()*512,rand()*512,1+rand()*3,1.3)}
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
 const glass=basic(0xffedbf),flares=[];
 for(const sign of [-1,1]){
  const hood=mesh(new T.SphereGeometry(.116,8,6),glass,x+.935*sign,4.123,z);
  hood.scale.set(1.33,.59,1.26);
  flares.push(glow(hood.position.x,4.09,z,4.1,0xffbb6d,.77))
 }
 const reflection=mesh(new T.PlaneGeometry(12,14),new T.MeshBasicMaterial({map:glowMap,transparent:true,depthWrite:false,color:0xffb476,opacity:.16,blending:T.AdditiveBlending}),x,.052,z);reflection.rotation.x=-Math.PI/2;
 lamps.push({reflection,glass,flares,x,z});
}
const localLights=Array.from({length:4},()=>light(0xffbc72,19,14,0,4,0));
const spill=light(0xc5dbeb,165,47,0,6,-86);
const mast=light(0xffdeb8,60,28,0,6,-28);
const haunting=haunt(scene,mesh,tex,glowMap,layout),scare=lunge(renderer);
const {hunter,photo,crowd,update}=setDress(scene,rand,mesh,tex,glow,glowMap,ground,obstacles);
// Keep the player's near-field scatter out of the separate rear camera.
camera.layers.enable(1);
const air=atmosphere(scene,torch,tex,rand);
let mode=-1;
function event(id){
 mode=id;bell.visible=id!==0;twin.visible=id===1;
 bell.position.y=id===2?11:6.8;bell.rotation.set(0,0,id===3?Math.PI:0);


 sky.material.uniforms.blood.value=id===5?1:0;
 crowd.forEach(e=>e.visible=id===6);
}
let dorm,cinema,finale,dv;
const daySky=new T.Color(0xffd699),morningHaze=new T.Color(0xefceab),clearSky=new T.Color(0xdceafa);
const worldLight=v(-42,37,-24),east=v(16,18,-58);
function still(g){return dv?.read(g)||null}
function take(room,where,t,menu,state,dt){
 const g=state.reel;
 camera.updateMatrixWorld(true);
 room.update(g,g.elapsed,menu?0:dt);
 dv??=sight(renderer,camera);
 dv.draw(where,room,g,state);
 if(!menu){
  if(state.jump>0)scare(t,state.jump);
  else if(!state.card?.hideHands)renderHands(state,t,dt)
 }
}
function draw(t,menu,flashlight,state={},dt=.033){
 const third=state.chapter===3&&state.reel,final=state.chapter===4&&state.reel;
 const fov=state.reel?64+Math.max(0,Math.min(1,(1.03-camera.aspect)/.52))*43:64;
 if(Math.abs(camera.fov-fov)>.005){camera.fov=fov;camera.updateProjectionMatrix()}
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
 const vertical=innerWidth/innerHeight<.88;
 const level=menu||final?0:state.level||0,blackout=level>=3;
 const dawn=final?T.MathUtils.clamp(final.dawn||0,0,1):0;
 sky.material.uniforms.dawn.value=dawn;
 moonLight.position.copy(worldLight).lerp(east,dawn);
 moonLight.color.setHex(0x95d4cf).lerp(daySky,dawn);
 hemi.color.setHex(0x90bfba).lerp(clearSky,dawn);
 hemi.groundColor.setHex(0x474e53).lerp(daySky,dawn*.68);
 const tint=blackout?.13:level===2?.44:level===1?.66:1;
 const sanity=menu?1:state.san/100;
 hemi.intensity=(menu?.43:.29)*tint;moonLight.intensity=(menu?.87:.58)*tint;
 key.intensity=(menu?18:6.5)*tint;edge.intensity=38*tint;mast.intensity=33*tint;spill.intensity=265*tint;
 windows.value=blackout?0:tint;
 scene.fog.density=blackout?.028:.01045+level*.00375;
 scene.fog.color.setHex(blackout?0x120f16:level===2?0x25212a:level===1?0x18212b:0x14202b);
 if(final){
  scene.fog.color.lerp(morningHaze,dawn*.84);
  scene.fog.density=.0125-dawn*.006;
  hemi.intensity=.45+1.12*dawn;moonLight.intensity=.68+1.68*dawn;
  key.intensity=11+7*dawn;edge.intensity=40;
  windows.value=1-.84*dawn
 }
 const nearest=[];
 lamps.forEach(({flares,glass,x,z,reflection},i)=>{
 const active=!blackout&&(!level||i===1||i===7||i===15||i===23||level===1&&i%2===0);
 const pulse=level>0&&Math.sin(t*2.1+i)>.84?.67+.28*Math.cos(t*10):1;
 const blood=mode===4;
 glass.color.setHex(!active?0x161719:blood?0xff2b17:0xffefc3).multiplyScalar(active?pulse:1);
 for(const sp of flares){
 sp.visible=active;sp.material.opacity=pulse*.68*(1-dawn*.96);sp.material.color.setHex(blood?0xff1104:0xffbb6d)
 }
 reflection.visible=active;reflection.material.color.setHex(blood?0xd71a0d:0xf2b980);
 if(active)nearest.push({x,z,pulse,d:(camera.position.x-x)**2+(camera.position.z-z)**2})
 });
 nearest.sort((a,b)=>a.d-b.d);
 localLights.forEach((o,i)=>{
  const m=nearest[i];o.intensity=m?m.pulse*11:0;
  if(m)o.position.set(m.x,3.98,m.z);o.color.setHex(mode===4?0xff1d0d:0xffbe7d)
 });
 haunting(t,menu,state,camera);
 update(t,menu,state);
 sky.material.uniforms.dimming.value=blackout?.21:.52+.25*sanity;
 
 if(menu&&!final){
 camera.position.set(-27,1.64,2.95);
 camera.rotation.set(vertical?.31:.17,(vertical?.85:1.27)+.022*Math.sin(t*.18),0,'YXZ');
 }
 sky.position.copy(camera.position);
 sky.material.uniforms.time.value=t;
 sky.material.uniforms.moon.value.copy(menu?v(-.84,vertical?.96:.66,-.65):v(-.81,.60,-.61)).normalize();
 if(mode===7)bell.rotation.y=t*1.22;
 torch.position.copy(camera.position).add(v(.18,-.16,0).applyQuaternion(camera.quaternion));
 torch.target.position.copy(camera.position).add(camera.getWorldDirection(v()).multiplyScalar(12));
 const strength=flashlight&&!menu?(sanity<.38&&!state.freeze&&Math.sin(t*3.1)>.76?.84+.14*Math.cos(t*15):1):0;
 torch.intensity=(blackout?159:114)*strength;
 if(final)torch.intensity*=final.torchScale??1;
 air(t,camera.position,strength,level);
 if(state.takePhoto){state.photo=photo(renderer,camera.position,camera.rotation.y);state.takePhoto=false}
 
 if(final){
  finale??=makeFinale({scene,renderer,camera,tex,glowMap,obstacles,bell});
  finale.root.visible=true;
  take(finale,scene,t,menu,state,dt);return
 }
 renderer.render(scene,camera);if(!menu){if(state.jump>0)scare(t,state.jump);else renderHands(state,t,dt)}
}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1850000/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize);event(-1);
return {hunter,camera,canvas:renderer.domElement,draw,event,obstacles,bx,bz,still}
}
