import {clamp,angle} from './engine.js';

export const dormEndings=['下铺的呼吸','借宿','空床登记','最后一张合影'];
export const doorAt=n=>({x:n%2?-1.66:1.66,z:-2.3-Math.floor((n-401)/2)*3.8});
export const words=['零','一','两','三'];
export const chaseSeconds=42;
export class EchoNight{
 constructor(code,random=Math.random){
  const pick=n=>Math.floor(random()*n);
  this.knocks=[2,3].includes(code)?code:2+pick(2);
  const last=[1,2,3].filter(n=>n!==this.knocks);
  if(pick(2))last.reverse();
  this.pairs=[401+pick(2)*2,405+pick(2)*2,409].map((id,i)=>{
   const real=pick(2),n=[this.knocks,...last][i];
   return {id,real,counts:[0,1].map(k=>k===real||i?n:5-n)}
  });
  this.player={x:0,z:2.8};this.yaw=0;this.pitch=-.055;
  this.elapsed=0;this.phase='seek';this.stage=0;this.lamp=true;
  this.errors=0;this.san=100;this.stamina=100;this.exhausted=false;
  this.doubles=[{x:-.39,z:-5.3},{x:.44,z:-15.1}];this.filmed=0;this.shotAt=-5;
  this.shotTarget=null;this.developed=false;this.approach=null;this.chaseZ=11.3;this.topBunk={x:5.14,z:doorAt(412).z-.01};
  this.timer=0;this.track=[];this.input=[];this.queue=[];this.all=[];this.changed=0;this.unread=0;
  this.say('昨晚带回来的相机在自己倒带。','我');
  this.say('林砚，别回头。走廊里有两个你。');
  this.say('我出不了 412。帮我找回三段敲门声。');
  this.say('查寝铃一响，关灯，收手机，站住。');
  this.say(this.rule,'牛牛','pin');
  this.unread=0;this.queue=[];this.resetClues()
 }
 get clock(){
  const m=14+Math.floor(this.elapsed/60);
  return [Math.floor(m/60)%24,m%60].map(v=>String(v).padStart(2,'0')).join(':')
 }
 get rule(){return ['老暗号。只回敲'+words[this.knocks]+'下的那扇门。','关灯看门缝。别回脚下有影子的。','手电照门牌。找我画的月牙。','到 412，按录到的顺序敲回三组。'][this.stage]}
 get pair(){return this.pairs[this.stage]}
 get target(){return this.stage===3?412:this.pair.id}
 get z(){return doorAt(this.target).z}
 get near(){return Math.abs(this.player.z-this.z)<1.49}
 get facing(){
  if(!this.near||Math.abs(this.pitch)>.96)return -1;
  const first=this.stage===3?411:this.target;
  for(let k=0;k<2;k++){
   const a=angle(this.player,doorAt(first+k));
   if(Math.cos(this.yaw-a)>.831)return k
  }
  return -1
 }
 get answer(){return this.phase==='answer'}
 get runningClock(){return this.phase==='run'||this.answer}
 get sealed(){return this.phase==='rewind'||this.phase==='end'||this.developed}
 get blocker(){return this.phase==='run'?this.doubles[this.filmed]:null}
 get bed(){return this.phase==='open'&&!this.developed}
 get canFilm(){return !!this.blocker||this.bed}
 get inspectorSpeed(){return this.answer?.57:clamp(.68+Math.max(0,this.toGuard-7.5)*.33,.68,3.27)}
 get toGuard(){return this.chaseZ-this.player.z}
 get snapDelay(){return this.elapsed-this.shotAt<.62}
 get shotInfo(){
  if(!this.canFilm)return null;
  const goal=this.blocker||this.topBunk;
  const dist=Math.hypot(goal.x-this.player.x,goal.z-this.player.z);
  const a=angle(this.player,goal)-this.yaw;
  const pitch=Math.atan2(this.blocker ? .01 : .32,dist);
  const aligned=Math.cos(a)>.980&&Math.abs(pitch-this.pitch)<.225;
  const far=dist>6.6,early=this.bed&&this.timer<1.7;
  return {goal,dist,pitch,aligned,far,early,ready:aligned&&!far&&!early&&!this.snapDelay}
 }
 beginChase(){
  if(this.phase!=='rewind')return;
  this.phase='run';this.timer=chaseSeconds;this.stamina=100;this.exhausted=false;
  this.lamp=true;this.yaw=0;this.pitch=-.046;this.player={x:0,z:2.8};
  this.nextBeat=0;this.halt=false;this.emit('chase')
 }
 capture(){
  const shot=this.shotInfo;
  if(!shot||this.snapDelay)return;
  if(!shot.ready){
   this.emit('tip',{s:shot.far?'走近一点。':shot.early?'等门打开。':'把目标对准取景框。'});return
  }
  this.shotAt=this.elapsed;this.shotTarget=shot.goal;
  if(this.blocker){
   ++this.filmed;
   this.say(this.filmed===1?'照片里的人，挂着我的校园卡。':'第二张。它也在拍我。','我','photo').number=this.filmed;
   this.emit('shutter',{number:this.filmed})
  }else{
   this.developed=true;this.timer=0;
   this.say('上铺那张脸被拍进去了。','我','photo').number=3;
   this.emit('shutter',{number:3})
  }
  return this.all.at(-1)
 }
 get inspecting(){return this.phase==='seek'&&this.near}
 get stepTime(){return this.elapsed-this.tickAt}
 get guide(){
  if(this.phase==='pass')return this.timer>3.75?'查寝铃　·　关灯　收手机　站住':'别动。等它走过去。';
  if(this.phase==='rewind')return '录像倒带';
  if(this.phase==='open')return this.developed?'相纸上只剩我们两个。':'412　/　门开了';
  if(this.blocker)return '拍下拦路的分身　'+this.filmed+' / 2';
  if(this.answer)return '按录音顺序回敲三组　·　M 查消息';
  if(this.phase==='run')return this.near?'对准 412，贴近门锁':'去 412　·　别回头';
  return this.rule
 }
 get goalName(){return this.stage===3?'412':this.target+' / '+(this.target+1)}
 say(s,who='牛牛',type=''){
  const m={who,s,time:this.clock,type};
  this.all.push(m);this.changed++;if(who==='牛牛')this.unread++;
  return m
 }
 emit(kind,data={}){this.queue.push({kind,...data})}
 send(s,type=''){this.emit('message',{msg:this.say(s,'牛牛',type)})}
 resetClues(){
  this.progress=[0,0];this.read=[false,false];this.pulse=[0,0];this.hits=[0,0];
  this.tickAt=this.elapsed;this.nextKnock=0;this.side=0;this.sounds=0;
  this.halt=false;this.bait=false;this.nextBeat=0
 }
 aim(k){
  if(this.phase==='pass'||this.sealed||this.answer)return null;
  if(this.bed)return this.topBunk;
  if(!this.near||k===-1)return {x:0,z:this.z};
  return doorAt(this.stage===3?412:this.target+k)
 }
 observation(k){
  if(!this.read[k])return '';
  if(this.stage===0)return words[this.pair.counts[k]]+'声';
  if(this.stage===1)return k===this.pair.real?'门缝透光':'两只脚的影子';
  return k===this.pair.real?'粉笔月牙':'一枚手印'
 }
 strike(n){
  if(!this.answer||n<1||n>3||!Number.isInteger(n))return;
  this.input.push(n);this.emit('reply',{n});
  if(this.input.length<3)return;
  if(this.input.some((v,i)=>v!==this.track[i])){
   this.input=[];this.fail('顺序不对。别信其他设备，按录音重敲。');return
  }
  this.phase='open';this.timer=0;this.emit('unlock');this.called=false;this.lamp=false;
  this.say('门外是我。','我')
 }
 interact(){
  if(this.phase==='rewind'){this.beginChase();return}
  if(this.bed||this.sealed||this.phase==='pass'||this.answer)return;
  if(this.blocker){this.emit('tip',{s:'先举起手机，再用快门。'});return}
  const k=this.facing;
  if(!this.near||k<0){
   this.emit('tip',{s:this.near?'对准发光门牌。按 1 / 2 转身。':'沿走廊找到 '+this.goalName+'。空格对准，W 前进。'});return
  }
  if(this.phase==='run'){
   if(k!==1){this.emit('tip',{s:'这是 411。对面的门才是 412。'});return}
   this.approach={...this.player,t:0};
   this.phase='answer';this.emit('latch');return
  }
  if(!this.read[k]){
   this.emit('tip',{s:['听完一整组再回应。','关手电再看门缝。','开灯照住门牌，等暗记浮出来。'][this.stage]});return
  }
  if(k!==this.pair.real){this.fail(['答错了。它比牛牛多了一口气。','那双脚刚转向了你。','手印贴到了门的这一边。'][this.stage]);return}
  const n=this.pair.counts[k];
  this.track.push(n);this.say('录音 0'+this.track.length+'　'+(this.target+k)+' · '+words[n]+'声','我');
  this.emit('reply',{n});
  if(this.stage===2){this.next();return}
  this.phase='pass';this.timer=8.2;this.violation=0;this.bait=false;
  this.emit('alarm');this.say('查寝了。别亮屏，别动。')
 }
 next(){
  this.stage++;this.resetClues();
  if(this.stage<3){
   const reply=this.stage===1?
    ['刚刚有个人在走廊点名。念到你，我没敢答。','刚刚点到你，门外有人替你答了。','它念了两遍你的名字。两边都有人答。']:
    ['它走远了。开灯那句是谁发的？','别信刚才那句。那台设备在你上铺。','上铺那个人坐起来了。它正拿着我的手机。'];
   this.say(this.promise?.device===1&&this.stage===2?'你断开的那台设备又在试。它让你开灯，对吧？':reply[Math.min(this.errors,2)]);
   this.phase='seek';this.send(this.rule);this.emit('clear')
  }else{
   this.phase='rewind';this.timer=0;
   this.send('它下楼了，你慢慢来。','fake');
   this.say(this.promise?.device===2?'刚才你留下的声音，一直跟在你后面。':'别信另一台设备。它就在你后面。');
   if(this.promise?.signal===2)this.say('床梯上那段录音，最后一下翻身声在上铺。进去拍它。');
   if(this.promise?.signal===1)this.say('我手机在床边。你进来以后，就算它响了也别接。');
   this.say('按原顺序敲。'+this.track.map(n=>words[n]).join('、')+'。','牛牛','pin');
   this.say('两个跟你长得一样的，用手机拍掉。');
   this.emit('rewind')
  }
 }
 fail(reason,fatal=false){
  this.errors++;this.san=Math.max(0,100-this.errors*34);
  if(!fatal&&this.errors<3)this.say(this.errors===1?'查寝表上，我的名字怎么被描了两遍？':'我的床号，刚才从门上消失了。','我');
  this.say(reason,'牛牛','warn');
  if(fatal||this.errors>=3){this.stop(2);return}
  if(this.phase==='pass')this.next();
  this.emit('fail',{reason})
 }
 stop(id){
  this.phase='end';this.ending=id;
  this.say(['你终于进来了。那上铺的你怎么办？','进来吧。你刚才已经进来一次了。','查寝记录已改。412 上铺，空。','你把它留在相片里了。这次换我拍。'][id],id===2?'楼长':'牛牛',id===0||id===3?'':'warn');
  this.emit('ending',{id})
 }
 move(dt,dx,dz,sprint){
  const p=this.player,l=Math.hypot(dx,dz);
  if(this.approach){
   // E commits to the lock. Slide to the threshold so neither doorpost hides the bed.
   const a=this.approach;
   a.t=Math.min(1,a.t+dt/.55);
   const f=a.t*a.t*(3-2*a.t);
   p.x=a.x+(.41-a.x)*f;p.z=a.z+(this.z-a.z)*f;
   if(a.t===1)this.approach=null
  }
  if(!l)this.halt=false;
  const locked=this.halt||this.answer||this.sealed||this.bed;
  if(this.exhausted&&this.stamina>=30)this.exhausted=false;
  this.running=!!(l&&sprint&&!this.exhausted&&!locked);
  const step=locked?0:dt*(this.running?4.1:2.28)/(l||1);
  const x=clamp(p.x+dx*step,-.94,.94),before=p.z;
  let z=clamp(p.z+dz*step,-24.3,3.4);
  if(this.blocker)z=Math.max(this.blocker.z+2.26,z);
  // Stop on the centre line of a pair once. Releasing movement restores free walking.
  if(!locked&&Math.abs(before-this.z)>.001&&(before-this.z)*(z-this.z)<=0&&this.phase!=='pass'){
   z=this.z;this.halt=true
  }
  this.moved=Math.hypot(x-p.x,z-before);p.x=x;p.z=z;
  this.stamina=clamp(this.stamina+dt*(this.running&&this.moved?-23:17),0,100);
  if(this.stamina<=0)this.exhausted=true
 }
 tick(dt,dx=0,dz=0,sprint=false,phone=false){
  if(this.phase==='end'||this.phase==='rewind')return;
  this.elapsed+=dt;this.move(dt,dx,dz,sprint);
  for(let k=0;k<2;k++)this.pulse[k]=Math.max(0,this.pulse[k]-dt);
  if(this.phase==='open'){
   this.timer+=dt;
   if(this.developed){if(this.timer>2.4)this.stop(3);return}
   if(!this.called&&this.timer>=1.92){
    this.called=true;this.send('你也看见上铺了吗？镜头别放下。')
   }
   if(this.timer>=9.5)this.stop(this.errors?1:0);
   return
  }
  if(this.phase==='pass'){
   this.timer-=dt;
   if(this.timer<=0){this.next();return}
   if(this.timer<4.8&&!this.bait){
    this.bait=true;
    if(this.stage===1){
     if(this.promise?.device===1)this.say('我看不到路，快开灯。','牛牛','blocked');
     else this.send(this.promise?.reply===2?'是我，快把灯打开，我给你留着呢。':'我看不到路，快开灯。','fake')
    }
   }
   if(this.timer<3.75){
    this.violation=(this.lamp||phone||this.moved>.001)?this.violation+dt:0;
    if(this.violation>.22)this.fail(phone?'亮屏照出了你的脸。':this.lamp?'它顺着手电找到你了。':'它听见了你的脚步。')
   }
   return
  }
  if(this.runningClock){
   this.timer-=dt;
   this.chaseZ-=this.inspectorSpeed*dt;
   if(this.timer<=0||this.toGuard<.79)this.fail('它先一步替你敲了门。',true);
   return
  }
  if(Math.abs(this.player.z-this.z)<5.8&&this.elapsed>=this.nextKnock){
   const k=this.side,n=this.pair.counts[k];
   if(!this.sounds)this.hits[k]=0;
   this.pulse[k]=.23;this.sounds++;this.hits[k]=this.sounds;
   this.emit('knock',{k});this.nextKnock=this.elapsed+.34;
   if(this.sounds===n){
    if(this.stage===0&&this.near)this.read[k]=true;
    this.side=1-k;this.sounds=0;this.nextKnock=this.elapsed+1.02
   }
  }
  const k=this.facing;
  if(this.stage>0){
   for(const side of [0,1]){
    if(this.read[side])continue;
    const lit=this.stage===1?!this.lamp:this.lamp&&Math.abs(this.pitch)<.43;
    const watching=k===side&&!phone&&lit;
    this.progress[side]=clamp(this.progress[side]+dt*(watching?1:-2)/(this.stage===1?.68:1.12),0,1);
    if(this.progress[side]>=1){this.read[side]=true;this.emit('reveal',{k:side})}
   }
  }
 }
}
