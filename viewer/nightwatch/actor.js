import * as T from 'three';
const set=(parent,a,x,y,z)=>{parent.add(a);a.position.set(x,y,z);return a};
const group=(...p)=>set(p[0],new T.Group(),...p.slice(1));
const cloth=new T.MeshPhongMaterial({color:0x121919,specular:0x161916,shininess:13});
const fray=new T.MeshPhongMaterial({color:0x28302d,specular:0x222421,shininess:13});
const pale=new T.MeshPhongMaterial({color:0x867662,specular:0x171712,shininess:22});
const black=new T.MeshBasicMaterial({color:0x020203}), eye=new T.MeshBasicMaterial({color:0xc3c7ab});
const ball=new T.SphereGeometry(1,16,13);
function ell(p,m,x,y,z,w,h,d){const o=set(p,new T.Mesh(ball,m),x,y,z);o.scale.set(w,h,d);return o}
function shape(p,m,x,y,z,profile,depth=.72,n=24){
 const points=[],idx=[];
 profile.forEach(([dy,r,shift=0],row)=>{
 for(let i=0;i<n;i++){
 const a=i/n*Math.PI*2,t=r*(1+.046*Math.sin(a*7+row*.38)+.025*Math.sin(a*13+row*.16));
 points.push(t*Math.cos(a),dy,t*depth*Math.sin(a)+shift);
 if(row){const j=(row-1)*n+i,k=(row-1)*n+(i+1)%n;idx.push(j,j+n,k,k,j+n,k+n)}
 }});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals();
 return set(p,new T.Mesh(g,m),x,y,z)
}
export function actor(scene,extra=false){
 const root=group(scene,0,0,0),body=group(root,0,1.07,0),upper=group(body,0,0,0);
 shape(upper,cloth,0,0,0,[[-.38,.31,-.08],[-.32,.307,-.06],[0,.228],[.18,.19],[.35,.233],[.56,.274],[.63,.22],[.71,.084],[.72,.01]],.71);
 const head=group(upper,0,.68,.041);
 ell(head,cloth,0,.134,0,.165,.219,.181);
 ell(head,black,0,.126,.075,.148,.193,.149);
 ell(head,pale,0,.109,.106,.111,.16,.125);
 ell(head,black,0,.058,.226,.036,.039,.01);
 ell(head,pale,0,.12,.222,.019,.036,.023);
 for(let i=-7;i<=7;i++){
 const x=i*.016,y=.145+Math.sin(i*2.8)*.031;
 const lock=ell(head,black,x,y+.064,.22-Math.abs(x)*.51,.015,i%4===0?.145:.109,.025);
 lock.rotation.z=-.14;
 }
 for(const s of [-1,1]){
 ell(head,black,.05*s,.139,.217,.043,.029,.014);
 if(!extra)ell(head,eye,.05*s,.134,.232,.008,.006,.004);
 }
 const limbs=[];
 for(const sign of [-1,1]){
 const thigh=group(body,sign*.116,-.04,0),knee=group(thigh,0,-.484,0);
 shape(thigh,cloth,0,0,0,[[-.55,.082],[-.46,.103],[-.33,.1],[-.1,.116],[.04,.122]],.98,14);
 shape(knee,fray,0,0,0,[[-.43,.081],[-.4,.094],[-.23,.081],[-.12,.098],[0,.094],[.05,.077]],.98,14);
 ell(knee,black,0,-.427,.067,.093,.084,.174);
 const arm=group(upper,sign*.249,.55,0),elbow=group(arm,0,-.415,0);
 ell(arm,cloth,0,-.158,0,.09,.273,.099);
 shape(elbow,cloth,0,0,0,[[-.477,.07],[-.4,.077],[-.38,.071],[-.16,.075],[0,.09],[.09,.03]],.97,12);
 ell(elbow,pale,0,-.505,0,.048,.096,.057);
 if(!extra)for(let f=0;f<5;f++){const d=ell(elbow,pale,sign*(f-2)*.017,-.609,.003,.009,.09-.008*Math.abs(f-2),.014);d.rotation.x=-.32}
 limbs.push({sign,thigh,knee,arm,elbow});
 }
 let phase=0;root.visible=false;
 return {root,pose(t,dt,speed,watch,reach=0){
 phase+=speed*dt*3.65;
 let f=Math.min(1,speed*.42);
 body.position.y=1.05+.043*f*Math.abs(Math.sin(phase));
 upper.rotation.x=.11+.28*f;
 head.rotation.set(-.12-.21*f,.07*Math.sin(t),watch?.51:.19*Math.sin(t*2.1)+.12);
 for(const {sign:s,thigh,knee,arm,elbow} of limbs){
 const swing=s*Math.sin(phase);
 thigh.rotation.x=-swing*.71*f;knee.rotation.x=.06+Math.max(0,-s*Math.cos(phase))*.98*f;
 arm.rotation.z=s*(.12+.06*Math.sin(phase+.4)+.26*reach);
 arm.rotation.x=.13+swing*.76*f-reach*1.17;
 elbow.rotation.x=-.18-f*.73-.29*reach;
 }}}
}
