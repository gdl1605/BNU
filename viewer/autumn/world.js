import {makeTrail} from './trail.js'
import {rate,lesson} from './rules.js'
const {W,H,buildings:bs,byId:B,route,clear,roads,fields}=window.Campus
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(x,y,X,Y)=>Math.hypot(x-X,y-Y)
const $=id=>document.getElementById(id)
const mk=(w,h)=>{let a=document.createElement('canvas');a.width=w;a.height=h;return a}
const poi=['t9','lib','main','court','gym','bath','canteen','lequn','garden','geo','chem','science','bio','t7','north','south','east','west','music','ying','plaza','t4','hospital','t8','t10']
const mapCanvas=mk(W,H)
const fps=window.matchMedia('(prefers-reduced-motion:reduce)').matches?0:1
let lamps,world=$('world'),ctx=world.getContext('2d'),fall=$('fall'),fc=fall.getContext('2d')
const foliage=Array.from({length:48},(_,j)=>({a:Math.random()*10,b:Math.random()*100,w:30+Math.random()*33,x:Math.random(),y:Math.random(),k:j%3}))
const npcs=roads.filter(r=>r.w>=22&&r.kind!=='path').flatMap((r,i)=>Array.from({length:Math.ceil((r.x2-r.x+r.y2-r.y)/430)},(_,j)=>({r,hero:(j+i)%6,pace:12+(i*17+j*7)%19,bias:Math.random(),lane:Math.random()*14-7})))
function label(c,x,y,text,sz=14,bg='#472e2cdd',fg='#fff4c7'){
 c.save();c.font='bold '+sz+'px "Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle'
 let w=Math.round(c.measureText(text).width+sz*1.15),h=Math.round(sz*1.7)
 c.fillStyle=bg;c.beginPath();c.roundRect(Math.round(x-w/2),Math.round(y-h/2),w,h,Math.round(sz*.34));c.fill()
 c.fillStyle=fg;c.fillText(text,Math.round(x),Math.round(y)+1);c.restore()
}
export const near=s=>s&&bs.find(b=>dist(s.x,s.y,b.X,b.Y)<30)
export function lengthTo(s,id){let b=B[id],prev=[s.x,s.y],n=0;for(let p of route(s.x,s.y,b.X,b.Y)){n+=dist(...prev,...p);prev=p}return n}
export function makeWorld(api){
 let talkId=null,guide=[],guideTarget=null,guideTime=0
 const trail=makeTrail({...api,stop})
 let path=[],target=null,cx=0,cy=0,scale=2.1,zoom=1,keys=new Set(),stick=[0,0],last=performance.now(),wasWalking=false,step=0,remote=new Map(),leafPoints=[]
 const s=()=>api.state(),ready=()=>{if(!lamps)lamps=makeLand(mapCanvas.getContext('2d'))}
 function resize(){world.width=innerWidth;world.height=innerHeight;fall.width=innerWidth;fall.height=innerHeight;ctx.imageSmoothingEnabled=false;scale=clamp(Math.min(innerWidth/420,innerHeight/284),1.63,2.75)*zoom}
 function stop(){talkId=null;path=[];target=null;keys.clear();stick=[0,0];$('steer').firstChild.style.transform=''}
 function start(){guideTarget=null;guide=[];trail.reset();$('navtip').textContent='';ready();stop();resize();remote.clear();leafPoints=[];for(let i=0;i<bs.length;i++){let b=bs[i],x=b.X+(i%2?33:-33),y=b.Y+2;if(clear(x,y))leafPoints.push([x,y,i])}}
 function go(id,x,y){
 let p=s();if(!p)return
 api.beforeGo();stop();api.close();guideTarget=null;guide=[]
 if(id){let b=B[id];x=b.X;y=b.Y;target=b;guideTarget=b;if(dist(p.x,p.y,x,y)<13){target=null;api.arrive(b);return}}
 path=route(p.x,p.y,x,y)
 if(!path.length){target=null;guideTarget=null;api.say('试试点路面，或直接点楼名。')}
 }
 function guideTo(id){guideTarget=id?B[id]:null;guideTime=0;guide=[]}
 function buddy(){let p=s();return p&&trail.signs.find(a=>dist(a.x,a.y,p.x,p.y)<=21)}
 function approach(i){
  const p=s(),a=trail.signs[i];if(!a)return
  api.beforeGo();stop()
  if(dist(a.x,a.y,p.x,p.y)<21)return api.talk(i)
  path=route(p.x,p.y,a.x,a.y);talkId=i
 }
 function clickAt(x,y,all=false){
 let b=bs.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h+7)
 if(!b)b=bs.find(b=>dist(x,y,b.X,b.Y)<22)
 if(all&&!s()){if(b)api.say(b.name+' · '+(b.type==='dorm'?'生活区':'校园地标'));return}
 if(b)go(b.id);else go(null,x,y)
 }
 function atlas(c){
 ready();c.width=W;c.height=H;const a=c.getContext('2d');a.drawImage(mapCanvas,0,0)
 const p=s(),task=p?lesson(p):null
 let names=[...new Set([...(p?[p.home,task?.id]:[]),...poi])].filter(Boolean),hits=[]
 for(let b of names.map(id=>B[id])){
 const sz=38,w=(b.name.length+1.15)*sz,h=sz*1.7
 let X=clamp(b.X,w/2+3,W-w/2-3),Y=clamp(b.y+b.h/2,h/2+3,H-h/2-3)
 const choices=[0,-79,79,-154,154,-234,234]
 const ok=(x,y)=>y>h/2&&y<H-h/2&&hits.every(v=>Math.abs(v.X-x)>(v.w+w)/2+9||Math.abs(v.Y-y)>h+8)
 const off=choices.find(d=>ok(X,Y+d))||0
 if(off){a.beginPath();a.moveTo(X,Y);a.lineTo(X,Y+off);a.strokeStyle='#6a402f';a.lineWidth=9;a.stroke();a.strokeStyle='#fff0a4';a.lineWidth=4;a.stroke();Y+=off}
 hits.push({id:b.id,X,Y,w,h})
 label(a,X,Y,b.name,sz,b.id===p?.home?'#36765a':b.id===task?.id?'#ba5224':'#492e2dea','#fff9d5')
 }
 fields.forEach(([x,y,w,h],i)=>label(a,x+w/2,y+h/2,i?'东操场':'西操场',39))
 if(p){a.lineWidth=7;a.fillStyle='#e54d28';a.strokeStyle='#fff6c3';a.beginPath();a.arc(p.x,p.y,23,0,Math.PI*2);a.fill();a.stroke()}
 c.onclick=e=>{let r=c.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,b=hits.find(v=>Math.abs(v.X-x)<v.w/2&&Math.abs(v.Y-y)<v.h/2);if(b){if(p)go(b.id);else api.say(B[b.id].name);return}clickAt(x,y,true)}
 }
 world.onpointerdown=trail.down;world.onpointermove=trail.move;world.onpointerup=world.onpointercancel=trail.up
 world.onclick=e=>{if(trail.camera)return;let x=cx+e.clientX/scale,y=cy+e.clientY/scale;
 let friend=trail.signs.find(a=>Math.abs(x-a.x)<=12&&y>=a.y-60&&y<=a.y+3)
 if(friend)return approach(friend.i)
 let b=bs.find(b=>Math.abs(x-b.X)*scale<(b.name.length*8+12)&&Math.abs((y-(b.y+9))*scale)<15);if(b)go(b.id);else clickAt(x,y)}
 function magnify(k){zoom=clamp(zoom*k,.65,1.7);resize()}
 world.addEventListener('wheel',e=>{magnify(e.deltaY>0?.9:1.1)},{passive:true})
 const keymap={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]}
 window.addEventListener('keydown',e=>{if(!s()||api.paused()||e.altKey||e.metaKey||e.ctrlKey)return
 if(keymap[e.code]){e.preventDefault();keys.add(e.code);talkId=null;path=[];target=null}})
 window.addEventListener('keyup',e=>keys.delete(e.code))
 const joy=$('steer')
 function moveJoy(e){let b=joy.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,n=Math.max(Math.hypot(x,y),24);stick=[x/n,y/n];joy.firstChild.style.transform='translate('+24*stick[0]+'px,'+24*stick[1]+'px)'}
 joy.onpointerdown=e=>{stop();joy.setPointerCapture(e.pointerId);moveJoy(e)}
 joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))moveJoy(e)}
 joy.onlostpointercapture=stop;window.addEventListener('blur',()=>{keys.clear();stick=[0,0]})
 function update(dt){
 let p=s(),x=stick[0],y=stick[1]
 keys.forEach(k=>{x+=keymap[k][0];y+=keymap[k][1]})
 trail.update(dt,x,y)
 if(trail.camera)return
 let v=({walk:84,run:130,bike:173})[p.ride],budget=v*dt*trail.speed,len=0
 guideTime-=dt
 if(guideTarget&&guideTime<=0&&!path.length){guide=route(p.x,p.y,guideTarget.X,guideTarget.Y);guideTime=.25}
 if(guideTarget&&dist(p.x,p.y,guideTarget.X,guideTarget.Y)<17){guideTarget=null;guide=[]}
 let hint=guideTarget?guideTarget.name+' · '+Math.ceil(dist(p.x,p.y,guideTarget.X,guideTarget.Y)/rate[p.ride])+' 分钟左右':''
 if($('navtip').textContent!==hint)$('navtip').textContent=hint

 if(path.length){
 while(path.length&&budget>0){
 let [x,y]=path[0],d=dist(p.x,p.y,x,y),along=Math.min(d,budget)
 if(d>0){face(p,x-p.x,y-p.y);p.x+=(x-p.x)/d*along;p.y+=(y-p.y)/d*along;budget-=along;len+=along}
 if(d<=along+.001)path.shift();else break
 }
 }else{
 let [x,y]=stick
 keys.forEach(k=>{let [dx,dy]=keymap[k];x+=dx;y+=dy})
 let m=Math.hypot(x,y)
 if(m>.1){face(p,x,y);let n=Math.ceil(budget/2),dx=x*budget/m/n,dy=y*budget/m/n
 for(let i=0;i<n;i++){
 let a=p.x,b=p.y;if(clear(a+dx,b))p.x+=dx;if(clear(p.x,b+dy))p.y+=dy;len+=dist(a,b,p.x,p.y)
 }}
 }
 if(len){
 p.time=Math.min(1439,p.time+len/rate[p.ride]/(trail.boost?1.8:trail.speed<1?.65:1));p.energy=Math.max(0,p.energy-len*({run:.021,bike:.005,walk:.003})[p.ride])
 if(p.energy<=0&&p.ride!=='walk'){p.ride='walk';api.say('体力见底，慢慢走，吃饭或回宿舍可以恢复。');api.changed()}
 step+=len;wasWalking=true
 for(let [x,y,i] of leafPoints)if(!p.bagged.includes(i)&&dist(p.x,p.y,x,y)<15){p.bagged.push(i);p.leaves++;api.say('拾到银杏叶 · 已有 '+p.leaves+' 片，3 片可换隐身符');api.chime()}
 api.refresh()
 }else{
  if(wasWalking){api.changed();wasWalking=false}
  let before=Math.floor(p.time)
  p.time=Math.min(1439,p.time+dt*.18)
  if(Math.floor(p.time)!==before)api.changed()
 }
 if(!path.length&&talkId!==null){const i=talkId;talkId=null;if(buddy()?.i===i)api.talk(i);else api.say('同学已经换地方了，去手账找找。')}

 if(!path.length&&target){let b=target;target=null;guideTarget=null;guide=[];$('navtip').textContent='';p.dir='down';wasWalking=false;api.changed();api.arrive(b)}
 }
 function face(p,x,y){p.dir=Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'down':'up'}
 function render(t){
 const p=s(),w=world.width,h=world.height,q=Math.max(scale,w/W,h/H),k=lesson(p)
 cx=clamp(Math.round(p.x+trail.ox-w/(2*q)),0,Math.max(0,W-w/q));cy=clamp(Math.round(p.y+trail.oy-h*(trail.camera?.5:.56)/q),0,Math.max(0,H-h/q))
 const visible=(x,y)=>x>cx-90&&x<cx+w/q+90&&y>cy-80&&y<cy+h/q+80
 const c=ctx;c.save();c.scale(q,q);c.translate(-cx,-cy);c.drawImage(mapCanvas,0,0);trail.paintGround(c,p,t,visible)
 for(let [x,y,i] of leafPoints)if(!p.bagged.includes(i)&&visible(x,y)&&!trail.camera){
 c.save();c.translate(x-6,y-10+Math.sin(t*3+i)*2);c.scale(.7,.7);paintIcon(c,'leaf',0,0);c.restore()
 if((t+i)%2<.5){c.fillStyle='#fffbd6';c.fillRect(x+8,y-9,1,5);c.fillRect(x+6,y-7,5,1)}
 }
 for(let [j,v] of api.plots().slice(0,8).entries()){
  if(!v)continue;for(let n=0;n<4;n++){let x=1298+(j%2)*35+n*8,y=1504+Math.floor(j/2)*19
   c.fillStyle='#6d9d3a';c.fillRect(x,y-7,2,7);c.fillRect(x-2,y-5,6,2)
   if(v.stage>1){c.fillStyle=['#fe6055','#ffcd42','#f5b9f6'][v.color];c.fillRect(x-1,y-9,4,4);if(v.stage===3){c.fillRect(x-2,y-13,2,6);c.fillRect(x+2,y-13,2,6);c.fillRect(x,y-11,3,5)}}
  }
 }
 if(p.time>=1050){
 let deep=clamp((p.time-1050)/160,0,1)
 c.fillStyle='rgba(199,88,35,'+(.29*(1-deep))+')';c.fillRect(cx,cy,w/q,h/q)
 c.fillStyle='rgba(23,28,71,'+(.54*deep)+')';c.fillRect(cx,cy,w/q,h/q)
 for(let [x,y] of lamps)if(visible(x,y)){let a=c.createRadialGradient(x,y,1,x,y,42);a.addColorStop(0,'#ffe691ee');a.addColorStop(1,'#ffbb4d00');c.fillStyle=a;c.fillRect(x-43,y-43,86,86)}
 }
 if(!trail.camera&&!path.length&&guideTarget&&guide.length){c.lineWidth=2;c.strokeStyle='#fff398';c.setLineDash([3,5]);c.lineDashOffset=-t*11;c.beginPath();c.moveTo(p.x,p.y);guide.forEach(a=>c.lineTo(...a));c.stroke();c.setLineDash([])}
 if(path.length){c.lineWidth=2.5;c.strokeStyle='#98522a';c.beginPath();c.moveTo(p.x,p.y);path.forEach(([x,y])=>c.lineTo(x,y));c.stroke();c.strokeStyle='#fff1a2';c.setLineDash([4,5]);c.lineDashOffset=-t*13;c.stroke();c.setLineDash([])}
 for(let {r,pace,hero,bias,lane} of npcs){
 let d=r.x2-r.x+r.y2-r.y,z=(t*pace/d+bias*2)%2,v=z>1?2-z:z,hor=r.x2>r.x
 let x=r.x+(hor?v*d:lane),y=r.y+(hor?lane:v*d)
 if(!visible(x,y)||dist(x,y,p.x,p.y)<28||!clear(x,y))continue
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(.77,.77);paintHero(c,0,0,hero,hor?z>1?'left':'right':z>1?'up':'down',1+((t*5+hero)|0)%4);c.restore()
 }
 trail.characters(c,p,t,visible)
 let occupied=[[p.x,p.y]]
 let peers=api.peers().map(a=>{
  const offsets=[[0,0],[32,1],[-32,1],[64,4],[-64,4],[32,44],[-32,44],[0,44],[64,44],[-64,44]]
  let [dx,dy]=offsets.find(([dx,dy])=>occupied.every(([x,y])=>dist(x,y,a.x+dx,a.y+dy)>25)&&clear(a.x+dx,a.y+dy))||[0,0]
  occupied.push([a.x+dx,a.y+dy])
  return {...a,x:a.x+dx,y:a.y+dy}
 })
 for(let a of peers){
 let v=remote.get(a.id)||{x:a.x,y:a.y},moving=dist(v.x,v.y,a.x,a.y)>2
 v.x+=(a.x-v.x)*.12;v.y+=(a.y-v.y)*.12;remote.set(a.id,v)
 if(visible(v.x,v.y))paintHero(c,v.x,v.y,a.style,a.dir,moving?1+(t*10|0)%4:0,a.ride)
 }
 if(!trail.camera)paintHero(c,p.x,p.y,p.style,p.dir,wasWalking?1+(step/6|0)%4:0,p.ride)
 let Y=Math.round(p.y)-42+Math.round(Math.sin(t*4)*2),x=Math.round(p.x)
 if(!trail.camera)for(let j=0;j<6;j++){c.fillStyle='#77361d';c.fillRect(x-5+j,Y+j,11-2*j,1);if(j<4){c.fillStyle='#ffe955';c.fillRect(x-4+j,Y+j,9-2*j,1)}}
 c.restore()
 if(trail.rain){
  c.fillStyle='#31558532';c.fillRect(0,0,w,h)
  c.strokeStyle='#e2f6ff90';c.lineWidth=1.5;c.beginPath()
  for(let i=0;i<145;i++){const x=((i*1279-t*100)%w+w)%w,y=(i*1059+t*(310+i%8*23))%h;c.moveTo(x,y);c.lineTo(x-3,y+12)}c.stroke()
 }
 trail.after(c,p,cx,cy,q,t,label)
 if(trail.camera)return
 for(let b of bs)if(visible(b.X,b.y)){
 let primary=b.id===p.home||b.id===k?.id||b===target
 if(q<1.5&&!primary&&!poi.includes(b.id))continue
 let x=(b.X-cx)*q,y=(b.y+9-cy)*q
 if(Math.abs(x-(p.x-cx)*q)<65&&Math.abs(y-(p.y-20-cy)*q)<28)continue
 label(c,x,y,(b.id===p.home?'宿舍 · ':'')+b.name,q>2?15:13,b.id===p.home?'#2c6c55':primary?'#af4728':'#432b2bd9')
 }
 for(let a of peers){let v=remote.get(a.id);label(c,(v.x-cx)*q,(v.y-42-cy)*q,a.nick,14,'#285e78ef')}
 for(let [n,x,y] of Campus.names)if(visible(x,y)&&dist(x,y,p.x,p.y)>48)label(c,(x-cx)*q,(y-cy)*q,n,13,'#83512570','#fff2c3')
 if(k&&!target&&!guideTarget&&!visible(B[k.id].X,B[k.id].Y)){let dx=B[k.id].X-p.x,dy=B[k.id].Y-p.y
 label(c,dx>0?w-66:66,h*.5,(Math.abs(dx)>Math.abs(dy)?dx>0?'东':'西':dy>0?'南':'北')+' · '+B[k.id].name,13,'#7d4223e6')}
 }
 function animate(ts){
 let t=ts/1000,dt=Math.min(.06,(ts-last)/1000);last=ts
 if(s()&&!world.hidden&&!api.indoor()){if(!api.paused())update(dt);if(!api.indoor())render(t)}
 if(fps&&!api.indoor()){
 let w=fall.width,h=fall.height;fc.clearRect(0,0,w,h)
 for(let i=0;i<(s()?(trail.wind?foliage.length:trail.rain?0:15):32);i++){
 let a=foliage[i],x=(a.x*w+t*(s()&&trail.wind?135:22)+Math.sin(t*1.5+a.a)*24)%(w+90)-38,y=(a.y*h+t*a.w)%(h+70)-30
 fc.save();fc.translate(x,y);fc.rotate(a.b+t*1.8);fc.scale(Math.cos(a.b+t*2)*.9,s()?.37:.61);fc.globalAlpha=.82;paintIcon(fc,'leaf',-10,-10);fc.restore()
 }}
 requestAnimationFrame(animate)
 }
 resize();window.addEventListener('resize',resize);requestAnimationFrame(animate)
 return {go,atlas,magnify,stop,start,ready,trail,guideTo,buddy,approach}
}
