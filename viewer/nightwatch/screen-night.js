import {angle,clamp,distance} from './engine.js';

export const screenInfo={
 title:'画外人',time:'01:12',
 intro:[
  '电影社的旧放映厅锁了三年。今天牛牛却在借用簿上看见我的名字，签了足足六遍。',
  '我来还相机。在银幕上看见昨晚的 412 之后，我就坐在了第四排十二座。椅子没有绑带，我的腿却动不了。',
  '手机还剩一格信号。把摄影机举到眼前，我在它的小屏幕里，看见一整排后脑勺。'
 ],
 quote:'林砚，我在放映厅外面。要是你在里面看见了我，千万别把我拍出来。',
 start:'坐回第四排',
 help:[
  '第三夜 · 画外人',
  '前半夜坐着转头。空格对准提示，数字键切换视角或选择答案。F 操作放映机，E 或左键执行当前动作。触屏拖动转头，也能点「对准」和画面上的选项。',
  '按住右键举机，松开放下。也可以按 M 切换。机身小屏显示另一边，周围仍是现实。举机后按快门会交换白框里的东西，人也会跟过来。',
  '试片灯和回敲都能看。注意银幕中先转头的那一侧。看清邻座后放下再举，拍空座。三段胶片从今夜往回接。自己敲三下，再认出节奏相同的回应。',
  '红框收紧时立刻放下摄影机。出现行走提示后再用 WASD 或触屏方向键离座。暂停可查看记录和照片。'
 ],
 endings:[
  {title:'带出一人',body:'门开了。那个人走到我面前，把我的校园卡从自己脖子上摘下来，挂回我胸前。借用簿上，归还日期被填了两次。',line:'林砚，你们两个到底谁还没还相机？'},
  {title:'空座位',body:'银幕留下了一张空椅子的照片。我冲出门，听见有人在放映厅里叫我的名字。走廊尽头，牛牛正用力抵住门。',line:'我数过了，就你一个人出来。那里面怎么还有脚步声？'},
  {title:'留在底片',body:'我在银幕上敲了三下。门外的人抬起手，敲得跟我分毫不差。然后他替我说了声谢谢，拎着相机走了。',line:'刚才还在门口的人，怎么又出现在银幕上了？'},
  {title:'第六条',body:'我拍下了还坐在第四排的自己。相机吐出半截没洗过的片头。上面是京师广场，木铎下架着三脚架。背面写着两个字，补拍。',line:'你交给我的片子只有五条。第六条为什么写着今天凌晨四点十二分？'}
 ]
};

const spot=(x,y,z,name)=>({x,y,z,name});
export const rowZ=6.75;
export const screen=spot(0,2.53,.32,'银幕');
export const gate=spot(0,1.38,12.46,'安全门');
export const monitor=spot(3.694,2.201,gate.z-.225,'监视器');
export const projector=spot(-3.18,1.53,10.84,'放映机');
export const tests=[-1,1].map((s,i)=>spot(s*5.94,2.14,5.14,i?'右灯':'左灯'));
export const sides=[-1,1].map((s,i)=>spot(s*1.07,1.055,rowZ-.13,i?'13 座':'11 座'));
export const slips=sides.map(p=>spot(p.x*1.116,.629,rowZ-.168,p.name));
export const panes=[spot(-5.98,2.05,2.86,'左片窗'),spot(0,2.51,.40,'中片窗'),spot(5.98,2.05,2.86,'右片窗')];
export const chair=spot(0,1.19,rowZ,'四排十二座');
export const cuts=['木铎 · 第一夜','走廊 · 第二夜','银幕 · 第三夜'];
export const windows=[[0,1,2],[2,0,1],[1,2,0],[0,2,1],[1,0,2],[2,1,0]];
const checkpoints={screen:'试映开始',neighbour:'四排邻座',splice:'找回三段胶片',knock:'谁在门外',gate:'最后一张底片'};
const stages=[
 ['银幕慢三秒','power','screen','test','delay','predict'],
 ['谁在邻座','neighbour','settle','again','empty','ticket'],
 ['倒着接片','splice','threat'],
 ['回敲的人','knock','compare'],
 ['交换出口','gate','charge','review','attack','captured'],
 ['第四排十二座','rise','walk','look','escape','coda']
];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const index=n=>Math.floor(Math.random()*n);
const valid=(x,max)=>Number.isInteger(x)&&x>=0&&x<max;
const clock=n=>String(Math.floor(n)).padStart(2,'0');
const ease=x=>x*x*(3-2*x);
const sideName=i=>i?'右':'左';

export class ScreenNight {
 constructor(opts={}){
  this.promise=opts.promise||{};
  const data=opts.checkpoint;
  const cp=data?.v===1&&Object.hasOwn(checkpoints,data.phase)?data:null;
  this.player={x:0,z:rowZ};
  this.yaw=0;this.pitch=.155;this.height=1.23;
  this.mobile=!!opts.mobile;this.low=!!opts.low;
  this.knocks=[2,3].includes(cp?.knocks)?cp.knocks:opts.knocks===3?3:2;
  this.stamina=100;this.running=false;this.moved=0;
  this.film=false;this.lamp=false;this.locked=false;
  this.queue=[];this.ending=null;
  this.elapsed=0;this.phase='power';this.timer=0;this.watch=0;
  this.san=cp&&Number.isFinite(cp.san)?clamp(cp.san,25,100):100;
  this.guest=valid(cp?.guest,2)?cp.guest:index(2);
  this.order=valid(cp?.order,6)?cp.order:index(6);
  this.answered=valid(cp?.answered,2)?cp.answered:index(2);
  this.cutCount=['gate','knock'].includes(cp?.phase)?3:
   cp?.phase==='splice'&&valid(cp.cutCount,3)?cp.cutCount:0;
  this.exposures=this.cutCount;this.didKnock=cp?.phase==='gate';
  this.fragments=(valid(cp?.fragments,4)?cp.fragments:0)|(valid(opts.fragments,4)?opts.fragments:0);
  // The checkpoint stores discoveries, while the contact sheet belongs to
  // this run only. A restored discovery can be photographed once again.
  this.outtakeShots=0;
  this.lastWindow=0;
  this.knockTimes=[];this.rhythm=[];this.replyAt=0;
  this.nextNoise=0;this.impact=0;this.reverse=0;this.cool=0;
  this.frameLog=[];this.memory={yaw:0,pitch:0,film:false};
  this.tested=0;this.primed=false;this.sunk=0;
  this.play=false;this.drift=0;this.trapX=0;
  this.developed=false;this.seal=false;this.leave=false;this.extra=false;
  if(cp){
   this.go(cp.phase);
   this.play=this.phase!=='gate';
   this.primed=this.stage>0;this.sunk=this.stage>1?1:0;
   this.seal=this.stage>=2;
   if(this.phase==='gate'){this.yaw=Math.PI;this.pitch=.024}
   this.line('还在。片子断过一次。从「'+checkpoints[this.phase]+'」接着放。','牛牛','pin');
  }else{
   const last=opts.previous?.[1];
   const reply=['昨晚呼吸声的底噪里，有放映机在转。','你说上铺躺着一个你。现在那个人也来还片子了。','我在借用簿里找到了被划掉的那个名字。','把那张上铺的合影放大。拍照的人拿着我的放映票。'];
   this.line(reply[last]||'你怎么把相机借了六次？我在门外等你。');
  }
 }
 get stage(){return Math.max(0,stages.findIndex(s=>s.includes(this.phase)))}
 get activeSeat(){return this.stage===1||this.stage===2}
 get paneData(){return windows[this.order]}
 get gallery(){return this.phase==='splice'||this.phase==='threat'}
 get walking(){return ['walk','look','escape','coda'].includes(this.phase)}
 get other(){return spot(3.91*this.drift,1.38,11.75-.35*Math.sin(Math.PI*this.drift),'举机的人')}
 get viewClock(){const s=72+Math.floor(this.elapsed/60);return clock(s/60)+':'+clock(s%60)}
 go(phase){this.phase=phase;this.timer=0;this.watch=0;this.lastBeat=-1}
 focus(target){if(target)this.queue.push({kind:'focus',target})}
 cue(name,pan=0,count=1){this.queue.push({kind:'cue',name,pan,count})}
 line(s,who='牛牛',type='',duration=3.5){this.queue.push({kind:'line',s,who,type,duration})}
 tip(s,duration=2.3){this.queue.push({kind:'tip',s,duration})}
 save(){
  this.queue.push({kind:'save',data:{v:1,phase:this.phase,label:checkpoints[this.phase],guest:this.guest,order:this.order,
   answered:this.answered,san:this.san,cutCount:this.cutCount,fragments:this.fragments,knocks:this.knocks}});
 }
 frame(s,drop=true){
  this.exposures++;this.queue.push({kind:'shot',s});if(drop)this.film=false;
  this.cool=.24;
 }
 finish(id){
  if(this.ending!==null)return;
  this.ending=id;this.locked=true;this.film=false;this.reverse=0;
  this.queue.push({kind:'end',id})
 }
 fail(s,scare=false){
  if(this.cool>0||this.ending!==null)return;
  this.impact=1;this.cool=1.35;this.san=Math.max(0,this.san-25);
  this.line(s,'牛牛','warn');this.tip('理智 −25　·　'+s);
  this.cue('hit');
  if(!this.san){this.captured();return}
  if(this.san===75)this.line('又忘带钥匙了？回来敲'+(this.knocks===2?'三':'两')+'下，别吵醒上铺。','牛牛','fake',3.1);
  if(this.san===50)this.line(this.exposures?'你刚才那张照片是从我眼睛里拍的。你怎么做到的？':'你还没按快门，我就收到了你的照片。谁拍的？','牛牛','fake',3.4);
  if(this.san===25)this.line('你看，放下相机，它们也在。收工吧。','我','fake',3);
  this.queue.push(scare?{kind:'scare'}:{kind:'flash',color:'red'});
 }
 captured(){
  this.go('captured');this.film=false;this.reverse=0;this.play=true;
  this.cue('snap');this.queue.push({kind:'flash',color:'black'});
  this.focus(screen);
  this.line('放映厅的门开了。拿着你相机出来的，怎么没脸？','牛牛','warn')
 }
 bearing(target){return wrap(angle(this.player,target)-this.yaw)}
 sees(target,w=.315,h=.29){
  const y=Math.atan2(target.y-this.height,distance(target,this.player));
  return Math.abs(this.bearing(target))<=w&&Math.abs(this.pitch-y)<=h
 }
 which(spots,w=.34,h=.34){return spots.findIndex(p=>this.sees(p,w,h))}
 // Optional outtakes. These never affect the exit or its single exchange.
 get outtake(){
  if(!this.film)return 0;
  if(this.phase==='neighbour'&&this.sees(screen,.337,.288))return 1;
  if(this.phase==='gate'&&this.sees(monitor,.184,.162))return 2;
  return 0
 }
 storeOuttake(bit){
  if(this.outtakeShots&bit){this.tip('已经保存在本局记录里。');return}
  const retake=!!(this.fragments&bit);
  this.outtakeShots|=bit;
  this.fragments|=bit;
  if(bit===1){
   this.frame('原声 00:12　/　收音人　林砚');
   this.line('回我消息的那条语音……我听见自己的声音在底下数拍子。','我','pin');
  }else{
   this.frame('借用簿　/　第 06 行　归还时间 04:12');
   this.line('今天才一点多。怎么有人替你把凌晨四点的归还时间都签好了？','牛牛','pin')
  }
  if(!retake&&this.fragments===3)this.line(this.promise.device===2?'你听完过我的话。第一条也给我留下，好吗？':'我也想收工。能把第一条留给我吗？','另一个我','echo',3.4);
  this.cue('rewind');this.save()
 }
 get exposed(){
  // Actual white frame. A shoulder still inside the edge also crosses.
  const ob=this.other,dist=distance(this.player,ob);
  return Math.abs(this.bearing(ob))<Math.atan(.435)+Math.atan2(.35,dist);
 }
 get aimedGate(){return this.sees(gate,.223,.199)}
 get hasTicket(){return this.phase==='ticket'||this.seal}
 get threatTime(){return this.low||this.mobile?7:4.75}
 get pulse(){
  if(this.phase!=='compare')return null;
  if(this.timer<.24)return null;
  const t=(this.timer-.24)%this.sequenceLength;
  const i=t>=this.rhythm[0].at(-1)+1?1:0;
  return [i,this.rhythm[i].findIndex(v=>{const x=t-v-i*(1+this.rhythm[0].at(-1));return x>=0&&x<.12})];
 }
 get sequenceLength(){return this.rhythm[0].at(-1)+this.rhythm[1].at(-1)+2.4}
 record(dt){
  // A short history of actual poses, not a queue of framebuffers.
  const log=this.frameLog;
  if(!log.length||this.elapsed-log.at(-1).t>=.032)
   log.push({t:this.elapsed,yaw:wrap(this.yaw),pitch:this.pitch,film:this.film});
  while(log.length>1&&this.elapsed-log[1].t>=3)log.shift();
  this.memory=log[0]
 }
 act(key){
  if(this.ending!==null||this.locked)return;
  const p=this.phase,num=['1','2','3','4'].indexOf(key);
  if(key==='lower'){
   if(!this.film)return;
   this.film=false;this.cue('click');
   if(p==='settle'){
    this.go('again');this.cue('rustle',this.guest?1:-1);
    this.line('座垫自己陷下去了。','我');
    if(this.promise.signal===1){this.cue('buzz',this.guest?1:-1);this.line('我又拨了一遍你的号。你那边，邻座底下是不是在响？')}
    else if(this.promise.signal===2)this.line('耳朵贴近座椅。跟床梯那段录音里是同一种呼吸声。')
   }else if(p==='threat'){
    this.reverse=0;this.cue('snap');this.nextCut()
   }else if(p==='attack'){
    this.reverse=0;this.cue('snap');this.go('rise');
    this.developed=true;this.locked=true;
    this.queue.push({kind:'flash',color:'black'});
    this.line('它拍到一把空椅子。林砚，试试看能不能站起来。')
   }
   return
  }
  if(key==='raise'){
   if(this.film||!this.cameraAvailable||this.cool>.9)return;
   this.film=true;this.cue('click');return
  }
  if(key==='lamp'||(key==='use'&&!this.film&&(p==='power'||(p==='gate'&&this.sees(projector))))){
   if(p==='power'){
    this.play=true;this.cue('motor');this.go('screen');this.save();
    this.line('那里有个人……他背上怎么也缝着电影社的标？')
   }else if(p==='gate'){
    this.play=!this.play;this.cue(this.play?'motor':'click');
    if(this.play){this.cue('knock',-.78,this.knocks);this.tip('喇叭里传出旧带上的敲门声。')}
    else this.tip('声音停了。它又往门口走。')
   }
   return
  }
  if(num>=0){
   if(p==='predict'){
    if(num===2){this.go('delay');this.primed=false;this.timer=2.2;this.focus(screen);return}
    if(num>1||this.cool>0)return;
    if(num!==this.guest){this.fail('再看银幕。最后亮的那盏，才是它选的。');return}
    this.go('neighbour');this.film=false;this.cue('rustle',num?1:-1);this.save();
    this.line('我还在门外。你旁边那个坐下了没有？')
   }else if(p==='compare'){
    if(num===2){this.startKnocks();return}
    if(num>=2||this.cool>0)return;
    if(this.timer<this.sequenceLength-.97){this.tip('等左右两边各敲完一轮。');return}
    if(num!==this.answered){this.fail('那是旧录音。比对三下之间的间隔。');return}
    this.go('gate');this.play=false;this.cue('metal');this.save();
    this.line('灯灭了。把门换出来。别把守在那儿的东西也换过来。','牛牛','pin',4.6)
   }else this.focus(this.actions[num]);
   return
  }
  if(key==='back'&&(p==='knock'||p==='compare')){this.startKnocks();return}
  if(key!=='use'||this.cool>0)return;
  const extra=this.outtake;
  if(extra){this.storeOuttake(extra);return}
  const i=this.which(panes,.264,.29);
  const spotSeat=this.which(sides,.44,.57);
  switch(p){
   case 'test':{
    const side=this.which(tests,.42,.4);
    if(side<0){this.tip('转向左灯或右灯，再打一次板。');return}
    this.tested=side;this.go('delay');this.cue('metal',side?1:-1);
    this.tip('马上看回银幕，注意背影。');
    this.focus(screen);break
   }
   case 'neighbour':case 'settle':case 'again':
    this.tip(this.film?'先观察他，不要拍人。':'举起摄影机看邻座。');break;
   case 'empty':
    if(!this.film){this.tip('举起摄影机，再对准空座上的票。');return}
    if(spotSeat===this.guest){
     this.film=false;this.fail('你拍到了人。换到另一侧，拍没有人的椅子！',true);return
    }
    if(!this.sees(slips[1-this.guest],.385,.332)){this.tip('往空椅子的座垫上看。');return}
    this.frame('票根掉到了身旁的空座上。');this.go('ticket');this.cue('rustle');break;
   case 'ticket':
    if(this.film){this.tip('票根已经在这边了。放下摄影机。');return}
    if(!this.sees(slips[1-this.guest],.44,.52)){this.tip('对准座垫上那张票。');return}
    this.seal=true;this.go('splice');this.save();this.cue('rewind');
    this.line('票背面有字。把片子倒着接回去，从今晚一直倒到京师广场。','我','pin',4.7);break;
   case 'splice':{
    if(!this.film){this.tip('举起摄影机，看看片窗里是哪一夜。');return}
    if(i<0){this.tip('对准亮着的片窗。');return}
    const n=this.paneData[i];
    if(n>2-this.cutCount){this.tip('这一格已经接好了。');return}
    if(n<2-this.cutCount){this.fail('顺序倒了。现在要找「'+cuts[2-this.cutCount]+'」。');return}
    this.lastWindow=i;this.frame('找回「'+cuts[n]+'」。',false);this.cutCount++;
    this.line(['这条不要了，再来一遍。','我只叫过你一次。怎么有两个人答应？','这一排，刚刚还没有人。'][n],n===2?'我':n?'牛牛':'另一个我');
    if(this.cutCount===2){
     this.go('threat');this.reverse=.012;this.cue('focus',i-1);this.tip('它的镜头在追你！马上放下摄影机。')
    }else this.nextCut();
    break
   }
   case 'knock':{
    if(!this.sees(screen,.49,.43)){this.tip('看着银幕敲扶手。');return}
    if(this.knockTimes.length&&this.elapsed-this.knockTimes.at(-1)<.12)return;
    this.knockTimes.push(this.elapsed);this.cue('knock',0,1);
    if(this.knockTimes.length===3)this.compareKnocks();
    break
   }
   case 'gate':
    if(!this.film){this.tip('举起摄影机，看一眼安全门。');return}
    if(!this.aimedGate){this.tip('把安全门放进白框中间。');return}
    this.developed=true;
    if(this.exposed){
     this.trapX=this.other.x;this.frame('门开了。它也来了。');this.go('charge');
     this.cue('alarm');this.focus(gate)
    }else{
     this.frame('出口换到了现实里。');this.go('review');this.cue('metal');
     this.line('门打开了。可底片的背面怎么也有东西？','我')
    }
    break;
   case 'review':this.tip('反看底片，去找那台对着你的摄影机。');break;
   case 'attack':case 'threat':this.tip('放下摄影机，别回拍！');break;
   case 'walk':case 'look':case 'escape':case 'coda':
    if(this.film&&p==='escape'&&this.sees(chair,.305,.31)){
     this.extra=true;this.frame('第四排十二座 · CAM 03 · 第六条');
     this.go('coda');this.cue('rewind');
     this.line('这条不要了，再来一遍。','另一个我','warn');return
    }
    if(this.film){this.tip(this.leave?'看清座位，或者放下摄影机离开。':'先走到后排。');return}
    if(p==='walk'){this.tip('你能站起来了。沿过道走向安全门。');return}
    if(p==='look'){this.tip('回头看看你刚刚坐过的地方。');return}
    if(distance(gate,this.player)>1.2){this.tip('走近安全门。');return}
    if(!this.sees(gate,.64,.65)){this.tip('对准门把手，再离场。');return}
    this.finish(this.extra?3:1);break
  }
 }
 nextCut(){
  if(this.cutCount===3){this.film=false;this.startKnocks()}
  else this.go('splice');
  this.save()
 }
 startKnocks(){
  this.go('knock');this.film=false;this.knockTimes=[];this.rhythm=[];
  this.tip('看银幕，按自己喜欢的节奏敲三下。')
 }
 compareKnocks(){
  this.didKnock=true;this.go('compare');
  const [a,b,c]=this.knockTimes,d=clamp(b-a,.165,1.6),e=clamp(c-b,.165,1.6);
  const actual=[0,d,d+e];
  // Even an evenly spaced input must have an unmistakable decoy.
  const imitation=d<e?[0,1.21,1.415]:[0,.205,1.415];
  this.rhythm=this.answered?[imitation,actual]:[actual,imitation];
  this.line('我跟着你敲。听不清就看银幕，挑和你一样的那条。')
 }
 get cameraAvailable(){
  return this.ending===null&&!['power','screen','test','delay','predict','knock','compare','charge','captured','rise'].includes(this.phase);
 }
 get actions(){
  switch(this.phase){
   case 'screen':case 'delay':case 'knock':return [screen];
   case 'test':return [...tests,screen];
   case 'neighbour':return [...sides,screen];
   case 'settle':case 'again':return sides;
   case 'empty':case 'ticket':return slips;
   case 'splice':return panes;
   case 'gate':return [gate,projector,monitor];
   case 'review':return [this.other,gate];
   case 'look':case 'escape':case 'coda':return [chair,gate];
   default:return []
  }
 }
 move(dt,dx,dz,sprint){
  this.running=false;this.moved=0;
  const d=Math.hypot(dx,dz);if(!this.walking||!d)return;
  const p=this.player,ox=p.x,oz=p.z;
  this.running=sprint&&this.stamina>1;
  this.stamina=clamp(this.stamina+dt*(this.running?-22:16),0,100);
  const step=dt*(this.running?3.5:1.94)/d;
  // Side rows block the aisle. Stop short of the occupied seat after the reveal.
  p.x=clamp(ox+dx*step,-.585,.585);
  p.z=clamp(oz+dz*step,rowZ+(this.leave?1.52:0),gate.z-.67);
  this.moved=Math.hypot(ox-p.x,oz-p.z)
 }
 lookFor(dt,target,duration,w,h){
  this.watch=this.sees(target,w,h)?this.watch+dt:Math.max(0,this.watch-2*dt);
  return this.watch>=duration
 }
 tick(dt,dx=0,dz=0,sprint=false){
  if(this.ending!==null)return;
  this.elapsed+=dt;this.timer+=dt;
  this.cool=Math.max(0,this.cool-dt);
  this.impact=Math.max(0,this.impact-dt*.5);
  this.move(dt,dx,dz,sprint);
  if(!this.stage)this.record(dt);
  if(this.phase==='again'||this.phase==='empty'||this.phase==='ticket')this.sunk=cap01(this.sunk+dt*1.64);
  switch(this.phase){
   case 'screen':
    if(this.lookFor(dt,screen,1.3,.45,.44)){
     this.go('test');this.line('试一试。往旁边转，按一下试片灯。看背影多久才跟上。')
    }
    break;
   case 'delay':
    if(this.timer>=3&&!this.primed){
     this.cue('metal',this.tested?1:-1);
     this.primed=true;
     this.line('正好慢了三秒。','我')
    }
    if(this.timer>=4.9&&this.lookFor(dt,screen,1.34,.47,.48)){
     this.go('predict');this.cue('whisper',this.guest?1:-1);
     this.line('等等。这一下我还没转头。','我','warn')
    }
    break;
   case 'neighbour':
    if(this.film&&this.lookFor(dt,sides[this.guest],.63,.41,.42)){
     this.go('settle');this.line('牛牛？你什么时候进来的？','我')
    }
    break;
   case 'again':
    if(this.sunk>=1&&this.film&&this.lookFor(dt,sides[this.guest],.84,.49,.61)){
     this.go('empty');this.cue('whisper',this.guest?1:-1);
     this.line('我在门外。别拍人！只把另一把空椅子上的票换过来。','牛牛','warn',4.3)
    }
    break;
   case 'compare':{
    const p=this.pulse;
    if(p&&p[1]>=0){
     const id=p[0]*3+p[1];if(id!==this.lastBeat){this.lastBeat=id;this.cue('knock',p[0]?.9:-.9)}
    }
    break
   }
   case 'gate':{
    const old=this.drift;
    this.drift=cap01(this.drift+dt*(this.play?.269:-.316));
    if(Math.floor(5*old)!==Math.floor(5*this.drift))this.cue('step',-.52*this.drift);
    break
   }
   case 'charge':
    if(this.timer>=2.67){
     this.locked=true;
     if(this.timer-dt<2.67){this.cue('hit');this.queue.push({kind:'flash',color:this.low?'black':'red'})}
    }
    if(this.timer>=4.28)this.finish(0);
    break;
   case 'review':
    if(this.film&&this.lookFor(dt,this.other,1.18,.395,.364)){
     this.go('attack');this.reverse=.012;this.cue('alarm')
    }
    break;
   case 'threat':case 'attack':{
    this.reverse=cap01(this.timer/this.threatTime);
    const beat=Math.ceil(this.threatTime-this.timer);
    if(beat!==this.lastBeat){this.cue('focus');this.lastBeat=beat}
    if(this.reverse>=1){
     if(this.phase==='attack')this.captured();
     else{
      this.film=false;this.reverse=0;
      this.fail('它拍到了你的眼睛。再遇到红框要收机。',true);
      if(this.san>0)this.nextCut()
     }
    }
    break
   }
   case 'captured':
    if(this.timer>=4.9)this.finish(2);
    break;
   case 'rise':
    this.height=1.23+.465*ease(cap01((this.timer-.21)/1.8));
    if(this.timer>=2.1){
     this.locked=false;this.go('walk');this.cue('rustle');
     this.tip('你终于能走了。',3)
    }
    break;
   case 'walk':
    if(this.player.z>=rowZ+2.23){
     this.leave=true;this.go('look');this.cue('knock',.58,this.knocks);
     this.line('你怎么还坐在那里？刚刚站起来的是谁？','牛牛','warn')
    }
    break;
   case 'look':
    if(this.film){this.watch=0;break}
    if(this.lookFor(dt,chair,1.18,.424,.39)){
     this.go('escape');this.cue('beat');this.line('我的座位上，有人正举着我的摄影机。','我')
    }
    break
  }
  if(this.play&&this.elapsed>=this.nextNoise&&this.ending===null){
   this.cue('motor',-.42);this.nextNoise=this.elapsed+4.85
  }
 }
 hud(){
  const p=this.phase,n=this.stage,held=this.film;
  const stress=cap01((100-this.san)*.006+this.impact*.49+this.reverse*.85+(n===1?.26:n===4?.3:.10));
  const h={
   chapter:'0'+(n+1)+'　'+stages[n][0],
   goal:'',hint:'',progress:['四排 12 座','票根 '+Number(this.hasTicket)+' / 1','接片 '+this.cutCount+' / 3','声轨 0 / 1',this.developed?'已显影':'底片 01',this.extra?'第 06 条':'安全出口'][n],
   warning:'',clock:this.viewClock,use:'',lamp:'',camera:this.cameraAvailable?held?'收机':'举机':'',
   focus:null,choices:this.actions.map(q=>q.name),back:'',reverse:this.reverse,
   stress,walk:this.walking,lens:'取景中',ready:false,hideHands:!held,cinematic:false,hideMark:false
  };
  const station=(target,label,seconds)=>{
   h.focus=target;h.meter=cap01(this.watch/seconds);h.meterLabel=label;h.hideMark=this.sees(target,.49,.42)
  };
  const i=this.which(sides,.46,.58),j=this.which(panes,.264,.29),near=distance(this.player,gate)<1.2;
  const up=this.mobile?'点举机':'按住右键或按 M';
  const down=this.mobile?'点收机':'松开右键或按 M';
  const fire=this.mobile?'点快门':'左键或 E 拍摄';
  const front=this.mobile?'点对准':'按空格对准';
  switch(p){
   case 'power':
    h.goal='座椅动不了，先开后排的放映机';
    h.focus=projector;h.hint=front+'，'+(this.mobile?'点放映':'按 F 放映');
    h.lamp='放映';h.use='开机';break;
   case 'screen':
    station(screen,'回放中',1.3);h.goal='看向银幕里你自己的背影';h.hint=front+'，看一会儿';break;
   case 'test':
    h.goal='任选一侧，朝试片灯打板';
    h.hint=(this.mobile?'点左灯或右灯':'1 左灯，2 右灯')+'，对准后'+(this.mobile?'点打板':'按 E');
    h.use='打板';h.focus=tests[Math.max(0,this.which(tests,.85,.68))];break;
   case 'delay':
    h.goal=this.timer<3?'看银幕，背影什么时候才会转头？':'再等一瞬，盯住银幕两侧';
    h.hint='你刚才按下了'+sideName(this.tested)+'灯';h.focus=screen;h.hideMark=this.sees(screen,.56,.5);
    if(this.timer<3){h.meter=this.timer/3;h.meterLabel='回放　'+Math.ceil(3-this.timer)+' 秒'}break;
   case 'predict':
    h.goal='你没动的时候，背影点亮了哪边？';
    h.hint='只看银幕上最后亮起的试片灯';h.focus=screen;h.hideMark=this.sees(screen,.56,.5);
    h.choices=['左灯','右灯','重看'];break;
   case 'neighbour':
    h.goal='两侧都是空座。镜头里呢？';
    h.hint=held?'用镜头在 11 和 13 座之间找人':'切换座位，'+up+'看向邻座';
    h.focus=sides[Math.max(0,i)];h.hideMark=i>=0;
    if(!(this.fragments&1)&&this.timer>3.6&&!held)h.hint=this.mobile?'可先点银幕，举机存证，再找邻座':'可先按 3 对准银幕，举机存证，再找邻座';
    h.ready=i===this.guest;h.lens=i<0?'四排　11 / 13':i===this.guest?'框内　1 人':'框内　无人';break;
   case 'settle':
    h.goal='别拍。把眼睛从取景器上移开';
    h.hint=down+'，看扶手边的坐垫';h.focus=sides[this.guest];h.hideMark=i===this.guest;h.lens='请放下摄影机';break;
   case 'again':
    station(sides[this.guest],'辨认邻座',.84);h.goal='座垫陷下去了。再看一次';
    h.hint=held?'看清他的脸':up+'，对准刚才那把椅子';h.lens='他转头了';break;
   case 'empty':
    h.goal='只把空座上的票根换回来';
    h.focus=slips[1-this.guest];h.use=held?'快门':'';
    h.ready=this.sees(h.focus,.385,.332);
    h.hint=!held?up+'举机':h.ready?fire:'不要拍到人。对准空座上的白票';
    h.lens=i===this.guest?'框内　1 人':h.ready?'空座　/　票根':'寻找票根';h.hideMark=h.ready;break;
   case 'ticket':
    h.goal='拿起刚拍回来的电影票';
    h.focus=slips[1-this.guest];h.hint=held?down:'取票，翻看票背的留言';
    h.use=held?'':'取票';h.lens='票在现实里';break;
   case 'splice':{
    h.goal='倒着接片　·　找「'+cuts[2-this.cutCount]+'」';
    h.hint=held?'看清片窗，再按快门。接错会扣理智。':up+'，检查左、中、右片窗';
    h.ready=j>=0;
    h.lens=j<0?'寻找片窗':this.paneData[j]>2-this.cutCount?'已接好':cuts[this.paneData[j]];
    const remaining=this.paneData.map((part,id)=>part<=2-this.cutCount?id:-1).filter(id=>id>=0);
    h.focus=panes[j>=0&&remaining.includes(j)?j:remaining[0]];
    h.use=held?'快门':'';h.hideMark=h.ready;break
   }
   case 'knock':
    h.goal='看着银幕，按自己的节奏敲三下';
    h.hint=(this.mobile?'点三次敲击':'敲三次 E')+'，可以一长一短';
    h.focus=screen;h.hideMark=this.sees(screen,.49,.45);h.use='敲击';h.back=this.knockTimes.length?'重敲':'';
    h.progress='自定节奏 '+this.knockTimes.length+' / 3';h.choices=[];break;
   case 'compare':
    h.goal='哪一边的回敲和你节奏相同？';h.focus=screen;h.hideMark=this.sees(screen,.55,.46);
    h.hint=this.timer<this.sequenceLength-.97?'看银幕上的亮点，等两边敲完':'对比三组亮点之间的空隙';
    h.choices=['左声道','右声道','重敲'];break;
   case 'gate':
    h.goal='交换出口。不要把人带出来';
    h.lamp=this.play?'停放映':'放映';h.focus=gate;h.ready=this.aimedGate;h.hideMark=h.ready;h.use=held?'快门':'';
    h.lens=!h.ready?'找安全门':this.exposed?'框内　1 人':'框内　无人';
    h.hint=!held?up+'看门':!h.ready?front+'门框':!this.exposed?fire+'，只交换出口':this.play?'等人影走出白框':'试试重放昨晚的敲门声';
    if(!(this.fragments&2)&&!held&&this.timer>3.9)h.hint=this.mobile?'可先点监视器，举机存证，再对准安全门':'可先按 3 取景监视器，存证后再拍门';
    break;
   case 'charge':
    h.goal='带出一人';h.warning='它也过来了';h.hideHands=true;h.stress=1;break;
   case 'review':
    station(this.other,'反看底片',1.18);h.goal='开门了。反看底片找拍照的人';
    h.hint=held?'留意它手里的东西':up+'，看门边的那个人';h.ready=this.sees(this.other,.39,.36);h.lens=h.ready?'反面　/　1 人':'封存　/　门';break;
   case 'attack':case 'threat':
    h.goal='红框在拍你。立刻放下摄影机！';
    h.hint=down;h.lens='收机！';h.warning='被对焦　'+Math.ceil(this.threatTime-this.timer)+' 秒';
    h.stress=.76+this.reverse*.24;break;
   case 'captured':
    h.goal='这次被拍下来的是你';h.warning='留在底片';h.stress=.92;break;
   case 'rise':
    h.goal='腿……能动了。';h.hint='扶住椅背，站起来';break;
   case 'walk':
    h.goal='离开第四排，沿过道走向安全门';h.focus=gate;
    h.hint=front+'，'+(this.mobile?'按住 ▲ 前进':'WASD 行走');break;
   case 'look':
    station(chair,'确认座位',1.18);h.goal='回头。看看你刚才坐过的椅子';
    h.hint=held?down+'，用肉眼看清座位':front+'四排十二座';h.lens='收机看座位';break;
   case 'escape':case 'coda':
    h.goal=this.extra?'带着第六条离开放映厅':'到安全门前离开，或留下他的照片';
    h.focus=gate;
    h.ready=!this.extra&&this.sees(chair,.305,.31);
    h.lens=this.extra?'CAM 03　/　06':h.ready?'框内　1 人':'四排十二座';
    h.use=held?this.extra?'':'快门':near?'离场':'';
    h.hint=held?this.extra?down:h.ready?fire+'留下证据':'对准座位，或收机离开':near?'对准安全门离场':front+'门，沿过道前进';
    h.hideMark=h.ready||near&&this.sees(gate,.64,.68);break
  }
  const extra=this.outtake;
  if(extra){
   const saved=!!(extra&this.outtakeShots),retake=!!(extra&this.fragments);
   const action=retake?'补拍':'存证';
   h.lens=saved?'已留档':extra===1?'原声　/　00:12':'借用簿　/　06';
   h.use=saved?'':action;h.hideMark=true;h.ready=!saved;
   h.hint=(saved?'已保存。':(this.mobile?'点':'按 E ')+action+'，也可以跳过。')+(extra===1?'再看左、右邻座':'继续对准安全门')
  }
  return h
 }
}
const cap01=x=>clamp(x,0,1);
