import * as T from './vendor/three.module.min.js'
import {scene,V,rand,camera,clamp,clear,data,floor,safe} from './campus.js'
const PI=Math.PI, box=new T.BoxGeometry(),orb=new T.SphereGeometry(.5,16,12),tube=new T.CylinderGeometry(.5,.5,1,14),materials=new Map()
const ink=0x152239,white=0xfff5d9,gold=0xffb300,red=0xef3826,blue=0x167be2,skin=0xf8b78a
function put(parent,obj,x,y,z){
 obj.position.set(x,y,z);parent.add(obj);return obj
}
export const group=(parent,x=0,y=0,z=0)=>put(parent,new T.Group(),x,y,z)
function shape(parent,geo,color,x,y,z,w,h,d){
 if(!materials.has(color))materials.set(color,new T.MeshPhongMaterial({color,shininess:18,specular:0x151515}))
 const o=put(parent,new T.Mesh(geo,materials.get(color)),x,y,z)
 o.scale.set(w,h,d);o.castShadow=true;return o
}
const B=(p,...a)=>shape(p,box,...a),O=(p,...a)=>shape(p,orb,...a)
function rod(g,a,b,d,col){
 const p=new V(...a),q=new V(...b),r=shape(g,tube,col,...p.clone().lerp(q,.5).toArray(),d,p.distanceTo(q),d)
 r.quaternion.setFromUnitVectors(new V(0,1,0),q.sub(p).normalize());return r
}
function human(g,c,riding=false,hero=false){
 const limbs=[]
 const hip=group(g,0,riding?.86:.815,riding?.17:0),body=group(hip)
 body.rotation.x=riding?-.19:0
 O(body,c,0,.292,0,.57,.73,.405)
 shape(body,tube,c,0,.225,0,.48,.39,.35)
 shape(body,tube,white,0,.088,0,.49,.045,.37)
 O(body,ink,0,0,0,.48,.246,.38)
 O(body,hero?red:ink,0,.595,0,.49,.18,.48)
 const head=group(body,0,.827,-.023)
 O(head,skin,0,0,0,.527,.56,.498)
 O(head,ink,0,.065,.06,.607,.586,.523)
 for(const j of [-1,1]){
  O(head,ink,j*.115,.005,-.226,.035,.076,.029)
  O(head,skin,j*.255,0,-.01,.089,.132,.1)
 }
 let scarf
 if(hero){
  scarf=group(body,-.13,.615,.14)
  B(scarf,red,0,0,.36,.137,.046,.72);B(scarf,white,0,.003,.615,.139,.05,.038)
  O(head,white,0,.144,0,.689,.596,.686)
  shape(head,tube,ink,0,.023,0,.657,.048,.646)
  O(head,gold,0,.103,-.225,.614,.11,.48)
  O(head,blue,0,.148,.004,.13,.607,.694)
  for(let j of [-1,1])O(head,gold,.302*j,-.007,0,.085,.236,.21)
  B(body,ink,0,.324,.218,.413,.446,.192)
  B(body,0x115cb5,0,.36,.297,.38,.323,.09)
  B(body,gold,0,.205,.343,.36,.132,.077)
  decal(body,'BNU',0,.4,.346,.303,.125,'#145cb6','#ffffff')
 }
 for(let j of [-1,1]){
  let arm=group(body,j*.246,.478,0),leg=group(hip,j*.14,-.006,0);limbs.push([arm,leg,j])
  const elbow=riding?[j*.128,-.226,-.122]:[j*.074,-.24,0],hand=riding?[j*.145,-.148,-.63]:[j*.072,-.508,-.074]
  O(arm,white,0,0,0,.18,.201,.18);rod(arm,[0,0,0],elbow,.18,hero?white:c)
  O(arm,hero?white:c,...elbow,.167,.176,.171);rod(arm,elbow,hand,.137,hero?white:c);O(arm,hero?ink:skin,...hand,.147,.148,.15)
  let knee=riding?[j*.081,-.127,-.421]:[0,-.346,0],foot=riding?[j*.07,-.398,-.33]:[0,-.701,0]
  rod(leg,[0,0,0],knee,.207,ink);rod(leg,knee,foot,.169,ink)
  O(leg,white,foot[0],foot[1],foot[2]-.057,.2,.2,.324)
  B(leg,hero?red:ink,foot[0],foot[1]-.047,foot[2]-.045,.18,.056,.255)
 }
 return (t,v)=>{
  if(scarf){scarf.rotation.x=.38+Math.sin(t*10)*.13-v*.021;scarf.rotation.y=-.48+Math.cos(t*6)*.16}
  if(!riding){
   hip.position.y=.815+Math.abs(Math.sin(t))*.064*v
   for(let [arm,leg,j] of limbs){arm.rotation.x=j*Math.sin(t)*.72*v;leg.rotation.x=-arm.rotation.x}
  }
 }
}
export function crow(parent=scene){
 const root=group(parent),wings=[]
 O(root,0x151933,0,0,0,.43,.52,.83);O(root,ink,0,.206,-.292,.427,.4,.48)
 O(root,gold,0,.156,-.55,.19,.106,.286);B(root,ink,0,0,.47,.35,.068,.4)
 for(let j of [-1,1]){
  const w=group(root);wings.push(w);O(w,0x222440,j*.463,0,0,1.04,.135,.5)
  for(let k=0;k<4;k++)O(w,ink,j*(.917-k*.07),0,.116*k,.52,.086,.144).rotation.y=j*(.16-k*.186)
  O(root,white,j*.185,.25,-.372,.069,.066,.07)
 }
 return {root,flap:t=>wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(t*9)*.6)}
}
export function life(){
 const actors=[],flock=[]
 const tracks=data.roads.slice(3,29).flatMap(([,w,path])=>path.slice(1).map((q,i)=>[path[i],q,w]))
 tracks.push([[185,42],[185,135],4],[[229,41],[229,137],4],[[174,66],[245,66],3],[[177,114],[239,114],3])
 for(let [a,b,w] of tracks){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),yaw=Math.atan2(dx,dy)
  for(let k=0;k<Math.ceil(d/54);k++){
   const offset=(rand()<.5?-1:1)*w*.37,g=group(scene),run=human(g,[red,blue,white,0x65ad93,0x60389c,gold][k%6])
   g.scale.setScalar(.82+rand()*.17);let u=rand()*d,dir=rand()>.5?1:-1,speed=1+rand()
   actors.push((dt,t,x,y)=>{
    u+=dt*speed*dir;if(u>d||u<0)dir*=-1
    const X=a[0]+(dx*u+dy*offset)/d,Y=a[1]+(dy*u-dx*offset)/d
    g.visible=Math.hypot(X-x,Y-y)<56&&clear(X,Y,.29)&&crewNear(X,Y,x,y)
    if(g.visible){g.position.set(X,floor(X,Y),-Y);g.rotation.y=-yaw+(dir<0?PI:0);run(t*speed*3.7,.7)}
   })
  }
 }
 function crewNear(X,Y,x,y){return Math.hypot(X-x,Y-y)>1.14}
 for(let i=0;i<9;i++)flock.push(crow())
 const leaves=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffbc22}),170)
 leaves.frustumCulled=false;scene.add(leaves);const o=new T.Object3D()
 return (dt,t,p)=>{
  for(const animate of actors)animate(dt,t,p.x,p.y)
  flock.forEach(({root,flap},i)=>{
   const a=t*.24+i*.1,r=25+Math.sin(i*14)*8
   root.position.set(209+Math.cos(a)*r,12+i*.57,-78-Math.sin(a)*r);root.rotation.y=a;flap(t+i)
  })
  for(let i=0;i<170;i++){
   const around=(v,r)=>(v%r+r)%r-r/2
   o.position.set(p.x+around(i*7.435+t*1.79-p.x,52),.14+around(i*12.34-t*1.45,15)+7.5,-p.y+around(i*13.436+Math.sin(t+i)+p.y,55))
   o.rotation.set(i+t*2,t+i,t*3+i);o.scale.set(.094,.016,.059);o.updateMatrix();leaves.setMatrixAt(i,o.matrix)
  }
  leaves.instanceMatrix.needsUpdate=true
 }
}