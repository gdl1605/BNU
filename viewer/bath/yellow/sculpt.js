import * as T from 'three';
import {subdivide} from '../subdivide.js';
import {hugSection,hugHand} from './laugh.js';

// Rings run clockwise from the front when viewed from below. The last
// channels are attachment weights for the shoulder and hip, respectively.
function controlCage() {
  const points=[], faces=[];
  // Subdivide the folded and resting poses together to keep a single topology.
  const vertex=(x,y,z,arm,leg,hx=x,hy=y,hz=z)=>points.push([x,y,z,arm,leg,hx,hy,hz])-1;
  const loop=(n,sample)=>Array.from({length:n},(_,i)=>{
    const a=i*Math.PI*2/n;
    return sample(Math.sin(a), Math.cos(a), i);
  });
  function join(top,bottom,side=1,skip=()=>false) {
    for(let i=0;i<top.length;i++) {
      if(skip(i))continue;
      const j=(i+1)%top.length;
      const quad=[top[i],bottom[i],bottom[j],top[j]];
      faces.push(side>0?quad:quad.reverse());
    }
    return bottom;
  }

  // [height, half-width, half-depth, forward offset]. Allow for the small
  // contraction of the limit surface at the crown, chin and lower belly.
  const profile=[
    [4.263,.080,.080,.13],[4.238,.187,.190,.13],[4.18,.306,.298,.127],
    [4.10,.385,.379,.121],[4.025,.441,.439,.114],[3.96,.469,.481,.106],
    [3.90,.486,.515,.099],[3.84,.501,.548,.094],[3.78,.511,.574,.089],
    [3.71,.522,.607,.080],[3.65,.532,.630,.071],[3.59,.542,.639,.043],
    [3.52,.559,.638,.002],[3.43,.590,.623,-.052],[3.34,.638,.615,-.094],
    [3.25,.697,.634,-.107],
    [3.17,.758,.665,-.106],[3.02,.801,.741,-.086],[2.86,.824,.815,-.059],
    [2.68,.858,.896,-.018],[2.50,.898,.958,.019],
    [2.31,.945,.997,.046],[2.11,.977,1.022,.060],[1.91,.988,1.026,.068],
    [1.73,.979,.981,.073],[1.56,.942,.914,.072],[1.42,.876,.822,.072],
    [1.29,.812,.741,.071]
  ];
  const trunk=profile.map(([y,w,d,z])=>
    loop(24,(sx,cz)=>vertex(w*sx,y,z+d*cz,0,0)));
  faces.push(trunk[0]);
  const shoulder=16;
  for(let i=1;i<trunk.length;i++) {
    // Leave a four-by-four opening on either side for the arm roots.
    join(trunk[i-1],trunk[i],1,k=>i>shoulder && i<=shoulder+4 && k%12>=4 && k%12<8);
  }
  const base=trunk.at(-1);
  const crotch=[vertex(0,1.079,-.32,0,0),vertex(0,1.017,0,0,0),vertex(0,1.085,.395,0,0)];

  for(const s of [-1,1]) {
    const arm=(x,y,z,w=1,[hx,hy,hz]=hugHand(x,y,z))=>vertex(s*x,y,z,w,0,s*hx,hy,hz);
    const leg=(x,y,z,w=1)=>vertex(s*x,y,z,0,w);
    const rim=(row,k)=>trunk[shoulder+row][(s*k+24)%24];
    // Curve the square cutout upward under the shoulder. The inside of the
    // arm leaves the belly along this fold instead of cutting back into it.
    for(let k=5;k<=7;k++) {
      const v=points[rim(4,k)];
      v[0]=s*(k===6?.795:.783);
      v[1]=k===6?2.669:2.607;
      v[2]=.021+(6-k)*.211;
    }
    let ring=[rim(2,4),rim(1,4),rim(0,4),rim(0,5),rim(0,6),rim(0,7),rim(0,8),
      rim(1,8),rim(2,8),rim(3,8),rim(4,8),rim(4,7),rim(4,6),rim(4,5),rim(4,4),rim(3,4)];
    // Each slanted ring is perpendicular to the sweep of the upper arm.
    // Keep the inner edge tucked into the armpit before opening the gap.
    let section=0;
    for(const [x,y,z,w,h,d,weight] of [
      [.846,2.818,-.024,.112,.204,.294,.27],
      [.928,2.69,-.013,.146,.179,.272,.68],
      [1.001,2.55,.008,.164,.129,.249,.97],
      [1.076,2.389,.033,.174,.087,.238,1],
      [1.127,2.223,.075,.178,.049,.229,1],
      [1.149,2.059,.121,.178,.009,.215,1],
      [1.146,1.899,.175,.162,-.017,.192,1],
      [1.122,1.754,.221,.136,-.018,.158,1],
      [1.111,1.663,.251,.131,-.01,.150,1],
      [1.108,1.609,.273,.137,-.004,.146,1]
    ]) {
      const underarm=.105*T.MathUtils.smoothstep(y,2.23,2.775);
      ring=join(ring,loop(16,(a,b)=>arm(x+w*a+underarm*Math.max(0,-a)**3,
        y+h*a,z+d*b,weight,hugSection(section,a,b))),s);
      section++;
    }

    // Split a single cross-section into three tubes, sharing the two webs.
    // This keeps the palms and heels continuous with the fingers and toes.
    function digits(root,inner,outer,shape) {
      const loops=[
        [root[14],root[15],inner,root[9],root[10],root[11],root[12],root[13]],
        [root[0],root[1],outer,root[7],root[8],root[9],inner,root[15]],
        [root[2],root[3],root[4],root[5],root[6],root[7],outer,root[1]]
      ];
      for(let i=-1;i<=1;i++) {
        let tube=loops[i+1];
        for(const section of shape(i))tube=join(tube,loop(8,section),s);
        faces.push(s>0?tube.slice().reverse():tube);
      }
    }
    digits(ring,arm(1.062,1.517,.283),arm(1.155,1.52,.243),i=>{
      // An opposing thumb and two curled fingers.
      const thumb=i<0;
      const length=thumb?.153:i===0?.254:.272;
      return [0,.36,.72,.91,1].map((u,j)=>(a,b)=>{
        const r=[1.05,1,.96,.71,.32][j];
        const x=1.107+i*.082 - (thumb?.065:.102)*u*u;
        const z=.279-i*(.037+.032*u)+(thumb?.039:.02)*u;
        return arm(x+.061*r*a+.018*r*b,1.557-u*length-(i===0?.016:0)-.037*r*a*u,
          z+.089*r*b-.026*r*a);
      });
    });

    // Divide the bottom of the pear along a shared bridge between the legs.
    const half=Array.from({length:13},(_,i)=>base[(24+s*i)%24]).concat(crotch);
    ring=half.map((_,k)=>half[(k+2)%16]);
    for(const [x,y,z,w,d,weight] of [
      [.455,1.175,.038,.364,.558,.18],
      [.471,1.046,-.015,.340,.400,.55],
      [.493,.919,-.071,.307,.344,.90],
      [.532,.746,-.126,.250,.285,1],
      [.553,.571,-.165,.188,.226,1],
      [.566,.418,-.181,.148,.179,1],
      [.59,.289,-.172,.121,.151,1]
    ]) {
      const innerDrop=.163*(1-weight);
      ring=join(ring,loop(16,(a,b)=>leg(x+w*a,y-innerDrop*Math.max(-a,0)**2,z+d*b,weight)),s);
    }
    // Start with a vertical shin and roll it forward into a flat, splayed foot.
    const ca=Math.cos(.49), sa=Math.sin(.49);
    const foot=(x,y,z)=>leg(.591+ca*x+sa*z,y,-.175-sa*x+ca*z);
    for(const [w,y,z,dy,dz] of [
      [.136,.198,.004,.041,.170],
      [.179,.121,.026,.125,.206],
      [.223,.113,.171,.119,.08],
      [.245,.113,.246,.11,.028]
    ]) {
      ring=join(ring,loop(16,(a,b)=>foot(a*w,y+dy*b,z+dz*b)),s);
    }
    digits(ring,foot(-.079,.093,.318),foot(.079,.093,.318),i=>{
      const length=i===0?.304:.25;
      return [0,.37,.73,.925,1].map((u,j)=>(a,b)=>{
        const r=[1.08,1,1,.71,.32][j];
        const x=i*(.146+.013*u)+a*r*.099;
        return foot(x,.097+.111*r*b,.29+u*length);
      });
    });
  }
  return {points,faces};
}

export function sculpt() {
  const cage=controlCage();
  const {points,faces}=subdivide(cage.points,cage.faces);
  const pos=[], rest=[], indices=[], limbs=[], colors=[];
  const {smoothstep:smooth}=T.MathUtils;
  const yellow=new T.Color(0xffce2e);
  const cocoa=new T.Color(0x774a25), caramel=new T.Color(0x905727), c=new T.Color();
  for(const [a,b,c,d] of faces) indices.push(a,b,d,b,c,d);
  for(const [i,[x,y,z,arm,leg,hx,hy,hz]] of points.entries()) {
    const limb=arm+leg;
    const ax=Math.abs(x);
    let dx=0, dy=0, dz=0;
    let shade=1;
    // A shallow corneal dome with a soft fold just above the rim. Keep
    // undistorted surface coordinates to map the iris and lids onto it.
    if(y>3.64 && z>.14) {
      const u=(ax-.295)/.112, v=(y-3.947)/.125+.285*u;
      const r=Math.sqrt(u*u+v*v);
      const bulge=.048*Math.max(0,1-r*r*.84)**1.6 +
        .012*smooth(v,-.4,.8)*Math.exp(-(((r-1.11)/.22)**2));
      dx=Math.sign(x)*.50*bulge;
      dy=.28*bulge;
      dz=.81*bulge;
      shade-=.15*Math.exp(-(((r-.94)/.35)**2));
    }
    // Keep the pads tangent to the pedestal instead of clipping the toes.
    if(y<.06)dy=(.06-y)**2/.325;
    pos.push(x+dx,y+dy,z+dz);
    rest.push(x,y,z,arm-leg);
    c.copy(yellow);
    if(arm>0) {
      c.lerp(cocoa,1-smooth(y,1.56,1.93));
      shade-=.20*arm*(1-smooth(ax,.93,1.19))*smooth(y,1.45,1.84);
    } else if(leg>0) {
      c.lerp(caramel,1-smooth(y,.175,.42));
      shade-=.27*leg*(1-smooth(ax,.15,.55))*smooth(y,.45,1.11);
      shade-=.37*(1-smooth(y,.01,.115));
    }
    shade-=.33*(1-arm)*Math.exp(-(((ax-.96)/.24)**2+(z/.4)**2+((y-2.19)/.63)**2));
    c.multiplyScalar(shade).toArray(colors,3*i);
    if(limb>0)limbs.push({i,side:x>0?1:0,arm,leg,hx,hy,hz});
  }
  const geometry=new T.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('rest',new T.Float32BufferAttribute(rest,4));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  geometry.attributes.normal.setUsage(T.DynamicDrawUsage);
  geometry.boundingSphere=new T.Sphere(new T.Vector3(0,2.14,0),3.4);
  return {geometry,limbs};
}
