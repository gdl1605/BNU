import {initLastHUD} from './last-hud.js';
import {registerTapes,Reel,reels,moreHelp,nightName} from './reels.js';
import {soundstage} from './soundstage.js';
import {EchoNight,dormEndings} from './echo.js';
import {echoHelp,invitation,echoPhone,audioCue,pressure,hallHUD} from './night2.js';
import {Thread} from './letters.js';
import {controls} from './look.js';
import {knock,sting,music,score} from './audio.js';
import {world} from './world.js';
import {enable,note,chime,buzz,step} from './audio.js';
import {Night,archive,clamp,distance,angle,endings} from './engine.js';
const $=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('js.v2.'+k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem('js.v2.'+k,JSON.stringify(v))}catch{}};
const found=new Set(read('found',[])),unlocked=new Set(read('ends',[]));
const btn=(id,txt,primary=false)=>'<button id="'+id+'" class="'+(primary?'mainBtn':'other')+'">'+txt+'</button>';
const info='<p>WASD 行走，移动鼠标转身。Shift 奔跑，F 或左键切换手电，M 或右键抬起手机。手机内按 Tab 切换聊天与雷达，滚轮或上下键翻记录。Esc 暂停并放开鼠标。触屏可用方向键、拖动转头。</p><p>按 E 看木铎，按 1 对准观察点或前进方向，按 2 对准返回方向，再按 W 走到光圈内。方向键也能转头。</p>';
const rules='<p>无异常往前走，发现异常原路返回。连对两次，在圆场持续照住借脸人。连对五次后，按室友最初的暗号认门。每次走错都会让广场更暗，失误不会因答对而消除。</p><p>脚印、乌鸦、散落的人影不算异闻。靠近追踪者会消耗理智，低 SAN 会引发幻觉。第三次失误后，180 秒内穿过三道绿灯才能逃生。被抓到或超时就会永远留校。</p>';
const pad=x=>String(Math.floor(x)).padStart(2,'0');
async function main(){
const {canvas,camera,draw,event,hunter,obstacles,still}=await world();
const plaza=new Night(obstacles,found);
let game=plaza;
const secondEnds=new Set(read('dormEnds',[]));
const keys=new Set();
let menu=true,modal='',phone=false,intro=false,cut=null,drag=null,locked=false,rejected=false;
let t=0,last=0,warning='',caption='',ttl=0,nextBeat=0,steps=0,foeSteps=0,footToggle=0;
let volume=read('sound',true),sens=read('sens',1),view={sway:0,level:0,walking:0,running:0,pace:0,lookX:0,lookY:0,goals:[]};
let look=controls(game,view);
let bgm=read('music',true);
music(bgm);
const musicLabel=()=>bgm?'配乐　开':'配乐　关';
const mobile=navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('mobile',mobile);
const label=()=>volume?'声音　开':'声音　关';
const active=()=>!menu&&!modal&&!cut&&!scareTime;
// Two more tapes run on the same canvas, input and audio graph as the first pair.
const tapes=registerTapes(read,save,unlocked,secondEnds);
const deck=initLastHUD(useDeck);
let reel=null,rightHeld=false;
const me=night=>nightName(night)+'　'+reels[night].title;
const menuLines=[
 ['00:13','等等。那上铺谁在翻身？'],
 ['00:14','林砚，别回头。走廊里有两个你。'],
 ['01:12','我在放映厅外面。别把里面那个我拍出来。'],
 ['04:12','这条拍完，咱俩去吃早饭。']
];
function menuLine(i){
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
 menuLine(0)
}
function loadReel(night){
 home();
 const info=reels[night],cp=tapes.load(night);
 $('menu').hidden=true;
 const controls=mobile?'拖动画面转头，点「对准」找方向。举起摄影机，按「快门」交换框内的物件。':
  '空格对准，E 操作，F '+(night===3?'放映':'手电')+'。按住右键举机，松开收起，也可用 M 切换。';
 const intro='<section id="tape" class="tapeLate"><div class="cam"><span class="rec">CAM 03</span>'+nightName(night)+'　 /　'+info.time+'</div><h2>'+info.title+'</h2>'+
  info.intro.map(s=>'<p>'+s+'</p>').join('')+
  '<blockquote>'+info.quote+'<small>牛牛　/　412</small></blockquote><p class="cold">'+controls+'</p></section>';
 const resume=cp?'<p class="checkpoint" id="stamp"></p>'+btn('continueReel','接着上次放映　→',true):'';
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
 const options=tapes.opts(night,{obstacles,low,mobile},resume);
 reel=new Reel(night,options,{
  checkpoint:tapes.checkpoint,focus:(target,pitch)=>look.focus(target,pitch),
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
 const n=reel.night,ending=reel.info.endings[id];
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
  (last?'<p class="cam">京师异闻录　 /　失联录像　 ·　全剧终</p>':'')+
  '<p class="gray">本夜结局　'+tapes.count(n)+'　 ·　取景 '+reel.shots+' 张　 ·　SAN '+Math.round(game.san)+'</p>'+
  (n===3?btn('nextReel',me(4)+'　→',true):'')+
  (cp?btn('retryReel','从最近保存处重试',n===4):'')+btn('againReel','重播'+nightName(n),!cp&&n===4)+
  btn('transcript','回看通讯与照片　'+reel.all.length+' 条')+btn('records','异闻图鉴')+btn('home','返回首页'));
 if(n===3)$('nextReel').onclick=()=>loadReel(4);
 if(cp)$('retryReel').onclick=restartReel;
 $('againReel').onclick=()=>startReel(n,false);
 $('transcript').onclick=()=>records(()=>endReel(id,true));
 $('records').onclick=()=>archivePanel(()=>endReel(id,true));$('home').onclick=home
}
function useDeck(act){
 if(!reel||!active())return;
 if(act==='pause'){pause();return}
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
 if(view.pace>steps+1.33){steps=view.pace;step(footToggle++%2)}
 const sway=h.cinematic||low?0:1;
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
function reset(){rightHeld=false;look.cancel();keys.clear();drag=null;view.lookX=view.lookY=0}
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
 reset();modal=id;unlock();$('modal').hidden=false;$('panel').innerHTML=html;$('panel').scrollTop=0
}
function close(){
 modal='';reset();$('modal').hidden=true;$('panel').innerHTML='';document.activeElement?.blur()
}
function archivePanel(back){
 const entries=archive.map(([name,desc],i)=>'<div class="record"><span class="red cam">'+pad(i+1)+'</span>　'+(found.has(i)?name+'<small>'+desc+'</small>':'未收录')+'</div>').join('');
 overlay('archive','<div class="cam">ARCHIVE　/　'+found.size+' OF 8</div><h2>异闻图鉴</h2>'+entries+'<p>结局　'+endings.map((e,i)=>unlocked.has(i)?e:'？').join('　/　')+'</p>'+'<p>四楼回声　'+dormEndings.map((e,i)=>secondEnds.has(i)?e:'？').join('　/　')+'</p>'+tapes.archive()+btn('done','返回',true));
 $('done').onclick=back
}
function settings(){
 const hold=!menu;
 overlay(hold?'pause':'help','<div class="cam">CAM 03　/　'+(hold?'PAUSED':'SETTINGS')+'</div><h2>'+(hold?'录像暂停':'操作与设置')+'</h2>'+
 (hold?btn('resume',reel?'继续放映':'继续夜巡',true):'')+
 (reel&&tapes.load(reel.night)?btn('restartHere','从最近保存处重试'):'')+
 '<label>鼠标灵敏度<input id="sense" type="range" min=".25" max="2.5" step=".05" value="'+sens+'"><span id="ratio">'+sens.toFixed(2)+'</span></label>'+
 btn('audio',label())+btn('music',musicLabel())+btn('soft',low?'突脸强度　低':'突脸强度　标准')+(hold?btn('history',reel?'回看通讯与照片':'回看室友聊天'):'')+(reel?moreHelp(reel.night):view.dorm?echoHelp:info+rules+(!hold?echoHelp+moreHelp(3)+moreHelp(4):''))+(hold?btn('quit','结束本局，返回首页'):btn('done','返回首页',true)));
 $('audio').onclick=sound;
 $('music').onclick=()=>{bgm=!bgm;music(bgm);save('music',bgm);$('music').textContent=musicLabel()};
 $('soft').onclick=()=>{low=!low;save('soft',low);$('soft').textContent=low?'突脸强度　低':'突脸强度　标准'};
 if(hold)$('history').onclick=()=>records(settings);
 if($('restartHere'))$('restartHere').onclick=restartReel;
 $('sense').oninput=e=>{sens=+e.target.value;save('sens',sens);$('ratio').textContent=sens.toFixed(2)};
 if(hold){$('resume').onclick=resume;$('quit').onclick=home}else $('done').onclick=close
}
function pause(){if(!menu&&!modal){settings();enable(false)}}
function resume(){close();lock();enable(volume);last=performance.now()}
$('book').onclick=()=>archivePanel(close);$('help').onclick=settings;
$('about').onclick=()=>{
 overlay('about','<div class="cam">JINGSHI　/　VOL. 01</div><h2>失联录像</h2><p>京师异闻录　v1.0.0<br>木铎无声 / 四楼回声 / 画外人 / 最后一条<br>虚构故事，与现实中的校园事件无关。</p><p>场景改编自 Xiang-Sanshan 的 <a target="_blank" rel="noopener" href="https://github.com/Xiang-Sanshan/bnu-jingshi-blender/tree/v2.0.0">《风过木铎》与《木铎金声 · 京师广场》v2</a>，经 gdl1605/BNU 转制。可授权部分沿用 <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。雕塑、标志等第三方权利见原作许可。</p><p>宿舍走廊、寝室、放映厅、人物和情节均为虚构。本作重新处理模型、材质与灯光，自制角色、手套和道具。配乐为原创。鸦鸣采自 G McGrane 的 <a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:American_Crow.ogg">American Crow</a>（公有领域，剪辑、变调）。照片取自游戏内虚拟场景，未调用设备摄像头。</p><p class="gray">Three.js · meshoptimizer　/　MIT<br>图鉴、结局与偏好保存在本浏览器。</p>'+btn('done','返回',true));
 $('done').onclick=close
};
function home(){
 reel=null;view.reel=null;view.chapter=0;view.card=null;view.capture=null;view.shots=0;view.echo=0;view.trial=false;
 $('reel').hidden=true;reelCounters();
 view.dorm=null;view.phone=null;thread=null;game=plaza;look=controls(game,view);
 document.body.classList.remove('dorm');$('echoDeck').hidden=$('touchListen').hidden=$('rewind').hidden=true;
 $('shutter').hidden=$('frameTarget').hidden=$('flashPhoto').hidden=true;
 $('secondCount').textContent=secondEnds.size?secondEnds.size+' / '+dormEndings.length:'';
 for(const key of ['phase','stage','near','look','copies','shot','page'])delete $('hud').dataset[key];
 menu=true;scareTime=null;$('shock').hidden=true;$('splat').hidden=true;view.jump=0;view.flushBirds=false;close();unlock();enable(false);cut=null;phone=intro=false;
 $('menu').hidden=false;$('hud').hidden=true;$('cut').hidden=true;
 $('tally').textContent=found.size+' / 8';
 document.body.classList.remove('phoneUp');
 hunter.root.visible=false;event(-1);view.goals=[];view.sway=0;
 $('air').style.setProperty('--fear',0);$('air').style.setProperty('--grain',.047)
}
function clock(){return '00:'+pad(13+game.round*2)}
let thread,page=0,offset=0,serial=0,notify=0,birdDue=false,panicSeen=0,scareTime=null;
let low=read('soft',false),drops=0;
function records(back){
 const log=thread.all.map((m,i)=>'<div class="bubble '+(m.who==='我'?'sent':'')+' '+(m.type==='warn'||m.type==='fake'?'alert':'')+'"><small>'+m.who+'　'+m.time+(m.type==='fake'?'　·　其他设备':m.type==='edit'?'　·　已编辑':m.type==='pin'?'　·　置顶':'')+'</small><div>'+m.s+'</div>'+(m.still?'<button class="evidence" data-index="'+i+'" aria-expanded="false"><img src="'+m.still+'" alt="第 '+m.number+' 张取景"><span>CAM 03　/　0'+m.number+'　＋</span></button>':'')+'</div>').join('');
 overlay('messages','<div class="cam">412　/　已恢复 '+thread.all.length+' 条</div><h2>室友 · 牛牛</h2>'+log+btn('done','返回',true));
 for(const b of $('panel').querySelectorAll('.evidence'))b.onclick=()=>{
  const open=b.getAttribute('aria-expanded')!=='true';
  b.setAttribute('aria-expanded',String(open));
  b.querySelector('span').textContent='CAM 03　/　0'+thread.all[+b.dataset.index].number+(open?'　−':'　＋');
  b.scrollIntoView({block:'center'})
 };
 $('panel').scrollTop=$('panel').scrollHeight;
 $('done').onclick=back
}
function preview(m){
 if(!m||phone)return;
 notify=3.5; $('sender').textContent=m.who+(m.type==='fake'?'  ·  其他设备':'  ·  412')+'    '+m.time;
 $('excerpt').textContent=m.s;
 $('notice').hidden=false;
 buzz()
}
function showPage(v){
 page=v;offset=0;
 if(page===1)thread.unread=0;
 note(330,.095,.038)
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
 offset=clamp(offset+delta,0,Math.max(0,thread.all.length-5))
}
canvas.addEventListener('wheel',e=>{if(active()&&phone){e.preventDefault();scroll(e.deltaY<0?2:-2)}},{passive:false});
function message(){
 if(view.dorm){
  const data=echoPhone(game,page,offset);
  if(data.film)data.plate=game.plate??=document.createElement('canvas');
  return data
 }
 const g=game,base={time:clock(),percent:Math.max(1,17-g.round)};
 if(page===1)return {...base,history:thread.all,word:thread.word,offset,rev:thread.changed};
 if(intro||!g.haunted)return {...base,tag:'夜间留校管理群（13）',heading:'夜巡守则',lines:[
 '先走进光圈，记住广场。','一座木铎，拱梁朝下。','月亮银白，路灯暖黄。','台边没有站成一排的人。','','!正常往前，异常返回。','连对五次，到圆场认门。','脚印和乌鸦不算异闻。','','!留意室友的消息。','按 Tab 看聊天。','按 M 收起手机。']};
 const radar={x:g.player.x,z:g.player.z,fx:g.foe.x,fz:g.foe.z,yaw:g.yaw};
 if(g.level===2&&view.photo&&!g.inTrial)return {...base,tag:'附件  /  未登记设备',heading:'这是谁拍的？',photo:view.photo,lines:['我就在你身后。','!抬头。'],radar};
 return {...base,tag:'异常定位  /  信号微弱',heading:g.phase==='escape'?'应急供电':g.inTrial?'来自上铺':'附近有两台设备',lines:g.level===3?
 ['三分钟内穿过三道绿灯。','每过一盏，手电会补电。','!用手电逼停它，转身跑。']:
 ['红点是跟着你的东西。','把光对准它，慢慢后退。','!打开手机时它也能移动。','按 Tab 看室友的消息。'],radar}
}
function togglePhone(){
 if(!active()||view.dorm&&game.sealed)return;
 phone=!phone;intro=false;reset();document.body.classList.toggle('phoneUp',phone);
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
function resetRound(){
 reset();event(game.id);phone=intro=false;view.goals=game.goals;view.level=game.level;
 document.body.classList.remove('phoneUp');hunter.root.visible=game.haunted;
 nextBeat=t+1.1;foeSteps=0;view.walking=view.pace=view.running=0;steps=0;ttl=0;
 view.flushBirds=false;view.splatter=false;$('splat').hidden=true;view.serial=++serial;view.jump=0;view.trial=game.inTrial;
 view.takePhoto=game.level===2&&!game.inTrial;
 birdDue=!game.training&&(!game.inTrial&&(game.level>0||game.streak>0||game.round===1));
 view.echo=game.streak>0&&game.streak<4&&!game.inTrial?game.streak:0;
 $('notice').hidden=true;notify=0;
 if(game.phase==='proof')feedback(mobile?'对准脸，持续照亮 1.85 秒。':'按 1 对准它，保持光束照在脸上 1.85 秒。',4);
 else if(game.phase==='door')feedback('按 M 查室友最初的暗号，再走进对应光圈。',5);
 else if(game.level===3)feedback('沿三道绿灯撤离。回头用手电照住它！',4.2);
 else if(game.level===2)feedback('室友发来了一张背影照。M 打开手机，Tab 看附件。',4);
 else if(game.haunted)feedback('听到脚步了？用手电把它逼停。',3.5);
 if(game.streak&&game.streak<5&&!game.inTrial)knock(game.streak===4?5-game.knocks:2)
}
function start(training){
 close();menu=false;cut=null;scareTime=null;lock();enable(volume);
 $('hud').hidden=false;$('menu').hidden=true;$('cut').hidden=true;$('shock').hidden=true;
 $('splat').hidden=true;drops=0;panicSeen=0;
 game.newGame(training);save('knocks',game.knocks);thread=new Thread(game);resetRound();phone=intro=training;view.photo=null;view.takePhoto=false;
 page=training?0:1;offset=0;thread.unread=training?0:3;view.stainEnd=0;
 document.body.classList.toggle('phoneUp',phone);buzz();
 if(!training)preview(thread.all.at(-1))
}
function enterDorm(){
 const lastCode=read('knocks',null);
 phone=intro=false;cut=null;scareTime=null;menu=true;
 reset();game=new EchoNight(lastCode);view.dorm=game;look=controls(game,view);
 Object.assign(view,{light:false,phone:null,jump:0,sway:0,pace:0,running:0,walking:0,goals:[],splatter:false,takePhoto:false});
 $('air').style.setProperty('--fear',0);$('air').style.setProperty('--grain',.044);
 document.body.classList.remove('phoneUp');
 document.body.classList.add('dorm');
 $('hud').hidden=$('menu').hidden=$('splat').hidden=$('cut').hidden=$('shock').hidden=true;
 overlay('intro2',invitation(game,lastCode,mobile)+btn('start2','走进四楼',true)+btn('done','返回首页'));
 enable(volume);knock(game.knocks);
 $('start2').onclick=()=>{
  close();menu=false;lock();enable(volume);
  page=1;offset=0;ttl=0;notify=0;steps=0;thread=game;
  $('notice').hidden=true;$('hud').hidden=false;last=performance.now();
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
 $('menu').hidden=true;
 overlay('prologue',`<section id="tape">
 <div class="cam"><span class="rec">REC</span> CAM 03　 /　 残留音轨</div>
 <h2>谁在替我拍？</h2>
 <p><time>00:11</time>我叫林砚，住 412，给校电影社掌镜。收工回寝，才发现相机忘在了京师广场。室友牛牛答应给我留门。</p>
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
 thread.end(id,game);tapes.register(1,id)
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
  chime();thread.queue(g,[['你也听到敲门声了吗？'],['记得暗号。别回错门。']]);
  transition('第 01 次夜巡','你走了十几步，又回到了原地。\n正常往前，异常返回。',()=>{g.begin();resetRound()});return
 }
 if(e.kind==='choice'){
  save('found',[...found]);
  const first=thread.choice(g,e);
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
 game.lamp=!game.lamp;note(-1750,.125,.31)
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
 if(!active())return;
 if(reel){
  if(!locked&&e.button===0){
   canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId,0];
   if(e.pointerType==='mouse'&&!mobile)lock()
  }
  return
 }
 if(view.dorm&&game.phase==='rewind'){startChase();return}
 if(!locked){
 canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId,0];if(e.pointerType==='mouse'&&!mobile)lock()
 }else if(phone&&page===2&&e.button===0)takePicture();
 else if(phone||e.button===2)togglePhone();else if(e.button===0)toggleTorch()
};
canvas.onpointermove=e=>{
 if(!drag||locked||drag[2]!==e.pointerId)return;
 const x=e.clientX-drag[0],y=e.clientY-drag[1];rotate(x,y);drag[3]+=Math.hypot(x,y);drag[0]=e.clientX;drag[1]=e.clientY
};
canvas.onpointerup=e=>{
 if(reel){
  if(!locked&&drag?.[2]===e.pointerId&&drag[3]<8&&!mobile)useDeck('use');
  drag=null;return
 }
 if(drag?.[2]===e.pointerId&&drag[3]<8&&phone){if(page===2)takePicture();else togglePhone()};drag=null};
canvas.onlostpointercapture=()=>drag=null;
document.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.code;
 if(modal==='reelIntro'&&k==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();($('continueReel')||$('beginReel')).click();return}
 if(modal==='intro2'&&k==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();$('start2').click();return}
 if(modal==='prologue'&&k==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();$('begin').click();return}
 if(k==='Escape'){
 if(modal==='pause'||modal==='end')return;
 if(modal){$('done')?.click();return}
 if(!menu)pause();return
 }
 if(menu&&!modal&&['ArrowUp','ArrowDown','KeyW','KeyS','Enter'].includes(k)){
  const b=[...document.querySelectorAll('#startPanel button')];let i=b.indexOf(document.activeElement);
  if(k==='Enter'){if(document.activeElement?.tagName!=='BUTTON')$('play').click();return}
  e.preventDefault();i=i<0?0:(i+(['KeyW','ArrowUp'].includes(k)?-1:1)+b.length)%b.length;b[i].focus();return
 }
 if(!active())return;
 if(k==='KeyP'){pause();return}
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
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{reset();if(!menu&&!modal)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();enable(false)}else if(modal==='prologue'||modal==='intro2'||modal==='reelIntro')enable(volume)});
for(const b of document.querySelectorAll('[data-code]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.code)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.code)
}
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
 text('bindings',phone?(page?'Tab 夜巡 / 雷达　　滚轮 翻阅　　M 收起':'Tab 室友聊天　　M 收起手机')+(g.haunted?'　·　时间仍在流逝':''):rejected?'点击锁定视角　·　拖动也可转头':mobile?'':g.phase==='proof'?'1 对准　　F 手电　　保持照明':g.training?'WASD 行走　　E 木铎　　1 对准　　Shift 跑　　M 手机　　Esc 暂停':(g.phase==='decide'?'E 木铎　　':'')+(g.goals.length===2?'1 / 2 对准　　':'1 对准　　')+'F 手电　　M 手机'+(thread.unread?' ('+thread.unread+')':''));
 text('caption',ttl>0?caption:'');
 if(!hide)for(let i=0;i<2;i++){
 const el=$('target'+i),goal=g.goals[i];el.hidden=!goal;
 if(!goal)continue;
 const d=distance(p,goal),ang=g.yaw-angle(p,goal),x=Math.sin(ang),z=Math.cos(ang);
 const slope=x/Math.max(.1,z);
 const side=Math.abs(slope)>camera.aspect*.48||z<.1;
 const screenX=side?(x>0?.89:.11):clamp(.5+.8*slope/camera.aspect,.12,.88);
 el.style.left=(100*clamp(screenX,Math.min(.27,85/innerWidth),1-Math.min(.27,85/innerWidth)))+'%';
 el.style.top=(side?(i?61:44):clamp(46+g.pitch*60+30/Math.max(1,d),24,68))+'%';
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
 effect(e);if(!active())return;
 const incoming=thread.step(g.elapsed,phone&&page===1);
 if(incoming){
  if(phone&&page===1){if(offset)offset++;note(460,.13,.044)}
  else if(!phone)preview(incoming)
 }
 if(panicSeen!==g.panic){panicSeen=g.panic;shock(()=>feedback('稳住呼吸。离它远一点。',2));return}
 if(birdDue&&!phone&&g.elapsed>(g.level?1.12:1.54)-Math.min(.81,view.pace*.17)){view.flushBirds=true;birdDue=false}
 }
 }
 view.pace+=intro?0:g.moved;
 view.walking+=(Number(g.moved>.001)-view.walking)*Math.min(1,dt*10);
 view.running+=(Number(g.running)-view.running)*Math.min(1,dt*10);
 view.lookX=clamp(view.lookX,-2,2)*Math.exp(-dt*8);view.lookY=clamp(view.lookY,-2,2)*Math.exp(-dt*8);
 if(view.pace>steps+1.38){steps=view.pace;step(footToggle++%2)}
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
 view.san=g.san;view.freeze=g.freeze;view.elapsed=g.elapsed;view.goals=g.goals||[];view.level=view.dorm?g.errors:g.level;view.phone=phone?message():null;view.sway=stress;
 view.light=g.lamp&&!phone;view.time=view.dorm?g.clock:clock();view.switchOn=g.lamp;
 camera.position.set(g.player.x,(view.dorm?1.594:1.735)+.009*Math.sin(t*1.66)+view.walking*.032*Math.sin(view.pace*4.5),g.player.z);
 camera.rotation.set(g.pitch,g.yaw,.006*Math.sin(view.pace*2.2)*view.walking+.012*stress*Math.sin(t*12),'YXZ');
 $('air').style.setProperty('--fear',.47*stress);$('air').style.setProperty('--grain',.044+.086*stress);
 if(view.dorm)hallHUD(g,phone,mobile,page,ttl>0?caption:'');else ui()
}
function frame(now){
 const dt=clamp((now-last)/1000,.001,.12);last=now;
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
 if(!modal&&!cut&&!scareTime)draw(t,menu,view.light,view,dt)
 }
 }
 requestAnimationFrame(frame)
}
home();draw(0,true,false,view);$('loading').hidden=true;requestAnimationFrame(frame)
}
main().catch(e=>{console.error(e);$('loading').textContent='请用开启图形加速的新版 Edge 或 Chrome 打开。 '+e.message})
