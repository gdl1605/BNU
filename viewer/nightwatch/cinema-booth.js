import {T,RoundedBoxGeometry,pi,v,mat,lit,tex,form,group,tile,box,decal,wire,cylinder,batch} from './cinema-kit.js';

const {sin,cos,abs,max,min}=Math;
const slim=new T.CylinderGeometry(1,1,1,10);
const nut=(p,m,x,y,z,size=.009)=>{const o=form(p,slim,m,x,y,z,size,.008,size);o.rotation.x=pi/2;return o};
function surface(nx,ny,map){
 const g=new T.PlaneGeometry(1,1,nx,ny),position=g.attributes.position;
 for(let i=0;i<position.count;i++)position.setXYZ(i,...map(position.getX(i)+.5,position.getY(i)+.5));
 g.computeVertexNormals();return g
}
// Swept from the pelmet to the stage, pleats gather at the tie and open
// again at the hem. The screen rectangle and its interactive regions stay clear.
export function stageDress(set,kit){
 const {dark,wireM,steel,trim,brass,wood,rail}=kit;
 const colours=tex(512,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  for(const [k,col] of [[0,'#3b090f'],[.23,'#77212c'],[.55,'#7c1720'],[.89,'#5c1018'],[1,'#2f0c11']])g.addColorStop(k,col);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let j=0;j<512;j+=3){c.fillStyle='#1506102a';c.fillRect(j,0,1,h)}
  for(let k=0;k<3400;k++){c.fillStyle='#f5b6981a';c.fillRect(sin(k*3.4)*255+255,cos(k*7.1)*255+255,1,2)}
 });
 const curtain=mat(0xffffff,{map:colours,side:T.DoubleSide,specular:0x491d27,shininess:9});
 const braid=mat(0xb58a49,{specular:0x806131,side:T.DoubleSide,shininess:20});
 for(const s of [-1,1]){
  const map=(u,t)=>{
   const a=pi*2*(u*9+.085*sin(t*4+u*12));
   const pin=Math.exp(-(((t-.395)/.191)**2));
   return [s*(4.03+2.17*u+.26*(1-u)*pin),.332+4.417*t+.038*sin(a)*(1-t)**3,
    .367+.058*sin(u*pi)+(.091-.031*pin)*cos(a)+.018*cos(a*2)+.047*(1-t)]
  };
  form(set,surface(90,16,map),curtain,0,0,0);
  const braidPath=[];
  for(let j=0;j<18;j++){
   const q=map(.012,j/17);q[2]+=.019;braidPath.push(q)
  }
  wire(set,braid,braidPath,.016);
  const cords=[[s*4.297,2.058,.531],[s*4.74,1.966,.588],[s*5.23,2.016,.58],[s*5.91,2.21,.577]];
  wire(set,braid,cords,.025);wire(set,dark,cords.map(([x,y,z])=>[x,y-.033,z-.011]),.008);
  wire(set,braid,[[s*4.361,2.034,.528],[s*4.362,1.86,.53],[s*4.412,1.765,.539]],.019);
  cylinder(set,trim,s*4.412,1.771,.544,.042,.059);
  form(set,new T.CylinderGeometry(.034,.07,.227,15),braid,s*4.412,1.63,.544);
  // Ribbed speaker grille, metal corners and mounting bracket.
  const speaker=group(set,s*4.752,2.616,.63);speaker.rotation.y=-s*.146;
  form(speaker,new RoundedBoxGeometry(.406,.815,.215,1,.036),dark,0,0,0);
  for(let j=0;j<15;j++)box(speaker,steel,0,-.346+j*.049,.11,.361,.009,.016);
  for(const k of [-1,1])for(const l of [-1,1])nut(speaker,brass,k*.174,l*.38,.109,.008);
  box(speaker,trim,0,-.297,.129,.079,.031,.004);
  box(set,wood,s*4.31,.204,.48,3.71,.46,1);
  box(set,rail,s*3.637,.214,.676,1.06,.4,1.374);
  for(let i=0;i<4;i++)cylinder(set,steel,s*(2.23+i*.46),4.675,6.3,.038,12.54,pi/2);
 }
 const swag=(u,t)=>{
  const fold=sin(u*pi*7),rib=sin(2*pi*44*u);
  return [8.282*(u-.5),4.863-t*(.316+.112*abs(fold))+.014*rib,.52+.095*t+.047*rib+.019*sin(u*pi*97)]
 };
 form(set,surface(240,6,swag),curtain,0,0,0);
 for(const y of [.91,.989]){
  form(set,surface(224,1,(u,t)=>{
   const pos=swag(u,y-.018*t);pos[2]+=.005;return pos
  }),braid,0,0,0)
 }
 for(const s of [-1,1]){
  box(set,dark,4.009*s,2.52,.299,.083,3.928,.04);
  box(set,trim,4.018*s,2.52,.328,.016,3.922,.021);
  for(let i=0;i<14;i++)nut(set,brass,4.004*s,.732+.273*i,.342,.012);
  wire(set,wireM,[[4.003*s,4.472,.349],[4.05*s,4.602,.251],[4.14*s,4.729,.301]],.011)
 }
}

export function hallDress(set,kit){
 const {rail,wood,brass,heel,dark,steel,wireM}=kit;
 const felt=tex(384,384,(c,w,h)=>{
  c.fillStyle='#766857';c.fillRect(0,0,w,h);
  for(let i=0;i<16000;i++){
   c.fillStyle=i%2?'#2a160f14':'#d5cb9b25';c.fillRect((i*921.198)%w,(i*244.84)%h,2,1)
  }
  for(let x=6;x<w;x+=12)for(let y=6;y<h;y+=12){
   c.fillStyle='#a898763f';c.fillRect(x-1,y+1,4,4);
   c.fillStyle='#261b1a9c';c.fillRect(x,y,3,3)
  }
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#1009079a');g.addColorStop(.2,'#10090705');g.addColorStop(.77,'#10090709');g.addColorStop(1,'#10090769');
  c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 const panel=mat(0xd6c3a5,{map:felt,specular:0x171715});
 for(const side of [-1,1]){
  const q=group(set,side*6.192,0,6.2);q.rotation.y=-side*pi/2;
  for(let k=0;k<15;k++){
   const x=(k-7)*.826;
   box(q,wood,x,2.968,.005,.798,2.998,.042);
   box(q,panel,x,2.964,.031,.753,2.923,.022)
  }
  for(let i=0;i<4;i++)box(q,rail,0,1.292+.031*i,.038,12.36,.017,.041);
  for(const z of [1.28,6.82,9.77]){
   const lamp=group(set,side*6.016,2.539,z);lamp.rotation.y=-side*pi/2;
   for(let k=0;k<5;k++)box(lamp,heel,(k-2)*.039,.018,.082,.008,.309,.012);
   for(const dir of [-1,1]){
    box(lamp,brass,dir*.095,.018,.055,.015,.352,.033);
    nut(lamp,brass,0,dir*.208,.039,.021)
   }
  }
  for(let j=0;j<5;j++){
   const z=.41+2.46*j;
   box(set,dark,side*5.882,4.58,z,.23,.113,.066);
   wire(set,wireM,[[side*5.821,4.52,z],[side*5.677,4.272,z+.28],[side*5.686,4.251,z+.83],[side*5.802,4.52,z+1.334]],.01)
  }
 }
 // Footlights and a rolled screen border. Keep the central text unobscured.
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const x=side*(1.42+.911*j);
  box(set,dark,x,.36,1.105,.372,.104,.14);
  box(set,heel,x,.418,1.106,.385,.019,.168);
  for(let k=-2;k<=2;k++)box(set,steel,x+.057*k,.374,1.178,.019,.048,.011)
 }
}

export function exitDress(set,real,behind,kit){
 const {trim,dark,brass,wood,heel,rail,wireM,steel}=kit;
 const green=lit(0x83c89c),ivory=lit(0xe6d09a);
 for(const side of [-1,1]){
  box(set,heel,side*.576,2.988,.065,.047,.442,.17);
  for(const k of [-1,1])nut(set,brass,side*.537,2.994+.165*k,.141);
  cylinder(set,steel,side*.381,3.47,.074,.01,.554);
  box(set,dark,side*.381,3.214,.076,.055,.047,.05);
  box(real,brass,side*.686,1.311,.028,.009,2.285,.017);
  box(real,rail,side*.666,.203,.076,.043,.238,.017);
  for(const h of [.167,.314,2.46])nut(real,brass,.714*side,h,.055,.013);
  for(const y of [.412,1.477,2.238]){
   cylinder(real,heel,-.728,y,.085,.029,.163);
   for(const k of [-1,1])cylinder(real,trim,-.728,y+.063*k,.085,.03,.016)
  }
  const s=side;
  box(behind,heel,s*.958,.093,-4.396,.054,.139,8.54);
  for(let j=0;j<5;j++){
   const z=-1.66-j*1.548;
   const post=group(behind,s*.932,0,z);post.rotation.y=-s*pi/2;
   box(post,wood,0,1.291,0,1.118,2.544,.053);
   box(post,kit.casing,0,1.29,.031,.934,2.301,.055);
   box(post,heel,.377,1.094,.064,.096,.267,.072);
   box(post,brass,.337,1.135,.098,.187,.027,.037);
   box(post,steel,0,1.88,.07,.343,.151,.029);
   box(post,dark,0,1.88,.092,.267,.115,.023);
   box(post,green,0,.145,.071,.148,.023,.016)
  }
  wire(behind,wireM,[[s*.66,3.129,-.114],[s*.648,3.118,-2.94],[s*.664,3.137,-5.719],[s*.642,3.143,-8.14]],.023)
 }
 for(const y of [2.789,3.191])box(set,steel,0,y,.133,1.129,.018,.032);
 box(set,green,0,2.777,.12,.833,.014,.016);
 for(let j=0;j<2;j++)nut(set,j?green:ivory,.459-j*.041,2.985,.129,.009);
 for(const x of [-.453,.299]){
  const q=group(real,x,1.442,.083);q.rotation.z=.139;
  for(const k of [-1,1])box(q,kit.dull,k*.034,.028,0,.039,.104,.006).rotation.z=-.387
 }
 for(const x of [-.31,.31]){
  box(real,heel,x,.184,.062,.58,.249,.023);
  for(const dir of [-1,1])for(const up of [-1,1])nut(real,brass,x+dir*.244,.183+.078*up,.076,.008)
 }
 form(real,new T.TorusGeometry(.066,.012,7,18,pi),steel,.55,.933,.206);
 nut(real,dark,.55,.883,.235,.017);box(real,dark,.55,.855,.236,.016,.046,.01);
 for(const x of [-.052,.052])nut(real,trim,.55+x,.802,.237,.008);
 for(let j=0;j<4;j++){
  const x=2.419+.618*j;
  box(set,dark,x,2.391,.199,.582,.999,.01);
  box(set,kit.dull,x,2.378,.209,.541,.907,.012);
  box(set,steel,x,2.029,.219,.553,.025,.035)
 }
 // Slotted covers on the port, bolted corners on the monitor.
 for(let j=0;j<6;j++)box(set,steel,3.35,2.107+j*.086,.229,2.589,.011,.015);
 for(const sx of [-1,1])for(const sy of [-1,1])nut(set,brass,-3.694+sx*1.573,2.201+sy*.91,.224,.018)
}
