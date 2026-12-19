import {sin,cos,pi,sat,max,min,abs,lerp,smooth,gauss,curve,MAT,sides,shade,random} from './cast-tools.js';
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
 const waist=(x,y,z,a,i)=>b.point(x,y,z,undefined,.8+.12*cos(3*a), 'spine',smooth(-.03,.086,y)*.52);
 b.part('hips',pants).lathe([
  [-.103,.031,.04],[-.086,.113,.082],[-.064,.151,.104],[-.019,.172,.127,-.012],
  [.038,.171,.134,-.016],[.099,.138,.107,-.011],[.12,.001,.001]
 ],N,waist);
 const rows=[[-.037,.133,.088],[-.029,.168,.123],[-.01,.18,.127],[.011,.178,.126],[.036,.168,.116],
  [.049,.184,.134],[.074,.186,.141],[.12,.177,.129],[.173,.175,.133],[.218,.168,.123],[.235,.162,.136],
  [.256,.166,.139],[.288,.17,.134],[.322,.176,.139],[.386,.2,.151],[.441,.215,.142],[.465,.211,.132],
  [.49,.206,.117],[.513,.176,.096],[.532,.112,.084],[.543,.066,.052]];
 const profile=(y,x=0)=>curve(rows,y,2)*Math.sqrt(max(.066,1-(x/curve(rows,y,1))**2));
 b.part('spine',jacket).lathe(rows,N,(x,y,z,a,i)=>{
  const nearSeam=1-.72*max(0,cos(a))**3;
  const fold=.0035*sin(23*y+6*a)*sin(7*a+93*y)+.0025*sin(11*a-32*y)
   +nearSeam*.0047*sin(a*7-102*y)*gauss((y-.16)/.148)+.002*sin(a*12+25*y);
  const obsc=1-.28*gauss((y-.037)*98)-.135*gauss((y-.221)*53)-.092*gauss((y-.476)*63);
  b.point(x+fold*sin(a),y,z+fold*cos(a),i<5||i===15?panel:jacket,(.91+24*fold)*obsc*(1-.26*gauss((y-.419)/.073)*sin(a)**4))
 });
 // Drawstrings, front placket and the ribbed stand collar.
 p(panel).lathe([[.433,.129,.116],[.46,.146,.118],[.503,.143,.12,-.018],[.548,.12,.11,-.024],[.559,.108,.092,-.011],[.562,.078,.067,-.02],[.54,.071,.061]],N,(x,y,z,a,i)=>
  b.point(x,y-.088*max(0,cos(a))**5,z,i===4?edge:panel));
 p(shirt).lathe([[.486,.094,.081],[.535,.094,.083],[.562,.076,.073],[.566,.063,.061],[.546,.06,.059]],N);
 p(shirt).lathe([[.403,.061,.018,-.141],[.409,.092,.052,-.139],[.421,.137,.066,-.12],[.451,.154,.077,-.103],[.479,.149,.091,-.103],[.506,.148,.092,-.082],[.538,.147,.079,-.067],[.553,.118,.07,-.059],[.563,.101,.06,-.048],[.555,.071,.044,-.048]],N,
  (x,y,z,a,i)=>{
   const fold=.0046*cos(9*a+61*y)+.004*sin(19*a+34*y);
   b.point(x+fold*sin(a),y+.022*Math.abs(sin(a))*Math.sin(pi*i/8),z+fold*cos(a),
    i===7?panel:shirt,.86+fold*21-.13*gauss((y-.465)/.006))
  });
 if(!low){
  p(panel).path([[0,.551,-.13],[0,.54,-.15],[0,.504,-.182],[0,.478,-.2],[0,.442,-.192],[0,.415,-.195]],.0016,5,8);
  for(const s of sides){
   p(panel).path([[s*.102,.544,.014],[s*.124,.553,-.055],[s*.106,.558,-.116],[s*.074,.551,-.139],[s*.012,.544,-.15]],
     .0043,6,8);
   p(shirt).path([[s*.051,.563,.038],[s*.055,.555,.058],[s*.039,.548,.079],[0,.546,.084]],.0034,5,5)
  }
 }
 p(niu?0xba8561:0xb6876f,MAT.skin).lathe([[.512,.063,.076,.003],[.552,.057,.065,.008],[.626,.05,.067,.018],[.66,.059,.059,.013]],M);
 const spineBand=rows.slice(1,17).map(([y,r,z])=>[0,y,z+.005]);
 p(ink).path(spineBand,.007,low?4:7,0,1.54,[0,0,1]);
 if(!low){
  p(zip,MAT.alloy).path(spineBand.map(([x,y,z])=>[x,y,z+.005]),.0028,5);
  for(let y=.045;y<.434;y+=.009) p(zip,MAT.alloy).box(.001,y,profile(y)+.011,.008,.002,.004);
  p(thread,MAT.alloy).box(-.003,.42,.154,.013,.042,.006,[.12,.023,-.11]);
  p(ink).box(-.003,.406,.159,.006,.01,.002);
  p(0x6a6456,MAT.alloy).box(.003,.435,.161,.018,.012,.011);
  for(const s of sides){
   const pipe=spineBand.map(([x,y,z])=>[.015*s,y,z-.001]);
   p(panel).path(pipe,.0037,5);
   for(let i=0;i<31;i++){
    const y=.056+i*.0113;
    p(0x878377).box(s*.014,y,profile(y)+.007,.001,.005,.0012)
   }
  }
 }
 for(const s of sides){
  // Piped pocket flaps, shoulder yokes and tucks at the waist.
  const flap=(x1,x2,y1,y2,col,off)=>{
   p(col).grid(low?4:9,low?2:5,(u,t)=>{
    const x=s*lerp(x1,x2,u),y=lerp(y1,y2,t)+.011*(u-.5)-.013*sin(u*pi)*(1-t);
    b.point(x,y,profile(y,x)+off+.008*sin(t*pi)*sin(u*pi),col,.79+.17*t)
   },false,s<0)
  };
  flap(.021,.144,.298,.41,panel,.004);
  flap(.017,.149,.377,.417,jacket,.014);
  if(!low){
   for(const k of [.298,.38]){
    const line=[];
    for(let j=0;j<=6;j++){
     const x=lerp(.021,.144,j/6),y=k+.011*(j/6-.5)-.013*sin(j*pi/6);
     line.push([s*x,y,profile(y,x)+(k>.35?.015:.008)])
    }
    p(ink).path(line,.00114,4)
   }
   p(panel).path([[s*.13,.223,.087],[s*.149,.192,.087],[s*.151,.123,.084],[s*.143,.072,.088]],.00168,5,6)
  }
  if(!low){
   flap(.021,.134,.071,.202,jacket,.005);
   p(edge).path([[s*.11,.47,.127],[s*.133,.403,.116],[s*.161,.325,.077],[s*.143,.258,.075]],.0019,5,9);
   p(ink).path([[s*.127,.178,.101],[s*.078,.1,.135],[s*.047,.068,.149]],.0049,6,8);
   p(edge).path([[s*.131,.176,.098],[s*.084,.099,.132],[s*.052,.063,.149]],.0022,5,7);
   p(zip,MAT.alloy).oval(s*.069,.385,profile(.385,.069)+.027,.0056,.0056,.003,null,9,5);
   p(ink).oval(s*.069,.385,profile(.385,.069)+.029,.0021,.0021,.002,null,6,4);
   p(panel).path([[s*.079,.519,-.084],[s*.157,.5,-.07],[s*.205,.47,.001],[s*.183,.462,.076],[s*.141,.435,.114]],.0049,6,8);
  }
  const band=[[s*.081,.545,.061],[s*.092,.508,.108],[s*.096,.455,.145],
   [s*.087,.432,.16],[s*.072,.398,.174],[s*.063,.371,.18],[.03+s*.023,.329,.171],[.055,.314,.167]];
  p(niu?0x263c5a:0x8a4233).path(band,.0026,low?4:6,low?0:22,3.48,[0,0,1]);
  if(!low)for(let k=1;k<6;k++){
   const [x,y,z]=band[k];p(niu?0x6c8baf:0xb27752).box(x,y,z+.0028,.0083,.0015,.00072,[0,0,-k*.07*s])
  }
 }
 // Flat credential tilts away from the shirt while walking.
 b.part('id',0xb4ac92).box(0,-.056,.034,.083,.112,.008);
 b.part('id',0x383834).box(0,-.056,.039,.077,.102,.003);
 b.part('id',zip,MAT.alloy).box(0,.002,.033,.017,.016,.009);
 if(!low){
  p(0x2e3537).grid(15,5,(u,t)=>{
   const x=.151-.298*u,y=.423-.043*t+.012*cos(u*2*pi);
   b.point(x,y,-profile(y,x)-.008)
  },false);
  p(0xc2a46c).box(.008,.383,-.158,.126,.007,.002);
  p(0xb9874b).box(.016,.362,-.156,.082,.004,.002)
 }
 // Boots and bottoms.
 for(const s of sides){
  const thigh='thigh'+s,calf='calf'+s,foot='foot'+s,arm='arm'+s,sleeve='sleeve'+s;
  const worn=(x,y,z,a,j,t)=>b.point(x,y,z,undefined,.93+.075*sin(a*6+31*y)+.09*sin(72*y-a*2.84));
  b.part(thigh,pants).lathe([
   [-.481,.014,.014],[-.467,.055,.055],[-.425,.078,.078,.005],[-.378,.073,.074,.008],
   [-.344,.078,.078],[-.31,.076,.084],[-.229,.077,.093],[-.148,.083,.108],[-.07,.091,.115],
   [.003,.092,.121],[.038,.071,.083],[.056,.029,.042]
  ],M,worn);
  b.part(calf,pants).lathe([
   [-.416,.036,.044],[-.394,.065,.072],[-.368,.063,.081],[-.352,.072,.077],[-.337,.061,.071],
   [-.289,.065,.078],[-.207,.071,.079,-.004],[-.137,.077,.086,-.008],[-.064,.072,.074],
   [-.029,.08,.087],[0,.079,.08,.006],[.033,.063,.067],[.046,.037,.048],[.055,.003,.005]
  ],M,worn);
  const pouch=(y0,y1,lip)=>{
   b.part(thigh,denim).grid(low?4:9,low?2:5,(u,t)=>{
    const z=.14*(u-.5),x=s*(.087-.038*((u-.5)*2)**2+.008*sin(pi*t)+(lip?.006:0));
    const y=lerp(y0,y1,t)-.011*sin(pi*u)*(1-t);
    b.point(x,y,z,lip?panel:denim,.73+.18*sin(u*pi)+.23*t)
   },false,s>0)
  };
  pouch(-.267,-.144,false);pouch(-.174,-.14,true);
  if(!low){
   b.part(thigh,edge).path([[.068*s,-.172,-.055],[.091*s,-.181,-.025],[.096*s,-.183,.004],[.083*s,-.179,.041],[.061*s,-.172,.064]],.00141,5);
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
  b.part(arm,jacket).lathe([
   [-.362,.029,.033],[-.344,.061,.064],[-.321,.067,.071],[-.289,.062,.067],
   [-.263,.072,.073],[-.238,.069,.074],[-.193,.072,.082],[-.061,.077,.091],
   [-.021,.079,.086],[.014,.074,.072],[.037,.066,.062],[.056,.049,.043],[.066,.016,.018],[.067,.001,.001]
  ],M,(x,y,z,a,j)=>b.point(x,y,z,j<4?panel:jacket,.93+.075*sin(a*6+31*y)+.09*sin(72*y-a*2.84)));
  b.part(sleeve,panel).lathe([
   [-.269,.044,.046],[-.256,.055,.058],[-.235,.056,.058],[-.223,.061,.067],[-.214,.062,.071],
   [-.197,.052,.058],[-.172,.064,.071],[-.155,.059,.066],[-.091,.068,.073],[-.064,.064,.072],
   [-.033,.072,.079],[.016,.067,.069],[.039,.054,.057],[.048,.024,.025],[.056,.001,.001]
  ],M,(x,y,z,a,j)=>b.point(x,y,z,j<3?black:panel,.94+.093*sin(a*8+37*y)+.108*sin(y*104-a*2.74)));
  b.part(arm,niu?0xebdaba:0x1b2021).lathe([[-.184,.077,.083],[-.142,.078,.088]],M);
  if(!low){
   for(const y of [-.182,-.143])b.part(arm,ink).lathe([[y,.078,.088],[y+.0015,.079,.088]],M);
   for(const y of [-.228,-.217,-.213])b.part(sleeve,ink).lathe([[y,.062,.072],[y+.002,.063,.072]],M);
   for(const y of [-.249,-.243,-.237])b.part(sleeve,0x242021).lathe([[y,.057,.058],[y+.003,.058,.06]],M)
  }
  b.part(arm,niu?0x9b472b:0x9c8656).lathe([[-.162,.079,.088],[-.157,.079,.088]],M);
  if(!low){
   b.part(arm,panel).path([[s*.064,.023,.011],[s*.078,-.053,.041],[s*.073,-.125,.039],[s*.067,-.232,.032]],.0037,5,9);
   b.part(sleeve,edge).path([[s*.06,-.018,.046],[s*.063,-.092,.034],[s*.057,-.161,.034],[s*.051,-.207,.031]],.0016,5,8);
   b.part(sleeve,black).box(s*.056,-.232,.006,.018,.043,.061);
   b.part(sleeve,0x9b865b).box(s*.064,-.233,.011,.0045,.024,.032);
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
 const knit=niu?0x595450:0x373d3a,leather=niu?0x4a4543:0x252a29,seam=0x998462;
 const hand='hand'+s;
 const g=(c,kind)=>b.part(hand,c,kind);
 g(knit).lathe([[-.054,.027,.028],[-.02,.038,.03],[.002,.035,.029],[.024,.043,.026],[.05,.046,.027],[.072,.042,.021],[.081,.035,.016],[.087,.014,.007]],N);
 g(leather).lathe([[-.031,.041,.036],[-.02,.041,.036],[-.001,.038,.032],[.003,.034,.031]],N);
 if(!low){
  g(seam).lathe([[-.025,.042,.037],[-.023,.042,.037]],N);
  g(0x161b1b).oval(0,.036,.023,.038,.022,.009,[0,0,.087*s],12,6);
  g(0x514f46).oval(0,.039,.027,.032,.016,.008,[0,0,.087*s],12,6);
  for(let d=0;d<8;d++){
   const a=d*pi/4;
   g(seam).box(sin(a)*.028,.036+cos(a)*.014,.032,.004,.001,.001,[0,0,-a])
  }
 }
 for(let d=0;d<4;d++){
  const k='f'+s+d,[x,y,z]=fingerLine(d),l=digitLen(d),r=[.0106,.0109,.0104,.0093][d];
  b.part(k,knit).lathe([[-.018,r*.85,r*.92],[.002,r*1.055,r*1.13],[l*.23,r,r*1.06],[l*.49,r*.976,r],[l*.57,r*.87,r*.97]],low?5:8);
  b.part(k+'b',knit).lathe([[-.006,r*.931,r],[.003,r,r],[.014,r*.9,r*.943],[l*.4,r*.865,r*.911],[l*.49,r*.62,r*.68],[l*.54,r*.05,r*.06]],low?5:8,
   (x1,y1,z1,a,j)=>b.point(x1,y1,z1,j>2?leather:knit));
  if(!low){
   g(leather).oval(s*x,y-.008,.021,.0099,.015,.008,null,8,5);
   g(0x61605a).oval(s*x,y-.006,.026,.0074,.011,.005,null,8,5);
   b.part(k,leather).box(0,.02,r,.0154,.023,.0037,[.096,0,0]);
   b.part(k,seam).box(0,.021,r+.0021,.011,.0015,.0019);
   b.part(k+'b',leather).box(0,.011,r,.013,.015,.0028)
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
