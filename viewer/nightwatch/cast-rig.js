// Body coordinates are relative to root. Limbs solve in this space, so a cut
// between the auditorium and the plaza never changes the hand-to-camera grip.
import * as T from 'three';
import {v,pi,sin,cos,sqrt,lerp,sat,smooth,frame,sides,gauss} from './cast-tools.js';

const palmPitch=[-.029,-.0095,.010,.029];
export const fingerLine=d=>[palmPitch[d],.073-(d===0?.005:d===3?.014:0),-.002];
export const digitLen=d=>[.071,.078,.074,.063][d];
const E=(x=0,y=0,z=0,order)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,order));
const yDown=v(0,-1,0),noTurn=new T.Quaternion();

export function bind(actor,niu=false){
 const bones=[],node={},rest={};
 function joint(name,xyz,parent){
  const b=new T.Bone(),p=v(...xyz);
  rest[name]={p,index:bones.length};node[name]=b;bones.push(b);
  b.name='take_'+name;b.position.copy(p);
  if(parent){b.position.sub(rest[parent].p);node[parent].add(b)}
  else actor.add(b);
  return b
 }
 joint('hips',[0,.926,0]);
 joint('spine',[0,.964,0]);
 joint('hem',[0,.964,0],'spine');
 joint('neck',[0,1.479,-.008],'spine');
 joint('head',[0,1.538,.021],'neck');
 if(niu)joint('specs',[0,1.538,.021],'head');
 joint('jaw',[0,1.591,.077],'head');
 joint('lids',[0,1.642,.109],'head');
 joint('otherLid',[0,1.642,.109],'head');
 joint('brows',[0,1.66,.109],'head');
 joint('otherBrow',[0,1.66,.109],'head');
 joint('gaze',[0,1.642,.109],'head');
 joint('id',[.062,1.282,.131],'spine');
 joint('cam',[-.034,1.626,.256]);
 for(const s of sides){
  joint('thigh'+s,[s*.093,.926,0]);
  joint('calf'+s,[s*.093,.51,0]);
  joint('foot'+s,[s*.093,.087,0]);
  const arm=joint('arm'+s,[s*.186,1.438,.004]);
  const cuff=joint('sleeve'+s,[s*.186,1.126,.004]);
  // The theatre twists the torso after pose(), and the tripod and the
  // recorded player both solve their wrists again. Evaluate the half-angle
  // in cuff space when matrices are composed, after any such correction.
  const elbow=joint('elbow'+s,[s*.186,1.126,.004],'sleeve'+s);
  const compose=elbow.updateMatrix;
  elbow.updateMatrix=function(){
   this.quaternion.copy(cuff.quaternion).invert().multiply(arm.quaternion).slerp(noTurn,.5);
   compose.call(this)
  };
  joint('hand'+s,[s*.186,.851,.004]);
  for(let d=0;d<4;d++){
   const [x,y,z]=fingerLine(d),p=[s*(.186+x),.851+y,.004+z],k='f'+s+d;
   joint(k,p,'hand'+s);
   joint(k+'b',[p[0],p[1]+digitLen(d)*.48,p[2]],k)
  }
  joint('thumb'+s,[s*.22,.875,-.013],'hand'+s)
 }
 // A soft collar compresses against the chin during a downward glance.
 joint('collar',[0,1.49,0],'spine');
 actor.updateMatrixWorld(true);
 return {bones,node,rest,skeleton:new T.Skeleton(bones)}
}

// Analytic elbow/knee bend, with a pole that stays stable when the limb is
// almost straight. Limbs are not stretched to make a missed target fit.
function solve(a,b,from,to,pole,one,two){
 const dir=v().subVectors(to,from),d=Math.min(dir.length(),one+two-.00002);
 dir.normalize();
 const along=(one*one+d*d-two*two)/(2*d),off=sqrt(Math.max(0,one*one-along*along));
 pole.addScaledVector(dir,-dir.dot(pole)).normalize();
 const joint=from.clone().addScaledVector(dir,along).addScaledVector(pole,off);
 const tip=from.clone().addScaledVector(dir,d);
 a.position.copy(from);
 b.position.copy(joint);
 a.quaternion.setFromUnitVectors(yDown,v().subVectors(joint,from).normalize());
 b.quaternion.setFromUnitVectors(yDown,v().subVectors(tip,joint).normalize());
 return tip
}

// The index finger rests on the outside hinge. Flex the remaining fingers
// separately, keeping the palm and other knuckles away from the lens.
const hingeCurl=[-.123,-.679,-.883,-1.049],hingeTip=[-.292,-1.135,-1.279,-1.303];
const hingeSplay=[-.072,-.046,-.003,.051];
const padOffset=v(0,digitLen(0)*.413,-.0074).applyQuaternion(E(hingeTip[0]))
 .add(v(0,digitLen(0)*.48,0)).applyQuaternion(E(hingeCurl[0],0,hingeSplay[0]))
 .add(v(-fingerLine(0)[0],fingerLine(0)[1],-.002));
const hingeFrame=frame(v(.084,.935,-.326),v(-.66,.17,.78));
const halfLift=frame(v(.25,.12,1),v(-.99,.1,.4));

function grasp(b,s,curl,spread,film,adjust){
 for(let d=0;d<4;d++){
  const k='f'+s+d;
  const bend=1+.135*(d-1.5);
  const flex=lerp(curl,s<0?[.836,.658,.512,.533][d]:[.468,.409,.438,.765][d],film);
  b[k].rotation.set(-flex*.88*bend,0,s*(1.5-d)*spread);
  b[k+'b'].rotation.x=-flex*1.25;
  if(adjust){
   const j=b[k].rotation,tip=b[k+'b'].rotation;
   j.set(lerp(j.x,hingeCurl[d],adjust),0,lerp(j.z,hingeSplay[d],adjust));
   tip.x=lerp(tip.x,hingeTip[d],adjust)
  }
 }
 const held=s<0?film:0;
 b['thumb'+s].rotation.set(lerp(-.28-.54*curl,.425,held),s*(.26+.31*film-.29*held),-s*(.53-.13*curl+.57*held));
 if(adjust)b['thumb'+s].quaternion.slerp(E(-.393,.07,-.867),adjust)
}

export function animator(rig,who,restore,extras){
 const b=rig.node,first=who==='first',niu=who==='niu';
 let stride=0,lastTime=-1,turnYaw=0,turnPitch=0,followYaw=0,followPitch=0,lagX=0,lagY=0;
 const upperDir=v(),lowerDir=v(),bendQ=new T.Quaternion();
 const attention=v(),hinge=v(),pad=v(),inHead=new T.Quaternion(),lift=new T.Quaternion();
 const targetEye=v(),pivot=v(0,.052,-.027),restNeck=v(0,.059,.029),toward=v();
 const handRest={},handCamera={};
 // Close faster than open. The slight offset between the eyes keeps the lid
 // edges from popping through the cornea during a fast cut.
 const blinkAt=(t,peak)=>{
  const d=t-peak;
  return smooth(-.086,-.006,d)*(1-smooth(.04,.181,d))
 };
 for(const s of sides){
  handRest[s]=E(-pi,-s*pi/2,0,'YXZ');
  handCamera[s]=s<0?frame(v(0,.18,1),v(-1,0,0)):frame(v(-.146,.061,1),v(0,-1,0))
 }
 return function pose(t=0,dt=0,options={}){
  const seat=sat(options.seat||0),film=sat(options.film||0),cover=sat(options.cover||0)*(1-film);
  const reach=sat(options.reach||0)*(1-film)*(1-cover);
  const speed=Math.abs(options.speed||0),walk=sat(speed*1.1)*(1-seat);
  const fake=niu&&!!options.impostor;
  const adjust=niu?sat(options.adjust||0)*(1-smooth(0,.209,film))*(1-cover)*(1-smooth(.31,.78,reach)):0;
  const pressure=smooth(.861,1,adjust);
  const target=options.gazeAt,live=target&&Number.isFinite(target.x+target.y+target.z);
  // Cuts and still frames initialise immediately. Each actor owns its own
  // turn and ocular response, even when several doubles share one mesh.
  const cut=lastTime<0||t<lastTime||t-lastTime>.28||!(dt>=0&&dt<.28);
  if(t===lastTime)dt=0;
  lastTime=t;
  const human=first?sat(options.human??1):1,ghost=1-human;
  const clock=t+(niu?1.13:first?2.75:0);
  const syllables=.53+.245*sin(clock*14.17)+.218*sin(clock*25.4+.48)+.067*cos(clock*9.55);
  const talk=sat(options.talk||0)*sat(syllables+.08);
  const afraid=options.emotion==='afraid'?1:Math.max(cover,first?.75*human*(1-film):0);
  const tired=options.emotion==='tired'?1:0,warm=options.emotion==='warm'?1:0;
  const alert=options.emotion==='alert'?1:0;
  const draw=clock*(niu?1.83:1.72)+.176*sin(clock*.654)+.074*walk;
  const breath=.81*sin(draw)+.147*sin(2*draw-.422)+.058*cos(clock*.473);
  const inhale=breath*(1+.25*afraid+.15*tired)*(1-.67*walk-.731*film);
  const idle=1-walk;
  restore.value=human;
  stride=Number.isFinite(options.walkPhase)?options.walkPhase%(2*pi):
   (stride+Math.min(.2,Math.max(0,dt))*speed*(speed>2.1?3.22:4.45))%(2*pi);
  const sway=sin(stride)*walk,run=sat((speed-1.95)/1.55)*walk;
  const hipY=.924-(.022+.058*run)*walk+.018*Math.cos(stride*2)*walk-.368*seat;
  const hipZ=seat*-.051,hipX=sway*.027+.004*sin(clock*1.2)*idle;
  const hips=b.hips.position.set(hipX,hipY,hipZ);
  b.hips.rotation.set(-.042*seat,.102*sway,-.026*sway);
  const spine=b.spine;
  spine.position.set(hipX,hipY+.038+.0057*inhale,hipZ-.00186*inhale);
  spine.scale.set(1+.00398*inhale,1+.0026*inhale,1+.016*inhale);
  spine.rotation.set(.022+run*.213+.126*seat+.154*ghost+.11*cover+.024*tired-.015*alert-.0123*inhale,
   -.105*sway+.012*sin(clock*.89),-.035*sway-.01*breath,'YXZ');
  b.hem.position.set(0,.059*seat+.008*walk,.011*seat+.004*walk);
  const chest=(x,y,z)=>v(x,y,z).applyQuaternion(spine.quaternion).add(spine.position);
  const tilt=ghost*(.31+.13*sin(clock*2.31));
  const look=options.look||0,pitch=options.pitch||0;
  const loose=(1-smooth(0,.185,film))*(1-cover);
  let wantYaw=look,wantPitch=pitch;
  if(live&&loose>0){
   spine.worldToLocal(attention.copy(target));
   const x=attention.x,z=attention.z-.084,h=Math.hypot(x,z);
   const weight=smooth(.07,.5,z/Math.max(.001,h))*loose;
   wantYaw+=Math.max(-.187,Math.min(.187,(Math.atan2(x,z)-look)*.39))*weight;
   wantPitch+=Math.max(-.081,Math.min(.081,(Math.atan2(.679-attention.y,h)-pitch)*.36))*weight
  }
  if(cut||loose===0){
   turnYaw=followYaw=look;turnPitch=followPitch=pitch
  }else{
   const u=1-Math.exp(-(fake?54:19)*dt),r=1-Math.exp(-(fake?23:11.6)*dt);
   followYaw=lerp(followYaw,wantYaw,u);followPitch=lerp(followPitch,wantPitch,u);
   turnYaw=lerp(turnYaw,followYaw,r);turnPitch=lerp(turnPitch,followPitch,r)
  }
  b.head.rotation.set(turnPitch-spine.rotation.x*.91+.009*breath+.024*walk+.084*cover+(.069*tired-.028*alert-.015*afraid)*(1-film)+.041*adjust-.023*pressure,
   turnYaw+.062*sway+.022*sin(clock*1.41),tilt+.013*sin(clock*1.12)+.053*cover+.012*talk-.044*warm-.027*adjust,'YXZ');
  // The head rotates about the upper cervical joint under the ears.
  // Part of each turn travels through the neck before reaching the skull.
  const press=smooth(.032,.339,b.head.rotation.x+.094*ghost);
  b.collar.position.y=.526-.01981*press;
  const gaze=b.head.quaternion,neck=b.neck;
  const tiltPart=.211*(1-film);
  neck.rotation.set(b.head.rotation.x*tiltPart,b.head.rotation.y*.284,
    b.head.rotation.z*.24,'YXZ');
  gaze.premultiply(neck.quaternion.clone().invert());
  b.head.position.copy(restNeck).add(pivot).sub(toward.copy(pivot).applyQuaternion(gaze));
  // The upper neck extends slightly before the chin reaches the ribbing.
  b.head.position.y+=(.0056+.0051*ghost)*press*(1-film);
  if(niu){
   b.specs.rotation.x=-.025*pressure;
   b.specs.position.z=.00251*pressure
  }
  const cycle=((clock+1.1)%14.29+14.29)%14.29;
  const blink=dt=>Math.max(blinkAt(cycle+dt,1.67),.734*blinkAt(cycle+dt,1.953),
   blinkAt(cycle+dt,5.13),blinkAt(cycle+dt,9.79),.9*blinkAt(cycle+dt,12.96));
  const hood=(tired*.00221+warm*.00081-alert*.0009-afraid*.00069)*(1-film);
  for(const s of sides){
   const mirrorTime=cycle-.043*s;
   const mirrorBlink=fake?Math.max(blinkAt(mirrorTime,2.54),blinkAt(mirrorTime,8.80),
    .88*blinkAt(mirrorTime,9.073),blinkAt(mirrorTime,9.351)):0;
   const shut=Math.max(cover*.988,fake?mirrorBlink:blink(.007*s),.126*adjust)*(.51+.49*human);
   extras.face[s<0?'x':'y']=shut;
   const lid=s<0?b.lids:b.otherLid,eyebrow=s<0?b.brows:b.otherBrow;
   lid.position.y=.104-(niu?.00986:.00912)*shut-hood*(1-shut);
   lid.position.z=.088+shut*.00202;
   eyebrow.position.y=.122+.00186*talk+.00048*breath+.001*ghost-.0016*cover+
    (.00269*afraid+.00153*alert-.00144*tired+.00047*warm)*(1-film)+.00134*afraid*(1-.39*s);
   eyebrow.position.x=-s*(.00142*afraid+.00052*tired);
   eyebrow.position.z=.088+.00082*afraid+.00041*tired;
   eyebrow.rotation.z=.006*sin(clock*1.3)+.009*talk+.006*s*warm-.031*s*afraid
  }
  // A projected target is optional. Clamp travel to keep each iris under
  // its own eyelids. Looking behind the shoulder does not invert the eyes.
  const drift=clock*1.02+.178*sin(clock*.988),step=Math.floor(drift);
  const settle=smooth(.01,.093,drift-step);
  const flick=lerp(sin((step-1)*5.217),sin(step*5.217),settle);
  let eyeX=.00079*flick+.00042*sin(clock*.82)+.00128*sin(options.look||0);
  let eyeY=.00051*sin(clock*.94)+.00052*flick-.0007*tired;
  // Even without a world-space mark the eyes lead a request to turn.
  // A reflection tracks only after the head has started moving.
  if(!fake){
   eyeX+=.0111*Math.sin(look-turnYaw)*loose;
   eyeY-=.0111*Math.sin(pitch-turnPitch)*loose
  }
  if(live){
   b.head.worldToLocal(targetEye.copy(target));
   targetEye.y-=.104;targetEye.z-=.078;
   const d=Math.max(.0001,targetEye.length());
   const visible=smooth(-.2,.51,targetEye.z/d)*(1-film);
   eyeX=lerp(eyeX,.01115*targetEye.x/d+.00029*flick,visible);
   eyeY=lerp(eyeY,.0107*targetEye.y/d+.00023*breath,visible)
  }
  if(fake&&loose){
   const delay=cut?0:1-Math.exp(-dt/.228);
   if(cut){lagX=0;lagY=0}
   lagX=lerp(lagX,eyeX,delay);lagY=lerp(lagY,eyeY,delay);
   eyeX=lagX;eyeY=lagY
  }else{lagX=eyeX;lagY=eyeY}
  eyeY-=.00092*adjust;
  b.gaze.position.x=Math.max(-.0054,Math.min(.0054,eyeX))*(1-.85*film);
  b.gaze.position.y=.104+Math.max(-.0027,Math.min(.0024,eyeY))*(1-.85*film);
  extras.mood.set(afraid,warm,tired,alert);
  extras.face.z=clock;extras.face.w=talk;
  b.jaw.rotation.x=.025*talk+.018*ghost;
  b.jaw.position.y=.053-.00694*talk-.00186*afraid-.00074*alert-.014*ghost*(.56+.35*sin(16*clock));
  b.id.rotation.set(.009+.032*walk+.04*Math.abs(sway),-.2,.057+.135*sway+.015*breath);
  for(const s of sides){
   const p=stride+(s>0?0:pi),step=sin(p);
   const kneeTarget=hips.clone().addScaledVector(v(1,0,0),.093*s);
   const lift=Math.max(0,cos(p))*walk;
   const ankle=v(s*(.113+seat*.017),.087+(.079+.086*run)*lift,
     step*walk*(.23+.092*run)+seat*(.431+.035*s));
   const foot=b['foot'+s];
   foot.position.copy(solve(b['thigh'+s],b['calf'+s],kneeTarget,ankle,v(s*.077,.03,1),.416,.423));
   foot.rotation.set(-step*lift*.36,s*(.114+.082*seat),0)
  }

  // Close both hands round the camera before bringing it to the eye.
  // Palm targets follow the rigid body throughout the visible lift.
  const clasp=smooth(0,.22,film),up=smooth(.22,1,film);
  const lens=b.cam;
  lens.position.copy(chest(-.034,.662-.031*seat,.005));
  lens.position.z+=.261+.025*(1-up)+.039*ghost;
  lens.position.y-=(.437-.079*seat)*(1-up);
  lens.position.x+=.014*(1-up);
  lens.quaternion.identity();
  lens.visible=film>=.22;
  extras.screen.value=lens.visible?1:0;
  extras.chest.visible=human>.27;
  for(const s of sides){
   const shoulder=chest(s*.183,.467,.004);
   const set=s<0?adjust:0;
   shoulder.y+=.012*set;
   const phase=-s*sway,turn=sin(clock+.11*s);
   const hand=b['hand'+s];
   const target=shoulder.clone().add(v(s*(.062+.008*turn),-.575+.124*walk+.182*run,.043+phase*(.25+.143*run)+run*.054));
   const q=handRest[s].clone().multiply(E(-.08,-phase*.6,-phase*s*.37));
   const pole=v(s*.32,-.34,-1);
   let curl=.318+.13*walk,spread=.022;
   if(seat){
    target.lerp(chest(s*.14,.117,.312),seat);
    q.slerp(frame(v(-s*.34,-.34,1),v(0,1,0)),seat);
    pole.lerp(v(s*.54,-1,-.25),seat)
   }
   if(reach){
    const k=reach*(s<0?1-set:.57);
    target.lerp(shoulder.clone().add(v(-s*.058,.046,.572)),k);
    q.slerp(frame(v(s*.05,.28,1),v(s*.46,.95,0)),k);
    pole.lerp(v(s*.4,-1,-.2),k);
    curl=lerp(curl,.29,k);spread=lerp(spread,.109,k)
   }
   if(cover){
    const skull=chest(0,.574,.021);
    target.lerp(skull.add(v(s*.069,.018+s*.016,.172+.022*(s>0))),cover);
    q.slerp(E(-.078,s*.32,s*.41),cover);
    pole.lerp(v(s*.45,-1,-.03),cover);
    curl=lerp(curl,.068,cover);spread=lerp(spread,.094,cover)
   }
   if(set){
    // Work in actor space. Follow the animated rim, including its slight
    // movement on the bridge, so a rotated or seated subject still makes contact.
    hinge.set(-.0609,.1081,.0967);
    for(const j of [b.specs,b.head,neck,spine]){j.updateMatrix();hinge.applyMatrix4(j.matrix)}
    inHead.copy(spine.quaternion).multiply(neck.quaternion).multiply(gaze).multiply(hingeFrame);
    pad.copy(padOffset).applyQuaternion(inHead);
    const rise=smooth(0,.908,set),arc=sin(pi*rise);
    target.lerp(hinge.sub(pad),rise);
    target.x-=.076*arc;target.y-=.056*arc;target.z+=(.212-.107*seat)*arc;
    const wrist=smooth(.008,.924,set);
    lift.copy(halfLift).slerp(inHead,wrist);
    q.slerp(halfLift,wrist).slerp(lift,wrist);
    pole.lerp(v(-.29,-1,.46),smooth(.015,.721,set))
   }
   if(film){
    target.lerp(lens.position.clone().add(s<0?v(-.1026,-.036,-.026):v(.024,-.098,.024)),clasp);
    q.slerp(handCamera[s],clasp);
    pole.lerp(v(s*.79,-1,.154),clasp);
    curl=lerp(curl,s<0?.5:.4,clasp);spread=lerp(spread,.016,clasp)
   }
   hand.position.copy(solve(b['arm'+s],b['sleeve'+s],shoulder,target,pole,.312,.275));
   // Transport the fabric around the actual bend axis. A bisector ring
   // keeps the elbow rounded without letting two capped sleeves intersect.
   const arm=b['arm'+s],cuff=b['sleeve'+s];
   upperDir.subVectors(cuff.position,arm.position).normalize();
   lowerDir.subVectors(hand.position,cuff.position).normalize();
   cuff.quaternion.copy(bendQ.setFromUnitVectors(upperDir,lowerDir)).multiply(arm.quaternion);
   hand.quaternion.copy(q);
   grasp(b,s,curl,spread,clasp,smooth(.14,.887,set))
  }
 }
}
