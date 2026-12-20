import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {student} from './cast.js';

// The rider and cycle share a right-handed metric frame, +Z towards the
// handlebars. Route progress, the two wheels and the transmission all use
// one travelled distance. No independent tick can slip under a slow frame.
const {sin,cos,PI,sqrt,asin}=Math,TAU=2*PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const up=V(0,1,0),down=V(0,-1,0),sides=[-1,1];
const tyre=.329,rearZ=-.512,frontZ=.561,crankLen=.168,pitch=.0127;
const teeth=44,cog=20,chainCount=104,ring=teeth*pitch/TAU,sprocket=cog*pitch/TAU;
const delta=ring-sprocket;
// Two parallel external tangents and their unequal wrap angles; solve
// chainstay length so the closed loop accepts an even number of links.
let stay=.45;
for(let i=0;i<4;i++){
 const a=asin(delta/stay),L=sqrt(stay*stay-delta*delta);
 stay+=(chainCount*pitch-(2*L+PI*(ring+sprocket)+2*a*delta))/(2*cos(a))
}
const crankZ=rearZ+stay,alpha=asin(delta/stay),line=stay*cos(alpha);
const half=ring*(PI+2*alpha),rack=-.052,seatZ=-.22;
const paint=0x288a88,rim=0xadb6b0,steel=0x555d5e,black=0x1b2022,rubber=0x191c1e;

function builder(){
 const parts=[];
 function add(raw,colour){
  const g=raw.index?raw.toNonIndexed():raw;
  if(g!==raw)raw.dispose();
  g.deleteAttribute('uv');g.deleteAttribute('uv1');
  const c=new T.Color(colour),n=g.attributes.position.count,col=new Float32Array(n*3);
  for(let j=0;j<n;j++)c.toArray(col,3*j);
  g.setAttribute('color',new T.BufferAttribute(col,3));parts.push(g)
 }
 function box(x,y,z,w,h,d,c,a=0){
  add(new T.BoxGeometry(w,h,d).rotateX(a).translate(x,y,z),c)
 }
 function oval(x,y,z,w,h,d,c,n=12,m=7){
  add(new T.SphereGeometry(1,n,m).scale(w,h,d).translate(x,y,z),c)
 }
 function pipe(a,b,r,c,n=7,s=r){
  const A=V(...a),B=V(...b),d=B.sub(A),g=new T.CylinderGeometry(s,r,d.length(),n,1,true);
  const mid=A.addScaledVector(d,.5);
  add(g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize())).translate(...mid),c)
 }
 function bent(points,r,c,n=11,s=5){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),n,r,s,false),c)
 }
 function hoop(x,y,z,r,t,c,n=36,s=5){
  add(new T.TorusGeometry(r,t,s,n).rotateY(PI/2).translate(x,y,z),c)
 }
 function finish(){
  const g=mergeGeometries(parts);
  for(const p of parts)p.dispose();
  g.computeBoundingSphere();return g
 }
 function mount(group,mat,name){
  const o=new T.Mesh(finish(),mat);o.name=name;group.add(o);return o
 }
 return {box,oval,pipe,bent,hoop,add,finish,mount}
}

function wheelGeometry(){
 const b=builder();
 b.hoop(0,0,0,tyre-.019,.019,rubber,44,8);
 b.hoop(0,0,0,tyre-.038,.0095,rim,40,6);
 b.hoop(0,0,0,tyre-.048,.0049,0x4e5b5d,36,4);
 b.pipe([-.038,0,0],[.038,0,0],.023,steel,12);
 for(const s of sides)b.pipe([.028*s,0,0],[.033*s,0,0],.031,rim,10);
 for(let j=0;j<24;j++){
  const a=TAU*j/24,c=a+(j%4<2?-.63:.63),x=j%2?.03:-.03;
  b.pipe([x,.021*cos(c),.021*sin(c)],[0,.290*cos(a),.290*sin(a)],.00127,0x9ea8a6,3)
 }
 for(const a of [.44,PI+.44])b.box(0,.216*cos(a),.216*sin(a),.014,.022,.068,0xf0a135,a);
 b.pipe([0,.286,0],[0,.258,0],.0035,black,5);
 return b.finish()
}

function frameGeometry(group,mat){
 const k=builder(),z=crankZ;
 k.pipe([0,tyre,z],[0,.786,-.173],.021,paint,10);
 k.pipe([0,.765,-.168],[0,.881,seatZ],.014,steel,9);
 k.pipe([-.045,.846,seatZ],[.045,.846,seatZ],.0074,steel,6);
 k.pipe([0,.762,-.167],[0,.797,-.182],.0254,black,9);
 k.pipe([-.066,tyre,z],[.066,tyre,z],.019,steel,10);
 // Step-through frame, double seat stays and a rear rack.
 k.bent([[0,tyre,z],[0,.366,.027],[0,.428,.162],[0,.59,.304],[0,.708,.415]],.031,paint,14,9);
 k.bent([[0,.544,-.112],[0,.506,.018],[0,.515,.14],[0,.622,.288],[0,.748,.396]],.013,paint);
 k.pipe([0,.649,.439],[0,.844,.385],.026,paint,9);
 k.pipe([0,.842,.385],[0,1.048,.365],.015,steel,9);
 k.pipe([0,.806,.396],[0,.841,.386],.028,rim,9);
 k.oval(0,.866,seatZ,.096,.036,.102,0x302a25);
 k.oval(0,.865,seatZ+.069,.034,.022,.066,0x44372b);
 k.oval(0,.849,seatZ,.092,.015,.102,black);
 for(const s of sides){
  k.pipe([s*.036,tyre,rearZ],[s*.036,tyre,z],.009,paint);
  k.pipe([s*.039,tyre,rearZ],[s*.022,.736,-.161],.009,paint);
  k.pipe([s*.045,tyre,rearZ],[s*.061,.709,rearZ-.136],.0043,steel);
  k.pipe([s*.065,.709,rearZ-.192],[s*.065,.709,-.179],.0065,steel);
  k.pipe([s*.045,tyre,frontZ],[s*.031,.657,.44],.012,paint,7,.016);
  k.pipe([s*.041,.651,.444],[0,.683,.423],.017,paint);
  // Grips and brake levers. Palm targets refer to the centre of each grip.
  k.bent([[0,1.047,.365],[s*.108,1.049,.361],[s*.167,1.081,.349],[s*.252,1.081,.348]],.011,rim,9,6);
  k.pipe([s*.163,1.081,.349],[s*.278,1.081,.348],.016,black,10);
  k.pipe([s*.264,1.081,.348],[s*.277,1.081,.348],.017,0x746c55,10);
  k.pipe([s*.164,1.081,.348],[s*.203,1.06,.395],.005,steel);
  k.pipe([s*.203,1.06,.395],[s*.262,1.059,.41],.0048,steel);
  k.bent([[s*.164,1.081,.349],[s*.162,.965,.471],[-s*.031,.909,.493],[-s*.029,.71,.449]],.0026,black,10,4)
 }
 for(let j=0;j<5;j++)k.pipe([-.066,.709,rearZ-.19+.124*j],[.066,.709,rearZ-.19+.124*j],.0048,steel,5);
 k.box(0,.695,rearZ-.195,.086,.044,.021,0x8f3022);
 k.box(0,.699,rearZ-.207,.062,.015,.003,0xe86437);
 k.pipe([0,.721,.427],[0,.742,.492],.024,black,9);
 k.oval(0,.743,.491,.025,.024,.014,0xf1deae,10,5);
 k.oval(.119,1.076,.36,.023,.017,.023,steel,10,6);
 // Slim mudguards, open at the bottom and aligned with the tyre radius.
 for(const cz of [rearZ,frontZ]){
  const g=new T.CylinderGeometry(.362,.362,.054,22,1,true,-1.11,2.97);
  g.rotateZ(PI*.5).rotateX(-PI*.5).translate(0,tyre,cz);k.add(g,paint)
 }
 for(const s of sides){
  k.pipe([.038*s,tyre,rearZ],[.024*s,.305,rearZ-.357],.0029,steel,4);
  k.pipe([.038*s,tyre,frontZ],[.024*s,.305,frontZ-.357],.0029,steel,4);
 }
 return k.mount(group,mat,'Commuter frame')
}

function drive(group,mat,back){
 const chain=builder();
 chain.box(0,0,0,.008,.0067,.0124,0x484c48);
 chain.box(0,0,.0044,.0092,.004,.0038,0x9c9685);
 const links=new T.InstancedMesh(chain.finish(),mat,chainCount);
 links.name='Bicycle chain · 104 pitches';
 links.boundingSphere=new T.Sphere(V(rack,tyre,(crankZ+rearZ)/2),.353);
 links.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(links);
 const matrix=new T.Matrix4();
 function update(phi){
  const travel=(phi*ring)%(chainCount*pitch);
  for(let i=0;i<chainCount;i++){
   const d=(travel+pitch*i)%(chainCount*pitch);
   let a,y,z;
   if(d<line){
    a=-alpha;y=tyre+sprocket*cos(a)-d*sin(a);z=rearZ+sprocket*sin(a)+d*cos(a)
   }else if(d<line+half){
    a=-alpha+(d-line)/ring;y=tyre+ring*cos(a);z=crankZ+ring*sin(a)
   }else if(d<2*line+half){
    a=PI+alpha;y=tyre+ring*cos(a)-(d-line-half)*sin(a);z=crankZ+ring*sin(a)+(d-line-half)*cos(a)
   }else{
    a=PI+alpha+(d-2*line-half)/sprocket;y=tyre+sprocket*cos(a);z=rearZ+sprocket*sin(a)
   }
   links.setMatrixAt(i,matrix.makeRotationX(a).setPosition(rack,y,z))
  }
  links.instanceMatrix.needsUpdate=true
 }
 const rear=builder();
 rear.hoop(rack,0,0,sprocket-.004,.0048,steel,20);
 rear.pipe([-.053,0,0],[-.029,0,0],.035,black,12);
 rear.mount(back,mat,'Rear sprocket');
 const k=builder();
 k.hoop(rack,0,0,ring-.004,.0045,0x877f6c,44);
 k.hoop(rack,0,0,ring-.01,.003,steel);
 for(let j=0;j<5;j++){
  const a=TAU*j/5;
  k.pipe([rack,0,0],[rack,(ring-.009)*cos(a),(ring-.009)*sin(a)],.006,steel,5)
 }
 const pedals=[];
 const p=builder();
 p.box(0,0,0,.096,.017,.076,black);
 p.box(0,0,-.039,.074,.009,.004,0xefa037);
 p.box(0,0,.039,.074,.009,.004,0xefa037);
 const pedal=p.finish();
 for(const s of sides){
  k.pipe([s*.066,0,0],[s*.068,s*crankLen,0],.011,rim,7,.008);
  k.pipe([s*.064,s*crankLen,0],[s*.134,s*crankLen,0],.008,steel);
  const shoe=new T.Mesh(pedal,mat);shoe.name='Pedal '+s;pedals.push(shoe);group.add(shoe)
 }
 const crank=k.mount(group,mat,'Crank and chainring');
 crank.position.set(0,tyre,crankZ);
 return phi=>{
  crank.rotation.x=phi;update(phi);
  for(let j=0;j<2;j++){
   const s=sides[j],p=pedals[j];
   p.position.set(.142*s,tyre+crankLen*s*cos(phi),crankZ+crankLen*s*sin(phi));
   p.rotation.x=.07+.098*s*sin(phi-.33)
  }
  return pedals
 }
}

function baggage(b,mat){
 // A sky-blue shell and canvas daypack distinguish this commuter from
 // the camera operator whose far-distance skeleton is shared.
 const p=builder(),pack=0x2b3f51,fold=0x40556a;
 function pouch(x,y,z,w,h,d,col){
  const g=new T.SphereGeometry(1,16,9),v=g.attributes.position;
  const soften=x=>Math.sign(x)*Math.abs(x)**.56;
  for(let i=0;i<v.count;i++)v.setXYZ(i,x+w*soften(v.getX(i))*(1-.135*v.getY(i)),y+h*soften(v.getY(i)),z+d*soften(v.getZ(i)));
  g.computeVertexNormals();p.add(g,col)
 }
 pouch(0,.262,-.188,.145,.196,.094,pack);
 pouch(0,.174,-.267,.121,.093,.048,fold);
 p.pipe([-.149,.114,-.204],[-.149,.292,-.204],.037,0x828c8b,10);
 p.pipe([-.149,.292,-.204],[-.149,.317,-.204],.034,steel,9,.023);
 p.oval(-.149,.323,-.204,.025,.011,.025,black,9,5);
 pouch(-.139,.143,-.193,.048,.079,.059,fold);
 p.bent([[-.126,.224,-.283],[-.073,.244,-.299],[0,.25,-.303],[.076,.245,-.301],[.127,.22,-.283]],.0043,0x1c2735,10,4);
 p.box(0,.183,-.316,.053,.023,.006,0xb09862);
 p.box(0,.138,-.316,.182,.009,.004,0x8b979b);
 p.box(.067,.234,-.306,.009,.029,.007,0xb49961);
 p.bent([[-.144,.16,-.234],[-.116,.31,-.252],[0,.38,-.275],[.116,.31,-.252],[.144,.16,-.234]],.0054,0x1a2832,15);

 p.bent([[-.052,.451,-.179],[0,.496,-.187],[.052,.451,-.179]],.009,black,7);
 for(const s of sides){
  p.bent([[.115*s,.402,-.157],[.128*s,.499,-.082],[.121*s,.506,.042],[.118*s,.392,.121],[.161*s,.226,.079],[.16*s,.159,-.066],[.111*s,.143,-.17]],.018,pack,18,6);
  p.box(.129*s,.37,.124,.036,.029,.012,0x1b2933)
 }
 p.mount(b.spine,mat,'Canvas daypack');
 const h=builder();
 const shell=new T.SphereGeometry(1,19,9,0,TAU,0,1.5);
 shell.scale(.119,.123,.145).translate(0,.127,-.009);
 h.add(shell,0x9dbcc4);
 const lip=new T.TorusGeometry(1,.043,5,24).rotateX(PI/2).scale(.116,.132,.142).translate(0,.136,-.009);
 h.add(lip,black);
 h.oval(0,.139,.103,.102,.008,.06,0x72939f);
 for(const s of sides){
  h.bent([[.094*s,.139,.039],[.076*s,.065,.059],[.055*s,.009,.046],[.026*s,-.004,.046],[.001*s,-.006,.046]],.0046,black,8,4);
  h.bent([[.108*s,.13,-.054],[.09*s,.086,-.013],[.076*s,.065,.059]],.004,black,7,4);
  for(const dx of [.029,.066]){
   const v=Math.sqrt(1-(dx/.119)**2);
   h.bent([-.74,-.28,.18,.57].map(a=>[s*dx,.127+.123*v*cos(a),-.009+.145*v*sin(a)]),.0052,0x35505a,8,5)
  }
 }
 h.box(0,-.006,.046,.021,.012,.01,0x464c4e);
 h.oval(0,.174,-.143,.039,.011,.01,0x8d3930,9,5);
 h.mount(b.head,mat,'Commuter helmet')
}

// Two tyre contact patches share one mesh. Keep them at paving height
// while the frame leans. The footprint follows the handlebar heading.
function contacts(group){
 const p=[],c=[],idx=[];
 for(const z of [rearZ,frontZ]){
  const base=p.length/3;
  p.push(0,0,z);c.push(.001,.002,.003,.97);
  for(const [j,[w,d,opacity]] of [[.026,.069,.94],[.049,.137,.66],[.083,.218,.29],[.15,.311,0]].entries()){
   for(let i=0;i<16;i++){
    const a=i*TAU/16,l=base+1+j*16+i,r=base+1+j*16+(i+1)%16;
    p.push(w*cos(a),0,z+d*sin(a));c.push(.002,.003,.005,opacity);
    if(!j)idx.push(base,r,l);else idx.push(l-16,r,l,l-16,r-16,r)
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(c,4));
 g.setIndex(idx);
 const dark=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
 const mesh=new T.Mesh(g,dark);mesh.position.y=.008;
 mesh.name='Tyre contact patches';group.add(mesh)
}

function shadow(group){
 // Same dawn direction as the square's baked campus shadows. Project the
 // tyre rings, frame, trunk and head onto the ground before softening.
 const width=2.8,length=8,ox=-.55,oz=-6.8;
 const c=document.createElement('canvas');c.width=168;c.height=480;
 const ctx=c.getContext('2d');
 function stroke(points,r,alpha,blur){
  ctx.beginPath();
  for(const [x,y,z] of points)
   ctx.lineTo((x+16/18*y-ox)*60,(z-58/18*y-oz)*60);
  ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=60*r;
  ctx.strokeStyle='rgba(255,255,255,'+alpha+')';ctx.filter='blur('+blur+'px)';ctx.stroke()
 }
 for(const z of [rearZ,frontZ]){
  stroke(Array.from({length:29},(_,j)=>[0,tyre*(1+cos(TAU*j/28)),z+tyre*sin(TAU*j/28)]),.070,.55,1.22);
  stroke([[0,0,z-.09],[0,0,z+.09]],.128,.655,2.17);
  stroke([[0,tyre,z],[0,.764,z>0?.38:-.178]],.09,.45,1.43)
 }
 stroke([[0,tyre,rearZ],[0,tyre,crankZ],[0,.779,.388]],.073,.5,1.8);
 stroke([[0,.895,-.23],[0,1.32,-.119],[0,1.54,.011]],.415,.59,4);
 stroke([[0,1.54,.011],[0,1.75,.079]],.26,.58,4.2);
 for(const s of sides){
  stroke([[s*.144,1.428,.031],[s*.255,1.224,.145],[s*.225,1.08,.35]],.123,.53,2.8);
  stroke([[s*.105,1,-.22],[s*.14,.673,.14],[s*.142,.32,crankZ]],.15,.43,2.1)
 }
 const map=new T.CanvasTexture(c);
 const dark=new T.MeshBasicMaterial({color:0x0e1418,transparent:true,opacity:.82,depthWrite:false,map});
 const plane=new T.Mesh(new T.PlaneGeometry(width,length).rotateX(-PI/2),dark);
 plane.name='Bicycle cast shadow';plane.position.set(ox+width/2,.0068,oz+length/2);
 group.add(plane)
}

function commuter(group,mat){
 const actor=student(group,'lin',{far:true}),b={};
 actor.root.name='Morning commuter';
 actor.root.traverse(o=>{
  if(o.isBone)b[o.name.slice(5)]=o;
  if(!o.isSkinnedMesh)return;
  // Share the bind pose, index, normals and skin. Only the vertex colour
  // buffer is personal. This also keeps the actors on one shader program.
  const src=o.geometry,g=new T.BufferGeometry(),a=src.attributes;
  g.name=src.name;
  for(const [key,attr]of Object.entries(a))g.setAttribute(key,attr);
  g.setIndex(src.index);g.boundingSphere=src.boundingSphere;
  const c=a.color.clone(),smooth=T.MathUtils.smoothstep;
  for(let j=0;j<c.count;j++){
   const y=a.position.getY(j);
   if(a.surface.getX(j)!==0||y<=1.015||y>=1.512)continue;
   const r=c.getX(j),green=c.getY(j),blue=c.getZ(j),v=.26*r+.56*green+.18*blue;
   const t=smooth(v,.006,.047)*(1-smooth(v,.095,.23)),w=t*Math.min(v,.081);
   c.setXYZ(j,r*(1-t)+5.41*w,green*(1-t)+1.64*w,blue*(1-t)+.61*w)
  }
  g.setAttribute('color',c);o.geometry=g;
 });
 baggage(b,mat);
 const from=V(),to=V(),pole=V(),dir=V(),temp=V(),tip=V();
 // Solve the existing 416 + 423 mm leg and 312 + 275 mm arm bones, with
 // independent forward knees and rearward elbows. Never stretch a bone.
 function solve(a,c,end,one,two){
  dir.subVectors(to,from);
  const d=Math.min(dir.length(),one+two-.00002);
  dir.normalize();pole.addScaledVector(dir,-dir.dot(pole)).normalize();
  const u=(one*one+d*d-two*two)/(2*d),h=sqrt(Math.max(0,one*one-u*u));
  a.position.copy(from);c.position.copy(from).addScaledVector(dir,u).addScaledVector(pole,h);
  tip.copy(from).addScaledVector(dir,d);
  a.quaternion.setFromUnitVectors(down,temp.subVectors(c.position,from).normalize());
  c.quaternion.setFromUnitVectors(down,temp.subVectors(tip,c.position).normalize());
  end.position.copy(tip)
 }
 // Finger flexion is about palm-local X. Map the back of the hand upwards
 // and the knuckles slightly forward of the rubber grip.
 const palm=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
  V(-1,0,0),V(0,-sin(.18),cos(.18)),V(0,cos(.18),sin(.18))));
 const handOffset=V(0,.055,-.041).applyQuaternion(palm);
 const options={seat:.48,speed:0,pitch:-.165,look:0};
 return (t,dt,phi,pedals,calm)=>{
  const sway=calm?0:sin(phi-.53);
  options.look=calm?0:.055*sin(.92*t)+.152*Math.exp(-(((t-3.05)*1.26)**2));
  actor.pose(t,dt,options);
  const hip=b.hips,spine=b.spine;
  const rise=spine.position.y-hip.position.y,reach=.382+.011*sway;
  hip.position.set(.009*sway,1+.0025*cos(2*phi),seatZ-.006);
  hip.rotation.set(.033,.042*sway,-.015*sway);
  spine.position.copy(hip.position);spine.position.y+=rise;spine.position.z+=.012;
  spine.rotation.set(reach,.033*sway,-.021*sway,'YXZ');
  for(let j=0;j<2;j++){
   const s=sides[j],p=pedals[j],f=b['foot'+s],hand=b['hand'+s];
   f.quaternion.copy(p.quaternion);
   from.set(.093*s,0,0).applyQuaternion(hip.quaternion).add(hip.position);
   to.set(0,.0955,-.092).applyQuaternion(f.quaternion).add(p.position);
   pole.set(s*.119,.02,1);solve(b['thigh'+s],b['calf'+s],f,.416,.423);
   hand.quaternion.copy(palm);
   from.set(.183*s,.467,.004).applyQuaternion(spine.quaternion).add(spine.position);
   to.set(.221*s,1.081,.348).sub(handOffset);
   pole.set(s*.53,-.66,-1);solve(b['arm'+s],b['sleeve'+s],hand,.312,.275);
   for(let k=0;k<4;k++){
    const n='f'+s+k;
    b[n].rotation.set(k?-.978:-.685,0,0);
    b[n+'b'].rotation.x=k?-1.19:-.717
   }
   b['thumb'+s].rotation.set(-.73,s*.34,-s*.43)
  }
 }
}

function build(scene){
 const root=new T.Group(),rolling=new T.Group();
 root.name='Dawn bicycle';root.add(rolling);scene.add(root);
 const mat=new T.MeshPhongMaterial({vertexColors:true,specular:0x161b1c,shininess:18,side:T.DoubleSide});
 frameGeometry(rolling,mat);
 const wheel=wheelGeometry(),wheels=[];
 for(const z of [rearZ,frontZ]){
  const o=new T.Mesh(wheel,mat);o.name=z<0?'Rear wheel':'Front wheel';
  o.position.set(0,tyre,z);rolling.add(o);wheels.push(o)
 }
 const spin=drive(rolling,mat,wheels[0]),pose=commuter(rolling,mat);
 shadow(root);contacts(rolling);root.rotation.y=PI;rolling.rotation.order='YXZ';
 return {root,update(t,dt,z0,calm,cut=false){
  // About 12 km/h with a small cadence change. The wheel angle follows
  // distance even if a player pauses during a cut or drops frames.
  const distance=3.34*t+.115*(1-cos(1.43*t)),roll=distance/tyre,phi=roll*cog/teeth+.51;
  const bend=.254*distance,side=calm?0:.087*sin(bend);
  // Give the two walkers room as we pass, then straighten up. The
  // sunlight remains fixed in the world when the front wheel turns.
  const u=T.MathUtils.clamp((distance-4.8)/6.2,0,1),v=T.MathUtils.clamp((distance-14.2)/6.2,0,1);
  const pass=cut?.31*(u*u*(3-2*u)-v*v*(3-2*v)):0;
  const yaw=cut?.31*6*(u*(1-u)-v*(1-v))/6.2:0;
  root.position.set(-24.8+side+pass,.0035,z0-distance);
  rolling.rotation.y=-Math.atan(yaw+(calm?0:.087*.254*cos(bend)));
  rolling.rotation.z=calm?0:.009*sin(phi)+.006*sin(bend);
  for(const wheel of wheels)wheel.rotation.x=roll;
  pose(t,dt,phi,spin(phi),calm)
 }}
}

// Only enable travel during the final north-facing daylight cut or in
// two daylight survey views. A dark survey and actual play have no rider.
export function morningRide(scene,renderer,camera){
 let actor=null,last=null,spot=null,time=0,mark=-1;
 return (state,dt=0,calm=false)=>{
  const g=state.reel,v=state.tour;
  const sunrise=state.chapter===4&&g?.phase==='sunrise';
  const cut=sunrise&&g.timer>=8.92;
  // Queue just the bicycle programs while the camera still looks at the
  // cast. Do not pay for them in ordinary play, or render another view.
  if(!actor&&((sunrise&&!cut&&g.timer>=1.2)||(v&&!v.roll&&v.i===0))){
   actor=build(scene);actor.root.visible=false;
   if(renderer?.compileAsync&&camera)renderer.compileAsync(actor.root,camera,scene)
  }
  const tour=v&&v.dawn>=.54&&(v.ride||v.north);
  if(!cut&&!tour){
   if(actor)actor.root.visible=false;
   spot=last=null;return
  }
  const mode=cut?'sunrise':v.ride?'lane':'north',owner=cut?g:v;
  if(cut)time=g.timer-8.92;
  else if(owner!==last||mode!==spot||v.mark!==mark){time=0;mark=v.mark}
  else time=(time+Math.max(0,Math.min(dt,.15)))%21.5;
  last=owner;spot=mode;
  actor??=build(scene);
  actor.root.visible=true;
  actor.update(time,dt,mode==='lane'?-5.45:-4.05,calm,cut)
 }
}
