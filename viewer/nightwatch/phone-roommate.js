// Optional replies live in the fictional 412 thread. Only a base-3 decision
// code is persisted. There are no account, microphone or device APIs here.
export const replyKey='roommate';
export function unpackChoices(n){
 const v=Number.isInteger(n)&&n>=0&&n<27?n:0;
 const reply=v%3,signal=Math.floor(v/3)%3,device=Math.floor(v/9);
 return {reply,signal,device,bond:Number(!!reply)+Number(!!signal)+Number(!!device)}
}
export const packChoices=p=>(p.reply||0)+3*(p.signal||0)+9*(p.device||0);
const houseName='牛牛';
export class Roommate{
 constructor(save){this.save=save;this.reset()}
 reset(){
  this.promise=unpackChoices(0);this.pending=[];this.available=null;this.clock=0;
  this.revision=0;this.called=false;this.gap=0;this.visited=new Set();this.asked=new Set();this.crossed=false
 }
 ready(g){
  if(g.training||g.inTrial||g.phase==='escape'||g.phase==='door')return null;
  const p=this.promise;
  if(!p.reply)return 'reply';
  if(!p.signal&&g.round>=2)return 'signal';
  if(!p.device&&g.round>=3)return 'device';
  return null
 }
 offer(g,thread,time){
  const id=this.ready(g);
  if(!id||this.available||this.pending.length||this.gap>0)return null;
  const last=g.log?.at(-1)||'',failed=last.startsWith('×');
  const returning=!failed&&last&&!last.includes('一切如常');
  let question='',choices=[],who=houseName;
  switch(id){
   case 'reply':
    question='我还没睡。要给你带夜宵吗？';
    choices=['老样子，别放葱。','困死了。给我留盏灯。'];break;
   case 'signal':
    question=failed?'刚才你给我打电话，怎么一句话都不说？':returning?'你刚折回来，怎么电话从主楼打过来？':'你一直在往前走，那给我来电话的是谁？';
    choices=['打给我，别出声。','别接。听听上铺。'];break;
   case 'device':
    question='对方正在使用你的设备登录。';who='412 通讯';
    choices=['断开另一台设备','让他把话说完'];break
  }
  const entry=this.asked.has(id)?null:thread.add(who,question,time,id==='device'?'warn':'');
  this.asked.add(id);
  this.available={id,choices,question,who};
  this.revision++;
  return entry
 }
 start(thread){
  // A take can finish while the other person is typing. Deliver the
  // remaining lines at the cut, never during the door puzzle itself.
  this.flush(thread);
  this.gap=0;this.available=null;this.revision++
 }
 decide(choice,g,thread,time){
  const ask=this.available;
  if(!ask||![1,2].includes(choice)||this.ready(g)!==ask.id)return false;
  this.available=null;this.gap=3.4;this.revision++;
  const entry=ask.choices[choice-1],key=ask.id;
  thread.add(key==='device'?'412 通讯':'我',entry,time,key==='device'?'pin':'');
  const p=this.promise;p[key]=choice;p.bond++;
  this.save(replyKey,packChoices(p));
  const line=(delay,s,type='',who=houseName)=>this.pending.push({delay:this.clock+delay,args:[who,s,time,type]});
  if(key==='reply'){
   if(choice===1){
    line(.69,'知道。上回挑葱挑得汤都凉了。');
    line(2.67,'哎，老板说你刚刚自己来买过了。')
   }else{
    line(.91,'台灯开着呢。我给你把床帘拉上了。');
    line(2.74,'我刚转过身，它又拉开了。')
   }
  }else if(key==='signal'){
   this.called=true;
   if(choice===1){
    line(.62,'我打了。');
    line(1.93,'电话在你枕头底下响。','warn')
   }else{
    line(.87,'有动静。我把手机搁在床梯上了。');
    line(2.14,g.level?'它跟着我的呼吸声在数数。':'我屏住气，它也憋住了。','warn')
   }
   line(3.22,'[ 声音留言 ]　8 秒','voice')
  }else if(choice===1){
   line(.73,'已断开。拦截记录已保存。','system','412 通讯');
   line(1.82,'你怎么把我挂了？','blocked');
   line(2.88,p.reply===1?'你回来吧。两碗都没葱。':'这回别看灯。回门口找我。')
  }else{
   line(.72,p.reply===1?'我记得你不吃葱。我也不吃。':'你怕黑，我也怕。灯留给谁？','fake','我');
   line(2.56,'第一条，能不能别删我？','fake','我');
   line(3.65,'手机还在我手里。刚才那两条，你打的？','warn')
  }
  return true
 }
 flush(thread){
  for(const entry of this.pending)thread.add(...entry.args);
  this.pending.length=0
 }
 after(g,e,thread,time){
  this.flush(thread);this.available=null;this.revision++;
  const p=this.promise;
  if(e.kind!=='choice'||!p.reply)return;
  const met=(key,s,who=houseName,type='')=>{
   if(this.visited.has(key))return;
   this.visited.add(key);thread.add(who,s,time,type)
  };
  if(p.device===2&&g.streak===5)met('spare','你让我把话说完了。这次我不敲门。','我','fake');
  else if(p.device===1&&g.streak===5)met('clear','你关掉了另一台。还有人在门外替它按发送。');
  if(!e.ok)met('error',p.reply===1?'送餐的来了。门口那个人替你把葱挑了。':'上铺在拉灯绳。林砚，我们床头哪来的灯绳？');
  else if(g.streak===2)met('proof',p.reply===1?'照照它的脸。你认得它手上的手套吗？':'上铺亮了。它把灯往脸上照。')
 }
 update(g,dt,thread,time,reading){
  this.clock+=dt;this.gap=Math.max(0,this.gap-dt);
  let entry=null;
  if(this.pending[0]?.delay<=this.clock)entry=thread.add(...this.pending.shift().args);
  if(!entry&&!thread.pending.length&&!this.pending.length&&(reading||g.elapsed>3.24)){
   entry=this.offer(g,thread,time)
  }
  if(entry&&!reading)thread.unread++;
  return entry
 }
 get code(){return packChoices(this.promise)}
 get audioReady(){return this.called&&!this.pending.length}
 get card(){return this.available||null}
}
export function greeting(p){
 if(!p?.reply)return '';
 if(p.device===2)return p.reply===1?'那两份都没放葱。另一份，是谁来拿？':'台灯还亮着。上铺又有一个人在问我留给谁。';
 if(p.device===1)return '你让我断开那一台。它现在只会敲门了。';
 return p.reply===1?'你的夜宵在桌上。没放葱。面都坨成一团了。':'我一直给你留着灯。你看门缝底下。'
}
