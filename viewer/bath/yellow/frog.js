import * as T from 'three';
import {sculpt} from './sculpt.js';
import {finishSkin} from './skin.js';
import {updateNormals} from '../surfaceNormals.js';

const {clamp,damp,smoothstep}=T.MathUtils;
const V=T.Vector3;

// Joint matrices map rest positions straight into the torso's local space.
function joint(x,y,z) {
  const center=new V(x,y,z), offset=new V();
  const matrix=new T.Matrix4(), rotation=new T.Euler(0,0,0,'ZXY');
  function pose(rx,ry,rz,parent,shiftX=0,shiftY=0,shiftZ=0) {
    matrix.makeRotationFromEuler(rotation.set(rx,ry,rz));
    offset.copy(center).applyMatrix4(matrix).negate().add(center);
    offset.x+=shiftX;
    offset.y+=shiftY;
    offset.z+=shiftZ;
    matrix.setPosition(offset);
    if(parent)matrix.premultiply(parent);
  }
  return {matrix,pose};
}

function rig(s) {
  const shoulder=joint(.787*s,2.849,-.04), elbow=joint(1.136*s,2.16,.089);
  const wrist=joint(s*1.109,1.635,.252);
  const hip=joint(s*.46,1.157,0), ankle=joint(s*.59,.234,-.169);
  return {s,shoulder,elbow,wrist,hip,ankle,kick:0};
}

// CPU skinning keeps the raycaster, dirt coverage and rendered surface on
// exactly the same mesh. Each vertex has at most two active joint matrices.
function bind(geometry,limbs,sides) {
  const {position}=geometry.attributes;
  const rest=position.array.slice();
  const p=new V(), base=new V(), q=new V();
  const weights=limbs.map(({i,side,arm,leg,hx,hy,hz})=>{
    const {shoulder,elbow,wrist,hip,ankle}=sides[side];
    const y=rest[3*i+1];
    let first,second,w;
    if(arm>0) {
      if(y<1.84){
        first=elbow; second=wrist; w=1-smoothstep(y,1.54,1.76);
      } else {
        first=shoulder; second=elbow; w=1-smoothstep(y,1.924,2.41);
      }
    } else {
      first=hip; second=ankle; w=1-smoothstep(y,.161,.421);
    }
    const hug=arm?new V(hx,hy,hz):null;
    const reach=arm*(1-smoothstep(y,1.38,2.74));
    return {index:i*3,a:first.matrix,b:second.matrix,w,blend:Math.min(1,arm+leg),hug,reach};
  });
  // Keep a separate upper spine so the head can tip back above the hands.
  // The hand and abdomen receive the same pulsation at their contact point.
  const spine=[];
  for(let i=0;i<rest.length;i+=3) {
    const y=rest[i+1],arm=geometry.attributes.rest.getW(i/3);
    if(y<1.28 || arm<0)continue;
    const height=arm>0 ? Math.max(y,2.13) : y;
    spine.push({i,bend:smoothstep(y,2.43,3.49),belly:Math.exp(-(((height-2.13)/.53)**2)),arm});
  }
  let recovering=false;
  return laugh=>{
    if(laugh||recovering)position.array.set(rest);
    recovering=!!laugh;
    for(const {index,a,b,w,blend,hug,reach} of weights) {
      base.fromArray(rest,index);
      p.copy(base).applyMatrix4(w===1?b:a);
      if(w>0 && w<1)p.lerp(q.copy(base).applyMatrix4(b),w);
      if(blend<1)p.lerp(base,1-blend);
      if(laugh&&hug) {
        const {hold,beat,fold,sway}=laugh;
        const s=Math.sign(base.x);
        const swing=4*hold*(1-hold)*reach;
        p.lerp(hug,hold);
        // Swing out and around the belly before drawing the fingers together.
        const spread=laugh.spread??(.104-.207*fold-.022*beat);
        p.x+=s*(.245*swing+reach*hold*spread);
        p.y+=.095*swing+reach*hold*(.035*s*sway-.089*fold-.033*beat-(laugh.lower??0));
        p.z+=.304*swing-.041*reach*hold*(1-1.1*fold)-.30*reach*hold*Math.max(0,spread-.10);
      } else if(laugh) {
        // Bend the knees outwards while the soles stay planted.
        const knee=laugh.stance
          ? smoothstep(base.y,.27,.71)*(1-smoothstep(base.y,.71,1.23))
          : smoothstep(base.y,.32,.83)*(1-smoothstep(base.y,.86,1.27));
        p.x+=Math.sign(base.x)*knee*(laugh.knees??(laugh.crouch*.54));
        p.z+=knee*laugh.crouch*.71;
      }
      p.toArray(position.array,index);
    }
    if(laugh) {
      const buf=position.array;
      const angle=laugh.neck??(.53*laugh.pitch);
      const c=Math.cos(angle),s=Math.sin(angle);
      const puff=.029*laugh.hold-.055*laugh.beat;
      for(const {i,bend,belly,arm} of spine) {
        const y=buf[i+1]-2.59,z=buf[i+2];
        buf[i+1]+=bend*((c-1)*y-s*z)-.048*laugh.beat*bend;
        buf[i+2]+=bend*(s*y+(c-1)*z)+puff*belly*z;
        buf[i]+=(.017*laugh.beat*belly*(1-arm))*buf[i];
      }
    }
    position.needsUpdate=true;
    updateNormals(geometry);
  };
}

export function createFrog(makeCoat,sampleLaugh) {
  const root=new T.Group(), pelvis=new T.Group(), torso=new T.Group();
  root.add(pelvis);
  pelvis.add(torso);
  pelvis.position.y=1.24;
  const {geometry,limbs}=sculpt();
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.62});
  const body=new T.Mesh(geometry,skin);
  body.position.y=-1.24;
  torso.add(body);
  const sides=[rig(-1),rig(1)];
  const deform=bind(geometry,limbs,sides);
  const bath=makeCoat(root,[skin]);
  const expression=finishSkin(skin);
  const contact=[new V(),new V()];
  const pelvisSpace=new T.Matrix4(), footToWorld=new T.Matrix4();
  let response=0,faceWet=0,grinOpen=0,sway=0,side=0,kickTime=0,cd=0,watching=0;

  function animate(t,dt,hit,happy,look,elapsed=0) {
    const laugh=happy?sampleLaugh(elapsed):null;
    response=damp(response,hit?1:0,hit?11:5,dt);
    faceWet=damp(faceWet,hit&&hit.y>3.54?1:0,11,dt);
    if(hit)side=damp(side,clamp(hit.x*1.35,-1,1),6,dt);
    cd=Math.max(0,cd-dt);
    kickTime=Math.max(0,kickTime-dt);
    if(hit&&hit.y<1.04&&cd===0) {
      kickTime=.81;
      cd=2.05;
      watching=hit.x>0?1:-1;
    }
    if(happy)kickTime=0;
    const crouch=laugh?.crouch??0;
    const surprise=Math.sin(kickTime/.81*Math.PI);
    sway=damp(sway,surprise*watching,11,dt);
    const hips=laugh?.hips??0;
    pelvis.rotation.y=laugh?.turn??0;
    pelvis.position.set(-.187*sway+hips*Math.sin(pelvis.rotation.y),1.24-crouch,hips*Math.cos(pelvis.rotation.y));
    const breath=Math.sin(t*2.5);
    torso.scale.set(1-.005*breath,1+.008*breath+.01*response*Math.sin(t*12),1-.006*breath);
    torso.rotation.z=.013*Math.sin(t*1.69)+.109*sway+.044*response*side;
    torso.rotation.x=-.024-.048*response-.086*faceWet;
    torso.rotation.y=.032*Math.sin(t*1.8)+.07*side*response;
    if(laugh) {
      torso.rotation.x+=(laugh.waist??(.52*laugh.pitch));
      torso.rotation.y+=(laugh.twist??(.155*laugh.sway-.345*laugh.hold));
      torso.rotation.z+=.065*laugh.sway;
      torso.scale.y-=.032*laugh.fold+.012*laugh.beat;
    }
    body.updateWorldMatrix(true,false);
    // Cancel the torso's sway at the foot of the supporting leg.
    pelvisSpace.multiplyMatrices(torso.matrix,body.matrix).invert().multiply(body.matrix);
    for(const [k,p] of sides.entries()) {
      const {s,shoulder,elbow,wrist,hip,ankle}=p;
      const lift=response*(.283+.177*s*side+.069*Math.sin(7*t+s));
      const kick=Math.abs(sway);
      const fold=s===watching?0:kick;
      const bend=lift+.78*kick;
      const raised=lift*.69+kick*(s===watching?.96:.25);
      shoulder.pose(-.018-.016*Math.cos(t*2+s)-.15*lift,0,s*(.012+.013*Math.sin(2.1*t+s*.75)+raised));
      elbow.pose(-bend*(.97-.65*fold),0,s*bend*(.74-1.93*fold),shoulder.matrix);
      wrist.pose(0,s*kick*.63,0,elbow.matrix);
      p.kick=damp(p.kick,s===watching?surprise:0,12,dt);
      hip.pose(-p.kick*.66,0,s*p.kick*1.845,pelvisSpace,
        s*(p.kick*.045+(laugh?.stance??0)),p.kick*.16+crouch,-hips);
      ankle.pose(-p.kick*.54,0,-s*p.kick*.83,hip.matrix);
      footToWorld.multiplyMatrices(body.matrixWorld,ankle.matrix);
      contact[k].set(s*.723,.11,.084).applyMatrix4(footToWorld);
    }
    deform(laugh);
    const blink=Math.max(0,1-Math.abs((t+.1)%4.17-3.72)*9);
    grinOpen=damp(grinOpen,response*(.35+.18*Math.sin(t*9))+.55*faceWet,12,dt);
    const grin=laugh?.grin??0;
    expression(look,Math.max(blink,faceWet,Math.min(1,grin*1.45)),Math.max(grinOpen,laugh?.open??0),laugh);
  }

  function settle() {
    // End the last rinse response without resetting the clean skin.
    kickTime=cd=watching=0;
  }
  function reset() {
    cd=kickTime=faceWet=grinOpen=sway=response=side=watching=0;
    for(const p of sides)p.kick=0;
    bath.reset();
  }
  return {root,bath,animate,contact,settle,reset};
}
