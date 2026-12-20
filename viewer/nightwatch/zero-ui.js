import {ZeroNight,roomEndings} from './zero-night.js';
import {contactSheet} from './zero-photos.js';
import {roomAudio} from './zero-sound.js';
import {previousDecision} from './zero-memory.js';
import stills from './zero-still.json';

const $=id=>document.getElementById(id);
const button=(id,key,title,hot=false)=>'<button type="button" id="z-'+id+'" data-action="'+id+'" class="'+(hot?'zPrimary':'')+'">'+
 (key?'<kbd>'+key+'</kbd>':'')+'<span>'+title+'</span></button>';
const stationNames={bed:'上铺',desk:'书桌',door:'房门',peephole:'猫眼'};
const sideName=s=>s<0?'左边':s>0?'右边':'门外';
const bit=s=>s===-1?1:s===1?2:0;
const text=(id,word)=>{const m=$(id);if(m.textContent!==word)m.textContent=word};
const change=(id,html)=>{
 const node=$(id);
 if(node._key===html)return;
 const focus=node.contains(document.activeElement)?document.activeElement.id:null;
 node._key=html;node.innerHTML=html;
 if(focus)$(focus)?.focus({preventScroll:true})
};
const on=(n,s)=>n&bit(s)?'✓ ':'';
const meter=n=>(n&1)+(n>>1);

export function objective(g){
 if(g.locked)return '';
 if(g.caller)return sideName(g.caller)+(g.early?'　/　我还没拨号':'　/　通话中');
 if(g.question!==null)return '';
 if(!g.inLens){
  if(g.spot==='door'&&g.ready)return '贴近猫眼，看清敲门的人';
  if(g.spot==='desk'&&!g.lamp)return '开灯，查 06 号借用单的归还时间';
  if(g.spot==='desk'&&!g.tape)return '查看撕下来的两条白胶带';
  if(g.spot==='desk'&&!g.ledger)return '查相机包旁边的借用单';
  if(g.prior&&g.spot==='desk'&&!g.turned)return g.handledPhoto?'翻过相纸，看看背面':'桌沿多了一张照片';
  if(g.prior&&g.spot==='bed'&&!g.readBed)return g.lamp?'上铺在说话。试试关灯':'靠近一点，听听是谁';
  if(!g.bed)return g.spot==='bed'?'听听上铺的声音':'检查林砚的上铺';
  if(!g.rattle&&!g.lamp&&g.spot==='bed')return '有人翻身。再听一遍。';
  if(!g.ledger)return '到书桌旁查相机包';
  return '门外有响动，去看看'
 }
 if(g.canReturnCall)return g.film?'两张都拍完了。回到现在':g.side?'回到两人同框，看看通话键':'电话里多了一个号码';
 if(g.film){
  if(!g.side)return '选一边，看三秒前的走廊';
  if(!(g.frame&bit(g.side)))return '按快门，留下这一侧的底片';
  if(g.canErase)return '留下这一格，或回到现在开门';
  if(g.canChoose&&g.frame!==3)return '已可开门。另一侧底片尚未核对';
  if(g.frame!==3)return '换到另一侧，或退回现在';
  return '回到现在，核对门外两个人'
 }
 if(g.canChoose&&g.frame!==3)return '已可开门。另一侧底片尚未核对';
 if(g.canChoose&&g.prior&&!g.turned)return '可以开门了。桌沿的相纸还没翻过';
 if(g.canChoose&&g.prior&&!g.readBed)return '可以开门了。上铺的声音还在';
 if(g.canChoose)return g.side?'为这一侧开门，或继续查证':'两个人都知道暗号。选一边。';
 if(!g.side)return '分别查看两人，核对袖口与来电';
 if(!(g.wrists&bit(g.side)))return '看清白胶带系在哪只手上';
 if(!(g.answers&bit(g.side)))return '拨号，听他把话说完';
 if(g.wrists!==3||g.answers!==3)return '换到另一侧，再查一次';
 return '倒回三秒，看看谁先到了门口'
}
function controls(g){
 if(g.locked||g.question!==null)return '';
 if(g.caller)return '<div class="zTasks">'+button('hang','T','挂断')+'</div>';
 if(g.inLens){
  const n=bit(g.side),checked=g.film?g.frame:g.wrists&g.answers;
  const top=button('back','Q','回屋')+button('left','1',on(checked,-1)+'左侧')+
     button('right','2',on(checked,1)+'右侧')+button('pair','3','两人');
  const see=n?button('use','E',g.film?(g.frame&n?'再拍':'留影'):(g.wrists&n?'再看袖口':'查袖口'),!(n&(g.film?g.frame:g.wrists))):g.film?'':button('replay','R','再听敲门声');
  const call=!n&&g.canReturnCall&&!g.film?button('call','T','回拨自己',true):n&&!g.film?button('call','T',g.answers&n?'重拨':'拨号',!!(g.wrists&n)&&!(g.answers&n)):'';
  const select=n&&g.canChoose&&!g.film?button('open','O','开门',true):
    g.canErase&&g.film&&n?button('erase','X','留下这格',true):'';
  const tape=button('film','M',g.film?'回到现在':'倒回三秒',g.answers===3&&g.wrists===3&&!g.frame);
  return '<div class="zPlaces">'+top+'</div><div class="zTasks">'+see+call+tape+select+'</div>'
 }
 const useful=g.spot==='bed'?'听上铺':g.spot==='desk'?(!g.tape?'看胶带':!g.ledger?'读借用单':'查相机包'):'看猫眼';
 const next=button('bed','1',(g.bed?'✓ ':'')+'上铺')+button('desk','2',(g.ledger?'✓ ':'')+'书桌')+button('door','3','房门');
 const aux=g.spot==='door'&&g.ready?button('replay','R','再听敲门声'):button('lamp','F',g.lamp?'关台灯':'开台灯');
 const photo=g.prior&&g.spot==='desk'&&g.lamp?button('photo','R','看照片',g.ledger&&!g.turned):'';
 return '<div class="zPlaces">'+next+'</div><div class="zTasks">'+aux+photo+button('use','E',useful,true)+'</div>'
}
function ledger(g){
 const rows=[
  ['上铺',g.readBed?'关灯后，我听见了自己在上一卷的声音。':g.rattle?'「拍门口的时候，给我留一格空的。」':g.bed?'床上没人。关掉台灯后，再靠近一点听。':'去上铺听听。'],
  ['腕口',g.tape?'出门前，我在林砚自己的左腕贴了两条白胶带。':'书桌上还剩两段胶带。'],
  ['借用单',g.ledger?'归还时间 04:12，比现在晚。相机还没回来。':'相机包旁边压着一张纸。'],
  ['门外',g.heard===g.knocks*2?'两边敲的都是 '+g.knocks+' 下。暗号已经不够用了。':'查完桌子和上铺，去门前听两侧的动静。']
 ];
 if(g.prior){
  rows.push(['相纸',g.turned?'两侧都拍下来。回到现在，让两个人同框，再拨自己的号码。':g.handledPhoto?'相纸背面有字。':'开灯看书桌边上。']);
  if(g.intercepted)rows.push(['来电','通话已经接通，手机上却没有拨出记录。']);
  if(!g.readBed)rows.push(['录音','先关台灯，再去听上铺。'])
 }
 if(g.inLens||g.answers||g.wrists){
  for(const sign of [-1,1]){
   const k=bit(sign),isLin=sign===g.trueSide;
   rows.push([sideName(sign),[g.wrists&k?(isLin?'左腕缠胶带':'右腕缠胶带'):'未看袖口',
   g.answers&k?'已接通':'未通话',g.frame&k?(isLin?'三秒前无人':'三秒前有人举机'):'未留影'].join('　·　')])
  }
 }
 return '<dl>'+rows.map(([title,s])=>'<div><dt>'+title+'</dt><dd>'+s+'</dd></div>').join('')+'</dl>'+
  '<details id="zLog"><summary>通讯记录　'+g.lines.length+' 条</summary>'+g.lines.map(m=>'<p><small>'+m.who+'</small>　'+m.s+'</p>').join('')+'</details>'
}
const shell=`<section id="ante" data-mode="intro">
 <div id="zLook" aria-label="拖动观察房间"></div>
 <header class="zHead">
  <div id="zTitle"><small id="zWatch">22:30　/　412</small><strong id="zSpot">上铺</strong></div>
  <div class="zHeadTools" id="zHeaderTools"></div>
 </header>
 <div id="zGoal" role="status"></div>
 <div id="zReadout"></div>
 <div id="zMonitor"><span id="zLeft"></span><b id="zPlay"></b><span id="zRight"></span></div>
 <div id="zCaption" aria-live="polite"><b id="zWho"></b><span id="zWord"></span></div>
 <footer id="zControls"></footer>
 <div id="zCard" hidden></div>
 </section>`;
function photoCard(g,reverse=false,late=false,enlarge=false){
 const side=g.prior?.side;
 const stamp=side===-1?'左侧':side===1?'右侧':'门内';
 if(reverse)return '<div id="zWriting"><small>412　/　'+stamp+'　·　底片 06</small>'+
  '<strong>我就在门里，谁拍了这张照片？</strong>'+
  '<span>先把两边都拍下来。放下相机，让他们站在一起，再拨我的号码。</span>'+
  '<b>牛牛　/　我的号码　·　尾号 0412</b></div>';
 return '<figure class="zStill"><img alt="门外的镜头拍到'+(late?'两个牛牛':'站在猫眼前的牛牛')+'" src="'+(late?stills.later:stills.front)+'">'+
  '<figcaption>'+(enlarge?'↗ 放大对照':'CAM 03　/　412')+'<span>22:30:0'+(late?'6':'3')+'</span></figcaption>'+
  (enlarge?'<button type="button" id="z-enlarge" aria-label="放大对照两张照片" data-action="enlarge"></button>':'')+'</figure>'
}
export function playRoom({overlay,prefs,history,last=null,record,exit,first}){
 let g=null,mode='intro',touch=null,old=null,held=new Set(),before=null;
 const sound=roomAudio(prefs),album=contactSheet();
 const rootInfo=()=>({prior:previousDecision(history,last),knocks:prefs.knocks,bond:prefs.promise.bond,reply:prefs.promise.reply,device:prefs.promise.device,
  signal:prefs.promise.signal,returned:prefs.returned,low:prefs.low,steady:prefs.steady});
 overlay('zero',shell);
 const host=$('ante'),stage=$('zLook'),card=$('zCard');
 $('panel').setAttribute('aria-label','第零夜 · 开机之前');
 const prompt=(kicker,title,body,actions)=>{
  card.hidden=false;
  change('zCard','<section class="zPage"><header><span>'+kicker+'</span><h2>'+title+'</h2></header>'+body+
   '<div class="zAnswers">'+actions+'</div></section>');
  card.scrollTop=0
 };
 function select(m){
  touch=null;held.clear();mode=m;host.dataset.mode=m;
  change('zHeaderTools',m==='play'?button('ledger','J','记录')+button('pause','P','暂停'):'');
  $('zControls').inert=m!=='play';
  if(m==='play'){card.hidden=true;change('zCard','');sound.set(true);return}
  if(m!=='question')sound.set(false);
  if(m==='intro'){
   prompt('第零夜　 /　 22:30　 ·　 412',g.prior?'门内来电':'开机之前',
    (g.prior?'<p>我是牛牛。刚才我明明已经'+['给林砚开了门','让他睡了下铺','留下了那格空镜','拨过自己的号码'][g.prior.id]+'。桌上的钟，又走回了十点半。</p>':'<p>我是电影社的场记。大家都叫我牛牛。</p>')+
    '<p>十分钟前，上铺的林砚把相机带去了广场。我在 412 等他，桌上的空相机包却传来一段敲门声。</p>'+
    '<p class="zFaint">'+(prefs.mobile?'点下方换位置，拖动观察。':'数字键换位置，拖动观察，E 检查。')+'需要线索时，打开记录。</p>',
    button('begin','↵',g.prior?'重听这一卷':'听听动静',true)+button('exit','','返回首页'))
  }else if(m==='pause'){
   prompt('412　/　暂停','门还关着吗',
    '<p>'+(g.locked?'暂停在这段录音。':objective(g))+'</p><p class="zFaint">房间里的时间已停。'+(prefs.mobile?'点按切换机位，拖动观察。':'拖动或用方向键观察，空格回正。P 暂停。')+'</p>',
    button('resume','P','继续',true)+(g.locked?'':button('ledger','J','记录'))+button('reset','','重新开始')+button('exit','','返回首页'))
  }else if(m==='restart'){
   prompt('重放　/　22:30','从头再看？','<p>本次还没完成的调查会重置。已经找到的结局和片头会留在图鉴里。</p>',
    button('fresh','','从上铺开始')+button('pause','','返回',true))
  }else if(m==='ledger'){
   prompt('场记　/　'+g.lines.length+' 条通讯','牛牛的记录',album.index(g.markedSide)+ledger(g),button('resume','J','继续调查',true)+button('pause','P','暂停菜单'))
  }else if(m==='photo'||m==='verso'){
   const back=m==='verso';
   if(g.ending===3){
    prompt('412　/　相隔三秒',back?'第二张':'第一张',photoCard(g,false,back),
     button('swap','E',back?'看第一张':'看第二张',true)+button('closeProof','Q','返回结局'));
    return
   }
   prompt('412　/　'+(back?'背面':'机外照片'),back?'我的笔迹':'快了三秒',photoCard(g,back),
    button('flip','E',back?'看正面':'翻到背面',true)+button('resume','Q','放回桌上'))
  }else if(m==='printLeft'||m==='printRight'){
   const side=m==='printLeft'?-1:1;
   prompt('412　／　门镜底片',sideName(side)+'的影像',album.inspect(side,g.markedSide),button('ledger','J','回到记录')+button('resume','','继续调查',true));
   album.bind()
  }else if(m==='question'){
   const s=g.question,x=s===0;
   if(s===4){
    prompt('412　/　通话记录','拨给自己？','<p>门外两个人的电话都挂断了。还有一个号码，尾号 0412。是我的。</p>',
     button('yes','↵','拨出',true)+button('no','Q','先等等'));
    return
   }
   prompt(x?'CAM 03　/　空镜':'412　/　门闩',x?'把这一格留下？':'给'+sideName(s)+'开门？',
    '<p>'+(x?'把空的走廊换进现实。这次，别让任何人跟着过来。':'门只能开一次。门闩落下后，另一边的人就留在外面了。')+'</p>',
    button('yes','↵',x?'留下空镜':'打开门',true)+button('no','Q','再看一眼'))
  }else if(m==='end'){
   const end=roomEndings[g.ending];
   const got=history.size;
   const bonus=g.ending===2&&g.returned===3?'<p class="zFaint">归还单背后，「收音人 林砚」被划掉了。下面是我的签名。那支笔我连碰都没碰。</p>':'';
   prompt('第零夜　/　结局　0'+(g.ending+1)+'　　'+got+' / '+roomEndings.length,end.title,
    (g.ending===3?photoCard(g,false,true,true):'')+'<p>'+end.body+'</p><blockquote>'+end.line+'</blockquote>'+bonus+
    '<p class="zFaint">已收录　'+roomEndings.map((f,i)=>history.has(i)?f.title:'？').join('　/　')+'</p>',
    button('reconsider','','回到开门前',true)+button('fresh','','重看这一夜')+button('first','','接着看第一夜')+button('exit','','返回首页'))
  }
 }
 function paint(){
  const lens=g.inLens,spoken=g.message&&g.elapsed<g.message.until;
  const stamp=g.film?'回放　−3 秒':'现在';
  host.dataset.spot=g.spot;host.dataset.phase=g.phase;
  const value=(name,v)=>{if(host.dataset[name]!==String(v))host.dataset[name]=String(v)};
  value('film',Number(g.film));value('side',g.side);value('caller',g.caller);
  value('handled',g.wrists);value('connected',g.answers);value('exposed',g.frame);
  value('found',Number(g.bed)+Number(g.tape)+Number(g.ledger));
  value('lamp',Number(g.lamp));value('heard',g.heard);
  value('early',Number(g.early));value('replay',Number(!!g.prior));value('answered',Number(g.intercepted));
  value('echo',Number(g.readBed));value('paper',Number(g.turned));value('previous',g.prior?.id??'');
  value('ending',g.ending??'');value('secret',Number(g.rattle));
  text('zSpot',lens?(g.film?'录像　/　':'猫眼　/　')+sideName(g.side):stationNames[g.spot]);
  text('zWatch','22:30　／　'+(g.film?'CAM 03':'412　 ·　 牛牛'));
  text('zGoal',objective(g));
  text('zReadout',lens?'袖口 '+meter(g.wrists)+'/2　通话 '+meter(g.answers)+'/2　底片 '+meter(g.frame)+'/2':
   '室内 '+(Number(g.bed)+Number(g.tape)+Number(g.ledger))+'/3　／　台灯'+(g.lamp?'亮':'灭'));
  const tap=!g.early&&(g.beats.length||g.beat>0);
  $('zMonitor').hidden=!(tap||g.inLens&&g.film||g.caller);
  text('zLeft',tap?'左　'+'●'.repeat(Math.min(g.knocks,g.heard)):'');
  text('zRight',tap?'●'.repeat(Math.max(0,g.heard-g.knocks))+'　右':'');
  text('zPlay',tap?'门外':g.early?'未拨出　/　已接通':g.caller?'通话　'+Math.max(0,Math.ceil(g.callUntil-g.elapsed))+' s':stamp);
  $('zCaption').hidden=!spoken;
  if(spoken){text('zWho',g.message.who);text('zWord',g.message.s)}
  const signature=[g.spot,g.lamp,g.bed,g.tape,g.ledger,g.wrists,g.answers,g.frame,g.caller,g.film,g.side,g.rattle,g.phase,g.question,g.turned,g.readBed,g.intercepted].join('.');
  if(signature!==old){
   old=signature;change('zControls',controls(g));
   for(const b of $('zControls').querySelectorAll('.zPlaces button')){
    const k=b.dataset.action,here=g.inLens?['left','pair','right'][g.side+1]:g.spot;
    b.setAttribute('aria-pressed',String(k===here))
   }
  }
 }
 function begin(intro=false,restore=null){
  sound.clear();before=null;
  if(!restore)album.reset();
  g=new ZeroNight(rootInfo());old=null;
  if(restore){
   Object.assign(g,restore);g.timer=0;g.events=[];g.question=null;
   g.say('我把门闩又推了回去。再看一眼。')
  }
  select(intro?'intro':'play');paint()
 }
 function action(cmd){
  if(cmd==='exit'||cmd==='first'){sound.set(false);mode='gone';exit();if(cmd==='first')first();return}
  if(g.ending===3){
   if(cmd==='enlarge'&&mode==='end'){select('verso');return}
   if(cmd==='swap'&&(mode==='photo'||mode==='verso')){select(mode==='photo'?'verso':'photo');return}
   if(cmd==='closeProof'){select('end');return}
  }
  if(cmd==='fresh'||cmd==='begin'){begin();return}
  if(cmd==='reconsider'&&before){begin(false,{...before,recalled:g.ending});return}
  if(cmd==='reset'){select('restart');return}
  if(mode==='play'&&cmd==='photo'){
   if(g.inspectPrint()){select('photo');paint()}
   return
  }
  if(cmd==='flip'&&(mode==='photo'||mode==='verso')){
   if(mode==='photo'){g.inspectPrint(true);select('verso')}
   else select('photo');
   paint();return
  }
  if(cmd==='resume'){select('play');return}
  if(cmd==='printLeft'||cmd==='printRight'){select(cmd);return}
  if(cmd==='ledger'||cmd==='pause'){
   if(g.locked&&cmd==='ledger')return;
   select(cmd);return
  }
  if(mode!=='play'&&mode!=='question')return;
  if(mode==='question'){
   if(cmd!=='yes'&&cmd!=='no')return;
   if(cmd==='yes'){
    const {trueSide,wrists,answers,frame,bed,tape,ledger,rattle,spot,side,lamp,elapsed,heard,lines}=g;
    before={trueSide,wrists,answers,frame,bed,tape,ledger,rattle,spot,side,lamp,elapsed,heard,
     prior:g.prior,handledPhoto:g.handledPhoto,turned:g.turned,readBed:g.readBed,intercepted:g.intercepted,markedSide:g.markedSide,phase:'compare',lines:lines.slice()}
   }
   select('play')
  }
  g.act(cmd);
  if(g.question!==null)select('question');
  if(cmd==='hang'||cmd==='back'||cmd==='call'&&!g.caller)sound.clear();
  paint()
 }
 host.onclick=e=>{
  const k=e.target.closest('button[data-action]')?.dataset.action;
  if(k)action(k)
 };
 function key(k,event){
  if(event?.target?.tagName==='BUTTON'&&['Enter','Space'].includes(k))return;
  if(mode==='end'&&g.ending===3&&k==='KeyE'){action('enlarge');return}
  if(mode==='photo'||mode==='verso'){
   if(g.ending===3){
    if(k==='Escape'||k==='KeyQ'||k==='KeyR')action('closeProof');
    if(k==='KeyE'||k==='Enter')action('swap');
    return
   }
   if(k==='Escape'||k==='KeyQ'||k==='KeyR')action('resume');
   if(k==='KeyE'||k==='Enter')action('flip');
   return
  }
  if(mode==='printLeft'||mode==='printRight'){
   if(k==='KeyJ'||k==='Escape'||k==='KeyQ')action('ledger');
   return
  }
  if(k==='Escape'||k==='KeyP'){
   if(mode==='question')action('no');
   else if(mode==='intro'||mode==='end')action('exit');
   else if(mode==='restart')select('pause');
   else action(mode==='play'?'pause':'resume');return
  }
  if(k==='KeyJ'&&(mode==='ledger'||mode==='play')){action(mode==='ledger'?'resume':'ledger');return}
  if(k==='Enter'){
   if(mode==='question')action('yes');
   else if(mode==='intro')action('begin');
   else if(mode==='pause')action('resume');
   else if(mode==='play')action('use');
   return
  }
  if(mode==='question'&&k==='KeyQ'){action('no');return}
  if(mode!=='play')return;
  if(k.startsWith('Arrow')){event?.preventDefault();held.add(k);return}
  if(k==='Space'){event?.preventDefault();action('center');return}
  const n=Number(k.at(-1));
  if(/^(Digit|Numpad)[123]$/.test(k)){
   action((g.inLens?['left','right','pair']:['bed','desk','door'])[n-1]);return
  }
  if(k==='KeyR'&&g.spot==='desk'&&g.prior){action('photo');return}
  const act={KeyF:'lamp',KeyE:'use',KeyM:'film',KeyQ:'back',KeyO:'open',KeyX:'erase',KeyR:'replay',KeyT:'call'}[k];
  if(act)action(act)
 }
 stage.onpointerdown=e=>{
  if(mode!=='play'||g.locked||!e.isPrimary)return;
  stage.setPointerCapture(e.pointerId);
  touch={x:e.clientX,y:e.clientY,rx:e.clientX,ry:e.clientY,id:e.pointerId}
 };
 stage.onpointermove=e=>{
  if(!touch||touch.id!==e.pointerId)return;
  const scale=(g.inLens?.35:1.55)*prefs.sens/Math.max(295,Math.min(innerWidth,innerHeight));
  g.aim(g.yaw-(e.clientX-touch.x)*scale,g.pitch-(e.clientY-touch.y)*scale);
  touch.x=e.clientX;touch.y=e.clientY
 };
 stage.onpointerup=e=>{
  if(touch&&touch.id===e.pointerId&&Math.hypot(touch.rx-e.clientX,touch.ry-e.clientY)<7&&g.inLens&&!g.film&&!g.caller){
   const u=e.clientX/innerWidth;
   action(u<.46?'left':u>.54?'right':'pair')
  }
  touch=null
 };
 stage.onlostpointercapture=stage.onpointercancel=()=>touch=null;
 function tick(dt){
  if(mode!=='play')return;
  const a=k=>Number(held.has('Arrow'+k));
  if(held.size)g.aim(g.yaw+dt*(a('Left')-a('Right'))*.68,g.pitch+dt*(a('Up')-a('Down'))*.52);
  g.tick(dt);
  for(const ev of g.events)if(ev.kind==='frame')album.request(ev);
  sound.update(g);paint();
  if(g.phase==='finish'){
   last={id:g.ending,side:g.ending<2?g.side:0};
   history.add(g.ending);record([...history],last);select('end')
  }
 }
 begin(true);
 return {get game(){return g},get moving(){return mode==='play'},key,tick,capture:album.capture,
  release:k=>held.delete(k),blur:()=>{if(mode==='play')select('pause')}}
}
