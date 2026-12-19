import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {cover, bounds, exits} from './geometry.js';
import rules from '../../unity/Assets/Resources/rules.json' with {type:'json'};

const cube=new T.BoxGeometry(), bevel=new RoundedBoxGeometry(1,1,1,1,.09);
const wheel=new T.CylinderGeometry(.5,.5,1,16), crown=new T.DodecahedronGeometry(.5);
const ring=new T.TorusGeometry(.47,.03,6,32);
const paint=new T.MeshStandardMaterial({roughness:.69,metalness:.16});
const light=new T.MeshBasicMaterial();
const black=0x101a21, grey=0x3d505a, metal=0x879394, orange=0xf06b21, mint=0x69ffe0;
const matrix=new T.Matrix4(), rotation=new T.Quaternion(), angles=new T.Euler();
const offset=new T.Vector3(), scale=new T.Vector3();

// Instance like parts together: all ribbing, rails and corner guards share a draw call.
function model() {
  const batches=new Map();
  const part=(shape,x,y,z,w,h,d,color,rx=0,ry=0,rz=0,lit=false)=>{
    const key=shape.uuid+lit;
    if (!batches.has(key)) batches.set(key,{shape,lit,parts:[]});
    rotation.setFromEuler(angles.set(rx,ry,rz));
    matrix.compose(offset.set(x,y,z),rotation,scale.set(w,h,d));
    batches.get(key).parts.push({matrix:matrix.clone(),color:new T.Color(color)});
  };
  function finish() {
    const group=new T.Group();
    for (const {shape,lit,parts} of batches.values()) {
      const mesh=new T.InstancedMesh(shape,lit?light:paint,parts.length);
      parts.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
      mesh.castShadow=mesh.receiveShadow=!lit;
      group.add(mesh);
    }
    return group;
  }
  return {part,finish};
}

export function environment() {
  const {part,finish}=model();
  let row=0;
  for (const {x,z,w,h,d,type} of cover) {
    if (type==='tree') {
      const seed=Math.sin(x*17+z);
      const height=5.2+1.6*seed;
      part(wheel,x,height/2,z,.49,height,.49,0x463939);
      part(wheel,x,.58,z,.51,1.14,.51,0xb1a58d);
      for (let i=0;i<21;i++) {
        const angle=i*2.4+seed, radius=1+Math.sin(i*8.1)*1.7;
        const size=2.8+Math.sin(i*21+seed)*.96;
        const color=(seed>.35?[0x83411b,0xb96328,0xcf8238,0x984223]:[0x23453d,0x47623d,0x718245,0x324d39])[i%4];
        part(crown,x+Math.sin(angle)*radius,height+.16*i-.5*Math.abs(radius),z+Math.cos(angle)*radius,
          size,size*.94,size,color,i,seed*i,angle);
      }
      continue;
    }
    if (!['container','barrier'].includes(type)) continue;
    const turn=d>w, long=Math.max(w,d), short=Math.min(w,d);
    const place=(a,b,c,l,m,n,color,lit=false,tilt=0)=>{
      part(cube,x+(turn?c:a),b,z+(turn?-a:c),l,m,n,color,0,turn?Math.PI/2:0,tilt,lit);
    };
    const steel=[0x3a565b,0x964526,0x345466,0x576368][row++%4];
    place(0,h/2,0,long,h,short,type==='barrier'?0x686c6a:steel);
    for (const side of [-1,1]) {
      for (const y of [.12,h-.1]) place(0,y,side*short/2,long+.08,.15,.1,black);
      for (const end of [-1,1]) {
        place(end*(long/2-.08),h/2,side*short/2,.2,h,.18,grey);
        place(end*(long/2-.08),h-.45,side*(short/2+.095),.2,.31,.014,0xff852c,true);
      }
      if (type==='container') {
        for (let i=-long/2+.45;i<long/2-.3;i+=.32) place(i,h/2,side*short/2,.14,h-.37,.09,steel);
        for (const c of [-.94,-.3,.3,.94]) place(side*long/2,h/2,c,.09,h-.25,.05,metal);
        place(side*long/2,1.3,0,.04,2.5,.05,black);
        place(-1.1,1.55,side*(short/2+.06),1.8,.6,.04,black);
        for(let i=0;i<3;i++) place(-1.55+i*.45,1.55,side*(short/2+.092),.23,.45,.04,0xffac49,false,-.45);
      } else {
        for (let i=-long/2+.5;i<long/2-.3;i+=.48) place(i,.62,side*short/2,.23,.61,.02,orange,false,-.54);
      }
    }
  }
  // Amber beacons trace the simulation perimeter, with low barriers outside the play space.
  const {left,right,top,bottom}=bounds;
  for (const z of [top,bottom]) {
    part(cube,0,.16,z,right-left,.32,.18,black);
    for (const y of [.38,1.22]) part(cube,0,y,z,right-left,.04,.04,0xff9638,0,0,0,true);
    for(let x=left;x<=right;x+=5) part(cube,x,.76,z,.13,1.52,.13,grey);
  }
  for (const x of [left,right]) {
    part(cube,x,.16,(top+bottom)/2,.18,.32,bottom-top,black);
    for (const y of [.38,1.22]) part(cube,x,y,(top+bottom)/2,.04,.04,bottom-top,0xff9638,0,0,0,true);
    for(let z=top;z<=bottom;z+=5) part(cube,x,.76,z,.13,1.52,.13,grey);
  }
  for (const {position:{x,z}} of exits) {
    for(let i=0;i<36;i++) {
      const a=i*Math.PI/18;
      part(cube,x+Math.sin(a)*rules.exitRadius,.105,z+Math.cos(a)*rules.exitRadius,.62,.05,.2,mint,0,a,0,true);
      if (i%9===0) {
        const xx=x+Math.sin(a)*rules.exitRadius,zz=z+Math.cos(a)*rules.exitRadius;
        part(wheel,xx,1.1,zz,.21,2.2,.21,black);
        part(wheel,xx,2,zz,.23,.85,.23,mint,0,0,0,true);
      }
    }
  }
  return finish();
}

export function crate(gold,open=false) {
  const {part,finish}=model();
  const stripe=open?0x4c6068:gold?0xffcc44:0xff842d;
  part(bevel,0,.47,0,1.62,.9,1.05,0x29353a);
  if (open) {
    part(cube,0,.932,0,1.37,.034,.75,black);
    part(bevel,0,.61,-1.01,1.69,.22,1.09,grey,-.65);
  } else part(bevel,0,.86,0,1.69,.24,1.09,0x526367);
  for(const s of [-1,1]) {
    part(cube,s*.54,.53,0,.16,.94,1.11,black);
    part(cube,0,.46,s*.528,1.51,.22,.04,stripe,0,0,0,true);
    part(cube,s*.81,.46,0,.04,.22,1.02,stripe,0,0,0,true);
    part(cube,s*.54,.86,0,.095,.2,1.13,metal);
    if (!open) part(cube,s*.54,1.01,0,.12,.022,.9,stripe,0,0,0,true);
    for(const i of [-1,1]) part(bevel,s*.75,.48,i*.48,.2,.96,.2,black);
    part(bevel,0,.53,s*.57,.33,.42,.062,black);
    part(cube,0,.53,s*.608,.12,.08,.012,stripe,0,0,0,true);
  }
  if (!open) part(cube,0,1,0,.32,.03,.32,stripe,0,.78,0,true);
  return finish();
}

export function drone(heavy) {
  const {part,finish}=model();
  const shell=heavy?0xb03618:0x374951;
  part(bevel,0,0,0,1.13,.52,.87,black);
  part(bevel,0,.2,0,1.25,.33,.95,shell);
  part(bevel,0,-.2,.23,.8,.53,.62,0x283039);
  part(wheel,0,-.14,.56,.51,.17,.51,black,Math.PI/2);
  part(wheel,0,-.14,.66,.32,.05,.32,0xff3514,Math.PI/2,0,0,true);
  part(wheel,0,-.14,.7,.18,.04,.18,0xffdf8a,Math.PI/2,0,0,true);
  for (const x of [-1,1]) {
    part(cube,x*.4,.18,.48,.26,.08,.042,0xff5321,0,0,0,true);
    part(cube,x*.37,-.34,0,.075,.46,.075,grey,0,0,x*.45);
    part(cube,x*.48,-.53,0,.09,.065,.6,black);
    for (const z of [-1,1]) {
      part(bevel,x*.73,.13,z*.51,.89,.17,.19,black,0,-x*z*.58);
      part(wheel,x*1.02,.17,z*.72,.29,.28,.29,grey);
      part(wheel,x*1.02,.22,z*.72,.32,.055,.32,orange,0,0,0,true);
      part(ring,x*1.02,.33,z*.72,.97,.97,1.5,black,Math.PI/2);
    }
  }
  const body=finish();
  if (heavy) body.scale.setScalar(1.28);
  return body;
}

export function weapon(spec,role) {
  const {part,finish}=model();
  const trim=spec.color;
  const length={pulse:.99,rail:1.16,smg:.86,scatter:1.09,lmg:1.15,sniper:1.32}[spec.model];
  const rail=spec.zoom>=2;
  if (spec.model==='scatter') part(wheel,0,-.082,-.865,.102,.5,.102,grey,Math.PI/2);
  if (spec.model==='lmg') part(bevel,0,-.159,-.431,.342,.24,.24,0x385442);
  if (spec.model==='sniper') part(wheel,0,.015,-.994,.085,.57,.085,black,Math.PI/2);
  // View model looks down -Z. The optical axis is 0.184 m above the receiver.
  part(bevel,0,0,-.38,.168,.182,.62,0x26333d);
  part(bevel,0,.021,-.29,.186,.115,.36,0x4e5c63);
  part(bevel,0,-.057,-.27,.182,.12,.35,black);
  part(bevel,0,.008,-.671,.148,.149,.39,black);
  part(bevel,0,.033,-.666,.159,.082,.345,trim);
  part(bevel,0,-.14,-.447,.113,.3,.145,0x172025,-.2);
  part(bevel,0,-.04,-.105,.187,.234,.25,black);
  part(bevel,0,0,-.11,.198,.131,.166,0x343f45);
  part(cube,0,.103,-.473,.088,.025,.67,black);
  for(let i=0;i<24;i++) part(cube,0,.117,-.15-i*.028,.095,.014,.015,grey);
  for(const s of [-1,1]) {
    part(bevel,s*.094,.01,-.285,.017,.074,.202,black);
    for(let i=0;i<5;i++) part(cube,s*.104,.009,-.224-i*.028,.004,.041,.013,i<3?mint:grey,.28,0,0,i<3);
    part(cube,s*.095,-.034,-.41,.015,.031,.079,trim);
    for(let i=0;i<6;i++) part(cube,s*.083,.04,-.559-i*.043,.012,.031,.023,black,.36);
    for(let i=0;i<3;i++) part(wheel,s*.094,.041,-.135-i*.143,.016,.009,.016,metal,0,0,Math.PI/2);
  }
  part(wheel,0,.015,-length+.1,.092,.34,.092,grey,Math.PI/2);
  part(wheel,0,.015,-length,.112,.136,.112,black,Math.PI/2);
  part(wheel,0,.015,-length-.035,.115,.023,.115,trim,Math.PI/2);
  part(bevel,0,.128,-.34,.148,.03,.181,black);
  if (rail) {
    for(const z of [-.27,-.33,-.48]) part(ring,0,.192,z,.16,.16,.55,black);
  } else {
    for(const s of [-1,1]) {
      part(bevel,s*.062,.192,-.351,.016,.118,.068,black,0,0,s*.126);
      part(cube,s*.047,.216,-.315,.009,.018,.006,mint,0,0,0,true);
    }
    part(bevel,0,.248,-.351,.124,.017,.068,grey);
  }
  part(cube,0,.151,-.76,.012,.06,.015,black);
  part(cube,0,.181,-.76,.011,.012,.015,0xffb24b,0,0,0,true);
  // Support hand, segmented knuckles, gauntlet and weatherproof sleeve.
  part(bevel,-.068,-.114,-.651,.17,.133,.21,0x141c20);
  for(let i=0;i<4;i++) part(bevel,-.111,-.059,-.57-i*.046,.066,.138,.046,0x303a3a,0,0,-.29);
  part(bevel,-.158,-.201,-.576,.19,.154,.21,black,.62,-.72,.45);
  part(bevel,-.274,-.319,-.45,.221,.216,.381,role.color,.62,-.72,.45);
  part(bevel,-.21,-.24,-.532,.226,.22,.07,grey,.62,-.72,.45);
  const gun=finish();
  gun.userData.length=length;
  return gun;
}
