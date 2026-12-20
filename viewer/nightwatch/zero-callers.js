import {T,PI,half,v,cap,ease,mix,phong,lit,group,box,cyl,round,plane,mesh,cord,point,pack,clothSurface,print} from './zero-kit.js';
import {student} from './cast.js';
import {frame,Skin} from './cast-tools.js';
import {camcorder} from './cast-costume.js';

const {sin,cos,max,min,sqrt}=Math;
const down=v(0,-1,0),eye=v(0,1.574,0);
const get=(person,name)=>person.root.getObjectByName('take_'+name);
const hollow=()=>({axis:v(),bend:v(),elbow:v(),fore:v(),next:v(),aim:v(),q:new T.Quaternion()});
function solve(a,b,c,to,pole,A,B,k){
 const from=a.position,d=k.axis.subVectors(to,from),length=min(A+B-.00002,max(.001,d.length()));
 d.normalize();const z=(A*A-B*B+length*length)/(2*length);
 pole.addScaledVector(d,-d.dot(pole)).normalize();
 b.position.copy(from).addScaledVector(d,z).addScaledVector(pole,sqrt(max(0,A*A-z*z)));
 c.position.copy(from).addScaledVector(d,length);
 a.quaternion.setFromUnitVectors(down,k.elbow.subVectors(b.position,from).normalize());
 b.quaternion.setFromUnitVectors(down,k.fore.subVectors(c.position,b.position).normalize())
}
function arm(person,a,s){
 const upper=get(person,'arm'+s),fore=get(person,'sleeve'+s),hand=get(person,'hand'+s),thumb=get(person,'thumb'+s);
 const digits=Array.from({length:4},(_,j)=>['','b'].map(t=>get(person,'f'+s+j+t)));
 const phone=group(hand,.002*s,.09,-.032);
 phone.name='412 / handset';phone.rotation.y=PI;
 round(phone,a.dark,0,0,0,.076,.146,.011,.005);
 round(phone,a.steel,0,0,-.004,.074,.145,.007,.003);
 box(phone,a.ink,-.017,.051,-.009,.026,.038,.006);
 for(let j=0;j<2;j++)cyl(phone,a.ink,-.017,.041+j*.019,-.014,.008,.004,'z');
 box(phone,lit(0x354749),0,0,.007,.063,.125,.004);
 pack(phone);
 const rest=frame(v(-s*.389,.731,.242),v(-s*.64,.031,.553));
 const rap=frame(v(-s*.286,.39,.874),v(-s*.494,-.717,.25));
 // The handset is on the palm side, and its earpiece follows the outer
 // helix in head space while the neck moves. Finger pads meet its case.
 const ear=frame(v(.074*s,.913,-.439),v(s,-.119,.252));
 const local=new T.Matrix4(),rot=new T.Matrix4(),anchor=v();
 const relaxed=frame(v(-s*.643,.694,-.079),v(-s*.176,.064,.936));
 const k=hollow();
 return ({marked,contact,answer,pocket,beat,film,hide,t,real,side,open,inspect,response})=>{
  phone.visible=!marked&&answer>.02&&!hide;
  if(film>.992)return;
  const lifting=marked?1:Math.max(answer,pocket);
  if(lifting<.001)return;
  const press=contact?beat:0;
  // Let the person outside the close-up lower the other marked wrist.
  const wait=marked?max(0,-inspect)*(1-press):0;
  const lift=cap(lifting)*(1-film)*(1-(real?.722:.856)*open+.193*response)*(1-.932*wait);
  const tip=k.next;
  if(marked){
   const idle=real?.51+.49*sin(1.39*t+side*.62):.914;
   tip.set(s*(.121+.034*idle),1.263+.062*idle,.206+.024*idle);
   if(real){
    const pull=.5+.5*cos(t*.823+.754*side);
    tip.x=s*(.121+.031*pull);
    tip.y=1.246+.078*idle+.018*sin(t*.544);
    tip.z=.181+.023*idle+.028*pull
   }
   tip.y+=max(0,inspect)*(real?.106:.076);
   tip.z+=max(0,inspect)*.028;
   tip.lerp(k.aim.set(s*.135+side*.034,1.409,.571),press);
   k.q.copy(rest).slerp(relaxed,real?.42+.465*idle:0).slerp(rap,press)
  }else{
   person.head.updateWorldMatrix(true,false);
   local.copy(person.root.matrixWorld).invert().multiply(person.head.matrixWorld);
   k.q.setFromRotationMatrix(rot.extractRotation(local)).multiply(ear);
   tip.set(s*.08475,.091,-.002).applyMatrix4(local);
   anchor.set(.002*s,.147,-.041).applyQuaternion(k.q);
   tip.sub(anchor);
   if(pocket>.001){
    tip.lerp(k.aim.set(s*.157,1.044,.172),pocket);
    k.q.slerp(rest,pocket)
   }
  }
  tip.lerp(hand.position,1-lift);
  if(!marked){
   const arc=sin(PI*lift);
   tip.z+=.177*arc;tip.x+=s*.069*arc
  }
  const pole=marked?k.bend.set(s*(.386+.12*press),-1,-.233):k.bend.set(s*(.286+.304*lift),-1,-.329+.909*lift);
  solve(upper,fore,hand,tip,pole,.312,.275,k);
  // Match the wardrobe rig's transported twist across a raised elbow.
  fore.quaternion.setFromUnitVectors(k.elbow,k.fore).multiply(upper.quaternion);
  hand.quaternion.slerp(k.q,lift);
  const curl=marked?.828+.188*press:.566;
  thumb.rotation.x=mix(thumb.rotation.x,marked?-.602-.211*press:-.661,lift);
  thumb.rotation.y=mix(thumb.rotation.y,marked?s*.249:.029*s,lift);
  thumb.rotation.z=mix(thumb.rotation.z,-s*(marked?.454:.207),lift);
  for(let d=0;d<4;d++){
   const [phalanx,tip]=digits[d];
   const flex=curl*(.943+.063*d)-(real&&marked?(1-press)*(.393-.051*d):0);
   phalanx.rotation.x=mix(phalanx.rotation.x,marked?-.884*flex:-.127-.012*d,lift);
   phalanx.rotation.z*=1-lift;
   tip.rotation.x=mix(tip.rotation.x,marked?-1.265*flex:-.211+.015*d,lift)
  }
 }
}
function walkIn(person){
 const k=hollow();
 const legs=[-1,1].map(s=>({
  s,hip:get(person,'thigh'+s),knee:get(person,'calf'+s),foot:get(person,'foot'+s),goal:v()
 }));
 const flex=new T.Quaternion(),axis=v(1,0,0);
 return (u,side,lean,back)=>{
  const reverse=u<.001&&back>.001&&back<.999;
  if(!reverse&&u<.001&&lean<.0001)return;
  const phase=reverse?back:u;
  let drop=0;
  for(const l of legs){
   const step=l.s===side?ease(.009,.476,phase):ease(.518,.986,phase);
   const flight=sin(PI*step);
   // Heel and toe stay on the same two flagstones during stance.
   const facing=person.root.rotation.y,localX=.113*l.s;
   const dx=reverse?-localX*cos(.217):.273*side*(step-u)-localX*mix(cos(.217),cos(.062),step);
   const dz=reverse?.172*(step-back)-localX*side*sin(.217):-(.673+.172*back)*(step-u)-localX*side*mix(sin(.217),sin(.062),step);
   l.goal.set(dx*cos(facing)-dz*sin(facing),.087+.072*flight,dx*sin(facing)+dz*cos(facing));
   if(lean>0)l.goal.applyAxisAngle(axis,-lean);
   const offset=l.goal.x-l.hip.position.x;
   drop=max(drop,l.hip.position.y-l.goal.y-sqrt(max(0,.838**2-l.goal.z*l.goal.z-offset*offset)));
   l.foot.rotation.x=flight*(step-.58)*.536
   if(lean>0)l.foot.quaternion.premultiply(flex.setFromAxisAngle(axis,-lean))
  }
  person.root.position.y-=drop;
  for(const l of legs){
   l.goal.y+=drop;
   solve(l.hip,l.knee,l.foot,l.goal,k.bend.set(.088*l.s,.037,1),.416,.423,k)
  }
 }
}
// Separate the disappearing take from the live one without duplicating the
// skin or presuming that every material shares one compilation key.
function silver(root){
 const fade={value:0},negative={value:0},mark={value:-1};
 let right=-1,left=-1;
 root.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  right=o.skeleton.bones.findIndex(b=>b.name==='take_sleeve-1');
  left=o.skeleton.bones.findIndex(b=>b.name==='take_sleeve1');
  const m=o.material,apply=m.onBeforeCompile,key=m.customProgramCacheKey();
  if(m.userData.zero)return;
  m.userData.zero=true;m.customProgramCacheKey=()=>key+'-zero-grain';
  m.onBeforeCompile=function(shader,renderer){
   apply.call(this,shader,renderer);
   shader.uniforms.faded=fade;shader.uniforms.negativeCopy=negative;
   // Paint frayed tape onto the actual moving sleeve. Bind-space markings
   // follow even the compound elbow and the asymmetric cuff seam.
   shader.uniforms.sleeveMark=mark;
   shader.vertexShader='uniform float sleeveMark;varying float markedWrist;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    markedWrist=1.-step(.5,abs(skinIndex.x-sleeveMark));`);
   shader.fragmentShader='varying float markedWrist;\n'+shader.fragmentShader.replace('#include <specularmap_fragment>',`
    if(markedWrist>.5){
     float cuff=1.126-costumeXYZ.y;
     float a=atan(costumeXYZ.z-.004,abs(costumeXYZ.x)-.186);
     float t=cuff+.0037*sin(a+.47)+.0018*sin(4.*a+.21)+.00051*sin(17.*a);
     float fuzz=.00085*sin(a*26.)*sin(a*5.+cuff*239.);
     float d=max(.014-abs(t-.155),.0086-abs(t-.198+sin(a)*.002))+fuzz;
     float mean=clamp(fwidth(cuff),.00064,.0042);
     float band=smoothstep(-mean,mean,d);
     float overlap=.12*exp(-abs(a-.49)*28.);
     float stitch=.03*cos(a*96.)+.035*sin(cuff*2467.);
     float rag=1.-overlap+stitch-.19*exp(-abs(d)*728.);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.781,.663,.461)*rag,band);
     totalEmissiveRadiance+=vec3(.143,.116,.073)*band;
    }
    #include <specularmap_fragment>`);
   shader.fragmentShader='uniform float faded,negativeCopy;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float grey=dot(outgoingLight,vec3(.28,.59,.13));
    outgoingLight=mix(outgoingLight,vec3(.67,.83,.88)*grey+.0017,negativeCopy*.35);
    if(faded>.001){
     float front=1.-smoothstep(.12,1.72,costumeXYZ.y);
     float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     float age=faded+.34*sin(3.14159*faded)*(front-.5);
     if(grain<age)discard;
     outgoingLight=mix(outgoingLight,(grey+.111)*vec3(.81,.91,.92),smoothstep(.05,.57,age));
    }
    #include <opaque_fragment>`)
  }
 });
 return (f,real,film)=>{fade.value=f;negative.value=real?0:1;mark.value=film>.12?-1:real?left:right}
}
function visitor(g,a,side){
 const man=student(g,'lin'),walk=walkIn(man),root=man.root;
 const hands=[arm(man,a,-1),arm(man,a,1)],shade=silver(root);
 const floor=group(g),mat=a.shadow(floor,0,.003,-.059,.923,.656).material.clone();
 for(const s of [-1,1])a.shadow(floor,.116*s,.0031,-.071,.32,.512);
 floor.traverse(m=>{if(m.isMesh)m.material=mat});
 const id=get(man,'id').children[0],watch=v();
 const front=get(man,'cam'),tally=group(front,.044,.037,.079);
 cyl(tally,lit(0xff351d),0,0,0,.01,.002,'z');
 a.glow(tally,0xff290f,0,0,.006,.089,.085,.836);
 let call=0,prior=null,after=null,back=0,inspect=0;
 return (state,t,dt,film,knock)=>{
  const real=state.trueSide===side,chosen=state.side===side;
  const turn=chosen?ease(.489,.998,state.open||0):0;
  const gone=Math.max(cap(state.erase||0),chosen?0:ease(.8,1,state.open||0));
  const fade=Math.max(gone,real?ease(.02,.65,film):0);
  root.visible=floor.visible=fade<.995;
  if(!root.visible){call=0;return}
  const replied=state.knocks>0&&state.heard>=state.knocks*(side<0?1:2);
  if(prior!==state){after=null;back=inspect=0}
  if(!replied)after=null;
  if(replied&&after===null)after=t;
  back=after===null?max(0,back-dt/.326):ease(.266,1.082,t-after);
  const x=-side*(.338-.273*turn),z=.707-.673*turn+.172*back*(1-turn);
  root.position.set(x,.0006,z);floor.position.set(x,0,z);
  // Reach the outer door skin with the first knuckle. The inside wrist
  // travels farther. Counter-rotate the ankles so neither shoe slides.
  const lean=((real?1:-1)*side<0?.06146:.02075)*knock;
  root.rotation.set(lean,PI-side*(.217-.155*turn),0,'YXZ');
  const age=state.caller&&state.callUntil?6.72-(state.callUntil-t):2;
  const pocket=state.caller===side?ease(.015,.301,age)*(1-ease(.341,.781,age)):0;
  const active=state.caller===side&&!state.film&&age>.291;
  const reading=state.caller===side?.32:1;
  const focus=state.side&&!state.film&&!state.open?(chosen?reading:-1):0;
  inspect=mix(inspect,focus,1-Math.exp(-8.4*dt));
  call=prior===state?cap(call+(active?1:-1)*dt/.481):Number(active);prior=state;
  const tilt=real?.013*cos(t*.678):-.031;
  const gaze=real?.115*sin(t*.71):.022;
  const life=real?1:.831;
  const tapeArm=real?1:-1;
  // The two people speak different lines only after crossing the threshold.
  const spoken=chosen&&state.phase==='opening'&&state.message?.who==='林砚';
  const elapsed=spoken?state.timer-2.23:0;
  const first=ease(0,.17,elapsed)*(1-ease(.59,.84,elapsed));
  const last=ease(.98,1.19,elapsed)*(1-ease(real?2.5:2.05,real?2.78:2.39,elapsed));
  const response=first+last;
  const nod=real?.061*first-.039*last:.023*last;
  man.pose(life*t+(side<0?0:1.217),dt,{
   gazeAt:watch.set(.194*turn,1.574,-1.63*turn),film:real?0:film,emotion:real?'afraid':'tired',
   speed:.47*sin(PI*turn),walkPhase:PI*(2*turn+(side>0?1:0)),
   look:mix((gaze-side*.198)*(1-film)-.118*call*tapeArm,-.077+.06*side+nod,turn),
   pitch:tilt+.01*call+.034*knock+.012*turn-.71*lean+nod,
   talk:active&&age>.984&&!(age>3.378&&age<3.871)?.617:knock*.227+response*(real?.86:.66)
  });
  for(let i=0;i<2;i++){
   const marked=(i?1:-1)===tapeArm;
   hands[i]({marked,contact:marked,beat:knock,answer:ease(0,1,call),pocket,film,hide:fade>.36||film>.065,t,real,side,open:turn,inspect,response})
  }
  walk(turn,side,lean,back);
  tally.visible=film>.49&&!real;
  shade(fade,real,film);
  if(id)id.visible=fade<.31;
  mat.opacity=.973*(1-fade)
 }
}
function abandoned(g,a){
 const floor=group(g);floor.visible=false;
 const skin=new Skin({cam:{p:v(),index:0}},false);camcorder(skin);
 const geo=skin.bake();geo.computeBoundingBox();geo.computeBoundingSphere();
 const shell=phong(0xffffff);shell.vertexColors=true;
 const prop=group(floor,0,-geo.boundingBox.min.y+.001,0);
 mesh(prop,geo,shell);
 const tag=a.printMat(337,96,'#d9bb7f',(c,w,h)=>print(c,'CAM 03',w*.5,52,65,'#2e251d','Consolas','center'));
 plane(prop,tag,.109,0,.028,.092,.027,-.16);
 const red=lit(0xff2010);
 cyl(prop,red,.044,.037,.077,.009,.004,'z');
 cyl(prop,red,.035,.068,.021,.006,.004,'y');
 const glint=a.glow(prop,0xff3222,.041,.046,.087,.093,.092,.75);
 a.shadow(floor,0,.003,0,.52,.542);
 cord(prop,a.dark,[[-.056,-.002,.03],[-.141,-.053,.092],[-.162,-.056,.196],[-.106,-.057,.261],[-.154,-.057,.291],[-.193,-.057,.159],[-.064,-.031,-.074]],.004,42);
 const cast=point(floor,0xffdb98,.041,.287,-.091,0,1.12);
 return (side,k,off)=>{
  floor.visible=k>.01;
  if(!floor.visible)return;
  floor.position.set(-side*.338,.0001,.712);floor.rotation.y=PI-.542*side;
  cast.intensity=.132*k;
  red.color.setHex(0xff432d).multiplyScalar(.037+.98*(1-off));
  glint.material.opacity=.721*(1-off)
 }
}
export function callers(root,a){
 const both=[visitor(root,a,-1),visitor(root,a,1)],camera=abandoned(root,a);
 const strikes=[{age:1},{age:1}];
 let last=0,prior=null;
 return (state,t,dt,film)=>{
  const sound=state.knocking||0;
  if(state!==prior){last=0;for(const hit of strikes)hit.age=1;prior=state}
  for(let k=0;k<2;k++){
   const s=k?1:-1;
   const hit=strikes[k];
   if(sound===s&&sound!==last)hit.age=0;
   hit.age+=dt;
   const beat=state.film||state.open||state.erase?0:ease(0,.092,hit.age)*(1-ease(.153,.358,hit.age));
   both[k](state,t,dt,film,beat)
  }
  last=sound;
  camera(state.trueSide,ease(.39,.87,state.erase||0),state.phase==='finish'?1:ease(4.56,4.694,state.timer||0))
 }
}
