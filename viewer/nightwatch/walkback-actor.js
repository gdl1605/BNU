import * as T from 'three';
import {student} from './cast.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const v=(...p)=>new T.Vector3(...p),pi=Math.PI;
const axis=v(0,-1,0);
// Solve the actor's actual two-bone chain in local metres, the same rig used
// at the end of night four. Props follow the wrist rather than the camera.
function grip(rig,side,goal,pole){
 const a=rig['arm'+side],b=rig['sleeve'+side],w=rig['hand'+side],origin=a.position;
 const dir=goal.sub(origin),d=T.MathUtils.clamp(dir.length(),.06,.586);
 dir.normalize();
 const k=(d*d+.312**2-.275**2)/(2*d);
 const elbow=origin.clone().addScaledVector(dir,k)
  .addScaledVector(pole.addScaledVector(dir,-pole.dot(dir)).normalize(),Math.sqrt(Math.max(0,.312**2-k*k)));
 w.position.copy(origin).addScaledVector(dir,d);
 a.quaternion.setFromUnitVectors(axis,elbow.clone().sub(origin).normalize());
 b.position.copy(elbow);b.quaternion.setFromUnitVectors(axis,w.position.clone().sub(elbow).normalize());
 return w.position
}
// The motion tape carries no chat contents. Only a small unreadable
// chat layout and the camera glass are painted onto the prop, once.
function phoneFace(back){
 const mat=new T.MeshBasicMaterial({color:back?0xd7d7ca:0xbbe5dd});
 if(typeof document==='undefined')return mat;
 const c=document.createElement('canvas'),w=c.width=128,h=c.height=back?140:268,g=c.getContext('2d');
 const circle=(x,y,r,fill)=>{g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
 const box=(x,y,w,h,r,fill)=>{g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 g.fillStyle=back?'#293438':'#162529';g.fillRect(0,0,w,h);
 if(back){
  for(const y of [39,101]){
   circle(42,y,29,'#69695d');circle(42,y,25,'#101719');circle(42,y,18,'#243537');
   circle(42,y,13,'#0b1113');circle(36,y-8,4,'#718382')
  }
  circle(99,38,11,'#bcb391');circle(99,94,7,'#0f1717')
 }else{
  box(7,7,114,29,6,'#293f44');circle(21,21,8,'#b39a77');
  g.font='bold 14px sans-serif';g.fillStyle='#c8ddd8';g.fillText('412',36,26);
  for(let i=0;i<5;i++){
   const other=i===2||i===4,y=48+i*37,w=other?61:i===1?92:80,x=other?57:10;
   box(x,y,w,29,6,other?'#48766d':'#364f54');
   box(x+8,y+8,w-21,3,1,'#a4b9b7');box(x+8,y+17,w-31,3,1,'#849a9b')
  }
  box(8,240,94,15,7,'#334c4d');circle(113,247,7,'#81c1ad')
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 mat.map=map;
 return mat
}
export function makeWalkback(scene,map){
 const group=new T.Group();group.name='412 • Previous take';group.visible=false;scene.add(group);
 const actor=student(group,'lin'),rig={},fade={value:1},mix={value:0};
 const mats=new Set();
 actor.root.traverse(o=>{
  if(o.isBone)rig[o.name.slice(5)]=o;
  if(!o.isSkinnedMesh||mats.has(o.material))return;
  const m=o.material; mats.add(m);
  const old=m.onBeforeCompile;
  m.customProgramCacheKey=()=>'cold-negative-2';
  m.onBeforeCompile=(s,r)=>{
   old(s,r);s.uniforms.printAlpha=fade;s.uniforms.archiveView=mix;
   s.fragmentShader='uniform float printAlpha,archiveView;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 dusk=vec3(.31,.62,.62);
    float grey=dot(outgoingLight,vec3(.23,.64,.13));
    float ghostEdge=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
    float exposureLines=.82+.18*cos(gl_FragCoord.y*1.61);
    float negativeGrain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if(negativeGrain>printAlpha*(.948+.052*archiveView))discard;
    vec3 walkbackPrint=dusk*(.032+ghostEdge*.28+min(.21,grey*.86))*exposureLines;
    outgoingLight=mix(walkbackPrint,outgoingLight*(.56+archiveView*.895)+dusk*(.022+ghostEdge*.178),.37+archiveView*.51);
    #include <opaque_fragment>
   `)
  }
 });
 const add=(p,g,m,x=0,y=0,z=0)=>{
  const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o
 };
 const torch=new T.Group(),phone=new T.Group();group.add(torch,phone);
 const metal=new T.MeshPhongMaterial({color:0x344447,shininess:22,specular:0x636f73});
 const rim=new T.MeshPhongMaterial({color:0x70644c,specular:0x888467});
 const basic=color=>new T.MeshBasicMaterial({color});
 for(const [z,r,s,len,mat] of [[.025,.023,.023,.177,metal],[.103,.042,.023,.057,metal],[.136,.041,.041,.01,rim],[-.065,.025,.025,.009,rim]]){
  add(torch,new T.CylinderGeometry(r,s,len,18),mat,0,0,z).rotation.x=pi/2
 }
 const lens=add(torch,new T.CircleGeometry(.038,22),basic(0xe6f8ed),0,0,.143);lens.rotation.y=pi;
 const halo=new T.Sprite(new T.SpriteMaterial({map,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,color:0xb1ebe7}));
 halo.scale.set(.35,.35,1);halo.position.z=.15;torch.add(halo);
 const cone=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{strength:{value:0}},
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;uniform float strength;void main(){gl_FragColor=vec4(.51,.83,.85,pow(1.-st.y,2.2)*strength);}'
 });
 add(torch,new T.CylinderGeometry(.69,.031,3.4,20,1,true),cone,0,0,1.843).rotation.x=pi/2;
 add(phone,new RoundedBoxGeometry(.081,.158,.011,2,.0044),metal);
 add(phone,new RoundedBoxGeometry(.066,.138,.002,1,.00078),phoneFace(false),0,0,-.007);
 add(phone,new RoundedBoxGeometry(.021,.023,.005,1,.00162),phoneFace(true),-.022,.056,.008);
 const shadow=add(group,new T.PlaneGeometry(1.38,1.1),
  new T.MeshBasicMaterial({map,color:0x010406,transparent:true,depthWrite:false}),0,.009,.03);
 shadow.rotation.x=-pi/2;
 const flashHold=new T.Quaternion().setFromEuler(new T.Euler(0,-pi/2,-.339,'ZXY'));
 const barrel=v(.009,.066,-.0431),offset=v();
 const baseCurl=[.574,.718,.814,.502],tipCurl=[.93,1.038,.66,.444];
 // Fitted in case space, with the thumb opposing the four dorsal pads.
 const corner=v(),fore=v(),normal=v(),heel=v(-.034,-.026,-.029).normalize();
 const handOnPhone=new T.Quaternion().setFromEuler(new T.Euler(.0231,-.0054,1.2127,'ZXY'));
 const phoneOnHand=handOnPhone.clone().invert(),hold=new T.Quaternion();
 const phoneGrip=v(.071,-.051,.03071),prop=v();
 const phoneBase=[.3894,.3531,.2414,.315],phoneTip=[.1064,.155,.4901,.01];
 let last=-1,reading=0,pickup=0,turn=0,was=null;
 return (s,archive,view)=>{
  group.visible=!!(s&&s.opacity>.055);
  view.glassEcho=null;
  if(!group.visible){was=null;return}
  const dt=Math.max(0,Math.min(.12,(s.time-last)*.001));
  const jump=was!==archive||s.time<last||s.time-last>260;
  was=archive;last=s.time;
  const pose=s.time*.001,goal=s.heading;
  turn=jump?goal:turn+Math.atan2(Math.sin(goal-turn),Math.cos(goal-turn))*(1-Math.exp(-dt*18));
  reading=jump?Number(s.phone):T.MathUtils.lerp(reading,Number(s.phone),1-Math.exp(-dt*18));
  group.position.set(s.x,.003,s.z);group.rotation.y=turn;
  const yaw=s.yaw+pi-turn,local=Math.atan2(Math.sin(yaw),Math.cos(yaw));
  actor.pose(pose,dt,{speed:s.running?s.speed*.68:s.speed*.75,emotion:'tired',
   look:T.MathUtils.clamp(local,-.63,.63),pitch:T.MathUtils.clamp(-s.pitch,-.34,.41)+reading*.27});
  mix.value=archive?1:0;fade.value=s.opacity;shadow.material.opacity=.85*s.opacity;
  const pitch=T.MathUtils.clamp(s.pitch,-.94,1.14);
  torch.position.copy(grip(rig,-1,v(-.196,1.196+pitch*.27-reading*.29,.378-.16*reading),v(-.37,-.58,-.57)));
  torch.rotation.set(-pitch+reading*.88,local,0,'YXZ');
  // Solve the right hand around the barrel in palm space. Local X goes
  // along the tube, so pitch, yaw and the lowered state rotate together.
  const wrist=rig['hand-1'];
  wrist.quaternion.copy(torch.quaternion).multiply(flashHold);
  rig['thumb-1'].rotation.set(-1.282,0,0);
  for(let i=0;i<4;i++){
   rig['f-1'+i].rotation.set(-baseCurl[i],0,0);
   rig['f-1'+i+'b'].rotation.x=-tipCurl[i]
  }
  torch.position.add(offset.copy(barrel).applyQuaternion(wrist.quaternion));
  const enabled=s.lamp&&s.opacity>.19;
  halo.visible=enabled;halo.material.opacity=s.opacity*.8;
  cone.uniforms.strength.value=enabled?s.opacity*.088:0;
  lens.material.color.setHex(enabled?0xe6f8ed:0x203331);
  // Preserve the recorded switches and the torch movement. Only the
  // visible left wrist eases in and out, including rapid reversals.
  pickup=jump?Number(s.phone):T.MathUtils.clamp(pickup+dt*(s.phone?2.72:-3.10),0,1);
  phone.visible=pickup>.012;
  if(phone.visible){
   const lift=pickup*pickup*(3-2*pickup);
   const hand=rig.hand1;
   prop.set(.171,1.313,.384).lerp(hand.position,1-lift);
   const arc=Math.sin(lift*pi);
   const pocket=T.MathUtils.smoothstep(pickup,0,.122)*(1-T.MathUtils.smoothstep(lift,.143,.58));
   prop.x+=.079*arc+.039*pocket;
   prop.z+=.105*arc;
   const palm=grip(rig,1,prop,v(.46,-.76,-.61));
   phone.rotation.set(-.384+.873*lift,.268,-.052+.12*(1-lift),'YXZ');
   hold.copy(phone.quaternion).multiply(handOnPhone);
   hand.quaternion.slerp(hold,lift);
   phone.quaternion.copy(hand.quaternion).multiply(phoneOnHand);
   // Clear the wool cuff with the lower corner of the phone. Apply the
   // correction equally to wrist and prop to retain every fingertip contact.
   fore.subVectors(palm,rig.sleeve1.position).normalize();
   corner.copy(heel).applyQuaternion(phone.quaternion);
   const d=T.MathUtils.clamp(corner.dot(fore),-1,1);
   if(d<.026){
    normal.crossVectors(corner,fore);
    if(normal.lengthSq()>1e-8){
     const angle=(Math.asin(.026)-Math.asin(d))*T.MathUtils.smoothstep(lift,0,.146);
     hold.setFromAxisAngle(normal.normalize(),angle);
     hand.quaternion.premultiply(hold);phone.quaternion.premultiply(hold)
    }
   }
   rig.thumb1.rotation.set(-1.455,1.458,.5517);
   for(let i=0;i<4;i++){
    rig['f1'+i].rotation.set(-phoneBase[i],0,0);
    rig['f1'+i+'b'].rotation.x=-phoneTip[i]
   }
   phone.position.copy(palm).sub(prop.copy(phoneGrip).applyQuaternion(phone.quaternion))
  }
  if(enabled)view.glassEcho={x:s.x,y:torch.position.y,z:s.z,strength:s.opacity}
 }
}
