// A second left hand in the lamp beam. The director owns the encounter
// clock and withdrawal. This mesh has one skin and follows that clock exactly.
import * as T from 'three';
import {Skin,v,gauss,sin,cos,pi,random,smooth,curve,lerp} from './cast-tools.js';

const palm=1,nail=2,tape=3,digit=4,fibre=5;
const skin=0xa39f99,cold=0x928f8c,bruise=0x725c65,tip=0x88787b;
const roots=[[-.0317,.0782,-.0011],[-.0119,.0905,.0014],[.0091,.0962,.0027],[.0297,.0924,.0009],[.0197,.0226,-.0063]];
const lengths=[[.0337,.0211,.0168],[.042,.027,.0193],[.0444,.029,.0209],[.0403,.0253,.0194],[.0362,.0276,.0221]];
const radii=[.00846,.00953,.00997,.00964,.0122];
function rig(root){
 const nodes={},rest={},bones=[];
 function add(name,parent,x=0,y=0,z=0){
  const bone=new T.Bone();bone.name='negative_'+name;bone.position.set(x,y,z);
  (nodes[parent]||root).add(bone);
  rest[name]={p:bone.position.clone().add(rest[parent]?.p||v()),index:bones.length};
  bones.push(bone);nodes[name]=bone
 }
 add('arm',null);add('wrist','arm');add('fray','arm',.006,-.031,.03);
 for(let i=0;i<5;i++){
  const [a,b]=lengths[i],j='p'+i;
  add(j,'wrist',...roots[i]);
  add(j+'a',j,0,a,0);add(j+'b',j+'a',0,b,0)
 }
 const inv=bones.map(o=>new T.Matrix4().makeTranslation(...rest[o.name.slice(9)].p.toArray()).invert());
 return {nodes,rest,skeleton:new T.Skeleton(bones,inv)}
}

const bandWeight=y=>smooth(-.035,.012,y);
function hand(s){
 const rows=[[-.061,.0314,.024],[-.035,.0299,.0221],[-.019,.0284,.0209],[-.005,.0279,.0207],
  [.003,.029,.0209],[.012,.0304,.0213],[.021,.033,.0219,-.0008,.0007],
  [.033,.0372,.0221,-.0023,.002],[.043,.0402,.0215,-.0026,.0016],[.058,.0412,.0193,-.0013,.0006],
  [.069,.0411,.0177,.0003],[.083,.0413,.0157,.0011],[.091,.041,.0143,.0015],
  [.096,.0406,.0131,.0013],[.1,.0387,.0094,.0009],[.102,.0341,.0021,.0002]];
 for(const row of rows){row[3]??=0;row[4]??=0}
 const rings=[];
 for(let i=0;i<rows.length-1;i++){
  const [from]=rows[i],[to]=rows[i+1],n=Math.ceil((to-from)/.0046);
  for(let k=0;k<n;k++)rings.push(lerp(from,to,k/n))
 }
 rings.push(rows.at(-1)[0]);
 const palmJoint=roots.slice(0,4);
 const tone=new T.Color(),red=new T.Color(bruise),blue=new T.Color(0x495c63);
 s.part('wrist',skin,palm).grid(64,rings.length-1,(u,t,i,j)=>{
  const a=(u-.5)*2*pi,sn=sin(a),cs=cos(a),dorsal=Math.max(0,cs),inside=Math.max(0,-cs);
  const y=rings[j];
  const x=sn*curve(rows,y,1)+curve(rows,y,4);
  const z0=cs*curve(rows,y,2)+curve(rows,y,3);
  let peak=0,closest=0,cord=0,swale=0,groove=0;
  const sweep=smooth(.004,.083,y);
  for(let n=0;n<4;n++){
   const dx=roots[n][0],axis=dx*(.42+.58*sweep)+.0017*sin(61*y+n*.8);
   const p=gauss((x-dx)/.0085);
   if(p>peak){peak=p;closest=n}
   cord+=gauss((x-axis)/.00304);
   swale+=gauss((x-axis-.0061)/.00461);
   groove+=gauss((x-axis+.0041)/.00127)
  }
  const knoll=gauss((y-.089)/.009);
  const tendon=dorsal*smooth(-.01,.038,y)*smooth(.1,.083,y);
  const rise=smooth(.036,.099,y);
  const arch=curve(palmJoint,x,1)-.0953;
  const h=y+rise*(arch-.003*(1-peak));
  const pad=gauss((y-.042)/.033)*gauss((x-.022)/.0186);
  const flank=gauss((y-.033)/.038)*gauss((x+.023)/.014);
  const hollow=gauss(x/.021)*gauss((y-.053)/.027);
  const carpal=gauss((y-.006)/.0092)*gauss((x+.021)/.0091);
  const boss=.00258*carpal+.00423*knoll*peak;
  const body=z0+dorsal*boss+tendon*(.00239*cord-.00084*swale)
   -inside*(.00724*pad+.00493*flank-.0033*hollow);
  const radius=radii[closest]*1.112,dx=x-roots[closest][0];
  const rootZ=curve(palmJoint,x,2)+.00052;
  const knuckle=Math.sqrt(Math.max(.000014,radius*radius-dx*dx));
  const saddle=(cs>0?1:-1)*(knuckle+.0012-.0043*smooth(.095,.102,y));
  const z=lerp(body,rootZ+saddle,smooth(.081,.099,y));
  const path=.0018+.011*sin(y*61)+.0028*sin(y*158+.4);
  const branch=.009+.38*(y-.047)+.0023*sin(y*142+.7);
  const vein=(gauss((x-path)/.00139)+.79*gauss((x-branch)/.00122)*smooth(.039,.059,y))*dorsal;
  const strength=.24*vein+.082*groove*tendon;
  tone.setHex(skin).lerp(blue,strength).lerp(red,.28*knoll*peak+.38*carpal+.114*flank);
  const tint=.912+.058*dorsal+tendon*(.273*cord-.147*swale)-.283*smooth(.087,.105,y)*(1-peak);
  // Carry the thumb web with the first metacarpal. The back of the
  // hand stays concave where the extensor tendons meet the wrist.
  const carry=smooth(.014,.043,x)*smooth(.011,.034,y)*smooth(.085,.054,y)*smooth(.021,-.013,z);
  if(y<.012)s.point(x,h,z,tone,tint,'arm',1-bandWeight(h));
  else if(carry>.013)s.point(x,h,z,tone,tint,'p4',.844*carry);
  else s.point(x,h,z,tone,tint,'p'+closest,smooth(.079,.104,y)*(.46+.54*peak))
 });
}
function phalanx(s,i){
 const key='p'+i,[a,b,c]=lengths[i],r=radii[i],thumb=i===4;
 const mid=a+b,end=mid+c;
 const profile=[[-.013,thumb?.16:.51],[-.008,thumb?.586:.921],[0,thumb?.989:1.11],
  [.005,thumb?1.063:1.082],[a*.52,thumb?1.15:.948],[a-.009,thumb?1.106:.92],
  [a-.005,1.022],[a-.0019,1.063],[a+.0019,1.062],[a+.005,.971],
  [a+.009,.883],[mid-.008,.847],[mid-.004,.872],[mid-.001,.942],
  [mid+.002,.92],[mid+.005,.833],[mid+.47*c,.819],
  [end-.0052,.807],[end-.0032,.747],[end-.0017,.622],[end-.00058,.403],[end,.001]];
 const tone=new T.Color(),blotch=new T.Color(bruise);
 const shape=(y,z)=>.00041+.00039*cos(y*108+i)+z*.904+
   .00094*gauss((y-a)/.0033)+.00073*gauss((y-mid)/.0029);
 s.part(key,skin,digit).grid(18,profile.length-1,(u,t,ix,j)=>{
  const [y,d]=profile[j],theta=2*pi*(u-.5),side=sin(theta),front=cos(theta);
  const x=side*r*d;
  const half=Math.max(0,front);
  const pad=gauss((end-y-.006)/.0047)*Math.min(0,front);
  const z=shape(y,r*d*front)+.00112*pad;
  const base=smooth(-.013,thumb?.021:.009,y);
  const tipWeight=smooth(mid-.007,mid+.007,y);
  const bendWeight=smooth(a-.011,a+.011,y);
  const distort=.77*gauss((y-mid)/.0043)+gauss((y-a)/.0055);
  const web=smooth(.012,-.007,y);
  const scar=.37*gauss((y-a-.002)/.0024)*gauss((side-.31)/.28)*half;
  tone.setHex(y<=mid?skin:tip).lerp(blotch,.42*distort+.067*web+scar);
  const ao=.948-.119*distort-.088*web+.086*half;
  s.t=y<=a?.41*Math.max(0,y/a):y<=mid?.41+.31*(y-a)/b:.72+.28*(y-mid)/c;
  if(y<a-.011)s.part(key,tone,digit).point(x,y,z,tone,ao,'wrist',1-base);
  else if(y<mid-.007)s.part(key,tone,digit).point(x,y,z,tone,ao,key+'a',bendWeight);
  else s.part(key+'a',tone,digit).point(x,y-a,z,tone,ao,key+'b',tipWeight)
 });
 // Arched, tapered plates with a recessed cuticle follow the final joint.
 s.part(key+'b',0xb8aa91,nail).grid(9,8,(u,t)=>{
  const w=2*u-1,span=(thumb?.617:.581)*r;
  const x=w*span*(.821+.159*sin(pi*t));
  const chip=i===2?.00188*gauss((u-.684)/.114):i===0?.00079*gauss((u-.216)/.19):0;
  const y=c*(.199+.727*t)+.00241*w*w*(1-1.53*t)+(.00028*sin(19*u+i)-chip)*t*t;
  const width=curve(profile,y+mid,1)*r;
  const arch=Math.sqrt(Math.max(.000001,width*width-x*x));
  const z=shape(mid+y,arch)+.00062+.00038*t-.00031*w*w;
  const shell=t>.87?0xcecaad:t>.38?0xaa9c8b:0x847172;
  const edge=1-.29*w*w-.53*gauss((t-.052)/.107);
  s.point(x,y,z,shell,edge)
 },false)
}
function clothing(s){
 const rows=[[-.47,.06,.053],[-.242,.056,.049],[-.152,.055,.053],[-.117,.047,.046],
  [-.102,.053,.049],[-.092,.056,.051],[-.084,.047,.044],[-.079,.046,.043],
  [-.073,.048,.044],[-.067,.046,.041],[-.061,.042,.038],[-.055,.043,.039],[-.049,.042,.036],
  [-.041,.042,.034],[-.038,.041,.033],[-.035,.039,.031],[-.034,.032,.024],[-.039,.028,.022]];
 s.part('arm',0x232727).lathe(rows,28,(x,y,z,a,j)=>{
  const fold=.0036*sin(5*a+83*y)*sin(3*a-72*y)*smooth(-.078,-.139,y);
  const c=j<7?0x212424:j>14?0x121516:j===10?0x3a3834:0x2c2d2b;
  s.point(x+fold*sin(a),y,z+fold*cos(a),c,.83+.093*sin(a*8+57*y)+24*fold)
 });
 const rng=random(412);
 for(let band=0;band<2;band++){
  const y0=-.0313+band*.0171;
  s.part('arm',0xbcb294,tape).grid(42,6,(u,t)=>{
   const a=(u-.5)*pi*2;
   const cut=(.00039*sin(19*a)+.00059*cos(27*a+band))*(1-sin(pi*t));
   const y=y0+.0124*t+.0024*sin(a+.46*band)+cut;
   const h=.00037*sin(5*a+.81*band)+.00021*cos(14*a)-.00086*(2*t-1)**4;
   s.point((.0312+h)*sin(a),y,(.0238+h)*cos(a),band?0xa69d87:0xb5ac8d,.81+.09*sin(6*a)+.12*sin(pi*t),'wrist',bandWeight(y))
  });
 }
 // A peeled edge and individual frayed fibres stay attached to the lower band.
 s.part('arm',0xaea485,tape).grid(5,8,(u,t)=>{
  const x=.002+.0104*u-.011*t*t,y=-.024-.017*t+.002*u+.0016*t*sin(23*u);
  const z=.02425-.003*u+.016*t*t+.00136*sin(t*4+u);
  s.point(x,y,z,0xa69b82,.74+.29*sin(pi*u),'fray',smooth(.11,.83,t))
 },false);
 for(let i=0;i<7;i++){
  const x=.002+.00141*i,gap=.023*rng(),z=.038-.0031*i/7;
  const end=-.046-.021*rng(),twist=.006*rng();
  s.part('arm',0xb7aa86,fibre).path([[x,-.027,.0252],[x-.003,-.034,.028],[x-.009,-.04,z],
   [x-gap*.59-.004,end+.005,.044+twist],[x-gap,end,.046+.011*rng()]],
    t=>.00048*(1-.67*t),4,10,1,null,(a,h,d,t)=>s.point(a,h,d,undefined,.93,'fray',smooth(.05,.5,t)))
 }
}
function material(){
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x1c1e20,shininess:27});
 m.customProgramCacheKey=()=>'third-hand-412-v2';
 m.onBeforeCompile=s=>{
  const vars='varying vec3 skinPoint;varying vec2 printUV;varying float kind;\n';
  s.vertexShader='attribute float surface;attribute vec2 flow;\n'+vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   skinPoint=position;kind=surface;printUV=flow;
  `);
  s.fragmentShader=vars+`
   float scatter412(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1071,.1127,.0987));a+=dot(a,a.yzx+28.702);
    return fract((a.x+a.y)*a.z);
   }
   float wash412(vec2 p){
    vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
    return mix(mix(scatter412(a),scatter412(a+vec2(1,0)),b.x),mix(scatter412(a+vec2(0,1)),scatter412(a+vec2(1)),b.x),b.y);
   }
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 xy=(skinPoint.xy+.348*skinPoint.zy)*1000.;
   vec2 uv=printUV;
   float porch=wash412(xy*.041),dust=wash412(xy*.179);
   float grit=scatter412(floor(xy*2.37))-.5;
   float d=1.-smoothstep(.58,3.6,length(fwidth(xy)));
   vec3 base=diffuseColor.rgb;
   vec3 eyeDir=normalize(vViewPosition);
   float edge=1.-clamp(dot(normal,eyeDir),0.,1.);
   float spill=max(0.,dot(normal,normalize(vec3(.823,-.47,.371))));
   float sky=max(0.,dot(normal,normalize(vec3(-.526,.793,.304))));
   vec3 light412=vec3(.048,.061,.084)+vec3(.58,.494,.338)*spill+vec3(.134,.189,.246)*sky;
   if(abs(kind-1.)<.4||abs(kind-4.)<.4){
    float bruise=smoothstep(.511,.881,porch+.331*(dust-.5));
    base*=mix(vec3(.941,1.,1.026),vec3(.617,.487,.553),bruise);
    base*=.943+.138*dust+.094*d*grit;
    if(kind<1.5){
     vec2 mm=skinPoint.xy*1000.;
     float dorsal=smoothstep(.0,.013,skinPoint.z)*smoothstep(1.,21.,mm.y)*(1.-smoothstep(66.,81.,mm.y));
     float branch=mm.x+2.1+10.*sin(mm.y*.059)+2.3*sin(mm.y*.177)+.97*dust;
     float fork=mm.x-7.2-.34*(mm.y-46.)+.92*sin(.28*mm.y);
     float veins=exp(-.77*branch*branch)+.65*exp(-1.19*fork*fork)*smoothstep(42.,62.,mm.y);
     base*=vec3(1.)-vec3(.41,.24,.17)*veins*dorsal;
    }
    if(kind>3.5){
     float traverse=abs(uv.x-.5),v=uv.y+.014*sin(uv.x*12.52+1.3)+.012*(dust-.5)+.003*sin(uv.x*86.);
     float j=min(abs(v-.41),abs(v-.72));
     float rings=(1.-smoothstep(.001,.009,j))+.57*(1.-smoothstep(.002,.007,abs(j-.018-.006*dust)));
     base*=1.-.43*rings*(1.-smoothstep(.043,.198,traverse))*(.43+.57*d);
     base*=1.-.16*(1.-smoothstep(.0,.115,traverse))*smoothstep(.766,.887,uv.y);
    }
    base*=light412;
    base+=vec3(.022,.024,.029)*pow(edge,2.)*(.63+.37*dust);
   }else if(kind>1.5&&kind<2.5){
    float sides=abs(uv.x-.5)*2.;
    float moon=1.-smoothstep(.165,.273,uv.y+.203*sides*sides);
    float seam=1.-smoothstep(.035,.109,uv.y);
    float under=1.-smoothstep(.014,.051,abs(uv.y-.84+.069*dust));
    float cut=smoothstep(.71,.89,uv.y)-.57*under;
    float crack=smoothstep(.43,.97,uv.y)*(1.-smoothstep(.0,.041,abs(uv.x-.68+.039*sin(uv.y*12.)+.046*dust)));
    base*=.884+.166*moon+.47*cut-.31*seam+.042*d*sin(79.*uv.x)+.132*d*grit-.32*crack;
    base*=light412+vec3(.033);
    base+=vec3(.053,.054,.061)*pow(spill,5.)*(1.-sides);
   }else if(kind>2.5){
    float seam=smoothstep(.29,.5,abs(uv.y-.5));
    float threads=sin(558.*uv.x+3.*dust)*sin(67.*uv.y)*d;
    base*=light412*(.71+.33*porch+.142*threads-.234*seam+.18*grit*d);
   }else{
    base*=light412*(1.04+.31*grit*d+.162*sin(221.*uv.x)+.13*dust);
   }
   outgoingLight=base+.047*min(outgoingLight,vec3(.42));
   #include <opaque_fragment>
  `)
 };
 return m
}
export function extraHand(scene){
 const root=new T.Group();root.visible=false;root.name='The light is occupied';scene.add(root);
 const r=rig(root),b=r.nodes,s=new Skin(r.rest,false);
 hand(s);for(let i=0;i<5;i++)phalanx(s,i);clothing(s);
 const item=new T.SkinnedMesh(s.bake(),material());item.frustumCulled=false;
 item.bind(r.skeleton,new T.Matrix4());root.add(item);
 const axis=new T.Euler();
 return (e,camera)=>{
  root.visible=e?.kind==='hand';
  if(!root.visible)return;
  const u=e.t,width=Math.min(1.11,camera.aspect);
  const lift=smooth(.028,1.196,u)*smooth(.0,.81,e.alpha);
  const surge=smooth(1.053,1.299,u)-smooth(1.51,2.32,u);
  const grip=smooth(1.48,2.115,u)-smooth(2.563,3.116,u);
  const recoil=smooth(2.562,2.758,u)-smooth(2.76,3.195,u);
  const tremor=sin(25.62*u)*sin(7.37*u)*(.16+.84*grip);
  const z=.449+.088*(1-lift)-.018*surge-.027*grip;
  root.position.set(-(.774-.561*lift)*width+.006*surge-.024*recoil,
    -.488+.441*lift+.008*sin(u*3.98)+.01*surge+.0021*tremor,-z)
   .applyQuaternion(camera.quaternion).add(camera.position);
  root.scale.setScalar(Math.min(1,width*1.21+.233));
  axis.set(.18-.21*grip,-.22+.134*grip,-1.014+.145*lift-.063*surge+.042*grip);
  root.quaternion.setFromEuler(axis).premultiply(camera.quaternion);
  b.wrist.rotation.set(-.146+.141*grip+.041*recoil,.292+.106*sin(u*2.86)+.362*grip,-.068*lift+.009*tremor);
  b.fray.rotation.set(.036*sin(8*u)+.074*recoil,.04*cos(9*u),-.13*surge+.191*recoil+.062*sin(8*u));
  for(let i=0;i<4;i++){
   const j='p'+i,delay=[0,.096,.198,.314][i];
   const hook=smooth(1.166+delay,1.739+delay,u)-smooth(2.642-.039*i,3.061-.021*i,u);
   const flex=hook*[1.03,.956,.851,.714][i]*(1+.031*sin(13.93*u+i*1.22));
   const splay=[.245,.088,-.031,-.162][i]*(1-.59*hook);
   b[j].rotation.set(-.121-.471*flex+.064*surge,.038*(2-i),splay+.016*sin(5.775*u+1.52*i));
   b[j+'a'].rotation.x=-.093-.052*(i%2)-(.987-.045*i)*flex;
   b[j+'b'].rotation.x=-.089-(.602-.038*i)*flex
  }
  const thumb=smooth(1.493,2.25,u)-smooth(2.594,3.196,u);
  b.p4.rotation.set(-.32-.327*thumb,-.59-.287*thumb,-.83+.368*thumb,'ZXY');
  b.p4a.rotation.set(-.129-.69*thumb,.16,.06*thumb);
  b.p4b.rotation.x=-.126-.436*thumb
 }
}
