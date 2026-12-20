import * as T from 'three';
import {Skin,v,pi,sin,cos,sq,abs,sqrt,min,max,exp,lerp,sat,smooth,random,css} from './cast-tools.js';

// Foreground, silhouette, and close-up use one set of measurements and one
// deformation model. Props attached by the dormitory remain on real joints.
const sides=[-1,1],TAU=2*pi,ash=0x171b1d,ink=0x0a0d11,lining=0x282f31,
 scarlet=0x682e25,copper=0x75664e,skin=0x51483e;
const textiles=0,emulsion=1,metal=2,lock=3,glint=4,knuckle=5,voids=6;
const geometryCache=new Map();
const material=new T.MeshPhongMaterial({vertexColors:true,specular:0x202324,shininess:23,side:T.DoubleSide});
material.customProgramCacheKey=()=> 'visitor-silver-01';
material.onBeforeCompile=shader=>{
 const vary='varying vec3 stuck;varying float visitorPart;varying vec2 loom;\n';
 shader.vertexShader='attribute float surface;attribute vec2 flow;\n'+vary+shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\n stuck=position;visitorPart=surface;loom=flow;');
 shader.fragmentShader=vary+shader.fragmentShader.replace('#include <color_fragment>',
  `#include <color_fragment>
   vec3 q=fract(stuck*vec3(1873.11,1583.53,1383.48));
   q+=dot(q,q.yzx+31.327);
   float grain=fract((q.x+q.y)*q.z)-.5;
   float detail=1.-smoothstep(.0015,.009,length(fwidth(stuck)));
   float worn=sin(stuck.x*71.+stuck.z*91.)*cos(stuck.y*53.-stuck.z*23.);
   if(visitorPart<.5){
    float twill=sin(stuck.x*751.+stuck.z*385.-stuck.y*1428.)*sin(stuck.y*1132.+stuck.z*703.);
    float weave=sin(loom.x*177.+loom.y*11.)*sin(loom.y*153.-loom.x*8.);
    float seam=smoothstep(.81,1.,abs(loom.x*2.-1.))*.111;
    float fold=sin(loom.y*44.+4.2*sin(loom.x*19.31)-2.4*cos(loom.x*7.));
    diffuseColor.rgb*=.86+.154*worn+.093*fold+.069*weave+(.47*grain+.119*twill)*detail-seam;
   }else if(visitorPart<1.5){
    float silver=sin(stuck.z*102.+19.*stuck.x)*cos(stuck.y*202.-stuck.z*62.);
    float remnant=smoothstep(.012,.074,-stuck.x+.021*worn+.013*silver);
    float bloom=.5+.5*cos(stuck.y*392.+12.*worn+7.*silver);
    diffuseColor.rgb*=1.+grain*.29*detail+.081*silver+.063*worn-remnant*(.16+.18*bloom);
   }else if(visitorPart>2.5&&visitorPart<3.5){
    diffuseColor.rgb*=1.+.16*sin(loom.x*90.+loom.y*11.)*detail;
   }else if(visitorPart>3.5&&visitorPart<4.5){
    totalEmissiveRadiance+=diffuseColor.rgb*.78;
   }else if(visitorPart>4.5&&visitorPart<5.5){
    diffuseColor.rgb*=1.+.132*grain*detail+.052*worn;
   }`).replace('#include <specularmap_fragment>',
  `#include <specularmap_fragment>
   specularStrength*=visitorPart<.5?.092:visitorPart<1.5?.4:visitorPart<2.5?1.4:visitorPart<3.5?.39:visitorPart<5.5?.25:.018;`)
  .replace('#include <opaque_fragment>',`float lux=dot(outgoingLight,vec3(.2126,.7152,.0722));
   float ceiling=visitorPart<.5?.168:visitorPart<1.5?.56:visitorPart<3.5?.28:visitorPart<4.5?1.:.134;
   outgoingLight*=1./(1.+lux/ceiling);
   #include <opaque_fragment>`);
};
function rig(parent,onlyFace){
 const rest={},nodes={},bones=[];
 function add(name,p,x=0,y=0,z=0){
  const bone=new T.Bone();
  bone.name='visitor_'+name;bone.position.set(x,y,z);
  (nodes[p]||parent).add(bone);
  rest[name]={p:bone.position.clone().add(rest[p]?.p||v()),index:bones.length};
  nodes[name]=bone;bones.push(bone);return bone
 }
 if(!onlyFace){
  add('body',null,0,1.018,0);
  add('coat','body');add('head','coat',0,.656,.038);
  for(const s of sides){
   add('thigh'+s,'body',s*.102,-.012,0);
   add('knee'+s,'thigh'+s,0,-.469,0);add('boot'+s,'knee'+s,0,-.454,0);
   add('arm'+s,'coat',s*.205,.532,0);
   add('elbow'+s,'arm'+s,0,-.384,0);
   add('hand'+s,'elbow'+s,0,-.425,.005)
  }
 }else add('head',null);
 add('jaw','head',0,.057,.102);add('eyes','head');add('echoJaw','head',0,.057,.102);
 const inv=bones.map(b=>new T.Matrix4().makeTranslation(...rest[b.name.slice(8)].p.toArray()).invert());
 return {nodes,rest,skeleton:new T.Skeleton(bones,inv)}
}
function meshLayer(parent,r,key,build,coarse,onlyFace){
 let geometry=geometryCache.get(key);
 if(!geometry){
  const model=new Skin(r.rest,coarse);build(model);geometry=model.bake();
  geometry.name=key;
  geometry.boundingSphere=new T.Sphere(onlyFace?v(0,.122,.076):v(0,1,.018),onlyFace?.465:1.37);
  geometryCache.set(key,geometry)
 }
 const mesh=new T.SkinnedMesh(geometry,material);mesh.name=key;
 mesh.bind(r.skeleton,new T.Matrix4());mesh.boundingSphere=geometry.boundingSphere;
 if(parent)parent.add(mesh);return mesh
}

// Smooth recessed orbits and a displaced jaw carry the expression. The
// off-white material remains light-reactive; only the two eye glints glow.
function portrait(b,blank=false,capped=false,close=false){
 const coarse=b.far,rng=random(41206),part=(color,kind=emulsion)=>b.part('head',color,kind);
 if(blank){
  part(0x10151a).oval(0,.111,.024,.115,.15,.119,null,10,7);
  part(0x06090d).oval(0,.106,.108,.089,.113,.061,null,9,6);return
 }
 const between=(x,w)=>exp(-sq(x/w));
 const width=y=>(.11+.011*smooth(.029,.154,y)-.028*smooth(.097,-.012,y))*
     sqrt(max(0,1-sq((y-.129)/.149)));
 const profile=(x,y)=>{
  const d=abs(x),w=width(y);
  const orb=exp(-sq((d-.041)/.029)-sq((y-.142)/.024));
  const brow=exp(-sq((d-.039)/.037)-sq((y-.169)/.014));
  const cheek=exp(-sq((d-.063)/.021)-sq((y-.102)/.019));
  const nose=between(x,.014)*(.011*between(y-.142,.031)+.024*between(y-.106,.022));
  const lips=exp(-sq(x/.043)-sq((y-.045)/.038));
  return .052+.138*sqrt(max(0,1-sq(x/max(.00001,w))))*sqrt(max(0,1-sq((y-.129)/.149)))-
   .022*orb+.008*brow+.009*cheek+nose-.01*lips-.01*smooth(.104,.046,y)
 };
 const bend=(x,y,z,c,lum=1)=>b.point(x,y,z,c,lum,'jaw',smooth(.092,.013,y)*smooth(.022,.089,z));
 const bone=css(0x979888),cold=css(0x555e58),soot=css(0x10141a);
 part(ink,lock).oval(0,.142,-.006,.113,.151,.125,null,coarse?12:23,coarse?9:14);
 part(0x968b7d);
 b.grid(coarse?28:close?80:56,coarse?20:close?61:42,(u,t)=>{
  const a=TAU*u,y=.129-.149*cos(pi*t),x=width(y)*sin(a),d=abs(x),k=cos(a);
  const z=k>0?profile(x,y):.052+.138*k*sin(pi*t);
  const dark=exp(-sq((d-.041)/.035)-sq((y-.139)/.027));
  const folds=exp(-sq((d-.028+.27*(y-.089))/.007)-sq((y-.071)/.029));
  const mouth=exp(-sq((x+.001)/.037)-sq((y-.043)/.036));
  const wash=smooth(.021,.074,-x+.013*sin(y*87.)+.006*cos(y*192.))*(1-.53*smooth(.06,.157,y));
  const streak=between(d-.046-.003*cos(y*93),.0053)*smooth(.146,.083,y)*smooth(.026,.08,y);
  const color=bone.clone().lerp(cold,.48*folds+.31*(1-k)+.31*wash);
  color.lerp(soot,min(1,1.19*dark+.94*mouth+.81*streak+.72*wash*wash));
  bend(x,y,z,color,(.58+.37*max(0,k))*(.962+.083*rng()))
 });
 for(const s of sides){
  const x0=s*.041,y0=.142+s*.0019,h=s<0?.0107:.0149;
  const lid=(u,t)=>{
   const k=2*u-1,x=x0+.026*k;
   const y=y0+.0041*s*k+sqrt(max(.0001,1-k*k))*(t>.5?(2*t-1)*h:(2*t-1)*.011);
   return [x,y,profile(x,y)+.0024+.0023*(1-k*k)]
  };
  part(0x050609,voids);
  b.grid(coarse?10:24,coarse?4:8,(u,t)=>bend(...lid(u,t),t<.2?0x171316:0x040509),false);
  for(const up of [0,1]){
   const edge=Array.from({length:coarse?7:19},(_,j)=>lid(j/(coarse?6:18),up));
   part(up?0x3c3431:0x67675e).path(edge,t=>.0004+(.0008+.001*up)*sin(pi*t),coarse?3:5)
  }
  const eye=lid(.48,.56);
  b.part('eyes',0x342824,voids).oval(eye[0],eye[1],eye[2]+.0007,.0082,.009,.0022,null,coarse?6:11,coarse?4:7);
  b.part('eyes',0xc2cbba,glint).oval(eye[0]+.0008,eye[1]+.0014,eye[2]+.003,.0021,.0024,.0014,null,6,4);
  if(!coarse){
   b.part('eyes',0x15191a).oval(eye[0]-.001,eye[1]-.001,eye[2]+.0023,.0048,.0059,.001,null,8,5);
   for(let j=0;j<3;j++){
    const length=.044+.054*rng(),x=x0+s*(j-1)*.0084;
    const points=Array.from({length:16},(_,i)=>{
     const f=i/15,Y=y0-.009-f*length,X=x+.002*cos(f*6+j*2.3)+.001*cos(13*f)*s;
     return [X,Y,profile(X,Y)+.00084]
    });
    part(j===1?0x1a1716:0x433d35).path(points,t=>(.00124+.00083*(j===1))*(1-t*.94),4,0,1,null,(x,y,z)=>bend(x,y,z))
   }
  }
  const x=s*.0094;
  part(0x141414,voids).oval(x,.093,profile(x,.093)+.0005,.0042,.00234,.0014,[.24,-s*.32,.27*s],7,5)
 }
 // Mouth deforms with the jaw. Avoid a flat, circular opening in profile.
 const mouth=(u,t)=>{
  const a=u*TAU,s=sin(a),q=cos(a),r=t;
  const x=(.023-.007*q)*s*r+.004*q*r;
  const y=.046+(.023+.005*s)*q*r-.0053*s*r;
  return [x,y,profile(x,y)+.0028+.003*(1-t)]
 };
 part(ink,voids);
 b.grid(coarse?16:34,coarse?4:8,(u,t)=>bend(...mouth(u,t),t>.91?0x352625:0x030506));
 if(!coarse){
  const line=Array.from({length:41},(_,i)=>mouth(i/40,1));
  part(0x503631,knuckle).path(line,t=>.0013+sin(9*pi*t)**2*.0008,5,0,1,null,(x,y,z)=>bend(x,y,z));
  for(let j=-2;j<=2;j++){
   const x=.004+j*.0058,y=.069-.0014*j*j;
   part(0x766f5e).oval(x,y,profile(x,y)+.0043,.0027,.0035+.001*rng(),.0011,[.27,-.03*j,.032*j],6,4)
  }
  const tears=[[-.022,.25,-.004,.172],[-.017,.212,-.062,.179],[.052,.221,.034,.167],
   [.043,.2,.072,.189],[.077,.162,.081,.105],[-.075,.128,-.068,.092],[-.068,.094,-.044,.058]];
  for(const [x0,y0,x1,y1] of tears){
   const points=Array.from({length:17},(_,j)=>{
    const t=j/16,x=lerp(x0,x1,t)+(rng()-.5)*.0029,y=lerp(y0,y1,t);
    return [x,y,profile(x,y)+.0007]
   });
   part(0x302c28).path(points,t=>.0002+.00056*(1-t),3,0,1,null,(x,y,z)=>bend(x,y,z))
  }
 }
 // One exposure trails the jaw. A lip fragment, broken enamel and the film
 // perforations carry the same physical offset as the missing frames.
 const ghost=(color,kind=emulsion)=>b.part('echoJaw',color,kind);
 const ghostAt=(x,y,z=.003)=>[x,y-.057,profile(x,y)+z-.102];
 const trail=[];
 for(let i=0;i<=17;i++){
  const f=i/17,x=-.043+.046*f,y=.061-.049*sin(f*1.64);
  trail.push(ghostAt(x,y,.007))
 }
 ghost(0x433b33).path(trail,t=>.001+.0042*sin(pi*t),coarse?3:5,0,1.4,[0,0,1]);
 if(!coarse){
  for(let j=0;j<5;j++){
   const f=.32+j*.123,x=-.043+.046*f,y=.061-.049*sin(f*1.64);
   ghost(0x999078).box(...ghostAt(x,y+.0044,.009),.0038,.0066,.0018,[.19,.13,.68-.7*f])
  }
  for(let i=0;i<8;i++){
   const y=.185-i*.0137,x=-.078-.003*cos(i*.7);
   part(0x282720,voids).grid(4,2,(u,t)=>{
    const X=x+.0063*(u-.5)-.00072*t,Y=y+.0086*(t-.5);
    bend(X,Y,profile(X,Y)+.00092,undefined,.74+.23*u)
   },false)
  }
 }
 const hair=0x111316;
 part(hair,lock).oval(.001,.17,.022,.126,capped?.107:.141,.137,null,coarse?12:25,coarse?7:14);
 const count=coarse?15:close?59:32,top=capped?.259:.289;
 const rear=coarse?13:36;
 for(let j=0;j<rear;j++){
  const a=pi*(.421+1.16*(j+.32*rng())/rear),X=sin(a),Z=cos(a),k=rng(),length=(capped?.039:.084)+.116*k;
  const w=coarse?.013:.0075;
  const shade=[0x141618,0x19191b,0x101215,0x1d1e20][j%4];
  part(shade,lock).path([
   [.006*X,top-.012,.026],[X*.075,top-.01,.021+Z*.088],
   [X*.126,.209,.016+Z*.145],[X*.132,.133,.011+Z*.148],
   [X*(.13+.009*k),.042,.006+Z*.151],[X*(.115+.018*k),.015-length*.38,Z*.154],
   [X*(.118+.019*k)+.011*sin(16*k),.014-length,Z*.157+.013*cos(j)]
  ],t=>w*(.78+.12*k)*(1-t**4)+.0003,coarse?3:4,coarse?6:9,2.9,[X,0,Z])
 }
 for(let i=0;i<count;i++){
  const s=i%2?1:-1,r=rng(),loose=i%11===1;
  const root=s*(.006+.037*r),side=loose?s*(.046+.032*r):s*(.083+.049*r);
  const endY=.067-.221*rng(),front=.164-.043*r+(loose?.039:0);
  const w=(coarse?.009:.0034)*(.55+.61*rng());
  part(i%5?hair:0x282527,lock).path([
   [root*.3,top-.013,.011],[root,top,.079],[side*.59,.254,.139-.017*r],
   [side*.89,.212,loose?.188:.171-.025*r],[side,.157,front],
   [side+.007*cos(i*3.4),.124-.026*r,front+.007],
   [side+.011*sin(i),.018+.41*endY,front+.011*cos(i*2.9)],
   [side+.023*sin(i+.7),endY-.045-.04*r,front-.009]],
   f=>w*(1-f*f)+.00014,coarse?3:4,coarse?6:close?20:13,loose?1.12:1.57,[0,0,1])
 }
}

function wardrobe(b,extra,role){
 const low=b.far,cap=role==='guard',copy=role==='double',rand=random(41209);
 const n=extra?8:low?11:18;
 const fabric=cap?0x1e272c:copy?0x1b2226:0x20282a;
 const panel=cap?0x2c3435:0x2c3232;
 const top=(color,kind)=>b.part('coat',color,kind);
 const rows=[
  [-.329,.255,.193,-.047],[-.297,.256,.196,-.042],[-.188,.239,.176,-.031],[-.074,.213,.152,-.015],
  [.024,.197,.14,-.007],[.078,.19,.138,-.003],[.108,.184,.125,.002],[.133,.188,.13,.002],
  [.155,.181,.132,.001],[.19,.178,.137,.002],[.212,.183,.131,0],[.236,.184,.133,0],
  [.309,.195,.149,0],[.401,.221,.155,-.006],[.474,.223,.145,-.01],[.542,.213,.127,-.004],
  [.568,.165,.117,.003],[.596,.098,.095,.023],[.613,.072,.073,.038]
 ];
 // Independent vented tails, weighted to the approaching knee. The centre
 // opening is wider at the hem so each leg can enter swing without clipping.
 for(const s of sides){
  const profile=low?rows.filter((r,k)=>k%2===0||k===17):rows;
  top(fabric).grid(n,profile.length-1,(u,t,i,j)=>{
   const a=u*pi,[y,w,d,z]=profile[j],vent=smooth(.018,-.323,y);
   const front=max(0,cos(a)),rip=sin(13*a+.44*sin(8*y)+s)*.0052+.0027*sin(25*a-6*y);
   const fold=rip*(.72+vent)+.009*sin(6*a+y*43+s)*exp(-sq((y-.163)/.097));
   const x=s*((w+fold)*sin(a)+vent*(.022+.027*front)*cos(a)**6);
   const Y=y+vent*(.098*front**4+.022*sin(a*3+s)+s*.014)+.013*sin(3*a+2*y)*smooth(.026,.23,y);
   const Z=z+(d+fold)*cos(a)+.011*front;
   const occlusion=.862+.092*sin(13*a+.44*sin(8*y)+s)+.086*sin(6*a+y*43+s);
   b.point(x,Y,Z,undefined,occlusion*(1-.19*vent), 'thigh'+s,.64*vent)
  },false,s<0);
 }
 top(ink).lathe([[.471,.116,.109],[.508,.146,.116],[.607,.118,.113,.021],[.654,.072,.084,.026],[.691,.072,.079,.034]],n+5);
 top(panel).lathe([[.504,.126,.119],[.53,.138,.128],[.607,.154,.141,.023],[.649,.137,.125,.028],[.641,.11,.107,.028]],n+6,(x,y,z,a)=>{
  b.point(x,y-.078*(max(0,cos(a))**5)+.012*sin(a),z,undefined,.75+.175*sin(7*a))
 });
 for(const s of sides){
  const seam=[[.119*s,.61,.102],[.169*s,.541,.104],[.125*s,.486,.143],[.132*s,.464,.133],[.026*s,.332,.164]];
  top(0x37403d).path(seam,low?.009:.006,low?3:5,0,1.48,[0,0,1]);
  top(panel).grid(low?3:7,low?4:10,(u,t)=>{
   const y=.586-.299*t,x=s*(.129*(1-t)+.009*t+u*(.043+.012*sin(pi*t)));
   const z=(.128+.035*t+.018*sin(pi*t))*sqrt(max(.01,1-sq(x/.23)))+.019*(1-u)*sin(pi*t);
   b.point(x,y,z,undefined,.83+.17*u)
  },false,s>0);
  if(!extra){
   top(ash).path([[s*.1,.571,-.106],[s*.19,.524,-.079],[s*.206,.472,-.065],[s*.192,.41,-.105]],.005,4,6);
   top(ash).path([[s*.167,.426,-.12],[s*.092,.384,-.156],[0,.372,-.164]],.006,4);
   top(ink).path([[s*.154,.19,.088],[s*.122,.092,.116],[s*.09,.044,.136]],.008,5);
   top(panel).path([[s*.16,.195,.083],[s*.129,.092,.114],[s*.094,.048,.133]],.005,4);
   if(!low){
    // Bias-cut pocket welts, a shoulder panel and a partly abraded seam.
    top(0x343b39).path([[s*.155,.196,.089],[s*.13,.115,.114],[s*.087,.049,.14]],.0034,4,5,1.64,[0,0,1]);
    top(0x3c4240).path([[0,.359,-.162],[s*.092,.369,-.153],[s*.17,.407,-.119]],.003,4,7);
    top(0x121719).path([[s*.103,.338,.153],[s*.153,.373,.128],[s*.184,.417,.099]],.003,4,6);
    for(let i=0;i<5;i++){
     const u=i/5;
     top(0x4b4b40).box(s*(.104+u*.049),.342+.047*u,.154-.027*u,.004,.002,.001,[.12,.04,.4*s])
    }
   }
  }
 }
 if(!extra){
  top(ink).path([[0,.492,.142],[0,.372,.165],[0,.307,.16],[0,.186,.15],[0,.036,.145],[0,-.017,.15]],.007,4);
  if(!cap)for(let i=0;i<4;i++){
   const z=[.164,.165,.146,.142][i];
   top(0x42443d,metal).oval(.014,.415-i*.113,z,.008,.008,.004,null,6,4)
  }
  if(!cap&&!copy){
   // A torn red film-club lanyard; only the clip remains.
   top(scarlet).path([[-.076,.636,.093],[-.136,.53,.137],[-.113,.39,.158],[-.036,.306,.179],[.032,.282,.181]],.0035,4,8,3.1,[0,0,1]);
   top(0x703b31).path([[.089,.624,.117],[.143,.502,.141],[.104,.412,.161],[.087,.362,.16]],.0032,4,5,3.3,[0,0,1]);
   top(copper,metal).box(.036,.272,.183,.018,.021,.005,[.03,0,.32]);
   top(0x514738,metal).box(.042,.257,.184,.012,.015,.004,[.04,0,.32]);
   for(let j=0;j<4;j++)top(scarlet).path([[.084+j*.0025,.364,.159],[.083+j*.003,.351-.013*rand(),.166]],.00073,3)
  }
 }
 top(ash).lathe([[-.116,.126,.092],[-.047,.178,.123],[.058,.18,.126],[.086,.165,.114]],n);
 for(const s of sides){
  const leg=(part,col,rows,phase)=>b.part(part+s,col).lathe(rows,n,(x,y,z,a,i)=>{
   const crease=sin(a*4+phase+y*23)*.0038+.0017*sin(a*9+phase+i*.76);
   b.point(x+sin(a)*crease,y+.008*cos(a+phase),z+cos(a)*crease,undefined,.87+.134*sin(a*4+i*.69))
  });
  leg('thigh',0x212829,[
   [-.506,.028,.043],[-.486,.064,.074],[-.458,.071,.079],[-.422,.073,.086,.005],[-.39,.071,.083],
   [-.361,.072,.079],[-.301,.08,.092],[-.216,.082,.102],[-.125,.091,.112],[-.024,.096,.117],[.039,.086,.096]
  ],s);
  leg('knee',0x24292a,[
   [-.444,.054,.061],[-.422,.069,.07],[-.394,.067,.073],[-.369,.059,.062],[-.33,.062,.067],
   [-.282,.064,.071,-.009],[-.216,.068,.072,-.013],[-.159,.072,.075,-.012],[-.083,.066,.068,-.01],
   [-.051,.071,.081],[-.016,.075,.083],[.014,.071,.074],[.044,.04,.042]
  ],-s);
  const boot=(color,mat)=>b.part('boot'+s,color,mat);
  boot(0x111518).lathe([
   [-.083,.054,.145,.06],[-.078,.061,.152,.06],[-.062,.064,.154,.06],[-.056,.06,.151,.06]
  ],n);
  boot(0x282524).lathe([
   [-.057,.061,.15,.061],[-.049,.062,.153,.059],[-.031,.062,.143,.052],[-.018,.06,.131,.04],
   [.001,.058,.104,.021],[.028,.057,.083,.005],[.059,.059,.076],[.092,.061,.068]
  ],n,(x,y,z,a,j)=>b.point(x*(1+.063*cos(a)),y+.013*smooth(.149,.211,z),z,j===1?0x483f36:undefined));
  if(!low){
   for(let i=0;i<4;i++){
    const y=.027-i*.011,z=.093+i*.017;
    boot(0x665b4a).path([[-.036,y,z-.014],[0,y+.005,z],[.036,y-.005,z-.005]],.0021,4,5)
   }
   boot(0x352e28).box(0,-.055,-.069,.061,.032,.025);
   b.part('knee'+s,0x313634).path([[s*.065,-.06,.006],[s*.071,-.16,-.013],[s*.067,-.235,-.014],[s*.061,-.373,.002]],.002,4,7)
  }
  const sleeve=(k,color,rows)=>b.part(k+s,color).lathe(rows,n,(x,y,z,a,j)=>{
   const f=.0051*sin(5*a+8*y+s)+.003*sin(11*a-4*y)+.0037*sin(2*a+81*y+s)+.0027*cos(4*a-56*y);
   b.point(x+f*sin(a),y+.014*cos(a*2+j*.28+s)+.009*sin(5*a+j*.67),z+f*cos(a),undefined,.85+.11*cos(a*4-j*.32))
  });
  sleeve('arm',fabric,[
   [-.421,.048,.052],[-.399,.068,.075],[-.379,.073,.073],[-.352,.067,.074],[-.326,.071,.079],
   [-.305,.069,.074],[-.262,.068,.08],[-.207,.072,.083],[-.125,.075,.091],[-.049,.084,.092],
   [-.006,.083,.087],[.028,.07,.078],[.05,.05,.057],[.063,.011,.012]
  ]);
  sleeve('elbow',fabric,[
   [-.431,.051,.05],[-.418,.061,.061],[-.394,.057,.06],[-.363,.067,.07],[-.348,.065,.068],
   [-.312,.062,.068],[-.24,.065,.072],[-.183,.064,.076],[-.132,.071,.079],[-.082,.073,.076],
   [-.059,.064,.069],[-.021,.075,.077],[.009,.072,.074],[.036,.057,.054],[.049,.015,.014]
  ]);
  b.part('elbow'+s,ash).lathe([[-.434,.055,.053],[-.426,.062,.062],[-.399,.061,.064],[-.395,.059,.062]],n);
  if(!low){
   b.part('elbow'+s,0x574c3c,metal).oval(.061*s,-.41,0,.003,.01,.01,null,6,4);
   b.part('arm'+s,panel).path([[s*.035,.042,.042],[s*.081,-.03,.031],[s*.076,-.154,.018],[s*.066,-.304,.009]],.0036,4,7)
  }
  const fingers=(col=skin)=>b.part('hand'+s,col,knuckle);
  fingers().lathe([[-.104,.026,.015],[-.089,.039,.017],[-.069,.044,.021],[-.044,.041,.024],[-.016,.032,.027],[.014,.031,.026],[.044,.036,.029]],low?7:13);
  if(extra)continue;
  for(let j=0;j<4;j++){
   const x=s*(j-1.5)*.019,L=[.092,.108,.103,.086][j];
   const bend=.008+.021*(j%3)*.5,r=.0091-.0004*j;
   const pts=[[x,-.077,.001],[x*1.12,-.097,.003],[x*1.19,-.078-L*.55,bend*.43],
     [x*1.24,-.079-L*.83,bend],[x*1.14,-.077-L,bend+.014]];
   fingers().path(pts,t=>r*(1.1-.35*t)*(.98+.088*cos(t*15)),low?4:7,low?4:9);
   if(!low){
    const [X,Y,Z]=pts[4];
    fingers(0x343532).oval(X,Y+.007,Z-.009,.0054,.011,.003,[.62,.06,.04],6,4);
    fingers(0x60564a).path([[x,-.086,-.016],[x*.72,-.061,-.023],[x*.38,-.016,-.025]],.0019,4,5)
   }
  }
  fingers().path([[-s*.026,-.034,-.004],[-s*.045,-.052,.002],[-s*.054,-.087,.014],[-s*.052,-.111,.033]],t=>.014*(1-t*.48),low?4:7,low?3:8)
 }
}

const down=v(0,-1,0);
let contactMaterial;
const plane=new T.PlaneGeometry(1,1).rotateX(-pi/2);
function contact(parent){
 if(!contactMaterial){
  const w=48,texels=new Uint8Array(w*w*4);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,dist=sq((x+.5-w/2)/(w/2))+sq((y+.5-w/2)/(w/2));
   texels[i+3]=Math.round(198*max(0,1-dist)**3)
  }
  const texture=new T.DataTexture(texels,w,w);texture.needsUpdate=true;
  texture.magFilter=texture.minFilter=T.LinearFilter;
  contactMaterial=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false})
 }
 const mark=new T.Mesh(plane,contactMaterial);parent.add(mark);return mark
}
function mouth(nodes,t,reach){
 const {jaw,eyes,echoJaw}=nodes;
 // The gaze responds ahead of the neck. The displaced jaw responds late.
 const late=sat(reach)*.5+.5*(.5+.5*sin((t-.25)*2.19));
 echoJaw.position.set(-.003*late,.057-.014*late,.105+.007*late);
 echoJaw.rotation.set(.09+.102*late,.037,.045*sin(t*2.03));
 eyes.position.x=.0032*Math.tanh(sin(t*1.41+.39)*3.4);
 eyes.position.y=.0007*cos(t*1.45);
 const open=sat(reach),breath=.48+.52*sin(t*2.19+.14*sin(t*1.09));
 jaw.rotation.x=.038+.21*open+.028*breath;
 jaw.position.y=.057-.009*breath-.021*open;
 jaw.position.z=.102-.006*open
}
export function actor(scene,extra=false,role='visitor'){
 const root=new T.Group();scene.add(root);
 const r=rig(root,false),b=r.nodes,{body,head,coat:upper}=b;
 const build=m=>{wardrobe(m,extra,role);portrait(m,extra,role==='guard')};
 if(extra)meshLayer(root,r,'visitor / shadow',build,true,false);
 else{
  const lod=new T.LOD();
  const make=low=>meshLayer(null,r,'visitor / '+role+(low?' / distance':' / close'),build,low,false);
  lod.addLevel(make(false),0);lod.addLevel(make(true),6.22,.127);root.add(lod)
 }
 const limbs=sides.map(sign=>({
  sign,thigh:b['thigh'+sign],knee:b['knee'+sign],boot:b['boot'+sign],
  arm:b['arm'+sign],elbow:b['elbow'+sign],hand:b['hand'+sign],
  goal:v(),shade:extra?null:contact(root)
 }));
 const axis=v(),pole=v(),kneeAt=v(),shinQ=new T.Quaternion(),sole=new T.Quaternion(),rotation=new T.Euler();
 let phase=.172,pace=0,running=0,freeze=0,lastX,lastZ;
 function pose(t,dt=0,speed=0,watch=false,reach=0){
  const step=min(.15,max(0,dt)),rate=abs(speed),push=sat(reach);
  const x=root.position.x,z=root.position.z,dx=x-lastX,dz=z-lastZ;
  const delta=Math.hypot(dx,dz),scale=root.scale.z||1;
  lastX=x;lastZ=z;
  const advance=delta>1e-7&&delta<.84?(dx*sin(root.rotation.y)+dz*cos(root.rotation.y))/scale:speed*step/scale;
  const locked=watch?1:0;
  const blend=1-exp(-12*step);
  pace=lerp(pace,sat(rate*1.83),blend);running=lerp(running,smooth(1.72,3.92,rate),blend);
  freeze=step?lerp(freeze,locked,1-exp(-9.9*step)):locked;
  const stride=1.254+1.035*running,stance=.574-.226*running;
  phase=(phase+advance/stride+2)%1;
  const theta=TAU*phase,breath=sin(t*1.81+.15*sin(t*.93));
  const shift=.024*pace*sin(theta+.14)+.005*breath;
  const floor=-root.position.y/root.scale.y+.0006;
  let height=.999-.027*pace-.04*running-.018*push+.006*breath;
  // Solve both ankles first. Cap pelvis height before extending the knees
  // so a planted boot cannot be pulled off the floor at the end of a step.
  for(const l of limbs){
   const s=l.sign,u=(phase+(s<0?.512:0))%1;
   const transit=sat((u-stance)/(1-stance)),f=sin(pi*transit)**2;
   const y=(.093+.127*running)*f*pace;
   const reachZ=stride*(stance*.5-u+smooth(0,1,transit));
   const ahead=lerp(.052*s,reachZ,pace);
   l.goal.set(s*.113,.083+y,ahead);
   l.tip=(.214+.295*running)*sin(TAU*transit)*f*pace;
   const span=sq(s*.011-shift)+sq(ahead);
   height=min(height,.012+l.goal.y+sqrt(max(0,sq(.922)-span)));
   if(l.shade){
    const amt=1-sat(y/.264);
    l.shade.position.set(l.goal.x+.009*s,floor+.003,ahead+.061);
    l.shade.scale.set(.319*amt,1,.57*amt);l.shade.rotation.y=.124*s
   }
  }
  body.position.set(shift,height+floor,0);
  const lead=pace*sin(theta+.18),search=sin(t*.77+.43*sin(.49*t));
  upper.rotation.set(.091+.206*running+.093*push+.014*breath,-.162*lead+.023*search,
   -.052+.03*lead+.019*breath,'YXZ');
  const lag=sin(theta-.37+.21*sin(theta))*pace;
  head.rotation.set(-upper.rotation.x+.016+.031*lag-.033*push,-upper.rotation.y*.81+.048*search,
   .124+.318*freeze+.046*sin(t*1.316)+.093*lag,'YXZ');
  mouth(b,t,push);
  for(const l of limbs){
   const {sign:s,arm,elbow,hand,thigh,knee,boot,goal}=l;
   const from=thigh.position;
   axis.copy(goal);axis.x-=shift;axis.y-=height;axis.sub(from);
   const dist=axis.length(),along=(sq(.469)+dist*dist-sq(.454))/(2*dist);
   axis.normalize();pole.set(s*.091,0,1);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
   kneeAt.copy(axis).multiplyScalar(along).addScaledVector(pole,sqrt(max(0,sq(.469)-along*along)));
   thigh.quaternion.setFromUnitVectors(down,kneeAt.normalize());kneeAt.multiplyScalar(.469);
   shinQ.setFromUnitVectors(down,axis.multiplyScalar(dist).sub(kneeAt).normalize());
   knee.quaternion.copy(thigh.quaternion).invert().multiply(shinQ);
   sole.setFromEuler(rotation.set(l.tip,s*.124,0,'YXZ'));
   boot.quaternion.copy(shinQ).invert().multiply(sole);
   // Recover the two arms at slightly different times. The lamp holds the
   // legs still while a wrist and the jaw can finish their previous motion.
   const catchUp=sin(theta+(s<0?-.34:.077)+.13*sin(theta*2))*s*pace;
   const take=push*(s<0?1:.55)+(s<0?.114:-.043)*freeze;
   arm.rotation.set(.046+(.51+.31*running)*catchUp-1.28*take,.069*s+.045*search,
    s*(.094+.057*pace+.144*take)+.048+.018*breath,'ZXY');
   elbow.rotation.set(-.208-.56*pace-.39*running-.214*take+.085*catchUp-(s<0?.31:.026)*freeze,.021*s,-s*.054);
   hand.rotation.set(.143+.094*sin(1.71*t+s)-.34*take,.91*s+.18*catchUp+.047*search+.29*freeze,.099*s+.037*breath+.21*freeze)
  }
 }
 pose(0,0);root.visible=false;return {root,head,upper,limbs,pose}
}
export function mask(head,closeup=false){
 const r=rig(head,true);
 meshLayer(head,r,'visitor / '+(closeup?'lens':'bunk'),m=>portrait(m,false,false,closeup),false,true);
 return (t,reach=0)=>mouth(r.nodes,t,reach)
}
export function lunge(renderer){
 const room=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.015,5);
 const root=new T.Group(),head=new T.Group();room.add(root);root.add(head);
 head.position.set(0,-.125,-.12);
 const emote=mask(head,true);
 const collar=new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshPhongMaterial({color:ash}));
 collar.position.set(0,-.362,-.113);collar.scale.set(.312,.216,.169);root.add(collar);
 const torch=new T.PointLight(0xd9e8e1,.35,1.35,1.6),rim=new T.PointLight(0xac523b,.42,1.7,1.8);
 room.add(torch,rim,new T.AmbientLight(0x6f7c7b,.43));
 return (t,f)=>{
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  const reach=smooth(0,.32,f),release=smooth(.79,1,f);
  root.position.set(.159*(1-reach)-.017*sin(f*7.4),-.013+.009*sin(f*9.1),-.389-1.23*(1-reach)-.47*release);
  root.rotation.set(-.047+.031*cos(f*8),.142*cos(f*6),.28-.5*f+.039*sin(f*7.2));
  torch.position.set(-.18,-.08,.04);rim.position.set(.22,.15,-.36);
  emote(t,reach);const previous=renderer.autoClear;
  renderer.autoClear=false;renderer.clearDepth();
  try{renderer.render(room,cam)}finally{renderer.autoClear=previous}
 }
}
