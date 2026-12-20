import {T,PI,half,cap,ease,print,texture,grain,random,phong,lit,group,box,plane,round,cyl,ring,rod,mesh,oval,cord,point,pack,clothSurface} from './zero-kit.js';

const {sin,cos}=Math;
function doorPaint(){
 const tex=texture(512,1024,(c,w,h)=>{
  const f=c.createLinearGradient(0,0,w,0);
  for(const [i,t] of [[0,'#233833'],[.136,'#40574f'],[.713,'#3d574e'],[1,'#202f29']])f.addColorStop(i,t);
  c.fillStyle=f;c.fillRect(0,0,w,h);
  const r=random(4131);
  for(let i=0;i<1240;i++){
   c.fillStyle=i%2?'#13171010':'#d2bd8e0c';c.fillRect(w*r(),h*r(),r()*1.52,17+288*r())
  }
  for(let i=0;i<430;i++){
   const x=r()<.5?24*r():w-29*r(),y=r()*h;
   c.fillStyle=i%2?'#181b1b76':'#b68d5c77';c.fillRect(x,y,4*r(),11*r())
  }
  grain(c,w,h,43688,.112);
  for(const [x,y,l]of [[52,534,115],[273,301,73],[395,587,116],[203,966,355]]){
   const f=c.createRadialGradient(x,y,0,x,y,l);
   f.addColorStop(0,'#14120c64');f.addColorStop(1,'#1f161100');
   c.fillStyle=f;c.fillRect(x-l,y-l,l*2,l*2)
  }
 });
 return phong(0xe9ebe0,tex,0x171a17,9)
}
function lever(g,a,x,y){
 const stem=group(g,x,y,.046);
 round(stem,a.frame,0,-.047,-.032,.105,.294,.031,.011);
 round(stem,a.steel,0,-.047,-.012,.092,.275,.021,.005);
 const button=group(stem);
 cyl(button,a.brushed,0,0,.037,.038,.09,'z');
 cyl(button,a.dark,0,0,.024,.045,.013,'z');
 cyl(button,a.brass,0,0,.072,.039,.016,'z');
 round(button,a.brushed,.077,0,.084,.181,.033,.034,.013);
 cyl(button,a.ink,.152,0,.085,.019,.027,'x');
 for(const d of [-1,1])cyl(stem,a.brass,0,-.047+d*.115,.002,.005,.007,'z');
 cyl(stem,a.ink,0,-.099,.004,.023,.013,'z');
 cyl(stem,a.brass,0,-.099,.011,.019,.009,'z');
 box(stem,a.dark,0,-.099,.017,.005,.024,.005).rotation.z=.21;
 return button
}
function keys(g,a){
 const rack=group(g,.986,1.69,.033);
 round(rack,a.boards,0,0,0,.576,.146,.047,.017);
 box(rack,a.frame,0,.088,0,.616,.032,.105);
 for(const s of [-1,1])cyl(rack,a.brushed,.249*s,0,.027,.006,.007,'z');
 const rings=[];
 for(let i=0;i<3;i++){
  const x=(i-1)*.159;
  cord(rack,a.brass,[[x,.01,.019],[x,.007,.044],[x,-.023,.071],[x,-.016,.081],[x,.005,.087]],.006,16);
  oval(rack,a.brass,x,.005,.087,.008,.008,.008);
  if(i===1)continue;
  const r=group(rack,x,-.008,.063);rings.push(r);
  ring(r,a.brushed,0,-.031,0,.022,.0024);
  ring(r,a.brushed,0,-.031,.002,.022,.0019);
  for(let j=0;j<2;j++){
   const edge=group(r,(j-.5)*.016,-.055,.006*j);
   edge.rotation.z=(j-.47)*.42;
   const metal=j?a.brushed:a.brass;
   ring(edge,metal,0,-.008,0,.011,.004);
   round(edge,metal,0,-.041,0,.011,.053,.003,.001);
   box(edge,metal,0,-.032,.002,.003,.036,.002);
   for(let k=0;k<4;k++)box(edge,metal,.006,-.048-k*.005,0,.006+.003*sin(k),.003,.003)
  }
  if(i===2){
   const fob=group(r,.018,-.066,.012);fob.rotation.z=.28;
   cord(fob,a.cedar,[[0,0,0],[-.004,.017,.001],[.001,.028,.001],[.004,.017,.002],[0,0,.004]],.0024);
   round(fob,a.red,0,-.049,.003,.054,.109,.008,.008);
   for(const h of [-.092,-.015])box(fob,a.chalk,0,h,.008,.042,.0015,.002);
   const id=a.printMat(128,148,'#7a311e',(c,w,h)=>print(c,'412',64,74,56,'#f7ca85','Consolas','center'));
   plane(fob,id,0,-.054,.008,.046,.058)
  }else{
   const loop=[];
   for(let j=0;j<31;j++){
    const t=2*PI*j/30;
    loop.push([.052*sin(t)-.047*(1-cos(t)),-.051-.184*(1-cos(t)),.016+.005*sin(2*t)])
   }
   cord(r,a.blue,loop,.009,45,7);
   round(r,a.steel,0,-.061,.016,.029,.035,.012,.003)
  }
 }
 return rings
}
function fittings(g,a){
 const frame=group(g,0,0,-.082);frame.rotation.y=PI;
 for(const s of [-1,1]){
  box(frame,a.wall,s*1.289,1.477,0,1.363,2.973,.14);
  box(frame,a.lower,s*1.289,.432,.078,1.353,.864,.024);
  box(frame,a.veneer,s*1.289,.868,.102,1.355,.034,.019);
  box(frame,a.frame,s*1.289,.064,.106,1.375,.128,.028);
  box(frame,a.frame,.601*s,1.33,.033,.084,2.66,.211);
  box(frame,a.cedar,.644*s,1.346,.14,.048,2.699,.055);
  box(frame,a.brass,.574*s,1.312,.138,.009,2.624,.011);
  for(let j=0;j<5;j++)cyl(frame,a.ink,.642*s,.135+.545*j,.171,.005,.006,'z');
  box(frame,a.dark,.597*s,.069,.075,.099,.138,.172);
  a.ao(frame,.661*s,.946,.124,.344,3.43)
 }
 box(frame,a.wall,0,2.82,0,1.315,.312,.124);
 box(frame,a.veneer,0,2.638,.031,1.347,.089,.209);
 box(frame,a.frame,0,2.193,.04,1.222,.078,.184);
 const pane=texture(512,192,(c,w,h)=>{
  const f=c.createLinearGradient(0,0,0,h);f.addColorStop(0,'#567078');f.addColorStop(.52,'#91abb0');f.addColorStop(1,'#58767a');
  c.fillStyle=f;c.fillRect(0,0,w,h);
  for(let i=0;i<61;i++){
   c.fillStyle='#26353941';c.fillRect(8.6*i,0,2,h);
   c.fillStyle='#afecf328';c.fillRect(8.6*i+2.2,0,3,h)
  }
  grain(c,w,h,10000,.41)
 });
 plane(frame,lit(0xffffff,{map:pane}),0,2.413,0,1.123,.404);
 for(let j=-2;j<=2;j++)box(frame,a.frame,j*.226,2.406,.049,.018,.406,.035);
 box(frame,a.dark,0,2.412,.051,1.13,.019,.022);
 round(frame,a.paper,-.966,1.324,.09,.156,.138,.048,.011);
 for(const x of [-1.003,-.933])round(frame,a.chalk,x,1.327,.119,.056,.081,.023,.004).rotation.x=-.112;
 const notice=a.printMat(390,558,'#ddcfab',(c,w,h)=>{
  c.fillStyle='#652420';c.fillRect(0,0,w,78);print(c,'楼 层 安 全 须 知',195,38,30,'#f3dfb5','Microsoft YaHei','center');
  c.strokeStyle='#524034';c.lineWidth=5;c.strokeRect(32,116,w-64,183);
  for(let n=0;n<6;n++){c.fillStyle='#524034';c.fillRect(83+n*49,116,5,51);c.fillRect(83+n*49,249,5,51)}
  c.fillStyle='#356b4c';c.fillRect(77,196,246,9);c.fillRect(308,184,16,32);
  for(let j=0;j<8;j++){c.fillStyle=j===6?'#884932':'#544535';c.fillRect(32,343+j*21,179+(j*76)%140,4)}
  print(c,'四楼　/　请随手关门',192,531,20,'#7a2e27','Microsoft YaHei','center')
 });
 box(frame,a.veneer,-1.137,1.925,.094,.422,.611,.035);
 plane(frame,notice,-1.137,1.925,.114,.387,.567);
 const back=group(frame,0,0,.071);
 const sway=keys(back,a);
 const foot=group(frame,1.17,0,.26);
 box(foot,a.veneer,0,.199,0,.688,.046,.335);
 box(foot,a.boards,0,.421,0,.693,.035,.335);
 for(const x of [-.312,.312])for(const z of [-.127,.127])box(foot,a.dark,x,.211,z,.021,.416,.021);
 a.shadow(foot,0,.003,0,1.097,.847);a.slippers(foot,.108,.222,.01,-.07,0x263b42,.78);
 a.kettle(foot,.16,.44,-.046,0x315460);
 a.kettle(foot,-.17,.44,-.057,0x6d3132);
 round(frame,a.ink,0,2.406,.115,.338,.137,.038,.006);
 const signage=a.printMat(420,160,'#732a1c',(c,w,h)=>print(c,'4 1 2',w/2,h*.55,96,'#fff0b1','Consolas','center'));
 plane(frame,signage,0,2.406,.135,.317,.121);
 return sway
}
export function entry(root,a){
 const fixed=group(root),hinge=group(root,-.564,0,-.052);
 const slab=group(hinge,.564,0,0),g=group(slab,0,0,-.044);
 g.rotation.y=PI;
 const paint=doorPaint();
 const sway=fittings(fixed,a);for(const r of sway)root.attach(r);
 box(slab,a.frame,0,1.099,0,1.124,2.131,.085);
 plane(g,paint,0,1.099,.001,1.118,2.115);
 plane(slab,paint,0,1.099,.046,1.114,2.12);
 for(const y of [.537,1.62]){
  box(g,a.veneer,0,y,.004,.952,.89,.012);
  box(g,paint,0,y,.011,.921,.852,.012);
  for(const s of [-1,1])box(g,a.frame,.471*s,y,.016,.008,.89,.017)
 }
 box(g,a.pressed,0,1.108,.013,1.066,.071,.014);
 for(let j=0;j<3;j++){
  const y=.289+.77*j;
  cyl(g,a.brushed,.55,y,.047,.015,.169);
  for(const k of [-1,1])cyl(g,a.brass,.55,y+.05*k,.047,.017,.018)
 }
 const lock=group(g,0,1.573,.023);
 for(const [z,r,h,m] of [[.003,.054,.009,a.dark],[.009,.047,.018,a.brass],[.017,.038,.02,a.brushed],[.024,.03,.018,a.ink],[.035,.022,.005,a.black]])cyl(lock,m,0,0,z,r,h,'z');
 ring(lock,a.brass,0,0,.035,.026,.0027);
 oval(lock,lit(0xabc8c6),-.005,.004,.038,.003,.003,.001);
 const bolt=group(g,-.445,1.358,.03);
 round(bolt,a.brushed,0,0,0,.189,.108,.017,.006);
 round(bolt,a.frame,0,0,.01,.163,.036,.011,.004);
 for(const s of [-1,1])for(const j of [-1,1])cyl(bolt,a.brass,s*.072,j*.038,.011,.005,.004,'z');
 for(let i=-1;i<=1;i++)cyl(bolt,a.brushed,.056*i,0,.029,.019,.031,'x');

 box(fixed,a.brushed,.602,1.357,-.155,.067,.073,.074);

 const vent=group(g,0,.351,.031);
 round(vent,a.pressed,0,0,0,.666,.246,.03,.016);
 box(vent,a.black,0,0,.017,.628,.207,.012);
 for(let j=0;j<6;j++)box(vent,a.steel,0,.084-.034*j,.038,.591,.013,.031).rotation.x=-.361;
 for(const x of [-.314,.314])for(const y of [-.102,.102])cyl(vent,a.brushed,x,y,.018,.005,.009,'z');
 const slit=lit(0xffebb2,{transparent:true,opacity:1,depthWrite:false});
 box(fixed,slit,0,.02,-.086,1.096,.023,.011);
 const glow=a.glow(slab,0x9fcdd4,0,1.572,-.111,.219,.226,.195);
 const leak=lit(0x8d9e95,{map:a.gradient,transparent:true,depthWrite:false,opacity:.55,blending:T.AdditiveBlending});
 plane(fixed,leak,0,.004,-.094,2.119,1.754,0,-half);
 pack(fixed);pack(g);
 // A pivot and latch must remain dynamic after batching.
 const handleCopy=lever(g,a,-.439,1.078);
 const cover=group(g,-.445,1.358,.03);
 const rack=group(cover);
 cyl(rack,a.brass,-.05,0,.029,.0133,.24,'x');
 cyl(rack,a.brass,.032,0,.05,.011,.054,'z');
 cyl(rack,a.brass,.032,0,.078,.016,.009,'z');
 const source=point(root,0xa6dadb,0,1.956,-.761,.582,3.656);
 return (state,t,warm)=>{
  const k=cap(state.open||0),beat=state.low||state.steady?0:state.beat||0;
  hinge.rotation.y=1.486*ease(.265,.932,k)+beat*.0014*sin(beat*17);
  rack.position.x=.126*ease(.138,.301,k);
  handleCopy.rotation.z=-.331*ease(.201,.336,k)*(1-ease(.371,.651,k));
  for(let j=0;j<sway.length;j++)sway[j].rotation.set(0,PI,.007*sin(t*1.8+j)+beat*.126*sin(beat*9),'YXZ');
  glow.material.opacity=.132+.078*(1-warm);
  slit.opacity=1-ease(.233,.361,k);
  leak.opacity=.47*(1-ease(.22,.66,k));
  source.intensity=.563+.279*warm+.86*ease(.26,.6,k)
 }
}
export function passage(root,a){
 const g=group(root),z=3.48;
 const tile=a.stone.clone();tile.map=tile.map.clone();tile.map.repeat.set(20,7);tile.bumpMap=tile.map;
 plane(g,tile,0,.00001,1.735,11.762,3.525,0,-half);
 box(g,a.wall,0,3.002,1.733,11.995,.123,3.678);
 box(g,a.wall,0,1.473,z,11.985,2.965,.134);
 box(g,a.lower,0,.475,z-.079,11.982,.949,.03);
 box(g,a.frame,0,.959,z-.083,11.97,.037,.036);
 box(g,a.ink,0,.067,z-.089,11.97,.13,.051);
 // The wall stays recognisable when the viewer focuses on the empty side.
 const plan=group(g,1.732,1.491,z-.114);plan.rotation.y=PI;
 round(plan,a.ink,0,0,0,.612,.785,.057,.015);
 box(plan,a.steel,0,0,.034,.589,.76,.019);
 const route=a.printMat(400,524,'#a6a996',(c,w,h)=>{
  c.fillStyle='#354644';c.fillRect(0,0,w,79);
  print(c,'楼 层 疏 散 图',w/2,37,33,'#e9e4c6','Microsoft YaHei','center');
  c.lineWidth=4;c.strokeStyle='#38413a';c.strokeRect(38,144,324,152);
  for(let j=0;j<6;j++){
   c.fillStyle='#424d41';c.fillRect(38+54*j,145,4,48);c.fillRect(38+54*j,246,4,48)
  }
  c.fillStyle='#535e4e';c.fillRect(65,212,216,7);c.fillRect(65,205,9,21);
  c.fillStyle='#82342a';c.beginPath();c.arc(280,213,12,0,2*PI);c.fill();
  for(let j=0;j<7;j++){c.fillStyle='#514f41';c.fillRect(32,346+18*j,230+(j*67)%100,3)}
  c.fillStyle='#6d3c2f';c.fillRect(35,487,322,6)
 });
 plane(plan,route,0,0,.046,.548,.727);
 for(const s of [-1,1])for(const k of [-1,1])cyl(plan,a.brushed,s*.286,k*.367,.048,.006,.006,'z');
 a.ao(plan,0,-.078,-.023,1.131,1.36);
 for(const s of [-1,1]){
  box(g,a.wall,s*3.439,1.46,-.031,5.73,2.92,.089);
  box(g,a.lower,s*3.43,.492,.018,5.731,.984,.023)
 }
 const paint=doorPaint();
 for(let j=-1;j<=1;j++){
  const e=group(g,j*3.8,0,z-.139);e.rotation.y=PI;
  box(e,a.frame,0,1.338,0,1.262,2.677,.121);
  box(e,paint,0,1.096,.083,1.122,2.129,.079);
  for(let y of [.556,1.568]){
   box(e,a.veneer,0,y,.134,.938,.888,.031);
   box(e,paint,0,y,.153,.888,.832,.017)
  }
  box(e,a.ink,0,1.861,.183,.483,.212,.041);
  const code=String(411-2*Math.abs(j));
  const no=a.printMat(369,158,'#163835',(c,w,h)=>print(c,code,w/2,h*.51,107,'#f6dfb2','Consolas','center'));
  no.emissiveMap=no.map;no.emissive.setScalar(.085);
  plane(e,no,0,1.86,.207,.457,.195);
  for(let n=-2;n<=2;n++)box(e,a.steel,n*.198,2.428,.077,.017,.401,.021);
  box(e,a.dark,.439,1.041,.182,.112,.287,.041);
  cyl(e,a.brass,.439,1.092,.226,.037,.065,'z');
  cyl(e,a.steel,.372,1.092,.261,.167*.085,.166,'x');
  box(e,lit(0x63482a),0,.021,.14,1.082,.018,.067);
  if(j!==1){
   round(e,a.enamel,1.624,1.472,.034,.677,.817,.218,.019);
   box(e,a.dust,1.621,1.467,.149,.598,.761,.021);
   box(e,a.dark,1.619,1.595,.163,.483,.213,.037);
   for(let k=0;k<6;k++)box(e,a.steel,1.416+.079*k,1.6,.191,.044,.102,.032);
   for(let k=0;k<2;k++)cyl(e,a.pressed,1.411+.4*k,2.346,.082,.033,1.055)
  }
 }
 for(let k=-1;k<=1;k++){
  box(g,a.ink,3.172*k,2.887,1.833,1.449,.107,.281);
  for(const s of [-1,1])cyl(g,lit(0xa5c7c5),3.172*k,2.811,1.833+s*.053,.027,1.38,'x')
 }
 pack(g);
 const back=point(root,0x8ac2cd,.031,2.63,1.838,2.03,5.343);
 const face=point(root,0xffdb9e,-.17,1.929,.033,.541,2.331,1.44);
 const kick=point(root,0x80a9cd,.947,1.041,.051,.218,2.29,1.7);
 return {back,face,kick}
}
