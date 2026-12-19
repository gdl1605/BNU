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
 choice(g,e){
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
// The phone is a physical screen. Each page keeps the agreement visible while scrolling.
export function drawThread(c,data){
 const {history,offset,word}=data;
 const rect=(x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
 const txt=(s,x,y,sz,col='#e4e2d6',w=525)=>{c.fillStyle=col;c.font='bold '+sz+'px "Microsoft YaHei",sans-serif';c.fillText(s,x,y,w)};
 rect(0,0,640,1280,0,'#10191c');
 txt(data.time,40,53,30);txt('▥  '+data.percent+'%',482,53,26,'#aac2b9');
 txt('‹',43,145,59,'#a5b5b0');txt('牛牛',103,139,49);txt('412  /  下铺',265,136,26,'#8caaa4');
 txt('•••',536,132,24);
 rect(26,186,588,84,10,'#253332');txt(data.pin||('置顶   00:12   敲'+word+'下才开门'),47,239,31,'#edd6a5');
 const end=history.length-offset;
 history.slice(Math.max(0,end-5),end).forEach(({who,s,time,type,number},i)=>{
  const y=315+i*155,mine=who==='我',bad=type==='warn'||type==='fake',x=mine?143:103;
  const mark=type==='edit'?'   已编辑':type==='fake'?'   其他设备':type==='photo'?'   附件  0'+(number||1):'';
  txt(who+'    '+time+mark,x+4,y,24,bad?'#f6987c':'#9eb5b0');
  rect(x,y+19,413,91,16,mine?'#385951':bad?'#462e2a':'#253235');
  const chars=Array.from(s),split=chars.length>12;
  txt(chars.slice(0,12).join(''),x+17,y+(split?55:76),32,bad?'#ffb499':'#ecede5',382);
  if(split)txt(chars.slice(12).join(''),x+17,y+95,31,bad?'#ffb499':'#ecede5',382)
 });
 rect(39,1101,560,2,0,'#40504c');
 txt(offset?'历史记录  ·  ↓ 查看新消息':'最近消息  ·  ↑ 查看更早',103,1160,29,'#b6c3bb');
 txt('会话 '+end+' / '+history.length+(data.pin?'        切换到录音  ›':'        切换到夜巡  ›'),78,1222,28,'#dfbc8c');
 rect(238,1254,164,6,3,'#8d9f9f')
}
