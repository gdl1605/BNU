import {angle} from './engine.js';
import {doorAt,words,chaseSeconds} from './echo.js';
import {note,score,chime} from './audio.js';
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const bullets=n=>'●'.repeat(n)||'─';
function text(id,value){
 const el=$(id);if(el.textContent!==value)el.textContent=value
}
export const echoHelp='<p>第二夜 · 四楼回声</p><p>空格对准下一处蓝灯，W 靠近。到门前，按 1 看左门、2 看右门，按 E 回应选中的门。三段录音依次靠听声、关灯看门缝、开灯照门牌来辨认。门牌小灯和屏幕圆点同步显示敲击，静音也能玩。</p><p>查寝铃响时，按 F 关灯，M 收手机，松开移动键。等脚步过去再走。三次暴露或回错门会被留下。</p><p>倒带后跑向 412。按 Q 可以回头看，空格转回前方。走近拦路的人，按 M 举起手机，空格对准，按 E 或左键拍下。拍完自动收起，马上继续走。跟在后面的人一旦追上来，这局就结束了。</p><p>到 412 按 2 转向，E 贴近门锁，按 1、2、3 分别敲一、两、三下。按录音的先后顺序回敲三组。M 打开聊天，Tab 看录音。</p>';
export function invitation(run,old,mobile,lead='昨晚从京师广场带回来的相机又在转。'){
 return `<section id="tape" class="dormTape">
 <div class="cam"><span class="rec">REC</span> CAM 03　 /　 第 二 夜</div>
 <h2>四楼回声</h2>
 <p><time>00:12</time>${lead}我睡上铺，牛牛睡下铺。回放里，床上躺着两个我。</p>
 <p><time>00:13</time>走廊的尽头，412 从里面反锁了。牛牛的声音却从两边的门后交替传来。</p>
 <blockquote>“林砚，我只敲${words[run.knocks]}下。把我的三段敲门声录回来，照原样敲，门就能开。”<small>牛牛　/　${old?'昨晚约好的暗号':'置顶语音'}　·　00:14</small></blockquote>
 <p class="cold">${mobile?'走近蓝灯，点左右看门，点回应。':'走近蓝灯。1 看左门，2 看右门，E 回应。'}<br>查寝铃响，关灯、收手机、站住。</p></section>`
}
export function echoPhone(g,page,offset,mobile=false){
 const data={time:g.clock,percent:Math.max(2,28-Math.floor(g.elapsed/27))};
 if(page===2&&g.canFilm){
  const {dist,ready,early,far}=g.shotInfo;
  return {...data,film:true,frame:Math.floor(g.elapsed*12),ready,distance:dist.toFixed(1),number:g.filmed+1,
   status:ready?'已对焦　/　按快门':far?'收起手机，再走近些':early?'等待开门':'请对准'+(g.bed?'上铺':'人影')}
 }
 const sequence=g.track.map(n=>words[n]).join('　');
 if(page===1)return {...data,history:g.all,offset,rev:'floor'+g.changed+':'+g.rule+':'+g.all.at(-1).s,
  pin:g.track.length?'录到的敲声　'+sequence:'牛牛　/　昨晚的暗号　敲'+words[g.knocks]+'下'};
 return {...data,tag:'CAM 03   /   宿舍录音',hasCamera:g.canFilm,heading:'四楼回声',lines:[
  ...[0,1,2].map(i=>'0'+(i+1)+'    '+(g.track[i]?bullets(g.track[i])+'   '+words[g.track[i]]+'声':'等待收音')),'',
  '!'+g.rule,'','铃响就关灯收手机。','有人经过时不要动。','到 412 按顺序回敲。','','!时间仍在走。',mobile?'点「收起」。':'按 M 收起。']}
}
export function audioCue(g,e){
 const wood=(amp,delay,pan)=>{
  note(-555,.127,amp,delay,pan);note(151,.224,amp*.31,delay+.007,pan);
  note(86,.21,amp*.29,delay+.003,pan);
  note(-268,.27,amp*.26,delay+.098,-pan*.6)
 };
 if(e.kind==='knock'){
  const p=doorAt(g.pair.id+e.k);
  const pan=Math.sin(g.yaw-angle(g.player,p)),dist=Math.hypot(g.player.x-p.x,g.player.z-p.z);
  wood(.76/Math.max(1,dist*.55),0,pan*.83)
 }
 if(e.kind==='reply')for(let j=0;j<e.n;j++)wood(.59,.285*j,0);
 if(e.kind==='alarm')for(const delay of [.62,1.09,1.58]){
  note(522,.79,.082,delay);note(733,.84,.079,delay);note(1073,.55,.052,delay)
 }
 if(e.kind==='clear'){note(-379,.72,.52);note(83,.86,.16,.11)}
 if(e.kind==='reveal')note(g.pair.real===e.k?343:235,.38,.055);
 if(e.kind==='rewind'){
  for(let j=0;j<8;j++){note(-1600+120*j,.21,.26,.092*j);note(605-56*j,.16,.027,.092*j)}
  note(54,1.55,.18,.59)
 }
 if(e.kind==='shutter'){
  note(-2405,.073,.68);note(-780,.11,.38,.073);note(312,.075,.091,.082);note(-1135,.72,.26,.12);
  note(81,.91,.21,.14)
 }
 if(e.kind==='chase'){note(43,2.2,.33);note(-1111,.59,.38,.34);note(52,1.98,.27,.46)}
 if(e.kind==='latch'){note(-1291,.13,.36);note(188,.28,.11,.18)}
 if(e.kind==='unlock'){note(-473,.27,.59,.45);chime(107);note(-746,1.4,.36,.74);note(84,2.6,.22,1.2)}
}
export function pressure(g){
 const pass=g.phase==='pass',chase=g.runningClock;
 const danger=chase?Math.min(1,Math.max(1-g.timer/chaseSeconds,1-g.toGuard/13)):0;
 const stress=pass?.65+.31*Math.sin(Math.PI*g.timer/8.2):chase?.59+.39*danger:.13+.18*g.errors;
 score(chase?3:pass?2:g.errors,stress,true);
 if(g.elapsed>g.nextBeat&&(pass||chase)){
  const pan=pass?Math.sin(g.yaw)*Math.tanh(g.timer-1.85):-.27;
  g.nextBeat=g.elapsed+(pass?.45:.56-.25*danger);
  note(55,.32,.105+stress*.066);note(42,.17,.12,.14);
  const loud=pass?Math.max(.14,1-Math.abs(g.timer-1.8)/3):.26+.52*danger;
  if(pass||g.toGuard<6){note(1757,.23,.033*loud,.12,pan);note(2019,.27,.041*loud,.16,pan)}
  note(-414,.27,loud,0,pan);note(-1015,.19,loud*.28,.11,pan)
 }
 return stress
}
const echoSummary=g=>g.track.length?'录音　'+g.track.map(bullets).join('  /  '):'收音  0 / 3';
export function hallHUD(g,phone,mobile,page,caption){
 const chase=g.runningClock,pass=g.phase==='pass',seek=g.phase==='seek';
 const far=!g.near,near=g.inspecting,k=g.facing;
 const film=phone&&page===2,shot=g.shotInfo,progress=g.track.length;
 const bind=g.blocker&&shot&&!shot.far;
 const hud=$('hud');hud.dataset.phase=g.phase;
 hud.dataset.stage=String(g.stage);
 hud.dataset.near=g.near?'yes':'no';
 hud.dataset.look=String(k);
 hud.dataset.copies=String(g.filmed);
 hud.dataset.page=film?'camera':phone?(page?'chat':'tape'):'down';
 hud.dataset.shot=shot?(shot.far?'far':shot.ready?'ready':'close'):'none';
 $('rewind').hidden=g.phase!=='rewind';
 text('count',chase?'REC   412':'REC   第 二 夜');
 text('miss','回声 '+progress+' / 3　失误 '+g.errors+' / 3');
 const streak=$('streak');
 if(streak.dataset.s!=='n'+progress){
  streak.dataset.s='n'+progress;
  streak.innerHTML=[0,1,2].map(i=>'<i class="'+(i<progress?'lit':'')+'"></i>').join('')
 }
 streak.hidden=false;text('position',g.exhausted?'力竭':'CAM 03　/　4F');
 $('stamina').style.width=g.stamina+'%';
 text('clock',g.clock+':'+pad(Math.floor(g.elapsed%60)));
 $('sanLine').style.width=g.san+'%';$('san').classList.toggle('low',g.san<45);text('sanNum','SAN '+g.san);
 text('batteryLabel',g.lamp&&!phone?'ON':'OFF');$('juice').style.width=g.lamp&&!phone?'100%':'0%';
 const secs=Math.max(0,Math.ceil(g.timer));
 text('warning',pass?'查寝中':chase?'脚步 '+Math.max(0,Math.round(g.toGuard))+' m　'+pad(secs)+'s':'');
 for(const id of ['target0','target1'])$(id).hidden=true;
 $('phoneKeys').hidden=!phone;$('older').hidden=$('newer').hidden=page!==1;
 $('frameTarget').hidden=$('shutter').hidden=!film;
 text('switchPage',page===2?'聊天':page?'录音':g.canFilm?'相机':'聊天');
 $('goal').hidden=phone&&!chase&&!pass;
 text('goal',g.answer&&mobile?'按录音顺序回敲三组':g.guide);
 $('aim').hidden=phone||g.answer||pass||g.sealed;
 $('echoDeck').hidden=phone||g.sealed;
 $('echoRooms').hidden=!near;
 let cue='',motion='';
 const hint=mobile?'沿蓝灯前进':'空格 对准　·　W 前进';
 if(seek){
  if(far){cue=hint}
  else{
   if(k===-1)cue=mobile?'点左右看门，确定后点回应':'按 1 看左门，2 看右门，E 回应';
   else if(g.read[k])cue=g.observation(k)+'　·　'+(mobile?'点回应':'E 回应');
   else if(g.stage===0)cue='听完这一组敲门声';
   else if(g.stage===1)cue=g.lamp?(mobile?'点手电关灯':'F 关灯，观察门缝'):'门缝下面……';
   else cue=!g.lamp?(mobile?'点手电开灯':'F 打开手电'):Math.abs(g.pitch)>.43?'抬起手电照住门牌':'保持照明　'+Math.floor(100*g.progress[k])+'%';
   for(const i of [0,1]){
    const o=$('listen'+i);
    o.classList.toggle('heard',g.pulse[i]>.05);
    o.classList.toggle('focused',i===k);
    const seen=g.observation(i);
    text('roomNo'+i,(mobile?'':'['+(i+1)+']　')+(g.target+i));
    text('sound'+i,seen||(g.stage===0?bullets(g.hits[i]):g.stage===1?'门缝':'门牌'))
   }
  }
 }else if(pass){
  const ready=!g.lamp&&!phone&&g.moved<.001;
  motion=g.timer>3.75?'还有 '+Math.ceil(g.timer-3.75)+' 秒':'不要出声';
  cue=!ready?(phone?'收起手机':g.lamp?(mobile?'点手电关灯':'立即按 F 关灯'):'松开移动键'):'保持安静';
 }else if(g.phase==='run'){
  cue=bind?(mobile?'点拍照，再按对准和快门':'M 举手机　·　空格 对准　·　E 拍照'):far?(mobile?'向前跑！':'空格 对准前方　·　Shift + W 跑'):(k===1?(mobile?'点回应':'E 贴近门锁'):(mobile?'点右门':'按 2 转向 412'))
 }else if(g.bed&&g.timer>1.84){
  cue=mobile?'镜头里，好像还有一个人。':'镜头里，好像还有一个人。　M';
 }else if(g.answer){
  motion='回敲　'+[0,1,2].map(i=>bullets(g.input[i])).join('  /  ');
  cue=mobile?'点 1、2、3 选择敲击次数':'1 一声　　2 两声　　3 三声　　⌫ 撤回';
 }
 $('echoReadout').hidden=!(g.answer||pass);
 text('echoReadout',motion);
 const aim=g.stage<3?g.goalName:'412';
 const dz=g.z-g.player.z;
 const rev=Math.cos(g.yaw-angle(g.player,{x:0,z:g.z}))<0;
 text('echoRoute',g.blocker?'分身　/　'+shot.dist.toFixed(1)+' m':far&&(seek||g.phase==='run')?(rev?'身后　':'')+aim+'　/　'+Math.ceil(Math.abs(dz))+' m':g.answer?'CAM 03　/　回拨':pass?'静　默':echoSummary(g));
 $('echoRoute').classList.toggle('urgent',chase||pass);
 $('caption').hidden=phone||g.sealed;
 text('caption',caption||cue);
 text('bindings',mobile?'':g.sealed?'':film?'空格 对准　　E / 左键 快门　　Tab 聊天　　M 收起':phone?'Tab 切页　　滚轮 翻记录　　R 重听　　M 收起　　时间仍在走':g.answer?'M 查看录音　·　Esc 暂停':g.phase==='run'?'Shift + W 跑　　空格 向前　　Q 回头　　M 手机　　Esc 暂停':g.bed?'M 手机　　空格 看上铺　　Esc 暂停':'WASD 行走　　1 / 2 看门　　E 回应　　F 手电　　M 手机　　Esc 暂停');
 $('touchListen').hidden=!mobile||phone||pass||g.sealed;
 $('touch1').hidden=$('touch2').hidden=!!g.blocker||g.bed;
 text('touch1',g.answer?'敲 1':'左门');
 text('touch2',g.answer?'敲 2':'右门');
 text('touch3',g.answer?'敲 3':g.canFilm?'拍照':'回应');
 text('touchAhead',g.answer?'撤回':'对准')
}
