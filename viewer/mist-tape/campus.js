import * as T from './vendor/three.module.min.js'
export const V=T.Vector3, clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp, $=id=>document.getElementById(id)
export const scene=new T.Scene(), camera=new T.PerspectiveCamera(68,1,.16,900)
export const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:false})
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.35,1680/innerWidth,1100/innerHeight))
 renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
addEventListener('resize',resize);resize()
let seed=631
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const sun=new T.DirectionalLight(0xffe6b5,2),hemi=new T.HemisphereLight(0xe5f4ff,0xffe0cd,1.65)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
scene.add(sun,sun.target,hemi);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:285})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00009;sun.shadow.normalBias=.04
scene.fog=new T.FogExp2(0xffedce,.00385)
const sky=new T.Mesh(new T.SphereGeometry(820,40,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{horizon:{value:scene.fog.color},zenith:{value:new T.Color(0x389cd9)},light:{value:new V()},time:{value:0}},
 vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
 fragmentShader:`varying vec3 v; uniform vec3 horizon,zenith,light;uniform float time;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float n(vec2 p){vec2 u=fract(p);u=u*u*(3.-2.*u);vec2 i=floor(p);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 void main(){vec3 d=normalize(v);float h=max(0.,d.y);vec3 col=mix(horizon,zenith,pow(min(h*1.6,1.),.49));
 vec2 p=d.xz/(h+.04)*2.+time*.009;
 float a=n(p)*.6+n(p*2.9)*.26+n(p*7.)*.14;
 col=mix(col,horizon*1.18,smoothstep(.53,.78,a)*smoothstep(0.,.18,h)*.8);
 float s=max(0.,dot(d,normalize(light)));col+=vec3(1.,.77,.38)*(pow(s,14.)*.32+pow(s,600.)*1.7);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}))
scene.add(sky)
const phases=[
 ['16:35',0x1499bf,0xfff2ce,0xffe1bf,2.45,1.72,[-83,95,59]],
 ['18:20',0xa7406c,0xffc064,0xff9955,2.15,1.12,[110,39,-39]],
 ['21:10',0x260638,0xff2539,0xff4444,1.05,.45,[-78,108,50]],
 ['09:40',0x1785b3,0xd8ecfa,0xfff4db,1.94,1.8,[70,120,45]]]
let light=new V(),night={value:0}
export function setTime(i){
 const [hour,a,b,c,d,e,f]=phases[i];$('clock').textContent=hour
 sky.material.uniforms.zenith.value.set(a);scene.fog.color.set(b);sun.color.set(c)
 sun.intensity=d;hemi.intensity=e;light.set(...f);sky.material.uniforms.light.value=light;night.value=i===2?1:i===1?.3:0
}
setTime(0)
const tiles=[],build=new T.MeshPhongMaterial({flatShading:true,side:T.DoubleSide,vertexColors:true,specular:0x080808})
build.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.,1.,0.);')
 s.uniforms.twilight=night
 s.fragmentShader='uniform float twilight;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 pos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 vec3 wall=normalize(cross(dFdx(pos),dFdy(pos)));
 vec2 uv=pos.xz;
 float seed=fract(sin(dot(floor(pos.xz*2.),vec2(443.7,125.3)))*124.34);
 if(abs(wall.y)>.94 && pos.y<.65){
 float seam=min(abs(fract(uv.x)-.5),abs(fract(uv.y)-.5));
 if(diffuseColor.g>diffuseColor.r*.94&&diffuseColor.b<diffuseColor.g*.48) diffuseColor.rgb=vec3(.22,.425,.085)*(.94+.06*seed);
 if(diffuseColor.g>.32&&diffuseColor.r>.32) diffuseColor.rgb*=.91+.08*seed-.2*(1.-smoothstep(.0,.015,seam))*(1.-smoothstep(6.,25.,length(vViewPosition)));
 }
 if(diffuseColor.b>diffuseColor.r*1.65 && diffuseColor.b>.15 && abs(wall.y)<.3){
 float k=fract(sin(dot(floor(pos.xyz/vec3(3.,3.6,3.)),vec3(14.,65.,19.)))*134.13);
 diffuseColor.rgb*=.58+.6*k+.5*smoothstep(0.,36.,pos.y);
 totalEmissiveRadiance+=vec3(.98,.58,.21)*twilight*step(.56,k);
 }
 diffuseColor.rgb*=.86+.14*smoothstep(0.,3.,pos.y);
 `)
}
export let data,nav
const cells=2048*2304
export const index=(x,y)=>Math.round(x*2+1024)+2048*Math.round(y*2+600)
export const floor=(x,y)=>nav[cells+index(x,y)]/160||0
export const roof=(x,y)=>nav[cells*2+index(x,y)]*.5||0
export function clear(x,y,r=.44){
 if(x< -485||x>424||y< -288||y>837)return false
 for(let j=-r;j<=r+.01;j+=r)for(let i=-r;i<=r+.01;i+=r)if(nav[index(x+i,y+j)])return false
 return true
}
export let reachable=()=>true
export function restrictLanding(test){reachable=test}
export function safe(x,y,r=.64){
 for(let d=0;d<85;d+=.65)for(let i=0;i<=d*8;i++){
  const t=i*6.28/(d*8+1),a=x+Math.cos(t)*d,b=y+Math.sin(t)*d
  if(clear(a,b,r)&&roof(a,b)<2.5&&reachable(a,b))return [a,b]
 }
 return [209,115]
}
import worldData from './assets/world.json'
import forestData from './assets/trees.json'
import blockData from './assets/blocks.json'
const tables={'world.json':worldData,'trees.json':forestData,'blocks.json':blockData}
let blocks=[],inflight=0
async function asset(name){
 if(name.endsWith('.json'))return tables[name]
 const url=TAPE_BLOCKS[name]
 if(!url)throw Error('Unknown mesh '+name)
 const {default:encoded}=await import(url)
 const binary=atob(encoded),bytes=new Uint8Array(binary.length)
 for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i)
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Response(stream).arrayBuffer()
}
export async function load(){
 const [world,grid,list,trees]=await Promise.all(['world.json','grid.dat','blocks.json','trees.json'].map(asset))
 data=world;nav=new Uint8Array(grid);blocks=list.map(([file,x,y,l])=>({file,x,y,l}))
 forest(trees)
}
function request(b){
 if(!b.promise){
  inflight++
  b.promise=asset('blocks/'+b.file).then(buf=>{decode(buf,b);b.loaded=true})
    .catch(e=>{b.promise=null;b.retry=performance.now()+12000;throw e}).finally(()=>inflight--)
 }
 return b.promise
}
let lastX=-999,lastY=-999,lastView=[]
function wanted(x,y){
 if(Math.hypot(lastX-x,lastY-y)<6)return lastView
 lastX=x;lastY=y
 for(const b of blocks){
  const d=Math.hypot(Math.max(0,Math.abs(b.x-x)-66),Math.max(0,Math.abs(b.y-y)-66))
  b.distance=b.l===3?-1:d
  b.priority=b.distance+[0,58,116,-5][b.l]
 }
 return lastView=blocks.filter(b=>b.distance<[300,128,54,0][b.l]).sort((a,b)=>a.priority-b.priority)
}
export async function approach(x,y){
 const list=wanted(x,y).filter(b=>b.distance<[136,46,9,0][b.l])
 let done=0
 async function worker(){
  while(list.length){
   let b=list.shift()
   await request(b)
   $('progress').textContent='校准校园信号  /  '+(++done)+' 块'
  }
 }
 await Promise.all(Array.from({length:4},worker))
}
function stream(){
 for(const b of wanted(camera.position.x,-camera.position.z)){
  if(inflight>=3) break
  if(!b.promise&&!(b.retry>performance.now()))request(b).catch(console.warn)
 }
 for(let i=tiles.length-1;i>=0;i--){
  const {mesh,block}=tiles[i]
  if(block.distance>[400,215,125,Infinity][block.l]){
   scene.remove(mesh);mesh.geometry.dispose();tiles.splice(i,1);block.promise=null
  }
 }
}
function decode(buf,block){
 let cursor=0
 const lut=Array.from({length:256},(_,i)=>T.ColorManagement.toWorkingColorSpace(new T.Color(i/255,0,0),T.SRGBColorSpace).r*255+.5)
 while(cursor<buf.byteLength){
  const [x,y,z,w,h,d]=new Float32Array(buf,cursor,6),[n,l,level]=new Uint32Array(buf,cursor+24,3);cursor+=36
  const p=new Uint16Array(buf,cursor,n*4);cursor+=n*8
  const ix=new Uint16Array(buf,cursor,l*3);cursor+=l*6+(l%2)*2
  const points=new Float32Array(n*3),colors=new Uint8Array(n*3)
  for(let i=0,j=0;i<p.length;i+=4,j+=3){
   points[j]=x+p[i]*w/65535;points[j+1]=z+p[i+2]*d/65535;points[j+2]=-y-p[i+1]*h/65535
   const q=p[i+3];colors[j]=lut[(q>>11)*8];colors[j+1]=lut[(q>>5&63)*4];colors[j+2]=lut[(q&31)*8]
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(points,3));geo.setAttribute('color',new T.BufferAttribute(colors,3,true))
  geo.setIndex(new T.BufferAttribute(ix,1));geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,build);mesh.receiveShadow=true
  tiles.push({block,mesh,level,c:geo.boundingSphere.center,r:geo.boundingSphere.radius});scene.add(mesh)
 }
}
function forest(trees){
 const batches=new Map(),o=new T.Object3D(),mat=new T.MeshLambertMaterial({flatShading:true})
 const geos=[new T.CylinderGeometry(.09,.21,1,6),new T.DodecahedronGeometry(1),new T.ConeGeometry(1,1,8)]
 function add(kind,x,y,z,w,h,d,color){
  const k=[kind,Math.floor(x/110),Math.floor(y/110)].join()
  if(!batches.has(k))batches.set(k,{kind,rows:[]})
  o.position.set(x,z,-y);o.rotation.set(0,rand()*6.28,kind===1?(rand()-.5)*.7:0);o.scale.set(w,h,d);o.updateMatrix()
  batches.get(k).rows.push([o.matrix.clone(),new T.Color(color).multiplyScalar(.76+rand()*.42)])
 }
 const colors=[0xf9b524,0xffcd39,0xe57230,0xe29c25,0xa2b350,0xe65425,0xeeb622]
 for(let [x,y,h,pine] of trees){
  if(h<4||h>22)continue
  h=clamp(h,5,13);add(0,x,y,h*.34,1,h*.68,1,0x634332)
  if(pine){for(let j=0;j<3;j++)add(2,x,y,h*(.47+j*.165),h*(.265-j*.05),h*.46,h*(.265-j*.05),[0x255448,0x356659,0x417967][j])}
  else{
   const col=colors[Math.floor(rand()*colors.length)]
   for(let j=0;j<7;j++){
    const t=j*2.39,s=j?h*(.13+.07*rand()):0,b=h*(.155+.073*rand())
    add(1,x+s*Math.sin(t),y+s*Math.cos(t),h*(j?.57+rand()*.22:.84),b,b*1.18,b,col)
   }
  }
 }
 for(const {kind,rows} of batches.values()){
  const mesh=new T.InstancedMesh(geos[kind],mat,rows.length)
  rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
}
export function render(t){
 sky.position.copy(camera.position);sky.material.uniforms.time.value=t
 sun.target.position.set(Math.round(camera.position.x),0,Math.round(camera.position.z))
 sun.position.copy(sun.target.position).add(light)
 for(const {mesh,level,c,r} of tiles){
  let d=c.distanceTo(camera.position)-r;mesh.visible=d<[318,141,59][level];mesh.castShadow=d<65 && level<2
 }
 stream();printFrame()
}

// Ink the depth breaks at screen resolution. Keep the shading on paper in sRGB.
const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
const post=new T.Scene(),orth=new T.OrthographicCamera(-1,1,1,-1,0,1),px=new T.Vector2()
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{print:{value:target.texture},depthMap:{value:target.depthTexture},px:{value:px},phase:night},
 vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D print,depthMap;uniform vec2 px;varying vec2 u;uniform float phase;
 float z(vec2 p){return 1.000178-texture2D(depthMap,p).r;}
 void main(){
  vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);
  float d=z(u);
  float edge=abs(z(u+x)+z(u-x)-2.*d)+abs(z(u+y)+z(u-y)-2.*d);
  float line=smoothstep(.065,.24,edge/d);
  vec3 rgb=pow(texture2D(print,u).rgb,vec3(.4545));
  float l=dot(rgb,vec3(.25,.63,.12));
  vec3 c=(rgb-l)*1.22+vec3(l*1.14-.065);
  c=mix(c,floor(c*9.+.5)/9.,.35);
  vec3 ink=vec3(.043,.036,.088);
  c=mix(c,c*vec3(.65,.79,.99)+vec3(.03,.01,.065),1.-smoothstep(.12,.55,l));
  if(phase>.9)c=mix(vec3(.025,.019,.064),vec3(1.,.09,.145),smoothstep(.06,.57,l))+max(0.,l-.53)*vec3(.5,2.,1.85);
  float dotmask=length(fract(mat2(.8,.6,-.6,.8)*gl_FragCoord.xy/4.)-.5);
  c=mix(c,ink,(.23+.12*phase)*(1.-smoothstep(.29,.43,dotmask))*(1.-smoothstep(.23,.65,l)));
  c=mix(c,ink,line*.84);
  gl_FragColor=vec4(c*(1.06-.33*dot(u-.5,u-.5)),1.);
 }`
})))
function printFrame(){
 const {width:w,height:h}=renderer.domElement;target.setSize(w,h);px.set(1/w,1/h)
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,orth)
}
