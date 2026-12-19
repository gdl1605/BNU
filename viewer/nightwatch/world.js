import sceneData from './scene.json';
import poses from './hands.json';
import {setDress} from './set.js';
import {viewmodel} from './viewmodel.js';import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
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
 side:T.BackSide,depthWrite:false,uniforms:{dimming:{value:1},time:{value:0},blood:{value:0},moon:{value:v(-.84,.44,-.49).normalize()}},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform float time,blood,dimming;uniform vec3 moon;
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
 col=mix(vec3(.014,.038,.041),col,smoothstep(-.02,.21,h));
 gl_FragColor=vec4(col*dimming,1.);
 #include <colorspace_fragment>
 }`}));
const payload={...sceneData,...poses};
const objs={};
await Promise.all(Object.entries(payload).map(async([k,{data,count,size,patches}])=>{
 const packed=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 const bytes=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const g=new T.BufferGeometry(),offset=(count+size)*4;
 g.setIndex(new T.BufferAttribute(new Uint32Array(bytes,0,count),1));
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(bytes,count*4,size),3));
 g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes,offset,size),3,true));
 g.setAttribute('color',new T.BufferAttribute(new Uint8Array(bytes,offset+size,size),3,true));
 if(patches){objs[k]={g,patches};return} const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:k=='bell'?25:9,specular:k=='bell'?0x977653:0x111d21});
 objs[k]=mesh(g,mat);
}));
const renderHands=viewmodel(renderer,objs);const bx=-44.4,bz=-11.6;
const bell=objs.bell;bell.geometry.translate(-bx,-6.8,-bz);bell.position.set(bx,6.8,bz);
const twin=bell.clone();twin.position.z-=8;scene.add(twin);
const light=(color,p,range,x,y,z)=>{const o=new T.PointLight(color,p,range,1.65);o.position.set(x,y,z);scene.add(o);return o};
const key=light(0xffb675,36,20,-39.1,3.4,bz);
const edge=light(0x8fded4,46,24,-49,11,-9);
const torch=new T.SpotLight(0xffefd1,230,49,.29,.55,1.72);
scene.add(torch,torch.target);
const tex=(size,fn)=>{
 const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d');fn(ctx,size);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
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
slab.wrapS=slab.wrapT=T.RepeatWrapping;slab.repeat.set(48,48);slab.anisotropy=4;
const ground=mesh(new T.PlaneGeometry(300,300),new T.MeshPhongMaterial({map:slab,color:0x9ca8aa,shininess:27,specular:0x424549}),0,.035,0);ground.rotation.x=-Math.PI/2;
const shadow=new T.MeshBasicMaterial({map:glowMap,color:0x000002,opacity:1,transparent:true,depthWrite:false});
const sh=mesh(new T.PlaneGeometry(23,29),shadow,bx,.046,bz);sh.rotation.x=-Math.PI/2;
const poleMat=new T.MeshPhongMaterial({color:0x1a2526}),bulb=basic(0xffedbf),lamps=[],obstacles=[];
for(const x of [-37,-17])for(const z of [5,-15.7,-28,-44]){
 const h=4.1;obstacles.push([x,z,.55,.55]);const glass=bulb.clone();
 mesh(new T.CylinderGeometry(.064,.108,h,10),poleMat,x,h/2,z);
 mesh(new T.CylinderGeometry(.16,.25,.54,12),poleMat,x,.27,z);
 mesh(new T.CylinderGeometry(.19,.16,.54,8),glass,x,h,z);
 mesh(new T.CylinderGeometry(.08,.37,.21,8),poleMat,x,h+.38,z);
 mesh(new T.CylinderGeometry(.22,.18,.13,8),poleMat,x,h-.31,z);
 const sp=glow(x,h,z+.12,5,0xffbb6d,.77);
 const beam=light(0xffbc72,18,13,x,h-.25,z);
 const reflection=mesh(new T.PlaneGeometry(2.4,11),new T.MeshBasicMaterial({map:glowMap,transparent:true,depthWrite:false,color:0xffac67,opacity:.36,blending:T.AdditiveBlending}),x,.052,z+3.7);reflection.rotation.x=-Math.PI/2;
 for(let i=0;i<4;i++){let a=1.57*i;mesh(new T.CylinderGeometry(.014,.015,.59,6),poleMat,x+Math.cos(a)*.177,h,z+Math.sin(a)*.177)}
 lamps.push({reflection,glass,sp,beam});
}
const branches=[];
function branch(from,d,len,r,dep){
 const to=from.clone().addScaledVector(d,len);
 const g=new T.CylinderGeometry(r*.61,r,len,6,1,true);
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),d));g.translate(...from.clone().lerp(to,.5).toArray());branches.push(g);
 if(dep>0)for(let i=0;i<(dep==3?3:2);i++){
 const w=d.clone().add(v((rand()-.5)*1.65,(rand()-.55)*.6,(rand()-.5)*1.65)).normalize();
 branch(to,w,len*(.63+rand()*.23),r*.59,dep-1)}
}
for(let i=0;i<36;i++){
 const x=i<16?-55-rand()*4:i<24?-63+rand()*65:7+rand()*24;
 const z=i<16?40-i*7:i<24?20+rand()*10:-82+rand()*90;
 branch(v(x,0,z),v(rand()*.16-.08,1,rand()*.12-.06).normalize(),2.5+rand()*3,.22+rand()*.18,5)
}
const wood=mergeGeometries(branches);mesh(wood,new T.MeshLambertMaterial({color:0x081420}));
for(const g of branches)g.dispose();
const windows=tex(512,c=>{
 c.fillStyle='#394955';c.fillRect(0,0,512,512);
 for(let r=0;r<6;r++)for(let j=0;j<10;j++){
  const u=51*j+10,y=85*r+22;
  c.fillStyle='#223336';c.fillRect(0,85*r,512,5);
  c.fillStyle=rand()<.055?'#d5a16a':rand()<.22?'#21333e':'#04111a';
  c.fillRect(u,y,32,46);
  c.fillStyle='#2d3f4a';c.fillRect(u+15,y,2,46);c.fillRect(u,y+13,32,2)
 }
});
const blocks=new T.MeshBasicMaterial({map:windows,color:0x758384});
for(let i=0;i<14;i++){
 const h=12+rand()*10,x=i<5?-80:i<9?62:-78+(i-9)*35,z=i<5?-90+i*32:i<9?-75+(i-5)*32:57;
 mesh(new T.BoxGeometry(29,h,26),blocks,x,h/2,z);
 mesh(new T.BoxGeometry(29.8,.55,26.8),poleMat,x,h,z);
}
const {hunter,photo,crowd,update}=setDress(scene,rand,mesh,tex,glow,glowMap,ground,obstacles);
const motes=new T.BufferGeometry();
motes.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1050},()=>[-53+rand()*42,.14+rand()*10,-32+rand()*44]).flat(),3));
const dust=new T.Points(motes,new T.PointsMaterial({size:.04,transparent:true,opacity:.45,color:0xffe0ab,depthWrite:false,map:glowMap}));scene.add(dust);
let mode=-1;
function event(id){
 mode=id;bell.visible=id!==0;twin.visible=id===1;
 bell.position.y=id===2?11:6.8;bell.rotation.set(0,0,id===3?Math.PI:0);
 bulb.color.setHex(id===4?0xff0800:0xffedbf);

 sky.material.uniforms.blood.value=id===5?1:0;
 crowd.forEach(e=>e.visible=id===6);
}
function draw(t,menu,flashlight,state={},dt=.033){
 const vertical=innerWidth/innerHeight<.88;
 const level=menu?0:state.level||0,blackout=level>=3;
 const tint=blackout?.13:level===2?.44:level===1?.66:1;
 hemi.intensity=.42*tint;moonLight.intensity=.92*tint;
 key.intensity=34*tint;edge.intensity=42*tint;
 scene.fog.density=blackout?.027:.017+level*.003;
 scene.fog.color.setHex(blackout?0x081212:level===2?0x102124:0x203839);
 lamps.forEach(({sp,glass,beam,reflection},i)=>{
 const active=!blackout&&(!level||i===1||i===6||level===1&&i%2===0);
 const pulse=level>0&&Math.sin(t*2.1+i)> .89 ? .5+.46*Math.cos(t*18) : 1;
 const blood=mode===4;
 glass.color.setHex(!active?0x0b1214:blood?0xff2b17:0xffefc3).multiplyScalar(active?pulse:1);
 sp.visible=reflection.visible=active;
 sp.material.opacity=pulse*.87;sp.material.color.setHex(blood?0xff1104:0xffbb6d);
 beam.color.setHex(blood?0xff210b:0xffbc72);beam.intensity=active?20*pulse:0;
 });
 update(t,menu,state);
 sky.material.uniforms.dimming.value=blackout?.22:1;
 
 if(menu){
 camera.position.set(-27,2.38,3.1);
 camera.rotation.set(vertical?.31:.17,(vertical?.91:1.27)+.022*Math.sin(t*.18),0,'YXZ');
 }
 sky.position.copy(camera.position);
 sky.material.uniforms.time.value=t;
 sky.material.uniforms.moon.value.copy(menu?v(-.84,vertical?.96:.66,-.65):v(-.81,.60,-.61)).normalize();
 if(mode===7)bell.rotation.y=t*1.22;
 dust.position.set(.66*Math.cos(t*.2),.22*Math.sin(t*.37),.46*Math.sin(t*.2));
 torch.visible=flashlight&&!menu;
 torch.position.copy(camera.position).add(v(.18,-.18,0).applyQuaternion(camera.quaternion));
 torch.target.position.copy(camera.position).add(camera.getWorldDirection(v()).multiplyScalar(12));
 torch.intensity=blackout?725:222;torch.angle=blackout?.36:.29;
 if(state.takePhoto){state.photo=photo(renderer,camera.position,camera.rotation.y);state.takePhoto=false}
 
 renderer.render(scene,camera);if(!menu)renderHands(state,t,dt)
}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1850000/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize);event(-1);
return {hunter,camera,canvas:renderer.domElement,draw,event,obstacles,bx,bz}
}



