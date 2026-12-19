import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {room412} from './room412.js';
import {patrolCast} from './patrol.js';
import {doorAt} from './echo.js';
import {atmosphere} from './beam.js';

export function fourthFloor(renderer,camera,tex,glowMap){
 const hall=new T.Scene();
 hall.background=new T.Color(0x03080b);hall.fog=new T.FogExp2(0x11262c,.053);
 const v=(...p)=>new T.Vector3(...p),group=(parent=hall,x=0,y=0,z=0)=>{
  const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
 };
 let seed=77;
 const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const phong=(color,map=null,shine=0x161c1e)=>new T.MeshPhongMaterial({color,map,shininess:23,specular:shine});
 const flat=(color,opt={})=>new T.MeshBasicMaterial({color,...opt});
 const fixed=group(),unit=new T.BoxGeometry(),pipe=new T.CylinderGeometry(1,1,1,12);
 function shape(geo,mat,x,y,z,p=fixed){
  const o=new T.Mesh(geo,mat);p.add(o);o.position.set(x,y,z);return o
 }
 function box(mat,x,y,z,w,h,d,p=fixed){
  const o=shape(unit,mat,x,y,z,p);o.scale.set(w,h,d);return o
 }
 function rod(mat,x,y,z,rad,len,axis='y',p=fixed){
  const o=shape(pipe,mat,x,y,z,p);o.scale.set(rad,len,rad);
  if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o
 }
 const quad=new T.PlaneGeometry();
 function plane(mat,x,y,z,w,h,p=fixed,ry=0,rx=0){
  const o=shape(quad,mat,x,y,z,p);o.scale.set(w,h,1);o.rotation.set(rx,ry,0,'YXZ');return o
 }
 const alpha=(map,opacity=1,color=0xffffff)=>flat(color,{map,depthWrite:false,transparent:true,opacity});
 const add=(map,color,opacity)=>{const m=alpha(map,opacity,color);m.blending=T.AdditiveBlending;return m};
 const dark=phong(0x151917),steel=phong(0x687372,null,0x666a69),frame=phong(0x22312f),brick=phong(0x8d3025),cream=phong(0xd5cdb1);
 const bolt=phong(0x998867,null,0x997b55),veneer=phong(0x3b463d),inside=phong(0x34413e);
 const pool=alpha(glowMap,.98,0x000001);
 const dust=(c,n,count,light=0)=>{
  for(let i=0;i<count;i++){
   c.fillStyle=r()>.45?'rgba(240,236,212,'+(.025+r()*.12)+')':'rgba(16,18,16,'+(.025+r()*.15+light)+')';
   c.fillRect(r()*n,r()*n,.3+r()*3,.5+r()*2)
  }
 };
 const label=(words,bg,ink,size=130)=>{
  const map=tex(512,(c,n)=>{
   c.fillStyle=bg;c.fillRect(0,0,n,n);
   c.strokeStyle=ink;c.lineWidth=5;c.strokeRect(12,15,488,482);
   c.fillStyle=ink;c.font='bold '+size+'px "Microsoft YaHei",sans-serif';
   c.textAlign='center';c.textBaseline='middle';
   words.forEach((word,i)=>c.fillText(word,256,(i+.5)*n/words.length,443));dust(c,n,8000)
  });
  return map
 };
 const concrete=tex(1024,(c,n)=>{
  c.fillStyle='#bbb49f';c.fillRect(0,0,n,n);
  c.fillStyle='#345859';c.fillRect(0,624,n,400);
  c.fillStyle='#163435';c.fillRect(0,600,n,16);c.fillRect(0,621,n,8);
  for(let i=0;i<160;i++){
   const x=r()*n,y=r()*n,s=r()*135+22,g=c.createRadialGradient(x,y,0,x,y,s);
   g.addColorStop(0,'#27201532');g.addColorStop(1,'#221e1a00');c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2)
  }
  for(let i=0;i<100;i++){
   const x=r()*n,y=r()*n;
   for(let j=0;j<23;j++){
    c.fillStyle=j%4?'#533c272e':'#e1d4b937';
    c.fillRect(x+r()*12,y+r()*16,1+r()*5,1+r()*8)
   }
   if(i%4===0){
    c.beginPath();c.moveTo(x,y);let a=x,b=y;
    for(let j=0;j<13;j++){a+=(r()-.42)*11;b+=r()*9;c.lineTo(a,b)}
    c.strokeStyle='#1d282755';c.lineWidth=1.5;c.stroke()
   }
  }
  for(let i=0;i<65;i++){c.fillStyle='#42271e15';c.fillRect(r()*n,0,1+r()*12,r()*223)}
  dust(c,n,56500);
  const shade=c.createLinearGradient(0,0,0,n);
  for(const [f,k] of [[0,.79],[.055,.24],[.28,0],[.82,.05],[1,.82]])shade.addColorStop(f,'rgba(4,8,9,'+k+')');
  c.fillStyle=shade;c.fillRect(0,0,n,n)
 });
 const wall=phong(0xffffff,concrete);wall.bumpMap=concrete;wall.bumpScale=.013;
 const tile=tex(1024,(c,n)=>{
  c.fillStyle='#353c3d';c.fillRect(0,0,n,n);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   const s=n/6,L=37+r()*9;
   c.fillStyle='hsl(166,7%,'+L+'%)';c.fillRect(i*s+1.4,j*s+1.4,s-2.5,s-2.5);
   c.strokeStyle='#b1b19e6a';c.lineWidth=1;c.strokeRect(i*s+2,j*s+2,s-4,s-4)
  }
  dust(c,n,76000,.095);
  for(let i=0;i<310;i++){c.strokeStyle='#dce5cc37';c.beginPath();const x=r()*n,y=r()*n;c.moveTo(x,y);c.lineTo(x+r()*68,y+r()*49);c.stroke()}
  for(let x of [68,945]){c.fillStyle='#172d2c';c.fillRect(x,0,11,n);c.fillRect(x+17,0,3,n)}
 });
 tile.wrapT=T.RepeatWrapping;tile.repeat.y=8.4;tile.anisotropy=4;
 const floor=phong(0xb6bcb6,tile,0x5b7170);floor.bumpMap=tile;floor.bumpScale=.012;
 plane(floor,0,0,-10.45,3.58,29.9,fixed,0,-Math.PI/2);
 box(inside,0,3.27,-10.45,3.6,.14,29.9);
 const doorMap=tex(768,(c,n)=>{
  c.fillStyle='#43615e';c.fillRect(0,0,n,n);
  for(let i=0;i<760;i++){
   c.fillStyle=i%2?'#0611111f':'#ccb99113';c.fillRect(r()*n,r()*n,r()*4,r()*200)
  }
  for(const y of [56,437]){
   c.fillStyle='#182927';c.fillRect(63,y,640,279);c.fillStyle='#65817b';c.fillRect(68,y+3,634,278);
   c.fillStyle='#2c4846';c.fillRect(77,y+7,613,267);c.fillStyle='#3f5957';c.fillRect(86,y+11,598,260)
  }
  dust(c,n,34500);
  for(let i=0;i<155;i++){c.fillStyle='#ab98637a';c.fillRect(r()*n,n-56*r(),2+r()*12,1+r()*6)}
 });
 const slab=phong(0xffffff,doorMap,0x232721);
 const markMap=hand=>tex(256,(c,n)=>{
  c.fillStyle=hand?'#9a271b':'#d1ffff';
  if(hand){
   c.translate(135,152);c.rotate(-.18);
   c.beginPath();c.ellipse(0,0,49,53,0,0,7);c.fill();
   for(let i=0;i<5;i++){c.beginPath();c.ellipse(-62+i*30,i===0?-14:-68+Math.abs(2-i)*9,10,i===0?30:46,(i-2)*.21,0,7);c.fill()}
   for(let i=0;i<4;i++)c.fillRect(-30+i*20,5,2+r()*3,60+r()*40)
  }else{
   c.beginPath();c.arc(128,128,80,0,7);c.fill();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(164,99,78,0,7);c.fill()
  }
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<4200;i++)c.fillRect(r()*n,r()*n,2,1+r()*3)
 });
 const marks=[markMap(false),markMap(true)];
 const lampGlass=flat(0x809992);
 const steelRing=new T.TorusGeometry(.091,.012,8,21);
 // Pipes, wall runs and expansion collars.
 for(const side of [-1,1]){
  const x=side*1.772,rot=-side*Math.PI/2;
  for(let j=0;j<2;j++){
   rod(j?steel:brick,x*.78+side*j*.175,3.012, -10.45,j?.029:.057,29.9,'z');
   for(let k=0;k<17;k++)rod(j?frame:dark,x*.78+side*j*.175,3.012,3.1-k*1.7,j?.041:.07,.064,'z')
  }
  for(let k=0;k<10;k++){
   box(frame,side*1.48,2.93,3-k*3,.58,.039,.039);
   box(steel,side*1.236,3.06,3-k*3,.022,.26,.022)
  }
  const skin=group(fixed,x,0,0);skin.rotation.y=rot;
  const wallPart=(a,b,y=1.6,h=3.2)=>plane(wall,(a+b)/2*side,y,0,b-a,h,skin);
  let begin=-25.4;
  for(let i=5;i>=0;i--){
   const z=doorAt(401+2*i).z;
   wallPart(begin,z-.62);
   wallPart(z-.62,z+.62,2.94,.52);
   box(frame,side*(begin+z-.62)/2,.074,.01,z-.62-begin,.148,.045,skin);
   begin=z+.62
  }
  wallPart(begin,4.5);box(frame,side*(begin+4.5)/2,.074,.01,4.5-begin,.148,.045,skin)
 }
 const heel=tex(128,(c,n)=>{
  const gradient=c.createLinearGradient(0,0,0,n);
  gradient.addColorStop(0,'#000');gradient.addColorStop(.36,'#0009');gradient.addColorStop(1,'#0000');
  c.fillStyle=gradient;c.beginPath();c.moveTo(22,0);c.lineTo(103,0);c.lineTo(122,n);c.lineTo(4,n);c.fill()
 });
 const doors=[];
 for(let n=401;n<=412;n++){
  const {x,z}=doorAt(n),side=Math.sign(x),mount=group(fixed,side*1.746,0,z);mount.rotation.y=-side*Math.PI/2;
  for(const s of [-1,1]){
   box(frame,.607*s,1.35,0,.088,2.7,.155,mount);
   box(veneer,.663*s,1.37,.058,.035,2.74,.038,mount);
   box(steel,.528*s,2.449,0,.024,.34,.045,mount)
  }
  box(frame,0,2.692,0,1.33,.088,.15,mount);
  box(frame,0,2.211,0,1.2,.095,.14,mount);
  box(dark,0,2.427,-.023,1.14,.36,.025,mount);
  for(let j=-2;j<=2;j++){
   box(j===0&&n%4===1?lampGlass:inside,.217*j,2.45,0,.2,.338,.028,mount);
   for(let k=0;k<5;k++)box(frame,.217*j,2.31+.067*k,.022,.2,.009,.017,mount)
  }
  const swing=group(hall,side*1.744,0,z-side*.564);swing.rotation.y=-side*Math.PI/2;
  const d=group(swing,.564,0,0);
  box(veneer,0,1.099,-.019,1.13,2.13,.09,d);
  plane(slab,0,1.099,.027,1.126,2.126,d);
  box(dark,.443,1.018,.049,.095,.29,.044,d);
  box(steel,.443,1.018,.073,.085,.27,.022,d);
  rod(bolt,.443,1.074,.115,.046,.09,'z',d);rod(steel,.378,1.074,.163,.016,.163,'x',d);
  rod(dark,.443,.96,.089,.017,.01,'z',d);
  for(let j=0;j<3;j++)rod(bolt,-.55,.33+j*.76,.039,.019,.125,'y',d);
  rod(bolt,0,1.533,.043,.037,.041,'z',d);rod(dark,0,1.533,.067,.018,.013,'z',d);
   const eye=group(d,0,1.533,.077);eye.visible=false;
   rod(flat(0xe5ba88),0,0,0,.016,.004,'z',eye);
   rod(flat(0x6e1409),.001,0,.004,.011,.004,'z',eye);
   rod(flat(0x020304),0,0,.008,.006,.004,'z',eye);
   plane(add(glowMap,0xe93d15,.63),0,0,.006,.18,.19,eye);
  box(frame,0,1.86,.055,.477,.212,.042,d);
  const plaque=phong(0xffffff,label([String(n)],n===412?'#642314':'#153338','#f9edcd',340));
  plaque.emissiveMap=plaque.map;
  plane(plaque,0,1.86,.078,.457,.195,d);
  for(const sign of [-1,1])rod(steel,sign*.207,1.86,.083,.006,.012,'z',d);
  const led=flat(0x101e1f);
  box(led,0,2.055,.061,.21,.018,.015,d);
  const glyph=plane(alpha(marks[0]),0,1.245,.045,.425,.425,d);glyph.visible=false;
  const gap=flat(0x101c1b);
  const slit=box(gap,0,.019,-.066,1.12,.038,.02,mount);
  const trail=plane(add(glowMap,0x91ebd4,.42),0,.009,.076,3.9,2.18,mount,0,-Math.PI/2);
  const feet=[-1,1].map(s=>box(dark,.16*s,.02,.016,.164,.043,.061,mount));
  const shade=[-1,1].map(s=>{
    const o=plane(alpha(heel,.87,0x030507),.194*s,.013,.415,.284,.894,mount,0,-Math.PI/2);
    o.rotation.z=s*.108;return o
   });
  for(let i=0;i<7;i++)box(dark,0,.24+i*.029,.051,.44,.012,.02,d);
  plane(pool,0,.028,.025,1.5,.091,d);
  doors.push({n,swing,base:swing.rotation.y,plaque,led,gap,slit,trail,feet,shade,glyph,eye})
 }
 // A window onto the courtyard. The west wall, stair landing and dorms are fictional.
 const windows=phong(0x182427);
 box(windows,0,1.5,-34,21,14,.38);
 const far=[flat(0xc5a573),flat(0x426570),flat(0x263944),flat(0x101820)];
 for(let i=-7;i<=7;i++)for(let j=-2;j<=4;j++){
  const mat=far[Math.min(3,Math.floor(.5+r()*3))];
  box(mat,i*1.29,j*1.7,-33.78,.88,1.01,.05);
  box(dark,i*1.29,j*1.7,-33.73,.035,1.04,.043)
 }
 box(inside,0,.42,-25.37,3.55,.84,.18);
 box(inside,0,3.046,-25.37,3.55,.41,.18);
 const wet=tex(512,(c,n)=>{
  c.fillStyle='#548fabb0';c.fillRect(0,0,n,n);
  for(let i=0;i<390;i++){
   c.fillStyle='#a2dce734';c.fillRect(r()*n,r()*n,1+r()*1.7,6+r()*145)
  }
 });
 for(let j=0;j<5;j++){
  box(frame,(j-2)*.86,1.84,-25.31,.045,2.04,.12);
  if(j<4)plane(alpha(wet,.61),(j-1.5)*.86,1.84,-25.31,.865,2)
 }
 for(const y of [.84,2.13,2.84])box(steel,0,y,-25.31,3.55,.043,.12);
 box(cream,0,.85,-25.25,3.55,.08,.33);
 box(inside,0,1.6,4.52,3.58,3.2,.15);
 plane(phong(0xffffff,label(['四 楼','4F'],'#685033','#ddceb0',204)),0,1.7,4.43,1.66,1.64,fixed,Math.PI);
 const exit=flat(0xbbedb8,{map:tex(512,(c,n)=>{
  c.scale(1,3);c.fillStyle='#134838';c.fillRect(0,0,n,174);
  c.strokeStyle=c.fillStyle='#bdf3ca';c.lineWidth=4;c.strokeRect(8,8,496,155);
  c.beginPath();c.moveTo(115,51);c.lineTo(52,85);c.lineTo(115,118);c.lineWidth=14;c.stroke();
  c.fillRect(62,77,101,15);
  c.font='bold 66px "Microsoft YaHei"';c.fillText('安全出口',204,90);
  c.font='bold 37px Consolas';c.fillText('E X I T',259,137)
 })});
 const bulbs=[];
 for(let j=0;j<8;j++){
  const z=3.12-j*3.79;
  box(steel,0,3.156,z,1.12,.059,.205);
  box(dark,0,3.11,z,1.07,.043,.162);
  const mat=flat(0xb4d5cd);
  for(const x of [-.049,.049])rod(mat,0,3.087,z+x,.024,1.02,'x');
  const glow=plane(add(glowMap,0xa3d6df,.47),0,3.04,z,3.64,1.16);
  const reflection=plane(add(glowMap,0xa8dedf,.2),0,.004,z,4.7,4.75,fixed,0,-Math.PI/2);
  const bar=plane(add(glowMap,0xc7efe8,.14),0,.006,z+.42,2.3,.68,fixed,0,-Math.PI/2);
  bulbs.push({z,mat,glow,reflection,bar});
  if([1,4,7].includes(j)){
   for(let k of [-1,1])rod(steel,k*.243,2.94,z-.62,.009,.54);
   box(dark,0,2.641,z-.62,.887,.328,.11);
   plane(exit,0,2.641,z-.55,.85,.293)
  }
 }
 const poster=tex(512,(c,n)=>{
  c.fillStyle='#d3c7a7';c.fillRect(0,0,n,n);c.fillStyle='#651d13';c.fillRect(22,18,467,85);
  c.fillStyle='#e8d9b8';c.font='bold 46px serif';c.textAlign='center';c.fillText('夜 间 查 寝 通 知',256,78);
  c.fillStyle='#2f352e';c.font='bold 27px serif';
  ['熄灯后请勿在走廊逗留','听见铃声　立即熄灯','请勿使用手机','请勿走动'].forEach((s,i)=>c.fillText(s,256,162+58*i));
  c.strokeStyle='#942d1d';c.lineWidth=4;c.beginPath();c.arc(395,399,72,0,7);c.stroke();
  c.fillStyle='#9c3623';c.font='bold 38px serif';c.fillText('宿管',398,416);
  c.save();c.translate(177,410);c.rotate(-.14);c.fillStyle='#631910';c.font='bold 51px KaiTi';c.fillText('别数人头',0,12);c.restore();dust(c,n,13000)
 });
 const notices=[poster,label(['师大电影社','夜 映','招 募  /  03'],'#151c21','#c3ae77',94),label(['失 物 招 领','CAM 03','拾到请交值班室'],'#cbbd9c','#2b2c2c',94)];
 const paper=phong(0xffffff,poster);
 const redSign=phong(0xffffff,label(['消','火','栓'],'#811e16','#eee2c6',125));
 const bag=phong(0x304953),leather=phong(0x292424),blue=phong(0x234051);
 for(const s of [-1,1]){
  const sc=group(fixed,1.75*s,0,0);sc.rotation.y=-s*Math.PI/2;
  for(let j=0;j<6;j++){
   const x=(-.46-3.8*j)*s;
   if((j===0&&s===-1)||(j===3&&s===1)||j===5){
    box(veneer,x,1.739,.052,1.57,.929,.091,sc);
    box(frame,x,1.739,.105,1.5,.85,.021,sc);
    for(let k=0;k<3;k++){
     const w=plane(phong(0xffffff,notices[k]),x+(k-1)*.461,1.75+(k===1?.04:0),.128,.411,.61,sc);w.rotation.z=(r()-.5)*.143;
     rod(brick,w.position.x,2.02,.132,.015,.012,'z',sc)
    }
   }else if(j%3===1&&(j===1?s===-1:s===1)){
    box(brick,x,1.08,.078,.711,1.032,.164,sc);
    box(frame,x,1.082,.166,.619,.907,.035,sc);
    for(let k=0;k<7;k++)shape(steelRing,steel,x,1.271,.201,sc).scale.setScalar(1.09+.27*k);
    for(const a of [-.132,.132]){
     rod(brick,x+a,.87,.19,.093,.401,'y',sc);rod(bolt,x+a,1.09,.19,.028,.116,'y',sc)
    }
    plane(redSign,x-.186,1.125,.234,.186,.723,sc);
    box(steel,x+.265,1.015,.224,.023,.198,.071,sc);
    rod(brick,x+.56,1.596,.139,.056,3.19,'y',sc);
    for(const y of [.18,1.29,1.67,2.84])rod(frame,x+.56,y,.139,.075,.073,'y',sc);
    shape(steelRing,brick,x+.56,1.32,.256,sc);
    box(brick,x+.56,1.32,.256,.19,.012,.012,sc)
   }else{
    const sheet=plane(paper,x,1.63,.025,.392,.51,sc);sheet.rotation.z=-.063;
    box(cream,x,1.887,.033,.13,.036,.018,sc)
   }
   if(j%2===0&&!(j===0&&s===1)&&!(j===4&&s===-1)){
    for(let k=0;k<3;k++)box(veneer,x,.066+.185*k,.197,.873,.035,.375,sc);
    for(const sign of [-1,1])box(frame,x+sign*.406,.25,.199,.03,.48,.32,sc);
    for(let a=0;a<4;a++){
     const shoeX=x-.273+(a%2)*.42+(a%4>1?.139:0);
     box(dark,shoeX,.12,.22,.126,.042,.268,sc);
     const o=shape(new T.SphereGeometry(1,8,5),a%2?cream:leather,shoeX,.15,.21,sc);o.scale.set(.064,.074,.133);
     box(a%2?blue:bag,shoeX,.166,.166,.129,.021,.073,sc)
    }
    rod(j===2?blue:bag,x-.22,.65,.167,.084,.423,'y',sc);
    rod(cream,x-.22,.875,.167,.068,.06,'y',sc);
    shape(steelRing,steel,x-.14,.642,.166,sc).scale.set(.61,1.33,.7)
   }
   if(s===1&&j===0){
    rod(brick,x,.247,.146,.118,.427,'y',sc);rod(steel,x,.497,.146,.062,.11,'y',sc);
    box(dark,x-.046,.566,.146,.169,.029,.044,sc);box(cream,x,.22,.262,.109,.163,.021,sc);
    shape(steelRing,bolt,x+.036,.52,.197,sc).scale.setScalar(.236);
    for(let k=0;k<3;k++)box(k===1?bag:veneer,x+.42,.087+k*.138,.233,.411,.129,.318,sc).rotation.y=.076*k
   }
   plane(pool,x,.008,.1,2.3,1.57,sc,0,-Math.PI/2)
  }
 }
 for(let i=0;i<18;i++){
  const o=plane(i%3===0?paper:cream,(r()-.5)*2.83,.009+i*.00009,1-r()*24,.208,.287,fixed,0,-Math.PI/2);o.rotation.z=r()*3.14
 }
 const shoeInk=tex(128,(c,n)=>{
  c.fillStyle='#1a1211';c.beginPath();c.ellipse(62,38,32,36,.08,0,7);c.fill();c.fillRect(39,84,47,29);
  c.globalCompositeOperation='destination-out';for(let j=0;j<19;j++)c.fillRect(0,j*6,n,2)
 });
 for(let i=0;i<38;i++){
  const o=plane(alpha(shoeInk,.55+r()*.31),.35*Math.sin(i*.451)+(i%2?.116:-.116),.011,1.8-i*.625,.217,.335,fixed,0,-Math.PI/2);o.rotation.z=.28*Math.sin(i*.45)
 }
 const props={hall,fixed,group,box,plane,shape,rod,flat,phong,alpha,tex,glowMap,pool,steel,frame,dark,inside,cream,bag,veneer,brick,bolt,label,steelRing};
 const room=room412(props),cast=patrolCast(props);
 const moon=new T.HemisphereLight(0x9dd4d9,0x57656b,.48);hall.add(moon);
 const spot=(color,z,y=2.9,x=0,range=8)=>{
  const l=new T.PointLight(color,1,range,1.77);hall.add(l);l.position.set(x,y,z);return l
 };
 const lamps=Array.from({length:4},()=>spot(0xb6e7db,0));
 const guard=spot(0xff3111,0,1.94,0,7),daybreak=spot(0xffbd79,doorAt(412).z+.66,1.357,4.02,4.17);
 const light=new T.SpotLight(0xfff4df,7.4,17,.445,.53,1.31);hall.add(light,light.target);
 const cloud=atmosphere(hall,light,tex,r,0);
 // Batch only immutable fixtures. Door leaves and light-bearing parts keep their pivots.
 fixed.updateMatrixWorld(true);
 const batches=new Map(),skip=new Set(doors.flatMap(d=>[...d.feet,...d.shade,d.slit,d.trail]));
 fixed.traverse(o=>{
  if(!o.isMesh||skip.has(o)||o.material.transparent)return;
  const a=batches.get(o.material)||[];a.push(o);batches.set(o.material,a)
 });
 for(const [mat,objects] of batches){
  if(objects.length<2)continue;
  const geos=objects.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld));
  const merged=mergeGeometries(geos);
  if(merged){objects.forEach(o=>o.removeFromParent());hall.add(new T.Mesh(merged,mat))}
  geos.forEach(g=>g.dispose())
 }
 const silhouette=tex(256,(c,n)=>{
  c.fillStyle='#000';c.beginPath();c.ellipse(128,62,27,37,.21,0,Math.PI*2);c.fill();
  c.beginPath();c.moveTo(65,256);c.bezierCurveTo(71,115,48,106,111,90);
  c.lineTo(143,88);c.bezierCurveTo(210,96,183,157,205,256);c.fill()
 });
 const shadow=plane(alpha(silhouette,.91,0x010406),0,1,0,2,2.38,hall);
 const stalk=plane(alpha(silhouette,.5,0x04080a),0,1,0,1,1.9,hall);
 const warning=flat(0x340c05);
 for(const x of [-1,1])for(let i=0;i<3;i++){
  const offset=i*2;
  rod(warning,x*1.5,2.51,doorAt(401+offset*2).z+.94,.074,.183,'y',hall);
  box(steel,x*1.6,2.391,doorAt(401+offset*2).z+.94,.29,.048,.19,hall)
 }
 const clamp01=x=>Math.min(1,Math.max(0,x));
 const tmp=v(),direction=v();
 const lampColor=new T.Color(0xb8ebe5),dim=new T.Color(0x142328);
 return (g,t,dt,on,preview)=>{
  const patrol=g.phase==='pass',chase=g.runningClock;
  const scanning=patrol&&g.timer<3.75;
  const opened=g.phase==='open'||(g.phase==='end'&&g.ending!==2);
  const open=opened?(g.developed?1:clamp01((g.timer-.37)/1.46)):0;
  const swing=open*open*(3-2*open);
  const flash=patrol?(scanning?.1:.33+.36*(1+Math.cos(g.timer*6))):1;
  const darkness=(chase?.5:1)*(1-.155*g.errors);
  const ambience=darkness*flash;
  const failTint=clamp01((g.dreadUntil||0)-g.elapsed);
  if(preview){
   camera.position.set(-.36,1.53,2.34);
   camera.rotation.set(.018,-.16+.022*Math.sin(t*.3),0,'YXZ')
  }
  const p=camera.position;
  moon.intensity=.135+.335*ambience;
  hall.fog.density=(patrol?.085:.049)+.009*g.errors;
  hall.fog.color.setHex(scanning||chase?0x20151b:0x0d1c23);
  const close=[];
  for(let i=0;i<bulbs.length;i++){
   const b=bulbs[i],stutter=Math.sin(t*2.3+i*4.56);
   const flicker=(i===2||i===5)&&stutter>.815?.35+.16*Math.sin(25*t):1;
   const dimmed=(i===3||i===6)?.16:1;
   const intensity=flicker*ambience*dimmed*(opened?.44:1);
   b.mat.color.copy(dim).lerp(lampColor,intensity);
   b.glow.material.opacity=.4*intensity;
   b.reflection.material.opacity=.21*intensity;b.bar.material.opacity=.18*intensity;
   close.push({z:b.z,d:Math.abs(p.z-b.z),intensity,i})
  }
  close.sort((a,b)=>a.d-b.d);
  lamps.forEach((l,i)=>{
   const q=close[i];l.position.z=q.z;l.intensity=9.6*q.intensity;
   l.color.setHex(q.i%2?0xbad3c6:0xc4e7e0)
  });
  const left=g.stage<3?g.target:411;
  for(const d of doors){
   const k=d.n-left,active=k>=0&&k<=1&&(g.stage<3||k===1)&&!patrol;
   const tap=active&&g.phase==='seek'&&g.pulse[k]>.043;
   const signal=active?(tap?1:.61+.096*Math.sin(t*2.8)):0;
   const final=d.n===412&&g.stage===3;
   d.plaque.emissive.setScalar(active?signal*(tap?2.7:1.15):.07);
   d.led.color.setHex(active?(tap?0xfff6b8:final?0xff6741:0x62ffe9):0x142020);
   d.slit.visible=!final||!opened;
   d.gap.color.setHex(active?(final?0xffb158:0xb0fcf0):0x101a18);
   const reveal=active&&g.stage===1&&!on;
   const unseen=reveal&&k!==g.pair.real;
   for(const f of d.feet)f.visible=unseen;
   for(const f of d.shade)f.visible=unseen;
   d.trail.material.color.setHex(final?0xeb9751:0x85eadb);
   d.trail.material.opacity=active?(reveal?.87:tap?.45:.18):.026;
   d.glyph.visible=active&&g.stage===2&&on&&g.progress[k]>.04;
   if(d.glyph.visible){
    d.glyph.material.map=marks[Number(k!==g.pair.real)];
    d.glyph.material.opacity=g.progress[k]
   }
   const jitter=tap?.014*Math.sin(43*t):0;
   d.eye.visible=patrol&&k>=0&&k<=1&&g.timer<4.18&&g.timer>.78&&Math.cos(t*8.31)>-.985;
   d.swing.rotation.y=d.base+(final?swing*1.47:0)+jitter
  }
  const sweep=patrol&&g.timer<5;
  warning.color.setHex(patrol||chase?0xff3410:0x4b0e08);
  const guardZ=cast(g,t,dt,p,sweep,chase,preview);
  guard.intensity=patrol?11+4*Math.sin(t*5):chase?10:failTint*14;
  guard.position.set(.12,2.06,chase||sweep?guardZ+.32:p.z-.46);
  daybreak.intensity=.16+swing*6.21;
  room(g,t,open);
  stalk.visible=g.errors>0&&g.phase==='seek';
  if(stalk.visible){
   stalk.position.set(.91*Math.sin(t*.61),1.038,-24.93);
   stalk.material.opacity=.46+.18*g.errors
  }
  shadow.visible=sweep&&g.timer<3.14&&g.timer>.65;
  if(shadow.visible){
   const side=Math.sin(g.yaw)>=0?-1:1;
   shadow.rotation.y=-side*Math.PI/2;
   shadow.position.set(side*1.51,1.23,g.z+(1.96-g.timer)*1.52)
  }
  light.position.copy(p).add(tmp.set(.123,-.128,0).applyQuaternion(camera.quaternion));
  light.target.position.copy(p).add(camera.getWorldDirection(direction).multiplyScalar(4));
  light.intensity=on?(opened?3.3:5.7):0;
  cloud(t,p,on?.55:0,g.errors);
  renderer.render(hall,camera)
 }
}
