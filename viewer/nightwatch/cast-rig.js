// Body coordinates are relative to root. Limbs solve in this space, so a cut
// between the auditorium and the plaza never changes the hand-to-camera grip.
import * as T from 'three';
import {v,pi,sin,cos,sqrt,lerp,sat,smooth,frame,sides,gauss} from './cast-tools.js';

const palmPitch=[-.029,-.0095,.010,.029];
export const fingerLine=d=>[palmPitch[d],.073-(d===0?.005:d===3?.014:0),-.002];
export const digitLen=d=>[.071,.078,.074,.063][d];
const E=(x=0,y=0,z=0,order)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,order));
const yDown=v(0,-1,0);

export function bind(actor){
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
 joint('head',[0,1.538,.021],'spine');
 joint('jaw',[0,1.591,.077],'head');
 joint('lids',[0,1.642,.109],'head');
 joint('brows',[0,1.66,.109],'head');
 joint('gaze',[0,1.642,.109],'head');
 joint('id',[.062,1.282,.131],'spine');
 joint('cam',[-.034,1.626,.256]);
 for(const s of sides){
  joint('thigh'+s,[s*.093,.926,0]);
  joint('calf'+s,[s*.093,.51,0]);
  joint('foot'+s,[s*.093,.087,0]);
  joint('arm'+s,[s*.186,1.438,.004]);
  joint('sleeve'+s,[s*.186,1.126,.004]);
  joint('hand'+s,[s*.186,.851,.004]);
  for(let d=0;d<4;d++){
   const [x,y,z]=fingerLine(d),p=[s*(.186+x),.851+y,.004+z],k='f'+s+d;
   joint(k,p,'hand'+s);
   joint(k+'b',[p[0],p[1]+digitLen(d)*.48,p[2]],k)
  }
  joint('thumb'+s,[s*.22,.875,-.013],'hand'+s)
 }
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

function grasp(b,s,curl,spread,film){
 for(let d=0;d<4;d++){
  const k='f'+s+d;
  const bend=1+.135*(d-1.5);
  const flex=lerp(curl,s<0?[.836,.658,.512,.533][d]:[.468,.409,.438,.765][d],film);
  b[k].rotation.set(-flex*.88*bend,0,s*(1.5-d)*spread);
  b[k+'b'].rotation.x=-flex*1.25;
 }
 const held=s<0?film:0;
 b['thumb'+s].rotation.set(lerp(-.28-.54*curl,.425,held),s*(.26+.31*film-.29*held),-s*(.53-.13*curl+.57*held))
}

export function animator(rig,who,restore,extras){
 const b=rig.node,first=who==='first',niu=who==='niu';
 let stride=0;
 const handRest={},handCamera={};
 for(const s of sides){
  handRest[s]=E(-pi,-s*pi/2,0,'YXZ');
  handCamera[s]=s<0?frame(v(0,.18,1),v(-1,0,0)):frame(v(-.146,.061,1),v(0,-1,0))
 }
 return function pose(t=0,dt=0,options={}){
  const seat=sat(options.seat||0),film=sat(options.film||0),cover=sat(options.cover||0)*(1-film);
  const reach=sat(options.reach||0)*(1-film)*(1-cover);
  const speed=Math.abs(options.speed||0),walk=sat(speed*1.1)*(1-seat);
  const human=first?sat(options.human??1):1,ghost=1-human;
  const clock=t+(niu?1.13:first?2.75:0);
  const syllables=.53+.245*sin(clock*14.17)+.218*sin(clock*25.4+.48)+.067*cos(clock*9.55);
  const talk=sat(options.talk||0)*sat(syllables+.08);
  const breath=sin(clock*1.92),idle=1-walk;
  restore.value=human;
  stride=(stride+Math.min(.2,Math.max(0,dt))*speed*(speed>2.1?3.22:4.45))%(2*pi);
  const sway=sin(stride)*walk,run=sat((speed-1.95)/1.55)*walk;
  const hipY=.924-(.022+.058*run)*walk+.018*Math.cos(stride*2)*walk-.368*seat;
  const hipZ=seat*-.051,hipX=sway*.027+.004*sin(clock*1.2)*idle;
  const hips=b.hips.position.set(hipX,hipY,hipZ);
  b.hips.rotation.set(-.042*seat,.102*sway,-.026*sway);
  const spine=b.spine;
  spine.position.set(hipX,hipY+.038+.0029*breath,hipZ);
  spine.rotation.set(.022+run*.213+.126*seat+.154*ghost+.11*cover+.006*breath,
   -.105*sway+.012*sin(clock*.89),-.035*sway-.01*breath,'YXZ');
  const chest=(x,y,z)=>v(x,y,z).applyQuaternion(spine.quaternion).add(spine.position);
  const tilt=ghost*(.31+.13*sin(clock*2.31));
  b.head.rotation.set((options.pitch||0)-spine.rotation.x*.91+.009*breath+.024*walk+.084*cover,
   (options.look||0)+.062*sway+.022*sin(clock*1.41),tilt+.013*sin(clock*1.12)+.053*cover+.012*talk,'YXZ');
  // Slow blinks and saccades prevent an exposed, stationary head from staring.
  const cycle=(clock+1.1)%4.71,blink=Math.max(.978*cover,
   gauss((cycle-1.67)*23)+.71*gauss((cycle-2.016)*31));
  b.lids.position.y=.104-.0108*blink*(.42+.58*human);
  b.brows.position.y=.122+.0021*talk+.00047*breath+.001*ghost-.0017*cover;
  b.brows.rotation.z=.01*sin(clock*1.3)+.013*talk;
  b.gaze.position.x=.00096*sin(Math.floor(clock*1.2)*7.13)+.00054*sin(clock*.97)+.0016*sin(options.look||0);
  b.gaze.position.y=.104+.0007*sin(clock*.86);
  b.jaw.rotation.x=.025*talk+.018*ghost;
  b.jaw.position.y=.053-.0075*talk-.014*ghost*(.56+.35*sin(16*clock));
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

  const lens=b.cam;
  lens.position.copy(chest(-.034,.662-.031*seat,.005));
  lens.position.z+=.254;
  lens.position.y-=.165*(1-film);
  lens.quaternion.identity();
  lens.visible=film>.015;
  extras.screen.value=film;
  extras.chest.visible=human>.27;
  for(const s of sides){
   const shoulder=chest(s*.186,.474,.004);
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
    const k=reach*(s<0?1:.57);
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
   if(film){
    target.lerp(lens.position.clone().add(s<0?v(-.1026,-.036,-.026):v(.024,-.098,.024)),film);
    q.slerp(handCamera[s],film);
    pole.lerp(v(s*.79,-1,.154),film);
    curl=lerp(curl,s<0?.5:.4,film);spread=lerp(spread,.016,film)
   }
   hand.position.copy(solve(b['arm'+s],b['sleeve'+s],shoulder,target,pole,.312,.275));
   hand.quaternion.copy(q);
   grasp(b,s,curl,spread,film)
  }
 }
}
