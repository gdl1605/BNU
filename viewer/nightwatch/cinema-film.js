import {T,pi,cap,rand,tex,tile,lit,group,decal,placard} from './cinema-kit.js';
import {cuts,rowZ,slips} from './screen-night.js';

function paint(c,w,h){
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
 const circle=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()};
 const poly=(pts,color)=>{
  c.fillStyle=color;c.beginPath();
  for(const [x,y] of pts)c.lineTo(x,y);
  c.closePath();c.fill()
 };
 const text=(s,x,y,n,color,font='"Microsoft YaHei",sans-serif')=>{
  c.fillStyle=color;c.font='bold '+n+'px '+font;c.textBaseline='middle';c.textAlign='center';c.fillText(s,x,y,w*.92)
 };
 const ink=(color='#ede0c9')=>{
  for(let i=0;i<10000;i++)rect(rand()*w,h*rand(),.6+rand()*3,.5+rand()*1.4,rand()<.5?'#00000019':color+'20');
  for(let j=0;j<4;j++){const x=rand()*w;rect(x,0,.7,h,'#ffedd552');rect(x+7,0,.5,h,'#251d2185')}
 };
 return {rect,circle,poly,text,ink}
}

// Three linocut posters; the recorded side reveals the missing takes.
function poster(id,used=false,real=false){
 return tex(800,568,(c,w,h)=>{
  const {rect,circle,poly,text,ink}=paint(c,w,h);
  const dark='#111c20',paper=['#e6b88a','#9bbfb3','#d18b7d'][id],red='#712721';
  rect(0,0,w,h,used?'#e1cc98':real?'#bca680':paper);
  if(real){
   rect(42,28,w-84,390,dark);circle(400,218,155,red);
   poly([[144,416],[375,230],[436,230],[636,416]],'#ab8d69');
   rect(341,141,118,160,'#252527');rect(361,157,82,144,paper);
   circle(404,229,13,dark);rect(389,239,27,67,dark);
   text(['夜 场 试 映','寻 人 启 事','放 映 须 知'][id],400,472,57,dark);
   text(['本场结束后　请按原路离开','林  砚  /  摄影  /  412','非本人的影像　请勿带出放映厅'][id],400,531,25,dark);
   ink();return
  }
  const rim='#e5e1cc';rect(5,6,w-10,390,dark);
  if(id===0){
   circle(510,151,91,'#e4cb93');rect(0,264,w,120,'#604438');
   for(let i=0;i<17;i++){const x=351+(i-8)*43;poly([[x,264],[x+2,264],[x*2.5-647,384]],'#cab286')}
   for(let i=0;i<5;i++)rect(0,271+i*i*6,w,2,'#c09a7f');
   for(let i=0;i<7;i++)rect(37+i*115,209,74,55,'#29292a');
   for(let x=67;x<748;x+=17)rect(x,227,6,13,'#baa080');
   rect(295,324,207,10,dark);rect(316,311,167,13,dark);
   poly([[312,292],[360,209],[375,163],[426,166],[440,214],[493,292],[447,270],[401,268],[346,270]],'#152323');
   poly([[335,276],[380,166],[400,166],[390,240]],'#685a47');
   rect(391,87,19,223,'#222426');rect(356,151,92,14,dark);circle(401,80,21,'#866449');
   rect(367,299,73,14,dark)
  }else if(id===1){
   rect(50,21,700,355,'#5a7975');
   poly([[50,21],[748,21],[461,148],[328,148]],'#203a39');
   poly([[50,377],[748,377],[461,241],[328,241]],'#334446');
   rect(338,141,117,108,'#142729');
   for(let i=0;i<4;i++){
    const a=.37**i;
    for(const d of [-1,1]){const x=400+d*(78+a*245);rect(x-37*a,124-75*a,74*a,128+143*a,dark);rect(x-24*a,133-60*a,48*a,13*a,paper)}
    if(i<3)rect(400-98*a,122-84*a,195*a,10*a,rim)
   }
   circle(388,165,10,'#c1c9b8');poly([[378,177],[399,177],[408,247],[366,247]],'#192423')
  }else{
   rect(152,50,496,217,paper);
   circle(406,161,68,'#a54232');rect(387,128,32,100,dark);circle(404,118,23,dark);
   for(let i=0;i<3;i++)for(let j=0;j<7;j++){
    const ww=62+i*13;const x=400+(j-3)*(ww+5);
    circle(x,266+i*41,ww*.47,'#692429');rect(x-ww*.47,266+i*41,ww*.94,34,'#692429')
   }
   circle(400,274,39,dark);poly([[335,381],[343,314],[440,318],[465,381]],dark);
   rect(369,339,61,23,paper)
  }
  const txt=used?'已 接 片':cuts[id];
  rect(0,388,w,180,used?'#a1ba98':paper);
  text(txt,400,448,61,dark);
  text(used?'P R I N T   /   0 '+(id+1):'T A K E   /   0 '+(id+1),400,520,36,dark,'Consolas,monospace');
  for(let i=0;i<5;i++)for(let x of [13,756])rect(x,25+i*74,29,43,paper);
  ink()
 })
}
function ticketPaper(){
 return tex(664,321,(c,w,h)=>{
  const {rect,circle,text,ink}=paint(c,w,h);
  rect(0,0,w,h,'#f2ddb0');rect(12,14,w-24,h-28,'#8a372c');rect(19,21,w-38,h-42,'#dfcfa5');
  text('京 师 电 影 社　·　夜 场',332,68,40,'#652e21');
  rect(33,104,600,4,'#652e21');text('四 排 十 二 座',332,175,64,'#281b17');text('0 3    →    0 2    →    0 1',332,258,28,'#65362f');
  for(let x of [22,641])for(let y=24;y<296;y+=11)circle(x,y,2,'#511a0f');
  ink()
 })
}
function remnant(index,knocks){
 return tex(944,506,(c,w,h)=>{
  const {rect,circle,text,ink}=paint(c,w,h);
  rect(0,0,w,h,'#0d2021');rect(17,17,w-34,h-34,'#cdbf96');rect(22,22,w-44,h-44,'#142527');
  if(index===0){
   text('残 留 音 轨　/　00 : 12',472,82,49,'#e7c8a0');
   rect(108,208,728,2,'#80a28c');
   for(let i=0;i<181;i++){
    const x=110+4*i;
    const d=2+(.12+rand()*.88)*(.09+.91*Math.pow(Math.cos(i*.085),2))*(Math.sin(i*.15)*28+73);
    rect(x,209-d,2,d*2,'#acd7b1')
   }
   text('“回来敲'+(knocks===2?'两':'三')+'下，我才开。”',472,334,47,'#eef2d4');
   text('收音人　林砚',472,422,44,'#f19d79')
  }else{
   text('京师电影社　/　借用簿',472,88,55,'#ddca9d');
   for(let i=0;i<4;i++)rect(82,151+i*88,780,3,'#bdb498');
   for(let i=0;i<4;i++)rect(82+260*i,151,3,267,'#bdb498');
   const rows=[['编号','领用人','归还'],['05','林砚','00:12'],['06','林砚','04:12']];
   rows.forEach((row,i)=>row.forEach((s,j)=>text(s,212+260*j,197+i*88,51,i===2?'#ff9a72':'#ece0c3')))
  }
  ink()
 })
}
function trackPaper(c,g){
 const {rect,circle,text}=paint(c,1024,480),gold='#e7c595',mint='#bee2cb',pale='#f5ebd6';
 rect(0,0,1024,480,'#152625');
 for(let y=65;y<429;y+=3)rect(0,y,1024,.65,'#80999426');
 text(g.phase==='knock'?'敲三下，听两个人怎么学你':'谁跟得上你的节奏？',512,52,35,pale);
 const first=g.knockTimes[0]||0;
 const own=g.knockTimes.map((x,i)=>i===2?cap(g.knockTimes[1]-first,.165,1.6)+cap(x-g.knockTimes[1],.165,1.6):i?cap(x-first,.165,1.6):0);
 const trace=g.phase==='compare'?[g.rhythm[g.answered],...g.rhythm]:[own,[],[]];
 const scale=685/Math.max(1.6,...trace.flat()),pulse=g.pulse;
 for(let i=0;i<3;i++){
  const y=155+110*i,col=i===0?gold:mint;
  const playing=i===0?g.phase==='knock':pulse&&i===pulse[0]+1&&pulse[1]!==-1;
  rect(32,y-45,954,89,playing?'#415349':'#0c1719');
  text(['我','左','右'][i],97,y,44,col);
  rect(165,y,782,2,'#718578');
  for(let x=193;x<937;x+=scale*.25)rect(x,y-10,1,22,'#586b62');
  trace[i].forEach((time,j)=>{
   const bright=i===0?g.elapsed-g.knockTimes[j]<.2:playing&&j===pulse[1];
   const x=209+scale*time;
   circle(x,y,bright?24:16,col);circle(x,y,bright?14:8,bright?'#ffffff':'#34524b');
   if(bright)rect(x-2,y-34,4,68,'#fff6c2')
  })
 }
 text('近一点是快，远一点是慢',512,453,24,'#adc3b7');
}
export function projection(scene,kit,room,wall){
 const pages=cuts.map((s,i)=>poster(i)),rest=cuts.map((s,i)=>poster(i,false,true));
 const done=cuts.map((s,i)=>poster(i,true));
 const idle=tex(952,448,(c,w,h)=>{
  const {rect,text,circle,ink}=paint(c,w,h);
  rect(0,0,w,h,'#362d29');rect(20,17,w-40,h-34,'#b5aa8b');
  rect(26,23,w-52,h-46,'#202924');
  text('京 师 电 影 社',476,87,33,'#dbc49e');
  text('夜 场 试 映',476,195,81,'#f0e3c7','KaiTi,serif');
  text('留座　/　四排十二座',476,307,34,'#cd9476');
  text('CAM 03    •    01 : 12',476,375,23,'#a8aa96','Consolas,monospace');
  ink()
 });
 const blank=tex(800,450,(c,w,h)=>{
  const {rect,text,ink}=paint(c,w,h);
  rect(0,0,w,h,'#152725');rect(22,19,w-44,410,'#a1ba9d');rect(27,24,w-54,400,'#142424');
  text('4 1 2',400,170,131,'#badbb8','Consolas,monospace');
  text('监控画面丢失',400,310,48,'#adc4ad');ink()
 });
 const traces=[remnant(0,2),remnant(0,3),remnant(1)];
 const knock=tex(1024,480,()=>{});knock.generateMipmaps=false;knock.minFilter=T.LinearFilter;
 const light=room.front;
 const decorate=group(scene);
 const bulbs=[-1,1].map((s,i)=>{
  const p=group(decorate,s*2.836,2.538,.36);
  tile(p,lit(0x0d1818),0,0,0,1.148,1.16);
  const circle=formCircle(p,.284,0,.189,.02);
  const flare=kit.glow(p,0,.189,.1,1.8,1.8,0xffd472,.93);
  decal(p,placard(i?'右灯':'左灯',310,132,'#17231e','#c8d5b3',76),0,-.32,.02,.974,.388,true);
  return (litUp,dim)=>{circle.material.color.setHex(litUp?0xffe493:dim?0x6c5841:0x384139);flare.material.opacity=litUp?.85:0}
 });
 decal(decorate,placard('回 放     - 03 s',660,137,'#102321','#e1dac2',62),0,4.04,.363,2.41,.434,true);
 const staticMark=decal(scene,placard('归 还   /   0 6',564,115,'#211b16','#d6ab7c',54),0,3.99,.349,2.52,.444,true);
 const ticket=tile(scene,lit(0xffffff,{map:ticketPaper()}),0,.629,rowZ-.168,.511,.302);
 const aura=kit.glow(scene,0,.681,rowZ-.186,1.08,.71,0xffe7be,.24);
 const reels=[room.sideWindows[0].page,room.front,room.sideWindows[1].page];
 let stamp='';
 const image=(obj,map,gray=1)=>{
  const m=obj.material;if(!m.map)m.needsUpdate=true;m.map=map;m.color.setScalar(gray)
 };
 function tick(g,t,dt){
  const rt=g.pulse;
  const signature=[g.phase,rt?.[0],rt?.[1],g.knockTimes.length,g.answered,g.knockTimes.at(-1),t-g.knockTimes.at(-1)<.25].join('/');
  if((g.phase==='knock'||g.phase==='compare')&&stamp!==signature){
   stamp=signature;trackPaper(knock.image.getContext('2d'),g);knock.needsUpdate=true
  }
  const last=g.phase==='predict'||g.phase==='delay'&&g.timer>=4.92;
  const prev=g.phase==='delay'&&g.timer>=3&&g.timer<=4.07;
  decorate.visible=['screen','test','delay','predict'].includes(g.phase);
  bulbs.forEach((run,i)=>run((last&&i===g.guest)||(prev&&i===g.tested),g.play));
  room.sideTests.forEach((test,i)=>test(g.phase==='delay'&&i===g.tested&&g.timer<.98,g.play));
  const stub=slips[1-g.guest];
  ticket.position.x=stub.x;aura.position.x=stub.x*1.03;
  ticket.lookAt(0,1.23,rowZ);
  aura.material.opacity=.225+.065*Math.sin(t*3.67);
  staticMark.visible=g.phase==='coda'
 }
 function pass(g,film,feed,photo){
  const p=g.phase,echo=['screen','test','delay','predict'].includes(p);
  const beat=p==='knock'||p==='compare';
  const rear=photo&&(p==='captured'||p==='rise'||g.walking);
  ticket.visible=aura.visible=(p==='empty'&&film)||(p==='ticket'&&!film);
  const ledger=p==='gate'&&film;
  image(wall.monitor,rear?photo:ledger?traces[2]:blank,rear?1.27:ledger?1.44:.71);
  if(g.gallery||p==='ticket'){
   for(let i=0;i<3;i++){
    const n=g.paneData[i],cut=n>2-g.cutCount;
    image(reels[i],cut?done[n]:film?pages[n]:rest[i],cut?.66:film?1.14:.74)
   }
  }else{
   image(room.sideWindows[0].page,rest[0],.65);image(room.sideWindows[1].page,rest[2],.65);
   const frontImage=film&&p==='neighbour'?traces[g.knocks-2]:beat?knock:echo&&feed?feed:rear?photo:!g.play?idle:rest[1];
   image(light,frontImage,beat?1.07:rear?1.21:echo?1.11:p==='neighbour'&&film?1.14:g.play?.82:.625)
  }
 }
 return {tick,pass,decorate,staticMark}
}
function formCircle(p,r,x,y,z){
 const disc=new T.Mesh(new T.CircleGeometry(r,30),lit(0x888888));disc.position.set(x,y,z);p.add(disc);return disc
}
