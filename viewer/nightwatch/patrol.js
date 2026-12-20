import * as T from 'three';
import {actor} from './actor.js';

// The inspector and the two doubles use the same joints but different dress,
// silhouettes, carried objects and poses. No face overlay is used on the phone.
export function patrolCast({hall,group,box,plane,rod,shape,phong,flat,label,alpha,glowMap,pool,steel,dark,cream,bolt,brick,frame,bag,steelRing}){
 const inspector=actor(hall,false,'guard'),copy=actor(hall,false,'double');
 const brass=phong(0xb69a56),coat=phong(0x1e272c),badge=flat(0xf2d398);
 const band=phong(0x9e2113);band.emissive.setHex(0x210100);
 const {upper,limbs,head}=inspector;
 rod(coat,0,.282,.038,.149,.096,'y',head);
 rod(band,0,.247,.038,.152,.032,'y',head);
 box(dark,0,.229,.172,.248,.014,.134,head).rotation.x=.119;
 rod(badge,0,.278,.19,.022,.01,'z',head);
 for(const {arm,sign} of limbs){
  rod(steel,0,-.383,0,.078,.018,'y',arm);
  box(brick,.02*sign,.047,0,.103,.024,.138,arm);
  if(sign>0){
   rod(band,0,-.153,0,.094,.153,'y',arm);
   plane(flat(0xe4d5a7,{map:label(['查','寝'],'#771e12','#ffcea2',194)}),0,-.15,.096,.077,.13,arm)
  }
 }
 for(let i=0;i<4;i++)rod(brass,0,.47-.104*i,.171-i*.01,.016,.017,'z',upper);
 box(band,-.132,.446,.168,.132,.055,.018,upper);
 for(let i=-1;i<=1;i++)box(badge,-.13+i*.031,.45,.183,.019,.007,.007,upper);
 const board=group(limbs[0].elbow,-.012,-.638,.03);
 box(frame,0,0,0,.264,.374,.022,board);
 plane(phong(0xffffff,label(['夜间查寝','412   ×','林   砚'],'#c3b99d','#4e2425',102)),0,-.009,.013,.23,.324,board);
 box(steel,0,.149,.019,.122,.042,.028,board);
 const chain=group(limbs[1].elbow,.016,-.538,.022);
 shape(steelRing,brass,0,-.042,0,chain).scale.setScalar(.615);
 for(let k=0;k<4;k++){
  const key=group(chain,.037*Math.sin(k*1.7),-.095,.022*Math.cos(k*1.7));
  const m=k%2?steel:brass;
  key.rotation.z=(k-1.5)*.34;key.rotation.y=k*.7;
  rod(m,0,-.058,0,.006,.112,'y',key);
  box(m,.009,-.105,0,.022,.029,.01,key)
 }
 const bootShade=()=>plane(pool,0,.023,0,1.96,2.43,hall,0,-Math.PI/2);
 const guardPool=bootShade(),foot=bootShade();
 // The wet sleeves, campus card, torch beam and cracked mirror are the player's.
 box(bag,0,.34,-.217,.468,.514,.204,copy.upper);
 for(const {arm,elbow,sign} of copy.limbs){
  rod(coat,0,-.371,0,.072,.135,'y',elbow);
  for(let i=0;i<3;i++)rod(dark,0,-.325-i*.046,0,.074,.009,'y',elbow);
  box(bag,.183*sign,.406,.115,.055,.448,.056,copy.upper).rotation.z=sign*.135;
  box(steel,.19*sign,.374,.152,.059,.043,.012,copy.upper);
  rod(coat,0,-.236,0,.09,.128,'y',arm)
 }
 for(let j of [-1,1])box(brick,.044*j,.457,.182,.013,.325,.014,copy.upper).rotation.z=-j*.274;
 const id=group(copy.upper,0,.261,.197);
 box(cream,0,0,0,.115,.162,.012,id);
 plane(phong(0xffffff,label(['412','林砚'],'#ded5bf','#122831',197)),0,0,.008,.108,.141,id);
 const copyCam=group(copy.limbs[1].elbow,0,-.509,.046);
 box(coat,0,0,0,.143,.243,.032,copyCam);
 box(dark,0,.066,.02,.097,.083,.01,copyCam);
 for(let k=0;k<2;k++)rod(steel,k*.037-.021,.08-.037*k,.029,.013,.015,'z',copyCam);
 const red=flat(0xe12b18),white=flat(0xd4d4b9);
 rod(red,.02,.079,.028,.011,.012,'z',copyCam);
 const flare=plane(alpha(glowMap,.81,0xe44632),.02,.079,.056,.39,.39,copyCam);
 const torch=group(copy.limbs[0].elbow,-.036,-.497,.016);
 rod(dark,0,0,0,.052,.256,'z',torch);
 rod(steel,0,0,.126,.068,.06,'z',torch);
 rod(white,0,0,.159,.049,.009,'z',torch);
 const pieces=group(hall),debris=flat(0xc5b49b,{transparent:true,opacity:.88,side:T.DoubleSide,depthWrite:false});
 for(let j=0;j<29;j++)plane(debris,0,0,0,.08+j%5*.012,.144,pieces);
 return (g,t,dt,p,sweep,chase,preview)=>{
  const guardZ=preview?p.z-13:sweep?p.z+(1.95-g.timer)*3.51:g.chaseZ;
  const q=inspector.root;
  q.visible=guardPool.visible=preview||((sweep||chase)&&guardZ<4.15&&guardZ>-25.36);
  if(q.visible){
   q.position.set(sweep?(p.x>.06?-.62:.58):.11,.002,guardZ);
   q.rotation.y=chase?Math.PI:0;q.scale.set(1.065,1.083,1.065);
   inspector.pose(t,dt,sweep?3.42:chase?g.inspectorSpeed:0,preview,.13+(chase?.51:.02));
   if(sweep)head.rotation.y=.78*Math.tanh(q.position.x-p.x);
   chain.rotation.z=.33*Math.sin(t*6);chain.rotation.x=.21*Math.cos(t*5.1)-limbs[1].elbow.rotation.x;
   board.rotation.x=.17-limbs[0].elbow.rotation.x;board.rotation.y=.29;
   guardPool.position.set(q.position.x,.023,guardZ)
  }
  const b=g.blocker,other=copy.root;
  other.visible=foot.visible=!!b;
  if(b){
   const d=Math.hypot(b.x-p.x,b.z-p.z),reach=Math.max(0,Math.min(1,(5.31-d)/2.78));
   other.position.set(b.x,.001,b.z);
   other.scale.setScalar(.945);
   other.rotation.y=Math.atan2(p.x-b.x,p.z-b.z);
   foot.position.set(b.x,.025,b.z);
   copy.pose(t,dt,0,false,reach);
   copy.head.rotation.z=(g.filmed?-1:1)*(.21+.49*reach+.081*Math.sin(t*3.7));
   copy.head.rotation.x=.16-reach*.19;
   copy.upper.rotation.x=.04+reach*.146;
   copy.limbs[1].arm.rotation.set(-.49,.02,.22);
   copy.limbs[1].elbow.rotation.set(-1.977,.052,.59);
   copyCam.rotation.set(2.42,-.07,-.063);
   copy.limbs[0].arm.rotation.x=.23-.46*reach;
   copy.limbs[0].elbow.rotation.x=-.56-.24*reach;
   torch.rotation.x=.66+.36*reach;
   id.rotation.y=.138*Math.sin(t*2.61);
   flare.material.opacity=.61+.33*Math.sin(t*9)
  }
  const u=Math.min(1,(g.elapsed-g.shotAt)/.99);
  pieces.visible=!!g.shotTarget&&u<1;
  if(pieces.visible){
   pieces.position.set(g.shotTarget.x,1.49,g.shotTarget.z);
   debris.opacity=.78*(1-u);
   pieces.children.forEach((e,j)=>{
    const a=j*2.39+u*1.73;
    e.position.set((.29+u*.81)*Math.cos(a),.51*Math.sin(j*37)+u*.65-u*u*1.86,(.071+u*.845)*Math.sin(a));
    e.rotation.set(a+u*3,j*6+u*5,u*8+j)
   })
  }
  return guardZ
 }
}
