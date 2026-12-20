import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const v=(...a)=>new T.Vector3(...a),pi=Math.PI,cap=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),mix=T.MathUtils.lerp;
let seed=412;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
function tex(w,h,paint){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const c=cv.getContext('2d');paint(c,w,h);
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function grit(a,face,bars=false){
 const tex1=tex(512,512,(c,w,h)=>{
  c.fillStyle=a;c.fillRect(0,0,w,h);
  for(let i=0;i<19000;i++){
    const gray=rand()>.43;c.fillStyle=gray?'#291b1210':'#ede9d51f';
    c.fillRect(w*rand(),h*rand(),.4+rand()*3,.4+rand()*2);
  }
  for(let i=0;i<260;i++){
    const x=w*rand(),y=h*rand(),r=6+rand()*60;
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,i%3?'#261b1414':'#ddbe9918');grad.addColorStop(1,'#2e1f1400');
    c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);
  }
  if(face){
   for(let i=0;i<210;i++){
    const x=w*rand(),y=h*rand();c.fillStyle='#16171616';c.fillRect(x,y,1+rand()*5,rand()*160)
   }
   for(let i=0;i<26;i++){c.beginPath();let x=w*rand(),y=h*rand();c.moveTo(x,y);for(let j=0;j<16;j++){x+=rand()*14-6;y+=rand()*10;c.lineTo(x,y)}c.strokeStyle='#211d1645';c.stroke()}
  }
  if(bars){c.fillStyle='#1d1612bb';for(let i=0;i<=w;i+=w/4){c.fillRect(i,0,3,h);c.fillRect(0,i,w,3)}}
 });tex1.wrapS=tex1.wrapT=T.RepeatWrapping;return tex1
}
function placard(text,w,h,bg,ink,px,small=''){
 return tex(w,h,(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(8,8,w-16,h-16);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.font='bold '+px+'px "Microsoft YaHei",sans-serif';c.fillText(text,w/2,h*(small?.39:.52));
  if(small){c.font='bold '+(px*.46)+'px Consolas,monospace';c.fillText(small,w/2,h*.77)}
  for(let i=0;i<3900;i++){c.fillStyle='#130e0a29';c.fillRect(rand()*w,rand()*h,rand()*5,rand()*4)}
 })
}
const put=(par,obj,x=0,y=0,z=0)=>{par.add(obj);obj.position.set(x,y,z);return obj};
const group=(par,...xyz)=>put(par,new T.Group(),...xyz);
const geom=new T.BoxGeometry(1,1,1),board=new T.PlaneGeometry(),pole=new T.CylinderGeometry(1,1,1,20);
const mat=(color,extra={})=>new T.MeshPhongMaterial({color,shininess:14,specular:0x252525,...extra}),lit=(color,extra={})=>new T.MeshBasicMaterial({color,...extra});
function form(p,g,m,x,y,z,w=1,h=1,d=1){const o=put(p,new T.Mesh(g,m),x,y,z);o.scale.set(w,h,d);return o}
const box=(p,m,...args)=>form(p,geom,m,...args);
const tile=(p,m,...args)=>form(p,board,m,...args);
const cylinder=(p,m,x,y,z,r,len,ang=0)=>{const ob=form(p,pole,m,x,y,z,r,len,r);ob.rotation.x=ang;return ob};
function wire(p,m,path,r=.012){const line=new T.CatmullRomCurve3(path.map(a=>v(...a)));return form(p,new T.TubeGeometry(line,path.length*5,r,6,false),m,0,0,0)}
// Hardware shares a draw while keeping its local paint. The film, indicator
// bulbs, illuminated plates and other mutable materials remain independent.
const hardware=mat(0xffffff,{specular:0x524333,shininess:26,vertexColors:true});
const enamel=mat(0xffffff,{specular:0x201e1c,shininess:14,vertexColors:true});
function batch(p){
 p.updateWorldMatrix(true,true);
 const byMaterial=new Map(),inv=p.matrixWorld.clone().invert();
 p.traverse(o=>{
  if(!o.isMesh)return;
  const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone());
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
  let m=o.material;
  if(m.isMeshPhongMaterial&&!m.map&&!m.transparent&&!m.vertexColors&&m.side===T.FrontSide&&!m.emissive.getHex()){
   const count=g.attributes.position.count;
   const values=new Float32Array(count*3);
   for(let i=0;i<count;i++)m.color.toArray(values,i*3);
   g.setAttribute('color',new T.BufferAttribute(values,3));
   m=m.specular.r>.06?hardware:enamel
  }
  if(!byMaterial.has(m))byMaterial.set(m,[]);
  byMaterial.get(m).push(g);
 });
 p.clear();
 for(const [m,set]of byMaterial){
  const g=mergeGeometries(set);
  p.add(new T.Mesh(g,m));set.forEach(geo=>geo.dispose())
 }
 return p
}
function tools(glowMap){
 const steel=mat(0x40504b,{specular:0x8e8174,shininess:31}),brass=mat(0xab8859,{specular:0xaa8b5a,shininess:39});
 const dark=mat(0x17191b),ivory=mat(0xe6dec1),dull=mat(0x59534a),wireM=mat(0x13130e);
 const grain=grit('#dbc4ab',true),wood=mat(0x623424,{map:grain}),velvet=mat(0x942530,{map:grit('#d2aaa2',false),specular:0x401419});
 const casing=mat(0x3f5754,{map:grain}),plaster=mat(0xb6a990,{map:grit('#af9e88',true)});
 const tiles=grit('#857462',false,true);tiles.repeat.set(4,5);
 const ground=mat(0x9ba095,{map:tiles,specular:0x4b4030,shininess:38}),runner=mat(0x7f2929,{map:grain,specular:0x1b1010});
 function glow(par,x,y,z,w,h,c,a){
  const o=new T.Sprite(new T.SpriteMaterial({map:glowMap,color:c,opacity:a,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  o.scale.set(w,h,1);return put(par,o,x,y,z)
 }
 function floor(par,x,y,z,w,d,c=0x000001,opacity=.96){
  const m=lit(c,{map:glowMap,transparent:true,opacity,depthWrite:false});
  const shadow=tile(par,m,x,y,z,w,d);shadow.rotation.x=-pi/2;
  return shadow
 }
 return {steel,brass,dark,ivory,dull,wireM,wood,velvet,casing,plaster,ground,runner,grain,glow,floor}
}
function lamp(par,x,y,z,c,p,r){return put(par,new T.PointLight(c,p,r,1.72),x,y,z)}
function decal(par,map,x,y,z,w,h,bright=false){return tile(par,bright?lit(0xffffff,{map}):mat(0xffffff,{map}),x,y,z,w,h)}
export {T,RoundedBoxGeometry,v,pi,cap,mix,rand,tex,placard,put,group,mat,lit,form,box,tile,cylinder,wire,batch,tools,lamp,decal};
