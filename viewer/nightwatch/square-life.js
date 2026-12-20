import {officeLife} from './square-office.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {glassLife} from './square-reflections.js';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const limitLight=`
 float peak=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
 float white=max(0.,peak-.41);
 outgoingLight*=(.41+.56*white/(.56+white))/max(.41,peak);
`;

function paperTexture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const p=c.getContext('2d');
 paint(p,w,h);
 const map=new T.CanvasTexture(c);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map
}

// An original, fictional film-society print. No dates, route instructions,
// campus emblems or clue numbers. Its content is independent of the anomaly.
function posterInk(){
 return paperTexture(448,640,(p,w,h)=>{
  const paper='#d7cba8',ink='#16262b',red='#b46a32';
  let seed=681;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const box=(x,y,a,b,c)=>{p.fillStyle=c;p.fillRect(x,y,a,b)};
  const disc=(x,y,r,c)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill()};
  const poly=(q,c)=>{p.beginPath();for(const [x,y] of q)p.lineTo(x,y);p.closePath();p.fillStyle=c;p.fill()};
  function type(str,x,y,size,color,font='SimSun,serif'){
   p.font='bold '+size+'px '+font;p.fillStyle=color;p.fillText(str,x,y)
  }
  box(0,0,w,h,paper);box(20,23,w-40,h-46,ink);
  for(let i=0;i<39;i++)for(const x of [24,w-32])box(x,30+15*i,8,7,paper);
  box(45,46,w-90,3,paper);
  type('电影社',47,93,38,paper);
  type('CAMPUS FILM SOCIETY',187,87,16,paper,'Consolas,monospace');
  box(45,110,w-90,2,paper);
  // Offset ink plates, a projector and the cone of an open-air screening.
  disc(285,255,118,red);
  for(let i=0;i<42;i++)box(164,144+5.5*i,242,1,'#14282924');
  poly([[205,325],[399,166],[399,384],[205,346]],paper);
  poly([[207,332],[399,260],[399,280],[207,334]],'#c8b88c');
  box(72,301,122,72,paper);box(78,308,109,58,ink);
  box(182,318,24,33,paper);box(198,310,9,45,paper);
  box(90,316,54,9,paper);
  for(const [x,y,r]of [[91,267,41],[168,268,35]]){
   disc(x,y,r+4,ink);disc(x,y,r,paper);disc(x,y,4,ink);
   for(let j=0;j<5;j++){
    const a=j*1.2566+.42;
    disc(x+Math.cos(a)*r*.59,y+Math.sin(a)*r*.59,r*.252,ink)
   }
  }
  for(const a of [79,133,189])poly([[123,371],[135,371],[a+5,418],[a-5,418]],paper);
  box(45,418,w-90,2,paper);
  type('露天放映',53,514,84,red);type('露天放映',50,511,84,paper);
  box(45,532,w-90,2,paper);
  type('校园短片展',46,582,34,paper);
  type('OPEN AIR',267,580,27,paper,'Consolas,monospace');
  box(45,602,w-90,2,paper);
  for(let i=0;i<13000;i++){
   const x=rand()*w,y=rand()*h;
   box(x,y,rand()*1.8+.35,rand()*1.3+.27,rand()<.5?'#f4e7af2a':'#18120728')
  }
  for(const [x,y,dx,dy]of [[2,319,447,326],[220,0,225,640]]){
   for(let j=-2;j<=2;j++){
    p.strokeStyle=j<=0?'#22160627':'#e9d8ba20';
    p.beginPath();p.moveTo(x+j,y+j);p.lineTo(dx+j,dy+j);p.stroke()
   }
  }
  poly([[407,640],[448,604],[448,640]],'#a3906f')
 })
}

function pieces(){
 const list=[];
 function add(geom,color){
  const g=geom.index?geom.toNonIndexed():geom;
  if(g!==geom)geom.dispose();
  const n=g.attributes.position.count,colors=new Float32Array(3*n),rgb=new T.Color(color);
  for(let i=0;i<n;i++)rgb.toArray(colors,3*i);
  g.setAttribute('color',new T.BufferAttribute(colors,3));g.deleteAttribute('uv');list.push(g)
 }
 const block=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
 const line=(coords,r,c,detail=9)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(p=>V(...p))),detail,r,5,false),c);
 function face(a,b,c,d,colour){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
  g.computeVertexNormals();add(g,colour)
 }
 function finish(){
  const g=mergeGeometries(list);for(const part of list)part.dispose();
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',limitLight+'\n#include <opaque_fragment>')};
  return new T.Mesh(g,mat)
 }
 return {add,block,line,face,finish}
}

// Measured on the pair of uprights in the v2 details mesh at y=1.735 m.
// The front faces are 90 mm south of the fixture origin. The top stays
// clamped, and the loose corners only travel away from the metal.
function screeningNotice(scene,layout,clock){
 const centre=layout.lights.findIndex(([x,z])=>Math.abs(x+23)<.03&&Math.abs(z+19.9)<.03);
 if(centre<0||layout.lightAxis[centre]!=='x')return;
 const [x,z]=layout.lights[centre];
 const g=new T.PlaneGeometry(.318,.454,10,14),p=g.attributes.position;
 for(let j=0;j<p.count;j++){
  const u=p.getX(j),v=.5-p.getY(j)/.454;
  p.setZ(j,.0012*Math.sin(49*u+1.7*v)+v*v*(.011+.009*Math.sin(u*17+.49)));
  if(u>.096&&v>.79)p.setZ(j,p.getZ(j)+.018*(u-.096)/.063*(v-.79)/.21)
 }
 g.computeVertexNormals();g.computeBoundingSphere();g.boundingSphere.radius+=.04;
 const m=new T.MeshLambertMaterial({map:posterInk(),side:T.DoubleSide});
 m.onBeforeCompile=s=>{
  s.uniforms.paperTime=clock;
  s.vertexShader='uniform float paperTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float loose=1.-smoothstep(.0,.93,uv.y);
   float wind=sin(.91*paperTime+1.45*uv.x)+.38*sin(2.38*paperTime+4.3*uv.x);
   transformed.z+=loose*(.011+.0078*wind);
   transformed.y+=loose*.0021*wind;
  `);
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(!gl_FrontFacing)diffuseColor.rgb=mix(vec3(.46,.408,.32),diffuseColor.rgb,.082);
  `).replace('#include <opaque_fragment>',limitLight+'\n#include <opaque_fragment>')
 };
 const sheet=new T.Mesh(g,m);sheet.name='Film society screening notice';sheet.position.set(x,1.55,z+.093);
 scene.add(sheet);
 const kit=pieces();
 for(const a of [-.104,.104]){
  kit.block(a,0,.098,.032,.027,.011,0x343b38);
  kit.block(a,.012,.098,.034,.005,.012,0x65706a);
  kit.line([[a-.011,.005,.104],[a-.014,.034,.116],[a,.038,.117],[a+.014,.034,.116],[a+.011,.005,.104]],.0017,0x9f9c89);
  kit.add(new T.CylinderGeometry(.029,.029,.011,16,1,true).translate(a,.004,.064),0x30332e)
 }
 const clips=kit.finish();clips.name='Two retaining clips';clips.position.set(x,1.766,z);scene.add(clips)
}

// Local coordinates of the measured petrol-coloured wire basket on the
// turquoise hire bike. The original matrix includes its lean and wheel yaw.
function breakfastBag(scene,objects){
 const bike=objects.life_4;
 if(!bike?.isInstancedMesh)return;
 const xf=new T.Matrix4();let found=false;
 for(let j=0;j<bike.count;j++){
  bike.getMatrixAt(j,xf);
  if(Math.abs(xf.elements[12]+52.9253)<.025&&Math.abs(xf.elements[14]+28.9515)<.025){found=true;break}
 }
 if(!found)return;
 const kit=pieces(),ring=(h,w,d,dent)=>[
  [-w,-d,h],[w,-d,h],[w-dent,0,h],[w,d,h],[-w,d,h],[-w+dent,0,h]
 ];
 const levels=[ring(0,.087,.049,.006),ring(.026,.096,.054,.002),ring(.115,.093,.053,.012),
  ring(.188,.097,.037,.026),ring(.222,.093,.007,.023),ring(.245,.093,.006,.023)];
 const tones=[0xb48752,0x95683b,0xb3824d,0xc79964,0xa37549,0x895c36];
 for(let h=1;h<levels.length;h++)for(let k=0;k<6;k++){
  const l=(k+1)%6,inner=levels[h-1],outer=levels[h];
  kit.face(inner[k],inner[l],outer[l],outer[k],tones[k])
 }
 kit.block(0,0,.002,.174,.097,.004,0xa3774b);
 kit.block(0,0,.243,.188,.016,.009,0xc69760);
 kit.block(0,.008,.233,.184,.004,.016,0xb8844e);
 for(const side of [-1,1]){
  const a=side*.011;
  kit.line([[-.049,a,.214],[-.055,2*a,.269],[-.036,2.7*a,.306],[.006,2.8*a,.313],[.047,1.9*a,.298],[.05,a,.224]],.0034,0x795337,16)
 }
 // A blank thermal packing slip, with a folded bottom corner. The bars
 // contain no names, telephone numbers, purchase IDs or machine-readable code.
 const front=h=>h<=.115?.057:h<=.188?.057-(h-.115)*.219:.041-(h-.188)*.882;
 for(const [a,b] of [[.067,.115],[.115,.188],[.188,.222]])
  kit.face([.040,front(a),a],[-.032,front(a),a],[-.032,front(b),b],[.040,front(b),b],0xe3d6b5);
 for(let i=0;i<8;i++){
  const f=.15+i*.088,h=.067+.157*f;
  kit.block(.002,front(h)+.001,h,i%3?.039:.056,.0015,i===7?.005:.0016,0x8a8069)
 }
 kit.block(0,.021,.22,.039,.006,.023,0x944832);
 const bag=kit.finish();bag.name='Folded breakfast bag';
 bag.matrixAutoUpdate=false;bag.matrix.copy(xf).multiply(new T.Matrix4().makeTranslation(-.056,.626,.7307));
 scene.add(bag)
}

export function campusLife({scene,objects,layout,torch,dawn,field}){
 const clock={value:0};
 screeningNotice(scene,layout,clock);
 breakfastBag(scene,objects);
 const offices=officeLife(objects,dawn);
 const reflections=glassLife({objects,layout,torch,field});
 return (t,state,power,calm)=>{
  clock.value=calm?0:t;
  offices(state);
  reflections(state,power,calm)
 }
}
