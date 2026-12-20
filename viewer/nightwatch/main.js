import {evidenceBook,frameIndex,unlockedFrames} from './screen-evidence.js';
import {playRoom} from './zero-ui.js';
import {logPanel} from './screen-log.js';
import {shutter} from './screen-shutter.js';
import {projector as projectorSpot} from './screen-night.js';
import {Presence,soundLabel} from './presence.js';
import {hearPresence} from './presence-stage.js';
import {Walkback,sampleAt} from './walkback-core.js';
import {rollViewer} from './walkback-panel.js';
import {movement} from './screen-move.js';
import {carryPanel} from './screen-carry.js';
import {lostMessages} from './screen-letters.js';
import {settingsPanel} from './screen-settings.js';
import {locationPanel} from './square-tour.js';
import {portraitPanel} from './cast-studio.js';
import {initLastHUD} from './last-hud.js';
import {registerTapes,Reel,reels,nightName} from './reels.js';
import {soundstage} from './soundstage.js';
import {EchoNight,dormEndings} from './echo.js';
import {invitation,echoPhone,audioCue,pressure,hallHUD} from './night2.js';
import {Roommate,unpackChoices,replyKey,greeting} from './phone-roommate.js';
import {playMessage,voicemailSound,localSpeech} from './phone-voice.js';
import {Thread,voiceSequence,chatPageSize} from './letters.js';
import {controls} from './look.js';
import {knock,sting,music,score,mix,roomTone} from './audio.js';
import {world} from './world.js';
import {enable,note,chime,buzz,step} from './audio.js';
import {Night,archive,clamp,distance,angle,endings} from './engine.js';
const $=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('js.v2.'+k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem('js.v2.'+k,JSON.stringify(v))}catch{}};
const unlockedIds=(name,n)=>{
 const ids=read(name,[]);
 return new Set(Array.isArray(ids)?ids.filter(i=>Number.isInteger(i)&&i>=0&&i<n):[])
};
const found=unlockedIds('found',archive.length),unlocked=unlockedIds('ends',endings.length);
const btn=(id,txt,primary=false)=>'<button id="'+id+'" class="'+(primary?'mainBtn':'other')+'">'+txt+'</button>';
const info='<p>WASD 行走，移动鼠标转身。Shift 奔跑，F 或左键切换手电，M 或右键抬起手机。手机内按 Tab 切换聊天与雷达，滚轮或上下键翻记录。Esc 暂停并放开鼠标。触屏可用方向键、拖动转头。</p><p>按 E 看木铎，按 1 对准观察点或前进方向，按 2 对准返回方向，再按 W 走到光圈内。方向键也能转头。</p>';
const rules='<p>无异常往前走，发现异常原路返回。连对两次，在圆场持续照住借脸人。连对五次后，按室友最初的暗号认门。每次走错都会让广场更暗，失误不会因答对而消除。</p><p>只看图鉴中的八种异常。脚步、树后的影子和伸向手电的手都不会改变答案。关灯可以甩掉那只手。抬起手机按 1 或 2 回复牛牛，出现声音留言后按 T 收听。触屏可直接点聊天里的选项。按 V 对准旧影，手电照住他后留意牛牛的消息。异闻图鉴可完整回放上次夜巡。靠近追踪者会消耗理智，低 SAN 会引发幻觉。第三次失误后，180 秒内穿过三道绿灯才能逃生。被抓到或超时就会永远留校。</p>';
const pad=x=>String(Math.floor(x)).padStart(2,'0');

function reportLoad(label,count=0,total=0){
 const bar=$('loadMeter');
 if(!bar)return;
 $('loadTitle').textContent=label;
 $('loadData').textContent=total?padLoad(count)+' / '+padLoad(total):'CAM 03';
 bar.classList.toggle('receiving',!total);
 if(total){bar.max=total;bar.value=count}
 else bar.removeAttribute('value');
 function padLoad(n){return String(n).padStart(3,'0')}
}
function nextPaint(){
 if(document.hidden)return Promise.resolve();
 return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
}
async function main(){
 performance.mark('reel-start');
 $('menu').inert=true;
 await nextPaint();
const {canvas,camera,draw,event,hunter,obstacles,trunks,still,quality,warmZero,warmFirst}=await world(read('quality','auto'),reportLoad);
performance.mark('reel-geometry');
const plaza=new Night(obstacles,found);
const friend=new Roommate(save),reader=localSpeech();
let receiver=null,listening=null,hasVoice=false;
const casebook=evidenceBook(read,save);
const memory=new Walkback(read,save);
const presence=new Presence(trunks),gentle=matchMedia('(prefers-reduced-motion: reduce)');
let game=plaza;
const secondEnds=unlockedIds('dormEnds',dormEndings.length),zeroEnds=unlockedIds('zeroEnds',4);
let zero=null;
const keys=movement();
const lensInput=shutter();
let voice=null,scrollDrift=0;
let menu=true,modal='',phone=false,intro=false,cut=null,drag=null,locked=false,rejected=false;
let t=0,last=0,warning='',caption='',ttl=0,nextBeat=0,steps=0,foeSteps=0,footToggle=0;
let volume=read('sound',true),sens=clamp(Number(read('sens',1))||1,.25,2.5),view={sway:0,level:0,walking:0,running:0,pace:0,lookX:0,lookY:0,goals:[]};
let look=controls(game,view);
let bgm=read('music',true);
const vol=k=>{const n=read(k,100);return Number.isFinite(n)?clamp(n,0,100):100};
let levelMain=vol('levelMain'),levelScore=vol('levelScore');
mix(levelMain/100,levelScore/100);music(bgm);
let steady=read('steady',matchMedia('(prefers-reduced-motion: reduce)').matches);
let largeText=read('largeText',false),cleanFilm=read('cleanFilm',false);
document.body.classList.toggle('cleanFilm',cleanFilm);
document.body.classList.toggle('largeText',largeText);
const mobile=navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('mobile',mobile);
const label=()=>volume?'声音　开':'声音　关';
const active=()=>!menu&&!modal&&!cut&&!scareTime;
// Two more tapes run on the same canvas, input and audio graph as the first pair.
const tapes=registerTapes(read,save,unlocked,secondEnds);
const deck=initLastHUD(useDeck);
function roomReady(){return unlockedFrames(tapes.recovered(),casebook.fragments).ready}
function startZero(){
 if(!roomReady())return;
 home();
 $('menu').hidden=true;
 const prefs={mobile,steady,low,sens,volume,volumeLevel:levelMain/100,
  knocks:read('knocks',tapes.opts(4,{},false).knocks),promise:unpackChoices(read(replyKey,0)),returned:casebook.returns};
 zero=playRoom({overlay,prefs,history:zeroEnds,last:read('zeroLast',null),
  record:(ids,last)=>{save('zeroEnds',ids);save('zeroLast',last)},
  exit:()=>{zero=null;view.zero=null;home();last=performance.now()},first:prologue});
 view.zero=zero.game;last=performance.now();
 const owner=zero;
 const pending=warmZero(()=>zero===owner);
 if(pending){
  const start=$('z-begin'),label=start.querySelector('span'),title=label.textContent;
  owner.preparing=true;
  start.disabled=true;start.setAttribute('aria-busy','true');label.textContent='正在装片…';
  pending.then(()=>{
   if(zero!==owner)return;
   owner.preparing=false;idleTick=-1;last=performance.now();
   start.disabled=false;start.removeAttribute('aria-busy');label.textContent=title
  }).catch(e=>{
   if(zero!==owner)return;
   console.error(e);label.textContent='装片失败，请返回首页重试'
  })
 }
}
$('nightZero').onclick=startZero;
const rewind=document.createElement('button');
rewind.id='traceKey';rewind.hidden=true;rewind.innerHTML='<b>V</b>回头看旧影';
$('hud').append(rewind);
rewind.onclick=watchEcho;
let reel=null,rightHeld=false,highlight=0;
const me=night=>nightName(night)+'　'+reels[night].title;
const menuLines=[
 ['00:13','等等。那上铺谁在翻身？'],
 ['00:14','林砚，别回头。走廊里有两个你。'],
 ['01:12','我在放映厅外面。别把里面那个我拍出来。'],
 ['04:12','这条拍完，咱俩去吃早饭。']
];
function menuLine(i){
 highlight=i;
 $('menuPlace').textContent=['海淀校区　/　京师广场','四楼走廊　/　412','电影社　/　旧放映厅','京师广场　/　原片'][i];
 document.documentElement.dataset.reel=String(i+1);
 for(const [k,b] of Array.from(document.querySelectorAll('#startPanel nav button')).entries())b.classList.toggle('selected',k===i);
 $('reelEcho').textContent=menuLines[i][1];$('echoStamp').textContent=menuLines[i][0]
}
for(const [i,b] of Array.from(document.querySelectorAll('#startPanel nav button')).entries()){
 b.addEventListener('mouseenter',()=>menuLine(i));b.addEventListener('focus',()=>menuLine(i))
}
$('nightThree').onclick=()=>loadReel(3);
$('nightFour').onclick=()=>loadReel(4);
function reelCounters(){
 for(const [id,n] of [['thirdCount',3],['fourthCount',4]]){
  const cp=tapes.load(n),node=$(id);
  const unlockedCount=tapes.count(n);
  node.textContent=unlockedCount.startsWith('0 ')?cp?'续玩':n===3?'新章':'终章':unlockedCount;
  node.classList.toggle('new',unlockedCount.startsWith('0 '))
 }
 menuLine(highlight)
}
function loadReel(night){
 highlight=night-1;home();
 const info=reels[night],cp=tapes.load(night);
 $('menu').hidden=true;
 const controls=mobile?'拖动画面转头，点「对准」找方向。举起摄影机，按「快门」交换框内的物件。':
  '空格对准，E 操作，F '+(night===3?'放映':'手电')+'。按住右键举机，松开收起，也可用 M 切换。';
 const intro='<section id="tape" class="tapeLate"><div class="cam"><span class="rec">CAM 03</span>'+nightName(night)+'　 /　'+info.time+'</div><h2>'+info.title+'</h2>'+
  info.intro.map((s,i)=>'<p>'+(i?s:tapes.lead(night,s))+'</p>').join('')+
  '<blockquote>'+info.quote+'<small>牛牛　/　412</small></blockquote><p class="cold">'+controls+'</p></section>';
 const resume=cp?'<p class="checkpoint" id="stamp"></p>'+btn('continueReel','接着上次放映　→',true):'';
 $('panel').dataset.tape=String(night);
 overlay('reelIntro',intro+resume+btn('beginReel',cp?'从本夜开头重播':info.start,!cp)+btn('done','返回首页'));
 if(cp){
  $('stamp').textContent='上次停在　'+String(cp.label||'最近一次保存').slice(0,35);
  $('continueReel').onclick=()=>startReel(night,true)
 }
 $('beginReel').onclick=()=>startReel(night,false);$('done').onclick=home;
 enable(volume);note(-583,.86,.14);note(71,1.13,.074,.18)
}
function startReel(night,resume){
 reset();phone=intro=false;page=0;offset=ttl=notify=steps=0;cut=scareTime=null;
 document.body.classList.remove('phoneUp','dorm');
 $('menu').hidden=$('hud').hidden=$('splat').hidden=$('cut').hidden=$('shock').hidden=true;
 hunter.root.visible=false;event(-1);
 const options=tapes.opts(night,{obstacles,low,mobile,...casebook.props(),promise:unpackChoices(read(replyKey,0))},resume);
 reel=new Reel(night,options,{
  record:casebook.record,checkpoint:tapes.checkpoint,focus:(target,pitch)=>look.focus(target,pitch),
  photo:still,finish:endReel,expose:deck.expose,scare:shock
 });
 thread=reel;game=reel.game;look=controls(game,view);
 Object.assign(view,{chapter:night,reel:game,card:reel.card,shots:0,capture:null,dorm:null,level:0,sway:0,walking:0,running:0,
  pace:0,goals:[],jump:0,phone:null,light:false,trial:false,echo:0,freeze:false,flushBirds:false,splatter:false,
  takePhoto:false,photo:null,serial:++serial,san:game.san});
 close();menu=false;lock();enable(volume);$('reel').hidden=false;
 reel.refresh();updateReelView(0);last=performance.now()
}
function restartReel(){if(reel)startReel(reel.night,true)}
function endReel(id,again=false){
 const n=reel.night,base=reel.info.endings[id];
 const early=n===3&&id===2&&!game.didKnock;
 const ending=early?{...base,body:game.exposures?'最后一张照片上，我还坐在第四排。一个人从画面边缘走进来，拿走了我手里的相机。':'我还没来得及拍第一张，银幕上的我就按下了快门。门外的人说了声谢谢，提着相机走了。'}:base;
 if(!again){
  tapes.register(n,id);
  reel.describe(ending.line,ending.who||'牛牛',id===3?'pin':'warn');
  if(n===4&&id===3)soundstage({name:'resolve'},low);
  else if(id===3)chime(175);else note(61,1.78,.134)
 }
 $('reel').hidden=true;$('hud').hidden=true;
 const cp=tapes.load(n),last=n===4&&id===3;
 overlay('end','<div class="cam">'+reel.info.title+'　 /　END　0'+(id+1)+'</div><h2 class="final-title">'+ending.title+'</h2>'+
  '<p>'+ending.body+'</p><p class="postscript">'+(ending.who||'牛牛')+'　/　'+ending.line+'</p>'+
  (last?'<p class="cam">四排十二座　 /　失联录像　 ·　四夜终</p>':'')+
  (roomReady()?btn('afterTape','第零夜　/　开机之前',true):'')+
  '<p class="gray">本夜结局　'+tapes.count(n)+'　 ·　取景 '+reel.shots+' 张　 ·　SAN '+Math.round(game.san)+'</p>'+
  (n===3?btn('nextReel',me(4)+'　→',true):'')+
  (cp?btn('retryReel','从最近保存处重试',n===4):'')+btn('againReel','重播'+nightName(n),!cp&&n===4)+
  btn('transcript','回看通讯与照片　'+reel.all.length+' 条')+btn('records','异闻图鉴')+btn('home','返回首页'));
 if(n===3)$('nextReel').onclick=()=>loadReel(4);
 if($('afterTape'))$('afterTape').onclick=startZero;
 if(cp)$('retryReel').onclick=restartReel;
 $('againReel').onclick=()=>startReel(n,false);
 $('transcript').onclick=()=>records(()=>endReel(id,true));
 $('records').onclick=()=>archivePanel(()=>endReel(id,true));$('home').onclick=home
}
function useDeck(act){
 if(!reel||!active())return;
 if(act==='pause'){pause();return}
 game.autoAim=look.turning&&game.phase==='choice';
 if(lensInput.defer(game,act))return;
 reel.act(act);
 if(active()){
  view.card=reel.card;view.shots=reel.shots;
  deck.update(reel,camera,locked)
 }
}
function updateReelView(dt){
 const g=game,h=reel.card,stress=reel.stress;
 view.shots=reel.shots;view.card=h;view.light=!!g.lamp;view.switchOn=!!g.lamp;
 view.time=h.clock||reel.info.time;
 view.elapsed=g.elapsed;view.san=g.san;view.sway=low?stress*.2:stress;
 view.pace+=g.moved||0;
 view.walking+=(Number(g.moved>.001)-view.walking)*Math.min(1,dt*10);
 view.running+=(Number(!!g.running)-view.running)*Math.min(1,dt*10);
 view.lookX=clamp(view.lookX,-2,2)*Math.exp(-dt*8);view.lookY=clamp(view.lookY,-2,2)*Math.exp(-dt*8);
 if(view.pace>steps+1.33){steps=view.pace;step(footToggle++%2,locationSound(),g.running)}
 const sway=h.cinematic||low||steady?0:1;
 const bob=(Math.sin(g.elapsed*1.48)*.006+view.walking*.027*Math.sin(view.pace*4.5))*sway;
 camera.position.set(g.player.x,g.height+bob,g.player.z);
 camera.rotation.set(g.pitch,g.yaw,sway*(.004*Math.sin(view.pace*2.2)*view.walking+.006*stress*Math.sin(g.elapsed*7)),'YXZ');
 $('air').style.setProperty('--fear',(.43*view.sway).toFixed(3));
 $('air').style.setProperty('--grain',(.038+.067*view.sway).toFixed(3));
 score(g.dawn>.22?0:Math.floor(stress*2.7),g.dawn>.22?0:stress,g.dawn>.22?5:reel.night);
 deck.update(reel,camera,locked)
}
function tickReel(dt,axis){
 const g=game;g.low=low;
 if(g.locked)look.cancel();
 else{
  if(axis('ArrowLeft','ArrowRight')||axis('ArrowUp','ArrowDown'))look.cancel();
  look.tick(dt);g.yaw+=axis('ArrowLeft','ArrowRight')*dt*1.78;
  g.pitch=clamp(g.pitch+axis('ArrowUp','ArrowDown')*dt*1.44,-1.44,1.44)
 }
 g.autoAim=look.turning&&g.phase==='choice';
 const f=look.turning?0:axis('KeyW','KeyS'),r=look.turning?0:axis('KeyD','KeyA'),a=g.yaw;
 g.tick(dt,r*Math.cos(a)-f*Math.sin(a),-f*Math.cos(a)-r*Math.sin(a),keys.has('ShiftLeft')||keys.has('ShiftRight'));
 reel.refresh();
 if(active())updateReelView(dt)
}
function sound(){
 volume=!volume;enable(volume&&modal!=='pause');save('sound',volume);if(volume)note(390);
 $('sound').textContent=label();if($('audio'))$('audio').textContent=label()
}
$('sound').textContent=label();$('sound').onclick=sound;
function reset(){stopMessage();lensInput.clear();voice=null;scrollDrift=0;rightHeld=false;look.cancel();keys.clear();drag=null;view.lookX=view.lookY=0}
function unlock(){if(document.pointerLockElement===canvas)document.exitPointerLock()}
function feedback(text,seconds=3){ttl=seconds;caption=text}
function refused(){
 if(locked||menu||modal)return;
 rejected=true;
 if(reel)reel.tip={s:'拖动转头，或按方向键。空格自动对准。',until:game.elapsed+4};
 feedback('未锁定鼠标 · 点击画面重试，或按住拖动转头',5)
}
function lock(){
 if(mobile||locked||menu||modal)return;
 if(navigator.webdriver&&!window.__nwTestSurface?.check?.()){refused();return}
 if(!canvas.requestPointerLock){refused();return}
 try{const task=canvas.requestPointerLock();task?.catch(refused)}catch{refused()}
}
document.addEventListener('pointerlockchange',()=>{
 const before=locked;locked=document.pointerLockElement===canvas;
 drag=null;look.capture(performance.now());
 if(locked){rejected=false;if(modal||menu)unlock()}
 else if(before&&!modal&&!menu)pause();
});
document.addEventListener('pointerlockerror',refused);
function overlay(id,html){
 reset();modal=id;$('modal').dataset.panel=id;
 if(id==='reelIntro')document.documentElement.dataset.reel=String($('panel').dataset.tape||'3');
 else if(id==='intro2')document.documentElement.dataset.reel='2';
 else if(id==='prologue')document.documentElement.dataset.reel='1';
 unlock();$('modal').hidden=false;$('panel').innerHTML=html;$('panel').scrollTop=0;
 for(const k of ['menu','hud','reel'])$(k).inert=true;
 const dialog=$('panel');
 dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
 dialog.setAttribute('aria-label',dialog.querySelector('h2')?.textContent||'电影社档案')
}
function close(){
 modal='';reset();for(const k of ['menu','hud','reel'])$(k).inert=false;
 $('modal').hidden=true;$('panel').innerHTML='';document.activeElement?.blur()
}
function archivePanel(back){
 const saved=tapes.recovered();
 const collected=unlockedFrames(saved,casebook.fragments);
 const entries=archive.map(([name,desc],i)=>'<div class="record"><span class="red cam">'+pad(i+1)+'</span>　'+(found.has(i)?name+'<small>'+desc+'</small>':'未收录')+'</div>').join('');
 overlay('archive','<div class="cam">ARCHIVE　/　'+found.size+' OF 8</div><h2>异闻图鉴</h2>'+btn('missingFilm','开机以前　/　片头 '+collected.total+' / 6')+(menu&&memory.last?btn('playLast','上一次夜巡　/　旧带回放'):'')+(menu?btn('testCostume','电影社　/　人物试镜')+btn('locations','京师广场　/　取景手册'):'')+'<div class="caseRow">'+btn('unsent','牛牛的草稿箱　'+saved.flat().length+' / 15')+(menu?btn('transfer','转移存档'):'')+'</div>'+entries+'<p>结局　'+endings.map((e,i)=>unlocked.has(i)?e:'？').join('　/　')+'</p>'+'<p>四楼回声　'+dormEndings.map((e,i)=>secondEnds.has(i)?e:'？').join('　/　')+'</p>'+tapes.archive()+btn('done','返回',true));
 $('missingFilm').onclick=()=>frameIndex(overlay,casebook,saved,()=>archivePanel(back),startZero,zeroEnds);
 $('unsent').onclick=()=>lostMessages(overlay,saved,()=>archivePanel(back));
 if(menu)$('transfer').onclick=()=>carryPanel(overlay,()=>archivePanel(back));
 if($('playLast'))$('playLast').onclick=()=>{
  $('menu').hidden=true;
  view.tour=rollViewer(overlay,memory,()=>{
   view.tour=null;$('menu').hidden=false;draw(t,true,false,view,0);archivePanel(back)
  })
 };
 if(menu)$('locations').onclick=()=>{
  $('menu').hidden=true;
  view.tour=locationPanel(overlay,()=>{
   view.tour=null;$('menu').hidden=false;draw(t,true,false,view,0);archivePanel(back)
  })
 };
 if(menu)$('testCostume').onclick=()=>{
  $('menu').hidden=true;
  view.portrait=portraitPanel(overlay,()=>{
   view.portrait=null;$('menu').hidden=false;
   draw(t,true,false,view,0);archivePanel(back)
  },!tapes.count(4).startsWith('0 '),name=>{
   if(name==='off'){enable(false);return}
   if(!document.hidden){
    enable(volume);soundstage({name,count:read('knocks',2)===3?3:2},low)
   }
  })
 };
 $('done').onclick=back
}
function settings(){
 const hold=!menu,night=reel?.night||(view.dorm?2:1);
 const goal=reel?.card?.goal||(intro?'看看手机上的第一条消息。':$('goal').textContent);
 const hint=reel?.card?.hint||(phone?(mobile?'点「收起」回到现场。':'按 M 收起手机。'):'');
 settingsPanel({
  hold,night,goal,hint,retry:!!(reel&&tapes.load(night)),sens,phone,mobile,
  primary:btn,overlay,info,rules,quality,save,resume,done:close,
  history:()=>records(settings),restart:restartReel,quit:home,
  levelMain,levelScore,
  onMix:(m,v)=>{levelMain=m;levelScore=v;save('levelMain',m);save('levelScore',v);mix(m/100,v/100)},
  onSense:value=>{sens=value;save('sens',value)},
  switches:[
   ['audio',()=>['声音',volume?'开':'关',volume],sound],
   ['music',()=>['配乐',bgm?'开':'关',bgm],()=>{bgm=!bgm;music(bgm);save('music',bgm)}],
   ['soft',()=>['突脸强度',low?'低':'标准',low],()=>{low=!low;save('soft',low)}],
   ['steady',()=>['镜头晃动',steady?'关闭':'自然',!steady],()=>{steady=!steady;save('steady',steady)}],
   ['subtitle',()=>['字幕',largeText?'大字':'标准',largeText],()=>{largeText=!largeText;save('largeText',largeText);document.body.classList.toggle('largeText',largeText)}],
   ['grain',()=>['胶片噪点',cleanFilm?'关':'开',!cleanFilm],()=>{cleanFilm=!cleanFilm;save('cleanFilm',cleanFilm);document.body.classList.toggle('cleanFilm',cleanFilm)}]
  ]
 })
}
function pause(){
 if(!menu&&!modal){
  lensInput.clear();
  if(rightHeld&&reel&&game.film)useDeck('lower');
  if(modal)return;
  quality.suspend();
  settings();enable(false)
 }
}
function resume(){close();lock();enable(volume);last=performance.now()}
$('book').onclick=()=>archivePanel(close);$('help').onclick=settings;
// Link directly to the programme without forcing returning players through it.
function filmInfo(){
 if(!menu||modal||zero||!$('loading').hidden)return;
 overlay('filmInfo',$('filmInfo').innerHTML);
 const panel=$('panel');
 const route=(enter=false)=>{
  if(location.hash==='#intro'){
   try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
  }
  close();
  if(enter)prologue();
  else $('introduction').focus({preventScroll:true})
 };
 $('done').onclick=()=>route();
 $('filmStart').onclick=()=>route(true);
 panel.querySelector('.billScroll').focus({preventScroll:true})
}
$('introduction').onclick=()=>{
 try{history.replaceState(history.state,'','#intro')}catch{}
 filmInfo()
};
window.addEventListener('hashchange',()=>{
 if(location.hash==='#intro')filmInfo();
 else if(modal==='filmInfo')$('done').click()
});
$('about').onclick=()=>{
 overlay('about','<div class="cam">JINGSHI　/　VOL. 01</div><h2>失联录像</h2><p>四排十二座　v'+document.documentElement.dataset.version+'<br>木铎无声 / 四楼回声 / 画外人 / 最后一条<br>隐藏片头 · 开机之前<br>虚构故事，与现实中的校园事件无关。</p><p>场景改编自 Xiang-Sanshan 的 <a target="_blank" rel="noopener" href="https://github.com/Xiang-Sanshan/bnu-jingshi-blender/tree/v2.0.0">《风过木铎》与《木铎金声 · 京师广场》v2</a>，经 gdl1605/BNU 转制。可授权部分沿用 <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。雕塑、标志等第三方权利见原作许可。</p><p>宿舍走廊、寝室、放映厅、人物和情节均为虚构。本作重新处理模型、材质与灯光，自制角色、手套和道具。配乐为原创。鸦鸣采自 G McGrane 的 <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:American_Crow.ogg">American Crow</a>（公有领域，剪辑、变调）。照片取自游戏内虚拟场景，未调用设备摄像头。</p><p class="gray">Three.js · meshoptimizer　/　MIT<br>题字使用 Ma Shan Zheng 的网页子集，作者为 The Ma Shan Zheng Project Authors，SIL OFL 1.1 许可随游戏附带。<br>图鉴、结局与偏好保存在本浏览器。</p>'+btn('done','返回',true));
 $('done').onclick=close
};
function home(){
 if(!menu&&game===plaza&&!reel)memory.finish(game,phone);
 view.presence=null;delete $('hud').dataset.ambient;
 view.past=null;rewind.hidden=true;
 reel=null;view.reel=null;view.chapter=0;view.card=null;view.capture=null;view.shots=0;view.echo=0;view.trial=false;
 $('reel').hidden=true;reelCounters();
 view.dorm=null;view.phone=null;thread=null;game=plaza;look=controls(game,view);
 document.body.classList.remove('dorm');$('echoDeck').hidden=$('touchListen').hidden=$('rewind').hidden=true;
 $('shutter').hidden=$('frameTarget').hidden=$('flashPhoto').hidden=true;
 $('firstCount').textContent=unlocked.size?unlocked.size+' / '+endings.length:'';
 $('secondCount').textContent=secondEnds.size?secondEnds.size+' / '+dormEndings.length:'';
 for(const key of ['phase','stage','near','look','copies','shot','page','correspondence'])delete $('hud').dataset[key];
 menu=true;scareTime=null;$('shock').hidden=true;$('splat').hidden=true;view.jump=0;view.flushBirds=false;close();unlock();enable(false);cut=null;phone=intro=false;
 $('menu').hidden=false;$('hud').hidden=true;$('cut').hidden=true;
 $('tally').textContent=found.size+' / 8';
 $('nightZero').hidden=!roomReady();$('mainReels').hidden=roomReady();
 $('nightZero').textContent='00　开机之前'+(zeroEnds.size?'　'+zeroEnds.size+'/4':'');
 document.body.classList.remove('phoneUp');
 hunter.root.visible=false;event(-1);view.goals=[];view.sway=0;
 $('air').style.setProperty('--fear',0);$('air').style.setProperty('--grain',.047)
}
function clock(){return '00:'+pad(13+game.round*2)}
let thread,page=0,offset=0,serial=0,notify=0,birdDue=false,panicSeen=0,echoNoteUntil=0,scareTime=null;
let low=read('soft',false),drops=0;
function records(back){
 logPanel(overlay,thread.all,reel?.night||(view.dorm?2:1),back)
}
function preview(m){
 if(!m||phone)return;
 if(m.type==='blocked')return;
 notify=3.5; $('sender').textContent=m.who+(m.type==='fake'?'  ·  其他设备':'  ·  412')+'    '+m.time;
 $('excerpt').textContent=m.s;
 $('notice').hidden=false;
 buzz()
}
function showPage(v){
 stopMessage();voice=null;scrollDrift=0;page=v;offset=0;
 if(page===1)thread.unread=0;
 note(330,.095,.038)
}
function stopMessage(){
 receiver=null;listening=null;reader.clear()
}
function voicemail(){
 if(!active()||!phone||page!==1||game!==plaza||!friend.audioReady||offset)return;
 if(receiver){stopMessage();return}
 voice=null;offset=0;
 receiver=playMessage(friend.promise);
 hasVoice=volume&&levelMain>0&&reader.available()
}
function answerFriend(choice){
 if(!active()||!phone||page!==1||game!==plaza||receiver||offset)return;
 if(!friend.decide(choice,game,thread,clock()))return;
 voice=null;offset=0;thread.unread=0;
 note(501,.08,.048);note(705,.102,.038,.069)
}
function voiceBeat(id,s,shade){
 if(id!=='voice'){voicemailSound(note,id);return}
 if(hasVoice)hasVoice=reader.speak(s,volume?levelMain/100:0,shade);
 if(shade===2)friend.crossed=true;
 if(!friend.visited.has('voice'+s)){
  friend.visited.add('voice'+s);
  thread.add(shade===2?'我':'牛牛','〔留言〕'+s,clock(),shade===2?'fake':'voice')
 }
}
function repeatSignal(){
 if(!active()||!phone||page===2)return;
 stopMessage();voice=voice?null:voiceSequence(game)
}
function signalPulse(){
 note(-682,.11,.42,0,-.07);note(174,.16,.13,.004,-.07);note(92,.19,.068)
}
function changePage(){
 if(!phone||!active())return;
 showPage(view.dorm&&game.canFilm?(page+2)%3:1-page)
}
function focusPhoto(){
 if(!active()||!view.dorm||!game.canFilm)return;
 const {goal,pitch}=game.shotInfo;
 look.focus(goal,pitch)
}
function takePicture(){
 if(!active()||page!==2||!phone||!view.dorm||!game.canFilm)return;
 if(!game.plate)return;
 const m=game.capture();
 if(m){
  m.still=game.plate.toDataURL('image/jpeg',.87);
  game.plate=null
 }
}
function startChase(){
 if(!active()||!view.dorm||game.phase!=='rewind')return;
 reset();game.beginChase();$('rewind').hidden=true;last=performance.now()
}
function scroll(delta){
 if(!phone||page!==1)return;
 if(receiver)stopMessage();
 offset=clamp(offset+delta,0,Math.max(0,thread.all.length-chatPageSize(largeText)))
}
canvas.addEventListener('wheel',e=>{if(active()&&phone){e.preventDefault();scroll(e.deltaY<0?2:-2)}},{passive:false});
function message(dt){
 if(receiver){
  listening=receiver.step(dt,voiceBeat);
  if(!listening)stopMessage()
 }
 const data=phoneContents();
 data.clip=voice?.advance(dt,signalPulse);
 if(!data.clip)voice=null;
 data.large=largeText;data.mobile=mobile;
 $('repeatSignal').hidden=page===2;
 text('repeatSignal',voice?'停止':'重听');
 if(page===1){
  $('older').disabled=offset>=thread.all.length-chatPageSize(largeText);
  $('newer').disabled=offset===0
 }
 return data
}
function phoneContents(){
 if(view.dorm){
  const data=echoPhone(game,page,offset,mobile);
  if(data.film)data.plate=game.plate??=document.createElement('canvas');
  return data
 }
 const g=game,base={time:clock(),percent:Math.max(1,17-g.round)};
 if(page===1){
  const offer=offset||listening?null:friend.card,replay=!offset&&friend.audioReady;
  return {...base,history:thread.all,word:thread.word,offset,rev:thread.changed,
   offer,replay,crossed:friend.crossed,localVoice:hasVoice,recording:listening,interaction:friend.revision+'.'+Number(replay)}
 }
 if(intro||!g.haunted)return {...base,tag:'夜间留校管理群（13）',heading:'夜巡守则',lines:[
 '先走进光圈，记住广场。','一座木铎，拱梁朝下。','月亮银白，路灯暖黄。','台边没有站成一排的人。','','!正常往前，异常返回。','连对五次，到圆场认门。','脚印和乌鸦不算异闻。','','!留意室友的消息。',mobile?'点「聊天」看暗号。':'按 Tab 看聊天。',mobile?'点「收起」回到广场。':'按 M 收起手机。']};
 const radar={x:g.player.x,z:g.player.z,fx:g.foe.x,fz:g.foe.z,yaw:g.yaw};
 if(g.level===2&&view.photo&&!g.inTrial)return {...base,tag:'附件  /  未登记设备',heading:'这是谁拍的？',photo:view.photo,lines:['我就在你身后。','!抬头。'],radar};
 return {...base,tag:'异常定位  /  信号微弱',heading:g.phase==='escape'?'应急供电':g.inTrial?'来自上铺':'附近有两台设备',lines:g.level===3?
 ['三分钟内穿过三道绿灯。','每过一盏，手电会补电。','!用手电逼停它，转身跑。']:
 ['红点是跟着你的东西。','把光对准它，慢慢后退。','!打开手机时它也能移动。',mobile?'点「聊天」看他的消息。':'按 Tab 看室友的消息。'],radar}
}
function togglePhone(){
 if(!active()||view.dorm&&game.sealed)return;
 phone=!phone;intro=false;if(game===plaza)memory.edge(game,phone);reset();document.body.classList.toggle('phoneUp',phone);
 if(phone){showPage(view.dorm&&game.canFilm?2:1);buzz();notify=0;$('notice').hidden=true}else note(-1200,.105,.19);
 if(!phone&&game.training&&game.phase==='look')feedback('走进观察光圈，记住木铎和周围的样子。',3)
}
function shock(fn){
 reset();phone=intro=false;document.body.classList.remove('phoneUp');
 $('notice').hidden=true;notify=0;
 const length=low?.38:.88;
 if(!low)sting();else note(76,.34,.16);
 scareTime={fn,length,elapsed:0};
 $('hud').hidden=true;$('shock').hidden=false;if(reel)$('reel').hidden=true;
 $('shock').classList.toggle('soft',low)
}
function watchEcho(){
 if(!active()||phone||game!==plaza||!memory.clip||!view.past||view.past.opacity<.15)return;
 const s=sampleAt(memory.clip,view.past.time+240);
 look.focus(s,Math.atan2(-.42,Math.max(1,distance(game.player,s))));
 feedback('那道青色的人影不算异闻。用光照住他。',2.6)
}
function echoSignal(kind,s){
 if(kind==='switch'){
  const side=Math.sin(game.yaw-angle(game.player,s));
  note(-1580,.092,.128,0,side);note(243,.07,.021,.03,side);return
 }
 if(kind==='notice'){
  if(!ttl)feedback('路上多了一道青色的影子。他不算异闻。',2.7);
  return
 }
 if(kind==='recognised'){
  const line=thread.add('牛牛',memory.message,thread.pending[0]?.args[2]||clock());
  thread.unread++;preview(line);
  echoNoteUntil=game.elapsed+4.5;
  notify=4.5;
  if(!game.haunted||game.distance>10)feedback('光里的那个人，走过你上一趟的路。',3.5);
  note(211,.63,.058);note(206,.83,.033,.09,-.6)
 }
}
function resetRound(){
 reset();echoNoteUntil=0;friend.start(thread);memory.begin(game);presence.begin(game);view.presence=null;view.past=null;rewind.hidden=true;
 event(game.id);phone=intro=false;view.goals=game.goals;view.level=game.level;
 document.body.classList.remove('phoneUp');hunter.root.visible=game.haunted;
 nextBeat=t+1.1;foeSteps=0;view.walking=view.pace=view.running=0;steps=0;ttl=0;
 view.flushBirds=false;view.splatter=false;$('splat').hidden=true;view.serial=++serial;view.jump=0;view.trial=game.inTrial;
 view.takePhoto=game.level===2&&!game.inTrial;
 birdDue=!game.training&&(!game.inTrial&&(game.level>0||game.streak>0||game.round===1));
 view.echo=!memory.clip&&game.streak>0&&game.streak<4&&!game.inTrial?game.streak:0;
 $('notice').hidden=true;notify=0;
 if(game.phase==='proof')feedback(mobile?'对准脸，持续照亮 1.85 秒。':'按 1 对准它，保持光束照在脸上 1.85 秒。',4);
 else if(game.phase==='door')feedback('按 M 查室友最初的暗号，再走进对应光圈。',5);
 else if(game.level===3)feedback('沿三道绿灯撤离。回头用手电照住它！',4.2);
 else if(game.level===2)feedback('室友发来了一张背影照。M 打开手机，Tab 看附件。',4);
 else if(game.haunted)feedback('听到脚步了？用手电把它逼停。',3.5);
 if(game.streak&&game.streak<5&&!game.inTrial)knock(game.streak===4?5-game.knocks:2)
}
function start(training){
 highlight=0;
 close();menu=false;cut=null;scareTime=null;lock();enable(volume);
 $('hud').hidden=false;$('menu').hidden=true;$('cut').hidden=true;$('shock').hidden=true;
 $('splat').hidden=true;drops=0;panicSeen=0;
 memory.start();presence.restart();friend.reset();game.newGame(training);if(!training)save('knocks',game.knocks);thread=new Thread(game);resetRound();phone=intro=training;view.photo=null;view.takePhoto=false;
 page=training?0:1;offset=0;thread.unread=training?0:3;view.stainEnd=0;
 document.body.classList.toggle('phoneUp',phone);buzz();
 if(!training)preview(thread.all.at(-1))
}
function enterDorm(){
 highlight=1;
 const lastCode=read('knocks',null);
 phone=intro=false;cut=null;scareTime=null;menu=true;
 reset();game=new EchoNight(lastCode);game.promise=unpackChoices(read(replyKey,0));view.dorm=game;look=controls(game,view);
 Object.assign(view,{light:false,phone:null,jump:0,sway:0,pace:0,running:0,walking:0,goals:[],splatter:false,takePhoto:false});
 $('air').style.setProperty('--fear',0);$('air').style.setProperty('--grain',.044);
 document.body.classList.remove('phoneUp');
 document.body.classList.add('dorm');
 $('hud').hidden=$('menu').hidden=$('splat').hidden=$('cut').hidden=$('shock').hidden=true;
 overlay('intro2',invitation(game,lastCode,mobile,tapes.lead(2))+btn('start2','走进四楼',true)+btn('done','返回首页'));
 enable(volume);knock(game.knocks);
 $('start2').onclick=()=>{
  close();menu=false;lock();enable(volume);
  page=1;offset=0;ttl=0;notify=0;steps=0;thread=game;
  $('notice').hidden=true;$('hud').hidden=false;last=performance.now();
  const before=greeting(game.promise);
  if(before)game.say(before);
  game.say('我在四楼，听见了。','我');
  preview(game.say('靠近蓝灯。听清了再回。'));
 };
 $('done').onclick=home
}
$('nightTwo').onclick=enterDorm;
function endDorm(id,again=false){
 const g=game;
 if(!again){
  secondEnds.add(id);save('dormEnds',[...secondEnds]);tapes.register(2,id,g.track);
  if(id===0||id===3)chime(306);else note(68,2,.25)
 }
 phone=false;document.body.classList.remove('phoneUp');
 $('hud').hidden=true;$('notice').hidden=true;
 const lines=[
 '早上六点，牛牛把我叫醒。相机里传来下铺的呼吸声。可昨晚，录音键一直握在我自己手里。',
 '牛牛给我腾了半张床。他问我上铺的同学叫什么名字。床头贴着我的学生证。',
 '楼长在登记簿上划掉了我的名字。走廊尽头，从此多了一扇没有门牌的门。',
  '快门响了。上铺的床单慢慢弹平。天亮后，牛牛发来我们的合影。我放大了看，按快门的那只手从上铺伸了下来。'
 ];
 const reply=g.all.at(-1);
 overlay('end','<div class="cam">四楼回声　/　END　0'+(id+1)+'</div><h2>'+dormEndings[id]+'</h2><p>'+lines[id]+'</p><div class="record red">'+reply.who+'　/　'+reply.s+'</div><p>录音 '+g.track.length+' / 3　　失误 '+g.errors+'　　结局 '+secondEnds.size+' / '+dormEndings.length+'</p>'+btn('nextReel','第三夜　画外人　→',true)+btn('again2','再上四楼')+btn('transcript','查看完整聊天')+btn('home','返回首页'));
 $('nextReel').onclick=()=>loadReel(3);$('again2').onclick=enterDorm;$('home').onclick=home;
 $('transcript').onclick=()=>records(()=>endDorm(id,true))
}
function echoAction(k){
 if(!active()||!view.dorm||phone||game.sealed)return;
 const g=game;
 if(g.answer){
  if(k==='Backspace')g.input.pop();
  else if(/^Digit[123]$/.test(k))g.strike(+k.at(-1));
  return
 }
 if(g.bed||g.blocker&&k==='KeyE'){
  if(k==='KeyE')togglePhone();else if(k==='Space')focusPhoto();return
 }
 if(k==='KeyE'){g.interact();return}
 if(!['Digit1','Digit2','Space'].includes(k))return;
 const side=k==='Space'?-1:+k.at(-1)-1;
 const target=g.aim(side);
 if(!target)return;
 if(g.near&&side===-1){
  look.focus({x:g.player.x,z:g.player.z-1},-.065);return
 }
 look.focus(target,g.near?(g.stage===1?-.56:g.stage===2?-.02:-.13):-.072)
}
for(const [i,id] of ['touch1','touch2','touch3','touchAhead'].entries())$(id).onclick=()=>{
 const keypad=game.answer;
 echoAction((keypad?['Digit1','Digit2','Digit3','Backspace']:['Digit1','Digit2','KeyE','Space'])[i])
};
function drainEcho(){
 const g=game;
 while(g.queue.length){
  const e=g.queue.shift();
  audioCue(g,e);
  if(e.kind==='message'){
   if(phone&&page===1){g.unread=0;if(offset)offset++}
   else if(!g.sealed)preview(e.msg)
  }
  if(e.kind==='alarm'||e.kind==='chase'||e.kind==='latch'||e.kind==='rewind'){
   reset();ttl=0;
   if(e.kind==='latch')look.focus({x:2,z:g.player.z},.018);
   $('notice').hidden=true;notify=0;
  }
  if(e.kind==='shutter'){
   reset();phone=false;document.body.classList.remove('phoneUp');view.phone=null;
   feedback(e.number===3?'第三张。上铺空了。':'已拍下　'+e.number+' / 2　　继续前进',1.1);
   if(!low)$('flashPhoto').hidden=false;
  }
  if(e.kind==='tip')feedback(e.s,1.5);
  if(e.kind==='clear'){reset();ttl=0}
  if(e.kind==='unlock'){reset();look.focus({x:2,z:g.player.z},.024);$('notice').hidden=true;ttl=0}
  if(e.kind==='fail'){
   g.dreadUntil=g.elapsed+1.7;
   shock(()=>feedback(e.reason,2.7));return
  }
  if(e.kind==='ending'){
   if(e.id===2)shock(()=>endDorm(e.id));
   else endDorm(e.id);
   return
  }
 }
}

function prologue(){
 highlight=0;
 $('menu').hidden=true;
 overlay('prologue',`<section id="tape">
 <div class="cam"><span class="rec">REC</span> CAM 03　 /　 残留音轨</div>
 <h2>谁在替我拍？</h2>
 <p><time>00:11</time>我叫林砚，住 412，给校电影社掌镜。收工回寝，才发现相机忘在了京师广场。${zeroEnds.has(3)&&read('zeroLast',null)?.id===3?'我往楼上看了一眼。牛牛从两扇窗户里，同时朝我招了招手。':'室友牛牛答应给我留门。'}</p>
 <p><time>00:12</time>相机还架在木铎前，正在录像。回放里，我已经从这里走过去五次了。</p>
 <p><time>00:13</time>每次我走出画面，相机就自动倒带。低头一看，脚下又是同一块砖。<em>被困在回放里的，是我。</em></p>
 <blockquote>这盘带子里混进了假画面。没变就往前，变了就回头。连着认对五段，录像才会放到天亮。<small>录音里交代这些的人，声音和我一样。</small></blockquote>
 </section>`+btn('begin','拿起相机',true)+btn('done','返回首页'));
 $('begin').onclick=()=>start(true);$('done').onclick=home;
 enable(volume);score(0,0);note(-255,.92,.27);note(110,2,.083,.33)
}
$('play').onclick=prologue;
$('direct').onclick=()=>start(false);
function transition(title,body,fn,duration=2.65,line=''){
 reset();cut={fn,time:duration};phone=intro=false;document.body.classList.remove('phoneUp');
 $('notice').hidden=true;
 $('cut').innerHTML='<div class="slate"><div class="red cam">CAM　03　 /　'+clock()+'</div><h2>'+title+'</h2><p>'+body+'</p>'+(line?'<aside>牛牛　/　'+line+'</aside>':'')+'</div>';$('cut').hidden=false
}
function finish(id,why,again=false){
 unlocked.add(id);save('ends',[...unlocked]);reset();cut=null;$('cut').hidden=true;
 phone=false;document.body.classList.remove('phoneUp');$('hud').hidden=true;
 if(!again){
 if(id===1){note(39,2,.34);note(-142,1.4,.58);buzz()}else chime(265);
 friend.flush(thread);thread.end(id,game);tapes.register(1,id)
 }
 const story=thread.all.slice(-2).map(m=>m.who+'　'+m.s).join('<br>');
 overlay('end','<span class="cam">END　/　0'+(id+1)+'</span><h2>'+endings[id]+'</h2><p>'+why+'</p><div class="record red">'+story+'</div><p>夜巡 '+game.round+' 次　·　失误 '+game.level+' 次　·　SAN '+Math.round(game.san)+(drops?'　·　鸦运 '+drops:'')+'</p><p class="gray">'+game.log.join('　')+'</p>'+btn('nextNight','第二夜　四楼回声',true)+btn('again','再次夜巡')+btn('transcript','恢复室友聊天　'+thread.all.length+' 条')+btn('records','异闻图鉴　'+found.size+' / 8')+btn('home','返回首页'));
 $('nextNight').onclick=enterDorm;$('again').onclick=()=>start(false);$('home').onclick=home;
 $('records').onclick=()=>archivePanel(()=>finish(id,why,true));
 $('transcript').onclick=()=>records(()=>finish(id,why,true))
}
function effect(e){
 if(!e)return;
 const g=game;
 if(e.kind==='end'){if(e.id===1)shock(()=>finish(e.id,e.why));else finish(e.id,e.why);return}
 if(e.kind==='verified'){
  chime(115);thread.queue(g,[['它刚才冲着你的光笑了一下。'],['那张脸……和你学生证上一样。']]);
  transition('影像已定格','光里只剩下你自己的影子。',()=>{g.begin();resetRound()},1.85);return
 }
 if(e.kind==='pass'){
  chime(280);feedback('路标已激活　·　手电补电 12%',2);
  thread.flush();preview(thread.add('牛牛',g.leg===1?'它也跟着过了第一盏。':'最后一盏，别等我。',clock()));return
 }
 if(e.kind==='observe'){
  note(680,.18,.04);
  feedback((mobile?'转向木铎':'按 E 看木铎')+(g.training?'，记住广场。再往前走进绿灯。':'，检查月亮、灯色和台边的人数。'),3.15);
  return
 }
 if(e.kind==='tutorial'){
  save('knocks',game.knocks);chime();thread.queue(g,[['你也听到敲门声了吗？'],['记得暗号。别回错门。']]);
  transition('第 01 次夜巡','你走了十几步，又回到了原地。\n正常往前，异常返回。',()=>{g.begin();resetRound()});return
 }
 if(e.kind==='choice'){
  save('found',[...found]);
  thread.flush();friend.after(g,e,thread,clock());
  const first=thread.choice(g,e,friend.promise);
  if(e.ok){chime(170-g.streak*11);note(-385,.74,.22,.22,.72)}
  else{note(-410,.84,.58);note(53,2.1,.41);note(83,1.8,.24,.18)}
  const proof=g.streak===2,door=g.streak===5;
  const consequence=['','路灯熄灭一半，地上多出一串脚印。','路边站满了人。只有手电能让它停下。','全校停电。180 秒内穿过三道绿灯。'];
  const result=proof?'去圆场，用手电照住正前方的脸。':door?'只认最早的约定。按 M 查暗号。':e.ok?'连续正确　'+g.streak+' / 5　·　门里响了。':consequence[g.level];
  const proceed=()=>transition(door?'最后一扇门':proof?'圆场 · 借脸':(e.ok?'记录相符　·　':'走错了　·　')+e.name,e.detail+'\n'+result,()=>{
   if(g.level===3)g.startChase();else if(proof||door)g.trial(door);else g.begin();
   resetRound()
  },e.ok?2.4:3.12,first);
  if((!e.ok&&g.level>=2)||g.streak===3)shock(proceed);else proceed()
 }
}
function toggleTorch(){
 if(!active()||phone||view.dorm&&(game.sealed||game.bed))return;
 if(!view.dorm&&game.power<=0){feedback('电量耗尽 · 去下一个绿灯标记补电',1.6);return}
 game.lamp=!game.lamp;if(game===plaza)memory.edge(game,phone);note(-1750,.125,.31)
}
function rotate(dx,dy){
 if(!active()||phone&&page!==2||view.dorm&&game.sealed||reel&&game.locked)return;
 look.pointer(dx,dy,(mobile?.0043:.00205)*sens,performance.now())
}
document.addEventListener('mousemove',e=>{if(locked&&document.pointerLockElement===canvas)rotate(e.movementX,e.movementY)});
canvas.oncontextmenu=e=>e.preventDefault();
// A second button pressed while holding the first emits mousedown, not pointerdown.
canvas.addEventListener('mousedown',e=>{
 if(!reel||!active())return;
 if(e.button===2){e.preventDefault();rightHeld=true;useDeck('raise')}
 else if(e.button===0&&locked){e.preventDefault();useDeck('use')}
});
document.addEventListener('mouseup',e=>{
 if(e.button===2&&rightHeld){rightHeld=false;if(reel&&game.film)useDeck('lower')}
});
canvas.onpointerdown=e=>{
 if(!active()||drag&&e.pointerId!==drag[2])return;
 scrollDrift=0;
 if(reel){
  if(!locked&&e.button===0){
   canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId,0];
   if(e.pointerType==='mouse'&&!mobile)lock()
  }
  return
 }
 if(view.dorm&&game.phase==='rewind'){startChase();return}
 if(!locked){
 canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId,0];if(e.pointerType==='mouse'&&!mobile&&!phone)lock()
 }else if(phone&&page===2&&e.button===0)takePicture();
 else if(phone||e.button===2)togglePhone();else if(e.button===0)toggleTorch();
};
canvas.onpointermove=e=>{
 if(!drag||locked||drag[2]!==e.pointerId)return;
 const x=e.clientX-drag[0],y=e.clientY-drag[1];
 if(phone&&page===1){
  scrollDrift+=y;
  const n=Math.trunc(scrollDrift/48);
  if(n){scroll(n);scrollDrift-=n*48}
 }else rotate(x,y);
 drag[3]+=Math.hypot(x,y);drag[0]=e.clientX;drag[1]=e.clientY
};
canvas.onpointerup=e=>{
 if(drag&&e.pointerId!==drag[2])return;
 if(reel){
  if(!locked&&drag?.[2]===e.pointerId&&drag[3]<8&&!mobile)useDeck('use');
  drag=null;return
 }
 if(drag?.[2]===e.pointerId&&drag[3]<8&&phone){
  if(page===2)takePicture();
  else if(mobile||!locked){
   const target=view.phoneHit?.(e.clientX,e.clientY,page);
   if(target==='reply1'||target==='reply2')answerFriend(Number(target.at(-1)));
   else if(target==='message')voicemail();
   else if(target==='repeat')repeatSignal();
   else if(target==='flip')changePage();
   else if(!target)togglePhone()
  }else togglePhone()
 };drag=null};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.[2])drag=null};
document.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.code;
 if(!$('loading').hidden)return;
 if(zero){if(!zero.preparing||k==='Escape'||k==='KeyP')zero.key(k,e);return}
 if(menu&&!modal&&(k==='Digit0'||k==='Numpad0')&&roomReady()){startZero();return}
 if(modal==='pause'&&k==='KeyP'){resume();return}
 if((modal==='tour'||modal==='walkback')&&document.activeElement?.type!=='range'&&view.tour.key(k)){e.preventDefault();return}
 if(modal==='reelIntro'&&k==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();($('continueReel')||$('beginReel')).click();return}
 if(modal==='intro2'&&k==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();$('start2').click();return}
 if(modal==='prologue'&&k==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();$('begin').click();return}
 if(k==='Escape'){
 if(modal==='pause'){resume();return}
 if(modal==='end')return;
 if(modal){$('done')?.click();return}
 if(!menu)pause();return
 }
 if(menu&&!modal&&['ArrowUp','ArrowDown','KeyW','KeyS','Enter'].includes(k)){
  const b=[...document.querySelectorAll('#startPanel button:not([hidden])')];let i=b.indexOf(document.activeElement);
  if(i<0)i=b.findIndex(node=>node.classList.contains('selected'));
  if(k==='Enter'){if(document.activeElement?.tagName!=='BUTTON')(b[i]||$('play')).click();return}
  e.preventDefault();i=i<0?0:(i+(['KeyW','ArrowUp'].includes(k)?-1:1)+b.length)%b.length;b[i].focus();return
 }
 if(!active())return;
 if(k==='KeyP'){pause();return}
 if(k==='KeyV'&&game===plaza&&!phone){watchEcho();return}
 if(reel){
  const cmd={KeyE:'use',Enter:'use',Space:'aim',KeyM:'camera',KeyF:'lamp',Digit1:'1',Digit2:'2',Digit3:'3',Digit4:'4',Numpad1:'1',Numpad2:'2',Numpad3:'3',Numpad4:'4',Backspace:'back'}[k];
  if(cmd){e.preventDefault();useDeck(cmd);return}
  if(k.startsWith('Arrow'))e.preventDefault();
  keys.add(k);return
 }
 if(view.dorm&&game.sealed){
  if(['KeyE','Enter','Space'].includes(k)){e.preventDefault();startChase()}return
 }
 if(phone&&page===2&&['KeyE','Space','Enter'].includes(k)){
  e.preventDefault();if(k==='Space')focusPhoto();else takePicture();return
 }
 if(k==='KeyM'||(phone&&['Space','Enter'].includes(k))){e.preventDefault();togglePhone();return}
 if(phone){
  if(page===1&&game===plaza){
   if(['Digit1','Digit2','Numpad1','Numpad2'].includes(k)){e.preventDefault();answerFriend(Number(k.at(-1)));return}
   if(k==='KeyT'){e.preventDefault();voicemail();return}
  }
  if(k==='KeyR'&&page!==2){e.preventDefault();repeatSignal();return}
  if(k==='Tab'||k==='KeyC'){e.preventDefault();changePage()}
  if(k==='ArrowUp'||k==='KeyQ')scroll(2);
  if(k==='ArrowDown'||k==='KeyE')scroll(-2);
  return
 }
 if(k==='KeyF'){toggleTorch();return}
 if(view.dorm&&k==='KeyQ'&&game.phase==='run'){
  look.focus({x:game.player.x,z:game.player.z+1},-.03);return
 }
 if(view.dorm&&['KeyE','Digit1','Digit2','Digit3','Space','Backspace'].includes(k)){
  e.preventDefault();echoAction(k);return
 }
 if(k==='KeyE'&&(game.phase==='look'||game.phase==='decide')){look.focus({x:-44.4,z:-11.6},.275);return}
 if(k==='Digit1'||k==='Digit2'||k==='Space'){
 e.preventDefault();if(game.phase==='proof'){look.focus(game.foe);return}const dest=game.goals[k==='Digit2'?1:0];if(dest)look.focus(dest);return
 }
 keys.add(k)
});
document.addEventListener('keyup',e=>{keys.delete(e.code);zero?.release(e.code)});
window.addEventListener('blur',()=>{if(zero){zero.blur();return}if(!menu&&!modal)pause();else reset()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){zero?.blur();pause();enable(false)}else if(modal==='prologue'||modal==='intro2'||modal==='reelIntro')enable(volume)});
keys.bind(document.querySelectorAll('[data-code]'),active);
$('repeatSignal').onclick=repeatSignal;
$('switchPage').onclick=changePage;
$('resumeChase').onclick=startChase;
$('shutter').onclick=takePicture;$('frameTarget').onclick=focusPhoto;
$('older').onclick=()=>scroll(2);$('newer').onclick=()=>scroll(-2);$('putAway').onclick=togglePhone;
$('mobileTorch').onclick=toggleTorch;$('mobilePhone').onclick=togglePhone;$('mobilePause').onclick=pause;
function text(id,val){if($(id).textContent!==val)$(id).textContent=val}
function ui(){
 const g=game,p=g.player,escape=g.phase==='escape';
 const hide=phone;
 $('phoneKeys').hidden=!phone; $('older').hidden=$('newer').hidden=page===0; text('switchPage',page?'夜巡 / 雷达':'室友聊天');
 for(const id of ['target0','target1','aim','goal','caption'])$(id).hidden=hide;
 const c=g.inTrial?'圆场':g.training?'正常参照':escape?'紧急撤离':'夜巡 '+pad(g.round);
 if($('count').dataset.label!==c){$('count').innerHTML='<span class="rec">REC</span> '+c;$('count').dataset.label=c}
 if($('streak').dataset.s!==String(g.streak)){
 $('streak').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<g.streak?'lit':'')+'"></i>').join('');
 $('streak').dataset.s=g.streak
 }
 $('streak').hidden=escape;text('miss',g.training?'练习 · 不计分':escape?'已通过 '+g.leg+' / 3':'连对 '+g.streak+' / 5　失误 '+g.level+' / 3');
 text('sanNum','SAN '+Math.ceil(g.san));$('sanLine').style.width=g.san+'%';$('san').classList.toggle('low',g.san<45);
 text('goal',g.phase==='door'?'核对暗号　/　走进对应光圈':g.phase==='proof'?'用手电照住面孔　'+Math.floor(100*g.check/1.85)+'%':escape?'逃生　'+pad(g.clock/60)+':'+pad(g.clock%60):g.phase==='look'?'靠近木铎 · 检查广场':g.training?'练习 · 走到前主楼方向的绿灯':'正常往前　 /　 异常返回');
 text('batteryLabel',(view.light?'ON ':'OFF ')+Math.ceil(g.power)+'%');
 $('juice').style.width=g.power+'%';$('stamina').style.width=g.stamina+'%';
 text('position',g.exhausted?'力竭　/　恢复中':g.running?'RUN':'CAM 03');
 text('warning',!g.haunted?'':g.freeze?'它停下了':g.distance<6?'它就在附近':g.level===3?'它在追你':'有人跟着你');
 text('clock',clock()+':'+pad(g.elapsed%60));
 text('bindings',phone?(page?(receiver?'T 挂断　　M 收起':(friend.card&&!offset?'1 / 2 回复　　':'')+(friend.audioReady&&!offset?'T 听留言　　':'')+'Tab 切页　　滚轮翻阅　　R 敲声　　M 收起'):'Tab 室友聊天　　R 重听　　M 收起手机')+(g.haunted?'　·　时间仍在流逝':''):rejected?'点击锁定视角　·　拖动也可转头':mobile?'':g.phase==='proof'?'1 对准　　F 手电　　保持照明':g.training?'WASD 行走　　E 木铎　　1 对准　　Shift 跑　　M 手机　　Esc 暂停':(g.phase==='decide'?'E 木铎　　':'')+(g.goals.length===2?'1 / 2 对准　　':'1 对准　　')+'F 手电　　M 手机'+(thread.unread?' ('+thread.unread+')':''));
 text('caption',ttl>0?caption:!volume||levelMain<15||largeText?soundLabel(view.presence):'');
 const correspondence=phone&&page===1?(listening?'playing':offset?'history':friend.card?.id||(friend.audioReady?'message':'chat')):'';
 if($('hud').dataset.correspondence!==correspondence)$('hud').dataset.correspondence=correspondence;
 const ambient=view.presence?.kind||'';
 if($('hud').dataset.ambient!==ambient)$('hud').dataset.ambient=ambient;
 if(!hide)for(let i=0;i<2;i++){
 const el=$('target'+i),goal=g.goals[i];el.hidden=!goal;
 if(!goal)continue;
 const d=distance(p,goal),ang=g.yaw-angle(p,goal),x=Math.sin(ang),z=Math.cos(ang);
 const slope=x/Math.max(.1,z);
 const side=Math.abs(slope)>camera.aspect*.48||z<.1;
 const screenX=side?(x>0?.89:.11):clamp(.5+.8*slope/camera.aspect,.12,.88);
 el.style.left=(100*clamp(screenX,Math.min(.27,85/innerWidth),1-Math.min(.27,85/innerWidth)))+'%';
 let height=side?(i?61:44):clamp(46+g.pitch*60+30/Math.max(1,d),24,68);
 if(!side&&view.past?.opacity>.12){
  const delta=g.yaw-angle(p,view.past);
  if(Math.cos(delta)>.1){
   const gap=Math.abs(screenX-.5-.8*Math.tan(delta)/camera.aspect)*innerWidth;
   const avoid=clamp((142-gap)/55,0,1)*clamp((view.past.opacity-.12)/.26,0,1);
   height-=avoid*Math.max(0,height-clamp(30+g.pitch*56,23,54))
  }
 }
 if(!side&&view.presence?.kind==='hand'&&screenX<.69){
  height-=view.presence.alpha*Math.max(0,height-28)
 }
 el.style.top=height+'%';
 el.style.color=i?'#ffba89':g.phase==='look'?'#f7e5c2':'#a6f1d2';
 const tag=mobile?'':(i+1)+' ';
 text('target'+i,(side&&x<0?'◀ ':'')+tag+goal.name+' '+Math.ceil(d)+'m'+(side&&x>=0?' ▶':''))
 }
}
function update(dt){
 const g=game,axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
 if(reel){tickReel(dt,axis);return}
 ttl-=dt;notify-=dt;
 if(notify<=0)$('notice').hidden=true;
 if(view.splatter){
  view.splatter=false;drops++;$('splat').hidden=false;view.stainEnd=t+2.7;
  feedback('……乌鸦。偏偏这时候。',2.4)
 }
 if(t>view.stainEnd)$('splat').hidden=true;
 if(!intro){
 if(axis('ArrowLeft','ArrowRight')||axis('ArrowUp','ArrowDown'))look.cancel();
 look.tick(dt);
 g.yaw+=axis('ArrowLeft','ArrowRight')*dt*1.75;g.pitch=clamp(g.pitch+axis('ArrowUp','ArrowDown')*dt*1.48,-1.48,1.48);
 const f=look.turning?0:axis('KeyW','KeyS'),r=look.turning?0:axis('KeyD','KeyA');
 const a=g.yaw;
 if(view.dorm){
  g.tick(dt,r*Math.cos(a)-f*Math.sin(a),-f*Math.cos(a)-r*Math.sin(a),keys.has('ShiftLeft')||keys.has('ShiftRight'),phone);
  drainEcho();if(!active())return;
  if(g.elapsed-g.shotAt>.17)$('flashPhoto').hidden=true;
 }else{
 const e=g.tick(dt,r*Math.cos(a)-f*Math.sin(a),-f*Math.cos(a)-r*Math.sin(a),keys.has('ShiftLeft')||keys.has('ShiftRight'),g.lamp&&!phone,phone);
 view.past=memory.tick(g,dt,phone,echoSignal);
 const hasGhost=!!(view.past&&view.past.opacity>.15);
 rewind.hidden=!hasGhost||phone||g.haunted&&g.distance<10;
 const hint=memory.collected?'再看旧影':'对准旧影';
 if(rewind.dataset.word!==hint){rewind.dataset.word=hint;rewind.innerHTML='<b>V</b>'+hint}
 if(e&&['choice','tutorial','end'].includes(e.kind))memory.finish(g,phone);
 effect(e);if(!active())return;
 view.presence=presence.tick(g,dt,{
  phone,calm:low||gentle.matches,
  fov:Math.atan(camera.aspect*Math.tan(camera.fov*Math.PI/360)),
  busy:g.elapsed<echoNoteUntil||t<view.stainEnd||!!view.splatter||!!e||
   (view.past?.opacity>.33&&Math.cos(g.yaw-angle(g.player,view.past))>.86&&!memory.collected)
 },hearPresence);
 const reading=phone&&page===1;
 const incoming=thread.step(g.elapsed,reading)||friend.update(g,dt,thread,clock(),reading&&!offset);
 if(incoming){
  if(incoming.type==='photo'&&view.photo){
   incoming.still=view.photo.toDataURL('image/jpeg',.9);incoming.number=1
  }
  if(phone&&page===1){if(offset)offset++;note(460,.13,.044)}
  else if(!phone&&(g.elapsed>=echoNoteUntil||incoming.type))preview(incoming)
 }
 if(panicSeen!==g.panic){panicSeen=g.panic;shock(()=>feedback('稳住呼吸。离它远一点。',2));return}
 if(birdDue&&!phone&&g.elapsed>(g.level?1.12:1.54)-Math.min(.81,view.pace*.17)){view.flushBirds=true;birdDue=false}
 }
 }
 view.pace+=intro?0:g.moved;
 view.walking+=(Number(g.moved>.001)-view.walking)*Math.min(1,dt*10);
 view.running+=(Number(g.running)-view.running)*Math.min(1,dt*10);
 view.lookX=clamp(view.lookX,-2,2)*Math.exp(-dt*8);view.lookY=clamp(view.lookY,-2,2)*Math.exp(-dt*8);
 if(view.pace>steps+1.38){steps=view.pace;step(footToggle++%2,locationSound(),g.running)}
 const stress=view.dorm?pressure(g):Math.max(g.haunted?clamp(1-g.distance/16,0,1):0,(100-g.san)*.0068);
 if(!view.dorm)score(g.level,Math.max(stress,g.streak*.09,g.inTrial?.65:0));
 if(g.haunted){
 const {x,z}=g.foe,player=g.player;
 const facing=Math.atan2(player.x-x,player.z-z);
 hunter.root.position.set(x,.04,z);hunter.root.rotation.y=facing;
 hunter.pose(t,dt,g.speed,g.freeze,stress*stress);
 if(t>nextBeat){nextBeat=t+1.09-stress*.72;note(62,.31,.067+stress*.23);note(49,.18,.06+stress*.17,.14)}
 foeSteps+=dt*g.speed;
 if(foeSteps>1.06){foeSteps=0;const pan=Math.sin(g.yaw-angle(player,g.foe));note(-410,.38,.24+stress*.78,0,pan);note(66,.18,.05+stress*.19,0,pan)}
 }
 view.san=g.san;view.freeze=g.freeze;view.elapsed=g.elapsed;view.goals=g.goals||[];view.level=view.dorm?g.errors:g.level;view.phone=phone?message(dt):null;view.sway=stress;
 view.light=g.lamp&&!phone;view.time=view.dorm?g.clock:clock();view.switchOn=g.lamp;
 const bob=steady?0:.009*Math.sin(t*1.66)+view.walking*.032*Math.sin(view.pace*4.5);
 camera.position.set(g.player.x,(view.dorm?1.594:1.735)+bob,g.player.z);
 camera.rotation.set(g.pitch,g.yaw,steady?0:.006*Math.sin(view.pace*2.2)*view.walking+.012*stress*Math.sin(t*12),'YXZ');
 $('air').style.setProperty('--fear',.47*stress);$('air').style.setProperty('--grain',.044+.086*stress);
 if(view.dorm)hallHUD(g,phone,mobile,page,ttl>0?caption:'');else ui()
}
function locationSound(){
 if(!reel)return view.dorm?2:1;
 if(reel.night===3)return 3;
 if((game.dawn||0)>.46)return 5;
 return [1,2,3,4,1,1][game.stage]||1
}
function soundPerspective(){
 const g=game,place=locationSound();
 const p=g.player;
 const side=reel?.night===3?Math.sin(g.yaw-angle(p,projectorSpot)):Math.sin(g.yaw);
 const recording=!!(voice||receiver||reel&&['knock','compare','listen','code'].includes(g.phase)||view.dorm&&['listen','answer','seek','open'].includes(g.phase));
 roomTone({place,stress:view.sway,side,rolling:reel?.night===3?!!g.play:place===3||place===4,film:!!g.film,
  quiet:recording,soft:low,day:g.dawn||0})
}
let idleTick=-1;
window.addEventListener('resize',()=>{idleTick=-1});
function frame(now){
 view.low=low;view.steady=steady;
 const delta=now-last,dt=clamp(delta/1000,.001,.12);last=now;
 if(!document.hidden&&zero){
  if(zero.preparing){requestAnimationFrame(frame);return}
  if(zero.moving||view.zero!==zero.game||now>=idleTick){
   quality.beginFrame(delta,zero.moving);
   zero.tick(dt);view.zero=zero.game;
   draw(t,true,false,view,zero.moving?dt:0);zero.capture(canvas);idleTick=now+(zero.moving?0:240)
  }
  requestAnimationFrame(frame);return
 }
 if(!document.hidden&&!modal)quality.beginFrame(delta,!menu&&!cut&&!scareTime&&!view.takePhoto&&!reel?.card?.cinematic);
 else if(!document.hidden&&['portrait','tour','walkback','reelIntro','prologue','intro2'].includes(modal))quality.beginFrame(delta,false);
 if(!document.hidden&&(modal==='portrait'||modal==='tour'||modal==='walkback')){t+=dt;draw(t,true,false,view,dt)}
 if(!document.hidden&&modal==='reelIntro'){t+=dt;score(0,0,3);draw(t,true,false,view,dt)}
 if(!document.hidden&&(modal==='prologue'||modal==='intro2')){t+=dt;score(0,0,modal==='intro2');draw(t,true,false,view,dt)}
 if(!document.hidden&&!modal){
 if(scareTime){
  const sc=scareTime;
  sc.elapsed+=dt;view.jump=low?0:Math.min(1,sc.elapsed/sc.length);
  if(sc.elapsed<sc.length){draw(t+sc.elapsed,false,view.light,view,dt);requestAnimationFrame(frame);return}
  view.jump=0;scareTime=null;$('shock').hidden=true;$('hud').hidden=!!reel;if(reel)$('reel').hidden=false;sc.fn()
 }
 if(cut){
 cut.time-=dt;
 if(cut.time<=0){const fn=cut.fn;cut=null;fn();$('cut').hidden=true}
 }
 if(!cut){
 t+=dt;
 if(!menu)update(dt);
 if(!modal&&!cut&&!scareTime){
  if(!menu)soundPerspective();
  // The background behind a static preview only needs occasional updates.
  // Gameplay, portrait and gallery inputs always keep the full RAF cadence.
  if(!menu||now>=idleTick){
   draw(t,menu,view.light,view,dt);
   idleTick=menu?now+(highlight?76:30):0
  }
  if(reel&&!menu)lensInput.presented(game,useDeck)
 }
 }
 }
 requestAnimationFrame(frame)
}
home();$('menu').inert=true;
 reportLoad('校准镜头');await nextPaint();
 await draw(0,true,false,view,.033,true);
 performance.mark('reel-ready');
 const prep=()=>{if(menu&&!modal&&!zero)warmFirst()};
 if(window.requestIdleCallback)requestIdleCallback(prep,{timeout:340});
 else requestAnimationFrame(prep);
 $('loading').hidden=true;$('menu').inert=false;last=performance.now();requestAnimationFrame(frame)
 if(location.hash==='#intro')filmInfo()
}
main().catch(e=>{
 console.error(e);
 const root=$('loading');
 root.classList.add('loadFailed');root.hidden=false;
 root.innerHTML='<div class="loadBody"><span class="cam">CAM 03　/　读取中断</span><h2>这卷暂时放不出来</h2><p>请用支持 WebGL 2 的浏览器打开。若本机已开启图形加速，可以先重新载入。</p><button class="mainBtn" id="tryLoad">重新载入</button><details><summary>查看原因</summary><p id="loadError"></p></details></div>';
 $('loadError').textContent=String(e.message||e);$('tryLoad').onclick=()=>location.reload()
})
