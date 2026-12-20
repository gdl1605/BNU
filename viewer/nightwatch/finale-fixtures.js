import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {X,doors,chairs,flats,stand} from './final-night.js';

const {PI,sin,cos,abs,exp,max,min}=Math;
const V=(...xyz)=>new T.Vector3(...xyz);
const deck=.087;
const cap=x=>min(1,max(0,x));
export function elevation(p){
 // Same height under the door flats and under the pair of backdrops. The
 // actors cross the short ramp without moving their gameplay coordinates.
 const z=p.z-doors[0].z;
 const hall=abs(p.x-X)<3.62?min(cap((z+1.48)/.59),cap((5.82-z)/.91)):0;
 const w=p.z-flats[0].z;
 const film=abs(p.x-X)<4.76?min(cap((w+2.02)/.61),cap((3.46-w)/.88)):0;
 return deck*max(hall,film)
}
// Only the scenery pass masks short, instanced ground cover under the decks.
// Site geometry and placement matrices stay untouched. The uniform is live
// for both exposures and switches off immediately outside the film set.
export function deckCover(scene,root,runway,workshop){
 const masks=new Set(),lawn=new Set(),m=new T.Matrix4(),p=V();
 for(const o of scene.children){
  if(!o.isMesh||!o.material)continue;
  const box=o.geometry.boundingBox;
  if(o.material.isMeshLambertMaterial&&o.material.customProgramCacheKey().startsWith('lawn-')||
    !o.isInstancedMesh&&o.material.isMeshPhongMaterial&&box&&box.min.y>.025&&box.max.y<.31&&box.max.x-box.min.x>3){
   masks.add(o.material);lawn.add(o.material);continue
  }
  if(!o.isInstancedMesh||!o.instanceMatrix||!o.material.isMeshPhongMaterial)continue;
  const original=o.userData.campusMatrices??o.instanceMatrix.array;
  for(let i=0;i<original.length;i+=16){
   m.fromArray(original,i);p.setFromMatrixPosition(m);
   if(p.y<-.12||p.y>.14||Math.abs(p.x-X)>4.8)continue;
   const close=Math.abs(p.z+23.23)<.06&&Math.abs(p.x+28.43)<.06;
   const covered=Math.abs(p.z-flats[0].z-.38)<2.38&&o.geometry.attributes.position.count<850;
   if(close||covered){masks.add(o.material);break}
  }
 }
 const state={get value(){return root.visible&&root.children[0].visible?(workshop.g.visible?2:1):0}};
 for(const mat of masks){
  const apply=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-temporary-stage';
  mat.onBeforeCompile=function(shader,renderer){
   apply.call(this,shader,renderer);
   shader.uniforms.bnuStage=state;
   shader.vertexShader='uniform float bnuStage;\n'+shader.vertexShader.replace('#include <project_vertex>',lawn.has(mat)?`
    #ifdef USE_INSTANCING
     vec3 patchPos=(instanceMatrix*vec4(transformed,1.)).xyz;
    #else
     vec3 patchPos=transformed;
    #endif
    if (bnuStage>.5 && abs(patchPos.x+27.6)<3.69 && abs(patchPos.z+25.44)<3.05 ||
        bnuStage>1.5 && abs(patchPos.x+27.6)<4.75 && abs(patchPos.z+62.89)<2.08) {
      #ifdef USE_INSTANCING
       transformed.z-=.35;
      #else
       transformed.y-=.35;
      #endif
    }
    #include <project_vertex>`:`
    #include <project_vertex>
    #ifdef USE_INSTANCING
     vec3 foot=instanceMatrix[3].xyz;
     if (bnuStage>.5 && abs(foot.y)<.14){
      bool bay=abs(foot.x+28.43)<.06 && abs(foot.z+23.23)<.06;
      bool flatArea=bnuStage>1.5 && abs(foot.x+27.6)<4.8 && abs(foot.z+63.09)<2.38;
      if(bay||flatArea)gl_Position=vec4(2.,2.,2.,1.);
     }
    #endif`);
  };
  mat.needsUpdate=true
 }
}
export function filmSet({empty,mesh,block,paper,metal,rod,cable,lit,painted,merge,map,nameboard}){
 const screw=new T.CylinderGeometry(.012,.012,.01,8).rotateX(PI/2);

 const peg=(g,m,x,y,z,r=1)=>mesh(g,screw,m,x,y,z,r,1*r,r);
 const round=(g,m,x,y,z,w,h,d,r=.012)=>mesh(g,new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z);
 function grain(base,type){
  let seed=2612;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const texture=map(512,512,(c,w,h)=>{
   c.fillStyle=base;c.fillRect(0,0,w,h);
   if(type==='velour')for(let j=0;j<7;j++){
    const grad=c.createLinearGradient(j*73,0,j*73+73,0);
    for(const [f,k] of [[0,'#1809047c'],[.14,'#3a171121'],[.29,'#ea967f19'],[.81,'#ae73560b'],[1,'#26151870']])grad.addColorStop(f,k);
    c.fillStyle=grad;c.fillRect(j*73,0,74,h)
   }
   if(type==='deck'){
    for(let i=0;i<4;i++){
     const x=i*128;
     c.fillStyle=i%2?'#110e0c1f':'#aea89b09';c.fillRect(x,0,128,h);
     c.fillStyle='#131a1d';c.fillRect(x,0,2,h);c.fillStyle='#797366';c.fillRect(x+2,0,1,h);
     for(let j=0;j<8;j++){c.fillStyle='#141613';c.fillRect(x+8,8+j*64,3,3);c.fillRect(x+116,8+j*64,3,3)}
    }
    c.fillStyle='#17191b';c.fillRect(0,0,w,2)
   }
   for(let j=0;j<260;j++){
    c.strokeStyle=j%4?'#16131127':'#d7ae741f';c.lineWidth=.3+rng()*1.4;
    const x=rng()*512,y=rng()*512;
    c.beginPath();c.moveTo(x,y);
    c.lineTo(x+(rng()-.5)*(type==='wood'?3:27),y+rng()*(type==='wood'?310:61));c.stroke()
   }
   for(let i=0;i<13600;i++){
    c.fillStyle=i%3?'#100c081f':'#f8dca72a';c.fillRect(w*rng(),h*rng(),.46+rng()*1.4,.61+rng()*2.3)
   }
  });
  texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=4;
  return texture
 }
 function finishes(a){
  const felt=grain('#8e2933','velour'),wood=grain('#683c25','wood'),boards=grain('#464241','deck');
  boards.repeat.set(2,2);
  const liner=painted(0x403831,{specular:0x1c1711});
  const steel=painted(0x364443,{specular:0x2b3434,shininess:17});
  const pale=painted(0x9b9987,{specular:0x323332});
  const plastic=painted(0x1e2728,{specular:0x14181b,shininess:11});
  const label=lit(0xc9b686);
  const matting=painted(0xd7d9d8,{map:boards,specular:0x191b1a,bumpMap:boards,bumpScale:.0012});
  const red=painted(0xe9c5bf,{map:felt,specular:0x291b18,bumpMap:felt,bumpScale:.0009});
  const walnut=painted(0xe4d2af,{map:wood,specular:0x271c17});
  const burnished=painted(0x9c7945,{specular:0x55412d,shininess:24});
  const fade=map(128,128,c=>{
   const gradient=c.createRadialGradient(64,64,0,64,64,64);
   gradient.addColorStop(0,'#000e');gradient.addColorStop(.25,'#0009');gradient.addColorStop(.68,'#0002');gradient.addColorStop(1,'#0000');
   c.fillStyle=gradient;c.fillRect(0,0,128,128)
  });
  const occlusion=lit(0x010101,{map:fade,transparent:true,opacity:.77,depthWrite:false});
  return {liner,steel,pale,plastic,label,matting,red,walnut,burnished,occlusion}
 }
 const contact=(g,a,x,z,w,d,h=.003)=>{
  const shadow=paper(g,a.fx.occlusion,x,h,z,w,d);shadow.rotation.x=-PI/2;
  return shadow
 };
 const panel=(g,a,w,back,front)=>{
  const {matting,steel,plastic,burnished}=a.fx;
  block(g,matting,0,-.0437,(back+front)*.5,w,.087,front-back);
  for(const side of [-1,1]){
   block(g,steel,side*(w*.5-.052),.003,(back+front)*.5,.091,.013,front-back);
   block(g,burnished,side*(w*.5-.07),.012,(back+front)*.5,.011,.006,front-back)
  }
  for(const [end,sign,len] of [[back,-1,.59],[front,1,.91]]){
   const run=block(g,matting,0,-deck/2-.004,end+sign*len/2,w,.009,Math.hypot(len,deck));
   run.rotation.x=sign*Math.atan2(deck,len);
   block(g,plastic,0,-.04,end,w,.083,.024)
  }
 };
 function jamb(g,a,s){
  const {steel,plastic,pale,burnished,liner}=a.fx;
  // Trim the three response lights individually; the existing count
  // materials still control their timing in both views.
  block(g,steel,0,2.193,.024,.747,.124,.049);
  for(let j=-1;j<=1;j++){
   metal(g,plastic,j*.176,2.055,.028,.062,.021,PI/2);
   mesh(g,new T.TorusGeometry(.05,.006,5,14),burnished,j*.176,2.055,.048)
  }
  for(const dir of [-1,1]){
   for(const y of [2.333,2.649])peg(g,burnished,.441*dir,y,.061,.83);
   block(g,liner,dir*.808,1.364,.018,.018,2.432,.023);
   for(let j=0;j<3;j++){
    const Y=.434+j*.855;
    metal(g,steel,-s*.858,Y,.079,.028,.218);
    for(const k of [-1,1])metal(g,burnished,-s*.858,Y+.066*k,.081,.031,.028)
   }
   for(let j=0;j<6;j++)peg(g,pale,dir*.93,.22+j*.47,-.029,.83);
   block(g,steel,dir*1.587,.579,-.126,.022,.849,.016);
   block(g,steel,dir*1.321,.118,-.086,.61,.042,.038);
  }
  block(g,plastic,0,.456,.028,1.12,.392,.026);
  for(let j=0;j<4;j++){
   const slat=block(g,steel,0,.353+j*.079,.077,1.004,.013,.039);slat.rotation.x=-.33
  }
  for(let x of [-.533,.533])for(let y of [.306,.604])peg(g,burnished,x,y,.043);
  block(g,steel,.705*s,1.171,.046,.123,.339,.051);
  for(const y of [1.055,1.326])peg(g,pale,.704*s,y,.08);
  metal(g,plastic,.701*s,1.119,.078,.018,.024,PI/2);
  metal(g,steel,0,1.651,.043,.061,.017,PI/2);metal(g,burnished,0,1.651,.071,.049,.021,PI/2);
  for(let k of [-1,1]){
   block(g,plastic,.933*k,.074,-.195,.202,.148,.412);
   contact(g,a,.937*k,.03,.877,.619)
  }
  block(g,steel,0,1.384,-.236,1.716,2.67,.026);
  block(g,a.board,0,1.384,-.254,1.585,2.51,.022);
  for(let y of [.197,1.289,2.582])block(g,liner,0,y,-.27,1.652,.071,.057);
  rod(g,liner,[-.76,.22,-.282],[.76,1.242,-.282],.034);
  rod(g,liner,[.76,1.32,-.282],[-.76,2.551,-.282],.034);
  for(let side of [-1,1])block(g,liner,side*.81,1.34,-.281,.052,2.663,.054)
 }
 function bay(g,a){
  const {steel,pale,plastic,liner,burnished}=a.fx;
  panel(g,a,7.38,-.89,4.91);
  for(const x of [-3.653,3.653]){
   block(g,liner,x,3.304,1.732,.214,.166,6.438);
   block(g,plastic,x,.038,1.739,.191,.083,6.392);
   for(let j=0;j<5;j++){
    const z=-1.421+j*1.554;
    block(g,liner,x,1.714,z,.187,3.416,.109);
    block(g,steel,x,.167,z,.223,.28,.201)
   }
  }
  for(const z of [2.49,1.33,.528]){
   block(g,steel,0,3.161,z,1.822,.066,.174);
   for(const s of [-1,1]){
    rod(g,pale,[.644*s,3.184,z],[.644*s,3.345,z],.012);
    block(g,plastic,.873*s,3.104,z,.052,.105,.149)
   }
  }
  for(const z of [.528,1.33,4.78])block(g,liner,0,3.331,z,7.41,.122,.142);
  for(const sign of [-1,1]){
   block(g,liner,sign*3.564,1.716,4.836,.134,3.433,.136);
   block(g,steel,sign*3.564,.124,4.836,.194,.246,.217);
   cable(g,plastic,[[3.56*sign,3.19,.42],[3.481*sign,2.17,.28],[3.516*sign,1.576,.563],[3.5*sign,1.552,1.82]],.019);
   block(g,steel,3.52*sign,1.546,1.89,.123,.393,.248);
   block(g,pale,3.442*sign,1.562,1.88,.034,.23,.146);
   for(const z of [.7,2.18,4.24])contact(g,a,3.51*sign,z,1.113,3.753);
   const detail=empty(g,sign*3.517,1.985,3.269);detail.rotation.y=-sign*PI/2;
   block(detail,liner,0,0,0,.852,.887,.057);
   paper(detail,nameboard('查 寝','412    /    CAM 03','#a09777','#3a352e',false),0,.056,.032,.662,.434);
   block(detail,burnished,0,.304,.067,.237,.046,.016)
  }
  block(g,plastic,0,2.986,-.186,.151,.48,.216);
  contact(g,a,0,-.006,7.61,.91)
 }
 const back=new RoundedBoxGeometry(.83,.88,.186,1,.084),pad=new RoundedBoxGeometry(.748,.149,.586,1,.069);
 const grip=new RoundedBoxGeometry(.101,.064,.553,2,.026);
 function chair(g,a,hero){
  const {steel,plastic,walnut,burnished,red}=a.fx;
  mesh(g,back,red,0,.809,-.208).rotation.x=-.124;
  mesh(g,pad,red,0,.398,.06);
  mesh(g,back,walnut,0,.752,-.314,.99,.962,.68).rotation.x=-.137;
  block(g,plastic,0,.21,-.078,.204,.345,.235);
  block(g,steel,0,.0225,-.066,.394,.044,.423);
  contact(g,a,0,.008,1.222,.959);
  for(const s of [-1,1]){
   block(g,steel,s*.406,.358,.056,.055,.711,.069);
   block(g,plastic,s*.406,.014,.056,.092,.027,.233);
   if(!hero){
    block(g,walnut,s*.41,.732,.06,.096,.062,.54);
    block(g,burnished,s*.409,.731,.32,.092,.053,.028);continue
   }
   mesh(g,grip,walnut,s*.41,.733,.06);
   block(g,burnished,s*.41,.729,.321,.093,.049,.027);
   block(g,steel,s*.409,.689,.06,.059,.024,.408);
   metal(g,plastic,s*.412,.398,.072,.061,.068).rotation.z=PI/2;
   metal(g,burnished,s*.412,.398,.072,.031,.076).rotation.z=PI/2;
   rod(g,steel,[s*.41,.509,.064],[s*.41,.678,-.102],.021);
   for(const z of [-.101,.218])metal(g,burnished,s*.41,.765,z,.007,.003);
   for(const y of [.755,.872]){
    metal(g,plastic,s*.181,y,-.102,.014,.016,PI/2);
    metal(g,red,s*.181,y,-.095,.011,.012,PI/2)
   }
   cable(g,a.red,[[s*.342,.621,-.147],[s*.344,.837,-.117],[s*.339,1.132,-.063],[s*.29,1.186,-.073],[0,1.186,-.08]],.006);
   contact(g,a,s*.409,.073,.372,.615)
  }
  if(hero){
   block(g,plastic,0,1.112,-.085,.489,.219,.031);
   block(g,burnished,0,1.112,-.063,.475,.205,.014);
   block(g,plastic,0,1.25,-.157,.447,.063,.068);
   for(const s of [-1,1]){
    peg(g,a.fx.pale,.241*s,1.114,-.045,.83);
    rod(g,burnished,[.277*s,.486,.124],[.277*s,.56,.139],.008)
   }
   block(g,steel,0,.521,.139,.679,.017,.041)
  }
 }
 function booth(g,a){
  const {plastic,steel,liner,red}=a.fx;
  for(const s of [-1,1]){
   block(g,steel,s*5.435,.046,-4.061,1.364,.091,.853);
   block(g,plastic,s*5.435,.022,-4.061,1.399,.042,.961);
   rod(g,steel,[s*5.435,.093,-3.667],[s*5.435,2.618,-4.06],.042);
   contact(g,a,s*5.438,-3.979,2.346,1.863);
   for(let j=0;j<10;j++){
    const x=s*(3.88+.135*j);
    metal(g,red,x,2.66,-3.873+.055*sin(j*1.776),.09,4.112)
   }
   block(g,liner,s*3.743,2.719,-4.018,.075,4.21,.078);
   for(let i=0;i<12;i++)peg(g,a.fx.burnished,s*3.729,.752+.322*i,-3.967)
  }
  block(g,plastic,0,4.812,-4.116,11.054,.173,.183);
  block(g,steel,0,.657,-4.122,10.841,.186,.167);
  block(g,liner,0,3.056,-4.051,3.366,1.438,.024)
 }
 function floorStrip(g,a){
  const {steel,plastic}=a.fx;
  for(const sign of [-1,1]){
   block(g,steel,sign*7.404,.044,-.112,.713,.087,.859);
   rod(g,steel,[sign*7.404,.061,-.283],[sign*7.404,1.813,0],.036);
   for(const k of [0,1,2,3,4]){
    contact(g,a,sign*(2.782+k*1.049),0,1.381,8.795)
   }
   for(let j=0;j<5;j++){
    const z=(j-2)*1.63-.12;
    block(g,plastic,sign*2.266,.017,z,.138,.034,1.625)
   }
  }
  block(g,steel,0,4.736,0,14.926,.121,.124);
  metal(g,plastic,0,4.256,0,.014,.949);
  block(g,steel,0,3.976,0,.251,.109,.134)
 }
 function brace(g,a,x,z,floor=.0006){
  const {steel,burnished,plastic}=a.fx;
  const base=empty(g,x,floor,z);
  block(base,plastic,0,.028,0,.692,.056,.734);
  for(const dir of [-1,1]){
   block(base,steel,.265*dir,.081,0,.066,.161,.578);
   for(const sign of [-1,1])metal(base,burnished,.268*dir,.172,.21*sign,.026,.022)
  }
  contact(base,a,0,0,1.814,1.724)
 }
 function frame(g,a){
  const {steel,plastic,pale,burnished}=a.fx;
  block(g,steel,0,3.487,.026,1.296,.546,.115);
  for(const sign of [-1,1]){
   block(g,steel,sign*1.828,.032,-.24,.487,.064,1.84);
   block(g,plastic,sign*1.827,.193,-.113,.221,.114,.338);
   contact(g,a,sign*1.827,-.27,1.111,2.667);
   block(g,steel,sign*.462,3.303,.018,.06,.62,.07);
   peg(g,burnished,.59*sign,3.47,.111);
   for(const k of [.564,3.115]){
    block(g,steel,sign*1.821,k,.117,.196,.181,.051);
    for(const j of [-1,1])peg(g,pale,sign*1.821+j*.063,k,.151)
   }
   rod(g,steel,[1.901*sign,.121,.461],[1.866*sign,1.183,.041],.021);
   for(let i=0;i<5;i++)peg(g,burnished,sign*1.826,.813+i*.51,.119,.72)
  }
  metal(g,steel,0,3.198,.114,.064,3.881).rotation.z=PI/2;
  for(let j=0;j<11;j++)block(g,burnished,1.82-.364*j,.452,.118,.027,.071,.023)
 }
 function drape(ctrl,a){
  const fabric=new T.PlaneGeometry(1,1,84,12),p=fabric.attributes.position;
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j);
   const z=.019*cos(22*PI*x+.18*sin(4*y))+.003*sin(37*PI*x+2*y);
   p.setXYZ(j,x,y,z)
  }
  fabric.computeVertexNormals();
  const canvas=painted(0x907573,{map:grain('#3d2c2f','velour'),side:T.DoubleSide});
  return mesh(ctrl,fabric,canvas,0,1.836,.14,3.716,2.692,1)
 }
 function platform(g,a){
  panel(g,a,9.487,-1.408,2.581);
  const {steel,plastic,burnished}=a.fx;
  for(const s of [-1,1]){
   for(let n=0;n<2;n++)brace(g,a,s*(5.1+n*3.26),.82+n*4.02,-deck);
   const chest=empty(g,s*5.22,0,3.43);
   block(chest,steel,0,-.041,0,1.852,.092,1.018);
   for(const dir of [-1,1]){
    block(chest,steel,.89*dir,.324,.553,.074,.697,.043);
    block(chest,plastic,.489*dir,.386,.559,.231,.112,.027);
    block(chest,burnished,.489*dir,.357,.591,.193,.046,.069)
   }
   for(let j=0;j<5;j++){
    const x=(4.661+j*.245-5.22)*s;
    metal(chest,plastic,x,.754,0,.077,.161);metal(chest,steel,x,2.662,.061,.062,.078)
   }
   contact(chest,a,0,0,3.14,1.69,-deck+.004);
   for(let j=0;j<3;j++){
    const x=s*(2.01+1.21*j);
    for(const k of [-1,1])rod(g,steel,[x+.27*k,4.028,1.171],[x+.27*k,4.26,1.044],.023);
    rod(g,steel,[x-.28,4.262,1.044],[x+.28,4.262,1.044],.039)
   }
   for(let j=0;j<5;j++){
    const x=s*(.106+1.041*j);
    rod(g,steel,[x,4.262,.695],[x,4.262,1.044],.021);
    rod(g,steel,[x,4.262,.695],[x+.89*s,4.262,1.044],.016)
   }
  }
 }
 function lantern(g,a){
  const {plastic,steel,burnished}=a.fx;
  for(const z of [-.246,-.18,-.141,-.098,.165,.225])metal(g,steel,0,0,z,.259,.02,PI/2);
  metal(g,plastic,0,0,-.31,.226,.06,PI/2);
  for(let k=-3;k<=3;k++){
   const y=k*.049;
   block(g,steel,0,y,-.348,.311-.011*k*k,.011,.023)
  }
  for(const s of [-1,1]){
   metal(g,burnished,s*.26,0,.014,.063,.055).rotation.z=PI/2;
   block(g,steel,s*.272,.145,.012,.038,.307,.078)
  }
  block(g,steel,0,.302,.012,.58,.047,.082);
  metal(g,steel,0,.363,.012,.032,.123)
 }
 function truss(frame,bar,a){
  const {steel,plastic,burnished}=a.fx;
  for(const s of [-1,1]){
   brace(frame,a,2.06*s,0);
   for(const k of [-1,1]){
    rod(frame,steel,[s*1.18+k*.257,3.866,-.2],[s*1.18+k*.257,4.209,0],.025);
    metal(frame,steel,s*2.06+.161*k,4.202,-.162,.062,.109)
   }
   block(frame,plastic,s*1.82,1.782,.002,.129,3.46,.112);
   block(frame,steel,s*1.815,1.832,-.089,.054,3.455,.014);
   block(bar,steel,s*1.793,-.023,0,.141,.335,.193);
   block(bar,plastic,s*1.793,-.043,-.098,.092,.236,.029);
   for(const k of [-1,1])peg(bar,burnished,s*1.794,-.046+.073*k,-.121,1.37);
   block(bar,plastic,s*.427,-.184,.012,.039,.24,.049);
   block(bar,steel,s*.558,-.402,-.039,.031,.518,.022)
  }
  block(frame,plastic,0,3.123,-.084,.426,.173,.084);
  block(bar,plastic,0,-.416,-.022,1.198,.51,.033)
 }
 function legs(g,a){
  const {plastic,steel,burnished,pale}=a.fx;
  for(let i=0;i<3;i++){
   const angle=i*2*PI/3+.032,x=.481*sin(angle),z=.481*cos(angle);
   metal(g,plastic,x,.029,z,.056,.057);
   metal(g,steel,x,.095,z,.038,.027);
   contact(g,a,x,z,.37,.376);
   for(const h of [.385,.581,.622,.882]){
    const k=(1.208-h)/1.132;
    const col=h===.581?burnished:plastic;
    rod(g,col,[x*(k+.017),h-.019,z*(k+.017)],[x*(k-.017),h+.019,z*(k-.017)],h>.58?.043:.035)
   }
   const hinge=empty(g,x*.542,.592,z*.542);hinge.rotation.y=angle;
   block(hinge,steel,0,0,0,.093,.056,.069);
   block(hinge,plastic,.039,-.012,.038,.022,.079,.039).rotation.z=.168;
   peg(hinge,burnished,0,0,.036,.724);
   metal(g,plastic,x*.665,.452,z*.665,.036,.048)
  }
  metal(g,plastic,0,.322,0,.048,.03);metal(g,steel,0,.545,0,.058,.043);
  for(const h of [1.051,1.128,1.177,1.209])metal(g,plastic,0,h,0,.093,.026);
  metal(g,steel,0,1.16,0,.079,.041);metal(g,plastic,0,1.228,0,.059,.056);
  round(g,plastic,0,1.291,0,.22,.113,.202,.022);
  round(g,steel,0,1.347,0,.272,.029,.192,.01);
  round(g,plastic,0,1.372,0,.228,.031,.145,.008);
  for(const k of [-1,1]){
   metal(g,plastic,0,1.294,k*.112,.043,.053,PI/2);
   metal(g,burnished,0,1.294,k*.139,.023,.008,PI/2);
   block(g,pale,.021,1.331,.076*k,.152,.016,.009);
   block(g,steel,.037,1.355,.076*k,.07,.011,.017);
   for(let j=0;j<6;j++)block(g,burnished,-.062+.018*j,1.323,.103*k,.003,.008,.003)
  }
  rod(g,plastic,[.067,1.29,-.081],[.216,1.214,-.139],.024);
  for(let i=0;i<6;i++){
   const f=i/6;
   rod(g,steel,[.244+f*.143,1.199-.083*f,-.159-.042*f],[.247+f*.143,1.197-.083*f,-.16-.042*f],.0282)
  }
 }
 function cameraCase(film,a){
  const {plastic,steel,burnished,pale}=a.fx;
  round(film,plastic,0,0,0,.357,.237,.28,.019);
  round(film,steel,0,.082,0,.363,.042,.282,.01);
  const optics=lit(0x18282b);
  for(const [z,r,h,m] of [[.154,.094,.029,steel],[.184,.09,.047,plastic],[.211,.093,.013,burnished],[.233,.091,.036,plastic],[.251,.083,.012,steel],[.262,.076,.015,plastic],[.27,.068,.003,optics],[.274,.041,.004,lit(0x080f14)]]){
   metal(film,m,0,-.038,z,r,h,PI/2)
  }
  for(let j=0;j<28;j++){
   const t=j*PI/14;
   block(film,steel,.09*sin(t),-.038+.09*cos(t),.231,.006,.004,.032).rotation.z=-t
  }
  metal(film,lit(0x7ea5a5),-.029,-.011,.276,.008,.002,PI/2);
  metal(film,lit(0x425956),-.009,-.024,.276,.003,.002,PI/2);
  for(const k of [-1,1]){
   for(let j=0;j<9;j++)block(film,steel,k*.179,-.071+j*.012,-.068,.005,.004,.086);
   for(const y of [.081,-.082])peg(film,burnished,k*.154,y,.142,.387)
  }
  round(film,plastic,-.126,.159,-.022,.209,.071,.193,.022);
  round(film,steel,-.127,.16,-.123,.16,.045,.014,.012);
  metal(film,plastic,-.149,.163,-.149,.041,.051,PI/2);
  metal(film,steel,-.149,.163,-.176,.047,.016,PI/2);
  block(film,plastic,-.024,.171,0,.284,.038,.045);
  block(film,plastic,.084,.129,0,.032,.052,.044);
  for(let i=0;i<4;i++)block(film,i===2?a.hot:steel,-.037+i*.029,.107,.021,.018,.012,.038);
  block(film,steel,.086,.008,.146,.073,.016,.009);
  for(let j=0;j<6;j++)block(film,plastic,.074,.051,.146,.004,.028,.011).position.x+=.009*j;
  for(let j=0;j<6;j++)block(film,j===1?burnished:steel,-.113+j*.045,-.086,-.142,.021,.016,.012);
  const plate=nameboard('16 ×','OPTICAL','#28312e','#c5bfa0',false);
  const side=paper(film,plate,-.18,.022,.057,.119,.069);side.rotation.y=-PI/2;
  merge(film)
 }
 function returnGate(id,target,a){
  const {plastic,steel,burnished}=a.fx;
  for(const dir of [-1,1]){
   const base=empty(id,.923*dir,0,0);
   block(base,steel,0,.046,0,.272,.092,.736);
   block(base,plastic,0,.167,0,.156,.219,.186);
   rod(base,steel,[0,.063,-.294],[0,.778,-.011],.019);
   for(const k of [-1,1])metal(base,burnished,0,.1,k*.233,.026,.018);
   contact(id,a,.923*dir,0,.869,1.693);
   block(id,steel,.424*dir,2.579,.041,.024,.135,.023);
   block(id,plastic,.92*dir,2.626,0,.159,.162,.153);
   block(id,plastic,1.912*dir,.055,-.211,.177,.11,.157);
   block(target,steel,-.105,.272,.343*dir,.043,.542,.038);
   block(target,plastic,-.103,.038,.343*dir,.24,.099,.138);
   peg(target,burnished,-.091,.274,dir*.348,.66)
  }
  block(id,plastic,0,2.372,.019,.99,.422,.034);
  block(target,steel,-.102,.64,0,.038,.438,.98);
  block(target,burnished,-.078,.459,0,.024,.018,.91)
 }
 function path(route,a,z,s){
  const x=s*1.35;
  const {plastic,steel,burnished}=a.fx;
  block(route,plastic,x,.021,z,.181,.041,.67);
  block(route,steel,x,.056,z,.142,.041,.597);
  block(route,a.line,x,.079,z,.058,.009,.475);
  for(const k of [-1,1])block(route,burnished,x,.065,z+.283*k,.153,.042,.035);
  block(route,plastic,s*1.184,.019,z,.193,.037,.061);
  block(route,burnished,s*1.185,.041,z,.185,.009,.046)
 }
 function ribbon(g,a){
  const stock=map(512,128,(c,w,h)=>{
   c.fillStyle='#35251c';c.fillRect(0,0,w,h);
   for(let j=0;j<4;j++){
    c.fillStyle='#4b3a2a';c.fillRect(j*128+4,22,120,84);c.fillStyle='#251d1a';c.fillRect(j*128+7,24,114,79);
    c.fillStyle='#443326';c.fillRect(j*128+9,68,109,33);
    c.fillStyle='#554633';c.beginPath();c.arc(j*128+67,51,11,0,PI*2);c.fill();c.fillRect(j*128+57,61,20,31)
   }
   c.clearRect(0,0,w,2);
   for(let i=0;i<16;i++)for(const y of [6,111])c.clearRect(i*32+6,y,14,11)
  });
  stock.wrapS=T.RepeatWrapping;stock.repeat.x=9;
  const dried=painted(0xffe7c8,{map:stock,alphaTest:.43,side:T.DoubleSide});
  const geometry=new T.PlaneGeometry(1,1,98,2),p=geometry.attributes.position;
  for(let j=0;j<p.count;j++){
   const f=p.getX(j)+.5,cross=p.getY(j)*.103;
   const x=stand.x-5.217*f,turn=sin(f*10.5);
   const rise=.055*exp(-(((f-.689)/.031)**2))+.039*exp(-(((f-.174)/.019)**2));
   p.setXYZ(j,x,.005+rise+.001*sin(f*33),stand.z+.147*turn+cross)
  }
  geometry.computeVertexNormals();mesh(g,geometry,dried,0,0,0);
  const q=empty(g,stand.x-5.244,0,stand.z-.127);
  metal(q,a.fx.plastic,0,.031,0,.116,.049);metal(q,a.fx.steel,0,.062,0,.129,.014);metal(q,a.fx.burnished,0,.078,0,.027,.022);
  for(let j=0;j<6;j++){
   const t=j*PI/3;
   metal(q,a.fx.plastic,.081*sin(t),.071,.081*cos(t),.027,.006)
  }
  contact(q,a,0,0,.48,.456);
  merge(q)
 }
 return {finishes,jamb,bay,chair,booth,floorStrip,frame,drape,platform,lantern,truss,legs,cameraCase,returnGate,path,ribbon}
}
