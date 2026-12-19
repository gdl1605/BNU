import {v,pi,sin,cos,abs,min,max,pow,sqrt,exp,sq,curve,sat,smooth,lerp,gauss,sides,shade,random,css,MAT} from './cast-tools.js';

// Contours in mm: height from the neck pivot, half width, anterior depth,
// posterior depth, depth at the temple. The face is a continuous surface
// from the cranial vault to the mandible; no intersecting nose sphere.
const contours=[
 [-8,.4,66,64,65],[-6,17,77,53,62],[-1,29,84,39,53],[4,38,86,26,44],[13,46,86,9,33],
 [21,51,83,-9,23],[31,57,85,-28,14],[46,62,85,-57,2],[55,65,83,-74,-3],[72,70,82,-95,-6],
 [89,74,85,-107,-7],[104,74.8,85,-111,-8],[116,74,88,-114,-10],[129,75,89,-117,-10],
 [150,76.6,87,-116,-11],[171,75.6,80,-110,-12],[188,70,71,-101,-14],
 [203,60,57,-88,-16],[215,45,38,-70,-17],[224,27,15,-49,-18],[228,.5,-17,-19,-18]
];
const field=(value,center,scale)=>sq((value-center)/scale);
const C=(y,d)=>curve(contours,y,d);
function halfWidth(y,niu){return C(y,1)*(niu?1.057+.057*gauss((y-38)/24):1)}
function features(x,y,niu){
 const side=abs(x);
 // Zygomatic arch, orbit, brow ridge and the hollow below the cheek.
 const orbital=field(side,32,16.3)+field(y,104,9.7);
 const cheek=field(side,40,22)+field(y,84,14);
 const arch=field(side,31,21)+field(y,118+.08*side,7.8);
 let z=4.2*exp(-cheek)-4.95*exp(-orbital)+3.64*exp(-arch)
   +1.19*gauss((side-23)/29)*gauss((y-112)/18)
   -(niu?.94:2.48)*exp(-field(side,47,16)-field(y,55,16));
 // Bridge, paired alae, tip, columella and philtrum.
 const alar=field(side,12.9,5.1)+field(y,64.8,5.9);
 z+=((niu?.87:1)*(17.7*exp(-sq((y-81)/23.5)-sq(x/(7.66+.039*abs(y-66))))
   +12.8*exp(-sq((y-69)/8.88)-sq(x/10.9))
   +7.3*exp(-sq((y-62.3)/4.8)-sq(x/4.5))
   +4.1*exp(-sq((y-106)/14.8)-sq(x/10.3)))+10.9*exp(-alar));
 z+=1.79*exp(-sq((side-3.9)/2.1)-sq((y-51)/6))-1.3*exp(-sq(x/2.5)-sq((y-51)/4.7));
 z+=3.1*exp(-sq(x/26)-sq((y-40)/11));
 z-=1.05*gauss((side-15.6-(62-y)*.45)/4.44)*gauss((y-53)/14);
 return z
}
function front(x,y,niu){
 const w=halfWidth(y,niu),side=C(y,4),d=sqrt(max(.0001,1-sq(x/w)));
 return (C(y,2)-side)*pow(d,.756)+side+features(x,y,niu)*smooth(.08,.55,d)
}
function skin(x,y,niu){
 const tint=css(niu?0xc99b7b:0xcfa186);
 const a=abs(x),eye=exp(-field(a,32,19)-field(y,102,11));
 const cheek=exp(-field(a,44,20)-field(y,78,15));
 const bridge=exp(-field(x,0,16)-field(y,65,8));
 const shave=1-smooth(11,39,y-.046*a);
 tint.lerp(css(0x8d4340),.22*cheek+.17*bridge);
 const under=exp(-field(a,32,15.8)-field(y,94,5.4));
 tint.lerp(css(0x875654),.29*under);
 tint.lerp(css(0xb87363),.17*gauss((a-16)/4.6)*gauss((y-63)/5.6));
 tint.lerp(css(0x4d2829),.45*eye);
 tint.lerp(css(0x685650),shave*.214);
 return tint
}

export function portrait(b,niu){
 const low=b.far,rand=random(niu?308:1042),width=niu?1.045:1;
 const tone=niu?0xce9776:0xd0a185;
 const f=(x,y)=>front(x,y,niu);
 const p=(c,m=MAT.skin,bone='head')=>b.part(bone,c,m);
 const path=(pts,r,n=5,k=0,w=1,guide)=>b.path(pts.map(a=>a.map(t=>t*.001)),typeof r==='number'?r*.001:t=>r(t)*.001,n,k,w,guide);
 const pt=(x,y,z,c,ao=1,bone,w)=>b.point(x*.001,y*.001,z*.001,c,ao,bone,w);
 const spot=(x,y,z,w,h,d,rot=null,n=9,m=6)=>b.oval(x*.001,y*.001,z*.001,w*.001,h*.001,d*.001,rot,n,m);
 p(tone);
 const n=low?28:100,ny=low?24:88;
 b.grid(n,ny,(u,t)=>{
  // Concentrate rings around the eyes, mouth and nose.
  const y=t<.606?lerp(-8,129,t/.606):lerp(129,228,(t-.606)/.394);
  const w=halfWidth(y,niu),a=(u-.5)*2*pi+.346*sin((u-.5)*2*pi)*-1;
  const side=C(y,4),ca=cos(a),x=w*sin(a);
  const z=ca>=0?f(x,y):side+(side-C(y,3))*ca;
  const shadow=1-.25*gauss((y-145)/18)*max(0,ca)-.22*gauss((y-63)/3)*gauss(x/17)-.135*gauss((y-40)/4.4)*gauss(x/21);
  const ao=ca>0?shadow*(.86+.14*ca):.69;
  const jaw=smooth(47,25,y)*smooth(-10,70,z);
  pt(x,y,z,ca>0?skin(x,y,niu):tone,ao*(.988+rand()*.021),'jaw',jaw)
 });
 for(const s of sides){
  const cheek=0xb47e64;
  p(cheek);spot(s*74*width,86,-4,12,29,15,[-.27,0,-s*.187],low?7:14,low?5:11);
  if(!low){
   p(0x885541);spot(s*82*width,86,1,4,19,10,[-.27,0,-s*.174]);
   p(tone);path([[s*78*width,63,5],[s*82*width,77,-10],[s*86*width,102,-15],[s*82*width,111,-1],
     [s*78*width,96,11]],t=>2.7*sin(pi*t)+.87,6,13);
   path([[s*81*width,78,6],[s*86*width,87,-2],[s*85*width,95,5]],2.1,5,6)
  }
  // Nostrils follow the curved base of the nose.
  p(0x462521);
  b.grid(low?5:12,low?2:3,(u,t)=>{
   const d=(u-.5)*2,x=s*(10.85+d*4.3),y=61.49+d*.762+(t-.5)*2.7*sqrt(max(0,1-d*d));
   pt(x,y,f(x,y)+.91)
  },false,s<0);
  if(!low){
   p(0x89503e);path([.9,1,1.1,1.2].map((k,j)=>{
    const x=s*(12.6+4.1*sin(pi*j/5)),y=60.5+j*2;return [x,y,f(x,y)+.24]
   }),t=>.53*sin(t*pi),4,6);
   p(0x956850);spot(-12*s,42,f(-12*s,42)+.23,.43,.21,.24)
  }
  eye(b,s,niu,f,p,pt,path,spot,rand)
 }
 // The mouth is an actual aperture. Its lower edge shares the jaw weights.
 const lipTop=niu?0xa46353:0x9b5c50,lipBase=niu?0xb87165:0xb2746b;
 const nLip=low?12:38;
 p(0x321813);
 for(let layer=0;layer<3;layer++) b.grid(nLip,low?3:6,(u,t)=>{
  const q=u*2-1,a=abs(q),x=(niu?25:24)*q;
  const crest=38.5+q*q*(niu?2.5:-.66)+.48*gauss((a-.33)/.29),w=pow(max(0,1-q*q),.77);
  const top=crest+.26*w,base=crest-.7*w;
  let y,z,tint,jaw,shade;
  if(layer===0){y=lerp(base,top,t);z=f(x,y)+w*1.51;tint=0x2c1718;jaw=(1-t)*w;shade=.74}
  if(layer===1){
   y=top+t*w*(4.05+1.38*gauss((a-.26)/.188));z=f(x,y)+w*(2.16*(1-t)+1.85*sin(pi*t));
   tint=css(lipTop).lerp(css(tone),smooth(.51,1,t)*.97);jaw=0;shade=.71+.28*t
  }
  if(layer===2){
   y=base-(1-t)*w*6.75;z=f(x,y)+w*(2*t+2.34*sin(pi*t));
   tint=css(lipBase).lerp(css(tone),smooth(.5,0,t));jaw=lerp(.51,w,t);shade=.86+.18*t
  }
  pt(x,y,z+.29,tint,shade,'jaw',jaw)
 },false);
 if(!low){
  p(0x745448);const moleX=niu?38:-46,moleY=niu?66:89;
  spot(moleX,moleY,f(moleX,moleY)+.24,.97,.93,.49)
 }
 hair(b,niu,rand)
 if(niu)glasses(b,p,path,spot)
}

function eye(b,s,niu,f,p,pt,path,spot,rand){
 const low=b.far,mid=niu?33:32,half=niu?15.6:15.85;
 const span=niu?9.79:9.03;
 const arc=q=>sqrt(max(0,1-q*q));
 const lowLid=q=>104+1.36*q-arc(q)*span*(.387+.064*q);
 const highLid=q=>104+1.36*q+arc(q)*span*(.61-.158*q);
 const socket=(x,y)=>f(x,y)+1.3+3.13*gauss((abs(x)-mid)/11)*gauss((y-105)/9);
 const xy=q=>s*(mid+half*q);
 const detail=low?9:36;
 const pupil=s*(mid-.29);
 p(0xb4aca0,MAT.cornea);
 b.grid(detail,low?4:12,(u,t)=>{
  const q=u*2-1,x=xy(q),y=lerp(lowLid(q),highLid(q),t);
  const c=css(0xbfb3a7).lerp(css(0x985949),smooth(.66,1,abs(q))*.49);
  pt(x,y,socket(x,y),c,(1-.36*t)*(.99-.31*q*q))
 },false,s<0);
 p(0xfff3df,MAT.light,'gaze');
 const glintX=pupil-2.1,glintY=107.16;
 // This joint carries only the corneal highlight; it moves a fraction of a mm.
 spot(glintX,glintY-104,socket(glintX,glintY)-88+.33,low?1.1:.74,.76,.24,null,low?4:6,4);
 if(!low)spot(pupil+2.31,-1.4,socket(pupil+2.31,102.6)-88+.45,.28,.31,.31,null,5,4);
 // Upper hood and lower lid. The rim moves along the sclera, outer edge fixed.
 for(const h of [-1,1]){
  p(0xc78974);
  b.grid(detail,low?2:6,(u,t)=>{
   const q=u*2-1,x=xy(q),y0=h<0?lowLid(q):highLid(q),y=y0+h*t*(3.7+(h<0?7.1:11.8)*arc(q));
   const z=lerp(socket(x,y0)+.39,f(x,y)-.77,smooth(0,.98,t))+(h<0?.35:1.22)*sin(pi*t);
   const c=skin(x,y,niu).lerp(css(h<0?0xaa7565:0xa56854),.34*(1-t));
   pt(x,y,z,c,.97-.044*gauss((t-.55)*4.3),'lids',h<0?0:(1-t)*arc(q))
  },false,s*h<0);
  p(h<0?0x784b41:0x261c19);
  b.grid(detail,2,(u,t)=>{
   const q=u*2-1,x=xy(q),y0=h<0?lowLid(q):highLid(q);
   const y=y0+(t-.19)*h*(h<0?.37:1.12)*arc(q);
   pt(x,y,socket(x,y0)+.66,undefined,.93,'lids',h<0?0:arc(q))
  },false,s*h<0);
  if(!low&&h>0){
   const pts=Array.from({length:17},(_,i)=>{
    const q=i/8-1,x=xy(q),y=(h<0?lowLid(q):highLid(q))+h*(1+(h<0?4.4:3.25)*arc(q));
    return [x,y,f(x,y)+(h<0?3.12:4.05)*arc(q)]
   });
   p(0x8c6051);path(pts,t=>.26*sin(t*pi),4);
   for(let k=0;k<14;k++){
    const u=(k+.23*rand())/15,q=u*1.74-.79,x0=xy(q),y0=highLid(q)+.05;
    p(0x2e221f,MAT.hair);
    const len=1.34+rand()*.54+1.12*u;
    const z0=socket(x0,y0)+.44;
    b.path([[x0*.001,y0*.001,z0*.001],[(x0+s*.88*u)*.001,(y0-.38)*.001,(z0+len*.62)*.001],
      [(x0+s*len*u)*.001,(y0+len*.36)*.001,(z0+len)*.001]],t=>.00026*(1-.87*t),3,0,1,null,
      (x,y,z,t)=>b.point(x,y,z,undefined,1,'lids',arc(q)))
   }
  }
 }
 // Tapered brows, dark roots and strays.
 p(niu?0x40312a:0x342824,MAT.hair);
 const brow=t=>[s*(14.8+t*41),121+(niu?1.9:1.3)+3.43*sin(t*pi*.9)+t*(niu?-3:.26)-4.81*pow(t,5)];
 b.grid(low?8:23,low?2:4,(u,t)=>{
  const [x,y0]=brow(u),w=pow(sin(u*pi),.46)*(8.11-u*3.92),y=y0+w*(t-.5);
  pt(x,y,f(x,y)+.64+.81*sin(pi*t),undefined,.89+.19*rand(),'brows',1)
 },false,s<0);
 if(!low){
  for(let j=0;j<24;j++){
   const u=rand()*.92,[x,y]=brow(u);
   const y0=y-1.9+rand()*1.1,x1=x+s*(2.1+u*4.9),y1=y+4.3-u*4.5;
   path([[x,y0,f(x,y0)+1.19],[x1,y1,f(x1,y1)+.71]],t=>.31-.29*t,3)
  }
 }
}

function glasses(b,p,path,spot){
 const low=b.far;
 for(const s of sides){
  const frame=[];
  for(let j=0;j<=28;j++){
   const a=j/28*pi*2;
   frame.push([s*(34+26*cos(a)),103+22.1*sin(a)+1.54*cos(a),100-4*cos(a)])
  }
  p(0x2e3032,MAT.alloy);path(frame,1.69,low?4:7);
  path([[s*58,108,96],[s*69,107,86],[s*79,104,14],[s*80,103,-5],[s*82,90,-18]],1.9,low?4:6);
  p(0xa48155,MAT.alloy);
  spot(s*60,110,96,1.49,1.25,1.9,null,6,5);
  if(!low){
   path([[s*11,109,102],[s*10,101,98],[s*11,97,92]],.96);
   p(0xd8b69a);spot(s*11,96,94,1.67,4.25,2.56,[0,0,s*.16]);
   p(0xb1aaa3,MAT.alloy);path(frame.slice(5,11),.67,5)
  }
 }
 p(0x776946,MAT.alloy);path([[-9,108,105],[0,110,108],[9,108,105]],1.7,6,10);
}

function hair(b,niu,rand){
 const low=b.far;
 const tones=niu?[0x211a19,0x332422,0x402e27,0x2c2120]:[0x15171b,0x1a1a1c,0x222225,0x242225];
 const p=c=>b.part('head',c,MAT.hair);
 // Tapered sections in the direction of growth, from crown to part to temple.
 const cap=(angle,growth)=>{
  const s=sin(angle),side=abs(s),a=cos(angle),frontSide=smooth(-.12,.74,a);
  const edge=53+45*side+frontSide*(86-31*side)+3*sin(7*angle)+2*cos(12*angle);
  const y=lerp(239,edge,growth),mapped=min(227,lerp(227,edge,growth));
  const r=1-smooth(.74,1,growth);
  const w=halfWidth(mapped,niu),x=w*s,cz=C(mapped,4);
  const back=cz+(cz-C(mapped,3))*a,face=front(x,mapped,niu);
  const radial=1.028+.082*r;
  const z=lerp(back,face,smooth(-.016,.044,a))*radial;
  return [x*radial*.001,y*.001,z*.001]
 };
 p(tones[0]);
 b.grid(low?18:50,low?6:15,(u,t)=>{
  const a=2*pi*u;
  b.point(...cap(a,1-t),undefined,.77+.31*sin(a*16+t*4)**2)
 });
 const lock=(nodes,width,tone,k,guide)=>{
  p(tone);
  b.path(nodes,t=>max(.00003,.001*width*(.036+.556*sin(pi*t)**.72)*(1.105-t*.67)),
    low?4:6,k,1.48,guide,(x,y,z,t,a)=>b.point(x,y,z,undefined,.72+.33*sin(t*pi)+.092*cos(a*5.4)))
 };
 for(let j=0;j<(low?15:40);j++){
  const a=(j+.11*rand())/(low?15:40)*2*pi;
  if(cos(a)>.51)continue;
  const length=.905+rand()*.11;
  const nodes=Array.from({length:5},(_,i)=>{
   let [x,y,z]=cap(a-.51*(1-i/4),.08+i*.219*length);
   return [x*1.025,y+.0008,z*1.014]
  });
  lock(nodes,(low?17:9.3)+rand()*3.8,tones[j%4],low?4:9,[sin(a),.04,cos(a)]);
  if(!low&&j%2){
   for(let n=0;n<3;n++){
    const side=sin(a),dir=cos(a),len=rand()*.006;
    p(tones[(j+n)%4]);
    b.path(nodes.map(([x,y,z],i)=>[x+side*(.004+len),y-.0021*i,z+dir*(.004+len)]),
      t=>.00077*(1-t)+.00011,3,7)
   }
  }
 }
 const bangs=low?15:32;
 for(let j=0;j<bangs;j++){
  const u=(j+rand()*.61)/bangs,q=2*u-1;
  const a=Math.asin(q),s=q<-.24?-1:1;
  const x=q*(niu?84:78),root=niu?-5:-23;
  const y=(niu?144:130)+12*abs(q)+9*rand()+7*cos(q*10)-.089*x;
  const turn=niu?sin(9*q)*17:sin(4*q)*11*s;
  const z=87*sqrt(max(.02,1-sq(q*.929)))+9;
  const nodes=[
   [root+q*22,218+rand()*13,10+rand()*12],
   [root*.94+q*41,221-abs(q)*14+rand()*11,54-abs(q)*13],
   [x*.816+root*.71+turn*.41,198+sin(q*8)*7,z*.952],
   [x+turn*.58,y+22,z+rand()*7],
   [x-turn*.6,y-3*rand(),z-3]
  ].map(a=>a.map(x=>x*.001));
  lock(nodes,(low?19:13)+rand()*7,tones[j%4],low?5:11,[sin(a),0,cos(a)]);
  if(!low){
   p(tones[(j+2)%4]);
   for(let n=0;n<3;n++){
    const dx=.014*(rand()-.5),dy=.004+rand()*.009;
    b.path(nodes.map(([x,y,z],i)=>[x+dx*sin(i*1.6),y+(i<2?.004:-i*.00125),z+dy*(1-i*.11)]),
      t=>.00043*(1-t)+.000108,3,8)
   }
  }
 }
 if(!low){
  for(const s of sides){
   for(let i=0;i<9;i++){
    const x=s*(.072+rand()*.009);
    lock([[x*.8,.189,.053],[x,.153,.053],[x*1.011,.111,.041],[x*.916,.089+.017*rand(),.036]],
      6.7,tones[i%4],7,[s,0,0])
   }
  }
 }
}
