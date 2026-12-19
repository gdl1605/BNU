import * as T from 'three';
import {subdivide} from './subdivide.js';
import {updateNormals} from './surfaceNormals.js';
import {finishSkin} from './skin.js';
import {coat} from './mud.js';
const {sin,cos,PI,abs}=Math;
const {damp,smoothstep:smooth}=T.MathUtils;
const V=T.Vector3;
const spots=[
  [-1.13,3.73,.06,.204,.14,.227],[-1.21,3.57,.12,.077,.113,.151],[-.95,3.56,.03,.037,.045,.14],
  [.99,3.29,.03,.184,.145,.21],[1.16,3.22,.063,.108,.164,.15],[1.18,3.58,.04,.062,.051,.17],
  [.129,3.421,.22,.211,.12,.211],[.237,3.32,.392,.109,.127,.101],
  [-.52,2.457,.50,.251,.255,.28],[-.655,2.24,.499,.128,.189,.19],[-.296,2.336,.688,.077,.07,.083],
  [.563,2.017,.721,.298,.243,.353],[.468,1.847,.859,.11,.269,.253],[.254,2.041,.877,.057,.071,.137],
  [-.626,1.312,.998,.4,.332,.352],[-.34,1.221,1.09,.267,.166,.169],[-.439,1.603,1.039,.109,.103,.208],
  [-.089,1.069,1.133,.075,.062,.109],[.05,1.246,1.155,.032,.052,.101],
  [.806,.93,.677,.362,.284,.281],[.71,1.232,.899,.093,.069,.123],
  [-.668,.194,.282,.259,.184,.163],[.608,.221,.25,.194,.115,.257],
  [-1.283,1.751,.239,.185,.181,.151],[1.24,1.721,.296,.179,.151,.113],
  [-.872,3.72,-.351,.225,.202,.177],[1.14,3.49,-.271,.273,.182,.224],
  [-.182,3.114,-.488,.275,.256,.188],[-.225,2.951,-.566,.103,.242,.181],
  [.49,2.344,-.571,.358,.341,.235],[.26,2.00,-.875,.12,.172,.126],[.136,2.222,-.827,.045,.056,.062],
  [-.757,1.936,-.685,.31,.241,.225],[-.446,1.748,-.948,.241,.275,.239],[-.481,1.474,-1.012,.081,.198,.187],
  [.13,1.266,-1.01,.312,.273,.158],[.77,1.129,-.769,.314,.223,.187],
  [-.841,.908,-.591,.275,.305,.28],[-.611,.261,-.295,.212,.203,.145],[.484,.193,-.295,.123,.144,.147]
];

// Build head, torso, waved hand and feet as one continuous surface.
function makeBody() {
  const points=[],faces=[];
  const pt=(...v)=>points.push(v)-1;
  function ring(n,point) {
    return Array.from({length:n},(_,i)=>point(sin(i*2*PI/n),cos(i*2*PI/n)));
  }
  function link(top,bottom,side=1,port=false) {
    for(let i=0;i<top.length;i++){
      if(port&&i%12>=4&&i%12<8)continue;
      const j=(i+1)%top.length;
      const face=[top[i],bottom[i],bottom[j],top[j]];
      faces.push(side===1?face:face.reverse());
    }
    return bottom;
  }
  const profile=[
    [3.477,.11,.12,.05],[3.459,.291,.291,.061],[3.4,.44,.421,.07],
    [3.289,.573,.529,.082],[3.19,.631,.601,.083],[3.10,.658,.641,.081],
    [3.015,.682,.674,.078],[2.934,.696,.699,.073],[2.85,.707,.731,.069],
    [2.738,.738,.772,.059],[2.68,.75,.799,.044],[2.605,.767,.795,.031],
    [2.51,.79,.789,.017],[2.413,.818,.807,.008],
    [2.315,.865,.846,.003],[2.189,.923,.889,.001],[2.056,1.016,.955,0],
    [1.912,1.093,1.015,.01],[1.753,1.146,1.062,.017],
    [1.594,1.182,1.099,.025],[1.355,1.205,1.11,.037],[1.127,1.195,1.086,.04],
    [.922,1.151,1.025,.046],[.759,1.087,.954,.039],[.609,1.003,.854,.029],
    [.497,.93,.726,.018]];
  const torso=profile.map(([y,w,d,z])=>ring(24,(a,b)=>pt(a*w,y,z+d*b,0)));
  faces.push(torso[0]);
  for(let i=1;i<torso.length;i++)link(torso[i-1],torso[i],1,i>14&&i<=18);
  const bridge=[pt(0,.293,-.44,0),pt(0,.236,0,0),pt(0,.293,.44,0)];
  for(const s of [-1,1]){
    const rim=(j,k)=>torso[14+j][(24+s*k)%24];
    let a=[rim(2,4),rim(1,4),rim(0,4),rim(0,5),rim(0,6),rim(0,7),rim(0,8),
      rim(1,8),rim(2,8),rim(3,8),rim(4,8),rim(4,7),rim(4,6),rim(4,5),rim(4,4),rim(3,4)];
    for(const [x,y,w,h,d,weight,z] of [
      [1.004,2.019,.082,.231,.311,.06,.018],[1.107,1.943,.103,.194,.268,.34,.039],
      [1.196,1.847,.136,.175,.233,.7,.056],[1.303,1.744,.14,.149,.217,1,.072],
      [1.394,1.657,.13,.12,.2,1,.077],[1.477,1.58,.114,.101,.172,1,.098],
      [1.533,1.535,.081,.066,.123,1,.114],[1.562,1.511,.034,.036,.068,1,.116]
    ])a=link(a,ring(16,(u,v)=>{
      const thumb=.19*Math.exp(-(((x-1.42)/.056)**2+(v/.43)**2))*Math.max(0,u);
      const fingers=.024*cos(8*v)*smooth(x,1.44,1.558);
      return pt(s*(x+w*u+thumb*.95+fingers),y+h*u+.48*thumb-fingers,z+d*v,weight);
    }),s);
    faces.push(s===1?a.reverse():a);
    const half=Array.from({length:13},(_,i)=>torso.at(-1)[(24+s*i)%24]).concat(bridge);
    let b=half.map((_,k)=>half[(k+2)%16]);
    for(const [x,y,w,d] of [
      [.569,.311,.362,.517],[.573,.257,.343,.396],[.576,.155,.335,.366],
      [.576,.046,.336,.369],[.576,.006,.325,.354],[.576,0,.274,.298]
    ])b=link(b,ring(16,(u,v)=>pt(s*(x+u*w),y,.019+d*v,0)),s);
    faces.push(s===1?b.reverse():b);
  }
  const mesh=subdivide(points,faces),xyz=[],rest=[],color=[],idx=[],arms=[[],[]];
  const edges=mesh.points.map(()=>new Set());
  for (const f of mesh.faces)for(let j=0;j<4;j++){
    const a=f[j],b=f[(j+1)%4];edges[a].add(b);edges[b].add(a);
  }
  for(let pass=0;pass<7;pass++) {
    mesh.points=mesh.points.map((p,k)=>{
      const f=.77*(1-smooth(abs(p[1]-1.91),.17,.46))*smooth(abs(p[0]),.7,1)*(1-smooth(p[3],.42,.8));
      if(!f)return p;
      const next=[...p];
      for(const j of edges[k])for(let i=0;i<4;i++)next[i]+=f*(mesh.points[j][i]-p[i])/edges[k].size;
      return next;
    });
  }
  const c=new T.Color(0xffdf52);
  for(const [i,[x,y,z,w]] of mesh.points.entries()){
    const u=(abs(x)-.415)/.156,v=(y-3.017)/.181+.194*u;
    const r=u*u+v*v,bulge=z>.2?.069*Math.max(0,1-r*.79)**1.78:0;
    xyz.push(x+Math.sign(x)*.48*bulge,y+.22*bulge,z+.89*bulge);
    rest.push(x,y,z,0);
    const shade=(1-.22*(1-smooth(y,0,.33)))*(1-(z>0?.14:0)*Math.exp(-((r-1)**2)/.42));
    color.push(c.r*shade,c.g*shade,c.b*shade);
    if(w>.001)arms[x<0?0:1].push([i,w]);
  }
  for(const [a,b,c,d] of mesh.faces)idx.push(a,b,d,b,c,d);
  const g=new T.BufferGeometry();
  g.setIndex(idx);
  for(const [n,a,size] of [['position',xyz,3],['rest',rest,4],['color',color,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,size));
  g.computeVertexNormals();
  g.boundingSphere=new T.Sphere(new V(0,1.82,0),2.69);
  return {g,xyz,arms};
}

function earShape(){
  const profile=[
    [0,-.324,0xffe15c],[.23,-.31,0xffdf58],[.415,-.224,0xffda48],[.54,-.104,0xffdb4c],
    [.587,.04,0xffda4c],[.588,.112,0xffe863],[.572,.173,0xffed86],
    [.534,.187,0xffdc54],[.497,.148,0xf5b844],[.449,.049,0xe8a743],
    [.368,-.028,0xeda94b],[.228,-.092,0xf7b954],[0,-.103,0xffc465]];
  const g=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),64);
  g.rotateX(Math.PI/2);
  const colors=[];
  for(let i=0;i<g.attributes.position.count;i++) {
    const c=new T.Color(profile[i%profile.length][2]);
    colors.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return g;
}
function makeTail(){
  const curve=new T.CatmullRomCurve3([
    new V(0,.48,-.556),new V(.45,.319,-1.04),new V(1.05,.233,-1.08),
    new V(1.4,.30,-.868),new V(1.763,.527,-.624),new V(1.982,.504,-.501)
  ]);
  const g=new T.TubeGeometry(curve,60,1,12,false);
  const p=g.attributes.position,v=new V();
  for(let i=0;i<=60;i++){
    const c=curve.getPointAt(i/60),r=(.10-.07*i/60)*(i===60?.04:1);
    for(let j=0;j<=12;j++){
      const k=i*13+j;
      v.fromBufferAttribute(p,k).sub(c).multiplyScalar(r).add(c);
      p.setXYZ(k,v.x,v.y,v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}
export function createMouse(){
  const root=new T.Group(),sway=new T.Group();
  root.add(sway);
  const {g,xyz,arms}=makeBody();
  const skin=new T.MeshStandardMaterial({roughness:.62,vertexColors:true});
  const body=new T.Mesh(g,skin);
  sway.add(body);
  const earMat=new T.MeshStandardMaterial({roughness:.64,vertexColors:true,side:T.DoubleSide});
  const ears=[-1,1].map(s=>{
    const mesh=new T.Mesh(earShape(),earMat);
    mesh.position.set(s*.872,3.438,-.081);
    mesh.rotation.y=s*.28;
    sway.add(mesh);
    return mesh;
  });
  const tail=new T.Mesh(makeTail(),new T.MeshStandardMaterial({color:0xffda4d,roughness:.61}));
  sway.add(tail);
  const bath=coat(root,[skin,earMat],spots);
  const expression=finishSkin(skin,'mouse');
  const contact=[new V(),new V()];
  const origins=[new V(-.975,2,.009),new V(.975,2,.009)],v=new V(),rot=new T.Euler(0,0,0,'ZXY');
  let response=0,face=0,lean=0;
  function animate(t,dt,hit,happy,look) {
    response=damp(response,hit?1:0,12,dt);
    face=damp(face,hit&&hit.y>2.65?1:0,12,dt);
    lean=damp(lean,hit?T.MathUtils.clamp(hit.x,-1,1):0,8,dt);
    const jump=happy?abs(sin(t*6))*.158:0;
    sway.position.y=jump;
    sway.rotation.z=.01*sin(t*1.88)+.034*lean;
    sway.rotation.x=-.044-response*.018;
    sway.scale.y=1+.006*sin(t*2.3)+response*.007*cos(t*14);
    tail.rotation.y=.087*sin(t*3.6)+.075*response*sin(t*11);
    tail.rotation.x=.067*cos(t*2.5);
    sway.updateWorldMatrix(true,false);
    for(const [i,s] of [[0,-1],[1,1]]){
      ears[i].rotation.y=s*(.29+.049*sin(t*3.8)+response*.18*sin(t*14+i));
      ears[i].rotation.x=.061*sin(t*2.7)+.143*face;
      const raise=happy?1.69+.18*sin(t*9+s):i===0?1.43+.169*sin(t*4.3)-.61*response:.075*sin(t*2.72)+.76*response;
      rot.set(-.154*raise,0,s*raise,'ZXY');
      const origin=origins[i];
      for (const [k,w] of arms[i]) {
        const j=k*3;
        v.fromArray(xyz,j).sub(origin).applyEuler(rot).add(origin);
        g.attributes.position.setXYZ(k,xyz[j]+(v.x-xyz[j])*w,xyz[j+1]+(v.y-xyz[j+1])*w,xyz[j+2]+(v.z-xyz[j+2])*w);
      }
      contact[i].set(s*.576,.094,0).applyMatrix4(sway.matrixWorld);
    }
    g.attributes.position.needsUpdate=true;updateNormals(g);
    const blink=Math.max(0,1-abs((t+.07)%3.9-3.46)*8);
    expression(look,Math.max(blink,face),happy?.84:response*(.25+.125*sin(t*7)));
  }
  return {root,bath,contact,animate,reset(){lean=response=face=0;bath.reset();}};
}
