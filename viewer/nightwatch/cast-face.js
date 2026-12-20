import {pi,sin,cos,abs,max,pow,sqrt,exp,sq,curve,sat,smooth,lerp,gauss,sides,random,css,MAT} from './cast-tools.js';

// Measurements are millimetres relative to the submental pivot. Separate
// front/back depths preserve a concave under-chin and mandibular angle.
const contours=[
 [-6.9,1,56,54,55],[-5.1,11.7,70.8,42.1,56],[-3.2,18.8,76.5,29.1,49.6],[-.87,25.3,80.3,18.3,45],
 [2,30.8,81.9,5.3,36.2],[7.7,37.5,82.5,-12.5,24.8],[13.3,43.3,82.1,-25.9,12.7],[19.9,48.1,81.4,-37.4,2.7],
 [25.2,51.5,81.1,-44.8,-5.8],[32.4,54.2,81.6,-52.1,-11.3],[39.5,56.7,82.45,-60.4,-13.6],
 [48.1,59.2,82.21,-70,-15],[58.2,61.7,81.43,-83,-16.2],[69.3,65.5,82.94,-99,-15.7],
 [77,68.9,84.3,-107,-13.5],[86,71.72,84.6,-111,-11.8],[94,72.1,84.8,-114,-11.2],
 [104,71.42,84.5,-116,-11.5],[115,70.2,86.1,-118,-11.8],[123,70.49,87.2,-118,-12],
 [136,72.9,87.8,-118,-12],[150,74.1,86.4,-115,-13],[165,73.92,81,-111,-14],
 [182,69.3,73,-103,-14],[195,63,65,-94,-14],[208,53,52,-82,-15],
 [218,38,31,-66,-15],[225,24,13,-46,-15],[228,1,-14,-16,-15]
];
// Keep the corneal plane fixed across both actors, since the DV viewfinder
// is indexed to the eye joint. Their mandibles have separate sections.
const roundContours=[
 [-1.5,1,56.8,54.5,55.6],[.3,14.4,71.2,40,53],[2.3,21.8,77.8,30,48],
 [5,29.1,80.5,15,42.8],[9,36.4,81.82,-1,33.8],[16,45.37,82.43,-21.7,17.9],
 [23,53.24,82.9,-33.7,8.4],[31,58.19,84.69,-45,-2],[39,62.57,85.7,-55,-10],
 [48,66.71,85.3,-66,-13],[58,69.55,84.8,-82,-14],[68,71.34,85.7,-97,-13],
 [78,72.5,85.7,-105,-11.6],[87,73.8,85.3,-110,-11],[96,74.2,85.2,-114,-10.5],
 [104,74.2,85.7,-116,-10.5],[115,74.4,87.6,-117,-11],[125,75.2,89,-117,-12],
 [137,76.6,88.7,-116,-12],[151,77.5,86.8,-114,-12],[164,76.7,82.6,-110,-13],
 [178,73.1,74.8,-104,-14],[194,66.2,64.5,-94,-14],[208,54.3,48.2,-79,-15],
 [218,39,30.6,-64,-15],[225,22.8,10.9,-42,-15],[228,1,-14,-16,-15]
];
const field=(value,center,scale)=>sq((value-center)/scale);
const C=(y,d,niu)=>curve(niu?roundContours:contours,y,d);
const halfWidth=(y,niu)=>C(y,1,niu);
export const eyeCenter=niu=>niu?33.38:30.88;
const mouthHeight=niu=>niu?42.88:39.31;
const mouthWidth=niu=>niu?26.73:24.72;
const alaHeight=niu=>niu?67.05:64.21;
const noseAxis=(y,niu)=>(niu?-.74:1.03)*gauss((y-(niu?74:67))/20);
function features(x,y,niu){
 const side=abs(x),ex=eyeCenter(niu),mouth=mouthHeight(niu);
 const soft=(h,v,w,d)=>exp(-field(side,h,w)-field(y,v,d));
 const wing=alaHeight(niu),noseX=abs(x-noseAxis(y,niu));
 const nose=(h,v,w,d)=>exp(-field(noseX,h,w)-field(y,v,d));
 // Lin has a high zygomatic arch and a narrow buccal hollow. Niu carries
 // more volume below the malar plane, down to the corners of the mouth.
 let z=(niu?5.11:3.87)*soft(niu?33:37,niu?73:81,niu?28:23,niu?26:22);
 z+=(niu?.74:1.24)*soft(52,90,19,18);
 z+=(niu?3.39:.72)*soft(44,56,22,22.8);
 z+=(niu?1.68:1.23)*soft(39,41,17,17);
 z+=.69*soft(31,31,18,20)-.98*soft(mouthWidth(niu)+1,mouth-1,6.1,6);
 z+=1.7*soft(17,mouth+6,18,23)-.65*soft(31,57,9,13);
 if(niu)z-=.86*exp(-field(x,31,4.7)-field(y,45,6));
 // Fat pad and ridge meet at the outer third of the eye.
 z-=(niu?3.66:4.56)*soft(ex,107,17.6,11.7)+.78*soft(ex,102,13.8,14.7);
 z+=(niu?1.88:2.86)*soft(ex-1,(niu?120:118)+.088*side,21,8.8);
 z+=(niu?1.55:2.25)*soft(18,114,14,13)-1.02*soft(11,103,7,7);
 z-=(niu?.82:1.32)*soft(61,111,10,13);
 z+=1.29*soft(43,109,11,14);
 z+=(niu?1.02:.59)*soft(ex,96+.035*(side-ex),14,3.43);
 z-=(niu?.35:.65)*soft(ex-3,93.2+.074*(side-ex),11.2,2.8);
 // The slight deviation at the tip is shared by the wings and nostrils.
 const bridge=niu?8.35:12.14,tip=niu?73.34:70.88,alar=niu?15.45:12.59;
 z+=bridge*nose(0,niu?84.6:84,niu?12.24:10.45,26.43);
 z+=(niu?11.47:9.32)*nose(.84,tip+.41,niu?13.83:10.7,niu?9.94:9.54);
 z+=(niu?2.41:4.16)*nose(.41,104,niu?10.7:9.51,15);
 z+=(niu?4.26:4.56)*nose(1.7,wing-.81,niu?5.08:4.53,6.35);
 z+=(niu?7.43:6.65)*nose(alar,wing,niu?7.96:6.28,8.13);
 z-=.83*nose(alar+5.96,wing,3.16,8.73);
 z-=(niu?.89:.55)*nose(alar+3.9+(wing-4-y)*.394,wing-12,5.63,16);
 z+=(niu?.78:1.12)*soft(niu?4.8:3.94,mouth+12,2.46,6.7);
 z-=(niu?.33:.56)*soft(.5,mouth+12,2.74,5.44);
 z+=(niu?3.78:4.61)*soft(0,mouth+1,30,18.7)-.57*soft(1,mouth-13,19,6.39);
 // A continuous muzzle carries the vermilion from the base of the nose
 // to the mental crease. The coloured rim contributes only its final roll.
 z+=(niu?2.09:3.58)*soft(0,mouth+11.38,niu?16.84:13.13,10.17);
 z+=(niu?1.03:1.58)*soft(0,mouth-4.91,17.46,5.31);
 z+=.83*soft(12,mouth+1,14,10.8);
 z+=(niu?1.14:1.43)*soft(1.9,niu?14:10,niu?20:15,10.21)+.61*soft(20,20,12,14);
 // Asymmetries stay below a millimetre, including Lin's chin cleft.
 if(!niu)z-=.58*exp(-field(x,-.47,3.8)-field(y,10,5.61));
 z+=(niu?-.58:.41)*sin(.051*x)*gauss((y-77)/28);
 z+=.4*sin(y*.088+x*.046)*sin(.078*x)*gauss((y-89)*.013);
 return z
}
function front(x,y,niu){
 const w=halfWidth(y,niu),side=C(y,4,niu),d=sqrt(max(0,1-sq(x/w)));
 const flatter=(niu?.756:.769)+(niu?.042:.036)*smooth(75,12,y);
 return (C(y,2,niu)-side)*pow(d,flatter)+side+features(x,y,niu)*smooth(.08,.55,d)
}
function skin(x,y,niu){
 const tint=css(niu?0xca9f8b:0xc19984);
 const a=abs(x),eye=exp(-field(a,eyeCenter(niu),18)-field(y,102,11));
 const cheek=exp(-field(a,niu?38:42,20)-field(y,niu?76:82,18));
 const bridge=exp(-field(x,0,18)-field(y,alaHeight(niu)+1,9));
 const shave=1-smooth(11,44,y-.046*a);
 const muzzle=exp(-field(x,0,23)-field(y,49,7));
 const under=exp(-field(a,eyeCenter(niu),niu?15:17.3)-field(y,94.2+.112*(a-eyeCenter(niu)),niu?4.51:6.61));
 const corner=exp(-field(a,mouthWidth(niu),3.43)-field(y,mouthHeight(niu),3.29));
 const fold=exp(-field(a,14+(alaHeight(niu)-y)*.397,4.28)-field(y,54,12.1));
 const noseTip=exp(-field(a,0,8.7)-field(y,72,7.23));
 tint.lerp(css(0x9e4b3f),(niu?.213:.198)*cheek+.122*bridge);
 tint.lerp(css(niu?0x80493e:0x553844),(niu?.164:.438)*under+.239*corner+.119*fold);
 tint.lerp(css(0x573339), .143*exp(-field(a,eyeCenter(niu)-7,15)-field(y,101.3,3.83)));
 tint.lerp(css(0xe5af8f),.088*noseTip);
 tint.lerp(css(0x9f5944),.24*gauss((a-17)/3.7)*gauss((y-63)/7.4));
 tint.lerp(css(0x4d2829),(niu?.316:.423)*eye);
 tint.lerp(css(0x504443),shave*(niu?.077:.218)+muzzle*(niu?.049:.135));
 tint.multiplyScalar(1-.09*gauss((y-124)/13)*gauss((a-33)/24));
 return tint
}

// Neck dimensions share the head's coordinates. Its weights cross from
// the clavicle to the cervical pivot and only then to the mastoid.
export function neck(b,niu){
 const tone=niu?0xc89171:0xad7e63;
 const rings=[
  [-115,98,60,-108],[-94,91,48,-103],[-79,78,43,-94],[-65,69,37,-88],
  [-51,59,34,-80],[-42,55.4,34,-78],[-31,51.6,33,-75],[-21,48.4,31,-73],
  [-11,46.2,33.7,-74.1],[0,44.6,38.3,-75.4],[13,44.8,40.8,-76.2],[25,46.4,40.3,-76],
  [38,49.2,39.1,-74.7],[50,52.3,41,-72],[62,56,42,-66],[74,56.5,46,-63],[82,57,48,-61]
 ];
 const low=b.far;
 b.part('head',tone,MAT.skin);
 b.grid(low?13:44,low?8:25,(u,t)=>{
  const y=lerp(-115,82,t)+8.42*sin(t*2*pi),a=u*2*pi,c=cos(a),s=sin(a);
  const w=curve(rings,y,1)*(niu?1.073:.991),front=curve(rings,y,2),back=curve(rings,y,3);
  let x=w*s,z=(front+back)*.5+(front-back)*.5*c;
  // Sternomastoid sweeps under the ear to the top of the clavicle.
  const muscle=gauss((abs(Math.atan2(s,c))-(1.01+.00771*y))/.213)*gauss((y+15)/73);
  const throat=gauss(x/12)*gauss((y+32)/12)*max(0,c);
  const mastoid=gauss((abs(x)-54)/12)*gauss((y-54)/21)*smooth(-18,-48,z);
  const spine=gauss(x/16)*max(0,-c);
  const form=2.93*muscle+(niu?1.43:3.1)*throat+2.89*mastoid-2.46*spine;
  x+=s*form;z+=c*form;
  // Match the curve at the occiput instead of cutting the nape off
  // horizontally. Overlap by a few millimetres before reaching the hair.
  if(c<-.11&&y>18){
   const side=C(y,4,niu),r=sqrt(max(0,1-sq(x/halfWidth(y,niu))));
   const target=side-(side-C(y,3,niu))*r;
   const blend=.5*(z+target-sqrt(sq(z-target)+44.1));
   z=lerp(z,blend+2.13*smooth(42,66,y),smooth(-.11,-.76,c)*smooth(18,39,y))
  }
  const nape=smooth(-.12,-.88,c)*smooth(16,47,y);
  const ao=.77+.093*muscle-.28*max(0,c)*gauss((y+1)/29)+.08*t-.041*spine-.134*smooth(11,61,y)-.126*nape;
  const yLocal=y*.001;
  if(y<0){
   b.part('neck',tone,MAT.skin).point(x*.001,yLocal+.059,z*.001+.029,undefined,ao,
    'spine',smooth(-4,-83,y));
  }else{
   const w=smooth(8,76,y);
   b.part('head',tone,MAT.skin).point(x*.001,yLocal,z*.001,undefined,ao,'neck',1-w)
  }
 })
}

export function portrait(b,niu){
 const low=b.far,rand=random(niu?308:1042),width=niu?1.053:1;
 const tone=niu?0xc99f8c:0xbf9782;
 const f=(x,y)=>front(x,y,niu);
 const p=(c,m=MAT.skin,bone='head')=>b.part(bone,c,m);
 const path=(pts,r,n=5,k=0,w=1,guide)=>b.path(pts.map(a=>a.map(t=>t*.001)),typeof r==='number'?r*.001:t=>r(t)*.001,n,k,w,guide);
 const pt=(x,y,z,c,ao=1,bone,w)=>b.point(x*.001,y*.001,z*.001,c,ao,bone,w);
 const spot=(x,y,z,w,h,d,rot=null,n=9,m=6)=>b.oval(x*.001,y*.001,z*.001,w*.001,h*.001,d*.001,rot,n,m);
 p(tone);
 const n=low?28:106,ny=low?24:97;
 b.grid(n,ny,(u,t)=>{
  // Concentrate rings around the eyes, mouth and nose.
  const y=t<.68?lerp(niu?-1.5:-6.9,131,t/.68):lerp(131,228,(t-.68)/.32);
  const w=halfWidth(y,niu),a=(u-.5)*2*pi+.42*sin((u-.5)*2*pi)*-1;
  const side=C(y,4,niu),ca=cos(a),x=w*sin(a);
  const back=side+(side-C(y,3,niu))*ca;
  const z=ca>=0?f(x,y):back;
  // Gonion and masseter. The ear attaches behind this change of slope.
  const angle=gauss((y-32)/16)*gauss((z+22)/22);
  const soften=gauss((z+3)/35)*gauss((y-42)/23);
  const depth=gauss((y-48)/17)*gauss((z+51)/13);
  const flare=(niu?.65:1.04)*angle+(niu?.79:.56)*soften+.64*depth;
  // Roll the underside beneath the jaw and tuck it into the throat.
  const chin=gauss((z-16)/31)*gauss((y-6)/14)*smooth(.56,-.87,ca);
  const ramus=gauss((z+49)/18)*gauss((y-43)/15);
  const yj=y-(niu?1.17:1.36)*angle+.26*soften-(niu?1.01:1.27)*chin+.82*ramus;
  const fringe=(niu?157:140)+5*sin(3*a)+13.3*gauss((a-(niu?.42:-.51))/.194);
  const hairShadow=.89*gauss((y-fringe)/15.9)*max(0,ca)+.604*gauss((y-101)/27)*gauss((ca-.363)/.189);
  const shadow=1-.31*hairShadow-.214*gauss((y-alaHeight(niu)+2)/3)*gauss(x/17)-.105*gauss((y-mouthHeight(niu))/5.4)*gauss(x/21);
  const nape=smooth(-51,-86,z)*smooth(87,49,y);
  const ao=lerp(.763-.116*nape,shadow*(.86+.14*ca),smooth(-.32,.26,ca));
  const jaw=smooth(47,25,y)*smooth(-10,70,z);
  const color=skin(x,y,niu).lerp(css(tone),smooth(.2,-.22,ca));
  // Put the undercut on the skull so it follows the temple and nape.
  if(y>32&&ca<.826){
   const edge=hairEdge(a,niu)-trimLength(a,niu);
   const density=smooth(edge-10.73,edge+.79,y+1.07*sin(43*a));
   color.lerp(css(niu?0x261c18:0x15171c),density*smooth(.823,.496,ca))
  }
  const shade=ao*(.991+rand()*.018)*(1-.39*(1-smooth(-9,27,y))*(1-smooth(33,68,z)));
  pt(x+flare*sin(a),yj,z,color,shade,'jaw',jaw*.84)
 });
 for(const s of sides){
  ear(b,s,niu,pt,p,width);
  // Nostrils follow the curved base of the nose.
  p(0x462521);
  b.grid(low?5:14,low?2:4,(u,t)=>{
   const d=(u-.5)*2;
   const y=alaHeight(niu)-3.65+d*(niu?1.34:1.51)+(t-.5)*(niu?2.64:2.32)*sqrt(max(0,1-d*d));
   const x=noseAxis(y,niu)+s*((niu?11.47:9.32)+d*(niu?4.5:3.93));
   const core=sin(t*pi)*pow(max(0,1-d*d),.48);
   const tint=css(0x74382f).lerp(css(0x2d1616),.929*core);
   pt(x,y,f(x,y)+.45,tint,.84+.14*t)
  },false,s<0);
  if(!low){
   p(0x89503e);path([0,1,2,3].map(j=>{
    const y=alaHeight(niu)-4.35+j*2,x=noseAxis(y,niu)+s*((niu?15.29:11.68)+4.19*sin(pi*j/5));return [x,y,f(x,y)+.24]
   }),t=>.32*sin(t*pi),4,6);
  }
  eye(b,s,niu,f,p,pt,rand)
 }
 // The mouth is an actual aperture. Its lower edge shares the jaw weights.
 const lipTop=niu?0x9e5951:0x995c55,lipBase=niu?0xbd796e:0xb5766b;
 const nLip=low?12:40;
 p(0x321813,MAT.lip);
 for(let layer=0;layer<3;layer++) b.grid(nLip,low?3:6,(u,t)=>{
  const q=u*2-1,a=abs(q),x=mouthWidth(niu)*q+(niu?.68:-.54);
  const crest=mouthHeight(niu)+q*q*(niu?.56:-.24)+(niu?-.53:.63)*q+
   (niu?.84:.72)*gauss((a-.26)/.229)-(niu?.44:.53)*gauss((a-.71)/.204)-.45*gauss(a/.187);
  const w=pow(max(0,1-q*q),niu?.698:.729);
  const top=crest+.211*w,base=lerp(crest,mouthHeight(niu)+.298*q,.71*w)-.318*w;
  let y,z,tint,jaw,shade;
  if(layer===0){y=lerp(base,top,t);z=f(x,y)+w*.622;tint=0x481d20;jaw=(1-t)*w;shade=.74}
  if(layer===1){
   y=top+t*w*((niu?5.43:5.01)+(niu?1.58:1.74)*gauss((a-.243)/.195));z=f(x,y)+w*(.821*(1-t)+(.643+.234*gauss(a/.28))*sin(pi*t));
   tint=css(lipTop).lerp(skin(x,y,niu),.979*smooth(.257,1,t)+.021*a);jaw=0;shade=.714+.293*t
  }
  if(layer===2){
   y=base-(1-t)*w*(niu?7.96:7.31);z=f(x,y)+w*(.82*t+(niu?.866:.968)*sin(pi*t));
   tint=css(lipBase).lerp(skin(x,y,niu),.977*smooth(.79,0,t)+.023*a);jaw=lerp(.47,w,t);shade=.927+.061*t
  }
  // Preserve the three lip surfaces in one material. A third of the UV
  // range per layer distinguishes the cavity, upper and lower vermilion.
  b.t=(layer+t)/3;
  const edge=smooth(.72,1,a);
  if(layer)tint.lerp(skin(x,y,niu),.49*edge);
  pt(x,y,z+.174-.133*edge,tint,shade*(.982+.022*sin(x*3.25+y)),'jaw',jaw)
 },false);
 if(!low){
  p(0x745448);const moleX=niu?38:-46,moleY=niu?66:89;
  spot(moleX,moleY,f(moleX,moleY)+.24,.97,.93,.49)
 }
 hair(b,niu,rand)
 if(niu)glasses(b,p,path,spot,f)
}

// A continuous pinna surface: the helix curls over the scapha, then drops
// into the concha. The plane of the ear faces slightly forward.
function ear(b,s,niu,pt,p,width){
 const low=b.far;
 p(niu?0xbd8065:0xbf8972);
 b.grid(low?9:30,low?6:20,(u,t)=>{
  const a=u*2*pi,c=cos(a),d=sin(a),outer=t>.21;
  const r=outer?cos((t-.21)/.79*pi*.5):sin(t/.21*pi*.5);
  const y=(niu?27.41:28.9)*r*c,z=((niu?16.64:16.61)+3.02*r*c)*r*d;
  const lobe=gauss((y+20)/8.6);
  const earFold=(h,w,v,k)=>gauss((z-h)/w)*gauss((y-v)/k);
  const concha=earFold(2.2,7.3,-2.6,11.5);
  const helix=gauss((r-.887)/.106)*(1-.61*lobe);
  const rim=gauss((r-.674)/.107)*(1-.83*lobe);
  const fork=earFold(-4.6+.48*(y-5),2.33,8,8);
  const antihelix=earFold(-7.3+.018*y*y,2.54,-1,13.7)+fork;
  const tragus=earFold(8.2,3.1,-5.5,5);
  const cavity=earFold(4.16,3.42,-5.98,5.42);
  const depth=outer?7.23*sqrt(max(0,1-r*r))+4.26*helix-1.71*rim
    -4.57*concha+3.6*antihelix+4.19*tragus+3.14*lobe*r-2.41*cavity:-11.3*sqrt(max(0,1-r*r));
  const x=s*(72.91*width+.078*y+.896*depth-.494*z);
  const color=css(niu?0xd29b7c:0xc18b71).lerp(css(0x8f4535),.118+.38*concha+.21*rim+.198*lobe);
  const shade=outer?.908-.331*concha-.186*rim-.334*cavity+.097*helix+.126*antihelix:.693;
  pt(x,87.91+y,-4.27+.53*depth+.864*z-.177*y,color,shade)
 },true,s<0)
}
function eye(b,s,niu,f,p,pt,rand){
 const low=b.far,mid=eyeCenter(niu),half=(niu?14.88:14.9)+s*(niu?.152:-.114);
 const worldX=q=>s*(mid+half*q);
 const sideBias=s*(niu?-.27:.324),tilt=(niu?-.56:1.13)+s*.164;
 const baseline=q=>103.94+sideBias+tilt*q+(niu?.27:.292)*sin(q*pi);
 // Different upper and lower lid contours. Width collapses at each canthus.
 const rim=q=>max(0,1-q*q);
 const upper=q=>baseline(q)+(niu?5.09+.15*s:4.91-.21*s)*pow(rim(q),niu?.788:.943)*(1-(niu?.217:.315)*q-.106*q*q);
 const lower=q=>baseline(q)-(niu?3.63:3.23)*pow(rim(q),niu?.779:.687)*(1+(niu?.265:.36)*q-.016*q*q);
 const hinge=q=>sat((upper(q)-lower(q))/(niu?9.11:8.42));
 const socket=(x,y)=>f(x,y)+.57+(niu?2.31:2.85)*gauss((abs(x)-mid)/10.23)*gauss((y-104)/8.95);
 const lid=s<0?'lids':'otherLid',detail=low?10:34;
 p(0x96887e,MAT.cornea);
 b.grid(detail,low?5:10,(u,t)=>{
  const q=2*u-1,x=worldX(q),y=lerp(lower(q),upper(q),t),z=socket(x,y);
  const c=css(0xaaa79d).lerp(css(0x894438),smooth(.54,1,abs(q))*.54);
  // Iris hue is baked too, so the standalone GLB remains readable without shaders.
  const r=sqrt(sq(abs(x)-mid)+sq(y-104.66-sideBias));
  c.lerp(css(niu?0x51311f:0x3c231d),1-smooth(5.52,6.18,r));
  c.lerp(css(0x191414),1-smooth(2.65,3.42,r));
  pt(x,y,z,c,.91*(.96-.246*q*q)*(.91-.31*t-.17*pow(t,4)))
 },false,s<0);
 // Wet lower lid, capturing a narrow strip of screen light.
 p(0x995a52,MAT.tear);
 b.grid(detail,2,(u,t)=>{
  const q=2*u-1,x=worldX(q),y0=lower(q),y=y0-(t-.4)*(.38+.63*rim(q));
  const c=css(0x8b554a).lerp(css(0xb27862),.341*rim(q)*sin(pi*t));
  pt(x,y,socket(x,y0)+.247+.22*sin(pi*t),c)
 },false,s>0);
 p(0xb57760);
 b.grid(detail,low?2:5,(u,t)=>{
  const q=u*2-1,x=worldX(q),y0=lower(q),y=y0-t*(3.66+2.5*rim(q));
  const w=sq(1-t);
  const z=f(x,y)+(socket(x,y0)+.36-f(x,y0))*w-.147*smooth(.76,1,t);
  const c=skin(x,y,niu).lerp(css(0x85463c),w*.204+.095*gauss((q+.59)/.26)*t);
  pt(x,y,z,c,.977-.096*gauss((t-.563)/.184)-.071*(1-t))
 },false,s>0);
 if(!low){
  // Lacrimal caruncle at the inner corner. Its base passes under both eyelids.
  p(0x975650,MAT.tear);
  b.grid(8,3,(u,t)=>{
   const q=-.997+.203*u,x=worldX(q),y=lerp(lower(q)-.04,upper(q)-.22,t);
   pt(x,y,socket(x,y)+.33+.11*sin(pi*t),css(0x9d594d).lerp(css(0xa08174),.44*u),1-.21*t)
  },false,s<0)
 }
 p(0xbf826e);
 b.grid(detail,low?3:8,(u,t)=>{
  const q=u*2-1,x=worldX(q),y0=upper(q),r=hinge(q);
  const y=y0+t*(3.26+(niu?6.91:5.52)*r);
  const dz=socket(x,y0)+.27-f(x,y0);
  const z=f(x,y)+dz*(1-smooth(.12,.932,t))-.54*t+.48*sin(pi*t)*r;
  const fold=gauss((t-(niu?.486:.288)-.088*q)/.11)*r*smooth(-1,-.17,q);
  const col=skin(x,y,niu).lerp(css(0x915543),.325*(1-t)+.256*fold);
  pt(x,y,z-.14*fold,col,.945-(niu?.154:.111)*fold,lid,(1-t)*r)
 },false,s<0);
 p(0x2a1e1c,MAT.hair);
 b.grid(detail,2,(u,t)=>{
  const q=u*2-1,x=worldX(q),y0=upper(q);
  const y=y0+(t-.14)*(.226+(niu?.58:.615)*hinge(q))*(1+.312*q);
  pt(x,y,socket(x,y0)+.492,undefined,.94,lid,hinge(q))
 },false,s<0);
 if(!low)for(let k=0;k<17;k++){
  const q=(k+.32*rand())/17*1.79-.825,x0=worldX(q),y0=upper(q);
  const z0=socket(x0,y0)+.45,len=1.26+rand()*.42+.94*q;
  p(0x2e2120,MAT.hair);
  b.path([[x0*.001,y0*.001,z0*.001],[(x0+s*.51)*.001,(y0-.19)*.001,(z0+len*.66)*.001],
   [(x0+s*len*.89)*.001,(y0+len*.34)*.001,(z0+len)*.001]],t=>.000181*(1-.91*t),3,0,1,null,
   (x,y,z,t)=>b.point(x,y,z,undefined,1,lid,hinge(q)))
 }
 // A soft underpainting, not a solid black eyebrow. Individual filaments
 // run up at the inner corner, then out and down toward the temple.
 const brow=t=>[s*((niu?16.42:12.13)+t*(niu?41.46:43.13)),
  (niu?123.94:117.55)+(niu?4.51:4.64)*sin((niu?2.81:2.46)*t)+
  t*(niu?-3.08:3.96)-(niu?2.68:5.51)*pow(t,4)+s*(niu?-.61:.73)+.51*s*sin(t*pi)];
 const bone=s<0?'brows':'otherBrow';
 const bw=u=>.227+.773*pow(1-u,1.43);
 const base=niu?0x573c2e:0x282422;
 const thick=u=>(niu?8.33:9.21)*smooth(0,niu?.148:.106,u)*(1-.254*u)*smooth(1,.63,u);
 p(base,MAT.brow);
 b.grid(low?9:31,low?3:6,(u,t)=>{
  const [x,y0]=brow(u),y=y0+thick(u)*(t-.5)+.43*sin(14*u)*t;
  const strength=pow(max(0,sin(t*pi)),.68)*smooth(.02,.2,u)*smooth(.98,.66,u);
  const c=skin(x,y,niu).lerp(css(base),.094+.894*strength);
  const bed=smooth(.003,.145,u)*smooth(.987,.704,u)*sin(pi*t);
  pt(x,y,f(x,y)-.124+1.04*bed,c,.91+.131*rand(),bone,bw(u))
 },false,s<0);
 if(!low)for(let j=0;j<86;j++){
  const u=rand()*.937,[x,y]=brow(u);
  const v0=thick(u),x0=x+rand()*2-1.1,y0=y+v0*(rand()*.83-.54)-.62;
  const len=(1.31+rand()*1.83+u*3.53)*(1-.39*smooth(.72,.935,u));
  const x1=x+s*len,y1=y0+(.76+rand()*.54)*(niu?2.82:3.47)-u*(niu?4.98:5.02);
  const c=rand()<.31?0x593b2b:base;
  p(c,MAT.hair);
  const xyz=[[x0,y0],[lerp(x0,x1,.63),lerp(y0,y1,.64)+.59],[x1,y1]];
  b.path(xyz.map(([x,y],i)=>[x*.001,y*.001,(f(x,y)+[.41,.93,.66][i])*.001]),t=>.000211*(1-.884*t),3,0,1,null,
     (x,y,z)=>b.point(x,y,z,undefined,.88, bone,bw(u)))
 }
}

function glasses(b,part,path,spot,f){
 const p=(tint,surface)=>part(tint,surface,'specs');
 const low=b.far;
 for(const s of sides){
  const frame=[];
  for(let j=0;j<=28;j++){
   const a=j/28*pi*2;
   frame.push([s*(34+26*cos(a)),103+22.1*sin(a)+1.54*cos(a),100-4*cos(a)])
  }
  p(0x323336,MAT.alloy);path(frame,1.54,low?4:7);
  path([[s*58.45,108,96],[s*69.52,108.76,85],[s*78.86,112.31,26],[s*80.61,114.5,5],[s*80.96,112.87,-9],[s*79.1,102.53,-15],[s*77.32,92,-21]],1.71,low?4:6,low?0:12);
  p(0xa48155,MAT.alloy);
  spot(s*60,110,96,1.49,1.25,1.9,null,6,5);
  if(!low){
   // Index the pads to the actual bridge instead of a fixed frame depth.
   const pad=f(s*11,96)+2.64;
   path([[s*11,109,102],[s*10,101,97],[s*11,97,pad+.94]],.88);
   p(0xb8947b);spot(s*11,96,pad,1.67,4.25,2.56,[0,0,s*.16]);
   p(0xb1aaa3,MAT.alloy);path(frame.slice(5,11),.67,5);
   p(0x929899,MAT.glass);
   // A pair of offset overhead-light reflections, curved with the rim.
   for(let j=0;j<2;j++){
    const arc=[];
    for(let i=0;i<=5;i++){
     const a=.914+i*.089+j*.336;
     arc.push([s*(34+(j?19.3:20.7)*cos(a)),104.3+(j?15.1:16.27)*sin(a),102-4*cos(a)])
    }
    path(arc,t=>(j?.207:.381)*sin(t*pi),4)
   }
  }
 }
 p(0x776946,MAT.alloy);path([[-9,108,105],[0,110,108],[9,108,105]],1.7,6,10);
}

function hairEdge(a,niu){
  const part=niu?.39:-.506;
  const z=cos(a),x=sin(a),side=abs(x);
  const arch=9.1*gauss((z+.057)/.24)+16.81*gauss((z-.122)/.112)+4.28*gauss((z-.021)/.214);
  const nape=(niu?66.42:63.02)+31.35*side*side-4.16*gauss((side-.43)/.26);
  const face=niu?162.8+4.79*x+3.57*sin(x*6+.22):
    155.51+3.88*x+5.9*sin(4.9*x-.574)-4.73*gauss((x-.63)/.21)+4.2*gauss((x+.42)/.137);
  const f=smooth(.245,.768,z);
  const sideburn=(niu?7.38:9.31)*gauss((z-.36)/.116)+2.43*gauss((z-.397)/.044);
  return lerp(nape+arch,face,f)-sideburn+1.93*sin(7*a-1.13)+1.49*cos(11*a)+
    f*(niu?1.95*cos(a*4.1)-5.31*gauss((a+.13)/.216):3.26*x+5.94*gauss((a-part)/.29))
}
function trimLength(a,niu){
  const part=niu?.39:-.506;
  const front=smooth(.33,.84,cos(a)),parting=1-.93*gauss((a-part)/.187);
  return 3.41+front*(niu?4.78:9.01)*parting+1.23*sin(22*a+.31)+.72*sin(35*a)
}

function hair(b,niu,rand){
 const low=b.far;
 const tones=niu?[0x241f1c,0x302622,0x342a25,0x2b221e]:[0x14161a,0x1d1f24,0x242328,0x1c1c21];
 const part=niu?.39:-.506;
 // The cap is higher at the hairline than the tapered ends over the forehead.
 const edge=a=>hairEdge(a,niu);
 const capLength=a=>trimLength(a,niu);
 function scalp(a,t,offset,tip=0){
  const u=sin(a),w=cos(a),faceArea=max(0,w),base=edge(a)+tip;
  const crownVolume=sin(t*pi),y=lerp(niu?236:235,base,t);
  const yt=lerp(227.94,base,t),x=u*halfWidth(yt,niu);
  const cz=C(yt,4,niu),back=cz+(cz-C(yt,3,niu))*w;
  const z=w>0?front(x,yt,niu):back;
  const swell=gauss((a-part)/.14);
  const bow=crownVolume*(1.79+faceArea*(niu?10.11:5.83)*(1-.81*swell));
  const closeCut=smooth(.35,.95,t)*(1-smooth(.29,.75,w));
  const h=offset*(1-.47*closeCut)+bow+.69+1.15*faceArea;
  const breakUp=(sin(a*7+2.31*t)+.61*cos(a*11-3.17*t))*crownVolume;
  const crown=((niu?3.68:2.21)*sin(a*3+2.21)+(niu?-2.94:2.16)*u)*crownVolume+1.54*breakUp;
  const lift=offset*(1-t)*(.81+ .114*smooth(.071,.413,t))+bow*faceArea*(1-t)*.902+crown*(1-t)+1.15*breakUp;
  const roll=niu?-3.18+sin(a*5+2*t)*1.76:3.52+1.74*sin(a*4-t);
  return [(x+u*h+crownVolume*roll)*.001,(y+lift)*.001,(z+w*h)*.001]
 }
 b.part('head',tones[0],MAT.hair);
 b.grid(low?23:78,low?8:17,(u,t)=>{
  const a=(u-.5)*2*pi;
  const front=smooth(.324,.802,cos(a)),trim=capLength(a)*smooth(.47,.02,t)*(1-(low?.19:.28)*front);
  const fade=smooth(.181,.0,t)*(1-.871*front);
  const color=css(tones[0]).lerp(css(niu?0x513b2c:0x3f3029),.316*fade);
  b.point(...scalp(a,1-t,-.28*smooth(.12,0,t),-trim),color,.72+.14*t+.153*sin(22*a+5*t)**2)
 });
 function lock(a,width,reach,rise,c,j,fine=false){
  const anterior=max(0,cos(a)),crown=.023+rand()*.111;
  const q=sin(a-part),f=anterior*anterior;
  const handed=q>=0?1:-1,turn=sin(a)*(.32+.123*sin(a*3))+(niu?-.11:.097);
  const start=turn*(1-f)+f*q*(niu?.59:.804);
  const wave=(niu?(.079+.084*f):.062+.047*f)*(.86+.34*cos(j*3.31));
  const sweep=f*(niu?-.182:-.117)+.03*sin(a*3.2);
  const flutter=rand()*2.88;
  const n=low?6:fine?8:anterior>.61?14:12;
  const flick=(fine?.049:.026)*(rand()-.5)+handed*(niu?-.067:.026);
  b.part('head',c,MAT.lock);
  b.grid(low?3:fine?1:4,n,(u,t)=>{
   const drift=(1-t)*start;
   const bow=sin(pi*t),curve=wave*sin(t*5.43+flutter*.39)*bow;
   const center=a-drift+curve+sweep*bow+handed*.06*(1-t)+
    (f*(niu?-.014:.115)+flick)*smooth(.591,1,t);
   const stretch=(.206+.794*smooth(.03,.352,t))*(1-(low?.69:fine?.938:.962)*smooth(.699,1,t));
   const d=u*2-1,theta=center+width*d*stretch;
   const fullness=(fine?.923:1-.81*d*d)*rise*(1-.27*smooth(.13,.87,t)*(1-f));
   const lift=fullness*pow(max(0,bow),.801)-.301+.16*sin(j*.84+u*12)+
    f*(fine?2.09:1.54+.736*sin(a*17.11))*smooth(.56,1,t);
   const flow=lerp(crown,1,t)-.026*d*d*bow;
   const tip=reach*smooth(.27,1,t)*(1-.13*d*d*(1-t));
   const pt=scalp(theta,flow,lift,tip);
   const shade=.723+.237*bow+.198*max(0,1-d*d)+.151*cos(16*u+j);
   b.point(...pt,undefined,shade)
  },false,true)
 }
 const rearCount=low?16:48;
 for(let j=0;j<rearCount;j++){
  const a=((j+rand()*.33)/rearCount-.5)*2*pi;
  if(cos(a)>.38)continue;
  lock(a,low?.46:.112+rand()*.042,-3.83-rand()*6.41,3.06+rand()*4.73,tones[j%4],j);
  if(!low)for(let k=0;k<2;k++){
   lock(a+rand()*.128,.008+rand()*.01,-4.19-rand()*7.72,4.38+rand()*4.24,tones[j%3],j+k,true)
  }
 }
 const bangs=low?10:36;
 for(let j=0;j<bangs;j++){
  const a=-1.27+(j+.77*rand())/bangs*2.54;
  const x=sin(a),z=cos(a),center=gauss((a-part)/.191);
  const tail=niu?(-7.03-6.26*rand()+5.03*sin(10*x+.33)):(-12.97-7.19*rand()+4.16*cos(8*x));
  const reach=lerp(-4.77,tail,smooth(.313,.813,z))*(1-.84*center);
  const height=((niu?8.42:6.35)+3.41*rand()+1.91*sin(3*x))*(1-.61*center);
  lock(a,low?.29:.108+rand()*.061,reach,height,tones[1+j%3],j);
  if(!low)for(let k=0;k<3;k++){
   const reachFine=reach+.27-rand()*(niu?2.4:3.26);
   lock(a+(rand()-.5)*.081,.005+rand()*.013,reachFine,height*(.96+.34*rand()),
     tones[k?j%3:2],j+k,true)
  }
 }
 // Shorter temple locks follow the longer sweep of the crown. Alternate
 // their heights and lengths to break up the flat area above the ear.
 if(!low)for(const s of sides)for(let j=0;j<17;j++){
  const a=s*(1.017+j*.066+rand()*.034),turn=s*(.141+rand()*.16);
  const root=.177+.098*rand(),tip=.81+rand()*.13;
  const radius=3.22+rand()*3.78,width=.026+rand()*.035;
  b.part('head',tones[(j+1)%4],MAT.lock);
  b.grid(2,8,(u,t)=>{
   const d=u*2-1,bow=sin(pi*t),stretch=sin(pi*pow(t,.816));
   const angle=a+turn*(t-.52)+s*.031*sin(6*t+2*a)+d*width*(.062+.938*stretch);
   const lift=radius*(1-.65*d*d)*bow-.3;
   b.point(...scalp(angle,lerp(root,tip,t),lift),undefined,.714+.196*bow+.15*max(0,1-d*d))
  },false,true)
 }
 // Broken, layered ends behind the ear. The root stays inside the cap.
 if(!low)for(let j=0;j<65;j++){
  const a=1.078+(j+rand())*(2*pi-2.156)/65;
  const bend=sin(a)*(.049+rand()*.125)+.028*sin(j*3.3);
  const long=3.6+rand()*7.17,rise=.36+rand()*1.32;
  const width=.014+rand()*.036,tone=tones[j%4];
  b.part('head',tone,MAT.lock);
  b.grid(2,6,(u,t)=>{
   const d=u*2-1;
   const angle=a+bend*(t-1)+d*width*(1-.966*t*t);
   const tip=-capLength(angle)-long*t;
   const lift=-.784+rise*sin(t*pi)+.49*t-.31*d*d;
   b.point(...scalp(angle,.789+.211*t,lift,tip),undefined,.65+.28*sin(t*pi))
  },false,true)
 }
 // Off-axis tufts start beneath the long locks and rise for a few
 // centimetres before tapering. Keep their silhouettes clear of the frames.
 if(!low)for(let j=0;j<26;j++){
  const a=(j+rand()-.5)*2*pi/26;
  const root=.052+rand()*.39,tail=.31+rand()*.277;
  const turn=.06+.166*rand(),s=sin(a-part)>0?1:-1;
  const width=.0033+rand()*.0064;
  const k=rand()*5+5.83,drift=rand()*.074;
  b.part('head',tones[1+j%3],MAT.lock);
  b.grid(1,6,(u,t)=>{
   const theta=a+s*turn*t+sin(5*t)*drift+width*(u-.5)*(1-.93*t);
   const y=Math.min(.913,root+t*tail),loop=sin(pi*t);
   b.point(...scalp(theta,y,-.45+k*loop+.86*t),undefined,.72+.27*loop)
  },false,true)
 }
 // Short, irregular hair clusters soften the transition along the temples.
 // They start below the cap and taper toward the face.
 if(!low)for(let j=0;j<34;j++){
  const a=-1.38+(j+rand())/34*2.76;
  const f=smooth(.271,.871,cos(a)),parting=gauss((a-part)/.21);
  const curl=(niu?-.051:.089)*f+.053*(rand()-.5);
  const reach=capLength(a)+1.2*f*(1-parting);
  for(let k=0;k<2;k++){
   const off=(rand()-.5)*.022,len=reach+1.28+rand()*(niu?3.79:5.41);
   const width=.0031+.0047*rand(),rise=.32+rand()*.46;
   b.part('head',tones[(k+j)%4],MAT.lock);
   b.grid(1,5,(u,t)=>{
    const a1=a+off+curl*(t-1)+width*(u*2-1)*(1-.93*t);
    const depth=.212+rise*sin(t*pi)+.15*t;
    const color=css(tones[(k+j)%4]).lerp(css(0x643d31),.38*t*t);
    b.point(...scalp(a1,.851+.149*t,depth,-len*(.51+.49*t)),color,.81-.094*t)
   },false,true)
  }
 }
}
