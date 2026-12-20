import {ScreenNight,screenInfo} from './screen-night.js';
import {FinalNight,finalInfo} from './final-night.js';
import {soundstage} from './soundstage.js';
import {clamp,distance} from './engine.js';

export const reels={3:screenInfo,4:finalInfo};
export const nightName=id=>['','第一夜','第二夜','第三夜','第四夜'][id];
export const moreHelp=id=>reels[id].help.map(s=>'<p>'+s+'</p>').join('');
// Carry the last ending into the next opening, including a replay from the
// chapter menu. Preserve the previous tape's point of view after a loss.
const openings={
 2:[
  '牛牛把我放进 412，替我把相机搁上了书桌。',
  '录像里，留在广场的第十四个人是我。进了 412 的那个人把相机摆在了我的床头。',
  '我在校门外等到天亮。回到 412，桌上那台相机已经充满了电。'
 ],
 3:[
  '我把那段呼吸声放给牛牛听。他说里面有人在换胶片，让我去一趟电影社的旧放映厅。',
  '上铺那个人去放映厅还相机，我跟了过去。借用簿上只有我的名字，签了六遍。',
  '我推开那扇没有门牌的门，背后是电影社的放映厅。登记簿上被划掉的名字，在这里签了六遍。',
  '我把合影翻过来，背面印着电影社的座次表。第四排十二座，被人用指甲抠穿了。'
 ],
 4:[
  '我们两个一前一后回到京师广场。他把第二张归还单塞进我手里。两张签的都是林砚。',
  '牛牛在放映厅抵着门，催我带相机先走。直到我踩上广场那块松动的砖，背后的脚步才停下。',
  '我还坐在银幕里。拎着相机出去的那个人，已经替我讲到了下一句。「脚下这块砖，又松了。」',
  '我照着第六条片头的构图，在京师广场找到了那块松动的砖。相机上的归还日期，还是昨天。'
 ]
};
export function opening(night,previous,fallback){
 return Number.isInteger(previous)?openings[night]?.[previous]??fallback:fallback
}
export function registerTapes(read,save,original,second){
 const unlocked=[original,second,...[3,4].map(id=>{
  const log=read('ends'+id,[]);
  return new Set((Array.isArray(log)?log:[]).filter(x=>Number.isInteger(x)&&reels[id].endings[x]))
 })];
 const last=[1,2,3,4].map((n,i)=>{
  const v=read('last'+n,-1);
  return unlocked[i].has(v)?v:Array.from(unlocked[i]).at(-1)??-1
 });
 const saved={3:read('take3',null),4:read('take4',null)};
 function register(n,id,track){
  if(n>2){
   unlocked[n-1].add(id);
   save('ends'+n,[...unlocked[n-1]])
  }
  last[n-1]=id;save('last'+n,id);
  if(n===2&&track?.length===3)save('track',track.slice())
 }
 function checkpoint(n,cp){saved[n]=cp;save('take'+n,cp)}
 function load(n){return saved[n]?.v&&saved[n].phase?saved[n]:null}
 function opts(n,extra,resume){
  const a=read('track',null);
  const track=Array.isArray(a)&&a.length===3&&[2,3].includes(a[0])&&a.slice().sort().join('')==='123'?a.slice():null;
  const code=read('knocks',null);
  return {...extra,previous:last.slice(),completed:unlocked.map(set=>[...set]),track,
    knocks:track?.[0]??([2,3].includes(code)?code:2),checkpoint:resume?load(n):null}
 }
 const count=n=>unlocked[n-1].size+' / '+reels[n].endings.length;
 const archive=()=>[3,4].map(n=>'<p>'+reels[n].title+'　'+reels[n].endings.map((e,i)=>unlocked[n-1].has(i)?e.title:'？').join('　/　')+'</p>').join('');
 const recovered=()=>unlocked.map((group,i)=>[...group].filter(k=>Number.isInteger(k)&&k>=0&&k<(i?4:3)));
 const lead=(night,fallback)=>opening(night,last[night-2],fallback);
 return {register,load,checkpoint,opts,count,archive,recovered,lead}
}

export class Reel{
 constructor(night,options,api){
  this.night=night;this.info=reels[night];this.api=api;
  this.game=new (night===3?ScreenNight:FinalNight)(options);
  this.card=this.game.hud();
  this.all=[];this.pending=[];this.showing=null;this.tip=null;
  this.shots=0;this.photoAt=-3;this.beat=0;this.foot=0;this.stress=0
 }
 aim(target=this.game.hud().focus){
  if(!target)return;
  const g=this.game;
  const pitch=target.pitch??Math.atan2((target.y??g.height)-g.height,Math.max(.001,distance(g.player,target)));
  this.api.focus(target,clamp(pitch,-1.44,1.44))
 }
 describe(s,who='牛牛',type=''){
  const m={who,type,s,time:this.card.clock||this.info.time};this.all.push(m);return m
 }
 show(e){
  // A quiet postscript waits its turn. Only urgent warnings and incoming
  // attacks can cut off the description of the frame just taken.
  const echo=e.type==='echo';
  const line=this.describe(e.s,e.who,echo?'warn':e.type);line.after=echo;
  line.duration=e.duration||3.6;
  if(!echo&&(e.type==='warn'||e.type==='fake'||this.card.cinematic)){
   this.pending.length=0;this.showing=null
  }
  this.pending.push(line);
  if(!echo&&this.showing&&this.pending.length>0)this.showing.until=Math.min(this.showing.until,this.game.elapsed+1.18)
 }
 refresh(){
  const g=this.game;
  const events=g.queue.splice(0);
  const api=this.api;
  let scare=false,done=null;
  this.card=g.hud();
  // Keep every line in the transcript. Do not play older messages across a cut.
  // A completed action must not keep instructing the player to repeat it.
  // In particular, the warning to stand still expires as each gate rises.
  const released=this.phase==='cover'&&g.phase==='chase';
  if(this.phase!==g.phase&&(released||['reel','charge','trade','sunrise','replacement','eclipse','attack','captured','risk','choice','ticket','gate','code','join','framed'].includes(g.phase))){
   this.showing=null;this.pending.length=0;this.tip=null
  }
  this.phase=g.phase;
  this.stress=clamp(this.card.stress||0,0,1);
  for(const e of events){
   switch(e.kind){
    case 'focus': this.aim(e.target);break;
    case 'line':this.show(e);break;
    case 'tip':this.tip={s:e.s,until:g.elapsed+(e.duration||2.45)};break;
    case 'save':api.checkpoint(this.night,e.data);break;
    case 'shot':{
     api.record?.(this.night,g);
     const m=this.describe(e.s||'保存一帧','我','photo');
     m.number=++this.shots;
     const photo=api.photo(g);
     if(typeof photo==='string')m.still=photo;
     else if(photo?.still){m.still=photo.still;m.other=photo.other}
     if(!events.some(c=>c.kind==='cue'&&c.name==='snap'))soundstage({name:'snap'},g.low);
     this.photoAt=g.elapsed;
     api.expose('white',g.low);break
    }
    case 'cue':soundstage(e,g.low);break;
    case 'flash':api.expose(e.color,g.low);break;
    case 'scare':scare=true;break;
    case 'end':done=e.id;break
   }
  }
  if(this.tip&&g.elapsed>=this.tip.until)this.tip=null;
  if(this.showing&&g.elapsed>=this.showing.until)this.showing=null;
  if(!this.showing&&this.pending.length){
   this.showing=this.pending.shift();
   this.showing.until=g.elapsed+this.showing.duration;
   if(this.showing.who==='牛牛'&&this.game.phase!=='compare')soundstage({name:'buzz'},g.low)
  }
  if(this.stress>.38&&g.elapsed>=this.beat){
   this.beat=g.elapsed+1.64-this.stress*.91;soundstage({name:'beat'},g.low)
  }
  if(scare)api.scare(()=>{if(done!==null)api.finish(done)});
  else if(done!==null)api.finish(done)
 }
 act(cmd){
  const g=this.game;
  if(cmd==='aim'){if(!g.locked)this.aim();return}
  const key=cmd==='camera'?(g.film?'lower':'raise'):cmd;
  g.act(key);
  this.refresh()
 }
}
