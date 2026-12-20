import {T,PI,half,v,texture,print,grain,random,phong,lit,label,group,mesh,box,plane,cyl,ring,round,rod,cord,oval,pack,point,put,runBooks,clothSurface} from './zero-kit.js';

const {sin,cos,pow,abs}=Math;
import stills from './zero-still.json';
const surface=.772;
// The same two exposures are used for the card and its object on the table.
function deskPrint(parent,a){
 const holder=group(parent,-.178,.0022,.317);holder.rotation.y=.089;
 box(holder,a.paper,0,0,0,.171,.0016,.131);
 const face=plane(holder,phong(0xffffff),0,.0011,-.005,.159,.112,0,-half);
 const load=data=>{
  const tex=new T.TextureLoader().load(data);
  tex.colorSpace=T.SRGBColorSpace;return tex
 };
 const images=[load(stills.front),load(stills.later)];
 return g=>{
  holder.visible=!!g?.prior;
  face.material.map=images[Number(!!g?.doublePrint)]
 }
}
function openCase(g,a){
 const bag=group(g,-.226,0,-.046);bag.rotation.y=-.079;
 const body=a.fabric('#353f3d'),liner=a.fabric('#825c35'),piping=a.ink,web=a.fabric('#2e2f2a');
 const stitches=a.fabric('#796c53');
 const corners=(u,height)=>{
  const ang=2*PI*u;
  const cx=cos(ang),cz=sin(ang);
  const p=pow(abs(cx),.35)*Math.sign(cx),q=pow(abs(cz),.35)*Math.sign(cz);
  const bloat=.004*sin(7*ang+height)+.0026*cos(11*ang+2.431*height)-.003*sin(5*height+ang);
  return [p*(.212+bloat),.018+height*(.182+.007*sin(ang*4+.3)),q*(.125+bloat+.0055*cos(12*ang)*sin(PI*height))]
 };
 for(const inside of [true,false]){
  const fabric=clothSurface(96,15,(u,w)=>{
   const p=corners(u,w);if(inside){p[0]*=.926;p[2]*=.888;p[1]-=.003}return p
  });
  mesh(bag,fabric,inside?liner:body)
 }
 const lip=(u,w)=>{const p=corners(u,1);p[0]*=1-.074*w;p[2]*=1-.112*w;p[1]+=.006*sin(PI*w)-.003*w;return p};
 mesh(bag,clothSurface(96,6,lip),body);
 const follow=(sample,n=95)=>Array.from({length:n+1},(_,i)=>sample(i/n));
 for(const h of [.067,.837,.955])cord(bag,h>.87?a.dust:piping,follow(u=>corners(u,h)),.0031,126,5);
 for(const w of [.14,.82])cord(bag,w>.33?liner:a.dust,follow(u=>lip(u,w)),.0018,118,4);
 round(bag,piping,0,.023,0,.418,.046,.248,.016);
 round(bag,a.dark,0,.039,0,.388,.034,.218,.016);
 for(const x of [-.132,.102]){
  round(bag,liner,x,.104,.01,.018,.151,.216,.009);
  cord(bag,a.cedar,[[x,.149,-.102],[x,.179,-.089],[x,.178,.09],[x,.158,.112]],.0028)
 }
 const cover=group(bag,0,.182,-.118);cover.rotation.x=-.395;
 round(cover,body,0,.102,0,.421,.229,.033,.019);
 round(cover,web,0,.103,.021,.389,.185,.017,.008);
 const edge=[[-.184,.023,.033],[-.111,.017,.033],[0,.016,.033],[.119,.017,.033],[.184,.026,.033],[.187,.11,.033],[.183,.194,.033],[0,.199,.033],[-.181,.191,.033],[-.186,.111,.033],[-.184,.023,.033]];
 cord(cover,a.dust,edge,.0024,55,5);
 const meshPocket=texture(512,256,(c,w,h)=>{
  c.strokeStyle='#635d4e';c.lineWidth=1.7;
  for(let x=-256;x<768;x+=13)for(const s of [-1,1]){
   c.beginPath();c.moveTo(x,0);c.lineTo(x+200*s,h);c.stroke()
  }
 });
 const pocket=lit(0x8b8a79,{map:meshPocket,transparent:true,depthWrite:false,opacity:.49});
 plane(cover,pocket,0,.076,.034,.338,.099);
 const slip=group(cover,.067,.088,.034);
 slip.rotation.z=.069;
 round(slip,a.dark,0,0,-.004,.147,.087,.013,.004);
 const tape=a.printMat(384,112,'#d8c594',(c,w,h)=>{
  print(c,'00:12  原声',192,57,58,'#3d2c21','Microsoft YaHei','center',352)
 });
 plane(slip,tape,0,.003,.004,.132,.038);
 box(cover,a.ink,0,.132,.035,.351,.012,.008);
 round(cover,a.brushed,-.124,.126,.046,.034,.011,.006,.003).rotation.z=.24;
 const log=a.printMat(360,138,'#9a896d',(c,w,h)=>{
  c.fillStyle='#1c2523';c.fillRect(8,8,w-16,h-16);
  print(c,'京 师 电 影 社',w/2,35,23,'#d3be98','Microsoft YaHei','center');
  print(c,'CAM 03',w/2,88,62,'#dfcba4','Consolas','center')
 });
 round(bag,piping,0,.09,.135,.254,.095,.031,.012);
 plane(bag,log,0,.092,.152,.126,.051);
 for(const s of [-1,1]){
  const x=.164*s;
  round(bag,web,x,.118,.131,.03,.133,.011,.005);
  round(bag,a.dark,x,.124,.142,.041,.056,.015,.005);
  for(let j=-1;j<=1;j++)box(bag,a.steel,x+j*.012,.113,.151,.003,.026,.005);
  box(bag,a.brass,x,.142,.152,.026,.006,.004);
  ring(bag,a.brass,s*.211,.124,.003,.014,.0034,'z');
  cord(bag,piping,[[x,.157,-.108],[s*.137,.165,-.136],[s*.031,.182,-.147],[0,.184,-.146]],.009,12)
 }
 const strap=[[-.208,.123,.015],[-.244,.092,.081],[-.244,.018,.157],[-.185,.01,.236],[-.032,.011,.25],
  [.025,.011,.213],[.108,.013,.251],[.18,.009,.268],[.203,.01,.169],[.23,.047,.095],[.209,.126,.003]];
 const line=new T.CatmullRomCurve3(strap.map(q=>v(...q)));
 const p=v(),d=v(),side=v();
 const ribbon=(u,w,offset=0)=>{
  line.getPointAt(u,p);line.getTangentAt(u,d);side.set(-d.z,.001,d.x).normalize();
  p.addScaledVector(side,(w-.5)*.03);p.y+=.0016*cos(w*6.283)+offset;
  return p.toArray()
 };
 mesh(bag,clothSurface(88,6,ribbon),web);
 for(const w of [.06,.949])cord(bag,a.dust,follow(u=>ribbon(u,w,.0009),85),.00067,95,4);
 for(const f of [.353,.389]){
  const [x,y,z]=ribbon(f,.5);
  round(bag,a.brushed,x,y+.005,z,.009,.008,.036,.003)
 }
 a.shadow(bag,0,.002,.035,.758,.519);a.shadow(bag,0,.004,0,.59,.362)
}
function tapeRoll(parent,a){
 const g=group(parent,.082,.0019,.071);
 g.rotation.y=.192;
 const cotton=a.fabric('#e8d5aa','#f4dfb7'),rim=phong(0xe5d3b3),ink=a.cedar;
 const ringBody=(inner,outer,height,base,m)=>{
  const outline=new T.Shape(),hole=new T.Path();
  outline.absarc(0,0,outer,0,2*PI,false);hole.absarc(0,0,inner,0,2*PI,true);outline.holes.push(hole);
  const geo=new T.ExtrudeGeometry(outline,{curveSegments:24,depth:height,bevelSegments:2,bevelSize:.0006,bevelThickness:.0006});
  geo.rotateX(-half);mesh(g,geo,m,0,base,0)
 };
 ringBody(.0384,.0417,.049,.0014,ink);
 ringBody(.0417,.068,.047,.0019,rim);
 for(let j=0;j<7;j++)ring(g,a.chalk,0,.0495,0,.043+j*.0038,.00028,'y',52);
 const canvas=clothSurface(56,5,(u,w)=>{
  const angle=u*2*PI;return [.0687*cos(angle),.0021+.0469*w,.0687*sin(angle)]
 });
 mesh(g,canvas,cotton);
 const strip=(u,w)=>{
  const bend=Math.min(1,u*2.6);
  const x=.068+.036*u-.034*sin(PI*u)-.045*w*bend;
  const y=.003+(1-bend)*.047*w+.004*(1-u)*sin(9*u);
  return [x,y,.232*u+.006*cos(6*w)*u**6]
 };
 mesh(g,clothSurface(30,12,strip),cotton);
 for(let i=0;i<11;i++){
  const [x,y,z]=strip(1,i/10);
  rod(g,rim,[x,y,z-.002],[x+.003*sin(13*i),y+.001,z+.005+.003*cos(i)],.0005)
 }
 a.shadow(g,.009,.001,.004,.261,.231);
 const fragment=group(g,-.023,.001,.158);fragment.rotation.y=-.451;
 for(const [n,r] of [[0,.082],[1,.058]]){
  const torn=clothSurface(17,13,(u,w)=>[(u-.5)*r+.003*cos(31*w)*u**6,.001+.001*cos(PI*u)+.004*u**9,.024*n+w*.017]);
  mesh(fragment,torn,cotton)
 }
}
function register(g,a){
 const pad=group(g,.283,.0008,.15);pad.rotation.y=.129;
 const cover=a.printMat(500,616,'#dfd1af',(c,w,h)=>{
  const ink='#252e2b',red='#8c3222';
  c.strokeStyle='#8c8f73';c.lineWidth=2;
  c.strokeRect(21,113,w-42,422);
  for(let j=0;j<8;j++){c.beginPath();c.moveTo(21,161+j*53);c.lineTo(w-21,161+j*53);c.stroke()}
  for(const x of [164,332]){c.beginPath();c.moveTo(x,113);c.lineTo(x,535);c.stroke()}
  print(c,'京 师 电 影 社',29,40,32,ink);
  print(c,'器 材 借 用 登 记',29,83,24,ink);print(c,'06',471,64,60,red,'Consolas','right');
  for(const [x,s]of [[44,'器 材'],[201,'经 手 人'],[353,'归 还']])print(c,s,x,139,21,ink);
  for(const [i,p,q]of [[0,'摄影机','林 砚'],[1,'三脚架','牛 牛'],[2,'外接麦','林 砚']]){
   print(c,p,38,187+53*i,29,'#28403b','KaiTi');print(c,q,187,190+53*i,33,'#243f49','KaiTi')
  }
  c.save();c.translate(406,187);c.rotate(-.073);
  print(c,'04:12',0,0,41,'#8e211c','Consolas','center',125);
  c.restore();
  c.strokeStyle='#a347398a';c.lineWidth=5;
  c.beginPath();c.arc(393,469,49,0,PI*2);c.stroke();c.save();c.translate(393,469);c.rotate(-.32);
  print(c,'电影社',0,3,21,red,'KaiTi','center');c.restore();
  print(c,'器材管理员留存',28,569,15,'#4c514b');
  for(let k=0;k<4;k++){c.fillStyle='#351f1536';c.fillRect(20,588+k*5,464,1)}
 });
 box(pad,a.frame,0,.005,0,.258,.01,.341);
 for(let n=0;n<4;n++)box(pad,n%2?a.chalk:a.paper,0,.012+n*.0017,.002,.249,.0017,.33).rotation.y=.004*n;
 plane(pad,cover,0,.019,.003,.246,.323,0,-half);
 box(pad,a.brushed,-.034,.028,-.151,.113,.009,.026);cyl(pad,a.steel,-.034,.036,-.155,.006,.1,'x');
 for(const x of [-.073,.006])cyl(pad,a.ink,x,.033,-.143,.003,.004);
 const biro=group(pad,.087,.024,.041);biro.rotation.y=.256;
 cyl(biro,a.blue,0,.002,0,.0056,.139,'z');
 cyl(biro,a.brushed,0,.002,.069,.0057,.017,'z');
 cyl(biro,a.dark,0,.002,-.055,.007,.05,'z');
 box(biro,a.brushed,0,.01,-.062,.003,.003,.044);
 mesh(biro,new T.ConeGeometry(.005,.019,12).rotateX(half),a.steel,0,.002,.087);
 a.shadow(pad,0,.0007,.007,.452,.552)
}
function deskLamp(g,deck,a){
 const foot=group(g,.399,0,-.255);
 const green=phong(0x295044,null,0x403c29,34);green.userData.separate=true;
 a.shadow(foot,0,.002,.011,.373,.411);
 cyl(foot,a.ink,0,.011,0,.113,.022);
 cyl(foot,green,0,.024,0,.108,.021);
 ring(foot,a.brass,0,.035,0,.079,.004,'y');
 cyl(foot,a.brass,.022,.202,-.02,.012,.352);
 cyl(foot,a.ink,.022,.055,-.02,.024,.054);
 cyl(foot,a.brushed,.022,.372,-.02,.03,.057,'z');
 const elbow=[[-.193,.51,-.012],[-.119,.566,-.02],[-.037,.591,-.02],[.023,.513,-.02],[.022,.372,-.02]];
 cord(foot,a.brass,elbow,.014,32,9);
 for(let i=0;i<9;i++)cyl(foot,a.ink,.022,.398+i*.009,-.02,.015,.004);
 round(foot,a.black,-.024,.038,.039,.041,.011,.019,.004);
 round(foot,a.red,-.022,.045,.041,.032,.01,.016,.003).rotation.z=.089;
 const cone=group(foot,-.187,.455,-.006);cone.rotation.z=-.386;
 const points=[[.038,.12],[.052,.11],[.062,.094],[.064,.076],[.071,.072],[.081,.058],[.146,-.044],[.147,-.056],[.151,-.06],[.15,-.071],[.143,-.073]];
 mesh(cone,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),48),green);
 ring(cone,a.brass,0,-.066,0,.148,.004,'y',48);
 cyl(cone,a.ink,0,.126,0,.039,.044);
 const reflector=lit(0xffde9f);
 cyl(cone,reflector,0,-.066,0,.143,.006);
 oval(cone,reflector,0,-.061,0,.037,.054,.037);
 const x=1.31+.178,y=surface+.339,z=-2.49-.26;
 const lamp=put(deck,new T.SpotLight(0xffd08e,1,2.46,1.031,.74,1.65),x,y,z);
 deck.add(lamp.target);lamp.target.position.set(1.22,surface,-2.411);
 const bounce=point(deck,0xffc783,x-.063,y+.054,z+.426,.424,3.67,1.4);
 const halo=a.glow(deck,0xffb358,x-.014,y-.01,z+.072,.628,.598,.41);
 const LED=lit(0xffa554);cyl(foot,LED,-.072,.039,.019,.004,.006);
 return v=>{
  reflector.color.setHex(0xffdd9f).multiplyScalar(.029+v*1.36);
  lamp.intensity=.926*v;bounce.intensity=.686*v;halo.material.opacity=.35*v;
  LED.color.setHex(v>.1?0xffbd76:0x443327)
 }
}
function extras(surfaceG,a){
 const clock=group(surfaceG,.158,.001,-.306);clock.rotation.y=-.224;
 round(clock,a.ink,0,.047,0,.203,.092,.066,.013);
 const nums=texture(320,123,(c,w,h)=>{
  c.fillStyle='#0a1311';c.fillRect(0,0,w,h);print(c,'22:30',160,63,89,'#d78656','Consolas','center');
  c.fillStyle='#e38659';c.fillRect(288,26,5,5)
 });
 plane(clock,lit(0xffffff,{map:nums}),0,.046,.034,.176,.069);
 for(let j=0;j<4;j++)round(clock,a.dust,-.066+j*.036,.093,.013,.021,.006,.014,.003);
 a.shadow(clock,0,.001,.003,.303,.173);
 const mug=group(surfaceG,.473,.001,.177);
 cyl(mug,a.paper,0,.054,0,.039,.108);
 ring(mug,a.blue,0,.108,0,.038,.003,'y');
 cyl(mug,a.cedar,0,.109,0,.035,.002);
 cord(mug,a.chalk,[[.033,.083,0],[.062,.086,0],[.067,.049,0],[.061,.031,0],[.033,.027,0]],.007);
 for(let y of [.014,.024])ring(mug,a.blue,0,y,0,.039,.002,'y');
 a.shadow(mug,0,.002,0,.159,.146);
 runBooks(surfaceG,a,-.164,.001,-.272,3,true);
 const manual=group(surfaceG,.073,.001,-.132);manual.rotation.y=.198;
 for(let n=0;n<2;n++){
  const cassette=group(manual,.005*n,.021*n+.011,.005*n);cassette.rotation.y=n*.213;
  round(cassette,a.dark,0,0,0,.121,.02,.073,.005);
  for(const k of [-1,1]){
   cyl(cassette,a.steel,.029*k,.011,0,.019,.002);cyl(cassette,a.dark,.029*k,.012,0,.006,.002)
  }
  box(cassette,a.paper,0,.012,.029,.097,.002,.011);
  box(cassette,a.red,-.031,.013,.028,.018,.001,.006)
 }
 const led=group(surfaceG,.315,.001,-.063);
 round(led,a.enamel,0,.028,0,.166,.055,.069,.01);
 for(let j=0;j<3;j++){
  round(led,a.ink,-.052+j*.052,.053,0,.041,.01,.051,.003);
  box(led,a.dark,-.052+j*.052,.059,0,.004,.002,.017)
 }
 cord(surfaceG,a.dark,[[.399,.031,-.051],[.47,.022,-.041],[.49,.009,-.149],[.427,.011,-.347],[.187,.043,-.39],[.174,.026,-.403]],.0047,24);
 cord(surfaceG,a.dust,[[.226,.032,-.072],[.158,.021,-.078],[.105,.016,-.017],[.018,.009,-.061],[-.161,.015,-.087]],.0027,20)
}
function bulletin(g,a){
 const board=group(g,1.897,1.623,-2.428);board.rotation.y=-half;
 const pin=a.printMat(480,520,'#695038',(c,w,h)=>{
  grain(c,w,h,82000,.21);
  const r=random(15);
  for(let j=0;j<591;j++){c.fillStyle='#2c271d66';c.fillRect(w*r(),h*r(),.86+r(),1.1+r())}
 });
 box(board,a.cedar,0,0,0,.788,1.02,.036);
 plane(board,pin,0,0,.021,.755,.981);
 const times=a.printMat(350,515,'#d2c598',(c,w,h)=>{
  print(c,'排 片 单',w/2,44,34,'#283c39','Microsoft YaHei','center');
  for(let j=0;j<12;j++){c.fillStyle='#524131aa';c.fillRect(24,86+j*33,301,1)}
  for(let j=0;j<6;j++)c.fillRect(24+j*60,86,1,363);
  for(let j=0;j<8;j++){c.fillStyle=j%3?'#194348':'#80442c';c.fillRect(31+j*60%300,94+j*33,39,11)}
 });
 const t=plane(board,times,-.081,.197,.028,.288,.41);t.rotation.z=.05;
 const photo=a.printMat(354,306,'#c7beaa',(c,w,h)=>{
  c.fillStyle='#373f3f';c.fillRect(16,14,321,227);
  c.fillStyle='#252a28';c.fillRect(24,197,304,42);c.fillRect(48,126,254,73);
  c.fillStyle='#8d8a6b';for(let i=0;i<12;i++)for(let j=0;j<3;j++)c.fillRect(60+19*i,138+17*j,8,11);
  c.fillStyle='#aca790';c.fillRect(37,119,275,10);c.fillRect(101,87,137,34);
  print(c,'放 映 厅 前',177,274,23,'#303032','KaiTi','center');
 });
 plane(board,photo,.132,-.108,.039,.278,.245).rotation.z=-.105;
 const paper=a.printMat(382,211,'#bfaa6e',(c,w,h)=>{
  print(c,'别忘带钥匙',45,62,43,'#273936','KaiTi');print(c,'　　—— 牛牛',73,143,33,'#273936','KaiTi')
 });
 plane(board,paper,-.121,-.271,.057,.351,.19).rotation.z=.109;
 for(const q of [[-.141,.381],[.124,.014],[-.19,-.196]])cyl(board,a.red,...q,.06,.011,.02,'z')
}
export function study(root,a){
 const fixed=group(root),desk=group(fixed,1.31,0,-2.49);
 round(desk,a.boards,0,.74,0,1.075,.064,.803,.018);
 box(desk,a.cedar,0,.662,.344,1.035,.105,.088);
 box(desk,a.frame,.267,.662,.391,.397,.077,.009);
 round(desk,a.brass,.267,.669,.405,.128,.017,.019,.007);
 for(const x of [-.484,.484])for(const z of [-.344,.344]){
  box(desk,a.veneer,x,.356,z,.054,.703,.054);
  box(desk,a.dark,x,.017,z,.061,.034,.064);
  a.shadow(desk,x,.005,z,.357,.387)
 }
 a.shadow(desk,0,.003,.011,1.662,1.633);
 const seat=group(desk,.051,0,.645);seat.rotation.y=.226;
 round(seat,a.boards,0,.404,0,.32,.048,.327,.015);
 for(const s of [-1,1])box(seat,a.veneer,.124*s,.191,0,.031,.382,.297);
 box(seat,a.cedar,0,.141,0,.236,.056,.056);
 a.shadow(seat,0,.002,0,.877,.656);
 const top=group(desk,0,surface,0);
 openCase(top,a);tapeRoll(top,a);register(top,a);extras(top,a);bulletin(fixed,a);
 const lamp=deskLamp(top,root,a);pack(fixed);
 let photo;
 return (warm,g)=>{
  if(g?.prior&&!photo)photo=deskPrint(top,a);
  photo?.(g);lamp(warm)
 }
}
