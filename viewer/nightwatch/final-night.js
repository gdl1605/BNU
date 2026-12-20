// Night IV · Every transition is owned by the simulation. No DOM, GPU or wall clock.
import {angle,clamp,distance,navigation} from './engine.js';

export const finalInfo={
 title:'最后一条',time:'04:12',
 intro:[
  '放映厅的门一开，我又踩上了京师广场那块松动的砖。相机背面的借用单上，归还日期是昨天。',
  '木铎下面站着一个人。他戴着我的手套，摄影机夹在腋下，正等我过去接班。',
  '旧带上有五处接缝。每一处，都能听见我自己在说同一句话。'
 ],
 quote:'林砚，这条拍完，我们就收工。你先别碰删除键，我马上到。',
 start:'走回木铎前',
 help:[
  '第四夜 · 最后一条',
  '空格对准目标，W 或触屏 ▲ 前进。数字键可转向不同目标。左键或 E 操作，F 开关手电，M 切换摄影机，也可以按住右键举机、松手放下。',
  '听门上的声音，也可以看门牌旁的光点。红框收紧时关手电、收摄影机、松开方向键。座椅上的东西只在录像中出现，放映机会把人影一个个带走。',
  '辨认木铎要用手电。回程往灯亮处跑，铁架降下就停住藏好。追不上时可以用手电照住它，留出一段距离。',
  '最后一条，你可以把镜头对着一个人，也可以找地方把相机放下。暂停后可回看对白和照片。'
 ],
 endings:[
  {title:'杀青',body:'我和牛牛回到 412。相机里只剩一条能播放的片子。清晨，电影社的群里跳出一条消息，昨晚最后一条花了，今晚谁有空来补拍？',line:'你听见了吗？包里有东西在倒带。'},
  {title:'替身',body:'他摘下我的手套，戴好，替我把手机塞回口袋。从这一刻起，我只能隔着一块液晶屏，看着他走完那段我走了五次的路。',line:'我问他怎么回来得这么晚。他说，迷路了。'},
  {title:'留校',body:'我把校园卡递给了第一个林砚。对他而言，回寝只迟了十几分钟。对我而言，这块砖上永远都是凌晨四点十二分。',line:'我把两份早饭都买了。习惯了。'},
  {title:'收工',body:'木铎终于响了一声。有人替我们按下停止。天亮后，借用簿上六个挤在一起的签名，只剩了一行还没干的墨迹。',line:'我占好座了，靠窗那桌。你的豆浆还热着。'}
 ]
};

const pt=(x,y,z,name)=>({x,y,z,name});
export const X=-27.6;
export const floorMark=pt(X,.2,-11.6,'第一块砖');
export const face=pt(-35.45,1.595,-11.6,'木铎下的人');
export const hall=pt(X,1.15,-24.5,'四楼门廊');
export const doors=[-1,1].map((s,j)=>pt(X+s*1.67,1.54,-27.45,j?'右门':'左门'));
export const seats=pt(X,1.24,-41.64,'第四排');
export const chairs=[-1,0,1].map((s,j)=>pt(X+s*1.62,1.14,-44.24,(j+11)+' 座'));
export const stage=pt(X,1.27,-58.88,'电影社布景');
export const flats=[-1,1].map((s,j)=>pt(X+s*2.34,1.72,-63.47,j?'右景':'左景'));
export const runEnd=pt(X,.5,-12.15,'木铎');
export const rails=[-45.76,-27.86];
export const original=pt(-34.64,1.6,-11.58,'第一个林砚');
// The patch of turf at the starting mark is 44 mm above the pavers.
// Both possible walks cross the edging near z=-10.25, before the tripod.
export function niuFooting(z){
 const a=clamp((z+10.4)/.28,0,1);
 return .044*a*a*(3-2*a)
}
export const niu=pt(-32.34,1.635+niuFooting(-9.12),-9.12,'牛牛');
export const stand=pt(-29.18,1.34,-12.44,'三脚架');
export function sleeveAt(player){
 const a=Math.atan2(player.x-niu.x,player.z-niu.z),s=Math.sin(a),c=Math.cos(a);
 return pt(niu.x+.22*c+.17*s,1.16+niuFooting(niu.z),niu.z-.22*s+.17*c,'原声 00:12')
}
export function paperAt(player){
 const a=Math.atan2(player.x-stand.x,player.z-stand.z);
 return pt(stand.x+.24*Math.sin(a),.889,stand.z+.24*Math.cos(a),'归还单 06')
}
export const green=pt(-26.4,.65,-6.28,'归还校园卡');
export const place=pt(-33.84,.17,-10.35,'空着的记号');
export const approach=pt(-31.62,1.31,-11.53,'原片');
export const midway=pt(X,1.32,-51.9,'灯架');
export const symptoms=['双铎','倒悬','空座','血月'];
const cuts=[
 ['00:11　/　第一次开机','手套的虎口少了一截线。那是我缝的。','相机落在京师广场，是第一条片子里的我回去拿的。','第一个林砚'],
 ['00:12　/　第二次敲门','上铺的床板响了一声。我在走廊里还没敲门，就听见自己问，今晚吃什么？','那天我给你留了门。先回来的那个，说他又忘带钥匙了。','牛牛'],
 ['00:13　/　遗失物品','座位下掉出一张借用单。借用人一栏，六个名字叠在一起，连写错的那一笔都一样。','每次你说重来，他们就把前一个我留在那把椅子上。','另一个我'],
 ['00:14　/　末尾四秒','原片被覆盖了五次。画面里的五个人，没有一个听见「停」。','这条不要了。退回去，再来一遍。','录音里的我'],
 ['04:12　/　完整原声','他是第一个被覆盖的林砚。我是第六个。','每一次，我都快到宿舍了。然后你又说，这条不要了。','第一个林砚']
];
const stages=['face','doors','seats','flats','run','choice'];
const cpNames=['木铎下的人','失声的门','留下的人','假布景','沿灯架撤回','谁来喊停'];
const safe=x=>clamp(x,0,1);
const smooth=x=>{const a=safe(x);return a*a*(3-2*a)};
const oneOf=(n,size)=>Number.isInteger(n)&&n>=0&&n<size;
const number=n=>String(Math.floor(n)).padStart(2,'0');
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const removeId=p=>({x:p.x,z:p.z});
const dir=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z);
const lerp=(a,b,k)=>a+(b-a)*k;
const codeText=n=>['','一','两','三'][n]+'下';
const times=track=>track.map(v=>'●'.repeat(v)).join(' / ');
const groupStart=[.34,1.92,3.43];
const tapGap=.356,gripEnds=3.23;
const legitimate=(track)=>Array.isArray(track)&&track.length===3&&[1,2,3].every(v=>track.includes(v))&&track[0]!==1;
const spread=(p,q,u)=>({x:lerp(p.x,q.x,u),z:lerp(p.z,q.z,u)});

export class FinalNight {
 constructor(opts={}){
  const src=opts.checkpoint;
  const cp=src&&src.v===1&&stages.includes(src.part)?src:null;
  this.mobile=!!opts.mobile;this.low=!!opts.low;
  const seed=cp?.knocks??opts.knocks;
  this.knocks=seed===3?3:2;
  const saved=cp?.track??opts.track;
  this.track=legitimate(saved)?saved.slice():[this.knocks,1,5-this.knocks];
  this.knocks=this.track[0];
  this.side=oneOf(cp?.side,2)?cp.side:Math.floor(Math.random()*2);
  this.fake=oneOf(cp?.fake,2)?cp.fake:Math.floor(Math.random()*2);
  this.sign=oneOf(cp?.sign,4)?cp.sign:Math.floor(Math.random()*4);
  this.firstChair=oneOf(cp?.firstChair,3)?cp.firstChair:Math.floor(Math.random()*3);
  this.history=opts.previous||[];this.promise=opts.promise||{};
  this.fragments=oneOf(opts.fragments,4)?opts.fragments:0;
  this.previousProps=oneOf(opts.previousProps,4)?(opts.previousProps&this.fragments):0;
  this.returns=0;this.detailZoom=1;
  this.nav=navigation(opts.obstacles||[]);
  this.player={x:-25.42,z:-9.31};this.yaw=0;this.pitch=0;this.height=1.644;
  this.ending=null;this.queue=[];this.elapsed=0;this.timer=0;this.clock=0;this.stage=0;
  this.film=false;this.lamp=false;this.reverse=0;this.locked=false;this.dawn=0;
  this.running=false;this.moved=0;this.stamina=100;this.exhausted=false;
  this.san=Number.isFinite(cp?.san)?clamp(cp.san,40,100):100;
  this.wounds=Number.isInteger(cp?.wounds)?clamp(cp.wounds,0,3):0;
  this.mark=0;this.selection=-1;this.stationary=false;this.reels=0;this.focusTime=0;this.hurt=0;this.near=false;
  this.foe={x:face.x,z:face.z,y:1.58,name:'第一个林砚'};this.foeSpeed=0;this.restored=0;
  this.lastClip=-5;this.looking=0;this.rail=0;this.foot=0;
  this.marks=[0,0,0];this.attempt=0;this.flatsDone=0;this.read=[false,false];this.trace=[0,0];
  this.givingAt=null;this.played=[0,0,0];this.input=[];this.counts=[0,0];this.beats=[0,0];this.didRing=false;
  this.hideTime=0;this.armed=false;this.pulses=0;this.stillTime=0;
  this.rest=0;this.walkAway=0;this.stageLight=0;this.sun=0;
  this.startAt(cp?.part||'face',!!cp)
 }

 get free(){return ['face','hall','seats','studio','chase','cover','choice','join','free'].includes(this.phase)}
 get documentary(){return ['reel','eclipse','replacement','trade','sunrise','wrapped','fade'].includes(this.phase)}
 get filmed(){return ['first','plates','proof','choice','risk','card','cover','stop','run','chase'].includes(this.phase)}
 get lampReady(){return ['face','approach','first','hall','listen','cover','black','studio','panels','run','chase','stop','proof','choice','card','free'].includes(this.phase)}
 get lens(){return this.film?'收机':'举机'}

 get ticket(){return this.plateOrder[this.mark]}
 get plateOrder(){return [this.firstChair,(this.firstChair+2)%3,(this.firstChair+1)%3]}
 get phantom(){return (this.ticket+Math.floor(this.timer/1.88))%3}
 get fakeSide(){return this.flatsDone===0?this.fake:1-this.fake}
 get badSign(){return (this.sign+this.flatsDone+1)%4}
 get torchScale(){
  if(this.phase==='face'||this.phase==='approach')return clamp(distance(this.player,face)*.054,.105,.62);
  if(this.phase==='stop'||this.phase==='chase'||this.stage===5)return clamp(this.targetDistance*.049,.055,.69);
  if(this.phase==='first'||this.phase==='proof')return .036;
  return 1
 }
 get fork(){
  const a=this.actions;
  let best=0.44,index=-1;
  const test=(target,i)=>{
   const cost=Math.hypot(wrap(this.yaw-angle(this.player,target)),
    this.pitch-Math.atan2(target.y-this.height,distance(this.player,target)));
   if(cost<best){best=cost;index=i}
  };
  for(let i=0;i<a.length;i++)test(a[i],i);
  // A returned prop is still a valid conversation or tripod target.
  if(this.phase==='choice'&&this.film){
   if(this.fragments&~this.returns&1)test(niu,3);
   if(this.fragments&~this.returns&2)test(stand,1)
  }
  if(this.phase==='choice'&&!this.film){
   if(this.returns&1)test(sleeveAt(this.player),3);
   if(this.returns&2)test(paperAt(this.player),1)
  }
  return index
 }

 get canTrade(){return this.phase==='choice'&&!this.film&&!this.autoAim&&distance(this.player,green)<1.35&&this.fork===2}
 get codeReady(){
  return this.phase==='code'&&this.played[2]===this.track[2]&&this.timer>=groupStart[2]+tapGap*(this.track[2]-1)+.48
 }
 get handoffTime(){return this.phase==='framed'?this.timer+(this.handoffAt??0):this.phase==='join'?this.timer:0}
 get handover(){return safe(this.handoffTime/gripEnds)}
 get handGrip(){return smooth((this.handoffTime-2.49)/(gripEnds-2.49))}
 get timeString(){
  if(this.dawn>.99)return '05:47';
  const seconds=this.phase==='free'?0:Math.floor(this.elapsed)+Math.floor(this.dawn*5600);
  const minutes=Math.min(346,252+Math.floor(seconds/60));return number(minutes/60)+':'+number(minutes%60)
 }
 get level(){return this.stage}
 get targetDistance(){return distance(this.foe,this.player)}
 say(s,who='牛牛',type='',duration=3.6){this.queue.push({kind:'line',who,s,type,duration})}
 cue(name,pan=0,count=1){this.queue.push({kind:'cue',name,pan,count})}
 shot(s){this.lastClip=this.elapsed;this.queue.push({kind:'shot',s});this.film=false}
 tip(s,duration=2.2){this.queue.push({kind:'tip',s,duration})}
 focus(target){if(target)this.queue.push({kind:'focus',target})}
 flash(color='black'){this.queue.push({kind:'flash',color})}
 go(phase){
  this.phase=phase;this.givingAt=null;this.timer=0;this.focusTime=0;this.reverse=0;
  this.locked=this.documentary;
  if(!this.filmed)this.film=false;
  if(!this.lampReady)this.lamp=false
 }
 aim(target){this.yaw=angle(this.player,target);this.pitch=Math.atan2((target.y??this.height)-this.height,distance(this.player,target))}
 sees(p,loose=.27,vertical=.25){
  return Math.abs(wrap(this.yaw-angle(this.player,p)))<loose&&Math.abs(this.pitch-Math.atan2((p.y??this.height)-this.height,distance(this.player,p)))<vertical
 }
 save(part){
  const data={part,phase:part,v:1,label:cpNames[stages.indexOf(part)],side:this.side,fake:this.fake,sign:this.sign,firstChair:this.firstChair,track:[...this.track],knocks:this.knocks,wounds:this.wounds,san:this.san};
  this.queue.push({kind:'save',data})
 }
 startAt(part,resume=false){
  this.stage=Math.max(0,stages.indexOf(part));
  this.reels=Math.min(4,this.stage);this.restored=this.reels?.123+this.reels*.155:0;
  let point=face;
  switch(part){
   case 'face':
    this.go('face');
    this.say(this.history[2]===3?'你带出来的第六条在我手里。木铎底下那个人还想再演一遍。':'我到广场西边了。先别拍，拿手电照照他。');
    break;
   case 'doors':this.player=removeId(approach);this.player.x=-30.02;this.go('hall');point=hall;break;
   case 'seats':this.player={x:X,z:-24.5};this.go('seats');point=seats;break;
   case 'flats':this.player={x:X,z:-41.64};this.go('studio');point=stage;break;
   case 'run':this.player={x:X,z:-59.24};this.beginRun();point=runEnd;break;
   case 'choice':this.reels=5;this.restored=1;this.player={x:X,z:-11.61};this.beginChoice();point=original;break
  }
  this.aim(point);
  if(resume){this.lastClip=-3;this.tip('接续原片　·　'+cpNames[this.stage])}
 }
 strike(reason,scare=false){
  if(this.hurt>.4)return false;
  this.hurt=1.46;this.san=Math.max(0,this.san-25);this.wounds++;
  this.say(reason,'另一个我','warn',3.1);this.cue('hit');
  if(this.san<=0){this.lost();return true}
  if(scare)this.queue.push({kind:'scare'});else this.flash('red');
  this.tip('理智 −25　·　'+reason);return true
 }
 lost(){
  this.go('replacement');this.cue('snap');this.flash();
  const p=this.player;
  this.savedLook={x:p.x,z:p.z,yaw:this.yaw,pitch:this.pitch};
  this.foe={x:p.x-1.75*Math.sin(this.yaw),z:p.z-1.75*Math.cos(this.yaw),y:1.56};
  this.say('他把我的名字写进了归还栏。','我','warn')
 }
 finish(id){
  if(this.ending!==null)return;
  this.ending=id;this.locked=true;this.film=false;this.lamp=false;
  this.queue.push({kind:'end',id})
 }
 develop(n){
  this.reels=n;this.restored=n===5?1:Math.max(this.restored,.123+n*.155);
  this.before={...this.player,yaw:this.yaw,pitch:this.pitch,height:this.height};
  this.go('reel');this.frameReel(0);this.cue('rewind');this.flash('black');
  this.say(cuts[n-1][2],cuts[n-1][3],n===5?'pin':'',4.3)
 }
 frameReel(elapsed){
  // The operator has stepped out of view. The preserved shot can outlive them.
  const t=smooth(elapsed/5.46),i=this.reels;
  let pos,target;
  if(i===1){
   this.height=1.51;
   pos={x:face.x+1.64+.41*t,z:face.z-.42+.61*t};target={...face,y:1.48};
  }else if(i===2){
   this.height=1.31;pos={x:X-.61+t*1.22,z:-23.53};target={x:X,y:1.32,z:-26.71};
  }else if(i===3){
   this.height=1.45;pos={x:X,z:-40.012-.441*t};target={x:X,y:1.12,z:-44.24};
  }else if(i===4){
   this.height=1.46;pos={x:X,z:-57.63};target={x:X,y:1.585,z:-62.5};
  }else{
   this.height=1.636;
   pos={x:this.foe.x+.14-.33*t,z:this.foe.z+1.82-.38*t};
   target={x:this.foe.x,y:1.531,z:this.foe.z};
  }
  this.player=pos;this.aim(target)
 }
 continueTape(){
  if(this.timer<.52)return;
  if(this.before){
   const b=this.before;this.player={x:b.x,z:b.z};
   this.yaw=b.yaw;this.pitch=b.pitch;this.height=b.height;
   this.before=null;this.flash()
  }
  switch(this.reels){
   case 1:
    this.stage=1;this.go('hall');this.focus(hall);this.save('doors');
    this.say('听清楚，我还记得咱俩最早说的暗号。只开敲'+codeText(this.knocks)+'的门。','牛牛','pin');break;
   case 2:
    this.stage=2;this.go('seats');this.focus(seats);this.save('seats');
    this.say('我走出了一扇宿舍门，门外竟然是放映厅的过道。','我');break;
   case 3:
    this.stage=3;this.go('studio');this.focus(stage);this.save('flats');
    this.say('灯架底下有两块布景。还记得木铎原来的样子吗？');break;
   case 4:this.stage=4;this.save('run');this.beginRun();break;
   case 5:this.stage=5;this.save('choice');this.beginChoice();break
  }
 }
 beginRun(){
  this.go('run');this.stamina=100;this.exhausted=false;this.rail=0;this.foot=0;
  this.foe={x:X,z:-69,y:1.585,name:'追上来的人'};this.foeSpeed=0;
  this.focus(runEnd);
  this.say('跑回来！灯架一响就关灯站住，别让红框套住你。','牛牛','warn',4.5)
 }
 beginChoice(){
  this.restored=1;this.stage=5;this.selection=0;this.foe={...original};this.foeSpeed=0;
  this.go('choice');this.focus(original);
  this.say('你们两个……刚才同时喊我了。到底是谁把谁留在了这里？','牛牛','pin',4)
 }
 veil(phase){
  this.go(phase);this.pulses=0;this.hideTime=0;this.cue('alarm');this.reverse=.018;
  this.say('别动，关灯，放下摄影机。等红框退。','牛牛','warn',2.5)
 }
 cueInput(){
  this.go('code');this.replayCode();
  this.say('我把那晚的录音放给你听。照着敲，我就知道什么时候按停。','牛牛','pin',3.8)
 }
 replayCode(delay=0){
  this.timer=-delay;this.input=[];this.played=[0,0,0]
 }
 codeBeat(){
  for(let i=0;i<3;i++){
   if(this.played[i]<this.track[i]&&this.timer>=groupStart[i]+tapGap*this.played[i]){
    this.played[i]++;this.cue('knock',(i-1)*.35)
   }
  }
 }
 enterDawn(){
  this.go('sunrise');this.cue('click');this.flash();this.savedLook={...this.player,yaw:this.yaw,pitch:this.pitch};
  this.say('第一条，第二条，第三条，第四条，第五条。还有我。','我','',3.7)
 }
 placeMark(){
  if(distance(this.player,place)>.96){this.tip('站进黄色记号，留一张大家都在的画面。');this.focus(place);return}
  this.handoffAt=this.timer;
  this.go('framed');this.focus(stand);this.cue('focus');
  this.say('好了。谁也别走出画面。','牛牛')
 }
 chooseDoor(key){
  const i=doors.findIndex(p=>this.sees(p,.36,.46));
  if(i<0){this.tip('先转向一扇门，听完它的敲门声。');return}
  if(!this.read[i]){this.tip('门牌灯还在闪，等一整组敲完。');return}
  if(i!==this.side){this.strike('你已经进来了。还要我开几次门？',true);return}
  this.cue('metal');this.veil('black')
 }
 plate(){
  if(!this.film){this.tip('摄影机小屏里能看见缺的那张票。');return}
  const id=chairs.findIndex(p=>this.sees(p,.231,.27));
  if(id<0){this.tip('白框对准一个座号再拍。');return}
  if(id!==this.ticket){this.strike('放错了。那是我坐过的地方。');return}
  if(this.phantom===id){
   if(this.strike('人也跟过来了。收起相机再试。',true)&&!this.locked)this.film=false;
   return
  }
  this.shot('原片 03　/　'+(11+id)+' 座　·　空椅子');
  this.marks[id]=1;this.mark++;this.cue('rustle');
  if(this.mark===3){this.develop(3);return}
  this.timer=0;
  this.tip(this.mark===1?'座椅换过来了。还有两张票。':'最后一张，别让它坐回去。')
 }
 expose(){
  const i=flats.findIndex(p=>this.sees(p,.38,.37));
  if(i<0){this.tip('转向左右布景板，灯光会显出图案。');return}
  if(!this.read[0]||!this.read[1]){this.tip('先用手电照过两块板。');return}
  if(i!==this.fakeSide){this.strike('你剪掉了真的那一条。',true);return}
  this.flatsDone++;this.cue('metal');
  if(this.flatsDone>=2){this.develop(4);return}
  this.read=[false,false];this.trace=[0,0];this.flash();
  this.say('两块布景又换了。把那一条假的再挑出来。','牛牛')
 }
 get loose(){
  if(this.phase!=='choice'||!this.film)return 0;
  const missing=this.fragments&~this.returns;
  if(missing&1&&this.sees(sleeveAt(this.player),.21,.25)&&this.fork===3)return 1;
  if(missing&2&&this.sees(paperAt(this.player),.24,.28)&&this.fork===1)return 2;
  return 0
 }
 // Magnification only affects the DV. Keep the surrounding world and
 // movement at the player's normal field of view.
 focusPrint(dt){
  let target=1;
  const item=this.loose;
  if(item){
   const p=item===1?sleeveAt(this.player):paperAt(this.player);
   const d=distance(this.player,p),pitch=Math.atan2(p.y-this.height,d);
   const miss=Math.hypot(wrap(this.yaw-angle(this.player,p)),this.pitch-pitch);
   const limit=this.low?2.65:4.35;
   target=1+smooth((.122-miss)/.079)*(clamp(d/(item===1?1.31:1.62),1,limit)-1)
  }
  const speed=target<this.detailZoom?12:5.14;
  this.detailZoom+=(target-this.detailZoom)*(1-Math.exp(-speed*dt))
 }
 claim(bit){
  if(!bit||this.loose!==bit)return;
  this.returns|=bit;this.detailZoom=1;this.selection=bit===1?3:1;
  this.shot(bit===1?'原声 00:12　/　带回现实':'归还单 06　/　带回现实');
  this.cue('rewind',bit===1?.51:-.51);
  if(bit===1)this.say('怎么回事？我手上多了盒带子。贴纸上是我的字。','牛牛','pin',3.8);
  else this.say('新的一行签名，是每年九月开学时写下的。','我','pin',3.8);
  if(this.returns===3)this.say('别往回倒了。开机前的那一格，也有人住。','第一个林砚','echo',4);
  this.tip('已带回现实。暂停后可在通讯照片里对照两层画面。',3.2)
 }
 actionAtFork(){
  const d=p=>distance(this.player,p),aim=(p,ar=.31)=>this.sees(p,ar,.43);
  if(this.film){
   if(this.loose){this.claim(this.loose);return}
   if((this.fork===3&&(this.fragments&~this.returns&1))||(this.fork===1&&(this.fragments&~this.returns&2))){
    this.focus(this.actions[this.fork]);this.tip('等画面稳定，再按一次。');return
   }
   if((this.phase==='choice'&&this.fork!==0)||!aim(original)){this.tip('对着他按下快门，会把他留在底片里。');return}
   if(d(original)>10.5){this.tip('往那张脸靠近一点。');return}
   this.shot('CAM 03　/　最后一次覆盖');this.go('eclipse');this.cue('rewind');
   this.say('原来我还得留在这里。','第一个林砚','warn');return
  }
  if(this.canTrade){
   if(this.givingAt===null){this.givingAt=this.elapsed;this.cue('click');return}
   if(this.elapsed-this.givingAt<.38)return;
   this.go('trade');this.focus(original);this.savedLook={...this.player,yaw:this.yaw,pitch:this.pitch};
   this.cue('metal');this.say('拿着我的校园卡。帮我跟牛牛说，早饭不用等了。','我');return
  }
  this.givingAt=null;
  if(d(stand)<2.26&&(this.fork===1||this.selection===1&&this.fork<0)){this.cueInput();return}
  if(this.fork===3||aim(niu,.16)){
   this.say('我知道你们两个，哪个是真的了。可是，另一个也会害怕啊。','牛牛','pin');
   this.tip('三脚架的螺丝还没拧紧。');return
  }
  if(this.fork===0||aim(original,.16)){
   this.say('我还记得钥匙落在哪。第二个抽屉，蓝色饭卡底下。','第一个林砚');return
  }
  if(aim(green)){this.tip('走进门口的灯圈，再把卡交给他。');return}
  this.tip('靠近三脚架放下摄像机，或者走去门口交还校园卡。')
 }
 act(key){
  if(this.phase==='reel'&&key==='use'){this.continueTape();return}
  if(this.ending!==null||this.locked)return;
  if(this.givingAt!==null&&(key==='back'||key==='raise'||/^[124]$/.test(key)||!this.canTrade))this.givingAt=null;
  if(key==='raise'){
   if(this.film||!this.filmed)return;
   const before=this.phase==='choice'?(this.autoAim&&this.selection>=0?this.selection:this.fork):-1;
   this.film=true;this.cue('click');
   if(before===3&&(this.fragments&~this.returns&1))this.focus(sleeveAt(this.player));
   else if(before===1&&(this.fragments&~this.returns&2))this.focus(paperAt(this.player));
   else if(this.phase==='choice'&&!this.autoAim&&before===0&&this.targetDistance<10.5)this.aimBack();
   return
  }
  if(key==='lower'){
   if(!this.film)return;
   this.film=false;this.cue('click');
   if(this.phase==='risk'){
    this.go('choice');this.tip('那双手也慢慢放下了相机。')
   }
   return
  }
  if(key==='lamp'){
   if(this.codeReady){this.replayCode();this.cue('click')}
   else if(this.lampReady){this.lamp=!this.lamp;this.cue('click')}
   return
  }
  if(key==='back'){
   if(this.phase==='code'){
    if(this.input.length)this.input.pop();
    else{this.go('choice');this.selection=1;this.focus(stand);this.cue('click')}
   }
   return
  }
  if(/^[1-4]$/.test(key)){
   const n=+key;
   if(this.phase==='code'){
    if(n>3||!this.codeReady)return;
    this.input.push(n);this.cue('click');
    if(this.input.length===3){
     if(this.track.every((k,i)=>k===this.input[i])){
      this.go('join');this.focus(place);this.cue('resolve');
      this.say('听见了。相机交给我，去跟他站在一起吧。','牛牛')
     }else{
      this.input=[];this.strike('声音对不上。再听一遍那段录音。');
      if(this.phase==='code')this.replayCode(1.3)
     }
    }
   }else if(this.phase==='stop'&&n===1)this.focus(this.foe);
   else if(this.phase==='chase'||this.phase==='run')this.focus(n===1?this.foe:runEnd);
   else if(this.actions[n-1]){this.selection=n-1;this.stationary=false;this.focus(this.actions[n-1])}
   return
  }
  if(key!=='use')return;
  switch(this.phase){
   case 'face':case 'approach':
    if(!this.lamp){this.lamp=true;this.cue('click')}else this.focus(face);break;
   case 'first':
    if(!this.film){this.tip('举起摄影机，把他胸前的证件拍下来。');return}
    if(!this.sees(face,.33,.33)){this.tip('先把他放进白框。');return}
    this.shot('原片 01　/　工牌上的名字是林砚');this.develop(1);break;
   case 'listen':this.chooseDoor();break;
   case 'plates':this.plate();break;
   case 'panels':this.expose();break;
   case 'run':this.go('chase');this.lamp=true;this.focus(runEnd);this.cue('hit');break;
   case 'stop':this.focus(this.foe);break;
   case 'proof':
    if(!this.film){this.tip('举起摄影机，在小屏幕里找他的眼睛。');return}
    if(!this.sees(this.foe,.34,.35)){this.tip('先对准他。');return}
    this.shot('原片 05　/　你还记得我吗？');this.develop(5);break;
   case 'choice':case 'risk':this.actionAtFork();break;
   case 'join':this.placeMark();break;
   case 'framed':
    if(!this.sees(stand,.52,.4))this.focus(stand);else if(this.handover>=1)this.enterDawn();break;
   case 'free':this.finish(2);break;
   default:if(this.hud().focus)this.focus(this.hud().focus)
  }
 }
 aimBack(){this.go('risk');this.reverse=.04;this.cue('focus');this.say('你要把我拍回去？那我呢？','第一个林砚','warn',3.2)}
 get actions(){
  switch(this.phase){
   case 'listen':return doors;
   case 'plates':return chairs;
   case 'panels':return flats;
   case 'choice':{
    const mask=this.film?this.fragments&~this.returns:0;
    return [original,mask&2?paperAt(this.player):stand,green,mask&1?sleeveAt(this.player):niu]
   }
   default:return []
  }
 }
 move(dt,x,z,run){
  const p=this.player,l=Math.hypot(x,z);
  this.moved=0;this.running=false;
  if(!this.free)return;
  if(this.stamina>35)this.exhausted=false;
  this.running=!!(l>.01&&run&&!this.exhausted&&!this.film);
  const speed=this.running?6.74:this.film?2.14:3.72;
  const stride=speed*dt/(l||1);
  const runPath=['chase','cover','stop'].includes(this.phase);
  const route=['hall','seats','studio'].includes(this.phase);
  const gate=this.phase==='hall'?hall:this.phase==='seats'?seats:stage;
  const fields=this.phase==='free'?[-52,52,-86,36]:runPath?[X-1.36,X+1.36,-60.45,-12.08]:route?[X-3.69,X+3.69,gate.z,2.5]:[-37.88,-20.1,-17.18,-4.54];
  const [minX,maxX,minZ,maxZ]=fields;
  const q=removeId(p);
  const walkable=(a,b)=>{
   if(!this.nav.legal(a,b))return false;
   if(this.stage===5&&this.phase!=='free'){
    for(const target of [stand,niu,original])if(distance({x:a,z:b},target)<(target===stand?.42:.64))return false
   }
   return true
  };
  if(l<.01)this.stationary=false;
  if(l>.01&&this.phase!=='stop'&&!this.stationary){
   const nx=clamp(p.x+x*stride,minX,maxX),nz=clamp(p.z+z*stride,minZ,maxZ);
   if(walkable(nx,p.z))p.x=nx;
   if(walkable(p.x,nz))p.z=nz;
   if(this.phase==='cover')p.z=Math.min(p.z,rails[this.rail]-1.54);
   if(this.phase==='choice'){
    const target=this.selection===2?green:this.selection===1?stand:null;
    if(target&&distance(p,target)<(this.selection===2?1.01:1.24)&&distance(p,target)<distance(q,target)){
     this.stationary=true;this.focus(target)
    }
   }
  }
  this.moved=distance(q,p);
  this.running=this.running&&this.moved>.001;
  this.stamina=clamp(this.stamina+dt*(this.running?-14:19),0,100);
  if(this.stamina<.1)this.exhausted=true
 }
 pauseAt(goal){
  const k=1-Math.exp(-7*this.dt);
  this.player.x=lerp(this.player.x,goal.x,k);this.player.z=lerp(this.player.z,goal.z,k)
 }
 passes(goal){
  return distance(this.player,goal)<.9||this.player.z<=goal.z+.025&&Math.abs(this.player.x-goal.x)<1.48
 }
 doorBeat(dt){
  for(let i=0;i<2;i++){
   this.beats[i]=Math.max(0,this.beats[i]-dt);
   const count=i===this.side?this.knocks:5-this.knocks;
   const beat=(this.timer%4.36)-(.58+i*2.03);
   if(beat>=0&&beat<1.53){
    const n=Math.floor(beat/.375)+1;
    if(n<=count&&n!==this.counts[i]){
     this.counts[i]=n;this.beats[i]=.265;this.cue('knock',i?.83:-.83,1);
     if(n===count)this.read[i]=true
    }
   }
  }
 }
 sweep(dt){
  const long=this.phase==='black',wait=long?2.98:2.15,limit=(this.low||this.mobile?5.8:4.6);
  const clean=!this.film&&!this.lamp&&this.moved<.001;
  this.hideTime=clean?this.hideTime+dt:0;
  this.reverse=Math.min(1,.047+.94*this.timer/limit);
  if(this.timer>.68+this.pulses*.84){this.cue('step',this.pulses%2?.52:-.46);this.pulses++}
  if(this.hideTime>=1.48&&this.timer>wait){
   this.reverse=0;this.cue('metal');
   if(long){this.develop(2);return}
   this.rail++;this.go('chase');this.foe.z=Math.min(this.foe.z,this.player.z-7.5);this.focus(runEnd);
   this.tip('横杆升起。往前！',1.5);return
  }
  if(this.timer>=limit){
   if(long){
    if(this.strike('开着灯的那一个，我看见你了。',true)&&this.phase==='black'){
     this.timer=0;this.pulses=0;this.reverse=.018;this.hideTime=0
    }
   }else this.lost()
  }
 }
 pursuit(dt){
  this.reverse=0;
  const d=this.targetDistance;
  const tracking=this.lamp&&!this.film&&this.sees(this.foe,.31,.3);
  this.foeSpeed=tracking?0:clamp(1.63+(d-3.8)*.264,1.36,5.72);
  if(this.foeSpeed>.05){
   const m=Math.min(this.foeSpeed*dt/Math.max(d,.08),1);
   this.foe.x+=m*(this.player.x-this.foe.x);this.foe.z+=m*(this.player.z-this.foe.z);
   this.foot+=this.foeSpeed*dt;
   if(this.foot>.99){this.foot=0;this.cue('step',Math.sin(this.elapsed*5)*.56)}
  }
  if(this.targetDistance<1.25){this.lost();return}
  if(this.rail<rails.length&&this.player.z>=rails[this.rail]-2.365){
   this.player.z=rails[this.rail]-2.02;this.foeSpeed=0;this.veil('cover');return
  }
  if(this.player.z>=-12.24){
   this.foeSpeed=0;this.go('stop');
   this.foe.x=X;this.foe.z=Math.min(this.player.z-5.84,Math.max(this.foe.z,-20));
   this.focus(this.foe);this.say('照住他的脸，别急着拍！我看见那张卡了。','牛牛','pin');return
  }
 }
 runCut(dt){
  const t=this.timer;
  switch(this.phase){
   case 'reel':this.frameReel(t);break;
   case 'eclipse':
    if(t>4.28)this.finish(0);break;
   case 'replacement':{
    const a=this.savedLook;
    this.yaw=a.yaw;this.pitch=lerp(a.pitch,-.09,smooth(t/1.4));
    if(t>4.87)this.finish(1);break
   }
   case 'trade':
    this.aim(original);
    if(t>3.91){this.go('free');this.flash();this.say('没有再响起任何声音。','我')}
    break;
   case 'sunrise':{
    this.dawn=smooth((t-3.95)/6.18);
    const push=smooth((t-1.4)/6.56);
    this.player.x=stand.x+.234-push*1.04;this.player.z=stand.z+push*.148;this.height=1.55-.062*push;
    const middle=pt(original.x,1.16+.075*push,original.z-.42*(1-smooth((t-4.9)/2.57)),'');
    this.aim(middle);
    if(t>=3.86&&t-dt<3.86){this.cue('bell');this.say('我看着五双手一齐放下。第一次，木铎响了。','我','',3.5)}
    if(t>=7.86&&t-dt<7.86){this.cue('resolve');this.say(this.promise.reply===1?'食堂开门了。给你带面，不放葱。':this.promise.reply===2?'走吧。等会儿回去，咱把那盏灯关了。':'走吧，食堂开门了。','牛牛','pin',4)}
    // Cut after the exposure, never teleport a visible actor during a pan.
    if(t>=8.84&&t-dt<8.84)this.flash('black');
    if(t>=8.92){
     const a=smooth((t-8.92)/5.6);
     this.yaw=-.038;this.pitch=lerp(-.083,.013,a);
     this.player.x=-26.23;this.player.z=-5.91-2.62*a;this.height=lerp(1.55,1.644,a)
    }
    if(t>14.55)this.finish(3);
    break
   }
  }
 }
 tick(dt,dx=0,dz=0,sprint=false){
  if(this.ending!==null||!(dt>0))return;
  dt=this.dt=Math.min(.15,dt);this.timer+=dt;this.elapsed+=dt;
  this.hurt=Math.max(0,this.hurt-dt);
  this.move(dt,dx,dz,sprint);
  if(this.film&&this.phase==='choice'&&this.fragments)this.focusPrint(dt);
  else this.detailZoom=1;
  if(this.documentary){this.runCut(dt);return}
  switch(this.phase){
   case 'face':
    if(distance(this.player,face)<4.46){this.go('approach');this.focus(face)}
    break;
   case 'approach':{
    const lit=this.lamp&&this.sees(face,.237,.27);
    this.focusTime=clamp(this.focusTime+dt*(lit?1:-.75),0,2.32);
    this.restored=.302*this.focusTime/2.32;
    if(this.focusTime>1.29&&this.focusTime-dt<=1.29&&!this.didRing){this.didRing=true;this.cue('whisper',-.4);this.say('你把手套还给我。','另一个我','warn',2.8)}
    if(this.focusTime>=2.32){
     this.go('first');this.focus(face);this.cue('focus');
     this.tip('手套上缝的名字，跟我一样。')
    }
    break
   }
   case 'hall':
    if(this.passes(hall)){this.go('listen');this.focus(doors[0]);this.cue('buzz');this.say('这卷里录的是'+codeText(this.knocks)+'。先听清，别回错门。','牛牛','pin')}
    break;
   case 'listen':
    this.pauseAt(hall);this.doorBeat(dt);break;
   case 'black':case 'cover':this.sweep(dt);break;
   case 'seats':
    if(this.passes(seats)){this.go('plates');this.focus(chairs[this.ticket]);this.say('一次只换一张空票。看见那个人了就等他挪开。')}
    break;
   case 'plates':this.pauseAt(seats);break;
   case 'studio':
    if(this.passes(stage)){this.go('panels');this.focus(flats[0]);this.lamp=true;this.cue('motor');this.say('一座木铎，拱梁朝下，月亮是白的。把假的挑走。','牛牛','pin')}
    break;
   case 'panels':
    this.pauseAt(stage);
    flats.forEach((p,i)=>{
     if(this.read[i])return;
     const lit=this.lamp&&this.sees(p,.334,.29);
     this.trace[i]=clamp(this.trace[i]+dt*(lit?1:-1),0,1.02);
     if(this.trace[i]>=1.02){this.read[i]=true;this.cue('focus',i?.42:-.42)}
    });break;
   case 'chase':this.pursuit(dt);break;
   case 'stop':{
    const lit=this.lamp&&!this.film&&this.sees(this.foe,.32,.3);
    const d=this.targetDistance;
    this.foeSpeed=lit?Math.max(0,(d-2.55)*1.44):this.timer<1?.51:.465;
    if(this.foeSpeed>0){
     const f=dt*this.foeSpeed/Math.max(d,.1);
     this.foe.x+=f*(this.player.x-this.foe.x);this.foe.z+=f*(this.player.z-this.foe.z)
    }
    this.focusTime=clamp(this.focusTime+(lit?dt:-dt*.86),0,2.16);
    this.restored=.743+.257*this.focusTime/2.16;
    if(d<1.15){this.lost();return}
    if(this.focusTime>=2.16){this.go('proof');this.foeSpeed=0;this.cue('focus');this.say('你终于肯看我一眼了。','第一个林砚')}
    break
   }
   case 'choice':
    if(this.givingAt!==null&&(!this.canTrade||this.moved>.001))this.givingAt=null;
    if(this.film&&!this.autoAim&&this.targetDistance<10.5&&this.fork===0)this.aimBack();break;
   case 'risk':
    this.reverse=Math.min(1,.04+this.timer/(this.low||this.mobile?7.23:6.14));
    if(this.reverse>=1)this.lost();break;
   case 'code':this.codeBeat();break;
   case 'join':
    if(distance(this.player,place)<.84)this.placeMark();break;
   case 'free':this.walkAway+=dt;break
  }
 }
 hud(){
  const mobile=this.mobile,m=this.film,front=mobile?'点对准':'空格对准',use=mobile?'点操作键':'按 E',lift=mobile?'点举机':'按住右键或按 M';
  const walk=mobile?'按住 ▲ 前进':'按住 W 前进',light=this.lamp?'':'先'+(mobile?'点开灯':'按 F 开灯')+'，';
  const to=p=>Math.ceil(distance(this.player,p))+' 米';
  const h={chapter:'0'+(Math.min(this.stage,5)+1)+'　'+['接缝','门外有人','第四排','补拍','退回去','收工'][this.stage],
   goal:'',hint:'',progress:'原片 '+this.reels+' / 5',warning:'',clock:this.timeString,
   use:'',lamp:this.lampReady?(this.lamp?'关灯':'开灯'):'',camera:this.filmed?this.lens:'',
   focus:null,choices:this.actions.map(v=>v.name),back:'',reverse:this.reverse,stress:safe(.06+.73*(100-this.san)/100+this.reverse*.74+.32*this.hurt),
   walk:this.free,lens:'对焦中',ready:false,cinematic:false,hideHands:this.documentary||['code','join','framed','free'].includes(this.phase),hideMark:false,cleanAim:this.documentary||['first','risk','proof','stop','approach','choice','framed'].includes(this.phase)};
  const aim=(p,ok=false)=>{h.focus=p;h.hideMark=this.sees(p,.45,.41);h.ready=ok};
  const head=(p,s)=>{h.goal=s;h.hint=front+'，'+walk;h.focus=p;h.use='对准'};
  const meter=(n,s)=>{h.meter=safe(n);h.meterLabel=s};
  const phone=(p,s,ready=this.sees(p,.31,.29))=>{
   aim(p,ready);h.goal=s;h.hint=m?ready?(mobile?'点快门':'左键或 E 拍摄'):front+'，看向小屏幕':lift+'，'+front;
   h.use=m?'快门':'';h.lens=ready?'已对焦':'请对准'
  };
  switch(this.phase){
   case 'face':head(face,'木铎下站着一个人。走近他');h.use='';break;
   case 'approach':{
    const lit=this.lamp&&this.sees(face,.237,.27);aim(face,lit);
    h.goal='先照住他的脸';h.hint=light+front+'，让光停在脸上';h.use='';
    meter(this.focusTime/2.32,'手电　/　'+Math.round(this.focusTime/2.32*100)+'%');break
   }
   case 'first':phone(face,'留下工牌上的名字');h.lens=h.ready?'摄影　/　林砚':'对准那张脸';break;
   case 'reel':{
    const [caption,body]=cuts[this.reels-1];
    h.goal=caption;h.hint=body;h.use=this.reels===5?'放到末尾':'下一条';h.progress=this.reels+' / 5　·　回放';h.cinematic=false;h.stress=.12;break
   }
   case 'hall':head(hall,'门铃从前主楼方向传来');break;
   case 'listen':{
    const side=this.sees(doors[1],.36,.46)?1:0;
    aim(doors[side],this.read[side]&&this.sees(doors[side],.36,.46));
    h.goal='找回原带里的暗号　·　'+codeText(this.knocks);
    h.hint=(mobile?'点左右门':'1 左门，2 右门')+'，听完这一组再回应';
    h.progress='左 '+('●'.repeat(this.counts[0])||'…')+'　右 '+('●'.repeat(this.counts[1])||'…');h.use='回应';break
   }
   case 'black':case 'cover':
    h.goal='熄灯　·　收机　·　别动';h.hint=this.lamp?(mobile?'点关灯':'按 F 关灯'):m?'放下摄影机':this.moved>.001?'松开所有方向键':'保持不动，等脚步走远';
    h.warning='正在反拍　'+Math.ceil((1-this.reverse)*(this.low||mobile?5.8:4.6))+' 秒';
    h.hideHands=!m&&!this.lamp;h.walk=this.phase==='cover';h.stress=.88;break;
   case 'seats':head(seats,'跟着接缝走到第四排');break;
   case 'plates':{
    const mark=this.ticket+11;
    phone(chairs[this.ticket],'把 '+mark+' 座的票根换回来',this.sees(chairs[this.ticket],.231,.27));
    h.progress='票根 '+this.mark+' / 3';
    const id=chairs.findIndex(p=>this.sees(p,.231,.27));
    if(m){
     const seated=id===this.phantom;
     h.hint=id!==this.ticket?front+' '+mark+' 座':seated?'先别按，等他挪开':'只拍空票，'+(mobile?'点快门':'按 E');
     h.lens=id<0?'寻找座号':(id+11)+' 座　/　'+(seated?'有人':this.marks[id]?'已取':'无人');
     h.ready=h.ready&&!seated
    }break
   }
   case 'studio':head(stage,'穿过座位，找电影社的灯架');break;
   case 'panels':{
    const j=flats.findIndex(p=>this.sees(p,.334,.29));
    const check=this.read.every(Boolean);
    h.goal=check?'剪掉异常的那一边':'用手电照亮两侧布景';
    h.progress='布景 '+(1+this.flatsDone)+' / 2';
    h.hint=light+(mobile?'点左右景':'1 左景，2 右景')+'　·　正常为一座正立的木铎和白月';
    h.focus=flats[this.read[0]&&!this.read[1]?1:0];h.hideMark=j>=0;
    if(j>=0&&this.read[j]){h.ready=check;h.hint=(j===this.fakeSide?symptoms[this.badSign]:'单铎　·　白月')+'　/　'+(check?'确认异常再剪掉':'去照另一边')}
    if(j>=0&&!this.read[j])meter(this.trace[j]/1.02,'显影');
    h.use=check?'剪掉':'检查';break
   }
   case 'run':
    h.goal='有人从布景后冲了出来';h.hint='向木铎跑。红框出现时，关灯站住。';h.focus=runEnd;h.use='开始跑';break;
   case 'chase':
    head(runEnd,'沿亮灯的过道跑回木铎');h.hint=mobile?'按住 ▲ 和跑　·　红框亮起就关灯站住':'Shift + W　·　红框亮起就关灯站住';
    h.choices=['回头','向前'];h.warning='脚步　'+to(this.foe);h.progress='灯架 '+this.rail+' / 2';h.stress=.77;h.use='向前';break;
   case 'stop':
    aim(this.foe,this.lamp&&!m&&this.sees(this.foe,.32,.3));
    h.goal='回头，把手电照在他脸上';h.hint=m?'收机，打开手电':light+front+'，别移开';
    h.warning='还有 '+to(this.foe);h.stress=.74;h.use='对准';
    meter(this.focusTime/2.16,'还原　/　'+Math.round(this.restored*100)+'%');break;
   case 'proof':phone(this.foe,'看看那张脸，拍下最后一条原片');h.lens='姓名　/　林砚';break;
   case 'choice':case 'risk':{
    const closeCard=this.canTrade,confirm=closeCard&&this.givingAt!==null,closeTripod=distance(this.player,stand)<2.26;
    const i=!m&&this.fork<0&&this.selection===1&&closeTripod?1:this.fork;
    h.goal='六个名字，只有一张归还单';h.hint='可以拍他、架机，或走向绿灯交出校园卡';
    h.focus=this.phase==='risk'?original:i>=0?this.actions[i]:this.actions[this.selection]||stand;h.hideMark=this.sees(h.focus,.36,.32);
    h.use=m?'快门':closeCard?(confirm?'确定交卡':'交卡'):i===1&&closeTripod?'架机':'交谈';
    if(i===0&&!m)h.hint='举机拍他，或听他把话说完';
    if(i===1&&!m)h.hint=closeTripod?'把相机放回三脚架，给所有人留个位置':'走近三脚架，再放下相机';
    if(i===2&&!m)h.hint=closeCard?'交出校园卡，留在这里替他演完':'走到绿灯下，把出门的机会让给他';
    if(i===3&&!m)h.hint='听听牛牛怎么说';
    if(confirm){
     h.goal='交卡后，你会永远留在这里';h.hint=(mobile?'点「确定交卡」':'按 E 确认')+'。转身或后退取消';h.back='取消'
    }
    h.ready=m&&this.sees(original,.31,.43);
    h.lens=h.ready?'框内　1 人':'对准第一个林砚';
    if(this.phase==='choice'){
     const want=i===3?1:i===1?2:0;
     const missing=this.fragments&~this.returns;
     if(want&missing){
      const target=want===1?sleeveAt(this.player):paperAt(this.player);
      if(!m)h.hint=lift+'查看'+target.name+'，也可按原计划继续';
      else{
       h.focus=target;h.ready=!!this.loose;h.hideMark=h.ready;h.lens=target.name+(this.detailZoom>1.18?'　'+this.detailZoom.toFixed(1)+'×':'');
       h.hint=h.ready?'按快门把它带回现实。也可以收机继续':front+'取回物件，不改变结局';
       h.use=h.ready?(this.previousProps&want?'补拍':'取回'):'对准'
      }
     }else if(!m&&this.returns===3)h.progress='原声与归还单　/　已回到现实'
    }
    if(this.phase==='risk'){
     h.goal='两台摄影机，谁先按快门？';h.hint='拍下他，把他封进底片。收机就能避开。';
     h.warning='正在反拍　'+Math.ceil((1-this.reverse)*(this.low||mobile?7.23:6.14))+' 秒';h.stress=.86
    }break
   }
   case 'code':{
    const n=this.input.length,ready=this.codeReady;
    h.goal=ready?'回敲刚才的三段录音':'听录音，记住每组敲了几下';
    h.progress=n?'已敲 '+times(this.input):ready?'轮到你了　0 / 3':this.timer<0?'倒带中':'原声　/　四楼';
    h.back=n?'撤回':'取下相机';h.cleanAim=true;
    if(ready){
     h.choices=['一下','两下','三下'];h.lamp='重放';
     h.hint='按顺序，每组选一次。'+(mobile?'点重放可重听':'按 F 重听')
    }else{
     h.hint=this.played.map(n=>n?'●'.repeat(n):'·').join('　　 /　　 ');
     meter(this.timer/(groupStart[2]+tapGap*2+.48),this.timer<0?'倒带':'播放')
    }
    break
   }
   case 'join':head(place,'站回第一条胶片的记号');h.use='入镜';break;
   case 'framed':{
    const facing=this.sees(stand,.52,.4),steady=this.handover>=1;
    aim(stand,facing&&steady);h.goal='五个人都在，你也在';
    h.hint=!facing?front+'三脚架':steady?'牛牛接稳了。'+(mobile?'点「停止录制」':'按 E 停止录制'):'等牛牛握稳摄影机';
    if(!steady)meter(this.handover,'交接');
    h.use=!facing?'对准':steady?'停止录制':'';break
   }
   case 'free':h.goal='';h.hint='';h.progress='04:12';h.use='结束留校';h.choices=[];h.cinematic=true;h.hideHands=!this.lamp;break;
   case 'eclipse':case 'replacement':case 'trade':case 'sunrise':
    h.goal='';h.hint='';h.cinematic=true;h.stress=this.phase==='sunrise'?.03:.32;break;
  }
  return h
 }
}
