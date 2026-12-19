// Scenery for the west walk. Positions use the same metre grid as engine.js.
// Static timber, scaffold, seat upholstery and brass are batched by material.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {X,doors,chairs,flats,rails,stand,green,place} from './final-night.js';

const PI=Math.PI,TAU=2*PI;
const cube=new T.BoxGeometry(),canvasPlane=new T.PlaneGeometry(),pipe=new T.CylinderGeometry(1,1,1,12);
export const empty=(parent,x=0,y=0,z=0)=>{
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
};
const get=(parent,mesh,x=0,y=0,z=0)=>{parent.add(mesh);mesh.position.set(x,y,z);return mesh};
const mesh=(p,g,m,x,y,z,a=1,b=1,c=1)=>{
 const o=get(p,new T.Mesh(g,m),x,y,z);o.scale.set(a,b,c);return o
};
const block=(p,m,...v)=>mesh(p,cube,m,...v);
const paper=(p,m,...v)=>mesh(p,canvasPlane,m,...v);
const metal=(p,m,x,y,z,r,h,a=0)=>{const e=mesh(p,pipe,m,x,y,z,r,h,r);e.rotation.x=a;return e};
function rod(p,m,a,b,r=.02){
 const s=new T.Vector3(...a),t=new T.Vector3(...b),d=t.clone().sub(s),c=s.add(t).multiplyScalar(.5);
 const o=metal(p,m,c.x,c.y,c.z,r,d.length());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o
}
function cable(p,m,coords,r=.018){
 const line=new T.CatmullRomCurve3(coords.map(a=>new T.Vector3(...a)));
 return mesh(p,new T.TubeGeometry(line,coords.length*4,r,5,false),m,0,0,0)
}
const lit=(color,opt)=>new T.MeshBasicMaterial({color,...opt});
const painted=(color,opt)=>new T.MeshPhongMaterial({color,specular:0x191919,shininess:17,...opt});
const merge=p=>{
 p.updateWorldMatrix(true,true);const batches=new Map(),inv=p.matrixWorld.clone().invert();
 p.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
  if(!batches.has(o.material))batches.set(o.material,[]);
  batches.get(o.material).push(g.index?g.toNonIndexed():g)
 });
 p.clear();
 for(const [m,b] of batches){p.add(new T.Mesh(mergeGeometries(b),m));b.forEach(h=>h.dispose())}
 return p
};
function map(w,h,draw){
 const cvs=document.createElement('canvas');cvs.width=w;cvs.height=h;
 draw(cvs.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(cvs);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return tex
}
function oldPaper(color,tint,sediment=6200){
 return map(384,384,(c,w,h)=>{
  c.fillStyle=color;c.fillRect(0,0,w,h);
  let k=176;const r=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<sediment;i++){
   c.fillStyle=i%3?'#fff5dd22':tint;
   c.fillRect(r()*w,r()*h,r()*2+.2,r()*5+.1)
  }
  for(let i=0;i<280;i++){c.fillStyle='#201c161a';c.fillRect(w*r(),h*r(),r()*5,10+r()*59)}
  for(let i=0;i<38;i++){
   const x=w*r(),y=h*r(),R=r()*71+2;
   const g=c.createRadialGradient(x,y,0,x,y,R);
   g.addColorStop(0,'#150d0638');g.addColorStop(1,'#44342a00');
   c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)
  }
 })
}
function nameboard(s,line,background='#233e37',color='#efe1ba',bright=true){
 const tex=map(512,216,(c,w,h)=>{
  c.fillStyle=background;c.fillRect(0,0,w,h);
  c.lineWidth=4;c.strokeStyle=color;c.strokeRect(12,12,w-24,h-24);
  c.textAlign='center';c.fillStyle=color;c.textBaseline='middle';
  c.font='bold 100px Microsoft YaHei,sans-serif';c.fillText(s,w/2,line?84:110,w-46);
  if(line){c.font='bold 38px Consolas,monospace';c.fillText(line,w/2,165,w-46)}
  for(let i=0;i<2300;i++){c.fillStyle='#11110f31';c.fillRect((i*37.711)%w,(i*i*2.767)%h,1+(i%6),2.5)}
 });
 return (bright?lit:painted)(0xffffff,{map:tex})
}
// Build the continuity-test miniature from this build's actual bell mesh.
function impression(renderer,bell){
 const little=new T.Scene(),cam=new T.OrthographicCamera(-5.3,5.3,6.34,-7.05,.1,50);
 cam.position.set(18,1.35,.12);cam.lookAt(0,-.2,0);
 const replica=new T.Mesh(bell.geometry,bell.material);
 little.add(replica,new T.HemisphereLight(0xd2e6eb,0xcb9b64,1.45));
 const key=new T.DirectionalLight(0xf8e2c2,2.7);key.position.set(9,14,-16);little.add(key);
 const target=new T.WebGLRenderTarget(420,534,{depthBuffer:true});
 const previous=renderer.getRenderTarget(),background=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
 try{
  renderer.setClearColor(0x000000,0);renderer.setRenderTarget(target);
  renderer.clear();renderer.render(little,cam)
 }finally{renderer.setRenderTarget(previous);renderer.setClearColor(background,alpha)}
 return lit(0xffffff,{map:target.texture,transparent:true,alphaTest:.22,depthWrite:false})
}
export function assets(renderer,bell,glowMap){
 const red=painted(0x8e3932,{map:oldPaper('#c49a8d','#301a154b')});
 const wood=painted(0xb39568,{map:oldPaper('#977259','#20161763')});
 const plaster=painted(0xb3bdb0,{map:oldPaper('#ccc3a8','#463a3134',12000)});
 const grey=painted(0x747b76,{shininess:31,specular:0x645a48});
 const dark=painted(0x1e2425),ash=painted(0x575c57),brass=painted(0xb99a62,{specular:0x786448,shininess:41});
 const board=painted(0x4c8779,{map:oldPaper('#acbcb8','#34352d34')});
 const ink=lit(0x121411),line=lit(0x87d9b7),hot=lit(0xdf5b37),lamp=lit(0xffeaba),edge=lit(0xa79a71);
 const glow=(p,x,y,z,w,h,color,power=.67)=>{
  const m=new T.SpriteMaterial({map:glowMap,color,blending:T.AdditiveBlending,opacity:power,transparent:true,depthWrite:false});
  const s=get(p,new T.Sprite(m),x,y,z);s.scale.set(w,h,1);return s
 };
 const pool=(p,x,z,w,h,c,a)=>{
  const m=lit(c,{map:glowMap,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending});
  const e=paper(p,m,x,.082,z,w,h);e.rotation.x=-PI/2;return e
 };
 const shadow=lit(0x030303,{map:glowMap,transparent:true,opacity:.94,depthWrite:false});
 return {grey,dark,ash,red,wood,brass,ink,line,hot,lamp,edge,board,plaster,glow,pool,shadow,bell:impression(renderer,bell)}
}
export function corridor(root,a){
 const {plaster,board,red,wood,brass,dark,lamp,ash,grey,edge,glow,pool}=a;
 const g=empty(root,X,0,doors[0].z),fixed=empty(g);
 // Pulling two painted flats to the sides opens a continuous line through the theatre.
 const bays=[],numbers=nameboard('4 1 2','S   /   04');
 const sign=nameboard('四 层','02   TAKES','#5c2e22','#f7d1a3');
 const bulb=lit(0xe8dfc4),fake=lit(0x140e0c);
 for(const s of [-1,1]){
  const left=s<0;
  const side=empty(fixed,s*3.7,0,1.7);
  for(const d of [-1.6,1.6]){
   block(side,plaster,0,2.12,d,.19,2.58,3.18);
   block(side,board,0,.6,d,.23,1.18,3.18);
   for(let k=0;k<6;k++)block(side,wood,0,.59,d-1.43+.54*k,.25,1.16,.029);
   block(side,wood,0,1.21,d,.27,.093,3.19)
  }
  for(let i=-1;i<=1;i++){
   const z=i*2.96;
   metal(side,grey,s*.26,1.8,z,.057,3.62);
   rod(side,ash,[.22*s,3.16,z],[.22*s,.23,z+2.87],.029)
  }
  const gang=empty(g,1.67*s,0,0),panel=empty(gang);
  const portal=empty(panel);
  for(const sign of [-1,1]){
   block(portal,plaster,1.32*sign,2.23,-.33,.693,2.18,.23);
   block(portal,board,1.32*sign,.596,-.27,.693,1.19,.21);
   block(portal,wood,1.324*sign,.104,-.19,.693,.194,.17);
   block(portal,wood,1.32*sign,1.18,-.184,.693,.082,.164);
   block(portal,wood,.93*sign,1.45,-.154,.116,2.9,.24);
   block(portal,brass,.975*sign,1.446,-.033,.011,2.87,.015)
  }
  block(portal,plaster,0,3.08,-.31,2.03,.464,.23);block(portal,wood,0,2.821,-.146,1.946,.166,.246);
  block(portal,board,0,1.422,-.121,1.765,2.704,.137);
  for(const y of [.637,1.863]){
   block(portal,wood,0,y,-.063,1.542,1.014,.088);
   block(portal,board,0,y,-.022,1.451,.917,.083)
  }
  block(portal,brass,.701*s,1.21,.028,.101,.251,.063);
  metal(portal,brass,.698*s,1.233,.108,.052,.142,PI/2);
  block(portal,brass,.59*s,1.247,.17,.256,.057,.044);
  metal(portal,brass,0,1.651,.05,.046,.044,PI/2);
  metal(portal,dark,0,1.651,.085,.03,.046,PI/2);
  block(portal,dark,0,2.491,.03,.952,.411,.046);
  paper(portal,numbers,0,2.494,.064,.897,.37);
  block(portal,lamp,0,.055,-.073,1.774,.042,.092);
  for(let j=0;j<4;j++)block(portal,dark,0,.339+j*.079,.041,1.017,.039,.069);
  for(const dir of [-1,1])block(portal,ash,dir*.89,1.34,.019,.026,2.68,.083);
  const warn=lit(0x326a4e);
  block(portal,warn,0,2.199,.041,.681,.066,.048);
  const beads=[];
  for(let i=-1;i<=1;i++){const m=lit(0x213929);beads.push(m);metal(portal,m,i*.176,2.055,.054,.043,.038,PI/2)}
  const spill=glow(gang,0,2.21,.105,1.638,1.151,0xf3c983,.41);
  const feet=empty(gang);
  for(const d of [-1,1])block(feet,fake,d*.198,.054,-.009,.132,.099,.147);
  merge(panel);bays.push({gang,warn,beads,spill,feet,s})
 }
 block(fixed,wood,0,3.293,-.036,7.466,.198,.383);
 block(fixed,ash,0,3.34,2.53,7.45,.192,.181);
 for(const z of [2.49,1.33,.528])block(fixed,bulb,0,3.095,z,1.685,.084,.097);
 cable(fixed,dark,[[-3.74,3.42,.51],[-1.771,3.186,.58],[.414,3.336,.567],[2.77,2.943,.49],[3.764,3.168,.45]]);
 block(fixed,dark,0,3.056,-.014,.994,.483,.147);
 paper(fixed,sign,0,3.056,.072,.948,.416);
 const light=glow(g,0,3.061,2.553,3.321,1.12,0xf0eeea,.57);
 pool(g,0,1.24,8.688,7.161,0xdeb382,.181);
 merge(fixed);
 return {g,bays,bulb,light}
}

const seatBack=new RoundedBoxGeometry(.838,.886,.204,3,.086);
const seatTop=new RoundedBoxGeometry(.764,.151,.601,3,.071);
function chair(p,x,z,a,reverse=false){
 const g=empty(p,x,0,z);
 if(reverse)g.rotation.y=Math.PI;
 mesh(g,seatBack,a.red,0,.809,-.208).rotation.x=-.124;
 mesh(g,seatTop,a.red,0,.398,.06);
 mesh(g,seatBack,a.wood,0,.758,-.305,.989,.964,.64).rotation.x=-.137;
 block(g,a.dark,0,.22,-.078,.26,.411,.28);
 block(g,a.grey,0,.064,-.066,.413,.046,.433);
 for(const s of [-1,1]){
  block(g,a.grey,s*.406,.393,.056,.069,.609,.078);
  block(g,a.wood,s*.41,.732,.06,.105,.065,.54);
  block(g,a.brass,s*.409,.713,.272,.098,.028,.062)
 }
}
function ticketCard(){
 return lit(0xffffff,{map:map(740,332,(c,w,h)=>{
  c.fillStyle='#d8c599';c.fillRect(0,0,w,h);
  c.fillStyle='#8c3930';c.fillRect(0,0,w,67);
  c.fillStyle='#fff2d1';c.font='700 45px KaiTi';c.fillText('京 师 电 影 社　 /　 夜 场',28,51);
  c.fillStyle='#302e2c';c.font='bold 98px KaiTi';c.fillText('最后一条',55,191);
  c.font='bold 41px Consolas';c.fillText('04    12    /   ADMIT ONE',44,285);
  for(let i=0;i<29;i++)c.fillRect(545+i*5.94,107,2+(i*i*i%3),174);
  c.strokeStyle='#492717';c.setLineDash([11,7]);c.beginPath();c.moveTo(516,0);c.lineTo(516,h);c.stroke()
 })})
}
export function theatre(root,a){
 const {wood,brass,dark,red,grey,ash,pool,line,glow,hot}=a;
 const g=empty(root,X,0,chairs[0].z),set=empty(g),row=[];
 const voucher=ticketCard();
 for(let i=0;i<3;i++){
  const col=i-1;
  const c=empty(g,col*1.62,0,0),chairSet=empty(c);
  chair(chairSet,0,0,a);
  const enamel=nameboard('0 4   /   '+(i+11),'NIGHT  III','#403027','#dfc79a');
  paper(chairSet,enamel,0,1.112,-.105,.462,.195);
  const bulb=lit(0xe6ce99);
  block(chairSet,bulb,0,1.254,-.147,.404,.024,.054);
  const flash=glow(c,0,1.26,-.078,1.44,.73,0xff9e45,.43);
  const stub=empty(c,0,.692,.103);
  block(stub,brass,0,0,0,.663,.303,.023);
  paper(stub,voucher,0,0,.018,.649,.294);
  stub.rotation.set(-.214,.086,.062);
  merge(chairSet);
  row.push({c,col,bulb,flash,stub});
 }
 // Vacant rows extend around the player. A movable screen clears the aisle after the third exchange.
 const backdrop=empty(g),back=empty(backdrop),head=nameboard('四 排 十 二 座','REEL   03   /   06','#34211c','#f4cd95');
 block(back,wood,0,2.69,-4.23,10.85,4.18,.113);
 block(back,dark,0,2.71,-4.14,10.74,4.04,.105);
 for(const s of [-1,1]){
  for(let j=0;j<15;j++)metal(back,red,s*(3.72+.109*j),2.74,-3.96+.098*Math.cos(j*1.46),.115,4.06);
  for(let k=0;k<5;k++){
   const x=s*(2.76+1.049*k);
   for(let j=0;j<5;j++)chair(set,x,(j-2)*1.63-.12,a)
  }
  block(back,grey,s*5.43,2.372,-4.08,.112,4.69,.133);
  block(back,grey,s*5.437,.077,-4.06,1.3,.09,.8);
  for(let j=0;j<6;j++){
   block(set,hot,s*2.229,.1,(j-2)*1.63-.12,.021,.034,.28);
   block(set,wood,s*2.278,.056,(j-2)*1.63-.12,.067,.065,1.57)
  }
  block(set,grey,s*7.404,2.39,0,.09,4.81,.1);
  cable(set,dark,[[s*7.41,4.69,0],[s*4.83,4.73,-1.42],[s*1.51,4.01,-.175],[0,4.02,0]])
 }
 const wall=lit(0x7c7665,{map:oldPaper('#e5dbc6','#47362c38')});
 paper(back,wall,0,2.78,-4.063,7.44,3.823);
 paper(back,head,0,3.05,-4.036,3.18,1.346);
 for(let k=0;k<32;k++)for(let s of [-1,1])block(back,dark,-3.6+k*.231,2.78+s*1.63,-4.005,.151,.108,.021);
 merge(back);merge(set);
 const projection=glow(backdrop,0,2.42,-3.895,9.1,4.95,0xf1debb,.233);
 pool(g,0,-.82,7,5.86,0xe2af6c,.133);
 return {g,row,backdrop,projection,wall}
}
function scaffold(set,a,x,z){
 for(const dx of [-.16,.16])for(const dz of [-.16,.16])metal(set,a.grey,x+dx,2.242,z+dz,.038,4.45);
 for(let i=0;i<9;i++){
  const h=.17+i*.469;
  block(set,a.ash,x,h,z,.42,.043,.423);
  const q=i%2?1:-1;
  for(const s of [-1,1])rod(set,a.grey,[x-.162*q,h,z+s*.162],[x+.162*q,h+.47,z+s*.162],.018)
 }
 block(set,a.dark,x,.07,z,.67,.141,.71)
}
function lightHead(set,a,x,y,z,dir){
 const g=empty(set,x,y,z);g.rotation.set(.36,.42*dir,0);
 metal(g,a.dark,0,0,0,.25,.57,PI/2);
 for(const s of [-1,1])block(g,a.ash,s*.22,0,.43,.011,.45,.379).rotation.y=s*.384;
 for(const s of [-1,1])block(g,a.ash,0,s*.22,.43,.47,.011,.367).rotation.x=-s*.41;
 metal(g,a.grey,0,0,.261,.247,.11,PI/2);metal(g,a.lamp,0,0,.334,.227,.044,PI/2);
}
export function workshop(root,a){
 const {brass,dark,red,wood,grey,hot,ink,plaster,glow,pool}=a;
 const g=empty(root,X,0,flats[0].z),set=empty(g),boards=[],hoops=[];
 const sky=map(680,440,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#172737');grad.addColorStop(.56,'#607578');grad.addColorStop(1,'#354541');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.fillStyle='#dadecb';for(let n=0;n<213;n++)c.fillRect(n*129.254%w,n*n*32.56%265,1.45,1.33);
  c.fillStyle='#262d2a';c.fillRect(0,302,w,59);
  for(let i=0;i<27;i++){
   const x=i*26,y=188+71*Math.sin(i*2.407);
   c.fillStyle='#1f2624';c.fillRect(x,y,28,355-y);
   c.fillStyle='#9c875c';for(let j=0;j<5;j++)if((i+j*j)%3===1)c.fillRect(x+9,y+16+j*24,7,10)
  }
  c.fillStyle='#17201e';c.fillRect(0,358,w,82);
  for(let i=0;i<12;i++)c.fillRect(w/2-133+6*i,414-i*4.7,266-i*12,3.7);
  c.strokeStyle='#947b54';c.lineWidth=3;c.strokeRect(16,16,w-32,h-32);
  c.setLineDash([17,10]);c.strokeStyle='#16171a';c.lineWidth=11;
  for(let s of [8,h-8]){c.beginPath();c.moveTo(12,s);c.lineTo(w-12,s);c.stroke()}
 });
 for(let i=0;i<2;i++){
  const s=i?1:-1,x=flats[i].x-X;
  const ctrl=empty(g,x,0,0),fixed=empty(ctrl);
  const tag=nameboard(i?'乙　景':'甲　景',i?'TAKE  B':'TAKE  A','#29231a','#f2c479');
  for(const p of [-1,1]){
   block(fixed,wood,1.826*p,1.7,.001,.122,3.22,.106);
   rod(fixed,wood,[1.826*p,.1,-1.18],[1.826*p,2.624,.02],.051);
   block(fixed,dark,1.83*p,.1,-.24,.49,.12,1.832)
  }
  block(fixed,plaster,0,1.84,0,3.673,2.66,.088);
  paper(fixed,tag,0,3.388,.054,1.194,.507);
  for(const h of [.461,3.21])block(fixed,wood,0,h,.02,3.944,.10,.143);
  const backing=lit(0x444944,{map:sky});
  paper(fixed,backing,0,1.838,.055,3.676,2.664);
  const mica=lit(0xd6ded3);
  mesh(fixed,new T.CircleGeometry(.251,40),mica,1.21,2.587,.068);
  const tower=paper(ctrl,a.bell,0,1.727,.082,1.94,2.367);
  const twin=paper(ctrl,a.bell,.657,1.728,.101,1.86,2.271);
  const curtain=paper(ctrl,painted(0x28211f,{map:oldPaper('#b29774','#342f245c')}),0,1.836,.134,3.716,2.692);
  const spark=glow(ctrl,1.21,2.587,.165,1.23,1.23,0xd9d2ba,.37);
  merge(fixed);boards.push({ctrl,tower,twin,backing,mica,curtain,spark});
  for(let k=0;k<2;k++)scaffold(set,a,s*(5.1+k*3.26),.82+k*4.02);
  for(let k=0;k<3;k++)lightHead(set,a,s*(2.01+1.21*k),4.028,1.171,-s);
  block(set,wood,s*5.22,.368,3.43,1.92,.73,1.08);
  block(set,grey,s*5.22,.683,3.43,1.96,.045,1.13);
  for(let k=0;k<5;k++)metal(set,grey,s*(4.661+k*.245),1.666,3.49,.039,2.01);
  cable(set,dark,[[s*8.48,4.244,4.9],[s*3.93,3.74,2.214],[s*2.63,3.916,1.276],[0,4.29,1.04]]);
  cable(set,dark,[[s*5.14,4.246,.771],[s*4.978,1.667,1.668],[s*4.24,.123,2.54],[s*3.27,.078,3.8],[s*4.24,.079,5.87],[s*7.33,.097,4.38]]);
 }
 for(const z of [.695,1.044])block(set,grey,0,4.262,z,10.6,.11,.11);
 pool(g,0,1.8,10,6.5,0xe5b370,.21);merge(set);
 for(const z of rails){
  const gate=empty(root,X,0,z),frame=empty(gate),bar=empty(gate);
  for(let s of [-1,1]){
   scaffold(frame,a,s*2.06,0);lightHead(frame,a,s*1.18,3.87,-.2,s);
   block(frame,dark,s*1.826,1.551,0,.101,2.86,.116);
   for(let k=0;k<8;k++){
    block(frame,k%2?brass:ink,s*1.815,.385+k*.224,0,.15,.211,.144);
   }
  }
  for(const h of [3.21,4.215])block(frame,grey,0,h,0,4.29,.109,.169);
  const warn=lit(0x682923);block(bar,warn,0,0,0,3.54,.086,.091);
  block(bar,dark,0,-.105,0,3.585,.165,.105);
  for(let j=0;j<17;j++)block(bar,j%2?brass:hot,-1.656+j*.204,-.105,0,.138,.161,.124).rotation.z=-.3;
  const hang=paper(bar,nameboard('请 勿 入 镜','ON   AIR','#652519','#ffe4c0'),0,-.411,-.047,1.16,.487);hang.rotation.y=PI;
  const eye=glow(gate,0,3.11,-.16,2.33,1.32,0xf12713,.028);
  merge(frame);merge(bar);hoops.push({gate,frame,bar,warn,eye});
 }
 return {g,boards,hoops}
}

export function closingSet(root,a){
 const g=empty(root),camera=empty(g,stand.x,0,stand.z),set=empty(camera);
 const {wood,brass,dark,grey,line,lamp,hot,board,red,glow,pool}=a;
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.35;
  const x=.481*Math.sin(a),z=.481*Math.cos(a);
  metal(set,dark,x,.064,z,.062,.103);
  rod(set,grey,[x,.076,z],[0,1.208,0],.024);
  rod(set,dark,[x*.56,.572,z*.56],[0,1.214,0],.034);
  rod(set,brass,[x*.66,.454,z*.66],[0,.557,0],.013)
 }
 metal(set,dark,0,.831,0,.041,1.006);
 metal(set,brass,0,1.108,0,.1,.073);
 block(set,grey,0,1.293,0,.224,.118,.173);
 rod(set,grey,[0,1.317,-.062],[.365,1.128,-.18],.019);
 rod(set,dark,[.243,1.199,-.159],[.403,1.106,-.206],.028);
 const film=empty(camera,0,1.46,0);film.rotation.y=-PI/2;
 block(film,dark,0,0,0,.357,.237,.28);block(film,grey,0,.082,0,.369,.049,.284);
 metal(film,grey,0,-.038,.191,.086,.116,PI/2);
 metal(film,dark,0,-.038,.25,.061,.048,PI/2);
 metal(film,hot,.123,.047,.151,.019,.02,PI/2);
 block(film,dark,-.176,.151,-.029,.207,.072,.214);
 const b=paper(film,nameboard('CAM 03','','#c4ae7d','#271f17'),0,-.003,-.149,.26,.106);
 b.rotation.y=PI;
 const beacon=glow(camera,0,1.358,0,.782,.782,0xf3c78a,.71);
 const id=empty(g,green.x,0,green.z);id.rotation.y=PI;
 for(const dir of [-1,1]){
  block(id,wood,.92*dir,1.35,0,.093,2.622,.091);
  block(id,line,.871*dir,1.36,.072,.018,2.624,.024);
  cable(id,dark,[[dir*.919,2.628,0],[dir*1.14,1.37,-.257],[dir*1.43,.12,-.136],[dir*1.91,.061,-.211]])
 }
 block(id,wood,0,2.644,0,1.913,.128,.142);
 block(id,line,0,2.589,0,1.82,.039,.103);
 paper(id,nameboard('归 还','412   /   EXIT','#18372b','#bceac2'),0,2.376,.045,.94,.389);
 const ring=mesh(id,new T.RingGeometry(.98,1.007,70),line,0,.085,0);ring.rotation.x=-PI/2;
 const glowExit=glow(id,0,2.394,.154,2.44,1.68,0x85d498,.74);
 const mint=pool(id,0,0,4.89,5.042,0x48ff9c,.61);
 const target=empty(g,place.x,.088,place.z);
 for(const sign of [-1,1]){
  block(target,lamp,.404*sign,0,0,.038,.018,.9);
  block(target,lamp,0,0,.421*sign,.846,.019,.042);
  block(target,lamp,.146*sign,0,0,.086,.021,.307).rotation.y=-.159*sign
 }
 const frameLight=glow(target,0,.13,0,1.6,.841,0xedbc77,.54);
 const label=paper(target,nameboard('06   /   林 砚','IN   FRAME','#342923','#ffe4b4'),-.08,.64,0,.945,.403);label.rotation.y=PI/2;
 const tails=empty(g);
 // A narrow strip of spent film leading back to its original mark.
 const tatters=painted(0x48382a);
 for(let i=0;i<24;i++){
  const u=i/24;
  const f=block(tails,tatters,.35*Math.sin(i*.28)+stand.x-5*u,.074+.157*u*u,stand.z+.187*Math.sin(i*.46),.247,.007,.126);
  f.rotation.y=.12*Math.cos(i*.46);block(tails,brass,f.position.x,f.position.y+.007,f.position.z+.046,.027,.006,.016)
 }
 merge(tails);merge(set);
 return {g,id,camera,film,beacon,glowExit,mint,target,frameLight}
}
export function pathway(root,a){
 const route=empty(root,X,.065,0),lit=empty(route);
 for(let i=0;i<23;i++){
  const z=-13.1-i*2.048;
  for(const s of [-1,1]){
   block(lit,a.dark,s*1.35,0,z,.152,.102,.631);
   block(lit,a.line,s*1.35,.056,z,.053,.017,.486);
   if(i%2===0)block(lit,a.brass,s*1.18,.009,z,.199,.016,.021)
  }
 }
 merge(lit);
 return {route}
}
