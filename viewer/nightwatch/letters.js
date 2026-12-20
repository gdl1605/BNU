import {responses} from './phone-replies.js';
// One transcript per run. Keep original sender, send time and superseded text for the ending.
const count=n=>n===2?'两':'三';
const stamp=n=>'00:'+String(13+2*n).padStart(2,'0');
export class Thread{
 constructor(g){
  this.all=[];this.pending=[];this.unread=0;this.changed=0;
  this.word=count(g.knocks);this.fake=count(5-g.knocks);
  this.add('我','又忘带钥匙了。你睡没？','00:11');
  this.add('牛牛','给你留门。还是老规矩。','00:12');
  this.add('牛牛','回来敲'+this.word+'下，我才开。','00:12','pin');
  this.add('牛牛','等等。你刚下去？','00:13');
  this.add('牛牛','那上铺谁在翻身？','00:13');
 }
 add(who,s,time,type=''){
  const m={who,s,time,type};this.all.push(m);this.changed++;return m
 }
 flush(){
  for(const m of this.pending)this.add(...m.args);
  this.pending=[]
 }
 queue(g,arr){
  this.flush();const time=stamp(g.round);
  this.pending=arr.map(([s,who='牛牛',type=''],i)=>({at:.42+i*1.68,args:[who,s,time,type]}))
 }
 step(elapsed,reading){
  if(!this.pending.length||this.pending[0].at>elapsed)return null;
  const m=this.add(...this.pending.shift().args);
  if(!reading)this.unread++;
  return m
 }
 choice(g,e,promise={}){
  this.flush();
  const when=stamp(g.round),dir=g.id===-1?'往前走了。':'我折回来了。';
  const sent=e.ok?dir:g.id===-1?'原路回来了。':'我往前走了。';
  this.add('我',sent,when);
  let next;
  if(e.ok){
   const byName={'空座':'空的那块，别站上去。','双铎':'你拍的图里怎么有两个？','离地':'它底下有一双鞋。','倒悬':'你把手机倒过来看看。','引魂灯':'窗帘怎么也红了？','血月':'我这里还是白的。','夜行人':'我只数到四个。','无风自转':'我床头那串钥匙也在转。'};
   next=[
    null,
    [[g.level?'你这次走对了。门还在响。':byName[e.name]||'嗯，往前。能看到主楼了吧？'],['你发的语音里，怎么有两个人在喘气？']],
    [['先别动。我开了阳台的灯。'],['拿手电照住正前面那张脸。','牛牛','warn'],['我想看清它像谁。']],
    [['你刚刚喊我名字了？'],['我没开麦。','我'],['可我是从上铺听见的。']],
    promise.device===1?
      [['我拦下一条叫你敲错的消息。'],['敲'+this.fake+'下。我给你开。','牛牛','blocked'],['只认零点十二分那条。','牛牛','warn']]:
      [['敲'+this.fake+'下。我给你开。','牛牛','fake'],['上一条不是我发的。'],['只认零点十二分那条。','牛牛','warn']],
    [['我在门后。听我说。'],['看置顶的暗号，别听外面的。','牛牛','warn']]
   ][g.streak];
   if(g.streak===3){
    const old=this.all.find(m=>m.s.includes('翻身'));
    if(old&&!old.old){old.old=old.s;old.s='那上铺的你在翻身。';old.type='edit';this.changed++}
   }
  }else{
   next=[
    null,
    [['你方向走反了。'],['刚才走廊的声控灯一盏盏亮了。'],['亮到咱们门口就停了。']],
    [['别回头。照片是从你背后拍的。'],['看附件。','牛牛','photo'],['我明明没下楼。']],
    [['寝室也停电了。'],['别回来！跟着三道绿灯跑。','牛牛','warn'],['他在我床底下打字。','我','fake']]
   ][g.level]
  }
  this.queue(g,next);
  return next[0][0]
 }
 end(id,g){
  this.flush();
  const first=this.all.find(m=>m.type==='pin');
  this.add('我',id===0?'开门，是我。':id===1?'我到了。':'我出校门了。','05:47');
  this.add('牛牛',id===0?(g.level?'你手里怎么还拿着我的手机？':'我开门的时候，你还在上铺睡觉。'):id===1?'我没开门。你怎么进来的？':'别等我。上铺那个人刚下床。','05:47','warn');
  if(id===1)this.add('系统','牛牛已将你移出 412。','05:48','warn');
  if(id===0&&!g.level)this.add('我','回来敲'+this.word+'下，我才开。',first.time,'fake');
  return this.all.at(-1).s
 }
}
// Only recorded knocks can be played. Drive both sound and the visual pulse
// with the game clock, so pausing or closing the phone cannot leak the code.
export function voiceSequence(g){
 const recorded=Array.isArray(g.track)&&g.track.length>0;
 const groups=recorded?g.track.slice(0,3):[g.knocks];
 if(!groups.length||groups.some(n=>!Number.isInteger(n)||n<1||n>3))return null;
 const beats=[];
 let at=0;
 groups.forEach((n,group)=>{
  for(let i=0;i<n;i++){beats.push({at,group,index:i});at+=.32}
  at+=.43
 });
 let t=0,played=0;
 return {
  groups,recorded,
  advance(dt,pulse){
   t+=Math.max(0,Math.min(.12,dt));
   if(t>=at-.12)return null;
   if(played<beats.length&&t>=beats[played].at)pulse(beats[played++]);
   const beat=beats[Math.max(0,played-1)];
   return {groups,group:beat.group,played:beat.index,lit:t-beat.at<.18,recorded}
  }
 }
}

export function playbackStrip(c,stamp){
 const {groups,group,played,lit,recorded}=stamp;
 c.save();c.fillStyle='#112823';c.fillRect(24,177,592,90);
 c.strokeStyle='#82dbbe';c.lineWidth=3;c.beginPath();c.moveTo(24,177);c.lineTo(24,267);c.stroke();
 c.fillStyle='#ade3d4';c.font='bold 30px "Microsoft YaHei",sans-serif';
 c.fillText(recorded?'录音 0'+(group+1):'00:12  牛牛',49,234,170);
 const total=groups.reduce((n,m)=>n+m,0);
 const gap=Math.min(51,328/(total+groups.length-1));
 let x=259;
 groups.forEach((n,j)=>{
  for(let i=0;i<n;i++){
   const now=j===group&&played===i;
   c.fillStyle=now&&lit?'#fff7cd':j<group||j===group&&i<=played?'#81e2c8':'#3f6965';
   c.beginPath();c.arc(x,222,now&&lit?13:9,0,2*Math.PI);c.fill();
   x+=gap
  }
  x+=gap
 });
 c.restore()
}

export function chatPageSize(large){return large?4:5}

export function drawThread(c,data){
 const {history,offset,word,large,clip,mobile}=data;
 const rect=(x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
 const txt=(s,x,y,sz,col='#f0f1e9',w=525,bold=true)=>{
  c.fillStyle=col;c.font=(bold?'bold ':'')+sz+'px "Microsoft YaHei",sans-serif';c.fillText(s,x,y,w)
 };
 c.save();c.textAlign='left';c.textBaseline='alphabetic';
 const bg=c.createLinearGradient(0,0,330,1280);
 bg.addColorStop(0,'#192729');bg.addColorStop(.39,'#0c1619');bg.addColorStop(1,'#081012');
 rect(0,0,640,1280,0,bg);
 txt(data.time,40,52,31);txt(data.percent+'%',482,52,26,'#c2d9d0',67);
 rect(561,31,42,21,4,'#a1bbb0');rect(564,34,36,15,2,'#122026');rect(566,36,Math.max(3,data.percent*.32),11,1,'#e5c299');rect(604,36,4,11,1,'#a1bbb0');
 txt('‹',40,140,61,'#c0d0cc');txt('牛牛',103,137,50);txt('412　/　下铺',258,135,29,'#abc8bf');
 for(let i=0;i<3;i++)rect(533+19*i,117,8,8,4,'#bdd0c7');
 if(clip)playbackStrip(c,clip);
 else{
  rect(24,177,592,90,11,'#283330');
  rect(24,188,5,68,2,'#eac27e');
  txt(data.pin||('置顶   00:12   敲'+word+'下才开门'),49,234,large?37:34,'#ffdf9f',478);
  for(let i=0;i<5;i++){
   const h=[15,31,44,25,13][i];rect(540+i*11,222-h/2,5,h,2,'#dbbf94')
  }
 }
 const end=history.length-offset;
 const count=data.offer&&data.replay?1:data.offer||data.recording?2:data.replay?(large?3:4):chatPageSize(large);
 const line=large?197:158;
 const visible=history.slice(0,end).filter(x=>!data.recording||!x.s.startsWith('〔留言〕'));
 if(data.offer&&visible.at(-1)?.s===data.offer.question)visible.pop();
 visible.slice(-count).forEach(({who,s,time,type,number},i)=>{
  const y=312+i*line,mine=who==='我',bad=type==='warn'||type==='fake';
  const x=mine?110:73,width=465,body=large?43:38;
  const mark=type==='blocked'?'　已拦截':type==='system'?'　设备':type==='edit'?'　已编辑':type==='fake'?'　其他设备':type==='photo'?'　附件 0'+(number||1):'';
  const shade=type==='blocked'?'#c2ad8e':bad?'#ffad95':mine?'#a5d7c6':'#9ab6b2';
  txt(who+'   '+time+mark,x+4,y,large?28:26,shade,449);
  const chars=Array.from(s),limit=large?11:12,split=chars.length>limit;
  const height=split?(large?122:103):(large?99:81);
  rect(x,y+14,width,height,13,mine?'#2c5048':bad?'#492a25':'#223035');
  if(bad)rect(x+3,y+27,5,height-26,2,'#ec8e73');
  const color=type==='blocked'?'#a1afa9':bad?'#ffb69e':'#f0f1e9';
  if(!split)txt(s,x+18,y+(large?80:70),body,color,width-36);
  else{
   let cut=Math.ceil(chars.length/2);
   const pause=chars.findIndex((ch,index)=>index>=cut-2&&index<=cut+1&&/[？。！、，：…]/.test(ch));
   if(pause!==-1&&pause+1<chars.length)cut=pause+1;
   while(cut<chars.length-1&&/[。，！、？：…」』）]/.test(chars[cut]))cut++;
   const size=Math.min(body,Math.floor((width-36)/Math.max(cut,chars.length-cut)));
   txt(chars.slice(0,cut).join(''),x+18,y+(large?64:55),size,color,width-36);
   txt(chars.slice(cut).join(''),x+18,y+(large?113:98),size,color,width-36)
  }
 });
 responses(c,data);
 rect(52,1092,536,2,0,'#425854');
 txt((offset?'历史':'最新')+'   '+end+' / '+history.length,75,1146,28,'#aec6bf',220);
 if(history.length>count)txt(mobile?'滑动翻阅':'滚轮翻阅',385,1146,27,'#aec6bf',184);
 txt(clip?'正在回放':mobile?'点「重听」':'R　重听敲门声',73,1218,30,'#e1c392',232);
 txt((mobile?'':'Tab　')+(data.pin?'录音':'夜巡提示')+'  ›',351,1218,29,'#b1d8cb',220);
 rect(238,1252,164,6,3,'#8d9f9f');
 c.restore()
}
