import {T,RoundedBoxGeometry,v,pi,mix,rand,tex,placard,put,group,mat,lit,form,box,tile,cylinder,wire,batch,lamp,decal} from './cinema-kit.js';
import {rowZ,sides,screen,tests,gate,panes} from './screen-night.js';

const velvetBack=new RoundedBoxGeometry(.722,.753,.17,2,.077);
const seatCushion=new RoundedBoxGeometry(.68,.156,.57,2,.058);
const ironSupport=new RoundedBoxGeometry(.744,.666,.137,1,.051);

export function chairModel(parent,x,z,kit,adjacent=false){
 const {dark,wood,brass,steel,velvet}=kit;
 const seat=group(parent,x,0,z);
 box(seat,dark,0,.213,0,.123,.408,.25);box(seat,dark,0,.036,0,.41,.046,.356);
 const pad=form(seat,seatCushion,velvet,0,.388,-.03);
 form(seat,velvetBack,velvet,0,.711,.25).rotation.x=.117;
 form(seat,ironSupport,wood,0,.653,.316).rotation.x=.115;
 box(seat,brass,0,.799,.392,.16,.055,.016);
 if(adjacent){
  for(let k=-1;k<=1;k++){
   box(seat,wood,k*.176,.756,.163,.014,.022,.02);
   box(seat,wood,k*.176,.939,.185,.014,.021,.025)
  }
  box(seat,brass,0,.967,.189,.329,.118,.03)
 }
 for(const k of [-1,1]){
  box(seat,steel,k*.373,.353,-.01,.057,.696,.059);
  box(seat,wood,k*.373,.692,-.015,.088,.058,.534);
  box(seat,brass,k*.373,.691,-.278,.086,.051,.022)
 }
 return {seat,pad}
}

// Wall panels, acoustic baffles, faded brass and tier labels are shared between both views.
export function auditorium(scene,kit){
 const {steel,brass,dark,wireM,wood,velvet,casing,plaster,ground,runner,glow,floor,grain}=kit;
 const set=group(scene),carpet=group(scene),near=[],guests=[],audience=[];
 const orange=lit(0xd0794c),doorRed=lit(0x84271d);
 box(set,ground,0,-.051,9.8,13.2,.1,23.7);
 box(set,mat(0x372f2a,{map:grain}),0,4.93,6.2,13.2,.22,12.8);
 box(set,plaster,0,2.42,-.187,13,.36+4.72,.37);
 box(carpet,runner,0,.006,6.23,1.78,.012,12.57);
 for(const s of [-1,1]){
  box(carpet,brass,.84*s,.014,6.25,.019,.006,12.51);
  box(carpet,brass,.81*s,.014,6.25,.004,.006,12.51);
  box(set,plaster,s*6.43,2.42,6.2,.38,4.98,12.85);
  box(set,casing,s*6.23,.569,6.2,.1,1.14,12.85);
  for(const y of [.08,1.16,1.21,4.62])box(set,wood,s*6.131,y,6.2,.138,y===.08?.19:.048,12.84);
  for(let j=0;j<23;j++)box(set,wood,s*6.153,.61,.18+j*.534,.073,.91,.057);
  for(const z of [1.06,4.34,6.31,8.39,11.49]){
   box(set,wood,6.083*s,2.91,z,.312,3.47,.272);
   box(set,brass,5.91*s,2.91,z,.025,3.4,.038);
   box(set,steel,0,4.71,z,12.42,.182,.162);
   cylinder(set,steel,5.71*s,4.43,z,.044,1.4,pi/2)
  }
  // Pleated velvet border and the proscenium.
  for(let i=0;i<22;i++){
   const rib=cylinder(set,velvet,(4.08+i*.093)*s,2.52,.21+.068*Math.cos(i*1.92),.106,4.69);
   rib.rotation.z=-.031*s
  }
  box(set,wood,s*4.31,.204,.48,3.71,.46,1);
  for(let i=0;i<7;i++){
   box(set,dark,s*4.429,2.09+i*.11,.537,.337,.087,.237)
  }
  box(set,wood,s*3.637,.214,.676,1.06,.4,1.374);
  for(let i=0;i<4;i++){
   const inset=2.23+i*.46;
   cylinder(set,steel,s*inset,4.675,6.3,.038,12.54,pi/2)
  }
  for(const z of [1.28,6.82,9.77]){
   const fixture=group(set,s*6.14,2.53,z);
   box(fixture,dark,0,0,0,.189,.55,.232);cylinder(fixture,orange,-s*.127,.02,0,.072,.296);
   for(const y of [-.153,.193])cylinder(fixture,brass,-s*.127,y,0,.087,.055);
   glow(scene,s*5.934,2.541,z,1.09,1.38,0xf09961,.78)
  }
  for(let i=0;i<4;i++){
   const z=3.2+i*2.29;
   wire(set,wireM,[[s*6.13,4.61,z-.57],[s*5.11,4.07,z-.111],[s*4.24,4.43,z+.028],[s*3.7,4.7,z+.27]],.014)
  }
 }
 for(let row=0;row<6;row++)for(const sign of [-1,1]){
  const z=rowZ+(row-3)*1.437;
  for(let i=0;i<6;i++){
   if(row===3&&i===0)continue;
   if(sign===-1&&row===5&&i>0&&i<5)continue;
   const x=sign*((row===3?1.075:1.4)+i*.848);
   chairModel(set,x,z,kit);
   audience.push([x,z]);
   if(i===0){
    box(set,dark,x-sign*.391,.365,z,.112,.187,.304);
    box(set,orange,x-sign*.449,.37,z,.013,.041,.149);
    glow(scene,x-sign*.477,.37,z,.29,.144,0xca5428,.47)
   }
  }
  floor(scene,3.41*sign,.014,z,10.34,1.947,0x080508,.96);
 }
 const tag=(id='12')=>placard('04  /  '+id,400,128,'#472919','#f2c589',70);
 // The chair being watched is the only swivelling seat in the aisle.
 const hero=chairModel(scene,0,rowZ,kit,true);
 decal(hero.seat,tag(),0,.968,.168,.323,.103,true).rotation.set(.13,pi,0);
 decal(hero.seat,tag(),0,.818,.416,.316,.102,true);
 const heroSeat=batch(hero.seat);
 for(let i=0;i<2;i++){
  const p=sides[i],{seat,pad}=chairModel(scene,p.x,rowZ,kit,true);
  {
   decal(seat,tag(i?'13':'11'),0,.965,.162,.33,.107,true).rotation.set(.1,pi,0);
   const label=decal(seat,tag(i?'13':'11'),i?-.37:.37,.724,-.147,.166,.055,true);
   label.rotation.set(-pi/2,0,i?-pi/2:pi/2)
  }
  scene.attach(pad);near.push(pad);guests.push(batch(seat));
 }
 // Ceiling bars, curtain tracks and a low stage.
 box(set,wood,0,.139,.7,8.47,.296,1.35);
 for(const s of [1,-1])box(set,brass,0,.159+s*.069,1.381,8.34,.018,.017);
 decal(set,placard('京 师 电 影 社',760,106,'#432d1e','#dec798',66),0,.344,1.352,2.18,.303,true);
 box(set,dark,0,2.54,.197,8.24,4.009,.135);
 for(const y of [.586,4.464])cylinder(set,steel,0,y,.297,.044,8.214).rotation.z=pi/2;
 const roll=group(set,0,4.594,.432);
 for(let i=0;i<46;i++)box(roll,velvet,(-4.05+.181*i),0,.018*(i%2),.187,.311,.244).rotation.x=i%2?.011:-.223;
 const bounce=lamp(scene,.45,2.55,1.41,0xabcec5,5,5.774);
 const sideLight=lamp(scene,0,2.28,rowZ-.411,0xf3d3a2,3.17,4.65);
 const sky=put(scene,new T.HemisphereLight(0xc2c6c8,0x36262a,.766));
 const accent=put(scene,new T.DirectionalLight(0x9eb4c3,.62),-2.3,4.73,.25);
 const front=tile(scene,lit(0xd4cfac),screen.x,screen.y,screen.z,7.91,3.752);
 const spill=glow(scene,0,2.53,.506,9.1,4.18,0xb9c9b3,.121);
 const sideTests=tests.map((p,i)=>{
  const s=i?1:-1,unit=group(scene,p.x,p.y,p.z);unit.rotation.y=-pi*.5*s;
  box(unit,wood,0,0,0,.92,.67,.128);
  decal(unit,placard(i?'右 试片':'左 试片',396,122,'#282720','#eed3a6',65),0,-.133,.095,.73,.213,true);
  const bulbMat=lit(0xe7bd68);
  cylinder(unit,bulbMat,0,.127,.124,.102,.119,pi/2);
  const glowLight=glow(unit,0,.126,.246,.79,.826,0xffb653,.59);
  return (bright,on)=>{bulbMat.color.setHex(bright?0xfff3b7:on?0xda9e57:0x57372b);glowLight.material.opacity=bright?1:on?.54:.04}
 });
 const sideWindows=[panes[0],panes[2]].map((p,i)=>{
  const unit=group(scene,p.x,p.y,p.z);
  unit.rotation.y=(i?-1:1)*pi*.5;
  box(unit,wood,0,0,-.082,2.47,1.807,.215);
  box(unit,brass,0,0,.024,2.402,1.742,.03);
  const page=tile(unit,lit(0x867961),0,0,.052,2.31,1.67);
  box(unit,steel,0,.93,.05,.174,.16,.112);
  const bulb=cylinder(unit,doorRed,0,.93,.139,.048,.135,pi/2);
  const marker=glow(unit,0,.93,.252,.44,.392,0xff5e39,.5);
  return {page,bulb,marker}
 });
 batch(set);batch(carpet);
 return {front,sideTests,sideWindows,spill,bounce,sky,sideLight,accent,heroSeat,near,guests,audience}
}

// Reverse wall. The projection aperture and the exit share the pocket of space behind row six.
export function backWall(scene,kit){
 const {steel,brass,dark,wireM,wood,casing,plaster,glow,floor}=kit;
 const yard=group(scene,0,0,gate.z);yard.rotation.y=pi;
 const set=group(yard),real=group(yard),behind=group(yard);
 for(const s of [-1,1]){
  box(set,plaster,s*3.596,2.416,-.19,5.62,4.976,.38);
  box(set,casing,s*3.67,.578,.034,5.61,1.156,.072);
  for(let y of [.102,1.14,1.2,3.746])box(set,wood,s*3.683,y,.051,5.617,y<.15?.15:.068,.091);
  for(let j=0;j<13;j++)box(set,wood,s*(1.036+j*.433),.59,.062,.061,.95,.066);
  for(let j=0;j<7;j++)cylinder(set,dark,s*(5.409+j*.107),1.88,.148+.073*Math.sin(j*2.228),.106,3.736);
  for(let j=0;j<3;j++)wire(set,wireM,[[s*.83,3.886,.131],[s*2.54,3.42-j*.138,.172],[s*3.827,3.779,.109],[s*5.719,3.911,.151]],.012);
 }
 box(set,plaster,0,3.72,-.19,1.66,2.249,.38);
 // 共用门框，门扇和走廊各自属于一边。
 for(let s of [-1,1]){
  box(set,wood,s*.82,1.345,.036,.115,2.69,.16);
  box(set,brass,s*.88,1.345,.063,.014,2.7,.09);
  box(set,casing,s*.78,1.31,-.145,.07,2.62,.36);
 }
 box(set,wood,0,2.642,.04,1.755,.125,.16);
 box(set,wood,0,.015,.01,1.65,.04,.26);
 box(real,casing,0,1.31,-.062,1.52,2.59,.108);
 for(let dx of [-.405,.405])for(let y of [.61,1.87]){
  box(real,wood,dx,y,.003,.618,.96,.048);box(real,casing,dx,y,.033,.557,.895,.027);
 }
 box(real,wood,0,1.215,.054,1.45,.135,.065);
 box(real,dark,.585,1.08,.082,.145,.375,.064);
 cylinder(real,brass,.585,1.12,.133,.062,.126,pi/2);
 box(real,brass,.491,1.12,.193,.25,.047,.04);
 for(let y of [.66,1.91])cylinder(real,brass,-.737,y,.082,.027,.205);
 const seal=decal(real,placard('封　存',420,186,'#cec6a5','#6a130c',87,'FILM　/　412'),-.08,1.52,.068,.61,.273);seal.rotation.z=.084;
 for(let i=0;i<20;i++){
  const k=i/19,link=put(real,new T.Mesh(new T.TorusGeometry(.034,.009,7,14),steel),mix(.24,.825,k),.972+.19*((k-.51)**2)*4,.175+.04*Math.sin(k*pi));
  link.scale.x=1.31;link.rotation.y=(i%2?1.24:.09);link.rotation.z=(k-.5)*1.3
 }
 box(real,brass,.55,.859,.201,.143,.173,.061);
 decal(set,placard('安全出口',512,174,'#1b5841','#cceec2',79,'←   E X I T'),0,2.989,.12,1.02,.346,true);
 box(set,dark,0,2.989,.067,1.092,.406,.088);
 glow(yard,0,2.992,.197,1.94,.81,0x87f0af,.325);

 const emergency=lamp(yard,1.17,2.11,1.092,0xff8153,4.45,4.15);
 box(set,dark,1.34,2.255,.057,.255,.34,.109);
 cylinder(set,lit(0xff6735),1.34,2.34,.173,.075,.183);
 const red=glow(yard,1.34,2.34,.269,.68,.73,0xff5637,.7);
 decal(set,placard('放 映 室',440,186,'#1e2423','#dbcaa3',82,'SCREEN  03'),1.38,1.879,.062,.708,.3);
 for(let s of [-1,1]){
  box(behind,plaster,1.17*s,1.65,-5,.26,3.3,9.6);
  box(behind,casing,1.012*s,.553,-5,.065,1.1,9.6);
  for(let j=0;j<6;j++){
   box(behind,wood,.975*s,1.3,-1.65*j-1,.075,2.6,.24);
   box(behind,brass,1*s,1.16,-1.65*j-.9,.09,.05,1.72);
  }
 }
 const corridorGlow=lit(0xd0ecdc);box(behind,plaster,0,3.34,-5,2.14,.24,9.78);
 box(behind,plaster,0,1.61,-8.66,2.12,3.228,.06);
 box(behind,casing,0,1.34,-8.54,1.51,2.68,.14);
 box(behind,steel,0,1.91,-8.45,1.26,1.23,.069);
 box(behind,lit(0x8bbba8),0,1.91,-8.4,1.16,1.13,.05);
 for(let x of [-.353,0,.353])box(behind,dark,x,1.91,-8.36,.047,1.17,.047);
 for(let y of [1.67,2.07])box(behind,dark,0,y,-8.36,1.15,.034,.046);
 decal(behind,placard('4 1 2',320,138,'#284e47','#ffffde',108),0,2.81,-8.38,.79,.34,true);
 box(behind,brass,.52,1.12,-8.4,.28,.06,.1);

 for(let j=0;j<4;j++)box(behind,corridorGlow,0,3.15,-.94-j*2.26,.788,.051,.24);
 const hallLamp=lamp(yard,.03,2.4,-1.33,0xb6eee1,12,5.05);
 const shine=glow(behind,.07,1.78,-.82,2.67,3.91,0xc2eddc,.32);

 box(set,dark,3.358,2.367,.097,2.711,1.213,.179);
 const dimGlass=lit(0x665844);
 for(let i=0;i<4;i++)box(set,dimGlass,2.419+i*.618,2.376,.192,.541,.92,.013);
 for(let j=0;j<6;j++)box(set,steel,3.35,2.107+j*.086,.198,2.589,.017,.015);
 const light=lit(0xffe1a5);
 box(set,light,3.579,2.463,.223,.373,.141,.016);
 glow(yard,3.579,2.446,.298,1.806,.931,0xffe7a6,.4);
 decal(set,placard('放 映 口',540,114,'#37281d','#c0ac85',68),3.349,3.119,.069,1.247,.269,true);
 box(set,wood,-3.694,2.201,.101,3.362,1.981,.2);
 box(set,brass,-3.694,2.201,.203,3.161,1.823,.029);
 const monitor=tile(yard,lit(0xb2a598),-3.694,2.201,.225,3.064,1.727);
 const lampHalo=glow(yard,-3.659,2.214,.343,4,2.271,0xc4ecd8,.226);
 const spill=lamp(yard,-3.35,2.01,1.19,0xbdecd9,3.83,4.93);
 for(const s of [-1,1]){
  box(set,dark,s*.99,.319,.087,.227,.311,.073);
  box(set,lit(0xbb6d42),s*.99,.386,.137,.151,.056,.031)
 }
 floor(yard,0,.023,.294,2.688,1.217);
 batch(set);batch(real);batch(behind);
 return {real,behind,monitor,hallLamp,spill,emergency,lampHalo,red,shine}
}

export function projectorModel(scene,kit){
 const {steel,brass,dark,wood,wireM,glow,floor}=kit;
 const set=group(scene);
 // 老式放映机，用双片盘和放映光束指向银幕。
 const machine=group(set,-3.18,0,10.84);machine.rotation.y=-1.829;
 box(machine,wood,0,.91,0,1.052,.125,.719);
 for(let sx of [-1,1])for(let sz of [-1,1])box(machine,steel,.43*sx,.46,.26*sz,.054,.92,.06);
 box(machine,steel,0,1.248,0,.772,.564,.444);box(machine,dark,0,1.248,.22,.728,.464,.027);
 box(machine,steel,.028,1.242,.239,.653,.401,.014);
 for(let j=0;j<9;j++)box(machine,dark,-.25+j*.035,1.244,.25,.016,.18,.017);
 for(const dx of [.147,.26])cylinder(machine,brass,dx,1.196,.268,.035,.059,pi/2);
 const bulb=lit(0xde632a);cylinder(machine,bulb,.209,1.327,.272,.028,.018,pi/2);
 for(let i=0;i<4;i++){let o=cylinder(machine,i%2?brass:dark,-.446-i*.059,1.345,0,.127-i*.012,.086);o.rotation.z=pi/2}
 const reels=[];
 for(let s of [-1,1]){
  const hub=group(scene);machine.updateWorldMatrix(true,false);
  hub.position.copy(machine.localToWorld(v(s*.273,1.773,.006)));hub.rotation.y=machine.rotation.y;
  const disc=group(hub);
  for(let dz of [-.052,.052]){
    form(disc,new T.TorusGeometry(.246,.013,8,44),steel,0,0,dz);
    form(disc,new T.TorusGeometry(.224,.009,8,44),brass,0,0,dz);
    cylinder(disc,steel,0,0,dz,.053,.022,pi/2);
    for(let n=0;n<6;n++){const a=n*pi/3;const spoke=box(disc,steel,Math.sin(a)*.131,Math.cos(a)*.131,dz,.038,.209,.017);spoke.rotation.z=-a}
  }
  cylinder(disc,wireM,0,0,0,s<0?.166:.204,.07,pi/2);cylinder(disc,brass,0,0,.058,.022,.045,pi/2);
  batch(disc);reels.push(disc)
 }
 wire(set,wireM,[[-3.18,1.173,10.91],[-3.71,.29,11.09],[-3.79,.055,11.12],[-4.371,.05,11.78],[-4.573,.055,12.32],[-4.57,.461,12.376]],.019);
 const lens=machine.localToWorld(v(-.689,1.345,0)), tip=v(.09,2.53,.405),toward=tip.clone().sub(lens),len=toward.length();
 const projectorLight=glow(scene,...lens.toArray(),.42,.42,0xffde92,.7);
 const beam=group(scene);beam.position.copy(lens);beam.quaternion.setFromUnitVectors(v(0,1,0),toward.clone().normalize());
 const shafts=[];
 for(let j=0;j<4;j++){
   const tube=new T.CylinderGeometry(2.657-j*.452,.068-j*.009,len,36,1,true);
   const haze=lit(0xffe2b0,{transparent:true,opacity:.019,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
   const o=form(beam,tube,haze,0,len*.5,0);o.renderOrder=2;shafts.push(haze)
 }
 const dustPoints=new Float32Array(224*3);
 for(let i=0;i<dustPoints.length;i+=3){const y=rand()*len,a=rand()*2*pi,r=rand()*(.046+1.776*y/len);dustPoints.set([Math.cos(a)*r,y,Math.sin(a)*r],i)}
 const dustGeom=new T.BufferGeometry();dustGeom.setAttribute('position',new T.BufferAttribute(dustPoints,3));
 const mote=tex(32,32,(c,w,h)=>{
  const r=c.createRadialGradient(16,16,0,16,16,16);
  r.addColorStop(0,'#fff');r.addColorStop(.42,'#fff8');r.addColorStop(1,'#fff0');
  c.fillStyle=r;c.fillRect(0,0,w,h)
 });
 const dust=put(beam,new T.Points(dustGeom,new T.PointsMaterial({map:mote,size:.022,transparent:true,color:0xffedc6,opacity:.53,depthWrite:false})));

 floor(scene,-3.147,.017,10.914,2.649,2.646);
 batch(set);
 return function run(g,t,dt){
  const power=g.play,steady=g.low;
  const anim=power?(steady?1:.987+.013*Math.sin(24*t))*(g.stage===0?.64:g.stage===3?.31:g.stage>=4?.34:.48):0;
  for(const r of reels)if(power)r.rotation.z-=dt*(steady?1.12:3.41);
  bulb.color.setHex(power?0xbaffe1:0xe65c33);
  beam.visible=projectorLight.visible=power;
  dust.rotation.y=t*.064;dust.material.opacity=g.stage===3?.29:.53;
  for(let i=0;i<4;i++)shafts[i].opacity=(.013-.0021*i)*anim;
 }
}
