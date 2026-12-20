import {T,v,pi,cap,rand,mat,lit,group} from './cinema-kit.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const {sin,cos,abs,max,min}=Math;
function sweep(rows,n=10){
 const xyz=[],ix=[];
 rows.forEach(([y,a,b,z=0,x=0],j)=>{
  for(let i=0;i<n;i++){
   const t=2*pi*i/n;
   xyz.push(x+a*sin(t),y,z+b*cos(t));
   if(j){
    const u=(j-1)*n+i,w=(j-1)*n+(i+1)%n;
    ix.push(u,w,u+n,w,w+n,u+n)
   }
  }
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(ix);g.computeVertexNormals();return g
}
function jacket(){
 const forms=[sweep([[0,.147,.102],[.134,.171,.122],[.26,.149,.116],[.387,.181,.126],[.45,.223,.124],[.488,.198,.115],[.52,.106,.087],[.546,.08,.071]],12),
  sweep([[.481,.088,.073],[.567,.07,.062],[.609,.052,.052]],8)];
 for(const s of [-1,1]){
  forms.push(sweep([[.154,.062,.074,.093,s*.249],[.27,.072,.077,.006,s*.234],[.404,.073,.069,0,s*.205],[.474,.056,.063,.003,s*.181],[.49,.04,.043,0,s*.163]],7));
  forms.push(sweep([[.073,.051,.053,.334,s*.147],[.117,.061,.077,.274,s*.182],[.168,.07,.105,.154,s*.224],[.205,.054,.057,.078,s*.243]],7));
  forms.push(sweep([[.361,.014,.012,.122,s*.042],[.422,.041,.02,.128,s*.071],[.509,.03,.018,.089,s*.091]],5))
 }
 return mergeGeometries(forms)
}
function lap(){
 const pieces=[];
 for(const s of [-1,1]){
  const x=s*.11;
  pieces.push(sweep([[0,.07,.064],[.08,.086,.079],[.318,.076,.066],[.411,.073,.062],[.456,.034,.025]],7)
   .rotateX(pi/2).translate(x,.541,-.02));
  pieces.push(sweep([[.055,.052,.057,.424,x],[.277,.063,.071,.413,x],[.442,.062,.068,.386,x],[.541,.071,.089,.365,x],[.59,.047,.049,.361,x]],7));
  pieces.push(sweep([[.003,.059,.135,.496,x],[.036,.064,.138,.499,x],[.079,.055,.099,.463,x],[.114,.048,.056,.423,x]],7))
 }
 return mergeGeometries(pieces)
}
function grips(){
 const pieces=[sweep([[.872,.062,.068,-.012],[.987,.054,.065,.046],[1.074,.042,.057,.168],[1.117,.043,.081,.216],[1.132,.029,.056,.224]],7)];
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.0195;
  const g=new T.TubeGeometry(new T.CatmullRomCurve3([
   v(x,1.108,.27),v(x,1.11,.318),v(x,1.094,.361),v(x,1.067,.374),v(x,1.031+abs(j-1.6)*.013,.374)
  ]),6,.0093,5,false);
  g.deleteAttribute('uv');pieces.push(g)
 }
 return mergeGeometries(pieces)
}
function face(){
 const f=sweep([[-.125,.028,.041,.042],[-.103,.066,.083,.012],[-.074,.086,.095,.006],[-.018,.099,.112,0],
  [.014,.102,.103],[.067,.108,.119,-.006],[.112,.093,.104,-.009],[.146,.052,.061,-.009],[.155,.001,.001]],14);
 const nose=sweep([[-.058,.007,.009,.105],[-.037,.018,.013,.115],[.027,.009,.008,.102]],5);
 const hair=sweep([[-.078,.081,.062,-.059],[-.026,.104,.077,-.052],[.033,.113,.091,-.038],[.071,.116,.119,-.014],[.128,.097,.112,-.014],[.157,.05,.06,-.008],[.164,.001,.001]],12);
 const ears=[-1,1].map(s=>sweep([[-.063,.006,.009,.001,.097*s],[-.026,.018,.023,-.004,s*.105],[.016,.016,.017,-.006,s*.104],[.028,.004,.009,0,s*.094]],6));
 const head=mergeGeometries([f,nose,hair,...ears]),pos=head.attributes.position,tints=[];
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  const hollow=Math.exp(-(((abs(x)-.042)/.028)**2+(y/.023)**2));
  const d=i>=f.attributes.position.count+nose.attributes.position.count?.184:
   max(.08,.58+.47*max(0,z/.11)-.8*hollow);
  tints.push(d*.79,d,d*.928)
 }
 head.setAttribute('color',new T.Float32BufferAttribute(tints,3));return head
}
// Both camera passes share these instances. Heads rotate independently;
// only the film (and the last sanity threshold) reveals the displaced row.
export function audience(scene,seats){
 const roots=group(scene);
 const bodies=new T.InstancedMesh(jacket(),mat(0x2b3332,{specular:0x121b1b}),seats.length);
 const legs=new T.InstancedMesh(lap(),mat(0x181e21,{specular:0x101114}),seats.length);
 const hands=new T.InstancedMesh(grips(),mat(0x58605b,{specular:0x141813}),seats.length);
 hands.count=0;
 const heads=new T.InstancedMesh(face(),mat(0x394443,{vertexColors:true,specular:0x161b18,shininess:13}),seats.length);
 const eyes=new T.InstancedMesh(new T.SphereGeometry(1,5,4),lit(0xe3cc93),2*seats.length);
 const pose=new T.Object3D(),spot=v();
 roots.add(bodies,heads,eyes,legs,hands);
 for(const m of [heads,eyes]){
  m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 const people=seats.map(([x,z],i)=>{
  const h=.939+.127*rand(),tilt=(rand()-.5)*.29;
  pose.position.set(x,.483,z-.019);pose.rotation.set(-.081,pi,tilt*.28);
  pose.scale.set(h,h,h);pose.updateMatrix();bodies.setMatrixAt(i,pose.matrix);
  legs.setMatrixAt(i,eyeMatrix.makeRotationY(pi).setPosition(x,0,z));
  if(z<6.4&&(i%3===0||i%7===2)){
   const side=i%2?1:-1;
   hands.setMatrixAt(hands.count++,eyeMatrix.makeTranslation(x+side*.201,0,z))
  }
  bodies.setColorAt(i,new T.Color().setHSL(.035+.63*rand(),.17,.39+rand()*.31));
  return {x,z,h,tilt,offset:7*rand(),start:rand()*.68+.18}
 });
 let prev=-1,was=null;
 return {
  root:roots,
  pose(g,t){
   // Advance the audience at film speed. Avoid touching 198 matrices
   // between exposures, especially when nobody is looking through the DV.
   const present=g.film&&!g.leave||g.san<=25&&g.stage>=1&&g.stage<4;
   if(!present){prev=-1;return}
   if(was===g&&t>=prev&&t-prev<1/30)return;
   prev=t;was=g;
   const corrupted=(100-g.san)/100;
   for(let i=0;i<people.length;i++){
    const {x,z,h,tilt,start,offset}=people[i];
    const u=cap((g.timer-start)/.81),look=u*u*(3-2*u),turn=g.stage<=1?.18:1;
    const ripple=cap(turn*look+corrupted*.62);
    const dir=Math.atan2(g.player.x-x,g.player.z-z);
    const a=pi+Math.atan2(sin(dir-pi),cos(dir-pi))*ripple;
    const y=.485+.673*h+.003*sin(t*1.93+offset);
    pose.position.set(x+tilt*.096,y,z-.053+.013*cos(a));pose.rotation.set(.134-.22*ripple,a,tilt,'YXZ');
    pose.scale.set(h*(.925+.073*cos(offset*4)),h*(1+.048*sin(offset*2)),h);pose.updateMatrix();heads.setMatrixAt(i,pose.matrix);
    for(const side of [-1,1]){
     spot.set(.042*side,.006,.108).applyMatrix4(pose.matrix);
     const k=(i%3===1&&side===1||i%5===0&&side===-1)?.124:.86+.17*sin(offset);
     eyes.setMatrixAt(2*i+Number(side===1),eyeMatrix.makeScale(.0054*k,.0031*k,.0056*k).setPosition(spot))
    }
   }
   eyes.visible=g.stage>=2||g.san<=50;
   hands.visible=g.stage>=2&&g.film;
   heads.instanceMatrix.needsUpdate=eyes.instanceMatrix.needsUpdate=true
  }
 }
}
const eyeMatrix=new T.Matrix4();
