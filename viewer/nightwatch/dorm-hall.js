import * as T from 'three';
import {cluster,cloth,clothSurface,mineral} from './dorm-fabric.js';
import {supplies,slippers,kettle} from './dorm-life.js';
const {PI,sin,cos,abs}=Math;

// Fixtures remain behind the baseboard line of the existing racks. No
// additions extend into the corridor centre, door thresholds or clue planes.
function trainers(p,s,parent,x,y,z,color){
 const pair=p.group(parent,x,y,z);
 for(const side of [-1,1]){
  const shoe=p.group(pair,side*.068,0,.018*side);shoe.rotation.y=side*.102;
  const rows=[
   [-.142,.024,.054],[-.125,.048,.097],[-.082,.051,.113],[-.029,.047,.089],
   [.035,.058,.076],[.102,.058,.052],[.134,.036,.041],[.14,.006,.033]
  ];
  const skin=(low,sole)=>clothSurface(11,rows.length-1,(u,v)=>{
   const [depth,w,h]=rows[Math.round(v*(rows.length-1))],a=2*PI*u;
   const top=sole?.025:h;
   return [sin(a)*(w+(sole?.004:0)),low+(top-low)*(.5+.5*cos(a)),depth]
  });
  p.shape(skin(.001,true),s.chalk,0,0,0,shoe);
  p.shape(skin(.012,false),color,0,0,0,shoe);
  p.box(p.dark,0,.098,-.071,.057,.012,.061,shoe).rotation.x=.17;
  for(let k=0;k<3;k++){
   const t=.003+.017*k;
   p.box(s.paper,0,.087-k*.006,t,.056,.005,.004,shoe).rotation.y=side*.16
  }
  s.shade(shoe,0,.001,0,.216,.452)
 }
}
function rack(p,s,q,j){
 const body=p.group(q,0,0,.012);
 for(let i=0;i<3;i++){
  p.box(s.wood,0,.066+.185*i,.197,.872,.027,.367,body);
  p.box(s.pressed,0,.066+.185*i,.377,.88,.028,.009,body);
  for(const side of [-1,1])p.rod(s.steel,side*.409,.066+.185*i,.386,.006,.006,'z',body)
 }
 for(const k of [-1,1]){
  p.box(p.frame,k*.414,.24,.197,.025,.46,.342,body);
  p.box(s.pressed,k*.406,.019,.203,.049,.038,.338,body);
  s.shade(body,k*.411,.004,.221,.171,.652)
 }
 trainers(p,s,body,-.186,.082,.194,j?p.bag:s.pressed);
 trainers(p,s,body,.17,.267,.186,j===4?s.red:s.dust);
 slippers(p,body,s,-.18,.267,.18,-.064,j===2?0x805541:0x355258,.804);
 kettle(p,body,s,-.228,.452,.178,j===2?0x6e382f:0x304953);
 // A dented steel wash basin, its enamel rim and a washcloth.
 const basin=p.group(body,.146,.456,.183);
 const material=p.phong(j===2?0x596868:0x777866);material.side=T.DoubleSide;
 const g=new T.LatheGeometry([[.001,0],[.091,0],[.109,.009],[.144,.101],[.15,.104],[.15,.116],[.138,.116],[.135,.104],[.102,.016],[.001,.016]].map(([x,y])=>new T.Vector2(x,y)),22);
 p.shape(g,material,0,0,0,basin);
 p.shape(new T.TorusGeometry(.144,.007,6,24),s.pressed,0,.115,0,basin).rotation.x=PI/2;
 const towel=clothSurface(12,14,(u,v)=>{
  const a=PI*v;
  return [.122*(u-.5)+.011*sin(3*a),.014+.138*sin(a)-.026*v+.006*sin(16*u),.081+.093*v+.014*cos(a*2)+.005*sin(19*u)]
 });
 p.shape(towel,s.towel,0,0,0,basin);
 s.shade(body,0,.004,.235,1.89,1.11)
}
function rainGear(p,s,q,side){
 // Umbrellas hang to one side of the notice. The ferrules point down, their
 // straps and tops touch the bracket rather than standing upright in the air.
 p.box(s.pressed,0,1.021,.041,.449,.058,.027,q);
 for(const k of [-1,1]){
  const at=k*.119;
  p.rod(s.dust,at,1.02,.079,.012,.085,'z',q);
  p.rod(p.dark,at,1.02,.121,.018,.014,'z',q);
  const umbrella=p.group(q,at,1.021,.095);umbrella.rotation.z=k*.083;
  s.tube(umbrella,s.dust,[[-.037,-.058,.002],[-.034,.002,0],[-.008,.029,0],[.033,.027,0],[.052,-.031,0],[.05,-.161,0]],.012,11);
  const canopy=clothSurface(24,13,(u,v)=>{
   const a=u*2*PI+.36*v,r=(.068-.051*v)*(.87+.16*cos(8*a));
   return [.05+r*sin(a),-.127-.592*v-.032*abs(sin(4*a))*(1-v)**3,r*cos(a)]
  });
  p.shape(canopy,k===side?s.towel:p.bag,0,0,0,umbrella);
  p.rod(s.pressed,.05,-.346,0,.051,.029,'y',umbrella);
  p.rod(s.steel,.05,-.743,0,.009,.063,'y',umbrella)
 }
 p.plane(s.railShade,0,.672,.036,.99,1.266,q)
}
function parcels(p,s,q){
 for(let j=0;j<3;j++){
  const carton=p.group(q,.401,.075+j*.142,.225);carton.rotation.y=.076*j;
  const w=.456-.032*j,d=.324;
  p.box(j===1?s.cedar:s.card,0,0,0,w,.138,d,carton);
  p.box(s.chalk,.04,0,d*.5+.002,.048,.136,.005,carton);
  p.box(s.chalk,.04,.071,0,.048,.003,d,carton);
  p.box(s.paper,-.079,.018,d*.5+.003,.124,.064,.004,carton);
  for(let k=0;k<10;k++)p.box(p.dark,-.118+k*.008,.015,d*.5+.006,.003-(k%3)*.0006,.036,.001,carton)
 }
 s.shade(q,.398,.006,.208,.88,.674)
}
function radiator(p,parent,s){
 const q=p.group(parent,.01,0,-25.19);
 p.box(s.pressed,0,.426,.041,2.642,.567,.052,q);
 for(let j=0;j<24;j++){
  const x=-1.176+.102*j;
  p.box(s.dust,x,.413,.095,.077,.54,.09,q);
  p.box(s.chalk,x,.415,.142,.042,.5,.006,q)
 }
 for(const h of [.148,.679]){
  p.rod(s.steel,0,h,.107,.041,2.686,'x',q);
  s.tube(q,s.dust,[[1.33,h,.111],[1.524,h,.112],[1.551,h-.056,.112],[1.551,.012,.111]],.023,8)
 }
 s.shade(q,0,.005,.137,4.3,.889)
}
export function sharedHall(p){
 const props=p.group(p.hall),s=supplies(p);
 s.card=p.phong(0x867258);s.towel=cloth(p,'#3e5257','#afa992',256);
 s.railShade=p.alpha(p.glowMap,.474,0x070a0b);
 const plates=mineral();
 for(const side of [-1,1]){
  const panel=p.group(props,side*1.751,0,0);panel.rotation.y=-side*PI/2;
  for(let j=0;j<6;j++){
   const x=side*(-.46-3.8*j),q=p.group(p.hall,side*1.751,0,x*side);q.rotation.y=-side*PI/2;
   const hasRack=j%2===0&&!(j===0&&side===1)&&!(j===4&&side===-1);
   if(hasRack)rack(p,s,q,j);
   if(j===0&&side===1)parcels(p,s,q);
   if((j===1&&side===1)||(j===3&&side===-1)||j===5)rainGear(p,s,q,side);
   // An old wiring chase one building bay at a time. On the wall between
   // doors, the curves and chipped covers remain well clear of the clues.
   p.box(s.dust,0,2.805,.047,.325,.203,.092,q);
   p.box(s.pressed,0,2.805,.096,.293,.178,.012,q);
   p.box(s.steel,0,2.805,.107,.269,.152,.011,q);
   for(let i=0;i<6;i++)p.box(s.pressed,-.064+.026*i,2.805,.115,.011,.108,.004,q);
   for(const sign of [-1,1])p.rod(s.dust,.115*sign,2.805,.115,.007,.01,'z',q);
   s.tube(q,p.frame,[[-.097,2.9,.067],[-.097,2.967,.067],[-.134,3.045,.085],[-.143,3.079,.208],[-.167,3.064,.362]],.012,7);
   p.plane(s.railShade,0,2.742,.033,1.19,.829,q);
   for(const sign of [-1,1]){
    const m=p.group(q,.78*sign,0,0);
    p.rod(p.frame,0,2.824,.051,.01,1.257,'x',m);
    p.box(s.steel,0,2.818,.052,.043,.077,.028,m)
   }
   cluster(q,plates)
  }
  for(let j=0;j<7;j++){
   const x=side*(j===0?2.23:j===3?-10.95:-23.1);
   const q=p.group(panel,x,0,0);
   if(j===0||j===3||j===6){
    p.box(s.steel,0,1.435,.045,.14,.206,.036,q);
    p.box(s.pressed,0,1.435,.066,.108,.16,.011,q);
    p.box(s.chalk,0,1.434,.075,.091,.129,.018,q);
    p.box(s.dust,0,1.412,.085,.074,.006,.003,q);
    p.rod(s.steel,0,2.168,.044,.011,1.294,'y',q);
    for(let i=0;i<3;i++)p.box(p.frame,0,1.603+.53*i,.045,.047,.026,.038,q)
   }
  }
 }
 radiator(p,props,s);
 cluster(props,plates)
}
