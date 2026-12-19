import * as T from 'three';
import {subdivide} from './subdivide.js';
import {coat} from './mud.js';
import {updateNormals} from './surfaceNormals.js';

const {sin, cos, PI, abs, exp, sqrt, max, min}=Math;
const {smoothstep:smooth,clamp,damp}=T.MathUtils;
const V=T.Vector3;
const neckY=2.13, neckZ=1.139, turn=.451;

// Build smooth closed surfaces from profile curves. The last channel follows
// the same subdivision weights as the vertices and supplies a paint mask.
function cage() {
  const vertices=[], faces=[];
  const point=(...p)=>vertices.push(p)-1;
  function ring(n, sample) {
    return Array.from({length:n},(_,i)=>sample(sin(2*PI*i/n),cos(2*PI*i/n),i));
  }
  function join(a,b,side=1,skip=()=>false) {
    for(let i=0;i<a.length;i++){
      if(skip(i))continue;
      const j=(i+1)%a.length, face=[a[i],b[i],b[j],a[j]];
      faces.push(side===1?face:face.reverse());
    }
    return b;
  }
  function cap(a,side=1) { faces.push(side===1?a.slice().reverse():a); }
  function build(paint,steps=2) {
    const mesh=subdivide(vertices,faces,steps);
    const position=[], colors=[], index=[], color=new T.Color();
    for(const p of mesh.points){
      paint(p,color);
      position.push(p[0],p[1],p[2]);color.toArray(colors,colors.length);
    }
    for(const [a,b,c,d] of mesh.faces)index.push(a,b,d,b,c,d);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(position,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(index);g.computeVertexNormals();
    return g;
  }
  return {point,ring,join,cap,build};
}

// The spine starts at the rump and turns upright through the neck. Pairs of
// dorsal and ventral landmarks define the silhouette in side view.
function sculpt() {
  const {point,ring,join,cap,build}=cage();
  const shape=[
    [.114,1.437,-1.8,1.146,-1.8],[.382,1.718,-1.755,.891,-1.755],
    [.609,1.912,-1.663,.756,-1.654],[.744,2.011,-1.486,.689,-1.48],
    [.84,2.074,-1.28,.637,-1.276],[.878,2.106,-1.089,.605,-1.04],
    [.901,2.122,-.833,.557,-.816],[.91,2.14,-.54,.523,-.55],
    [.922,2.151,-.23,.49,-.255],[.942,2.16,.014,.489,.049],
    [.939,2.184,.179,.516,.362],[.926,2.207,.267,.557,.655],
    [.914,2.266,.355,.619,.896],[.891,2.344,.41,.698,1.145],
    [.858,2.433,.45,.81,1.343],[.82,2.523,.47,.948,1.512],
    [.78,2.598,.48,1.102,1.641],[.74,2.66,.487,1.32,1.744],
    [.711,2.718,.501,1.545,1.791],[.682,2.773,.514,1.724,1.802],
    [.666,2.817,.531,1.893,1.815],[.656,2.866,.552,2.024,1.833],
    [.652,2.921,.577,2.121,1.843],[.651,2.978,.601,2.214,1.845],
    [.648,3.041,.639,2.325,1.846],[.642,3.108,.682,2.437,1.843],
    [.626,3.179,.734,2.561,1.832],[.598,3.252,.805,2.665,1.815],
    [.565,3.314,.898,2.78,1.797],[.524,3.371,1.001,2.899,1.764],
    [.462,3.417,1.127,3.022,1.709],[.39,3.434,1.25,3.132,1.651],
    [.305,3.416,1.352,3.227,1.585],[.195,3.375,1.45,3.283,1.519],
    [.079,3.341,1.493,3.313,1.523]
  ];
  const trunk=shape.map(([w,top,back,low,front])=>ring(24,(s,c)=>
    point(w*s,(top+low+(top-low)*c)/2,(front+back-(front-back)*c)/2,0)));
  cap(trunk[0],-1);
  for(let i=1;i<trunk.length;i++){
    join(trunk[i-1],trunk[i],1,k=>(i>2&&i<=6 || i>11&&i<=15)&&(k>=7&&k<11||k>=13&&k<17));
  }
  cap(trunk.at(-1));
  for(const sign of [-1,1])for(const front of [true,false]) {
    const start=front?11:2, z0=front?1.108:-1.248, x0=front?.534:.511;
    const rim=(i,k)=>trunk[start+i][(24+sign*k)%24];
    let loop=[rim(4,9),rim(4,8),rim(4,7),rim(3,7),rim(2,7),rim(1,7),rim(0,7),
      rim(0,8),rim(0,9),rim(0,10),rim(0,11),rim(1,11),rim(2,11),rim(3,11),rim(4,11),rim(4,10)];
    const limb=(x,y,z,toe=0)=>point(sign*(x0+x),y,z0+z,toe);
    for(const [w,y,h,up,forward,step] of [
      [.319,.795,.364,.284,.036,.016],[.293,.676,.314,.115,.015,.013],
      [.266,.526,.268,.004,.017,front?.021:-.069],
      [.239,.349,.231,0,.015,front?.047:-.083],
      [.237,.197,.222,0,.022,front?.073:-.067]
    ])loop=join(loop,ring(16,(s,c)=>limb(.011+w*s,y+up*s+forward*c,step+h*c)),sign);
    const offset=front?.075:-.065;
    for(const [w,y,z,dy,dz,ink] of [
      [.247,.121,.031,.102,.22,.016],[.257,.116,.117,.146,.124,.15],
      [.264,.127,.171,.142,.032,.72]
    ])loop=join(loop,ring(16,(s,c)=>limb(w*s,y+dy*c,offset+z+dz*c,ink)),sign);
    const a=limb(-.083,.128,offset+.195,.87),b=limb(.083,.128,offset+.195,.87);
    const toes=[[loop[14],loop[15],a,loop[9],loop[10],loop[11],loop[12],loop[13]],
      [loop[0],loop[1],b,loop[7],loop[8],loop[9],a,loop[15]],
      [loop[2],loop[3],loop[4],loop[5],loop[6],loop[7],b,loop[1]]];
    for(let j=-1;j<=1;j++){
      let toe=toes[j+1];
      for(const [r,z] of [[1,.213],[1,.294],[.87,.37],[.57,.416],[.22,.437]]){
        toe=join(toe,ring(8,(s,c)=>limb(j*.168+r*.104*s,.13+.154*c*r,offset+z-(j?.034:0),1)),sign);
      }
      cap(toe,sign);
    }
  }
  const butter=new T.Color(0xf5d365),cream=new T.Color(0xffe7c0),brown=new T.Color(0x685433);
  return build((p,color)=>{
    const [x,y,z,toe]=p, ax=abs(x);
    p[1]=max(.002,y);
    const sphere=smooth(y,2.59,3.085);
    if(sphere>0) {
      const k=1+(.647/Math.hypot(x,y-2.806,z-1.15)-1)*sphere;
      p[0]*=k;p[1]=2.806+(y-2.806)*k;p[2]=1.15+(z-1.15)*k;
    }
    color.copy(butter);
    let shade=1;
    if(y<1.94){
      const bib=(1-smooth(y,1.22,1.76))*(1-smooth(ax,.268,.594))*smooth(z,.98,1.66);
      const belly=(1-smooth(y,.62,.95))*(1-smooth(ax,.24,.641));
      color.lerp(cream,.77*max(bib,belly)*smooth(y,.319,.677));
      color.lerp(brown,smooth(toe,.015,.8));
      shade-=.248*(1-smooth(y,0,.149))+.316*(1-smooth(ax,.282,.602))*smooth(y,.16,.53)*(1-smooth(y,.71,1.09));
      shade-=.114*(1-smooth(y,.496,1.264))*(1-smooth(abs(z),.625,1.259));
      shade-=.105*exp(-(((y-1.82)/.164)**2))*smooth(z,1.33,1.747);
    }
    if (p[2]>1.237 && p[1]>1.78 && p[1]<3.127){
      // Pull the face to a regular curved surface for a flush inset smile.
      const alpha=smooth(p[2],1.237,1.52)*smooth(p[1],1.775,2.09)*(1-smooth(p[1],2.97,3.127));
      p[2]+=alpha*(surface(p[0],p[1])-p[2]);
      const brow=exp(-(((ax-.378)/.192)**2 + ((y-2.933)/.105)**2));
      p[2]+=.033*brow;
      shade-=.162*exp(-(((ax-.378)/.163)**2 + ((y-2.834)/.093)**2));
      const edge=min((y-floor(x))/slope(x),ceiling(x)-y,.388-ax);
      p[2]-=.118*smooth(edge,-.021,.062);
      shade-=.18*exp(-((edge/.027)**2));
    }
    shade-=.12*exp(-(((ax-.558)/.165)**2 + ((y-3.139)/.172)**2));
    color.multiplyScalar(shade);
  });
}

const surface=(x,y)=>1.15+sqrt(max(0,(.681-.035*smooth(y,2.62,3.05))**2-x*x-max(0,y-2.804)**2))-.05*min(0,y-2.6)**2;
const ceiling=x=>2.632+.118*x*x;
const floor=x=>2.074+2.47*x*x+8.95*x**4;
const slope=x=>Math.hypot(1,4.94*x+35.8*x**3);

function smile(parent) {
  const {point,ring,join,cap,build}=cage();
  const row=(x,y,depth,w)=>point(x,y,surface(x,y)+depth,w);
  // A softly bevelled dark lip, with the dental arches resting inside it.
  const wall=new T.BufferGeometry();
  const pos=[],rgb=[],faces=[];
  for(let j=0;j<=32;j++)for(let i=0;i<=80;i++){
    const x=.382*(i-40)/40;
    const top=ceiling(x)-.038*smooth(abs(x),.344,.382)**3;
    const bottom=min(floor(x),top);
    const y=bottom+(top-bottom)*j/32;
    const e=min((y-bottom)/slope(x),top-y,.382-abs(x));
    const d=smooth(e,0,.083), s=1-smooth(y,2.11,2.38);
    pos.push(x,y,surface(x,y)+.01-.079*d);
    rgb.push(.019-.014*d+.044*s,.003-.002*d+.004*s,.0021-.001*d+.005*s);
    if(i&&j){
      const n=pos.length/3-1;
      faces.push(n-82,n-81,n,n-82,n,n-1);
    }
  }
  wall.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  wall.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  wall.setIndex(faces);
  parent.add(new T.Mesh(wall,new T.MeshBasicMaterial({vertexColors:true})));

  function tooth(x0,x1,bottom,top,low){
    let a;
    for(const [u,r] of [[0,.78],[.09,1],[.91,1],[1,.78]]){
      const x=x0+u*(x1-x0);
      const ymin=bottom(x),ymax=top(x);
      const b=ring(12,(s,c)=>{
        const round=n=>Math.sign(n)*abs(n)**.58;
        const y=(ymax+ymin+(ymax-ymin)*r*round(c))/2;
        const z=-.058+.043*r*round(s);
        const shade=low?.82-.36*(abs(x)/.26)**2:.96-.51*smooth(y,2.557,2.641)-.33*(x/.324)**2;
        return row(x,y,z,shade);
      });
      if(a)join(a,b,-1);else cap(b);
      a=b;
    }
    cap(a,-1);
  }
  for(const s of [-1,1]){
    for(const [a,b,h] of [[0,.117,.094],[.117,.204,.089],[.206,.273,.081],[.274,.323,.048]])
      tooth(min(a*s,b*s),max(a*s,b*s),x=>ceiling(x)-h,x=>ceiling(x)+.018,false);
    for(const [a,b] of [[0,.115],[.118,.179],[.181,.224]]){
      const curve=x=>floor(x)+.049+.023*(1-smooth(abs(x),0,.131));
      tooth(min(a*s,b*s),max(a*s,b*s),curve,x=>curve(x)+.073,true);
    }
  }
  const teeth=build((p,c)=>c.setHex(0xfff8ed).multiplyScalar(p[3]),1);
  parent.add(new T.Mesh(teeth,new T.MeshStandardMaterial({vertexColors:true,roughness:.65,side:T.DoubleSide})));
}

function eyes(parent) {
  const {point,ring,join,cap,build}=cage();
  for(const s of [-1,1]){
    let a;
    for(let i=0;i<=14;i++){
      const t=(i-7)/7, x=.377*s+.163*t;
      const y=2.955-.054*t*t;
      const r=sqrt(max(.04,1-t*t));
      const b=ring(10,(u,v)=>point(x,y+.027*r*v,surface(x,y)+.022+.029*u*r,0));
      if(a)join(a,b,-1);else cap(b);
      a=b;
    }
    cap(a,-1);
  }
  parent.add(new T.Mesh(build((p,c)=>c.setHex(0x200d0d),1),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
}

function ear(sign) {
  const {point,ring,join,cap,build}=cage();
  let prev;
  // Each row spans the front and rear edge of the fold. It rises away from
  // the skull, rolls over the ridge, then falls back to a rounded tip.
  for(const [x,y,z,X,Y,Z,nx,ny,tone] of [
    [.191,3.193,.074,.32,3.017,-.175,-.038,.045,.154],
    [.312,3.307,.095,.476,3.014,-.253,-.056,.047,.17],
    [.397,3.472,.198,.617,3.138,-.319,-.057,.045,.204],
    [.452,3.549,.276,.756,3.254,-.299,-.037,.053,.36],
    [.509,3.566,.348,.911,3.288,-.212,.019,.053,.89],
    [.552,3.532,.386,.995,3.243,-.155,.052,.026,1],
    [.589,3.429,.41,1.018,3.172,-.109,.061,.009,1],
    [.636,3.238,.438,.978,3.016,-.026,.065,-.003,1],
    [.714,3.003,.434,.932,2.877,.093,.057,-.012,1],
    [.777,2.902,.401,.888,2.824,.177,.043,-.018,1],
    [.825,2.856,.352,.862,2.828,.227,.021,-.013,1]
  ]){
    const next=ring(16,(u,v)=>{
      const f=.5+.5*Math.sign(v)*abs(v)**.59;
      const a=Math.sign(u)*abs(u)**.75;
      return point(sign*(f*x+(1-f)*X+a*nx), f*y+(1-f)*Y+a*ny, f*z+(1-f)*Z, tone*(.76+.24*a));
    });
    if(prev)join(prev,next,sign);else cap(next,-sign);
    prev=next;
  }
  cap(prev,sign);
  return build((p,c)=>c.setHex(0xa38357).multiplyScalar(p[3]));
}

function tail() {
  const {point,ring,join,cap,build}=cage();
  let prev;
  for(const [y,z,r,dy,dz] of [
    [0,.08,.085,.09,.002],[.081,-.029,.136,.131,.029],[.153,-.217,.146,.129,.058],
    [.304,-.395,.143,.093,.104],[.506,-.489,.134,.033,.126],[.716,-.508,.118,-.02,.119],
    [.907,-.447,.105,-.056,.088],[1.035,-.321,.078,-.059,.054],
    [1.076,-.247,.038,-.026,.032],[1.086,-.215,.014,-.009,.013]
  ]){
    const next=ring(16,(a,b)=>point(a*r,y+b*dy,z+b*dz,0));
    if(prev)join(prev,next,-1);else cap(next,1);
    prev=next;
  }
  cap(prev,-1);
  return build(([x,y],c)=>c.setHex(0xf6d365).multiplyScalar(.73+.27*smooth(y,0,.28)));
}

const dogDrops=[
  [-.228,3.343,1.273,.215,.158,.229],[.046,3.339,1.34,.047,.042,.071],
  [.561,2.797,1.025,.183,.192,.178],[.632,2.57,1.114,.081,.151,.106],
  [-.64,2.733,1.116,.157,.202,.14],[-.598,2.95,1.152,.047,.064,.065],
  [.113,2.813,.56,.363,.367,.207],[.119,2.446,.488,.135,.221,.133],
  [-.403,2.47,.624,.074,.067,.107],[.306,2.424,.574,.055,.062,.074],
  [.899,3.193,1.033,.188,.184,.159],[.859,3.005,1.184,.083,.085,.092],
  [-.459,3.308,1.646,.125,.136,.106],[-.463,3.172,1.803,.055,.089,.084],
  [-.294,1.624,1.695,.297,.21,.192],[-.203,1.447,1.723,.117,.148,.132],
  [-.037,1.798,1.802,.069,.068,.086],[.203,1.726,1.77,.058,.053,.075],
  [.367,1.284,1.565,.228,.171,.214],[.257,1.161,1.593,.058,.119,.057],
  [.081,1.353,1.717,.049,.044,.077],[-.124,1.128,1.621,.055,.074,.081],
  [.729,1.693,1.125,.263,.226,.254],[.77,1.531,1.158,.122,.167,.113],
  [.844,1.45,.948,.07,.079,.067],[.81,.883,1.164,.197,.185,.164],
  [.739,.583,1.229,.072,.102,.115],[.702,.278,1.333,.149,.09,.147],
  [-.507,.671,1.423,.23,.247,.17],[-.52,.426,1.427,.061,.166,.092],
  [-.743,.891,1.357,.053,.067,.064],
  [.882,1.377,.263,.184,.316,.386],[.863,1.172,.013,.213,.186,.224],
  [.89,1.068,.303,.066,.153,.095],[.921,1.54,-.133,.091,.075,.086],
  [.88,1.774,.393,.086,.057,.101],[.907,1.252,.719,.075,.077,.059],
  [.763,1.72,-.911,.217,.288,.38],[.734,1.619,-1.197,.202,.237,.235],
  [.881,1.385,-.895,.074,.118,.095],[.892,1.423,-.622,.058,.069,.097],
  [.727,.921,-1.328,.259,.291,.279],[.697,.633,-1.419,.14,.142,.165],
  [.779,1.095,-1.094,.057,.069,.087],[.652,.352,-1.415,.086,.091,.119],
  [.098,2.136,-.431,.391,.193,.282],[.378,2.07,-.277,.158,.146,.172],
  [.208,2.105,.047,.097,.092,.094],[-.206,2.118,-.831,.074,.077,.087],
  [-.734,1.789,.619,.242,.273,.357],[-.861,1.615,.429,.145,.187,.263],
  [-.863,1.394,.502,.101,.172,.119],[-.911,1.356,.814,.055,.065,.092],
  [-.879,1.183,-.202,.216,.312,.405],[-.764,1.062,-.404,.19,.239,.245],
  [-.881,1.563,-.272,.077,.093,.073],[-.863,1.294,-.765,.077,.064,.093],
  [-.66,1.579,-1.287,.291,.291,.279],[-.451,1.64,-1.583,.213,.262,.186],
  [-.235,1.513,-1.706,.096,.215,.138],[-.089,1.656,-1.714,.055,.072,.061],
  [-.607,.754,-1.479,.18,.233,.188],[-.557,.524,-1.539,.133,.117,.142],
  [.315,1.152,-1.681,.303,.227,.204],[.456,1.001,-1.634,.165,.256,.132],
  [.17,.946,-1.617,.067,.069,.095],[.563,1.377,-1.597,.066,.054,.075],
  [.072,2.131,-2.057,.165,.169,.13],[-.08,2.312,-2.082,.092,.093,.101]
];

function bind(g) {
  const p=g.attributes.position;
  p.setUsage(T.DynamicDrawUsage);
  const rest=p.array.slice(), affected=[], point=new V(), v=new V();
  for(let i=0;i<p.count;i++){
    const w=smooth(p.getY(i),1.65,2.307)*smooth(p.getZ(i),.072,.723);
    if(w>0)affected.push([3*i,w]);
  }
  g.boundingSphere=new T.Sphere(new V(0,1.72,0),3.3);
  return (head)=>{
    head.updateMatrix();
    for(const [i,w] of affected){
      v.fromArray(rest,i);
      point.copy(v).sub(pivot).applyMatrix4(head.matrix);
      v.lerp(point,w).toArray(p.array,i);
    }
    p.needsUpdate=true;
    updateNormals(g);
  };
}
const pivot=new V(0,neckY,neckZ);

export function createDog() {
  const root=new T.Group(), torso=new T.Group(), head=new T.Group(), face=new T.Group();
  root.add(torso);torso.add(head);head.add(face);
  head.position.copy(pivot);face.position.copy(pivot).negate();
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.73,side:T.DoubleSide});
  const body=new T.Mesh(sculpt(),skin);
  torso.add(body);
  const deform=bind(body.geometry);
  smile(face);eyes(face);
  const ears=[-1,1].map(s=>{
    const g=ear(s).translate(-s*.347,-3.212,0);
    const flap=new T.Mesh(g,skin);
    flap.position.set(.347*s,3.212,neckZ);
    face.add(flap);
    return flap;
  });
  const wag=new T.Mesh(tail(),skin);
  wag.position.set(0,1.655,-1.551);
  torso.add(wag);
  head.rotation.y=turn;deform(head);
  const bath=coat(root,[skin],dogDrops);
  const shader=skin.onBeforeCompile;
  skin.onBeforeCompile=s=>{
    shader(s);
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 lit=mix(outgoingLight,diffuseColor.rgb*vec3(.91,.9,.865),.29);
      float sky=smoothstep(-.4,.99,normal.y);
      lit+=vec3(.16,.193,.164)*pow(1.-clamp(normal.z,0.,1.),3.)*(.07+.93*sky);
      lit+=vec3(.05,.065,.078)*pow(sky,6.);
      outgoingLight=lit;
      #include <opaque_fragment>
    `);
  };
  const feet=[[-.534,1.264],[.534,1.264],[-.511,-1.238],[.511,-1.238]];
  const contact=feet.map(()=>new V());
  let reaction=0,wet=0,side=0,cheer=0,phase=0;
  function animate(t,dt,hit,happy,look){
    reaction=damp(reaction,hit?1:0,hit?12:5,dt);
    wet=damp(wet,hit&&hit.y>2?1:0,9,dt);
    side=damp(side,hit?clamp(hit.x*1.3,-1,1):0,8,dt);
    cheer=damp(cheer,happy?1:0,9,dt);
    phase+=dt*(4.18+3*reaction+6*cheer);
    const jump=cheer*abs(sin(t*5.7));
    torso.position.y=jump*.231;
    torso.scale.y=1+.006*sin(t*2.82)+.012*reaction*cos(t*12)+.028*jump;
    torso.rotation.z=.04*jump*sin(t*5.7);
    const shake=(wet*.155+reaction*.037)*sin(t*17);
    head.rotation.set(-.079+.023*sin(t*2.1)-.12*wet-.064*cheer-.033*(look?.y||0),
      turn+.029*cos(t*1.79)+shake-.119*side+.068*(look?.x||0),
      .03*sin(t*1.72)+.103*side+.107*cheer*sin(t*6.1));
    for(let i=0;i<2;i++){
      const s=2*i-1;
      ears[i].rotation.z=s*(.028*sin(t*2.82-.37)+.211*jump+.132*reaction*(1+cos(t*16.55+s)));
      ears[i].rotation.y=s*(.039*sin(t*3.27)+.14*reaction*cos(t*17+s));
      ears[i].rotation.x=shake*.68-.041*jump;
    }
    wag.rotation.set(-.013+.048*sin(phase*2),-.211-.161*sin(phase),
      -.228-(.267+.139*reaction+.268*cheer)*sin(phase+.53));
    deform(head);
    torso.updateWorldMatrix(true,false);
    feet.forEach(([x,z],i)=>contact[i].set(x,.095,z).applyMatrix4(torso.matrixWorld));
  }
  function reset(){
    reaction=wet=side=phase=cheer=0;
    bath.reset();
  }
  return {root,bath,animate,contact,reset};
}
