import {world} from './world.js';
import {enable,note,chime,buzz,step} from './audio.js';
import {Night,archive,clamp,distance,angle,endings} from './engine.js';
const $=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('js.v2.'+k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem('js.v2.'+k,JSON.stringify(v))}catch{}};
const found=new Set(read('found',[])),unlocked=new Set(read('ends',[]));
const btn=(id,txt,primary=false)=>'<button id="'+id+'" class="'+(primary?'mainBtn':'other')+'">'+txt+'</button>';
const info='<p>WASD 行走，移动鼠标转身。Shift 奔跑，F 或左键切换手电，M 或右键抬起手机。Esc 暂停并放开鼠标。触屏可用方向键、拖动转头。</p><p>按 1 对准观察点或前进方向，按 2 对准返回方向，再按 W 走到光圈内。方向键也能转头。</p>';
const rules='<p>无异常往前走，发现异常原路返回。连续判断正确五次归寝。每次走错都会让广场更暗，失误不会因答对而消除。</p><p>看见留校生，拿手电照住它，倒退着走。第三次失误后，180 秒内穿过三道绿灯才能逃生。被抓到或超时就会永远留校。</p>';
const pad=x=>String(Math.floor(x)).padStart(2,'0');
async function main(){
const {canvas,camera,draw,event,hunter,obstacles}=await world();
const game=new Night(obstacles,found);
const keys=new Set();
let menu=true,modal='',phone=false,intro=false,cut=null,drag=null,locked=false,rejected=false;
let t=0,last=0,warning='',caption='',ttl=0,nextBeat=0,steps=0,foeSteps=0,footToggle=0;
let volume=read('sound',true),sens=read('sens',1),view={sway:0,level:0,walking:0,running:0,pace:0,lookX:0,lookY:0,goals:[]};
const mobile=navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('mobile',mobile);
const label=()=>volume?'声音　开':'声音　关';
const active=()=>!menu&&!modal&&!cut;
function sound(){
 volume=!volume;enable(volume);save('sound',volume);if(volume)note(390);
 $('sound').textContent=label();if($('audio'))$('audio').textContent=label()
}
$('sound').textContent=label();$('sound').onclick=sound;
function reset(){keys.clear();drag=null;view.lookX=view.lookY=0}
function unlock(){if(document.pointerLockElement===canvas)document.exitPointerLock()}
function feedback(text,seconds=3){ttl=seconds;caption=text}
function refused(){
 if(locked||menu||modal)return;
 rejected=true;feedback('未锁定鼠标 · 点击画面重试，或按住拖动转头',5)
}
function lock(){
 if(mobile||locked||menu||modal)return;
 if(!canvas.requestPointerLock){refused();return}
 try{const task=canvas.requestPointerLock();task?.catch(refused)}catch{refused()}
}
document.addEventListener('pointerlockchange',()=>{
 const before=locked;locked=document.pointerLockElement===canvas;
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
 overlay('archive','<div class="cam">ARCHIVE　/　'+found.size+' OF 8</div><h2>异闻图鉴</h2>'+entries+'<p>结局　'+endings.map((e,i)=>unlocked.has(i)?e:'？').join('　/　')+'</p>'+btn('done','返回',true));
 $('done').onclick=back
}
function settings(){
 const hold=!menu;
 overlay(hold?'pause':'help','<div class="cam">CAM 03　/　'+(hold?'PAUSED':'SETTINGS')+'</div><h2>'+(hold?'录像暂停':'操作与设置')+'</h2>'+
 (hold?btn('resume','继续夜巡',true):'')+
 '<label>鼠标灵敏度<input id="sense" type="range" min=".25" max="2.5" step=".05" value="'+sens+'"><span id="ratio">'+sens.toFixed(2)+'</span></label>'+
 btn('audio',label())+info+rules+(hold?btn('quit','结束本局，返回首页'):btn('done','返回首页',true)));
 $('audio').onclick=sound;
 $('sense').oninput=e=>{sens=+e.target.value;save('sens',sens);$('ratio').textContent=sens.toFixed(2)};
 if(hold){$('resume').onclick=resume;$('quit').onclick=home}else $('done').onclick=close
}
function pause(){if(!menu&&!modal){settings();enable(false)}}
function resume(){close();lock();enable(volume);last=performance.now()}
$('book').onclick=()=>archivePanel(close);$('help').onclick=settings;
$('about').onclick=()=>{
 overlay('about','<div class="cam">JINGSHI　/　VOL. 01</div><h2>失联录像</h2><p>京师异闻录 · 木铎无声　v0.2<br>虚构故事，与现实中的校园事件无关。</p><p>场景改编自 Xiang-Sanshan 的 <a target="_blank" rel="noopener" href="https://github.com/Xiang-Sanshan/bnu-jingshi-blender/tree/v2.0.0">《风过木铎》与《木铎金声 · 京师广场》v2</a>，经 gdl1605/BNU 转制。可授权部分沿用 <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。雕塑、标志等第三方权利见原作许可。</p><p>本作重新处理模型、材质与灯光，自制角色、手套和道具。照片取自游戏内虚拟场景，未调用设备摄像头。</p><p class="gray">Three.js · meshoptimizer　/　MIT<br>图鉴、结局与偏好保存在本浏览器。</p>'+btn('done','返回',true));
 $('done').onclick=close
};
function home(){
 menu=true;close();unlock();enable(false);cut=null;phone=intro=false;
 $('menu').hidden=false;$('hud').hidden=true;$('cut').hidden=true;
 $('tally').textContent=found.size+' / 8';
 document.body.classList.remove('phoneUp');
 hunter.root.visible=false;event(-1);view.goals=[];view.sway=0;
 $('air').style.setProperty('--fear',0);$('air').style.setProperty('--grain',.065)
}
function clock(){return '00:'+pad(13+game.round*2)}
function message(){
 const g=game,base={time:clock(),percent:17};
 if(intro||!g.level)return {...base,tag:'群公告  /  00:13',heading:'夜间留校管理群（13）',lines:[
 '广场上的时间停了。','先看一遍正常的广场。','','木铎只有一座，拱梁朝下。','灯光暖白，月亮没有血色。','台边不该有人。','','!正常就前进，异常就返回。','连续五次走对，你才能回去。','','!走错了，别让它靠近你。', '用手电照住它。']};
 const radar={x:g.player.x,z:g.player.z,fx:g.foe.x,fz:g.foe.z,yaw:g.yaw};
 if(g.level===2&&view.photo)return {...base,tag:'新消息  /  未知设备',heading:'这是谁拍的？',photo:view.photo,lines:['我就在你身后。','!抬头。'],radar};
 return {...base,tag:'异常定位  /  信号微弱',heading:g.level===3?'门禁关闭倒计时':'附近有两台设备',lines:g.level===3?
 ['应急电源只能维持三分钟。','按顺序穿过三道绿灯。','留校生不会自己停下。','!用手电逼停它，转身跑。','路标可以给手电补电。']:
 ['已经有几盏路灯熄灭了。','这不算新的异常。','!红点是跟着你的东西。','照住它，慢慢后退。','打开手机时它也能移动。'],radar}
}
function togglePhone(){
 if(!active())return;
 phone=!phone;intro=false;reset();document.body.classList.toggle('phoneUp',phone);
 if(phone)buzz();else note(-1200,.105,.19);
 if(!phone&&game.training&&game.phase==='look')feedback('走进观察光圈，记住木铎和周围的样子。',3)
}
function toggleTorch(){
 if(!active()||phone)return;
 if(game.power<=0){feedback('电量耗尽 · 去下一个绿灯标记补电',1.6);return}
 game.lamp=!game.lamp;note(-1750,.125,.31)
}
function resetRound(){
 reset();event(game.id);phone=intro=false;view.goals=game.goals;view.level=game.level;
 document.body.classList.remove('phoneUp');hunter.root.visible=game.level>0;
 nextBeat=t+1.1;foeSteps=0;view.walking=view.pace=view.running=0;steps=0;ttl=0;
 if(game.level===1)feedback('它在移动。照住它，或转头看住它。',3.5);
 if(game.level===2){view.takePhoto=true;buzz();feedback('陌生人发来一张照片　[ M ]',4)}
 if(game.level===3)feedback('跟着绿灯跑。回头用手电照住它！',4.2)
}
function start(training){
 close();menu=false;cut=null;lock();enable(volume);
 $('hud').hidden=false;$('menu').hidden=true;$('cut').hidden=true;
 game.newGame(training);resetRound();phone=intro=training;view.photo=null;view.takePhoto=false;
 document.body.classList.toggle('phoneUp',phone);buzz()
}
$('play').onclick=()=>start(true);
function transition(title,body,fn,duration=2.65){
 reset();cut={fn,time:duration};phone=intro=false;document.body.classList.remove('phoneUp');
 $('cut').innerHTML='<div><div class="red cam">CAM 03　/　'+clock()+'</div><h2>'+title+'</h2><p>'+body+'</p></div>';$('cut').hidden=false
}
function finish(id,why){
 unlocked.add(id);save('ends',[...unlocked]);reset();cut=null;$('cut').hidden=true;
 phone=false;document.body.classList.remove('phoneUp');$('hud').hidden=true;
 if(id===1){note(39,2,.49);note(-142,1.4,.83);buzz()}else chime(265);
 const story=['室友发来一条消息。<br>“你刚才去哪儿了？上铺一直有人在翻身。”','夜间留校管理群（14）<br>你已成为新的群管理员。','手机里多了一段录像。<br>最后一帧，镜头正对着你的背影。'][id];
 overlay('end','<span class="cam">END　/　0'+(id+1)+'</span><h2>'+endings[id]+'</h2><p>'+why+'</p><div class="record red">'+story+'</div><p>夜巡 '+game.round+' 次　·　失误 '+game.level+' 次</p><p class="gray">'+game.log.join('　')+'</p>'+btn('again','再次夜巡',true)+btn('records','异闻图鉴　'+found.size+' / 8')+btn('home','返回首页'));
 $('again').onclick=()=>start(false);$('home').onclick=home;
 $('records').onclick=()=>archivePanel(()=>finish(id,why))
}
function effect(e){
 if(!e)return;
 const g=game;
 if(e.kind==='end'){finish(e.id,e.why);return}
 if(e.kind==='pass'){chime(280);feedback('路标已激活　·　手电补电 12%',2);return}
 if(e.kind==='observe'){
 note(680,.18,.04);
 feedback(g.training?'记住现在的广场。转向前主楼，走进绿色光圈。':'检查木铎、月亮、灯色与台边。',3.2);
 return
 }
 if(e.kind==='tutorial'){
 chime();transition('第 01 次夜巡','你走了十几步，又回到了原地。\n正常走向前主楼，异常就原路返回。',()=>{g.begin();resetRound()});return
 }
 if(e.kind==='choice'){
 save('found',[...found]);
 if(e.ok)chime(177+g.streak*18);else{note(-410,.84,.72);note(53,2.1,.51);note(83,1.8,.24,.18)}
 if(g.streak===5){finish(0,'05:47，宿舍楼下的门禁亮起了绿灯。');return}
 const consequence=['','路灯熄灭了一半。背后的脚步多了一双。','它开始跑了。只有手电能让它停下。','全校停电。180 秒内穿过三道绿灯。'];
 transition(e.ok?'记录相符　·　'+e.name:'走错了　·　'+e.name,e.detail+'\n'+(e.ok?'连续正确　'+g.streak+' / 5':consequence[g.level]),()=>{
 if(g.level===3)g.startChase();else g.begin();resetRound()
 },e.ok?2.15:3.4)
 }
}
function rotate(dx,dy){
 if(!active()||intro)return;
 const k=(mobile?.0043:.00205)*sens;
 game.yaw-=k*dx;game.pitch=clamp(game.pitch-k*dy,-1.48,1.48);
 view.lookX-=dx*.012;view.lookY+=dy*.01
}
document.addEventListener('mousemove',e=>{if(locked)rotate(e.movementX,e.movementY)});
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(!active())return;
 if(!locked){
 canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId,0];if(e.pointerType==='mouse'&&!mobile)lock()
 }else if(phone||e.button===2)togglePhone();else if(e.button===0)toggleTorch()
};
canvas.onpointermove=e=>{
 if(!drag||locked||drag[2]!==e.pointerId)return;
 const x=e.clientX-drag[0],y=e.clientY-drag[1];rotate(x,y);drag[3]+=Math.hypot(x,y);drag[0]=e.clientX;drag[1]=e.clientY
};
canvas.onpointerup=e=>{if(drag?.[2]===e.pointerId&&drag[3]<8&&phone)togglePhone();drag=null};
canvas.onlostpointercapture=()=>drag=null;
document.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.code;
 if(k==='Escape'){
 if(modal==='pause'||modal==='end')return;
 if(modal){$('done')?.click();return}
 if(!menu)pause();return
 }
 if(!active())return;
 if(k==='KeyP'){pause();return}
 if(k==='KeyM'||(phone&&['Space','Enter'].includes(k))){e.preventDefault();togglePhone();return}
 if(intro)return;
 if(k==='KeyF'){toggleTorch();return}
 if(k==='Digit1'||k==='Digit2'||k==='Space'){
 e.preventDefault();const dest=game.goals[k==='Digit2'?1:0];if(dest)game.aim(dest);return
 }
 keys.add(k)
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{reset();if(!menu&&!modal)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();enable(false)}});
for(const b of document.querySelectorAll('[data-code]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.code)};
 b.onlostpointercapture=()=>keys.delete(b.dataset.code)
}
$('mobileTorch').onclick=toggleTorch;$('mobilePhone').onclick=togglePhone;$('mobilePause').onclick=pause;
function text(id,val){if($(id).textContent!==val)$(id).textContent=val}
function ui(){
 const g=game,p=g.player,escape=g.phase==='escape';
 const hide=phone;
 for(const id of ['target0','target1','aim','goal','caption'])$(id).hidden=hide;
 const c=g.training?'正常参照':escape?'紧急撤离':'夜巡 '+pad(g.round);
 if($('count').dataset.label!==c){$('count').innerHTML='<span class="rec">REC</span> '+c;$('count').dataset.label=c}
 if($('streak').dataset.s!==String(g.streak)){
 $('streak').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<g.streak?'lit':'')+'"></i>').join('');
 $('streak').dataset.s=g.streak
 }
 $('streak').hidden=escape;text('miss',g.training?'练习 · 不计分':escape?'已通过 '+g.leg+' / 3':'连对 '+g.streak+' / 5　失误 '+g.level+' / 3');
 text('goal',escape?'逃生　'+pad(g.clock/60)+':'+pad(g.clock%60):g.phase==='look'?'靠近木铎 · 检查广场':g.training?'练习 · 走到前主楼方向的绿灯':'正常往前　 /　 异常返回');
 text('batteryLabel',(view.light?'ON ':'OFF ')+Math.ceil(g.power)+'%');
 $('juice').style.width=g.power+'%';$('stamina').style.width=g.stamina+'%';
 text('position',g.exhausted?'力竭　/　恢复中':g.running?'RUN':'CAM 03');
 text('warning',!g.level?'':g.freeze?'它停下了':g.distance<6?'它就在附近':g.level===3?'它在追你':'有人跟着你');
 text('clock',clock()+':'+pad(g.elapsed%60));
 text('bindings',phone?'M  收起手机'+(g.level?'　·　时间仍在流逝':''):rejected?'点击锁定视角　·　拖动也可转头':mobile?'':g.ready&&!escape&&!g.training?'1 前进方向　·　2 返回方向　·　W 行走　·　F 手电　·　M 手机':'WASD 移动　·　1 对准路标　·　Shift 跑　·　F 手电　·　M 手机　·　Esc 暂停');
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
 ttl-=dt;
 if(!intro){
 g.yaw+=axis('ArrowLeft','ArrowRight')*dt*1.75;g.pitch=clamp(g.pitch+axis('ArrowUp','ArrowDown')*dt*1.48,-1.48,1.48);
 const f=axis('KeyW','KeyS'),r=axis('KeyD','KeyA');
 const a=g.yaw;
 const e=g.tick(dt,r*Math.cos(a)-f*Math.sin(a),-f*Math.cos(a)-r*Math.sin(a),keys.has('ShiftLeft')||keys.has('ShiftRight'),g.lamp&&!phone,phone);
 effect(e);if(!active())return
 }
 view.pace+=intro?0:g.moved;
 view.walking+=(Number(g.moved>.001)-view.walking)*Math.min(1,dt*10);
 view.running+=(Number(g.running)-view.running)*Math.min(1,dt*10);
 view.lookX=clamp(view.lookX,-2,2)*Math.exp(-dt*8);view.lookY=clamp(view.lookY,-2,2)*Math.exp(-dt*8);
 if(view.pace>steps+1.38){steps=view.pace;step(footToggle++%2)}
 const stress=g.level?clamp(1-g.distance/16,0,1):0;
 if(g.level){
 const {x,z}=g.foe,player=g.player;
 const facing=Math.atan2(player.x-x,player.z-z);
 hunter.root.position.set(x,.04,z);hunter.root.rotation.y=facing;
 hunter.pose(t,dt,g.speed,g.freeze,stress*stress);
 if(t>nextBeat){nextBeat=t+1.09-stress*.72;note(62,.31,.067+stress*.23);note(49,.18,.06+stress*.17,.14)}
 foeSteps+=dt*g.speed;
 if(foeSteps>1.06){foeSteps=0;const pan=Math.sin(g.yaw-angle(player,g.foe));note(-410,.38,.24+stress*.78,0,pan);note(66,.18,.05+stress*.19,0,pan)}
 }
 view.goals=g.goals;view.level=g.level;view.phone=phone?message():null;view.sway=stress;
 view.light=g.lamp&&!phone;
 camera.position.set(g.player.x,1.735+.009*Math.sin(t*1.66)+view.walking*.032*Math.sin(view.pace*4.5),g.player.z);
 camera.rotation.set(g.pitch,g.yaw,.006*Math.sin(view.pace*2.2)*view.walking+.012*stress*Math.sin(t*12),'YXZ');
 $('air').style.setProperty('--fear',.75*stress);$('air').style.setProperty('--grain',.066+.09*stress);
 ui()
}
function frame(now){
 const dt=clamp((now-last)/1000,.001,.12);last=now;
 if(!document.hidden&&!modal){
 if(cut){
 cut.time-=dt;
 if(cut.time<=0){const fn=cut.fn;cut=null;fn();$('cut').hidden=true}
 }
 if(!cut){
 t+=dt;
 if(!menu)update(dt);
 if(!modal&&!cut)draw(t,menu,view.light,view,dt)
 }
 }
 requestAnimationFrame(frame)
}
home();draw(0,true,false,view);$('loading').hidden=true;requestAnimationFrame(frame)
}
main().catch(e=>{console.error(e);$('loading').textContent='请用开启图形加速的新版 Edge 或 Chrome 打开。 '+e.message})


