import * as T from 'three';
import {coat} from './mud.js';
import {sculpt} from './sculpt.js';
import {finishSkin} from './skin.js';
import {updateNormals} from './surfaceNormals.js';
import {createFrog as createYellowFrog} from './yellow/frog.js';
import {bathLaugh} from './bathLaugh.js';

const {clamp,damp,smoothstep}=T.MathUtils;
const V=T.Vector3;

// Joint matrices map rest positions straight into the torso's local space.
function joint(x,y,z) {
  const center=new V(x,y,z), offset=new V();
  const matrix=new T.Matrix4(), rotation=new T.Euler(0,0,0,'ZXY');
  function pose(rx,ry,rz,parent,shiftX=0,shiftY=0) {
    matrix.makeRotationFromEuler(rotation.set(rx,ry,rz));
    offset.copy(center).applyMatrix4(matrix).negate().add(center);
    offset.x+=shiftX;
    offset.y+=shiftY;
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
  const weights=limbs.map(({i,side,arm,leg})=>{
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
    return {index:i*3,a:first.matrix,b:second.matrix,w,blend:Math.min(1,arm+leg)};
  });
  return ()=>{
    for(const {index,a,b,w,blend} of weights) {
      base.fromArray(rest,index);
      p.copy(base).applyMatrix4(w===1?b:a);
      if(w>0 && w<1)p.lerp(q.copy(base).applyMatrix4(b),w);
      if(blend<1)p.lerp(base,1-blend);
      p.toArray(position.array,index);
    }
    position.needsUpdate=true;
    updateNormals(geometry);
  };
}

export function createFrog(pink=false) {
  // The yellow frog shares the single-player rig, with this game's foam layer.
  if(!pink)return createYellowFrog(coat,bathLaugh);
  const root=new T.Group(), pelvis=new T.Group(), torso=new T.Group();
  root.add(pelvis);
  pelvis.add(torso);
  pelvis.position.y=1.24;
  const {geometry,limbs}=sculpt(pink);
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.62});
  const body=new T.Mesh(geometry,skin);
  body.position.y=-1.24;
  torso.add(body);
  const sides=[rig(-1),rig(1)];
  const deform=bind(geometry,limbs,sides);
  const bath=coat(root,[skin]);
  const expression=finishSkin(skin,pink?'pink':'frog');
  const contact=[new V(),new V()];
  const pelvisSpace=new T.Matrix4(), footToWorld=new T.Matrix4();
  let response=0,faceWet=0,grinOpen=0,sway=0,side=0,kickTime=0,cd=0,watching=0;

  function animate(t,dt,hit,happy,look) {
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
    const rise=happy?Math.abs(Math.sin(t*5))*.18:0;
    const surprise=Math.sin(kickTime/.81*Math.PI);
    sway=damp(sway,surprise*watching,11,dt);
    pelvis.position.set(-.187*sway,1.24+rise,0);
    const breath=Math.sin(t*2.5);
    torso.scale.set(1-.005*breath,1+.008*breath+.01*response*Math.sin(t*12),1-.006*breath);
    torso.rotation.z=.013*Math.sin(t*1.69)+.109*sway+.044*response*side+(happy?.067*Math.sin(t*5):0);
    torso.rotation.x=-.024-.048*response-.086*faceWet;
    torso.rotation.y=.032*Math.sin(t*1.8)+.07*side*response;
    body.updateWorldMatrix(true,false);
    // Cancel the torso's sway at the foot of the supporting leg.
    pelvisSpace.multiplyMatrices(torso.matrix,body.matrix).invert().multiply(body.matrix);
    for(const [k,p] of sides.entries()) {
      const {s,shoulder,elbow,wrist,hip,ankle}=p;
      const lift=happy?1:response*(.283+.177*s*side+.069*Math.sin(7*t+s));
      const kick=Math.abs(sway);
      const fold=s===watching?0:kick;
      const bend=lift+.78*kick;
      const raised=lift*(happy?1.84+.103*Math.cos(10*t):.69)+kick*(s===watching?.96:.25);
      const wave=pink&&s<0&&!happy?(1-response)*(1-kick)*(.978+.022*Math.cos(t*1.6)):0;
      shoulder.pose(-.018-.016*Math.cos(t*2+s)-.15*lift-.53*wave,0,s*(.012+.013*Math.sin(2.1*t+s*.75)+raised+.69*wave));
      elbow.pose(-bend*(happy?.18:.97-.65*fold)-.922*wave,0,s*(bend*(happy?.96:.74-1.93*fold)+1.485*wave),shoulder.matrix);
      wrist.pose(-.28*wave,s*(happy?.74:kick*.63)+1.27*wave,s*(happy?.156*Math.sin(t*10):wave*(.14+.25*Math.cos(t*6))),elbow.matrix);
      p.kick=damp(p.kick,s===watching?surprise:0,12,dt);
      hip.pose(-p.kick*.66,0,s*(p.kick*1.845+rise*.13),pelvisSpace,
        s*p.kick*.045,p.kick*.16);
      ankle.pose(-p.kick*.54,0,-s*p.kick*.83,hip.matrix);
      footToWorld.multiplyMatrices(body.matrixWorld,ankle.matrix);
      contact[k].set(s*.723,.11,.084).applyMatrix4(footToWorld);
    }
    deform();
    const blink=Math.max(0,1-Math.abs((t+.1)%4.17-3.72)*9);
    grinOpen=damp(grinOpen,happy?.96:response*(.35+.18*Math.sin(t*9))+.55*faceWet,12,dt);
    expression(look,Math.max(blink,faceWet),grinOpen);
  }

  function reset() {
    cd=kickTime=faceWet=grinOpen=sway=response=side=watching=0;
    for(const p of sides)p.kick=0;
    bath.reset();
  }
  return {root,bath,animate,contact,reset};
}
