import {sin,cos,pi,sat,max,min,abs,lerp,smooth,gauss,curve,MAT,sides,shade,random} from './cast-tools.js';
import {neck} from './cast-face.js';
import {fingerLine,digitLen} from './cast-rig.js';

// A waxed field jacket for the camera operator and a lighter, quilted parka
// for Niu. Cuffs and hems overlap the neighbouring bone even at full flex.
const black=0x141a1b,zip=0x8a8070,thread=0xb1a282,ink=0x111718;
const boot=0x312d2c,welt=0x756953;
export function wardrobe(b,niu){
 const low=b.far,N=low?10:26,M=low?8:16;
 const jacket=niu?0xb69567:0x394643,panel=niu?0x856948:0x2c3939,edge=niu?0xf3d39a:0x626e64;
 const shirt=niu?0x32425a:0x813f32;
 const pants=niu?0x38404b:0x30393b,denim=niu?0x2c333d:0x252e30;
 const p=(...a)=>b.part('spine',...a);
 const waist=(x,y,z,a)=>{
  const fold=gauss((x-.008)/.008)*smooth(.042,.083,z);
  const ao=.807+.067*cos(3*a)-.24*smooth(-.019,-.083,y)-.129*fold;
  b.point(x*(niu?1.039:1),y,z-.0036*fold,undefined,ao,'spine',smooth(-.03,.086,y)*.52)
 };
 b.part('hips',pants).lathe([
  [-.102,.041,.025,-.049],[-.083,.103,.062,-.041],[-.061,.136,.079,-.025],
  [-.044,.158,.095,-.013],[-.019,.161,.108,-.006],
  [.038,.157,.117,-.008],[.099,.138,.107,-.006],[.12,.001,.001]
 ],N,waist);
 const rows=[[-.036,.153,.105],[-.029,.187,.143],[-.01,.189,.139],[.011,.183,.132],[.036,.176,.125],
  [.049,.184,.134],[.074,.186,.141],[.12,.18,.129],[.173,.179,.133],[.218,.176,.127],[.235,.172,.136],
  [.256,.178,.139],[.288,.18,.137],[.322,.184,.14],[.386,.195,.146],[.441,.202,.139],[.465,.202,.129],
  [.484,.192,.113],[.501,.17,.099],[.517,.135,.086],[.53,.111,.081],[.539,.096,.078]];
 // Niu's quilted coat has a straighter waist and a fuller lower chest.
 // Keep the clavicle, DV grip and wrist joint coordinates identical.
 if(niu)for(const row of rows){
  const y=row[0],fill=gauss((y-.197)/.219);
  row[1]*=1+.084*fill+.019*gauss((y-.368)/.09);
  row[2]+=.0051*fill*smooth(.38,.21,y)
 }
 // Wrinkles radiate from the hem and waist. The seam and pocket builders
 // sample the same signed displacement so details stay against the cloth.
 const pow3=x=>x*x*x;
 const drape=(y,a)=>{
  const u=sin(a),facing=max(0,cos(a)),s=abs(u);
  const side=.31+.69*s,skew=.013*u+.008*sin(3*a);
  const diagonal=y-skew-.041*s;
  const ridge=gauss((diagonal-.081)/.022)-.82*gauss((diagonal-.11)/.014);
  const waistFold=gauss((y+.066*s-.248-.018*u)/.021)-.77*gauss((y+.062*s-.221-.016*u)/.013);
  const shear=sin(109*y+6*a)*sin(7*a-48*y)*gauss((y-.164)/.123);
  const elbow=.0034*sin(108*y-8*a)*s*s*gauss((y-.42)/.065);
  const body=.0024*sin(17*a+24*y)*gauss((y-.278)/.21)+.00184*sin(6*a+43*y);
  const cloth=body+elbow+side*((niu?.0086:.0072)*ridge+.0062*waistFold+.0039*shear);
  return cloth*(1-.84*pow3(facing))*(1-smooth(.453,.533,y))*smooth(-.036,.044,y)
 };
 const profile=(y,x=0,back=false)=>{
  const u=max(-.98,min(.98,x/curve(rows,y,1))),a=Math.asin(u);
  return (curve(rows,y,2)+drape(y,back?pi-a:a))*Math.sqrt(max(.066,1-u*u))
 };
 const collarDip=(y,a)=>.031*smooth(.455,.539,y)*smooth(.14,1,cos(a));
 const outer=[];
 for(let i=0;i<rows.length;i++){
  const [y,w,d]=rows[i];
  outer.push([y,w,d]);
  if(!low&&i<rows.length-1&&y>.04&&y<.437){
   const next=rows[i+1][0],extra=Math.floor((next-y)/.017);
   for(let j=0;j<extra;j++){
    const v=lerp(y,next,(j+1)/(extra+1));
    outer.push([v,curve(rows,v,1),curve(rows,v,2)])
   }
  }
 }
 // The jacket and ribbed knit share a continuous boundary, including the
 // inside edge. Each knit row has its own front drop and occlusion.
 const knit=[
  [.541,.092,.078,.032,.76],[.542,.091,.078,.032,.61],
  [.544,.087,.079,.031,.8],[.546,.085,.08,.027,.95],
  [.548,.08,.076,.024,.73],[.552,.078,.076,.021,.93],
  [.556,.075,.075,.017,.97],[.559,.068,.071,.013,.83],
  [.557,.059,.064,.012,.61],[.536,.045,.047,.005,.44]
 ];
 const count=low?10:30;
 const compress=[0,.04,.151,.265,.417,.603,.823,1,.923,.462];
 const top=outer.concat(knit.map(r=>r.slice(0,3)));
 b.part('spine',jacket).lathe(top,count,(x,y,z,a,i)=>{
  const band=knit[i-outer.length];
  if(band){
   const front=smooth(.14,1,cos(a));
   const stretch=.0018*sin(4*a+20*y)+.00125*cos(7*a);
   const dip=band[3]*front;
   const rib=.053*sin(a*13)+.036*cos(8*a+2.27);
   const weight=compress[i-outer.length]*smooth(-.16,.574,cos(a));
   b.point(x,y-dip+stretch,z,shirt,band[4]+rib,'collar',weight)
  }else{
   const fold=drape(y,a),roll=sin(a);
   const ao=(.94+17*fold)*(1-.25*gauss((y-.037)*84)-.107*gauss((y-.222)*55)
     -.098*gauss((y-.484)*62)-.11*smooth(.512,.542,y));
   b.point(x+fold*roll**5,y-collarDip(y,a),z+fold*cos(a),
    i<5?panel:jacket,ao*(1-.247*gauss((y-.418)/.076)*roll**4))
  }
 });
 // The hood falls behind the neck. Its folded rim terminates inside the
 // rear yoke, clear of the sides of the raised collar.
 const hood=[
  [.377,.039,.013,-.134],[.382,.078,.036,-.136],[.396,.108,.052,-.132],
  [.416,.119,.061,-.123],[.441,.128,.063,-.119],[.458,.129,.054,-.121],
  [.477,.126,.059,-.116],[.496,.119,.051,-.107],[.512,.111,.046,-.096],
  [.524,.102,.043,-.086],[.53,.1,.038,-.081],[.534,.094,.035,-.077],
  [.536,.089,.031,-.071],[.533,.079,.026,-.063],[.522,.068,.017,-.051],
  [.508,.051,.012,-.039]
 ];
 p(shirt).lathe(hood,low?10:28,(x,y,z,a,i)=>{
  const back=max(0,-cos(a)),side=sin(a);
  const seam=.0031*gauss(side/.096)*back;
  const crease=.0043*sin(9*a+33*y)+.0034*cos(6*a-56*y);
  const fold=crease*smooth(.535,.48,y)-seam;
  const lift=.011*side**2*gauss((y-.481)/.078)+.005*sin(3*a)*gauss((y-.442)/.069);
  const binding=i===10||i===11?.674:.848;
  b.point(x+.77*fold*side,y+lift,z+fold*cos(a),shirt,binding+21*fold-.112*gauss((y-.46)/.016))
 });
 neck(b,niu);
 // Tapes and interlocking teeth follow the front placket.
 const centre=outer.filter(([y])=>y>=-.03&&y<=.539);
 const tape=centre.map(([y])=>[0,y-collarDip(y,0),profile(y)+.0034]);
 p(ink).path(tape,.0045,low?4:6,0,2.35,[0,0,1]);
 if(!low){
  for(const s of sides){
   p(panel).path(tape.map(([x,y,z])=>[s*.0134,y,z-.0012]),.00287,4);
   p(zip,MAT.alloy).path(tape.map(([x,y,z])=>[s*.00211,y,z+.00521]),.00114,4);
   for(let i=0;i<32;i++){
    const y=.056+i*.0114;
    p(0x827968).box(s*.014,y,profile(y)+.0068,.0011,.00488,.0012)
   }
  }
  for(let i=0;i<49;i++){
   const y=.042+i*.0081,x=(i%2-.5)*.00142;
   p(zip,MAT.alloy).box(x,y,profile(y)+.00855,.00542,.00167,.0028)
  }
  const pullY=.432,pullZ=profile(pullY)+.009;
  p(0x686354,MAT.alloy).oval(0,pullY,pullZ,.0087,.0096,.0049,null,9,5);
  p(thread,MAT.alloy).path([[0,.437,pullZ+.002],[.001,.434,pullZ+.009],[-.0006,.426,pullZ+.01],[-.002,.419,pullZ+.009]],.00154,5,6);
  p(0xa99a73,MAT.alloy).path([[-.003,.423,.160],[-.007,.417,.161],[-.012,.401,.16],
   [-.011,.396,.16],[-.004,.397,.16],[.001,.413,.16],[.001,.42,.16],[-.003,.423,.16]],.00163,5,12);
  p(ink).path([[-.008,.399,.16],[-.011,.386,.158],[-.0118,.377,.159]],t=>.00212*(1-.21*t),5,5)
 }
 for(const s of sides){
  // Piped pocket flaps, shoulder yokes and tucks at the waist.
  const flap=(x1,x2,y1,y2,col,off)=>{
   p(col).grid(low?4:9,low?2:5,(u,t)=>{
    const x=s*lerp(x1,x2,u),y=lerp(y1,y2,t)+.011*(u-.5)-.005*sin(u*pi)*(1-t);
    b.point(x,y,profile(y,x)+off+.004*sin(t*pi)*sin(u*pi),col,.79+.17*t)
   },false,s<0)
  };
  flap(.021,.136,.299,.396,panel,.004);
  flap(.017,.139,.366,.399,jacket,.009);
  if(!low){
   for(const k of [.299,.366]){
    const line=[];
    for(let j=0;j<=6;j++){
     const x=lerp(.021,.136,j/6),y=k+.011*(j/6-.5)-.005*sin(j*pi/6);
     line.push([s*x,y,profile(y,x)+(k>.35?.009:.005)])
    }
    p(ink).path(line,.00114,4)
   }
   const gusset=[[.141,.268],[.137,.253],[.139,.23],[.149,.192],[.151,.123],[.143,.072]];
   p(panel).path(gusset.map(([x,y])=>[s*x,y,profile(y,x)+.0042]),.00157,5,13)
  }
  if(!low){
   flap(.021,.134,.071,.202,jacket,.005);
   const tuck=[[.119,.459],[.129,.421],[.141,.405],[.146,.389],[.149,.356],[.144,.315],[.141,.267]];
   p(panel).path(tuck.map(([x,y])=>[s*x,y,profile(y,x)+.0052]),.00153,4,15);
   const pouchZip=[[.126,.179],[.102,.138],[.078,.10],[.047,.069]];
   p(ink).path(pouchZip.map(([x,y])=>[s*x,y,profile(y,x)+.0101]),.0047,6,9);
   const facing=[[.123,.175],[.101,.136],[.077,.10],[.05,.072]];
   p(edge).path(facing.map(([x,y])=>[s*(x+.0044),y-.0024,profile(y,x)+.0092]),t=>.0021*(.22+.78*smooth(0,.13,t)*smooth(1,.87,t)),5,10);
   p(zip,MAT.alloy).oval(s*.109,.385,profile(.385,.109)+.013,.0049,.0049,.0028,null,9,5);
   p(ink).oval(s*.109,.385,profile(.385,.109)+.015,.00195,.00195,.0015,null,6,4);
   p(panel).path([[s*.147,.499,-.033],[s*.164,.502,-.002],[s*.157,.494,.041],
    [s*.146,.471,profile(.471,.146)+.003],[s*.119,.459,profile(.459,.119)+.005]],.00149,5,9);
  }
  // A flat lanyard rolls smoothly over the knit. A fixed guide axis used
  // to twist the ribbon upright as it crossed the top of the shoulder.
  const strap=[[s*.058,.535,-.028],[s*.065,.554,-.013],[s*.067,.555,.015],
   [s*.071,.548,.038],[s*.076,.533,.058],[s*.086,.498,.092],[s*.094,.462,.124],
   [s*.094,.435,.136],[s*.083,.399,.149],[s<0?-.057:.077,.372,.158],
   [s<0?-.013:.069,.347,.169],[s<0?.025:.063,.327,.173],[.055,.314,.167]]
   .map((xyz,i)=>[i,...xyz]);
  const dark=niu?0x243857:0x793729,light=niu?0x39577b:0x994f39;
  p(dark).grid(low?2:4,low?12:46,(u,t)=>{
   const i=t*(strap.length-1),d=u*2-1;
   const x=curve(strap,i,1),y=curve(strap,i,2),z=curve(strap,i,3);
   const dx=curve(strap,i+.12,1)-curve(strap,i-.12,1);
   const dy=curve(strap,i+.12,2)-curve(strap,i-.12,2);
   const a=Math.atan2(dx,max(.0001,-dy))*smooth(2.88,4.53,i);
   const w=.00767*d,bevel=1-d*d;
   const arch=.0014*bevel,tilt=smooth(2.31,5.33,i);
   const pressure=.559*smooth(.97,2.79,i)*smooth(5.28,3.07,i);
   const rise=y<.468?max(0,profile(y,x)+.012-z):0;
   b.point(x+w*cos(a),y+w*sin(a)+(1-tilt)*arch,z+tilt*arch+rise,
    abs(d)>.94?dark:light,.843+.086*bevel+.044*cos(i*11),'collar',pressure)
  },false,true)
 }
 // Flat credential tilts away from the shirt while walking.
 b.part('id',0xb4ac92).box(0,-.056,.034,.083,.112,.008);
 b.part('id',low?0xc5bb9e:0x383834).box(0,-.056,.039,.077,.102,.003);
 if(low){
  // Crowd doubles skip the canvas, but retain the card silhouette and print.
  const mark=(x,y,w,h,c)=>b.part('id',c).grid(1,1,(u,t)=>
   b.point(x+(u-.5)*w,y+(t-.5)*h,.04072),false);
  mark(0,-.013,.076,.015,niu?0x335170:0x78302a);
  mark(-.019,-.042,.023,.031,0x5f6a66);
  mark(.014,-.037,.022,.005,0x6b3328);
  mark(.014,-.052,.018,.004,0x282b26);
  mark(0,-.078,.049,.009,0x302b26);
  mark(0,-.095,.066,.006,0x4e473a)
 }
 b.part('id',zip,MAT.alloy).box(0,.002,.033,.017,.016,.009);
 if(!low){
  // Reflective bars follow the same curved profile as the yoke.
  const bar=(color,w,y0,h,offset,segments)=>p(color).grid(segments,2,(u,t)=>{
   const x=w*(1-2*u),y=y0+h*(t-.5)+.009*(x/.15)**2;
   b.point(x,y,-profile(y,x,true)-offset,undefined,.86+.086*sin(pi*t))
  },false);
  bar(0x2e3537,.127,.392,.066,.0051,20);
  bar(0xc2a46c,.056,.381,.005,.0066,12);
  bar(0xb9874b,.039,.37,.003,.0066,10)
 }
 // The zip, pocket edges and lining share the same rising front hem.
 // In a chair it rests on the upper thighs instead of passing through them.
 const spine=b.rest.spine,hem=b.rest.hem;
 for(let i=0;i<b.m.length;i++){
  const j=4*i;
  if(b.j[j]!==spine.index||b.w[j+1])continue;
  const y=b.p[3*i+1]-spine.p.y,z=b.p[3*i+2];
  if(y>=.143)continue;
  const w=smooth(.143,-.038,y)*smooth(-.063,.078,z);
  b.j[j+1]=hem.index;b.w[j+1]=w;b.w[j]=1-w
 }
 // Boots and bottoms.
 for(const s of sides){
  const thigh='thigh'+s,calf='calf'+s,foot='foot'+s,arm='arm'+s,sleeve='sleeve'+s;
  const worn=(x,y,z,a,j,t)=>b.point(niu?x*(1+.054*smooth(-.34,0,y)*smooth(.004,.06,x*s)):x,y,z,undefined,.93+.075*sin(a*6+31*y)+.09*sin(72*y-a*2.84));
  b.part(thigh,pants).lathe([
   [-.481,.014,.014],[-.467,.055,.055],[-.425,.078,.078,.005],[-.378,.073,.074,.008],
   [-.344,.078,.078],[-.31,.076,.084],[-.229,.077,.093],[-.148,.083,.108],[-.07,.088,.113],[-.037,.086,.109,-.002,-s*.003],
   [.003,.08,.093,-.004,-s*.011],[.038,.061,.076,-.002,-s*.014],[.056,.029,.042,0,-s*.014]
  ],M,(x,y,z,a)=>{
   // Ease the inner thigh into the fly, while leaving the broad back
   // surface of the seat in contact with the chair.
   const high=smooth(-.188,-.052,y)*smooth(.035,-.009,y);
   const inward=smooth(.017,-.078,x*s);
   const gather=.0046*sin(y*97+s*4*a)*gauss((y+.146)/.069);
   const side=x*(niu?1+.054*smooth(-.34,0,y)*smooth(.004,.06,x*s):1);
   const dx=side-s*.011*high*inward;
   const front=smooth(.002,.083,z);
   const depth=z+.019*front*inward*high+gather*front;
   const shade=.93+.075*sin(a*6+31*y)+.09*sin(72*y-a*2.84);
   b.point(dx,y,depth,undefined,shade*(1-.257*high*inward)+16*gather)
  });
  b.part(calf,pants).lathe([
   [-.416,.036,.044],[-.394,.065,.072],[-.368,.063,.081],[-.352,.072,.077],[-.337,.061,.071],
   [-.289,.065,.078],[-.207,.071,.079,-.004],[-.137,.077,.086,-.008],[-.064,.072,.074],
   [-.029,.08,.087],[0,.079,.08,.006],[.033,.063,.067],[.046,.037,.048],[.055,.003,.005]
  ],M,worn);
  const pouch=(y0,y1,lip)=>{
   b.part(thigh,denim).grid(low?4:9,low?2:5,(u,t)=>{
    const z=.14*(u-.5),x=s*(.087-.038*((u-.5)*2)**2+.008*sin(pi*t)+(lip?.006:0));
    const y=lerp(y0,y1,t)-.011*sin(pi*u)*(1-t);
    b.point(x,y,z,lip?pants:denim,.73+.18*sin(u*pi)+.23*t)
   },false,s>0)
  };
  pouch(-.267,-.144,false);pouch(-.174,-.14,true);
  if(!low){
   b.part(thigh,0x525963).path([[.068*s,-.172,-.055],[.091*s,-.181,-.025],[.096*s,-.183,.004],[.083*s,-.179,.041],[.061*s,-.172,.064]],.00141,5);
   b.part(thigh,zip,MAT.alloy).oval(s*.101,-.163,.004,.0022,.005,.005,null,6,5);
   b.part(calf,denim).path([[.056*s,-.329,-.036],[.067*s,-.172,-.034],[.068*s,-.041,-.011]],.003,5,8);
   b.part(thigh,denim).oval(0,-.4,.067,.056,.061,.018,[.046,0,0],10,6)
  }
  b.part(foot,boot).lathe([
   [-.068,.049,.143,.071],[-.046,.061,.151,.067],[-.017,.057,.141,.063],
   [-.002,.057,.119,.047],[.024,.055,.09,.018],[.047,.056,.075],[.068,.058,.071]
  ],M,(x,y,z,a,i)=>b.point(x*(1+.081*cos(a)),y,z,i===0?welt:boot,i===1?.76:1));
  b.part(foot,black).lathe([[-.087,.055,.151,.068],[-.08,.064,.158,.068],[-.067,.066,.156,.068],[-.059,.061,.153,.068]],M);
  if(!low){
   for(let j=0;j<5;j++){
    const y=.039-.010*j,z=.069+j*.0189;
    for(const d of [-1,1]){
     b.part(foot,welt).path([[d*.036,y-.005,z],[.001,y+.006,z+.008],[-d*.036,y-.011,z+.019]],.00186,4,4);
     b.part(foot,zip,MAT.alloy).oval(d*.036,y-.006,z,.004,.002,.004,null,6,3)
    }
   }
   b.part(foot,0x9a5d39).box(0,.021,-.076,.032,.063,.006)
  }
  // The raglan panel blends into the clavicle, then rotates with the arm
  // below the deltoid. The cap rises medially, away from the elbow.
  // Sew the armband into the sleeve mesh. Separate cylinders used to
  // disappear into the padded folds when Niu raised his camera.
  const fabric=niu?0xebdaba:0x1b2021,stripe=niu?0x9b472b:0x9c8656;
  const braid=low?[[-.185,jacket],[-.183,fabric],[-.163,fabric],[-.162,stripe],
   [-.157,stripe],[-.156,fabric],[-.143,fabric],[-.141,jacket]]:
   [[-.185,jacket],[-.184,ink],[-.182,ink],[-.1815,fabric],[-.163,fabric],[-.1625,stripe],
    [-.157,stripe],[-.1565,fabric],[-.1445,fabric],[-.144,ink],[-.142,ink],[-.141,jacket]];
  const armBase=[
   [-.312,.067,.071],[-.295,.066,.071],[-.286,.064,.066],
   [-.273,.066,.072],[-.254,.062,.069],[-.239,.068,.073],[-.211,.063,.074],[-.192,.066,.075]
  ];
  const upper=[...armBase,...braid.map(([y,c])=>{
    const t=(y+.185)/.044,h=c===jacket?0:.00135;
    return [y,.066+.001*t+h,.075+.005*t+h]
   }),
   [-.116,.07,.081],[-.085,.067,.082],[-.056,.069,.081],
   [-.029,.067,.078],[-.008,.062,.071],[.013,.053,.063], [.024,.042,.046],
   [.031,.028,.032],[.036,.013,.017],[.039,.001,.001]
  ];
  const bend='elbow'+s;
  // Give the inner pleat room along the bisector, especially when a
  // raised forearm nearly touches the striped upper sleeve.
  const halfWeight=h=>max(smooth(.113,0,h),.957*Math.exp(-9.58*h)*smooth(.211,.161,h));
  const roll=(y,a)=>.0031*sin(155*y+3.85*a+.7*s)*sin(75*y-a+.41)*gauss(y/.066);
  const mixTint=(h,a)=>shade(panel,1).lerp(shade(jacket,1),smooth(-.029,.062,h+.009*cos(a)));
  const seam=(x,y,z,a,j)=>{
   const top=smooth(-.112,.034,y);
   const inner=smooth(.075,-.041,s*x);
   const weight=top*(.061+.87*inner);
   const fall=top*(.006+.18*s*x);
   const crease=sin(96*y+2*a)*sin(134*y-4*a)*gauss((y+.237)/.09);
   const pleat=sin(103*y+4*a)*gauss((y+.083)/.043);
   const fold=.0036*crease+.0029*pleat+roll(y+.312,a);
   const piping=gauss((s*sin(a)-.921)/.051)*smooth(.038,-.055,y)*smooth(-.238,-.191,y);
   const light=(.937+.062*sin(5*a+31*y)+.051*sin(72*y-3*a)+17*fold-.175*piping)*(1-.173*inner*(1-top));
   const pad=niu?.0053*gauss((y+.056)/.054)+.0027*gauss((y+.237)/.054):0;
   const tint=j<5?mixTint(y+.312,a):(braid[j-armBase.length]?.[1]??jacket);
   const hinge=halfWeight(y+.312);
   b.part(arm,jacket).point(x+(fold+pad)*sin(a)-s*top*.016,y-fall,z+(fold+pad)*cos(a),
    tint,light,hinge?bend:'spine',hinge||weight)
  };
  const midCoat=niu?.0035:0;
  // Knitted cuff bands are sewn into the sleeve instead of floating loops.
  const piping=low?[]:[[-.247,.055,.059,ink],[-.245,.056,.06,0x242120],
   [-.239,.055,.061,black],[-.236,.056,.062,ink]];
  const lower=[[-.28,.03,.028,black],[-.274,.044,.044,black],[-.256,.055,.058,black],...piping,
   [-.23,.057,.061,black],[-.227,.059,.064,ink],[-.223,.061,.067,panel],
   [-.217,.062,.069,ink],[-.214,.062,.071,panel],[-.197,.052,.058],[-.172,.064,.071],
   [-.155,.059,.066],[-.091,.068,.073],[-.064,.064,.072],[-.048,.067,.074],
   [-.035,.069,.073],[-.019,.066,.069]];
  const armRows=lower.map(([y,w,d])=>[y-.312,w,d]).concat(upper);
  b.part(arm,jacket).lathe(armRows,M,(x,v,z,a,j)=>{
   if(j>=lower.length){seam(x,v,z,a,j-lower.length);return}
   const y=v+.312,fold=roll(y,a);
   const pad=midCoat*gauss((y+.106)/.068)*smooth(-.214,-.18,y)+fold;
   const pipe=gauss((s*sin(a)-.921)/.049)*smooth(.014,-.041,y)*smooth(-.231,-.193,y);
   const color=lower[j][3]??(y>-.035?mixTint(y,a):panel);
   const ao=.94+.093*sin(a*8+37*y)+.108*sin(y*104-a*2.74)-.16*pipe+15*fold;
   b.part(sleeve,panel).point(x+pad*sin(a),y,z+pad*cos(a),color,ao,bend,halfWeight(-y))
  });
  if(!low){
   // Wrap the stitched keeper over the cuff along its actual curvature.
   const keeper=(col,span,height,rise,offset,n,m)=>{
    b.part(sleeve,col,rise<.002?MAT.cuff:MAT.fabric).grid(n,m,(u,t)=>{
     const tip=sin(pi*t),w=(u-.5)*span*(.84+.16*tip),a=s*(pi*.5-.122)+w;
     const y=-.234+(t-.5)*height+offset-.0026*s*w;
     const bevel=Math.min(1,5*u,5-5*u,5*t,5-5*t);
     const d=rise-.00233*(1-bevel);
     b.point((curve(lower,y,1)+d)*sin(a),y,(curve(lower,y,2)+d)*cos(a),undefined,.66+.34*bevel)
    },false)
   };
   keeper(0x1c201f,.946,.041,.00191,0,8,5);
   keeper(0x786648,.57,.0178,.00334,0,5,3);
   keeper(0x33302b,.453,.008,.00431,0,4,2);
   if(s===1&&!niu){
    b.part(sleeve,0x878778,MAT.alloy).oval(s*.063,-.236,0,.013,.032,.031,null,12,8);
    b.part(sleeve,0x122629,MAT.glass).oval(s*.073,-.237,0,.006,.026,.026,null,13,7);
    b.part(sleeve,0xa3c6ab,MAT.light).box(s*.078,-.237,0,.004,.004,.024,[.43,0,0])
   }
  }
  glove(b,s,niu)
 }
}

function glove(b,s,niu){
 const low=b.far,N=low?7:14;
 const knit=niu?0x504d46:0x343a38,leather=niu?0x373631:0x252a29;
 const hand='hand'+s;
 const g=(c,kind)=>b.part(hand,c,kind);
 // A hem rolled into the wrist, with no open annulus behind the palm.
 const gloveBase=[[-.027,.015,.015,-.007],[-.021,.032,.027,-.009],[-.015,.037,.03,-.006],[-.006,.035,.029],
  [.002,.035,.029],[.024,.043,.026],[.05,.046,.027],[.072,.042,.021],[.081,.035,.016],[.087,.014,.007]];
 g(knit).lathe(gloveBase,N,(x,y,z,a,j)=>b.point(x,y,z,j<4?0x222522:knit,j<4?.72+.071*j:.972));
 if(!low){
  // The curved impact patch follows the back of the hand. Its double
  // welt and embossed ribs share the glove's single material and skin.
  const rings=[[.002,.0085],[.32,.008],[.55,.0061],[.65,.0047],[.702,.0029],
   [.77,.0038],[.895,.0032],[.959,.0017],[1,-.0013]];
  g(leather,MAT.pad).grid(22,rings.length-1,(u,t,i,j)=>{
   const a=u*2*pi,[r,h]=rings[j],cx=sin(a),cy=cos(a);
   const x=.036*r*cx*(1+.119*cy),y=.036+.020*r*cy+.069*s*x+.00257*r*r*cx*cx;
   const z=curve(gloveBase,y,2)*Math.sqrt(max(.07,1-(x/curve(gloveBase,y,1))**2));
   const shade=j<4?.93+.07*cy:j===4?.48:j<7?.81:.66;
   b.point(x,y,z+h,niu?0x403d37:0x272c2a,shade)
  },false)
 }
 for(let d=0;d<4;d++){
  const k='f'+s+d,[x,y,z]=fingerLine(d),l=digitLen(d),r=[.0106,.0109,.0104,.0093][d];
  b.part(k,knit).lathe([[-.018,r*.85,r*.92],[.002,r*1.055,r*1.13],[l*.23,r,r*1.06],[l*.49,r*.976,r],[l*.57,r*.87,r*.97]],low?5:8);
  b.part(k+'b',knit).lathe([[-.006,r*.931,r],[.003,r,r],[.014,r*.9,r*.943],[l*.4,r*.865,r*.911],[l*.49,r*.62,r*.68],[l*.54,r*.05,r*.06]],low?5:8,
   (x1,y1,z1,a,j)=>b.point(x1,y1,z1,j>2?leather:knit));
  if(!low){
   const height=.0225-.0046*(x/.029)**2;
   g(leather).oval(s*x,y-.008,height,.0099,.015,.0076,null,8,5);
   g(niu?0x534f45:0x3d433d).oval(s*x,y-.006,height+.0035,.0072,.011,.0052,null,8,5);
   const guard=(bone,uCount,vCount,center,len,radius)=>{
    b.part(bone,leather,MAT.guard).grid(uCount,vCount,(u,t)=>{
     const arc=(u-.5)*(1.41+.531*sin(pi*t));
     const y=center+len*(t-.5)*(1-.36*(u-.5)**2);
     const h=.00196*sin(pi*u)*sin(pi*t);
     b.point(sin(arc)*(radius+h),y,cos(arc)*(radius+h+.00052))
    },false)
   };
   guard(k,4,3,.02,.0232,r*1.023);
   guard(k+'b',3,2,.011,.015,r*.955)
  }
 }
 g(knit).oval(s*.031,.026,-.009,.019,.033,.019,[.18,0,-.15*s],N,low?5:8);
 b.part('thumb'+s,knit).lathe([[-.012,.011,.011],[.002,.014,.015],[.022,.014,.013],
  [.035,.012,.013,-.003],[.047,.012,.011,-.009],[.054,.01,.009,-.014],[.061,.002,.002,-.015]],low?6:9);
}

// Old camcorder with folded-out 4:3 screen, rubber focus barrel and a coated
// lens. The slate on top is readable from both sides as the operator turns.
export function camcorder(b){
 const low=b.far,p=(color,kind)=>b.part('cam',color,kind);
 const barrel=(z,len,r,c,m=0)=>{
  p(c,m).grid(low?10:22,1,(u,t)=>b.point(r*sin(u*2*pi),r*cos(u*2*pi),z+t*len,undefined,1,'cam',0),true,true)
 };
 const disk=(z,r,c,m=0)=>{
  p(c,m).oval(0,0,z,r,r,.002,null,low?10:24,low?5:9)
 };
 const gray=0x545654,iron=0x292e30,steel=0x74746d;
 p(0x202526).box(0,-.007,-.008,.104,.106,.146);
 p(iron).box(0,-.049,-.014,.111,.027,.153);
 p(0x121719).box(0,-.008,-.093,.074,.081,.041);
 p(gray,MAT.alloy).box(.002,.043,-.006,.098,.01,.15);
 p(ink).box(-.011,.057,-.016,.047,.025,.078);
 p(0x101619).box(-.054,-.028,-.029,.024,.066,.095);
 p(0x111818).box(.108,-.002,.012,.118,.088,.014,[0,-.16,0]);
 p(gray,MAT.alloy).box(.108,-.002,.021,.105,.077,.005,[0,-.16,0]);
 p(0x222c2b).box(.108,-.002,.024,.1,.07,.004,[0,-.16,0]);
 p(0x92a892,MAT.lcd).box(.108,-.002,.004,.104,.076,.002,[0,-.16,0]);
 p(0x101417).box(.059,-.008,.018,.017,.071,.023);
 p(black).box(.011,.013,-.117,.049,.045,.027);
 p(0x252b29).box(-.007,.012,-.13,.026,.029,.025);
 p(black).path([[-.06,.018,.032],[-.113,.005,.026],[-.124,-.008,-.023],[-.11,-.019,-.048],[-.055,-.032,-.074]],.0048,6,low?0:10,2.7,[1,0,0]);
 barrel(.048,.04,.048,iron);barrel(.083,.033,.047,0x101618);
 barrel(.113,.017,.051,gray,MAT.alloy);barrel(.128,.01,.051,ink);
 disk(.138,.051,steel,MAT.alloy);disk(.14,.047,ink);disk(.142,.042,0x194341,MAT.glass);
 disk(.144,.032,0x0a1d19,MAT.glass);disk(.146,.023,0x071517,MAT.lens);
 p(0xadccbb,MAT.light).oval(.014,.022,.148,.007,.003,.001,[0,0,-.67],7,4);
 p(0x241e1d,MAT.alloy).oval(.044,.037,.07,.012,.008,.003,null,9,5);
 p(0xfd3612,MAT.light).oval(.044,.037,.073,.008,.005,.003,null,9,5);
 p(0xffb98e,MAT.light).oval(.045,.038,.075,.002,.002,.002,null,6,4);
 if(!low){
  for(let j=0;j<8;j++)barrel(.083+j*.004,.0014,.048,gray);
  p(0xb29157,MAT.alloy).box(-.022,.064,.022,.027,.007,.022);
  p(black).box(.035,.052,.021,.018,.016,.025);
  p(0xd94224).box(.035,.06,.021,.012,.005,.012);
  for(let j=0;j<3;j++)p(0x181f20).box(-.012,.058,.023+j*.01,.039,.012,.0028);
  p(0xa4b19b).box(.042,.024,.068,.012,.003,.003);
  for(let s of sides)for(let h of sides){
   const x=.108+.0532*s;
   p(steel,MAT.alloy).oval(x,-.002+.038*h,.022+.0089*s,.002,.002,.0014,null,5,4)
  }
  for(let i=0;i<24;i++){
   const a=i*pi/12;p(steel,MAT.alloy).box(.048*sin(a),.048*cos(a),.14,.00138,.0031,.002,[0,0,-a])
  }
  for(let i=0;i<8;i++){
   p(steel,MAT.alloy).box(.052,-.01+i*.005,-.042,.002,.002,.056);
   p(0xd3d2b6).box(.095+i*.008,.026,.027+(i-2)*.0014,.003,.002,.0006)
  }
 }
}
