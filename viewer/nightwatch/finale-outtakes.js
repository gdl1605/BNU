// Optional physical evidence in the last shot. The simulation alone decides
// what is present and which side of the viewfinder owns it.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {stand} from './final-night.js';

const vec=(...a)=>new T.Vector3(...a),tau=2*Math.PI;
function group(parent,name,x,y,z){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
}

// Each hanging prop has one batch of coloured fittings and one printed face.
function fittings(){
 const parts=[];
 const use=(g,tint,x=0,y=0,z=0)=>{
  const geom=g.index?g.toNonIndexed():g;
  geom.translate(x,y,z);
  const n=geom.attributes.position.count,c=new T.Color(tint),colors=new Float32Array(n*3);
  for(let i=0;i<n;i++)c.toArray(colors,3*i);
  geom.setAttribute('color',new T.BufferAttribute(colors,3));
  geom.deleteAttribute('uv');parts.push(geom)
 };
 const box=(c,x,y,z,w,h,d,r=0)=>use(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z);
 const ring=(c,x,y,z,r,wire)=>use(new T.TorusGeometry(r,wire,5,18),c,x,y,z);
 const spool=(c,x,y,z,r,d)=>use(new T.CylinderGeometry(r,r,d,16).rotateX(Math.PI/2),c,x,y,z);
 const cord=(c,points,r)=>use(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>vec(...a))),points.length*3,r,6,false),c);
 const finish=parent=>{
  const geometry=mergeGeometries(parts,false);
  for(const g of parts)g.dispose();
  const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:29,specular:0x322e29});
  metal.customProgramCacheKey=()=> 'outtake-metal-1';
  metal.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*.134;
    #include <opaque_fragment>`)};
  parent.add(new T.Mesh(geometry,metal))
 };
 return {box,ring,spool,cord,finish,transform:m=>parts.forEach(g=>g.applyMatrix4(m))}
}

function print(w,h,draw){
 // The fallback also lets offline checks exercise the geometry without a DOM.
 if(typeof document==='undefined')return new T.MeshBasicMaterial({color:0xd1bd98});
 const paper=document.createElement('canvas');paper.width=w;paper.height=h;
 const c=paper.getContext('2d');
 const block=(ink,x,y,a,b)=>{c.fillStyle=ink;c.fillRect(x,y,a,b)};
 const text=(value,x,y,size,ink,face='Microsoft YaHei, sans-serif',align='left')=>{
  c.fillStyle=ink;c.font='bold '+size+'px '+face;c.textAlign=align;c.fillText(value,x,y)
 };
 const disc=(ink,x,y,r)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 draw(c,block,text,disc);
 let seed=412;
 const dice=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(let i=0;i<7800;i++)block(i%3?'#22131114':'#fff6d72b',w*dice(),h*dice(),.4+2*dice(),.5+3*dice());
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshLambertMaterial({map,color:0x847966,emissiveMap:map,emissive:0xfff1db,emissiveIntensity:.68})
}
function cassettePrint(c,block,text,disc){
 const dark='#191915',paper='#ebd49c',line='#82351f';
 block('#272a27',0,0,768,468);
 for(let i=0;i<25;i++)block('#191e1b',12+i*31,231,2,189);
 block('#14191a',43,18,682,218);block(paper,48,23,672,204);
 block(line,48,24,43,201);block(line,682,24,38,201);
 block('#241c16',101,34,564,3);block('#241c16',101,208,564,4);
 c.save();c.translate(386,179);c.rotate(-.014);text('00:12',0,0,176,dark,'Consolas, monospace','center');c.restore();
 for(let i=0;i<11;i++)block('#241d1491',144+37*i,203+i%2,11+i,2);
 block('#121513',245,281,278,67);block('#484942',252,288,264,53);
 for(let i=0;i<12;i++)block(i===6?'#ee6642':'#c2ac82',262+i*22,302,3,i%3?15:31);
 text('A',53,398,45,paper,'Arial');text('原 声',380,416,34,paper,'Microsoft YaHei','center');
 text('03',677,398,32,paper,'Consolas');
 for(const x of [170,598]){
  disc('#0d100f',x,313,79);disc('#544535',x,313,72);
  disc('#100f0d',x,313,59);
 }
 for(const x of [23,744])for(const y of [34,441]){
  disc('#afa382',x,y,9);block('#2a2823',x-6,y-2,12,4)
 }
}
function receiptPrint(c,block,text,disc){
 const ink='#252823',red='#a52d20',dim='#77684f',mono='Consolas, monospace';
 const gradient=c.createLinearGradient(0,0,640,820);
 gradient.addColorStop(0,'#b5a481');gradient.addColorStop(.22,'#efe3bf');gradient.addColorStop(.74,'#e7d7af');gradient.addColorStop(1,'#cdb58a');
 block(gradient,0,0,640,820);
 for(let i=0;i<21;i++)disc('#705d46',17,21+i*39,5);
 block('#ac5d42',35,0,2,820);
 text('京师电影社',48,68,27,dim);text('器材组',588,68,27,dim,'Microsoft YaHei','right');
 text('器材归还单',329,164,61,ink,'SimSun, serif','center');
 block(ink,60,188,536,5);block(dim,60,197,536,2);
 text('摄影机　CAM 03',68,252,33,ink);
 text('存根联',583,251,29,dim,'SimSun, serif','right');
 block(ink,59,277,535,3);
 text('归还人签名',68,324,34,dim);
 block(dim,68,459,504,3);
 c.save();c.translate(71,437);c.rotate(-.061);
 for(let i=0;i<5;i++){
  c.save();c.rotate(.074*Math.cos(3.21*i));text('林砚',i*5-8,Math.sin(i*3.44)*14,111,'#3824173d','KaiTi, STKaiti, serif');c.restore()
 }
 text('林砚',0,0,111,'#21272a','KaiTi, STKaiti, serif');
 c.fillStyle='#21272a';c.beginPath();c.moveTo(172,0);c.quadraticCurveTo(191,17,264,-18);c.quadraticCurveTo(177,30,172,0);c.fill();c.restore();
 c.save();c.translate(495,381);c.rotate(.147);c.lineWidth=7;c.strokeStyle='#962319ee';
 c.beginPath();c.arc(0,0,82,0,tau);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,0,70,0,tau);c.stroke();
 text('归 还',0,18,47,'#912318ef','SimSun, serif','center');c.restore();
 // Keep these numbers below the pan handle, even on the grip side.
 block('#81694654',44,478,581,4);block('#fff3cbab',44,482,581,3);
 block(ink,59,505,535,3);block(ink,59,691,535,3);
 block(red,64,516,174,164);
 text('06',151,646,136,'#fff1d1',mono,'center');
 text('04:12',417,642,118,ink,mono,'center');
 text('412　 /　 器材室',69,771,30,dim);
 for(let i=0;i<32;i++)block('#392f22ae',383+i*6.41,723,1.6+i%4,51);
 for(let i=0;i<16;i++)block('#c4ad7a55',61+i*31,202,2,486)
}
function cassette(friend){
 const arm=friend.root.getObjectByName('take_arm1')||friend.root;
 const pin=group(arm,'00:12 · 原声挂扣',.007,-.157,.08);
 if(arm===friend.root)pin.position.set(.19,1.276,.084);
 pin.visible=false;
 const swing=group(pin,'原声短绳',0,0,0);
 // The loop emerges from the lower edge of the armband. Keep the case in
 // front of the forearm and away from the hand lifting the glasses.
 const fit=fittings(),silver=0xae9e79,black=0x181f21;
 fit.box(0x503824,0,.002,-.002,.024,.041,.017,.003);
 for(const x of [-.008,.008])fit.box(0xb09168,x,.004,.0065,.0009,.026,.0007);
 fit.spool(silver,0,.013,.0066,.0035,.0025);
 fit.ring(silver,0,-.009,.011,.0091,.0021);
 fit.cord(0xb89a63,[[-.006,-.01,.011],[-.019,-.029,.033],[-.046,-.054,.054]],.0023);
 fit.cord(0x927a4e,[[.006,-.01,.011],[.027,-.028,.036],[.053,-.054,.054]],.0023);
 const cy=-.113,z=.054;
 fit.box(black,.004,cy,z,.19,.119,.024,.006);
 fit.box(0x4c4435,.004,cy-.054,z,.127,.013,.029,.002);
 for(const x of [-.046,.053])fit.ring(silver,x,cy+.059,z+.004,.0059,.0017);
 for(const x of [-.047,.055]){
  fit.spool(0x171a18,x,cy-.0185,z+.013,.017,.003);
  fit.ring(0x9e9473,x,cy-.0185,z+.016,.0116,.0032);
  fit.ring(0x302921,x,cy-.0185,z+.016,.005,.0019);
  for(let i=0;i<6;i++){
   const a=tau*i/6;
   fit.box(0xbaa988,x+.0087*Math.cos(a),cy-.0185+.0087*Math.sin(a),z+.017,.003,.003,.0032)
  }
 }
 fit.finish(swing);
 const label=new T.Mesh(new T.PlaneGeometry(.183,.11),print(768,468,cassettePrint));
 label.position.set(.004,cy,z+.01263);label.name='原声带 · 00:12';swing.add(label);
 return {pin,swing,arm}
}
function receipt(root){
 const board=group(root,'06 · 归还单',stand.x,0,stand.z);board.rotation.y=1.092;board.visible=false;
 const fit=fittings();
 // Attach to the centre mast immediately below the quick-release plate.
 fit.box(0x393b38,0,1.048,.121,.079,.033,.070,.004);
 const base=group(board,'板夹',0,.889,.24);base.rotation.set(-.35,0,-.043);
 base.updateMatrix();
 fit.transform(base.matrix.clone().invert());
 fit.box(0x967b51,0,.156,-.023,.055,.053,.0175,.003);
 fit.box(0x513822,0,0,-.009,.321,.38,.015,.008);
 fit.box(0x2b312e,0,.164,.008,.116,.044,.016,.004);
 fit.box(0xb8ab8b,0,.155,.018,.121,.011,.008,.003);
 fit.cord(0x988462,[[-.041,.17,.016],[-.033,.189,.02],[0,.203,.015],[.033,.189,.02],[.041,.17,.016]],.0036);
 for(const x of [-.036,.036])fit.spool(0xd0c097,x,.173,.02,.0057,.004);
 fit.finish(base);
 const sheet=new T.PlaneGeometry(.299,.36,12,16),p=sheet.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),u=x/.15,v=y/.18;
  const curl=Math.max(0,(u-v-1.35)/.65);
  const z=.0033+.0013*Math.sin(13*u+v)*Math.sin(5*v)+.027*curl*curl;
  p.setXYZ(i,x-.004*curl,y+.012*curl*curl,z)
 }
 sheet.computeVertexNormals();
 const face=new T.Mesh(sheet,print(640,820,receiptPrint));
 face.name='归还人签名 · 04:12';base.add(face);
 return board
}

export function looseFrames(root,friend){
 let voice=null,page=null,lastGame=null,lastT=0;
 function update(g,t=g.elapsed||0){
  const bits=g.phase==='choice'?g.fragments|0:0;
  if(bits&1){
   voice??=cassette(friend);
   const {swing,arm}=voice;
   if(arm===friend.root)swing.quaternion.identity();else swing.quaternion.copy(arm.quaternion).invert();
   swing.rotateZ(.043+.043*Math.sin(3.87*t+.56));
   swing.rotateX(-.069+.029*Math.cos(3.13*t))
  }
  if(bits&2){
   page??=receipt(root);
   // The clamp swivels on the mast in the recording. Once the shutter fires,
   // the paper stays where it was in the last exposure, including on review.
   if(g.player){
    const heading=Math.atan2(g.player.x-stand.x,g.player.z-stand.z);
    if(lastGame!==g||t<lastT)page.rotation.y=heading;
    else if(!(g.returns&2)){
     const d=heading-page.rotation.y;
     const k=g.film?1-Math.exp(-12*(t-lastT)):1;
     page.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*k
    }
    lastT=t;lastGame=g
   }
  }
  if(voice)voice.pin.visible=false;
  if(page)page.visible=false
 }
 function pass(g,film){
  const available=g.phase==='choice'?g.fragments|0:0;
  const acquired=g.returns|0;
  const shown=available&(film?~acquired:acquired);
  if(voice)voice.pin.visible=!!(shown&1);
  if(page)page.visible=!!(shown&2)
 }
 return {update,pass}
}
