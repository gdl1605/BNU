(() => {
'use strict';
const $=name=>document.getElementById(name), canvas=$('world'), c=canvas.getContext('2d',{alpha:false});
const key='bnu.snowman.handbook.v1';
let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
if(!saved || typeof saved!=='object'||Array.isArray(saved))saved={};
const {limits,chapters,seconds,tenths,grade,record,marks}=Rating;
saved.records=Array.from({length:limits.length},(_,i)=>{
 const r=saved.records?.[i];
 if(!Number.isFinite(r?.time)||r.time<=0)return null;
 return {time:r.time,found:r.found|0,least:(r.least??r.found)|0};
});
const bestLeaves=i=>saved.records[i]?grade(i,saved.records[i].time):0;
const chapterTitle=i=>'第'+'一二三四五'[i]+'章 · '+chapters[i];
const maxLeaves=limits.length*3;
const sumLeaves=(count=limits.length)=>saved.records.slice(0,count).reduce((n,_,i)=>n+bestLeaves(i),0);
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(saved))}catch{}};
const icons={
 settings:'M4 6H8M12 6H20M4 12H13M17 12H20M4 18H6M10 18H20M12 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0M10 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 music:'M9 18V5L20 3V16M9 9L20 7M9 18a3.5 2.7 0 1 1-7 0 3.5 2.7 0 0 1 7 0M20 16a3.5 2.7 0 1 1-7 0 3.5 2.7 0 0 1 7 0',
 bowl:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M6 12Q6 6 12 6M14 15L15 14M17 11V10',
 arrow:'M4 12H20M13 5L20 12L13 19',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',
 help:'M8 8C8 2 17 2 17 8C17 11 12 11 12 15M12 19.5V20',
 pause:'M8 5V19M16 5V19',
 book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
 bell:'M5 17H19C20 17 20 16 19 15Q17 13 17 9A5 5 0 0 0 7 9Q7 13 5 15Q4 16 5 17ZM10 20Q12 22 14 20M3 9Q3 5 6 3M21 9Q21 5 18 3',
 close:'M6 6L18 18M6 18L18 6',
 eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12',
 move:'M12 2V22M2 12H22M9 5L12 2 15 5M19 9L22 12 19 15M9 19L12 22 15 19M5 9L2 12 5 15',
 cam:'M3 7H7L9 4H15L17 7H21V20H3ZM8 13A4 4 0 1 0 16 13A4 4 0 1 0 8 13',
 clock:'M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12M12 6V12L16 14',
 lock:'M5 11H19V21H5ZM8 11V8A4 4 0 1 1 16 8V11',
 home:'M2 11L12 3 22 11M5 9V21H19V9M10 21V15H14V21',
 retry:'M4 11A8 8 0 1 1 6 18M4 5V11H10'
};
const icon=n=>'<i aria-hidden="true"><svg viewBox="0 0 24 24" style="stroke-width:'+(n==='pause'?3.4:n==='help'?2.7:2.05)+'"><path d="'+icons[n]+'"/></svg></i>';
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const touch=matchMedia('(pointer:coarse)').matches, motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const blob=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()};
function line(x,y,a,b,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function star(x,y,k,col){c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=col;c.fill(new Path2D('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10'));c.restore()}
const levels=[
 {place:'银杏路',name:'借一片秋天',want:'拾银杏叶',hero:[132,689],items:[[361,606],[667,335],[1028,621]],end:[1295,413],count:0,
  text:'把最后三片秋天，别在了小雪人的帽檐上。',finish:'把金叶送给蓝帽子',hint:'靠近发光的银杏叶，捡齐三片',
  people:[[1107,445,399,6.05,0,1]],
  props:[['tree',77,340,343],['tree',555,319,310,2],['tree',1439,449,448,3],['bench',287,355,182],['hedge',818,291,152],['rack',1193,282,173],['bench',822,602,192],['tree',482,717,286,3],['drift',257,773,149],['hedge',1254,746,241],['lamp',1067,478,38]]},
 {place:'东操场',name:'最后一棒',want:'找齐伙伴',hero:[148,626],items:[[341,331],[1076,658]],end:[1295,322],count:0,
  text:'体育课点名，跑道上多了三个圆滚滚的同学。',finish:'一起冲过格子旗',hint:'靠近两位戴帽子的雪人，带他们跑到终点',
  people:[[1097,396,486,5.2,0,1],[384,678,841,6.4,1.6,-1]],
  props:[['tree',28,292,316],['tree',1333,266,300,2],['hoop',725,275,112],['bench',403,386,167],['drift',174,422,139],['hedge',613,610,182],['hoop',954,660,104],['bench',1248,744,178],['rack',995,271,148],['tree',-10,793,269,2]]},
 {place:'教九楼前',name:'谁按了快门',want:'点亮路灯',hero:[167,702],items:[[287,356],[710,701],[1187,339]],end:[1242,668],count:2,
  text:'快门响过之后，照片里的雪人都笑了。',finish:'和伙伴们站到相机旁',hint:'靠近三盏路灯，用银杏叶照亮合影',
  people:[[929,460,302,5.4,0,1],[552,636,1144,5.75,2.15,-1]],
  props:[['tree',86,359,329,3],['tree',874,288,302,1],['tree',1437,547,390,2],['bench',1024,583,183],['hedge',518,473,170],['bench',341,756,182],['rack',664,291,156],['drift',1363,735,145],['hedge',1228,253,141]]}
];
levels.push(...Stories.levels,...Fair.levels);
const school=(ctx,i)=>i<3?Art.school(ctx,i):i<6?Ch2.paint(ctx,i):i<9?Ch3.paint(ctx,i):i<12?Ch4.paint(ctx,i):Ch5.paint(ctx,i);
const keys=new Set();let pointer=null, w,h,dpr,scale,left,top,portrait,cache,mode='home',modal='',t=0,idx=0,g,was,raf=0;
function resetInput(){keys.clear();pointer=null}
function transform(){c.setTransform(dpr*scale,0,0,dpr*scale,left*dpr,top*dpr)}
const texture=document.createElement('canvas');
function resize(){
 w=innerWidth;h=innerHeight;dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(5100000/(w*h)));
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 portrait=w/h<1.14;
 if(mode==='home'){
  if(portrait){
   scale=Math.min(w/704,h/1030);left=w*.5-1020*scale;top=h*.76-650*scale;
  }else{
   scale=Math.min(w/1390,h/800);left=w*.5-720*scale;top=h*.5-420*scale;
  }
  let a=$('homeActions');
  a.style.left=(portrait?w*.5:left+409*scale)+'px';a.style.top=(portrait?h*.365:top+500*scale)+'px';
  a.style.setProperty('--s',portrait?Math.min(w/480,h/826,1.18):Math.max(.61,scale));
 } else {
  scale=portrait?Math.min(w/560,h/810):Math.min(w/1390,h/796);
  left=(w-1440*scale)*.5;top=h*.5-420*scale;
 }
 cache='';resetInput()
}
function menuScene(){
 if(!cache){
   texture.width=canvas.width;texture.height=canvas.height;const b=texture.getContext('2d');
   b.setTransform(dpr*scale,0,0,dpr*scale,left*dpr,top*dpr);
   if(portrait){
      b.fillStyle='#fcf6ed';b.fillRect(-2000,-3000,6000,6000);
      b.save();b.translate(0,-h*.57/scale+660);Art.school(b,0,true);b.restore();
      Props.draw(b,'tree',1351,615,470,3);Props.draw(b,'tree',622,475,417,1);
      Props.draw(b,'bench',1127,680,309);Props.draw(b,'hedge',1302,1010,345);
      Props.draw(b,'drift',819,944,244);
      for(let j=0;j<14;j++)Art.prints(b,640+j*22,888-j*15+(j%2)*14,-.48,1.04);
      b.save();b.setTransform(dpr,0,0,dpr,0,0);Art.logo(b,w/2,h*.259,Math.min(w/655,h/1080));b.restore();
   }else{
      Art.school(b,0,true);Art.menu(b,t);
      Art.logo(b,409,375,1.045);
   }
   cache='title';
 }
 c.setTransform(1,0,0,1,0,0);c.drawImage(texture,0,0);transform();
 let u=motion?t:0,turn=clamp((Math.cos(u*1.05+2.3)-.74)*9);
 if(!portrait){
   const cycle=(u*.043+.35)%1,x=1235-161*cycle;c.save();c.globalAlpha=clamp(Math.min(cycle,1-cycle)*8);
   Cast.student(c,x,370-123*cycle,201-43*cycle,{dir:-1,t:u,walk:.84,back:true,phase:u*4.1,look:turn});
   c.restore();Cast.snow(c,1361,555,127,{style:1,dir:-1,t:u,look:.3,wave:Math.sin(u*.9)>.78});
 }
 Cast.snow(c,portrait?920:867,portrait?710:692,portrait?264:305,{t:u,dir:1,carry:true,freeze:turn,look:.05+.28*Math.max(0,Math.sin(.69*u))});
 Ch4.ball(c,portrait?1088:1020,portrait?747:740,portrait?66:77,.32*u);
 Ch2.cat(c,portrait?1164:1157,portrait?632:613,portrait?58:67,{t:u,dir:-1,happy:Math.sin(u)>.88});
 for(let j=0;j<6;j++){
   let p=(u*.059+j*.217)%1;
   let x=(portrait?750+j*94:[98,560,719,961,1230,1400][j])+34*Math.sin(p*7+j);
   if(!portrait&&j===1&&p>.41&&p<.8)continue;
   Props.leaf(c,x,p*805-30,16+(j%4)*4,p*7+j);
 }
}
const tales=SnowTales.make({saved,persist,chapterTitle,levels,icon,motion,resetInput});
function soundDesk(){
 const opts=tales.data, fromPause=modal==='rest';
 const range=(id,label)=>'<label class="sliderrow" for="'+id+'"><span>'+label+'</span><input id="'+id+'" type="range" min="0" max="100" value="'+Math.round(opts[id]*100)+'"><output id="'+id+'Value">'+Math.round(opts[id]*100)+'%</output></label>';
 const sw=(id,label,on)=>'<button class="switchrow" id="opt'+id+'" role="switch" aria-checked="'+on+'"><span>'+label+'</span><span class="toggle"></span></button>';
 panel('desk','声音与故事',
   sw('audio','游戏声音',!saved.mute)+range('music','配乐')+range('effects','环境与音效')+
   sw('captions','关卡中的短句',opts.captions)+sw('automatic','首次进入章节时播放转场',opts.automatic)+
   '<button id="settled" class="primary">'+(fromPause?'返回暂停页':'完成')+'</button>');
 for(let k of ['music','effects']){
   $(k).oninput=()=>{opts[k]=Number($(k).value)/100;$(k+'Value').textContent=$(k).value+'%';tales.sync();persist()};
   $(k).onchange=()=>{if(k==='effects')Foley.play('leaf')}
 }
 for(let k of ['audio','captions','automatic']){
   const el=$('opt'+k);
   el.onclick=()=>{
     if(k==='audio'){saved.mute=!saved.mute;updateSound();Foley.start()}
     else opts[k]=!opts[k];
     el.setAttribute('aria-checked',String(k==='audio'?!saved.mute:opts[k]));
     tales.sync();persist();Foley.play('tap')
   }
 }
 $('settled').onclick=()=>{close();if(fromPause)pause()};
}
$('settings').onclick=()=>{tap();soundDesk()};
function chapterNotes(ch){
 panel('notes',chapters[ch],
   '<div class="trackName">'+icon('music')+'《'+tales.titles[ch]+'》</div>'+
   tales.reader(ch)+'<div class="actions"><button class="plain" id="toAlbum">回手记</button><button class="plain" id="repeatProse">重看章序</button>'+
   (ch===4&&saved.records[14]?'<button class="plain" id="lastLetter">重读尾声</button>':'')+'</div>');
 $('toAlbum').onclick=()=>album(ch);
 $('repeatProse').onclick=()=>{Foley.play('page');tales.show(ch,true)};
 if($('lastLetter'))$('lastLetter').onclick=()=>tales.show(5,true);
}

function updateSound(){Foley.mute(!!saved.mute);$('sound').innerHTML=icon(saved.mute?'mute':'sound');$('sound').setAttribute('aria-label',saved.mute?'开启声音':'关闭声音')}
function tap(){Foley.start();Foley.play('tap')}
$('sound').onclick=()=>{saved.mute=!saved.mute;updateSound();persist();tap()};
let next=()=>levels.findIndex((_,i)=>!saved.records[i]);
function home(){
 resetInput();close();mode='home';g=null;tales.clear();Foley.scene(0);$('settings').hidden=false;
 $('home').hidden=$('help').hidden=false;$('pause').hidden=$('hud').hidden=true;
 $('go').textContent=next()<0?'再走一遍':next()>0?'继续游戏':'开始游戏';
 $('book').innerHTML=icon('book')+'章节手记'+(sumLeaves()?'<span class="total">'+marks(1).replace('1 片银杏叶，共 3 片','已收集银杏叶')+sumLeaves()+'/'+maxLeaves+'</span>':'');resize()
}
function close(){if(modal==='rest'||modal==='guide'||modal==='desk')Foley.pause(false);modal='';$('shade').hidden=true;resetInput();if(was?.isConnected&&!was.hidden)was.focus({preventScroll:true});was=null}
function panel(type,heading,body){
 if(!modal)was=document.activeElement;modal=type;resetInput();
 if((type==='rest'||type==='guide')&&mode==='play')Foley.pause(true);
 $('panel').scrollTop=0;
 $('shade').hidden=false;$('panel').className=type;$('panel').innerHTML=(type==='win'?'':'<button class="close round" id="close" aria-label="关闭">'+icon('close')+'</button>')+'<h2 id="heading">'+heading+'</h2>'+body;
 if($('close'))$('close').onclick=()=>{tap();close()};
 ($('panel').querySelector('.primary')||$('close')).focus({preventScroll:true});
}
function help(){
 const row=(i,a,b)=>'<div class="row">'+icon(i)+'<div><b>'+a+'</b><small>'+b+'</small></div></div>';
 panel('guide','雪人出逃指南',
 row('move','在雪地里溜达','按方向键或 WASD，触屏或鼠标按住目的地方向移动。靠近物品就能拾取。')+
 row('eye','同学回头，立刻松手','听到提示音、看到感叹号时停住。视线内移动会被送回最近的落脚点。躲在树干、长椅后也安全。')+
 row('bell','使用道具','点右下角的按钮或按空格。车铃能引开同学，球场的雪球能击倒球瓶。')+
 row('clock','收集金色银杏叶','首次移动或摇铃开始计时，暂停和看说明停表。每关通关得一叶，越快得叶越多。')+
 '<small>章节手记可重看章序，通关后还能读到雪人的随笔。留心夹页线索。</small><button class="primary" id="got">知道了</button>');$('got').onclick=()=>{tap();close()}
}
function pause(){
 if(tales.active||modal||mode!=='play'||g.complete)return;
 panel('rest','歇一会儿','<p>'+levels[idx].place+' · '+levels[idx].name+'</p><small>'+levels[idx].hint+'</small><div class="criteria">'+marks(3)+' ≤ '+limits[idx][0]+' 秒　'+marks(2)+' ≤ '+limits[idx][1]+' 秒</div><button class="primary" id="resume">继续游戏</button><div class="actions"><button id="retry" class="plain">'+icon('retry')+'重来</button><button id="quit" class="plain">'+icon('home')+'回首页</button></div><button class="plain" id="how">玩法说明</button><button class="plain" id="mix">声音与故事</button>');
 $('resume').onclick=()=>{tap();close()};$('quit').onclick=()=>{tap();home()};$('retry').onclick=()=>start(idx);$('how').onclick=help;$('mix').onclick=soundDesk;
}
$('pause').onclick=()=>{tap();pause()};$('help').onclick=()=>{tap();help()};
$('shade').onclick=e=>{if(e.target===$('shade')&&modal!=='win'){tap();close()}};
$('start').onclick=()=>start(Math.max(0,next()));
function postcard(el,i,mini=false){
 let b=el.getContext('2d'),z=mini?1.25:3;el.width=504*z;el.height=244*z;b.scale(z,z);
 b.fillStyle='#f3eadc';b.fillRect(0,0,504,244);
 b.save();b.translate(-130,-27);b.scale(.53,.53);school(b,i);b.restore();
 if(i<3){Props.draw(b,'tree',52,159,250,1);Props.draw(b,i===1?'hoop':'bench',420,176,i===1?83:144)}
 else if(i!==8&&i<11)Props.draw(b,'tree',i===3?459:24,165,226,1);
 if(i===2){
    Props.draw(b,'lamp',370,151,26);b.fillStyle='#30395970';b.fillRect(0,0,504,245);
    let lum=b.createRadialGradient(370,42,0,370,42,90);lum.addColorStop(0,'#ffedaaef');lum.addColorStop(1,'#ffc46900');
    b.fillStyle=lum;b.fillRect(280,0,180,136);
 }
 for(let j=0;j<42;j++){b.fillStyle='#ffffffcc';b.beginPath();b.arc((j*179+87)%506,(j*107)%247,.8+(j%4)*.4,0,7);b.fill()}
 if(i===1){b.fillStyle='#52423c';b.fillRect(88,45,3,110);for(let k=0;k<15;k++){b.fillStyle=k%2?'#c55740':'#fffbf3';b.fillRect(91+(k%5)*8,45+Math.floor(k/5)*8,8,8)}}
 if(i>=9){FairArt.photo(b,i);return}
 if([1,2,6,7,8].includes(i))Cast.snow(b,151,208,120,{style:2,t:1.4,dir:1,wave:true,happy:true});
 Cast.snow(b,i===3?245:i?235:216,211,151,{t:1.4,carry:true,happy:true});
 if(i!==3)Cast.snow(b,316,212,113,{style:1,t:1.4,dir:-1,wave:true,happy:true});
 if(i===0){for(let j=0;j<3;j++)Props.leaf(b,299+j*9,119-j*2,11,-.6+j*.35)}if(i<3){Props.leaf(b,369,75,29,.4);Props.leaf(b,102,202,25,1.7)}
 else Stories.photo(b,i);
}
function album(page=Math.floor((next()===-1?levels.length-1:next())/3)){
 tap();
 panel('album','章节手记','<div id="totals">'+marks(1)+'<b>'+sumLeaves()+'</b> / '+maxLeaves+'</div>'+
 '<nav id="tabs" aria-label="章节">'+chapters.map((ch,i)=>'<button id="tab'+i+'">'+ch+'</button>').join('')+'</nav>'+
 '<div id="cards"></div><div id="storyShelf"></div><small id="albumTip"></small>'+
 '<div class="downloads">'+
 (saved.records.slice(0,9).every(Boolean)?'<button id="legacyBook" class="plain">'+icon('cam')+'九关纪念册</button>':'')+
 (next()<0?'<button id="downloadBook" class="plain">'+icon('cam')+'全十五关纪念册</button>':'')+'</div>');
 if($('downloadBook'))$('downloadBook').onclick=()=>exportBook(levels.length);
 if($('legacyBook'))$('legacyBook').onclick=()=>exportBook(9);
 function turn(n){
  let count=0;
  for(let j=0;j<chapters.length;j++){
   const tab=$('tab'+j);tab.setAttribute('aria-pressed',String(n===j));tab.onclick=()=>{tap();turn(j)}
  }
  $('cards').innerHTML=levels.slice(n*3,n*3+3).map((l,j)=>{
   const i=n*3+j,r=saved.records[i],locked=!!i&&!saved.records[i-1],a=bestLeaves(i);count+=a;
   const line=locked?'先完成「'+levels[i-1].name+'」':r?'最佳 '+seconds(r.time):'三叶 ≤ '+limits[i][0]+' 秒';
   return '<button class="card" id="card'+i+'" '+(locked?'disabled':'')+'><span class="thumb"><canvas></canvas>'+(locked?icon('lock'):'')+'</span><small>'+l.place+'</small><b>'+l.name+'</b>'+marks(a)+'<span class="caption">'+line+'</span></button>'
  }).join('');
  for(let i=n*3;i<n*3+3;i++){
   const el=$('card'+i);postcard(el.querySelector('canvas'),i,true);el.onclick=()=>start(i)
  }
  const open=!n||saved.records[n*3-1],written=saved.records.slice(n*3,n*3+3).filter(Boolean).length;
  $('storyShelf').innerHTML=open?
    '<button id="readStory" class="plain">'+icon('music')+'重看章序</button><button id="readNotes" class="plain">'+icon('book')+'雪人随笔 '+written+'/3'+(tales.discovered(n)?' · 已拾夹页':'')+'</button>'+
    (n===4&&saved.records[14]?'<button id="readLetter" class="plain">重读尾声</button>':''):'';
  if(open){
    $('readStory').onclick=()=>{Foley.play('page');tales.show(n,true)};
    $('readNotes').onclick=()=>{Foley.play('page');chapterNotes(n)};
    if($('readLetter'))$('readLetter').onclick=()=>tales.show(5,true);
  }
  $('albumTip').textContent=chapterTitle(n)+'　'+count+' / 9 叶';
 }
 turn(page)
}
$('book').onclick=()=>album();
function exportBook(count){
 if(!saved.records.slice(0,count).every(Boolean))return;
 tap();
 const sheet=document.createElement('canvas'),mini=document.createElement('canvas');
 sheet.width=1620;sheet.height=1490+(count/3-3)*409;
 const b=sheet.getContext('2d');
 b.fillStyle='#fbf4e7';b.fillRect(0,0,sheet.width,sheet.height);
 Art.logo(b,322,117,.9);
 const title=(value,x,y,size,color,align='left')=>{
  b.fillStyle=color;b.textAlign=align;b.font='bold '+size+'px "PingFang SC", "Microsoft YaHei", sans-serif';b.fillText(value,x,y)
 };
 title('北京师范大学  ·  冬日纪念册',1560,104,38,'#41363a','right');
 Props.leaf(b,1280,155,42,.18);title((sumLeaves(count)===count*3?'金叶满册  ':'已收集  ')+sumLeaves(count)+' / '+count*3,1560,166,30,'#9a5538','right');
 for(let i=0;i<count;i++){
  const x=51+i%3*514,y=251+Math.floor(i/3)*409;
  if(i%3===0){
   title(chapterTitle(i/3),x,y-18,29,'#ab4b36');b.fillStyle='#ddc9b4';b.fillRect(x+260,y-32,1252,2)
  }
  b.fillStyle='#fffdf9';b.beginPath();b.roundRect(x,y,490,338,18);b.fill();
  postcard(mini,i,true);b.save();b.beginPath();b.roundRect(x+12,y+12,466,226,9);b.clip();
  b.drawImage(mini,x+12,y+12,466,226);b.restore();
  title(levels[i].name,x+17,y+282,31,'#353440');
  title(levels[i].place,x+17,y+317,23,'#806e61');
  title(seconds(saved.records[i].time),x+472,y+314,24,'#806e61','right');
  for(let j=0;j<3;j++){b.globalAlpha=j<bestLeaves(i)?1:.2;Props.leaf(b,x+372+j*42,y+268,39,(j-1)*.32)}
  b.globalAlpha=1
 }
 const a=document.createElement('a');a.download=count===9?'雪人不在家-九关纪念册.png':'雪人不在家-十五关纪念册.png';a.href=sheet.toDataURL('image/png');a.click();
}
function savePicture(){
 tap();
 const sheet=document.createElement('canvas');sheet.width=1608;sheet.height=951;
 const b=sheet.getContext('2d');b.fillStyle='#fffaf2';b.fillRect(0,0,1608,951);
 b.drawImage($('postcard'),48,48);Art.logo(b,276,871,.7);
 b.fillStyle='#554d49';b.textAlign='right';b.font='bold 44px "PingFang SC", "Microsoft YaHei", sans-serif';
 b.fillText('北师大 · '+levels[idx].place,1552,883);
 for(let j=0;j<3;j++){
  b.save();b.globalAlpha=j<grade(idx,g.finalTime)?1:.21;
  Props.leaf(b,676+j*73,860,65,(j-1)*.32);b.restore()
 }
 b.font='bold 36px sans-serif';b.textAlign='left';b.fillText(seconds(g.finalTime),896,882);
 const link=document.createElement('a');link.download='雪人不在家-'+levels[idx].place+'.png';link.href=sheet.toDataURL('image/png');link.click()
}
function finish(){
 const a={found:g.found,time:g.finalTime},old=saved.records[idx],score=grade(idx,a.time),l=levels[idx],ch=Math.floor(idx/3);
 const improved=!!old&&a.time<old.time;
 saved.records[idx]=record(old,a);persist();
 const nextLabel=idx===levels.length-1?'收好合影':idx%3===2?'去'+chapterTitle(ch+1):'去'+levels[idx+1].place;
 const target=sumLeaves()===maxLeaves&&score===3?'金叶满册！':score===3?'三叶达成':(score+1)+' 叶 ≤ '+limits[idx][2-score]+' 秒';
 const lead=idx%3===2?chapterTitle(ch)+' · 完成':l.place;
 panel('win',l.name,
   '<div class="chapterLabel">'+lead+'</div><canvas class="photo" id="postcard"></canvas>'+
   '<div id="reward" data-leaves="'+score+'">'+marks(score,true)+'</div>'+
   '<div class="result"><b id="roundtime">'+seconds(a.time)+'</b> <span>'+(improved?'新纪录 · '+target:target)+'</span></div>'+
   '<small>个人最佳 '+seconds(saved.records[idx].time)+'　·　'+(a.found?'被发现 '+a.found+' 次':'全程没被发现')+'</small>'+
   '<p class="memory">'+tales.line(idx)+'</p><button class="primary" id="next">'+nextLabel+'</button>'+
   '<div class="actions"><button class="plain" id="again">重玩</button><button class="plain" id="savePhoto">保存合影</button><button class="plain" id="shelf">手记</button><button class="plain" id="end">首页</button></div>');
 tales.clear();
 if(idx===14&&tales.shouldShow(5))tales.show(5,false,()=>Foley.play('score'+score));
 else Foley.play('score'+score);
 postcard($('postcard'),idx);$('savePhoto').onclick=savePicture;
 $('next').onclick=()=>{if(idx<levels.length-1)start(idx+1);else{home();album(ch)}};
 $('shelf').onclick=()=>{home();album(ch)};$('again').onclick=()=>start(idx);$('end').onclick=()=>{tap();home()}
}
function clock(){
 const s=tenths(g.elapsed),rate=grade(idx,s),value=seconds(s);
 if($('elapsed').textContent!==value)$('elapsed').textContent=value;
 if(g.rate!==rate){
  g.rate=rate;
  $('target').innerHTML=marks(rate)+(rate===1?'':('<span>≤ '+limits[idx][3-rate]+' 秒</span>'));
 }
}
function setupTip(txt,duration=2.2){g.message=txt;g.until=g.time+duration}
function goal(){
 let n=g.items.filter(a=>a.done).length,l=levels[idx];g.ready=n===g.items.length;
 $('place').textContent=l.place;
 const task=g.ready?l.finish:((idx>=9?Fair:Stories).instruction(g,idx)||l.want+' '+n+' / '+g.items.length);
 if($('goal').textContent!==task)$('goal').textContent=task;
}
function start(i){
 close();tales.clear();$('settings').hidden=true;mode='play';idx=i;let l=levels[i],p={x:l.hero[0],y:l.hero[1]};
 g={p,spawn:{...p},dir:1,walk:0,step:0,trail:[],friends:[],track:[],meters:0,time:0,
    items:l.items.map(([x,y])=>({x,y,done:false})),end:{x:l.end[0],y:l.end[1]},people:[],fx:[],caught:0,found:0,
    grace:0,complete:0,eye:0,still:false,ring:0,cool:0,moved:false,look:0,elapsed:0};
 g.boxes=(l.boxes||[]).map(([x,y])=>({x,y}));g.started=false;
 if(i>=9)Fair.init(g,i);
 for(let j=0;j<l.count;j++)g.friends.push({x:p.x-42*(j+1),y:p.y+20,style:j+1,dir:1});
 g.obstacles=l.props.map(([kind,x,y,w,seed])=>({kind,x,y,w,seed,rx:w*({tree:.078,drift:.31,lamp:.14,hoop:.1,rack:.43,bench:.43,hedge:.45}[kind]||.3),ry:kind==='hedge'?24:14}));
 if(i===2)for(const a of g.items)g.obstacles.push({kind:'lamp',x:a.x,y:a.y,w:39,rx:6,ry:10,light:a});
 $('home').hidden=true;$('help').hidden=true;$('pause').hidden=false;$('hud').hidden=false;$('tip').textContent='';
 $('bell').innerHTML=icon(i===9?'bowl':'bell')+'<span></span>';
 $('bell').title=i===9?'投雪球（空格）':'摇车铃引开同学（空格）';
 $('bell').setAttribute('aria-label',i===9?'投雪球':'摇车铃');
 $('bell').hidden=i===0||(i!==9&&!l.people.length);$('bell').disabled=false;$('bell').querySelector('span').textContent='';
 $('hud').className=$('bell').hidden?'':'activeBell';goal();clock();resize();setPeople();
 Foley.start();Foley.scene(i);setupTip(l.hint,3);
 const chapter=Math.floor(i/3);
 if(tales.shouldShow(chapter)){drawGame(0);tales.show(chapter)}
 else Foley.play('start');
}
function setPeople(){
 const old=g.people;
 g.people=levels[idx].people.map(([from,y,to,period,offset,dir],j)=>{
   const q=(g.time+offset)/period,frac=q%1,lap=Math.floor(q)%2;
   const wait=1.42/period,warning=.91/period;
   const walking=clamp(frac/(1-wait-warning)),point=lap?1-walking:walking;
   const look=g.ring>0?0:clamp((frac-(1-wait-.16/period))*period*5)*clamp((1-frac)*period*7);
   const state=g.ring>0?'bell':frac>1-wait?'watch':frac>1-wait-warning?'warn':'clear';
   if(state==='warn'&&old[j]?.state!=='warn')Foley.play('look');
   const x=from+(to-from)*point;
   const watching=state==='warn'||state==='watch';
   // The student commits to their glance. A quick detour can leave the cone.
   const angle=watching&&['watch','warn'].includes(old[j]?.state)?old[j].angle:Math.atan2(g.p.y-y,g.p.x-x);
   const facing=watching?(Math.cos(angle)>0?-1:1):(to>from?1:-1)*(lap?-1:1);
   return {x,y,dir:facing,look,state,walk:walking<1?1:0,style:j,
           radius:idx===0?574:525,angle};
 });
}
function hidden(p,a){
 return g.obstacles.some(o=>{
  if(o.kind==='drift'||o.kind==='lamp'||o.kind==='hoop')return false;
  let dx=(p.x-a.x)/(o.rx+5),dy=(p.y-a.y)/(o.ry+15);
  let bx=(o.x-a.x)/(o.rx+5),by=(o.y-a.y)/(o.ry+15);
  let s=clamp((bx*dx+by*dy)/(dx*dx+dy*dy),.09,1);
  return Math.hypot(dx*s-bx,dy*s-by)<1
 })
}
function sees(p,a){
 const d=dist(a,p);
 return d<a.radius&&((p.x-a.x)*Math.cos(a.angle)+(p.y-a.y)*Math.sin(a.angle)>d*Math.cos(.59)||d<26)&&!hidden(p,a);
}
// Companions react to the same committed glance and cover as the player.
// They stop on the yellow cue, before a moving snowman would be discovered.
function inSight(p){
 return g.people.some(a=>(a.state==='warn'||a.state==='watch')&&sees(p,a))
}
function particle(x,y,type){
 const many=type==='snow'?9:19;
 for(let k=0;k<many;k++)g.fx.push({x,y,vx:(Math.random()-.5)*188,vy:-Math.random()*156-30,life:1,size:2+Math.random()*4,type})
}
function ring(){
 if(tales.active||!g||mode!=='play'||$('bell').hidden||modal||g.cool>0||g.complete||g.caught)return;
 if(idx===9){Fair.aim(g);return}
 g.started=true;
 Foley.start();Foley.play('bell');g.ring=3.1;g.cool=9;g.eye=0;setupTip(idx===14&&g.items.some(f=>f.awake&&!f.done)?'叮铃！停下来，等伙伴跟上':'叮铃！趁现在溜走',1.8)
}
$('bell').onclick=ring;
const isDown=(a,b)=>keys.has(a)||keys.has(b);
function move(dt){
 const p=g.p;
 let dx=+isDown('KeyD','ArrowRight')-isDown('KeyA','ArrowLeft'),dy=+isDown('KeyS','ArrowDown')-isDown('KeyW','ArrowUp');
 if(pointer){
   const px=(pointer.x-left)/scale,py=(pointer.y-top)/scale;
   dx=px-p.x;dy=(py-p.y)/.84;
   if(Math.hypot(dx,dy)<(idx===6?14:9))dx=dy=0;
 }
 if(idx===9){dx=0;if(pointer&&Math.abs(dy)<10)dy=0}
 const length=Math.hypot(dx,dy),ice=idx===6&&Ch3.onIce(p.x,p.y),speed=ice?333:idx===9?271:idx===1?211:195;
 if(ice&&length&&!g.skating)Foley.play('slide');g.skating=ice&&!!length;
 if(length>0){dx/=length;dy/=length}
 const nx=p.x,ny=p.y;
 if(length){
   p.x=clamp(p.x+dx*dt*speed,42,1397);p.y=clamp(p.y+dy*dt*speed*.84,265,786);
   for(let o of g.obstacles){
     const rx=o.rx+20,ry=o.ry+9;
     const x=(p.x-o.x)/rx,y=(p.y-o.y)/ry,z=Math.hypot(x,y);
     if(z<1){
       if(Math.abs(y)>.39&&Math.abs(dx)>.55)p.y=o.y+Math.sign(y)*Math.sqrt(Math.max(0,1-x*x))*ry;
       else if(Math.abs(x)>.6&&Math.abs(dy)>.45)p.x=o.x+Math.sign(x)*Math.sqrt(Math.max(0,1-y*y))*rx;
       else{
         let s=Math.max(.001,z);p.x=o.x+x*rx/s;p.y=o.y+y*ry/s;
       }
     }
   }
   p.x=clamp(p.x,42,1397);p.y=clamp(p.y,256,787);
 }
 let d=Math.hypot(p.x-nx,p.y-ny),moving=d>dt*21;
 if(moving){
   g.moved=true;g.step+=d*.061;g.meters+=d;g.dir=Math.abs(dx)>.14?Math.sign(dx):g.dir;
   if(ice&&g.meters>=35)particle(p.x-g.dir*23,p.y,'snow');
   if(!g.track.length||dist(g.track[0],p)>5){
     g.track.unshift({...p,dir:g.dir});if(g.track.length>54)g.track.pop()
   }
   g.friends.forEach((f,k)=>{let a=g.track[12+12*k];if(a){f.x+=(a.x-f.x)*clamp(dt*12);f.y+=(a.y-f.y)*clamp(dt*12);f.dir=a.dir}});
   if(g.meters>35){
     g.meters%=35;Foley.play('step');g.trail.push({x:p.x-20*dx,y:p.y-dy*15+5*(g.trail.length%2?1:-1),a:Math.atan2(dy,dx),t:g.time});
   }
 }
 g.walk+=(+moving-g.walk)*clamp(dt*16);
 return moving
}
function tick(dt,wall){
 if(tales.active||modal||!g)return;
 if(g.complete){g.complete+=dt;if(g.complete>=(idx===14?2.95:1.42))finish();return}
 if(!g.started){
   if(!pointer&&!keys.size){$('tip').textContent=levels[idx].hint;$('tip').className='';return}
   g.started=true;
 }
 g.elapsed+=wall;clock();
 if(g.caught>0){
   g.caught=Math.max(0,g.caught-dt);
   if(g.caught<=0){Object.assign(g.p,g.spawn);g.grace=1.38;g.trail=[];g.track=[];g.friends.forEach((f,j)=>Object.assign(f,{x:g.p.x-31*(j+1),y:g.p.y+18}));g.walk=0;g.eye=0;resetInput();setupTip('再试一次，松开就能装静止',1.65)}
   return;
 }
 g.time+=dt;g.grace=Math.max(0,g.grace-dt);g.cool=Math.max(0,g.cool-dt);g.ring=Math.max(0,g.ring-dt);
 if(idx===9){
   $('bell').disabled=!!g.extra.ball;
   $('bell').querySelector('span').textContent=g.extra.ball?'…':''
 }else if(idx&&levels[idx].people.length){
  $('bell').disabled=g.cool>0;const sec=g.cool>0?Math.ceil(g.cool):'';if($('bell').firstElementChild.nextElementSibling.textContent!==String(sec))$('bell').querySelector('span').textContent=sec;
 }
 const moving=move(dt);setPeople();
 let watch=g.people.some(a=>a.state==='watch'&&sees(g.p,a)),warn=g.people.some(a=>a.state==='warn'&&sees(g.p,a));
 if((warn||watch)&&!moving&&!g.still)Foley.play('freeze');
 g.still=(watch||warn)&&!moving;
 g.eye=watch&&moving&&!g.grace?g.eye+dt:Math.max(0,g.eye-dt*3);
 if(g.eye>.27){
  tales.clear();g.caught=.96;g.found++;g.walk=0;resetInput();Foley.play('caught');
  $('tip').className='warn';$('tip').textContent='被发现了！回到落脚点';return;
 }
 let prompt='';
 if(watch&&!g.grace)prompt=moving?'快松手！':'嘘，保持静止…';
 else if(warn&&!g.grace)prompt='要回头了，松手！';
 else if(g.until>g.time)prompt=g.message;
 else if(idx>=9)prompt=Fair.hint(g,idx);
 else if(!g.moved)prompt=touch?'按住想去的方向移动，松手装静止':'方向键 / WASD 移动，松开装静止';
 else if(g.time<12&&idx===0)prompt='同学回头时松开，装作普通雪人';
 else if(idx>=3&&g.time<9)prompt=g.ready?levels[idx].finish:levels[idx].hint;
 else if((idx===1||idx===2)&&g.time<15)prompt=touch?'点一下右下角的铃，引开同学':'按空格摇铃，引开同学';
 if(idx>=3){
   if(g.ringing)g.ringing.age+=dt;
   if(g.flash>0)g.flash-=dt;
   if(!g.ready)(idx>=9?Fair:Stories).interact(g,idx,dt,moving,{goal,setupTip,particle,inSight});
 }else g.items.forEach((a,j)=>{
   if(a.done||dist(a,g.p)>(idx===2?78:idx===1?69:54))return;
   a.done=true;g.spawn={...g.p};particle(a.x,a.y-38,'leaf');
   if(idx===1)g.friends.push({...a,style:j+1,dir:1});
   Foley.play(idx===1?'friend':idx===2?'bell':'leaf');goal();
   setupTip(g.ready?levels[idx].finish:['又暖和了一点','伙伴跟上啦','路灯亮了'][idx],2)
 });
 const waiting=idx===14&&!moving&&g.items.some(f=>f.waiting);
 if(waiting)prompt=g.cool>0?'嘘，伙伴在等同学转身…':'嘘，伙伴停住了。摇铃能引开同学';
 $('tip').className=(warn||watch)&&!g.grace?'warn':'';
 if($('tip').textContent!==prompt)$('tip').textContent=prompt;
 if(idx>=9?Fair.finish(g,idx):dist(g.end,g.p)<76){
    if(g.ready){
     g.finalTime=tenths(g.elapsed);g.complete=.001;g.walk=0;g.still=false;resetInput();Foley.play('win');
     $('tip').textContent=levels[idx].win||['送你一片秋天！','一起冲线！','看镜头！'][idx];$('tip').className='';particle(g.p.x,g.p.y-70,'leaf')
    }else if(idx<9&&g.until<g.time)setupTip(levels[idx].hint,1.9)
 }
 tales.onStep(g,idx,dt,moving,waiting||!!((warn||watch)&&!g.grace));
 g.trail=g.trail.filter(v=>g.time-v.t<8);
}
function drawView(a){
 if(!['warn','watch'].includes(a.state))return;
 const alert=a.state==='watch',r=a.radius,col=alert?'#c75d40':'#e39b2e';
 c.save();c.translate(a.x,a.y);
 const p=c.createRadialGradient(0,0,0,0,0,r);
 p.addColorStop(0,col+'44');p.addColorStop(1,col+'14');
 c.fillStyle=p;c.strokeStyle=col+'c0';c.setLineDash([8,10]);c.lineWidth=2.3;
 c.beginPath();c.moveTo(0,0);
 // Clip the sight fan against the same ellipses used by the stealth test.
 for(let k=0;k<=88;k++){
   const theta=a.angle+(k/44-1)*.59,dx=Math.cos(theta),dy=Math.sin(theta);let reach=r;
   for(const o of g.obstacles){
     if(['drift','lamp','hoop'].includes(o.kind))continue;
     const u=dx/(o.rx+5),v=dy/(o.ry+15),bx=(o.x-a.x)/(o.rx+5),by=(o.y-a.y)/(o.ry+15);
     const d=u*u+v*v,m=u*bx+v*by,disc=m*m-d*(bx*bx+by*by-1);
     if(disc>0){const hit=(m-Math.sqrt(disc))/d;if(hit>0)reach=Math.min(reach,hit)}
   }
   c.lineTo(dx*reach,dy*reach)
 }
 c.closePath();c.fill();c.stroke();c.restore();
}
function drawStudent(a){
 let h=120+(a.y-220)*.078;
 Cast.student(c,a.x,a.y,h,{t,walk:a.walk,phase:g.time*7.7,dir:a.dir,style:a.style,look:a.look,back:a.state==='bell'||a.state==='warn'||a.state==='watch'});
 if(a.state==='clear')return;
 let x=a.x,y=a.y-h-27,alarm=a.state==='watch',k=a.state==='bell';
 blob(x,y,16,16,k?'#3b736f':alarm?'#b63e2e':'#e9a736');c.fillStyle='white';c.textAlign='center';c.font='bold 22px sans-serif';c.fillText(k?'♪':'!',x,y+8)
}
function signal(x,y){
 y+=Math.sin(t*4)*4;
 c.save();c.translate(x,y);c.lineJoin='round';c.beginPath();c.moveTo(-10,-5);c.lineTo(0,4);c.lineTo(10,-5);
 c.lineWidth=10;c.strokeStyle='#fffbef';c.stroke();c.lineWidth=5;c.strokeStyle='#c75237';c.stroke();c.restore()
}
function disk(x,y,text,fill='#423e49',radius=16){
 blob(x,y,radius+2.4,radius+2.4,'#fffaf1');blob(x,y,radius,radius,fill);
 c.fillStyle='#fffaf1';c.font='bold '+Math.round(radius*1.25)+'px sans-serif';
 c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y+.5);
 c.textBaseline='alphabetic'
}
function progress(a,x,y){
 if(!a.held||a.done)return;
 c.beginPath();c.arc(x,y,21,0,Math.PI*2);c.lineWidth=6;c.strokeStyle='#fffcf6';c.stroke();
 c.beginPath();c.arc(x,y,21,-Math.PI/2,Math.PI*2*a.held-Math.PI/2);c.lineWidth=5;c.strokeStyle='#38987e';c.stroke()
}
function drawStory(a,j){
 const {x,y,done}=a, bob=Math.sin(t*3+j)*4;
 switch(idx){
  case 3:
   if(!done){
    const dx=clamp((g.p.x-x)*.42,-24,24)*(a.held||0);
    Ch2.cat(c,x+dx,y,61,{dir:g.p.x<x?-1:1,t:t+j,walk:a.held ? .65 : 0});
    if(!a.held)signal(x,y-87);else progress(a,x,y-89)
   }
   break;
  case 4:
   if(!done&&g.book!==j){
    blob(x,y,29,7,'#858ba94d');Ch2.book(c,x,y-4+bob,43,Stories.colors[j],j);
    if(g.book==null)star(x+24,y-54+bob,1,'#e99727');
   }
   break;
  case 5:{
   const current=g.items.findIndex(o=>!o.done)===j;
   c.save();c.translate(x,y);
   if(g.ringing?.j===j&&g.ringing.age<.63)c.rotate(Math.sin(g.ringing.age*25)*(.63-g.ringing.age)*.16);
   Ch2.chime(c,0,0,80,Stories.colors[j]);c.restore();
   disk(x,y-116,done?'✓':String(j+1),done?'#378578':current?'#c65a39':'#655c67');
   if(current){disk(x+31,y-131+bob,'♪','#de9121',13);star(x-38,y-98+bob,1.25,'#efa92c')}
   break;
  }
  case 6:
   if(!done){blob(x,y,31,7,'#598db138');Ch3.crystal(c,x,y+bob,55,t+j);star(x+25,y-47+bob,.9,'#fff')}
   break;
  case 7:
   Ch3.camera(c,x-79,y-4,64,t);
   if(done){disk(x-79,y-115,'✓','#378578');break}
   if(!a.held)signal(x,y-49);else progress(a,x,y-137);
   break;
  case 8:{
   const lit=done||g.spark===j;
   if(g.spark!=null&&(g.spark^1)===j)signal(x,y-172);
   Ch3.lantern(c,x,y,72,lit,t);
   if(g.spark===j)disk(x,y-170,Math.ceil(g.wick).toString(),'#c44e38');
   if(!lit&&g.spark==null)star(x+21,y-98+bob,1.14,'#fff4b7');
   break;
  }
 }
}
function drawTarget(a,j){
 if(idx>=3){drawStory(a,j);return}
 if(a.done)return;
 let {x,y}=a,bob=Math.sin(t*3+j)*4;
 if(idx===1){
  Cast.snow(c,x,y,90,{t,dir:g.p.x<x?-1:1,style:j+1,wave:true});signal(x,y-115);return
 }
 if(idx===2){x-=30;y-=55}
 else blob(x,y,22,5,'#9da8bd70');
 blob(x,y-22+bob,26,26,'#fffaf3cf');
 Props.leaf(c,x,y-24+bob,39,-.28+.17*Math.sin(j+t*2));
 star(x+21,y-45+bob,.8+.2*Math.cos(t*4),'#df8a1c');star(x-24,y-29+bob,.55,'#e9ab3a')
}
function drawEnd(){
 const {x,y}=g.end;
 c.save();c.translate(x,y);c.lineCap='round';
 if(idx===0)Cast.snow(c,0,0,100,{t,dir:-1,style:1,wave:g.ready,happy:g.complete>0});
 if(idx===1){
  line(0,0,0,-112,'#4c4344',5);
  for(let u=0;u<5;u++)for(let v=0;v<3;v++){c.fillStyle=(u+v)%2?'#fdf7ea':'#b75342';c.fillRect(2+u*12,-111+v*12,12,12)}
  for(let j=0;j<5;j++)line(-8,10+j*18,27,10+j*18,'#c16655',7);
 }
 if(idx===2){
  blob(0,0,42,7,'#969bbb88');
  for(let k of [-1,0,1])line(0,-62,k*28,0,'#413d47',5);
  c.fillStyle='#423b40';c.fillRect(-26,-94,52,35);c.fillRect(-8,-101,17,8);
  blob(-3,-77,14,14,'#fff6e7');blob(-3,-77,10,10,'#444553');blob(-7,-80,3,3,'#b4d5de');blob(16,-87,3,3,'#f76c4a')
 }
 if(idx===3)Ch2.dish(c,0,0,92);
 if(idx===4){Cast.snow(c,0,0,96,{t,dir:-1,style:1,wave:g.ready});Ch2.book(c,-35,-31,25,'#ae453b',0)}
 if(idx===5)Cast.snow(c,0,0,97,{t,dir:1,style:2,wave:g.ready,happy:g.complete>0});
 if(idx===6)Ch3.arch(c,0,0,131,t);
 if(idx===7){Cast.snow(c,0,0,98,{t,dir:-1,style:2,wave:g.ready});Ch3.camera(c,-47,6,49,t)}
 if(idx===8)Ch3.gate(c,0,0,g.ready,t);
 if(g.ready&&!g.complete)signal(0,idx===3?-74:idx===8?-207:-145);c.restore()
}
function drawLamp(a){
 if(!a.light.done)return;
 let y=a.y-a.w*4.16;let grad=c.createRadialGradient(a.x,y,0,a.x,y,149);
 grad.addColorStop(0,'#fff3bbee');grad.addColorStop(.4,'#ffcd6e5c');grad.addColorStop(1,'#ffc67000');
 blob(a.x,y,149,149,grad);blob(a.x,y,12,15,'#fff5c2');blob(a.x,a.y,88,24,'#ffe6a944')
}
function drawGame(dt){
 const p=g.p;
 if(portrait){
  const focus=idx===9&&g.extra.ball?g.extra.ball.x:p.x;
  left=clamp(w*.5-focus*scale,w-1440*scale,0);
 }
 transform();c.fillStyle='#fcf6ed';c.fillRect(-2000,-2000,5440,4840);
 const bw=Math.max(2040,w/scale+90),bh=Math.max(1390,h/scale+90);
 if(!cache){
   const s=Math.min(1.8,scale*dpr);texture.width=bw*s;texture.height=bh*s;
   let b=texture.getContext('2d');b.setTransform(s,0,0,s,(bw-1440)*.5*s,(bh-840)*.5*s);school(b,idx);cache='game'
 }
 c.drawImage(texture,(1440-bw)*.5,(840-bh)*.5,bw,bh);
 for(let a of g.trail)Art.prints(c,a.x,a.y,a.a,.72,clamp(1-(g.time-a.t)/8));
 if(idx===8){
  c.save();
  for(let j=0;j<6;j+=2){
   const a=g.items[j],b=g.items[j+1],hot=g.spark!=null&&Math.floor(g.spark/2)===j/2;
   c.setLineDash(hot?[10,7]:[3,10]);c.lineDashOffset=-t*18;
   line(a.x,a.y,b.x,b.y,hot?'#ffd675':a.done?'#ffd783a3':'#fbebc167',hot?5:3)
  }
  c.restore()
 }
 if(idx===7)for(const a of g.items){
   if(a.done)continue;
   blob(a.x,a.y,77,43,'#fff8d985');
   c.beginPath();c.ellipse(a.x,a.y,77,43,0,0,Math.PI*2);c.lineWidth=3;c.strokeStyle='#eeaa41';c.stroke();
 }
 const celebrating=idx===14&&g.complete;
 if(!celebrating)g.people.forEach(drawView);
 if(pointer){
   const x=(pointer.x-left)/scale,y=(pointer.y-top)/scale;
   c.strokeStyle='#8a614778';c.lineWidth=2.4;c.beginPath();c.ellipse(x,y,15,9,0,0,7);c.stroke();
 }
 let things=g.obstacles.map(o=>[o.y,()=>{
  c.save();if(p.y<o.y&&Math.abs(p.x-o.x)<(o.kind==='tree'?o.w*.46:o.rx+26)&&o.y-p.y<o.w*(o.kind==='tree'?1.19:o.kind==='hoop'?2.18:o.kind==='lamp'?5:.72))c.globalAlpha=.38;
  Props.draw(c,o.kind,o.x,o.y,o.w,o.seed);
  if(o.light&&!o.light.done){c.fillStyle='#7a8496';const y=o.y-o.w*4.45;
    c.beginPath();c.moveTo(o.x-13,y);c.lineTo(o.x+13,y);c.lineTo(o.x+8,y+24);c.lineTo(o.x-8,y+24);c.fill()}
  c.restore()
 }]);
 if(idx===4)g.boxes.forEach((b,j)=>things.push([b.y,()=>{
   Ch2.box(c,b.x,b.y,76,Stories.colors[j],j);
   if(g.book===j)signal(b.x,b.y-118);
   if(g.items[j].done)disk(b.x,b.y-100,'✓','#378578',13)
 }]));
 if(idx>=9)FairArt.draw(c,g,idx,t,things,{signal,progress,star,disk,portrait,motion});
 else{
  g.items.forEach((a,i)=>things.push([a.y+1,()=>drawTarget(a,i)]));
  things.push([g.end.y,drawEnd]);
 }
 if(!celebrating)g.people.forEach(a=>things.push([a.y,()=>drawStudent(a)]));
 g.friends.forEach(f=>things.push([f.y,()=>f.cat?Ch2.cat(c,f.x,f.y,49,{t,dir:f.dir,walk:g.walk,happy:g.complete>0}):Cast.snow(c,f.x,f.y,82,{t,walk:g.walk,dir:f.dir,style:f.style,phase:g.step+f.style,freeze:+g.still,happy:!!g.complete})]));
 let hh=90+(p.y-260)*.055;
 things.push([p.y,()=>{
   c.save();
   if(g.caught){c.translate(p.x,p.y);c.rotate(Math.sin(g.caught*33)*.11);c.translate(-p.x,-p.y)}
   Cast.snow(c,p.x,p.y,hh,{t,dir:g.dir,phase:g.step,carry:idx<3&&g.items.some(a=>a.done),freeze:+g.still,walk:g.walk,happy:!!g.complete||g.holding,wave:g.complete>0||g.holding});
   if(idx===4&&g.book!=null)Ch2.book(c,p.x+g.dir*29,p.y-hh*.24,33,Stories.colors[g.book],g.book);
   if(idx===6){
    const side=p.x<220?-1:p.x>1210?1:g.dir,dx=-side*(86+10*Math.sin(t*3)),dy=-hh-53+Math.sin(t*3.2)*11;
    line(p.x-side*24,p.y-hh*.32,p.x+dx,p.y+dy-26,'#684939a6',1.7);
    Ch3.kite(c,p.x+dx,p.y+dy,57,t)
   }
   if(idx===8&&g.spark!=null){blob(p.x,p.y-hh-24,22,22,'#ffd37166');star(p.x,p.y-hh-24,1.3,'#ffcb49')}
   c.restore();
   if(g.caught){for(let k=0;k<3;k++)star(p.x+Math.cos(t*5+2*k)*27,p.y-hh-10+Math.sin(t*5+k*2)*7,.77,'#d48122')}
   if(!celebrating&&g.eye>0&&!g.caught){c.strokeStyle='#ad4332';c.lineWidth=5;c.beginPath();c.arc(p.x,p.y-46,58,-Math.PI/2,g.eye/.27*6.28-Math.PI/2);c.stroke()}
 }]);
 things.sort((a,b)=>a[0]-b[0]);for(let a of things)a[1]();
 if(idx===2){
   c.fillStyle='#26396154';c.fillRect(-2000,-2000,5440,4840);
   g.obstacles.filter(a=>a.light).forEach(drawLamp);
 }
 for(let a of g.fx){
   a.life-=dt*1.17;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=dt*338;
   c.globalAlpha=Math.max(a.life,0);
   if(a.type==='leaf')Props.leaf(c,a.x,a.y,a.size*2.5,a.vy*.019);else blob(a.x,a.y,a.size,a.size,'#fff')
 }
 c.globalAlpha=1;g.fx=g.fx.filter(a=>a.life>0);
 const viewL=-left/scale,viewR=(w-left)/scale;
 if(portrait&&!g.complete){
   const near=(idx>=9?Fair:Stories).targets(g,idx).sort((a,b)=>dist(p,a)-dist(p,b))[0];
   if(near&&(near.x<viewL+18||near.x>viewR-18)){
     let side=near.x<viewL?-1:1,xx=side<0?viewL+35:viewR-35;
     blob(xx,near.y,24,24,'#b7513c');line(xx-6*side,near.y-9,xx+6*side,near.y,'white',5);line(xx-6*side,near.y+9,xx+6*side,near.y,'white',5)
   }
 }
 if(idx===14&&g.complete)FairArt.finale(c,g,motion);
 if(idx===8&&g.complete&&motion)Ch3.fireworks(c,g.end.x,g.end.y,g.complete);
 if(g.flash>0){c.fillStyle='rgba(255,252,232,'+g.flash*2.2+')';c.fillRect(-2000,-2000,5440,4840)}
 if(g.complete>.96&&idx!==14&&motion){c.fillStyle='rgba(255,252,231,'+(.62*Math.sin(Math.PI*clamp((g.complete-.96)/.44)))+')';c.fillRect(-2000,-2000,5440,4840)}
}
function draw(now){
 const delta=Math.max(0,(now-raf)/1000),dt=Math.min(.30,delta);raf=now;
 if(tales.active){tales.paint(Math.min(delta,.35));requestAnimationFrame(draw);return}
 if(!modal)t+=dt;
 if(mode==='home')menuScene();else{
   // Keep each movement and line-of-sight check short even on slow displays.
   const count=Math.max(1,Math.ceil(dt/.06));
   for(let i=0;i<count&&!modal&&!tales.active;i++)tick(dt/count,delta/count);
   drawGame(modal?0:Math.min(dt,.08))
 }
 c.setTransform(dpr,0,0,dpr,0,0);
 if(motion)Art.flakes(c,t,w,h,Math.min(w/930+.24,1.25));
 requestAnimationFrame(draw)
}
canvas.onpointerdown=e=>{
 if(tales.active||mode!=='play'||modal||g.caught||pointer||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
};
canvas.onpointermove=e=>{if(pointer?.id===e.pointerId){pointer.x=e.clientX;pointer.y=e.clientY}};
canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=e=>{if(pointer?.id===e.pointerId)pointer=null};
canvas.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(tales.key(e))return;
 if(modal&&e.code==='Tab'){
   const list=[...$('panel').querySelectorAll('button:enabled,input:enabled')],i=list.indexOf(document.activeElement);
   list[(i+(e.shiftKey?-1:1)+list.length)%list.length].focus();e.preventDefault();return
 }
 if(e.code==='Escape'&&!e.repeat){
   if(modal){if(modal!=='win')close();else home()}else if(mode==='play')pause();return
 }
 if(modal)return;
 if(mode==='home'){if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'&&!e.repeat)$('start').click();return}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)ring();return}
 if(/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)){keys.add(e.code);e.preventDefault()}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{resetInput();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetInput();pause()}});
addEventListener('resize',resize);
updateSound();home();requestAnimationFrame(draw);
})();
