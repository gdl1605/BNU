import {pi,sin,cos,sq,abs,sqrt,max,exp,lerp,smooth,gauss,sides,random,css,MAT} from './cast-tools.js';

// The mask is a second skin on the existing skeleton. The damaged emulsion
// is developed from the cuffs upward; the face is the final section to clear.
export function erased(b){
 const low=b.far,rand=random(41203),p=(t,m=MAT.enamel)=>b.part('head',t,m);
 const black=0x09090c,velvet=0x14181c;
 const surface=(x,y)=>{
  const w=.100+.014*sin((y-.046)*13);
  const dome=sqrt(max(.0001,1-sq((y-.104)/.153)-sq(x/w)));
  const eye=exp(-sq((abs(x)-.042)/.029)-sq((y-.128)/.022));
  return .046+.111*dome-.016*eye+.019*exp(-sq(x/.013)-sq((y-.095)/.024))
     +.006*exp(-sq((abs(x)-.057)/.027)-sq((y-.092)/.023))
     -.013*exp(-sq(x/.026)-sq((y-.035)/.052))
 };
 p(black,MAT.hair).oval(0,.118,-.019,.110,.161,.126,null,low?13:25,low?7:16);
 p(0xb7b6a2);
 b.grid(low?25:63,low?18:56,(u,t)=>{
  const a=2*pi*u,k=cos(a),y=.104-.153*cos(pi*t);
  const x=(.100+.014*sin((y-.046)*13))*sin(a)*sin(pi*t);
  const z=k>0?surface(x,y):.046+.111*k*sin(t*pi);
  const eye=exp(-sq((abs(x)-.042)/.035)-sq((y-.128)/.021));
  const tear=gauss((abs(x)-.043-.002*sin(131*y))/.0072)*smooth(.127,.111,y)*smooth(.014,.063,y);
  const gape=exp(-sq(x/.034)-sq((y-.033)/.054));
  const tint=css(0xbfbca8).lerp(css(0x301a1b),tear*.94);
  tint.lerp(css(0x181316),eye*.97);tint.lerp(css(0x241314),gape);
  const j=smooth(.089,.014,y)*smooth(0,.095,z);
  b.point(x,y,z,tint,(.58+.38*max(k,0)+.087*(rand()-.5)),'jaw',j)
 });
 for(const s of sides){
  const eyeX=s*.042;
  p(black,MAT.hair).oval(eyeX,.128,.134,.031,.016,.012,[.04,-s*.32,s*.14],low?10:18,low?5:10);
  p(0x491711).oval(eyeX,.128,.147,.006,.007,.002,null,8,5);
  p(0xffe4b3,MAT.light).oval(eyeX,.128,.149,.0029,.0031,.0016,null,low?5:9,5);
  p(black).oval(.006*s,.086,.172,.0044,.003,.0015,[.43,0,s*.19],6,4);
  if(!low)for(let j=0;j<3;j++){
   const length=.051+rand()*.061;
   const points=Array.from({length:15},(_,i)=>{
    const q=i/14,x=s*(.039+.009*j+.002*sin(q*8.6+j*2.34)),y=.117-q*length;
    return [x,y,surface(x,y)+.0004]
   });
   p(0x31191a).path(points,t=>.00154*(1-t)+.00016,4,0,1,null,(x,y,z,t)=>
      b.point(x,y,z,undefined,.73,'jaw',smooth(.089,.014,y)))
  }
 }
 // An open mouth, with a fixed brow and independent jaw motion.
 p(black,MAT.hair);
 b.grid(low?14:32,low?4:9,(u,t)=>{
  const a=2*pi*u,r=t*.98;
  const x=.026*r*sin(a),y=.029+.047*r*cos(a),z=surface(x,y)+.0029+.0016*(1-r);
  b.point(x,y,z,t>.89?0x481b19:black,.86,'jaw',smooth(.089,.014,y))
 });
 if(!low)for(let i=-3;i<=3;i++){
  const x=i*.0057,y=.067-.00134*i*i;
  p(0x766a56).oval(x,y,surface(x,y)+.0048, .00278,.0048+rand()*.001,.00155,[.35,0,.07*i],6,5)
 }
 if(!low){
  const cracks=[[-.025,.243,-.009,.164],[-.019,.202,-.057,.167],[-.012,.177,.019,.155],[.076,.18,.068,.152],[.064,.095,.079,.069]];
  for(const [ax,ay,bx,by] of cracks){
   const points=Array.from({length:13},(_,i)=>{
    const x=lerp(ax,bx,i/12)+(rand()-.5)*.004,y=lerp(ay,by,i/12);
    return [x,y,surface(x,y)+.00055]
   });
   p(0x352d2b).path(points,t=>.0007*(1-t)+.00016,3)
  }
 }
 const count=low?22:95;
 for(let i=0;i<count;i++){
  const s=sides[i%2],r=rand(),length=.202+.196*rand(),loose=i%9===8;
  const start=s*(.023+.045*r),side=s*(loose?.044+.031*r:.077+.045*r);
  const thick=(low?.0046:.00267)*(.5+rand()*.42);
  p(i%3?0x141518:0x282424,MAT.hair).path([
   [start*.55,.266,.012],[start,.234,.111-.041*r],[side*.91,.176,.142-.039*r],
   [side,.095,.138-.045*r+(loose?.047:0)],[side+.012*sin(i),.269-length,.114-.032*r+(loose?.058:0)]],
   t=>thick*(1-t*t)+.000115,low?3:4,low?6:13,loose?1:1.62,[0,0,1])
 }
 // Charred boundary below the chin. Slim ribbons trail down the lapels.
 const stripe=0x271c1c;
 b.part('spine',velvet).lathe([[.27,.178,.16],[.357,.214,.179],[.433,.241,.158],[.506,.201,.126],
  [.547,.154,.121],[.597,.107,.105],[.605,.069,.085]],low?13:28,(x,y,z,a,i)=>{
   const rip=i===0?.064*sin(a*8)*sin(21*a):.003*cos(10*a);
   b.point(x,y+rip,z,undefined,.88+.21*sin(a*17))
  });
 for(const s of sides){
  const tiles=low?4:10;
  for(let j=0;j<tiles;j++){
   const top=.516-rand()*.066,w=.08+j*.117/tiles,off=.08+rand()*.222;
   const path=[[s*w,top,.125],[s*w*.918,.388,.18-w*.19],[s*w,.302,.173-w*.197],[s*(w+.017),off,.168-w*.106]];
   b.part('spine',j%4?0x16191d:stripe).path(path,t=>.0034*(1-t*.92),low?3:5,low?4:8,2.91,[0,0,1])
  }
 }
}
