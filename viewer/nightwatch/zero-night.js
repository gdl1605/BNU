// 第零夜 · 开机之前. A room, two voices and one recorder. This simulation has
// no DOM, audio context, browser storage or renderer dependency.
import {wordsOf,residue,pickup,lastNoise,lastCall} from './zero-memory.js';
const cap=x=>Math.max(0,Math.min(1,x));
const ease=x=>cap(x)**2*(3-2*cap(x));
const sideName=s=>s<0?'左边':'右边';
const bit=s=>s<0?1:2;
export const roomEndings=[
 {title:'留门',body:'两道白胶带还在他左手上。他进门时还喘着气，说了句「下次再也不拍夜戏了」。又过了一小时四十一分，桌上那台没装电池的相机亮了。',line:'00:11　林砚　又忘带钥匙了。你睡没？'},
 {title:'换铺',body:'他一进来就脱了手套。右腕的胶带下，藏着和我一模一样的痣。他把我手机调成静音，熟门熟路地钻进下铺。',line:'00:13　牛牛　等等。你刚下去？那上铺谁在翻身？'},
 {title:'片头留白',body:'我在门外捡起了那台相机。片头里有十几届场记，坐在我现在的位置，等上铺回来。镜头转过来的时候，他们都长着我的脸。',line:'次年九月　电影社新生　学长，412 那个等室友的怪谈，最早是你讲的吧？'},
 {title:'替我接一下',body:'我翻过照片。第一行写着「牛牛，住下铺」。第二行也是牛牛，后面是我搬进来的日期。两行中间挤着一行小字。「原场记留在上铺。替班的，等林砚回来。」',line:'00:11　林砚　我到楼下了。你怎么从两扇窗户，同时跟我招手？'}
];
export class ZeroNight{
 constructor({knocks=2,trueSide,low=false,steady=false,bond=0,reply=0,signal=0,device=0,returned=0,prior=null}={}){
  this.knocks=knocks===3?3:2;
  this.trueSide=trueSide===1||trueSide===-1?trueSide:Math.random()<.5?-1:1;
  this.low=low;this.steady=steady;this.bond=bond;this.reply=reply;
  this.signal=signal;this.device=device;this.returned=returned;
  this.prior=prior;this.early=false;this.intercepted=false;
  this.handledPhoto=false;this.turned=false;this.readBed=false;
  this.doublePrint=false;this.callFrame=0;
  this.queued=false;
  this.elapsed=0;this.timer=0;this.yaw=0;this.pitch=0;this.lamp=true;
  this.phase='inspect';this.spot='bed';this.side=0;this.film=false;
  this.stir=0;this.beat=0;this.knocking=0;this.caller=0;
  this.ending=null;this.open=0;this.erase=0;this.events=[];this.lines=[];
  this.bed=false;this.tape=false;this.ledger=false;this.rattle=false;
  this.heard=0;this.wrists=0;this.answers=0;this.frame=0;
  this.projected=0;this.delay=0;this.markedSide=0;this.recalled=null;this.message=null;this.question=null;
  this.pulseTime=0;this.beats=[];this.echoes=[];
  this.say(this.reply===1?'我答应给林砚留碗面。他又叮嘱了一遍，千万别放葱。':this.reply===2?'林砚说回来得晚，叫我给他留盏灯。':'林砚说去广场试个镜头，十分钟就回来。','牛牛');
 }
 get inLens(){return this.spot==='peephole'}
 get locked(){return this.phase==='opening'||this.phase==='finish'}
 get ready(){return this.bed&&this.tape&&this.ledger}
 get canChoose(){return this.inLens&&this.answers===3&&this.wrists===3&&!!this.frame}
 get canErase(){return this.canChoose&&this.rattle&&this.frame===3}
 get canReturnCall(){
  return !!(this.prior&&this.intercepted&&this.readBed&&this.turned&&this.canErase)
 }
 get returning(){return this.ending===3&&this.locked}
 get hints(){return {tape:this.tape,ledger:this.ledger,bed:this.bed,rattle:this.rattle,answers:this.answers,wrists:this.wrists,frame:this.frame}}
 emit(kind,data={}){this.events.push({kind,...data})}
 cue(name,side=0){this.emit('cue',{name,side})}
 say(s,who='牛牛',time=4.9,save=true){
  this.message={s,who,until:this.elapsed+time};
  if(save&&this.lines.at(-1)?.s!==s)this.lines.push({s,who,time:'22:30'});
  this.emit('line',{s,who})
 }
 tip(s){this.say(s,'412',3,false)}
 move(spot){
  this.queued=false;this.cancelCall();this.film=false;this.side=0;
  this.message=null;this.spot=spot;this.yaw=this.pitch=0;this.projected=0;
  this.delay=.21;this.cue(spot==='peephole'?'lens':'move')
 }
 aim(yaw,pitch){
  if(this.locked||this.question!==null)return;
  const h=this.inLens?.106:this.spot==='door'?.47:.58;
  this.yaw=Math.min(h,Math.max(-h,yaw));
  const w=this.inLens?.097:this.spot==='door'?.39:.33;
  this.pitch=Math.min(w,Math.max(-w,pitch))
 }
 go(phase){this.phase=phase;this.timer=0}
 tapDoor(){
  this.beats=[];this.heard=0;this.pulseTime=0;this.beat=0;this.knocking=0;
  for(const from of [-1,1])for(let i=0;i<this.knocks;i++){
   this.beats.push({from,at:.45+(from<0?0:1.86)+i*.345,idx:i})
  }
 }
 intercept(){
  if(!this.prior||this.intercepted)return;
  this.early=this.intercepted=true;
  const from=this.prior.side||-this.trueSide;
  this.caller=from;this.callUntil=this.elapsed+6.72;
  this.cue('pickup',from);
  this.say('我还没按拨号。'+sideName(from)+'的人已经把手机贴到了耳朵上。','通话　/　未拨出',3.1);
  this.echoes=[
   {at:this.elapsed+1.29,from,s:pickup[this.prior.id]},
   {at:this.elapsed+3.87,from,s:'你别光看我。照片背面，谁写的号码？'}
  ]
 }
 inspectPrint(back=false){
  if(!this.prior||this.locked||this.caller||this.question!==null||this.spot!=='desk'||!this.lamp)return false;
  if(back&&!this.handledPhoto)return false;
  if(back)this.turned=true;
  else this.handledPhoto=true;
  this.cue('paper');
  this.say(back?'这个字是我写的。号码也是我的。':'照片从门外往里拍。我还没走到门口。','相纸　/　'+(back?'背面':'22:30:03'));
  return true
 }
 call(){
  if(!this.side&&this.canReturnCall&&!this.film){this.question=4;this.cue('focus');return}
  if(!this.side||this.film||this.caller)return;
  const s=this.side;this.caller=s;
  this.queued=false;this.cue('dial',s);this.say('我拨的是林砚的号码。门外只有一部手机在响。','通话',2.45);
  const real=s===this.trueSide;
  const code=this.knocks===2?'两':'三';
  const familiar=this.reply===1?'我的面没放葱吧？上次我挑了半天。':this.reply===2?'我看见门缝底下有光。谢谢你，灯还留着。':this.signal===2?'奇怪。我不在，上铺怎么有动静？':'那杯豆浆还搁你桌上呢。';
  const other=this.device===2?'别删我。你答应让我说完。':this.reply===1?'我给你带了面。你那份没放葱。':this.reply===2?'灯我一直给你留着。快上来。':this.signal===2?'上铺那么黑，别再听了。':'豆浆搁桌上了。你那杯。';
  const live=this.bond>=2?'你先别开。你听，上铺还有人。':'门闩是不是又卡住了？你往上提一下。';
  const again=[
   '我刚才已经进去了。你为什么还在门后？',
   real?'下铺那个人，翻身的时候别让他看见你。':'我都躺下了。门外是谁接的电话？',
   '刚才那个空镜里，电话一直在响。',
   '刚才你拨回去，接电话的那个人还在听。'
  ][this.recalled];
  this.recalled=null;
  this.echoes=[
   {at:this.elapsed+1.01,from:s,s:again||(real?familiar:other)},
   {at:this.elapsed+3.87,from:s,s:real?live:'老规矩。敲'+code+'下，你就得给我开门。'}
  ];
  this.callUntil=this.elapsed+6.72
 }
 cancelCall(){this.caller=0;this.early=false;this.echoes=[];this.callUntil=0}
 switchFilm(){
  if(!this.inLens||this.caller)return;
  this.film=!this.film;this.projected=0;this.queued=false;
  this.cue(this.film?'tape':'lens');
  if(this.film)this.say('倒回三秒。门外那个人，也在往里拍。','CAM 03',3.1);
  else this.tip('现在。看清他自己手腕上的胶带。')
 }
 selectSide(s){
  if(!this.inLens||this.caller)return;
  this.queued=false;this.message=null;this.side=s;this.projected=0;this.yaw=this.pitch=0;
  this.delay=.39;this.cue('focus',s)
 }
 examine(){
  if(this.spot==='desk'){
   if(!this.lamp){this.tip('开台灯。借用单在相机包右边。');return}
   if(!this.tape){
    this.tape=true;this.cue('tear');
    this.say('他左手袖口开线了。出门前，我在他左腕缠了两条胶带，一长一短。');return
   }
   if(!this.ledger){
    this.ledger=true;this.cue('paper');
    this.say(this.returned&2?'我认得这个签名。那张归还单上，墨水还没干。04:12。':'相机包还空着，归还时间却填好了。明天凌晨四点十二。','借用单　06');return
   }
   this.say(this.returned&1?'这盒带子上的线头，怎么和我袖口断掉的那一截接上了？':'包里就剩一小卷磁带。侧面写着「00:12 原声」。');return
  }
  if(this.spot==='bed'){
   this.bed=true;this.cue('linen');
   if(this.lamp){this.say('上铺空着。被子还窝成他走前那样。怎么有股热气？');return}
   this.rattle=true;this.pillow=this.elapsed;
   if(this.prior&&!this.readBed){
    this.readBed=true;
    const {id,side}=this.prior,quote=wordsOf(id);
    this.cue(lastNoise(id),side);
    this.say('「'+quote+'」　'+residue[id],'上铺　/　我的声音',6.8);
    this.emit('voice',{s:quote,shade:2,side:0});return
   }
   this.say('我刚关了灯，空床里就有人说话。「拍门口的时候，给我留一格空的。」','上铺　/　原声');return
  }
  if(this.spot==='door'){
   if(!this.ready){this.tip('等一下。先检查上铺、胶带和借用单。');return}
   this.move('peephole');this.go('compare');
   if(!this.heard&&!this.beats.length)this.tapDoor();
   if(this.prior&&!this.intercepted)this.intercept();
   else this.say('他俩都知道暗号。连敲完往后退半步的毛病都一样。');return
  }
  if(!this.inLens)return;
  if(!this.side){this.tip('靠近左边或右边，分别核对。');return}
  const sign=bit(this.side);
  if(this.film){
   if(this.projected<.44){this.tip('等这帧底片清楚一点。');return}
   const voidFrame=this.side===this.trueSide;
   if(this.markedSide===this.side)this.markedSide=0;
   this.frame|=sign;this.cue('shutter',this.side);
   this.say(voidFrame?'这一格里，门外连影子都没有。':'镜头里那台相机，也亮着红灯。',sideName(this.side)+'　/　前三秒');
   this.emit('frame',{side:this.side,film:true,voidFrame});return
  }
  this.wrists|=sign;this.cue('focus',this.side);this.emit('frame',{side:this.side,film:false});
  const wrist=this.side===this.trueSide?'左':'右';
  this.say('胶带在他自己的'+wrist+'腕。两条，一长一短。',sideName(this.side)+'　/　现在')
 }
 act(cmd){
  if(this.locked)return;
  if(this.question!==null){
   if(cmd==='yes'||cmd==='use'){this.commit();return}
   if(cmd==='back'||cmd==='no'){this.question=null;this.tip('再核对一次。')}
   return
  }
  if(this.caller){
   if(cmd==='back'||cmd==='call'||cmd==='hang'){this.cue('hang',this.caller);this.cancelCall();this.tip('通话已结束。')}
   return
  }
  if(cmd==='center'){this.pitch=0;this.yaw=0;return}
  if(cmd==='lamp'){
   this.lamp=!this.lamp;this.cue('switch');
   if(!this.lamp&&this.spot==='bed')this.pillow=this.elapsed;
   return
  }
  if(cmd==='back'){
   if(this.inLens){this.move('door');this.go('inspect')}
   return
  }
  if(['desk','bed','door'].includes(cmd)){
   this.move(cmd);this.go('inspect');
   if(cmd==='door'&&this.ready&&!this.heard&&!this.beats.length)this.tapDoor();
   return
  }
  if(this.inLens){
   if(cmd==='left'||cmd==='right'||cmd==='pair'){
    this.selectSide(cmd==='left'?-1:cmd==='right'?1:0);return
   }
   if(cmd==='film'){this.switchFilm();return}
   if(cmd==='call'){this.call();return}
   if(cmd==='open'||cmd==='erase'){
    if(!this.canChoose){this.tip('还没核对完两个人。');return}
    if(cmd==='open'&&this.side&&!this.film)this.question=this.side;
    else if(cmd==='erase'&&this.canErase&&this.film&&this.side){
     if(this.side===this.trueSide)this.question=0;
     else if(this.markedSide===this.side)this.tip('感光的地方多了一只手。再看看底片。');
     else{
      this.queued=false;this.markedSide=this.side;this.cue('inside',-this.side);
      this.say('门从我这边响了一下。那格底片上，多了一只手。','门内',4.6)
     }
    }
    else this.tip(this.film?'找到那一格空画面。':'选好一侧，再开门。');
    if(this.question!==null)this.cue('latch');
    return
   }
  }
  if(cmd==='replay'&&(this.spot==='door'||this.inLens)&&this.ready){this.tapDoor();return}
  if(cmd==='use'){
   if(this.delay>.01||(this.film&&this.projected<.44))this.queued=true;
   else this.examine()
  }
 }
 commit(){
  if(this.question===null)return;
  const choice=this.question;this.question=null;this.beats=[];
  this.caller=0;this.beat=0;this.knocking=0;
  if(choice===4){
   this.ending=3;this.queued=false;this.side=0;this.callFrame=0;
   this.go('opening');this.beats=[];this.yaw=this.pitch=0;this.film=false;
   this.returnCall();return
  }
  this.ending=choice===0?2:choice===this.trueSide?0:1;
  this.queued=false;this.side=choice;this.go('opening');this.pitch=this.yaw=0;this.film=false;
  this.cue(choice===0?'shutter':'latch',choice);
  this.say(wordsOf(this.ending),'牛牛',2.9)
 }
 returnCall(){
  while(this.callFrame<lastCall.length&&this.timer>=lastCall[this.callFrame].at){
   const cut=lastCall[this.callFrame++];
   if(cut.spot){
    this.move(cut.spot);this.lamp=cut.spot==='desk';
    if(!this.lamp)this.pillow=this.elapsed
   }
   if(cut.expose)this.doublePrint=true;
   this.cue(cut.sound,cut.spot==='bed'?-1:0);
   this.say(cut.line,cut.who,3.9);
   if(cut.say)this.emit('voice',{s:cut.line,shade:2,side:0})
  }
  if(this.timer>=16.6){this.go('finish');this.emit('end',{id:this.ending})}
 }
 tick(d){
  if(this.phase==='finish')return;
  const dt=Math.min(.12,Math.max(0,d));
  this.elapsed+=dt;this.timer+=dt;
  this.delay=Math.max(0,this.delay-dt);
  if(this.film)this.projected+=dt;
  if(this.queued&&!this.caller&&this.question===null&&this.delay<=.01&&(!this.film||this.projected>=.45)){
   this.queued=false;this.examine()
  }
  this.beat=Math.max(0,this.beat-dt/.288);
  if(!this.beat)this.knocking=0;
  if(this.beats.length){
   this.pulseTime+=dt;
   const k=this.beats[0];
   if(k.at<=this.pulseTime){
    this.beats.shift();this.knocking=k.from;this.beat=1;this.heard++;
    this.cue('tap',k.from);
    if(!this.beats.length&&!this.caller&&!this.film&&this.question===null)this.say('左边敲了'+this.knocks+'下，右边也敲了'+this.knocks+'下。','门外',3.5)
   }
  }
  if(this.caller){
   if(this.echoes.length&&this.echoes[0].at<=this.elapsed){
    const {s,from}=this.echoes.shift();
    this.say(s,sideName(from)+(this.early?'　/　未拨出':'　/　林砚'),3.52);
    this.emit('voice',{s,side:from});
    if(!this.early&&!this.echoes.length)this.answers|=bit(from)
   }
   if(this.elapsed>=this.callUntil){this.cue('hang',this.caller);this.cancelCall()}
  }
  const offset=this.elapsed-(this.pillow??-72);
  const breath=.5+.5*Math.sin(this.elapsed*1.49);
  this.stir=cap((this.bed?.12:.035)*breath+(!this.lamp?.34*breath:0)+
    ease(offset/.46)*ease((2.7-offset)/1.52)*.81);
  if(this.phase==='opening'){
   if(this.returning){this.returnCall();return}
   const before=this.timer-dt;
   const gone=this.ending===2;
   this.erase=gone?ease(this.timer/3.2):0;
   this.open=ease((this.timer-(gone?2.69:0))/3.2);
   const at=gone?2.72:.33;
   if(before<at&&this.timer>=at)this.cue('door',this.side);
   if(before<at+1.9&&this.timer>=at+1.9){
    this.cue(gone?'rewind':'step',this.side);
    this.say(['你也听到了？我在门外，里面有人用我的声音说话。','我困了。今晚我睡下铺，你上去吧。','相机上那盏红灯，第一次灭了。'][this.ending],gone?'牛牛':'林砚')
   }
   if(this.timer>at+4.94){
    this.go('finish');
    this.emit('end',{id:this.ending})
   }
  }
 }
}
