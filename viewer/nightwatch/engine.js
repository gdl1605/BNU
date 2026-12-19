export const archive=[
 ['空座','护栏和石阶都在，台上却空了。'],
 ['双铎','一座木铎旁，又立起了一座。'],
 ['离地','木铎和台面之间空出一层楼。'],
 ['倒悬','拱梁朝上，顶钮朝下。'],
 ['引魂灯','仍亮着的灯全部变红了。'],
 ['血月','月亮和云泛起血色。'],
 ['夜行人','五个人一动不动，站在台基旁。'],
 ['无风自转','木铎在绕着竖轴转动。']
];
export const endings=['归寝','第十四人','断电逃生'];
export const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const goal=(x,z,name,hue)=>({x,z,name,hue});
const inspect=goal(-29,-10.85,'观察点',0xe6d5a1);
const gates=[goal(-27,-35,'正常 · 前进',0x95e4d1),goal(-28.6,9,'异常 · 返回',0xff9d67)];
const route=[goal(-26.4,-74,'前主楼西侧',0xa3ffbe),goal(25,-36,'广场东侧',0xa3ffbe),goal(26,10,'安全出口',0xa3ffbe)];
export const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
export const angle=(p,q)=>Math.atan2(p.x-q.x,p.z-q.z);
export function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
// Visibility graph over expanded contact rectangles. Both walking and pursuit share it.
export function plazaWalls(layout){
 return [...layout.lights.map(([x,z])=>[x,z,.48,.48]),...layout.trunks.map(([x,z])=>[x,z,.49,.49]),
 [0,-64.6,7.45,7.2],...[[-21,-49],[21,-49],[-21,-64],[21,-64],[-21,-80],[21,-80]].map(([x,z])=>[x,z,1.3,1.3])]
}
export function navigation(obstacles){
 const walls=[...obstacles,[-44.4,-11.6,5.94,7.46],[0,-29.45,3.9,3.81],[-8.6,-8.05,3.12,3.9],[8.6,-8.05,3.12,3.9],[0,-10.5,5.7,1.75]];
 const legal=(x,z)=>!walls.some(([a,b,w,h])=>Math.abs(x-a)<w&&Math.abs(z-b)<h);
 const clear=(p,q)=>{
 const u=q.x-p.x,v=q.z-p.z;
 for(const [a,b,w,h] of walls){
 if(Math.abs(u)<1e-8&&Math.abs(p.x-a)>=w||Math.abs(v)<1e-8&&Math.abs(p.z-b)>=h)continue;
 const x0=(a-w-p.x)/(u||1e-9),x1=(a+w-p.x)/(u||1e-9),z0=(b-h-p.z)/(v||1e-9),z1=(b+h-p.z)/(v||1e-9);
 if(Math.max(0,Math.min(x0,x1),Math.min(z0,z1))<Math.min(1,Math.max(x0,x1),Math.max(z0,z1)))return false
 }
 return true
 };
 const nodes=[];
 for(const [a,b,w,h] of walls)for(const i of [-1,1])for(const j of [-1,1]){
 const x=a+(w+.12)*i,z=b+(h+.12)*j;if(legal(x,z))nodes.push({x,z})
 }
 const edges=nodes.map(p=>nodes.flatMap((q,i)=>p!==q&&clear(p,q)?[[i,distance(p,q)]]:[]));
 function waypoint(p,q){
 if(clear(p,q))return q;
 const costs=nodes.map(v=>clear(q,v)?distance(v,q):Infinity),done=new Set();
 let best=Infinity,point=p;
 while(done.size<nodes.length){
 let k=-1,c=best;
 for(let j=0;j<costs.length;j++)if(!done.has(j)&&costs[j]<c){c=costs[j];k=j}
 if(k<0)break;
 done.add(k);
 if(c+distance(p,nodes[k])<best&&clear(p,nodes[k])){best=c+distance(p,nodes[k]);point=nodes[k]}
 for(const [to,w] of edges[k])costs[to]=Math.min(costs[to],c+w);
 }
 return point
 }
 return {clear,legal,waypoint}
}
export class Night{
 constructor(obstacles,found){
 this.nav=navigation(obstacles);this.found=found;
 this.newGame(true)
 }
 newGame(training){
 this.training=training;this.streak=0;this.level=0;this.round=0;this.power=100;this.lamp=true;
 this.order=shuffle(archive.map((_,i)=>i).filter(i=>!this.found.has(i))).concat(shuffle([...this.found]));
 this.san=100;this.stressLock=0;this.panic=0;this.scars=0;this.check=0;
 this.knocks=2+Math.floor(Math.random()*2);this.deck=[];this.log=[];this.clock=180;this.leg=0;this.begin()
 }
 begin(){
 if(!this.training)this.round++;
 this.ready=false;this.phase='look';
 this.player={x:-25.7,z:.7};this.yaw=.87;this.pitch=.205;this.stamina=100;this.exhausted=false;this.elapsed=0;
 this.foe={x:-41,z:5};this.speed=0;this.freeze=false;this.distance=99;
 if(!this.training&&!this.deck.length){
 const bag=this.order.splice(0,3);
 bag.push(...shuffle(archive.map((_,i)=>i).filter(i=>!bag.includes(i))).slice(0,3-bag.length));
 this.deck=shuffle([...bag,-1,-1])
 }
 this.id=this.training?-1:this.deck.pop();
 this.goals=[inspect];this.check=0;this.running=false;this.moved=0;this.end=null
 }
 get haunted(){return this.level>0||this.phase==='proof'||this.phase==='door'||this.streak>=4&&this.phase!=='escape'}
 get inTrial(){return this.phase==='proof'||this.phase==='door'}
 trial(door=false){
 this.phase=door?'door':'proof';this.id=-1;this.elapsed=0;this.yaw=door?0:.54;this.pitch=0;
 this.player={x:0,z:door?8.4:2};this.foe=door?{x:0,z:20}:{x:0,z:-6.3};
 this.goals=door?[goal(-11,0,'敲两下',0xe6d5a1),goal(11,0,'敲三下',0xe6d5a1)]:[];
 this.check=0;this.freeze=false;this.speed=0;this.distance=distance(this.foe,this.player);
 this.power=Math.max(32,this.power);this.lamp=true;this.running=false;this.moved=0;this.stamina=100;this.exhausted=false;
 }
 startChase(){
 this.phase='escape';this.id=-1;this.elapsed=0;this.player={x:-27,z:-9};this.yaw=0;this.pitch=0;
 this.foe={x:-32,z:10};this.speed=0;this.distance=19;this.leg=0;this.goals=[route[0]];this.power=Math.max(35,this.power);
 this.lamp=true;this.stamina=100;this.exhausted=false;this.clock=180;this.freeze=false;this.moved=0;this.running=false
 }
 choose(index){
 const anomaly=this.id>=0,ok=anomaly===(index===1);
 if(anomaly)this.found.add(this.id);
 if(ok){this.streak++;this.san=Math.max(5,this.san-3)}
 else{this.level++;this.streak=0;this.san=Math.max(5,this.san-[0,24,28,32][this.level]);this.scars++}
 const [name,detail]=anomaly?archive[this.id]:['一切如常','没有异闻，应该走向前主楼。'];
 this.log.push((ok?'✓ ':'× ')+name);
 return {kind:'choice',ok,name,detail}
 }
 aim(g){this.yaw=angle(this.player,g);this.pitch=0}
 move(dt,dx,dz,run){
 const p=this.player,escape=this.phase==='escape',lim=[-52.2,52.2,-86,36];
 const l=Math.hypot(dx,dz);
 if(this.exhausted&&this.stamina>=24)this.exhausted=false;
 this.running=!!(run&&l&&!this.exhausted);
 const m=dt*(this.running?7.3:3.65)/(l||1),x=clamp(p.x+m*dx,lim[0],lim[1]),z=clamp(p.z+m*dz,lim[2],lim[3]);
 const old={...p};
 if(this.nav.legal(x,p.z))p.x=x;
 if(this.nav.legal(p.x,z))p.z=z;
 this.moved=distance(old,p);
 this.stamina=clamp(this.stamina+dt*(this.running&&this.moved?-18:11.8),0,100);
 if(this.stamina<=0)this.exhausted=true
 }
 tick(dt,dx,dz,run,beam,phone=false){
 this.elapsed+=dt;this.move(dt,dx,dz,run);const p=this.player;
 this.stressLock=Math.max(0,this.stressLock-dt);
 if(this.haunted){
 if(beam&&this.power>0)this.power=Math.max(0,this.power-dt*(this.level===3?1.15:.34));
 if(!this.power)this.lamp=false;
 const m=this.foe,d=this.distance=distance(p,m);
 const watch=Math.cos(this.yaw-angle(p,m))*Math.cos(this.pitch);
 const open=this.nav.clear(m,p);
 this.freeze=!!(open&&(beam&&watch>.937&&d<34||!phone&&!this.inTrial&&this.level===1&&watch>.60));
 if(this.phase==='proof'){
   this.check=clamp(this.check+dt*(this.freeze?1:-.65),0,1.85);
   if(this.check>=1.85){this.san=Math.min(100,this.san+5);return {kind:'verified'}}
 }
 if(!this.stressLock&&d<10&&!this.freeze){
   this.san=Math.max(0,this.san-dt*(phone?3.8:2.5)*(1-d/11));
   if(this.san===0){this.stressLock=14;this.san=10;this.panic++}
 }
 const rate=this.phase==='door'?1.52:this.phase==='proof'?1.2:[1.05,.94,1.93,4.48][this.level];
 this.speed=this.elapsed<2.1||this.freeze?0:rate;
 if(this.speed>0){
 const next=this.nav.waypoint(m,p),len=distance(m,next);
 const k=len>.001?Math.min(1,this.speed*dt/len):0;
 m.x+=k*(next.x-m.x);m.z+=k*(next.z-m.z)
 }
 if(distance(m,p)<1.12&&open)return {kind:'end',id:1,why:'它把一张新的学生卡塞进了你的口袋。'};
 }
 if(this.phase==='escape'&&(this.clock-=dt)<=0)return {kind:'end',id:1,why:'倒计时归零，门锁咔哒一声合上了。'};
 const at=this.goals.findIndex(g=>distance(g,p)<(this.phase==='look'?2.65:3.35));
 if(at===-1)return null;
 if(this.phase==='door')return at+2===this.knocks?
 {kind:'end',id:0,why:'05:47。门里回了同样的暗号。锁开了。'}:
 {kind:'end',id:1,why:'你敲错了。上铺的声音说，进来吧。'};
 if(this.phase==='escape'){
 if(++this.leg===3)return {kind:'end',id:2,why:'校门在你身后合拢。身后的脚步声，终于停了。'};
 this.goals=[route[this.leg]];this.power=Math.min(100,this.power+12);
 return {kind:'pass'}
 }
 if(this.phase==='look'){
 this.ready=true;this.phase='decide';this.goals=this.training?[gates[0]]:gates;
 this.yaw=angle(p,{x:-44.4,z:-11.6});this.pitch=.275;
 return {kind:'observe'}
 }
 if(this.training){this.training=false;return {kind:'tutorial'}}
 return this.choose(at)
 }
}
