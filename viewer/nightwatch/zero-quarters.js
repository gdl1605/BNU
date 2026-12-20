import {T,PI,half,texture,grain,print,tex,random,phong,lit,group,mesh,box,cyl,round,plane,ring,rod,cord,oval,pack,point,runBooks,clothSurface} from './zero-kit.js';

const {sin,cos,exp,max,min,pow,abs}=Math;
function windowSet(g,a){
 const x=-.067,z=-4.713;
 const frame=a.enamel;
 for(const sign of [-1,1]){
  box(g,a.wall,x+sign*1.67,1.485,z,.893,2.97,.114);
  box(g,a.wall,x+sign*1.197,1.91,z+.04,.081,1.895,.155)
 }
 box(g,a.wall,0,.489,z,4.1,.978,.114);
 box(g,a.wall,0,2.89,z,4.1,.285,.114);
 box(g,a.lower,0,.395,z+.062,3.91,.789,.049);
 box(g,a.cedar,0,.807,z+.088,3.91,.046,.044);
 box(g,a.chalk,x,.947,z+.097,2.621,.073,.298);
 box(g,a.dust,x,.905,z+.078,2.597,.011,.255);
 const sky=texture(256,512,(c,w,h)=>{
  const f=c.createLinearGradient(0,0,0,h);
  f.addColorStop(0,'#081c32');f.addColorStop(.57,'#445c70');f.addColorStop(1,'#708588');
  c.fillStyle=f;c.fillRect(0,0,w,h);grain(c,w,h,10473,.11)
 });
 plane(g,lit(0xffffff,{map:sky,fog:false}),x,2.28,-16,40,24);
 const distant=lit(0x192a38),blue=lit(0x263b49),dim=lit(0x375363);
 const litRooms=[lit(0xb8966d),lit(0x95b7ba),lit(0x526f79),lit(0x68584e)];
 const r=random(714);
 for(let n=0;n<3;n++){
  const building=group(g,-6.8+n*6.775,-2.256,-10.68-1.49*n);
  const h=6.637+.671*sin(4.279*n);
  box(building,n===0?blue:distant,0,h/2,0,6.68,h,2.2);
  box(building,distant,.13,h+.319,0,3.571,.66,1.26);
  box(building,blue,.13,h+.647,0,3.756,.061,1.29);
  for(let j=0;j<5;j++)for(let i=0;i<7;i++){
   const X=(i-3)*.913,Y=.58+j*1.24;
   box(building,dim,X,Y,1.108,.595,.812,.08);
   box(building,r()>.78?litRooms[Math.floor(r()*4)]:distant,X,Y,1.155,.501,.688,.023);
   box(building,distant,X-.063,Y,1.175,.026,.687,.015);
   box(building,distant,X,Y+.174,1.175,.5,.019,.015)
  }
 }
 const wet=texture(512,768,(c,w,h)=>{
  const f=c.createLinearGradient(0,0,w,0);
  f.addColorStop(0,'#8ebfd3ab');f.addColorStop(.14,'#88bed76a');f.addColorStop(.6,'#7eabc833');f.addColorStop(.91,'#bcd7d240');f.addColorStop(1,'#b7cfd894');
  c.fillStyle=f;c.fillRect(0,0,w,h);
  for(let k=0;k<1022;k++){
   const u=w*r(),v=h*r(),m=k%19===0?4:1.28*r();
   c.fillStyle='#1223312e';c.beginPath();c.ellipse(u,v,m,m*1.2,0,0,2*PI);c.fill();
   c.fillStyle='#c8faff91';c.fillRect(u-.6*m,v-.95*m,m*.47,m*.8);
   if(k%19===0){c.fillStyle='#e5f4f322';c.fillRect(u-1,v-12-123*r(),2.24,86*r())}
  }
 });
 const glass=lit(0xffffff,{map:wet,transparent:true,opacity:.74,depthWrite:false});
 for(let k=0;k<4;k++)plane(g,glass,x-1.148+.291+.573*k,1.876,z,.572,1.73);
 for(const X of [-1.161,-.603,-.082,.529,1.155]){
  box(g,frame,x+X,1.875,z+.067,.047,1.811,.083);
  box(g,a.steel,x+X+.012,1.875,z+.111,.009,1.811,.012);
  box(g,a.cedar,x+X-.031,1.875,z+.049,.014,1.799,.034)
 }
 for(const y of [.985,2.342,2.746]){
  box(g,frame,x,y,z+.061,2.375,.049,.103);
  box(g,a.steel,x,y+.013,z+.116,2.375,.006,.009)
 }
 for(let n=0;n<15;n++){
  const o=box(g,a.steel,x,1.205+.103*n,z+.153,2.33,.032,.057);
  o.rotation.x=-.485+.068*cos(n*1.7)
 }
 for(const X of [-.886,.885])cord(g,a.dust,[[x+X,2.715,z+.167],[x+X,1.835,z+.17],[x+X,1.155,z+.156]],.003);
 const gauze=a.fabric('#637d80','#819493');
 cyl(g,a.brushed,x,2.791,-4.402,.015,2.87,'x');
 for(const sign of [-1,1]){
  const sample=(u,v)=>{
   const b=(.291+.24*(1-sin(v*PI)))*u;
   return [x+sign*(1.366-b),.985+1.797*v+.03*cos(17*u)*(1-v),-4.396+.053*sin(u*35+v*.6)-.02*sin(v*3.8)]
  };
  mesh(g,clothSurface(36,18,sample),gauze);
  for(let i=0;i<5;i++){
   const [x,,z0]=sample(i*.238,1);ring(g,a.cedar,x,2.786,z0-.004,.024,.004,'x',16)
  }
  const edge=Array.from({length:24},(_,i)=>sample(.99,i/23));
  cord(g,a.ink,edge,.005,28);
  const [xt]=sample(.55,.48);
  round(g,a.cedar,xt,1.856,-4.326,.292,.057,.016,.009)
 }
}
function bedding(g,a,y,top){
 const pillow=a.fabric(top?'#a3afae':'#bcb099',top?'#696f72':'#848281');
 const sheet=a.fabric(top?'#48596b':'#538081',top?'#b8a393':'#afb3a3',512);
 const flank=a.fabric(top?'#526b71':'#828c7c','#c0b49f');
 const bed=group(g,-.2,y,-3.54);
 round(bed,pillow,0,.121,0,2.064,.126,1.018,.044);
 const curve=(u,w,s)=>{
  const x=2*u-1,z=2*w-1;
  const loft=pow(max(0,(1-x*x)*(1-z*z)),.48);
  const fold=.006*sin(20*u+w*14)+.004*sin(41*u-w*35);
  return [.654+.31*x*(1-.091*z*z),.255+s*(s>0?.088:.071)*loft+fold,.391*z*(1-.133*x*x)]
 };
 for(const s of [-1,1])mesh(bed,clothSurface(23,28,(u,w)=>curve(u,w,s)),pillow);
 const edge=[];
 for(let n=0;n<4;n++)for(let i=0;i<11;i++){
  const t=i/11;
  edge.push(curve(n===0?t:n===2?1-t:n===1?1:0,n===1?t:n===3?1-t:n===2?1:0,1))
 }
 cord(bed,a.dust,[...edge,edge[0]],.003,48,5);
 a.shadow(bed,.619,.186,.01,.948,1.26);
 const drape=(u,w,offset=0)=>{
  const f=top?.86:1.32;
  const x=-.967+u*(top?1.325:1.481)+.063*sin(w*6.4+1.8*u)*u;
  const infold=.5+.5*sin(w*5.66+u*8);
  const cascade=max(0,w-.766)/.234,side=max(0,u-.901)/.099;
  const z=-.472+min(.765,w)*1.324+.074*sin(cascade*PI*.85)+.012*sin(34*u+6*w);
  const crease=.024*sin(21*u+2.96*cos(9*w))+.017*cos(34*u-9*w)+.007*sin(15*u+31*w)+.004*sin(69*u-31*w);
  const ridge=.076*exp(-(((u-.344-.113*sin(6*w))/.185)**2))+.043*exp(-(((w-.634)/.145)**2));
  const tuck=exp(-(((u-.888)/.088)**2))*.037;
  const h=.261+(crease+ridge+tuck)*f+infold*.022;
  const y=h-cascade*(.293+.081*cos(5*u)+.119*sin(PI*u))+offset;
  return [x,y-(h-.189)*side**1.8*(1-cascade),z]
 };
 const start=bed.children.length;
 mesh(bed,clothSurface(75,57,drape),sheet);
 for(const u of [.865,.988]){
  const points=Array.from({length:43},(_,i)=>drape(u,i/42,.0025));
  cord(bed,u>.91?a.chalk:a.ink,points,.0034,50,5)
 }
 const turn=(u,w)=>{const p=drape(.802+u*.093,w);p[1]+=.012+.026*sin(PI*u);p[2]+=.011*max(0,w-.735)/.265;return p};
 mesh(bed,clothSurface(13,38,turn),flank);
 for(const edge of [0,1])cord(bed,a.steel,Array.from({length:33},(_,i)=>turn(edge,i/32)),.0033,36);
 const tuck=(u,v)=>{const p=drape(u,1);p[1]+=.019*v;p[2]+=.0045+.001*v;return p};
 mesh(bed,clothSurface(66,2,tuck),flank);
 cord(bed,a.chalk,Array.from({length:43},(_,i)=>tuck(i/42,0)),.003,45);
 if(!top)return;
 // The checked top, binding, hems and threads breathe as one surface.
 // Hold down the far edge beside the wall and the tucked foot of the bed.
 const moving=bed.children.slice(start);
 for(const o of moving){
  const source=o.geometry,raised=source.clone(),p=raised.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const drape=exp(-(((x+.076)/.311)**2)),chest=exp(-(((z-.093)/.306)**2));
   const edge=exp(-(((z-.568)/.107)**2)),height=(.078*chest+.024*edge)*drape;
   p.setXYZ(i,x+.007*chest*drape,y+height,z+.021*drape*edge)
  }
  raised.computeVertexNormals();
  source.morphAttributes.position=[p];source.morphAttributes.normal=[raised.attributes.normal];
  o.updateMorphTargets()
 }
 return amount=>{for(const o of moving)o.morphTargetInfluences[0]=amount}
}
function bunk(g,a){
 const iron=a.enamel;
 let stir;
 for(const x of [-1.23,.83])for(const z of [-3.07,-4.05]){
  cyl(g,iron,x,1.216,z,.031,2.431);
  for(const y of [.043,.382,1.546,2.41])cyl(g,a.steel,x,y,z,.037,.059);
  cyl(g,a.dark,x,.027,z,.041,.054);a.shadow(g,x,.004,z,.416,.456)
 }
 for(const y of [.385,1.548]){
  box(g,iron,-.2,y,-3.54,2.149,.111,1.14);
  box(g,a.dark,-.2,y-.042,-2.966,2.147,.023,.031);
  box(g,a.brushed,-.2,y+.042,-2.967,2.137,.009,.014);
  for(let k=0;k<11;k++)box(g,a.veneer,-1.153+k*.191,y-.065,-3.54,.078,.026,1.07);
  for(const x of [-1.23,.83])for(const h of [.216,.353])cyl(g,iron,x,y+h,-3.566,.015,1.023,'z');
  const lift=bedding(g,a,y,y>1);if(lift)stir=lift
 }
 const ladder=group(g,.666,0,-2.944);
 for(const s of [-1,1]){
  const x=s*.199;
  cyl(ladder,iron,x,.873,0,.023,1.746);
  cyl(ladder,a.dark,x,.029,0,.03,.058);
  a.shadow(ladder,x,.003,0,.35,.348);
  cord(ladder,iron,[[x,1.701,0],[x,1.767,-.01],[x,1.778,-.048],[x,1.748,-.091],[x,1.692,-.091]],.021)
 }
 for(let k=0;k<6;k++){
  const y=.19+k*.279;
  cyl(ladder,a.brushed,0,y,0,.019,.401,'x');cyl(ladder,a.pressed,0,y,0,.022,.298,'x');
  for(let j=-3;j<=3;j++)cyl(ladder,iron,.036*j,y,0,.023,.009,'x');
  for(const x of [-.199,.199])cyl(ladder,a.dust,x,y,.029,.007,.013,'z')
 }
 for(const x of [-1.119,-.793])cyl(g,iron,x,1.73,-2.912,.02,.37);
 cyl(g,iron,-.958,1.915,-2.912,.023,.387,'x');
 cyl(g,iron,-.2,2.44,-2.97,.019,2.18,'x');
 const curtain=a.fabric('#405352','#b4af91');
 for(const top of [0,1]){
  const sample=(u,v)=>{
   const width=(top?.498:.558)-.239*sin(v*PI);
   return [-1.225+width*u+(1-v)*.043,(top?1.41:.257)+v*(top?1.021:1.201)+.015*sin(u*29),
    -2.85+.045*sin(34*u+v*.71)+.016*cos(9*v+u*4)]
  };
  mesh(g,clothSurface(38,34,sample),curtain);
  for(let i=0;i<5;i++){
   const [x,y,z]=sample(i/4,1);
   cord(g,a.cedar,[[x,y-.037,z],[x,y+.025,z-.024],[x,y+.034,-2.972],[x,y-.011,-2.991]],.005)
  }
  for(let side of [0,1])cord(g,a.dust,Array.from({length:21},(_,i)=>sample(side,i/20)),.0035,22);
  const [x,y]=sample(.544,.483);
  round(g,a.veneer,x,y,-2.777,top?.293:.352,.044,.037,.007);
  cyl(g,a.brass,x+.074,y,-2.754,.012,.008,'z')
 }
 for(let k=0;k<2;k++){
  const trunk=group(g,-.745+k*.838,0,-3.311);
  round(trunk,k?a.blue:a.veneer,0,.137,.013,.718,.244,.502,.03);
  round(trunk,a.ink,0,.258,.013,.73,.042,.516,.009);
  for(const x of [-.242,.242]){
   box(trunk,a.dark,x,.141,.276,.031,.268,.014);
   box(trunk,a.steel,x,.187,.285,.056,.047,.006);
   box(trunk,a.dark,x,.013,.021,.05,.026,.406)
  }
  box(trunk,a.chalk,0,.156,.267,.198,.073,.004);
  box(trunk,a.veneer,0,.155,.272,.136,.011,.004);
  a.shadow(trunk,0,.003,0,1.406,1.055)
 }
 const wire=[];
 for(let j=0;j<=30;j++){
  const f=j/30,y=2.398-.17*sin(PI*f),x=-.871+1.725*f;
  wire.push([x,y,-2.905]);
  if(!(j%3)){
   const z=-2.904;
   const tint=lit(j===3?0x5c411c:0xeab769);
   cyl(g,a.frame,x,y-.016,z,.008,.038);
   oval(g,tint,x,y-.04,z,.012,.019,.012);
   if(j!==3)a.glow(g,0xffc97f,x,y-.044,z+.02,.149,.149,.51)
  }
 }
 cord(g,a.dark,wire,.0029,34,4);
 const pillowBook=group(g,.342,.576,-3.187);pillowBook.rotation.y=-.268;
 const journal=a.printMat(256,360,'#303b43',(c,w,h)=>{
  print(c,'光 影',w/2,81,49,'#b8a16f','KaiTi','center');print(c,'剪 辑 笔 记',w/2,132,16,'#e5d9b9','Microsoft YaHei','center');
  c.strokeStyle='#bba883';c.strokeRect(12,10,w-24,h-20)
 });
 round(pillowBook,a.blue,0,.015,0,.123,.025,.167,.008);
 plane(pillowBook,journal,0,.028,0,.118,.162,0,-half);
 a.slippers(g,-.052,0,-2.352,.248,0x324f59);
 const lines=group(g,-.643,1.503,-2.85);
 const notice=a.printMat(524,145,'#b3a790',(c,w,h)=>{
  print(c,'412',16,67,78,'#6a3523','Consolas');print(c,'下 铺   /   牛 牛',197,70,41,'#282c27')
 });
 plane(lines,notice,.134,0,-.066,.252,.068);
 box(lines,a.veneer,.134,0,-.077,.266,.078,.014);
 for(const x of [.028,.239])cord(lines,a.cedar,[[x,.019,-.074],[x,.079,-.079],[x,.08,-.133],[x,.044,-.138]],.003,8);
 a.shadow(g,-.203,.005,-3.531,4.119,2.859);return stir
}
function cornerStudy(g,a){
 const other=group(g,-1.606,0,-1.965);other.rotation.y=half;
 round(other,a.boards,0,.736,0,1.292,.069,.618,.023);
 for(const s of [-1,1]){
  box(other,a.veneer,.595*s,.351,0,.049,.702,.571);
  box(other,a.veneer,.595*s,1.265,-.172,.043,.995,.25);
  a.shadow(other,.593*s,.004,.013,.282,1.252)
 }
 box(other,a.veneer,0,1.749,-.166,1.232,.056,.253);
 box(other,a.boards,0,1.427,-.166,1.22,.047,.251);
 box(other,a.veneer,0,.66,.238,1.188,.079,.107);
 box(other,a.lower,0,1.244,-.296,1.17,.993,.022);
 runBooks(other,a,-.549,1.454,-.163,13);
 runBooks(other,a,.227,1.776,-.161,8);
 runBooks(other,a,-.399,1.776,-.182,4,true);
 a.kettle(other,.413,.771,-.063,0x52675c);
 const monitor=group(other,-.071,.772,.063);monitor.rotation.y=.071;
 round(monitor,a.dark,0,.012,0,.212,.022,.162,.008);cyl(monitor,a.ink,0,.126,0,.022,.231);
 round(monitor,a.ink,0,.329,0,.546,.337,.041,.018);
 const lcd=texture(705,440,(c,w,h)=>{
  const f=c.createLinearGradient(0,0,0,h);f.addColorStop(0,'#305055');f.addColorStop(1,'#091c22');c.fillStyle=f;c.fillRect(0,0,w,h);
  print(c,'22:30',w/2,199,99,'#9eb8a9','Consolas','center');
  print(c,'夜 间 模 式',w/2,277,19,'#759193','Microsoft YaHei','center');
  for(let k=0;k<h;k+=3){c.fillStyle='#18212419';c.fillRect(0,k,w,1)}
 });
 plane(monitor,lit(0xffffff,{map:lcd}),0,.331,.022,.513,.294);
 cyl(monitor,lit(0x75d491),.217,.173,.023,.003,.004,'z');
 round(other,a.dark,-.102,.788,.226,.394,.028,.107,.008);
 for(let j=0;j<4;j++)for(let i=0;i<14;i++)box(other,a.steel,-.28+.027*i,.805,.188+.023*j,.021,.008,.017);
 oval(other,a.ink,.212,.79,.218,.033,.023,.06);
 const seat=group(other,-.125,0,.551);seat.rotation.y=-.208;
 round(seat,a.veneer,0,.432,0,.373,.043,.373,.021);
 for(const s of [-1,1]){
  cyl(seat,a.pressed,s*.145,.432,.132,.016,.864);
  cyl(seat,a.pressed,s*.145,.213,-.131,.016,.426);
  rod(seat,a.steel,[s*.145,.178,.132],[s*.145,.178,-.131],.009)
 }
 round(seat,a.boards,0,.794,.138,.37,.149,.027,.012);
 a.shadow(seat,0,.002,0,.839,.826);
 a.shadow(other,0,.002,0,2.24,1.371);
 const mat=a.fabric('#373e44','#545d5d');
 const hem=(u,v)=>[-.162+u*.309,.338+v*.524+.012*sin(8*u),.171+.029*cos(u*28+.01)+.027*cos(v*3.1)];
 mesh(seat,clothSurface(22,15,hem),mat);
 for(const s of [-1,1])cord(seat,a.dark,[[.133*s,.82,.17],[.181*s,.72,.207],[.187*s,.548,.24],[.113*s,.484,.238]],.029,13);
 const cupboard=group(g,1.62,0,-3.642);
 round(cupboard,a.pressed,0,1.115,0,.601,2.23,.788,.014);
 for(const j of [0,1]){
  box(cupboard,a.steel,0,.579+1.095*j,.405,.567,1.067,.037);
  for(let n=0;n<5;n++)box(cupboard,a.ink,0,.148+1.095*j+.033*n,.426,.351,.012,.015);
  box(cupboard,a.ink,-.179,.594+1.095*j,.439,.052,.14,.035);
  box(cupboard,a.chalk,.021,.954+1.095*j,.427,.196,.082,.007)
 }
}
export function quarters(root,a){
 const g=group(root);
 plane(g,a.stone,0,0,-2.36,3.963,4.773,0,-half);
 box(g,a.wall,0,2.998,-2.36,4.113,.132,4.945);
 for(const s of [-1,1]){
  box(g,a.wall,s*2.027,1.481,-2.376,.149,2.967,4.941);
  box(g,a.lower,s*1.946,.429,-2.365,.015,.858,4.795);
  box(g,a.cedar,s*1.931,.865,-2.365,.026,.037,4.774);
  box(g,a.frame,s*1.935,.058,-2.365,.029,.114,4.79);
  box(g,a.veneer,s*1.925,2.863,-2.342,.039,.058,4.774);
  for(const z of [-.38,-1.48,-2.58,-3.68,-4.53])a.ao(g,1.935*s,.013,z,1.04,2.96,0,-half)
 }
 for(const x of [-.711,.711])cyl(g,a.dust,x,2.781,-2.077,.003,.283);
 round(g,a.chalk,0,2.634,-2.077,1.558,.053,.171,.018);
 for(const z of [-2.118,-2.035])cyl(g,a.steel,0,2.583,z,.017,1.481,'x');
 windowSet(g,a);const stir=bunk(g,a);cornerStudy(g,a);pack(g);
 const moon=point(root,0x84c7e6,-.022,2.235,-4.254,2.93,5.15);
 const aisle=point(root,0x87a9c5,-1.087,1.415,-1.775,.247,2.64);
 const bulb=point(root,0xffc883,-.09,2.266,-2.772,.372,3.426);
 return {moon,aisle,bulb,stir}
}
