import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {student} from './cast.js';
import {walkers,course,placeFoot} from './square-routes.js';
import {sunriseShadow,plantedLegs} from './square-shadows.js';

// Only the colour buffer belongs to each walker. Position, weights, normal
// and triangles remain shared with the existing lightweight campus rig.
function dye(shirt,i,coat){
 const src=shirt.geometry,a=src.attributes,g=new T.BufferGeometry();
 for(const [key,attr] of Object.entries(a))g.setAttribute(key,attr);
 g.setIndex(src.index);g.boundingSphere=src.boundingSphere;
 const c=a.color.clone(),tint=new T.Color(coat);
 for(let n=0;n<c.count;n++){
  const y=a.position.getY(n),part=a.surface.getX(n);
  if(part!==0||y<=.064)continue;
  const f=(c.getX(n)*.24+c.getY(n)*.62+c.getZ(n)*.14);
  if(f<.008||f>.52)continue;
  if(y>.971&&y<1.55){
   const v=Math.min(1.6,.51+f*(i%2?2.79:7.9));
   c.setXYZ(n,tint.r*v,tint.g*v,tint.b*v)
  }else if(y<.934&&i%2){
   c.setXYZ(n,f*.8,f*1.2,f*1.37)
  }
 }
 g.setAttribute('color',c);shirt.geometry=g
}
function kit(parent,i,bag){
 const parts=[],mat=new T.MeshPhongMaterial({vertexColors:true,shininess:14,specular:0x171819});
 function piece(g,color,x=0,y=0,z=0){
  g.translate(x,y,z);if(g.index)g=g.toNonIndexed();
  const n=g.attributes.position.count,c=new T.Color(color),v=new Float32Array(n*3);
  for(let k=0;k<n;k++)c.toArray(v,k*3);
  g.setAttribute('color',new T.Float32BufferAttribute(v,3));parts.push(g)
 }
 const box=(x,y,z,w,h,d,r,color)=>piece(new RoundedBoxGeometry(w,h,d,1,r),color,x,y,z);
 const tube=(nodes,r,color)=>{
  const points=nodes.map(v=>new T.Vector3(...v));
  piece(new T.TubeGeometry(new T.CatmullRomCurve3(points),10,r,5,false),color)
 };
 if(bag){
  const shell=i===1?0x242e39:i===0?0xdbc8a1:0x514239;
  box(0,.286,-.184,.304,.404,.157,.065,shell);
  box(0,.207,-.268,.281,.155,.063,.027,shell);
  box(0,.277,-.299,.223,.011,.009,.003,0x332a22);
  box(.087,.261,-.308,.009,.033,.006,.002,0xbcaf8b);
  box(-.062,.382,-.263,.062,.035,.008,.003,i%2?0xb39365:0x85362e);
  for(const k of [-1,1]){
   // The webbing follows the torso, leaving the sleeve joint free.
   tube([[k*.09,.457,-.212],[k*.125,.522,-.135],[k*.122,.519,.055],
    [k*.109,.383,.143],[k*.128,.227,.121],[k*.154,.163,.022],[k*.146,.126,-.081],[k*.102,.132,-.157]],.015,shell)
  }
  tube([[-.046,.474,-.193],[0,.519,-.197],[.046,.479,-.194]],.009,shell)
 }else if(i===0){
  piece(new T.SphereGeometry(1,14,10).scale(.116,.087,.12),0x45473e,0,.195,.002);
  piece(new T.CylinderGeometry(.115,.115,.048,17).scale(1,1,1.07),0x525244,0,.185,0);
  piece(new T.SphereGeometry(.022,8,5),0x525244,0,.282,-.022);
  piece(new T.SphereGeometry(1,9,8).scale(.042,.092,.048).rotateX(.22),0x261b16,0,.081,-.113)
 }else{
  const cloth=i===1?0xc0b797:0x242b34;
  piece(new T.SphereGeometry(1,15,10).scale(.116,.089,.121),cloth,0,.188,-.008);
  piece(new T.SphereGeometry(1,16,5).scale(.104,.009,.072).rotateX(.086),cloth,0,.183,.12);
  piece(new T.SphereGeometry(.009,8,6),cloth,0,.28,0)
 }
 const form=mergeGeometries(parts),model=new T.Mesh(form,mat);
 model.name=bag?'Textbook bag':'Winter hat';
 parent.add(model);return model
}
function makeWalker(group,r,i){
 const stage=new T.Group();group.add(stage);stage.name='Before class '+i;
 const performer=student(stage,i%2?'niu':'lin',{far:true});
 const body=performer.root;
 body.traverse(node=>{if(node.isSkinnedMesh)dye(node,i,r.coat)});
 const spine=body.getObjectByName('take_spine');
 const bag=kit(spine,i,true);
 kit(performer.head,i,false);
 const plant=plantedLegs(body),shadow=sunriseShadow(stage,body);
 stage.scale.setScalar(r.scale);
 const opts={emotion:i===1?'warm':'tired',speed:r.travel/r.scale};
 return (t,dt,light)=>{
  const at=course(r,t),passed=at.stride/r.scale;
  stage.position.set(at.x,i<2?.006:.001,at.z);stage.rotation.y=at.heading;
  const word=.5+.5*Math.sin(2.1*t+.78);
  const exchange=T.MathUtils.smoothstep(Math.sin(t*1.14),-.5,.46);
  opts.speed=at.speed/r.scale;
  opts.walkPhase=2*Math.PI*(passed/1.32+.13+.285*i);
  opts.talk=i<2?.49*(i?word:1-word):0;
  opts.look=i<2?(i===1?-.46:.44)*exchange:.26*Math.sin(.71*t);
  opts.pitch=.056+.041*Math.sin(t*.86+i);opts.adjust=i===1?.98*T.MathUtils.smoothstep(Math.sin(t*1.066-.99),.48,.94):0;
  performer.pose(t+i*.59,dt,opts);plant(passed,.13+.285*i,1,goal=>placeFoot(r,at,goal));
  bag.position.y=.005*Math.cos(2*passed*Math.PI/1.32);
  shadow(light)
 }
}
export function earlyClass(scene,renderer,camera){
 let group,people,last=null,time=0,shot=-1;
 const build=()=>{
  group=new T.Group();scene.add(group);group.name='East-west paths';
  people=walkers.map((r,i)=>makeWalker(group,r,i))
 };
 return (state,dt=0)=>{
  const g=state.reel,v=state.tour;
  const dawn=state.chapter===4&&g?.phase==='sunrise';
  const cut=dawn&&g.timer>=8.92;
  const touring=v&&(v.north||v.classroom||v.i===3)&&v.dawn>.46;
  if(!group&&((dawn&&g.timer>2.84)||(v&&!v.roll&&v.i===0))){
   build();group.visible=false;
   renderer.compileAsync?.(group,camera,scene)
  }
  if(!cut&&!touring){if(group)group.visible=false;last=null;return}
  if(!group)build();
  if(cut)time=g.timer-8.92;
  else if(last!==v||shot!==v.mark){time=0;shot=v.mark}
  else time+=dt;
  last=cut?g:v;
  group.visible=true;
  const light=cut?1:T.MathUtils.smoothstep(v.dawn,.46,.91);
  for(const actor of people)actor(time,dt,light)
 }
}
