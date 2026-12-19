import {ScreenNight,screenInfo} from './screen-night.js';
import {FinalNight,finalInfo} from './final-night.js';
import {soundstage} from './soundstage.js';
import {clamp,distance} from './engine.js';

export const reels={3:screenInfo,4:finalInfo};
export const nightName=id=>['','第一夜','第二夜','第三夜','第四夜'][id];
export const moreHelp=id=>reels[id].help.map(s=>'<p>'+s+'</p>').join('');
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
 return {register,load,checkpoint,opts,count,archive}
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
  const line=this.describe(e.s,e.who,e.type);
  line.duration=e.duration||3.6;
  if(e.type==='warn'||e.type==='fake'||this.card.cinematic){
   this.pending.length=0;this.showing=null
  }
  this.pending.push(line);
  if(this.showing&&this.pending.length>0)this.showing.until=Math.min(this.showing.until,this.game.elapsed+1.18)
 }
 refresh(){
  const g=this.game;
  const events=g.queue.splice(0);
  const api=this.api;
  let scare=false,done=null;
  this.card=g.hud();
  // Keep every line in the transcript. Do not play older messages across a cut.
  if(this.phase!==g.phase&&['reel','charge','trade','sunrise','replacement','eclipse','attack','captured','risk','choice'].includes(g.phase)){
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
     const m=this.describe(e.s||'保存一帧','我','photo');
     m.number=++this.shots;
     const photo=api.photo(g);
     if(photo)m.still=photo;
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
