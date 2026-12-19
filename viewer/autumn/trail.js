import {weather,whereabouts,subjects,available} from './life.js'
import {fmt} from './rules.js'
const $=id=>document.getElementById(id),B=window.Campus.byId
const D=(x,y)=>Math.hypot(x,y)
const cap=(x,a,b)=>Math.min(Math.max(x,a),b)
export function makeTrail(api){
 let cam=false,ox=0,oy=0,shot=null,drag=null,fast=0,cool=0,now=0,ctx,scale=1,left=0,top=0,points=[],weatherKind='',running=0,burst=0,insidePatch=null,lastHint='',signs=[],active=[]
 const s=api.state
 const routes=[[710,1621],[885,1621],[1075,1620],[1110,1487],[1110,1286],[1110,1036],[1109,779],[788,1372],[544,1354],[484,1010],[1392,1274],[307,695],[648,695],[1518,970],[372,1620],[440,1818],[1520,1620],[1391,1556],[1044,1817],[805,1818]]
 function toggle(on){
  cam=!!on;$('photoDot').hidden=true;drag=null;ox=oy=0;shot=null;$('cameraUI').hidden=!cam;document.body.classList.toggle('shooting',cam)
  if(cam){api.stop();api.say('拖动画面或用方向键取景。绿色框内有主题时按空格。')}
 }
 function aim(x,y){ox=cap(ox+x,-135,135);oy=cap(oy+y,-168,116)}
 function down(e){if(cam){drag=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId)}}
 function move(e){if(!cam||!drag)return;aim((drag[0]-e.clientX)/scale,(drag[1]-e.clientY)/scale);drag=[e.clientX,e.clientY]}
 function dash(){
  const p=s()
  if(!p||cam||cool>0)return
  if(p.energy<5)return api.say('需要 5 点体力。背包里可以吃点心。')
  let ok=points.some(({x,y})=>D(x-p.x,y-p.y)<31)
  fast=ok?1.7:.85;cool=p.bonds[2]>=2?2:3.4;burst=.35;p.energy-=ok?2:5
  if(ok){p.leaves++;api.say('踩中风带！银杏叶 +1，顺风滑行。');api.chime()}
  api.changed()
 }
 function update(dt,x,y){
  if(cam){if(x||y)aim(x*dt*112,y*dt*112);return}
  const p=s();now+=dt;cool=Math.max(0,cool-dt);fast=Math.max(0,fast-dt);burst=Math.max(0,burst-dt)
  const w=weather(p.day),on=points.find(v=>D(v.x-p.x,v.y-p.y)<19)
  const puddle=w==='雨'&&on&&!fast
  const btn=$('dash'),text=cool?'恢复 '+cool.toFixed(1)+'s':on?'借风 · Shift':'冲刺 · Shift'
  if(btn.textContent!==text)btn.textContent=text
  btn.disabled=cool>0
  let over=insidePatch;insidePatch=puddle||null
  if(!over&&puddle)api.say('踩到水洼，冲刺可直接掠过。')
  running=fast>0?1.9:puddle?.52:1
 }
 function paintGround(c,p,t,vis){
  now=t;weatherKind=weather(p.day)
  points=routes.map(([x,y],i)=>({x:x+6*Math.sin(i+2*p.day),y})).filter(m=>vis(m.x,m.y))
  for(let {x,y} of points){
   c.save();c.translate(Math.round(x),Math.round(y))
   if(weatherKind==='雨'){
    c.fillStyle='#74adc3aa';c.fillRect(-18,-6,34,11);c.fillRect(-11,-8,17,16);c.fillStyle='#cae1dc';c.fillRect(-12,-4,9,1);c.fillRect(6,2,8,1)
   }else{
    for(let i=-1;i<2;i++)for(let j=0;j<6;j++){
     c.fillStyle=i===(Math.floor(t*5)%3)-1?'#fffcbd':'#f1a62e';c.fillRect(i*7+3-j,j-1,3,2);c.fillRect(i*7+3-j,-j-1,3,2)
    }
   }
   c.restore()
  }
  if(fast){c.fillStyle='#ffec8dc8';for(let i=0;i<13;i++){
    let a=i*4.87+t*3;c.fillRect(Math.round(p.x+Math.sin(a)*15),Math.round(p.y-15+Math.cos(a)*17),2+i%4,1+i%2)
  }}
  if(p.decor.includes('fair')&&vis(1525,1780)){
   for(let i=0;i<11;i++){let x=1456+i*14,y=1738+Math.round(Math.sin(i/10*Math.PI)*11)
    c.fillStyle='#6e4937';c.fillRect(x,y,15,2);c.fillStyle=i%2?'#f28535':'#fff593';c.fillRect(x+4,y+2,8,10);c.fillStyle='#cb5239';c.fillRect(x+7,y+12,2,5)
   }
  }
 }
 function characters(c,p,t,vis){
  signs=whereabouts(p)
  for(const a of signs)if(vis(a.x,a.y)){
   paintHero(c,a.x,a.y,a.style,'down',0)
   c.save();c.translate(a.x-6,a.y-47+Math.round(Math.sin(t*3)*2));c.scale(.65,.65);paintIcon(c,p.gifts[a.i]===p.day?'heart':'flower',0,0);c.restore()
  }
  let cat=B.d8.X-55+Math.round(Math.sin(t*1.35)*25),bird=B.t9.X+41+Math.round(Math.sin(t*.96)*22),by=B.t9.Y-1-Math.abs(Math.round(Math.sin(t*3)*6))
  if(vis(cat,B.d8.Y))paintCat(c,cat,B.d8.Y+2,0,Math.cos(t*1.35)<0?'left':'right',Math.floor(t*6)%4)
  if(vis(bird,by)){
   c.save();c.translate(bird,by);c.fillStyle='#442d3a66';c.fillRect(-8,-1,16,3);c.fillStyle='#28283a';c.fillRect(-7,-10,12,9);c.fillRect(2,-14,7,8);c.fillRect(-16,-6,11,3)
   c.fillStyle='#407698';c.fillRect(-8,-8,8,5);c.fillStyle='#fff5d3';c.fillRect(0,-7,6,5);c.fillRect(6,-12,1,1);c.fillStyle='#efaa38';c.fillRect(9,-10,4,2);c.restore()
  }
  active=subjects.map(a=>{
    const b=B[a[2]],x=a[0]==='cat'?cat:a[0]==='bird'?bird:b.X,y=a[0]==='cat'?B.d8.Y-6:a[0]==='bird'?by-8:b.y+b.h*.5
    return {x,y,a,open:available(p,a)}
  })
 }
 function after(c,p,x,y,q,t,drawLabel){
  ctx=c;left=x;top=y;scale=q
  for(const a of signs){
   let u=(a.x-x)*q,v=(a.y-y-54)*q
   if(!cam)drawLabel(c,u,v,a.name,13,'#266467ed','#fffadb')
  }
  if(!cam)return
  let r=$('viewfinder').getBoundingClientRect(),midX=r.x+r.width/2,midY=r.y+r.height/2
  let nearest=active.map(({x:X,y:Y,a,open})=>({u:(X-x)*q,v:(Y-y)*q,a,open})).map(o=>({...o,d:D(o.u-midX,o.v-midY)})).sort((a,b)=>a.d-b.d)[0]
  shot=nearest?.open&&Math.abs(nearest.u-midX)<r.width*.17&&Math.abs(nearest.v-midY)<r.height*.17?nearest:null
  $('viewfinder').classList.toggle('lock',!!shot)
  if(nearest){
   let {u,v,a,open}=nearest
   const dot=$('photoDot')
   dot.hidden=false;dot.style.background=shot?'#ffec7c':'#fffbe0'
   dot.style.left=cap(u,8,c.canvas.width-8)+'px';dot.style.top=cap(v,8,c.canvas.height-8)+'px'
   $('subject').textContent=shot?'合焦 · '+a[1]:open?'寻找「'+a[1]+'」':'此处的主题还需等待'
   $('cameraTips').textContent=shot?'按快门收藏到手账':'拖动或用方向键 · 把白点移到框心'
  }
 }
 function shoot(){
  if(!shot)return api.say('还没合焦。把白点移进中央的虚线框。')
  let p=s(),box=$('viewfinder').getBoundingClientRect(),canvas=document.createElement('canvas');canvas.width=232;canvas.height=160
  let c=canvas.getContext('2d');c.imageSmoothingEnabled=false
  c.drawImage(ctx.canvas,box.x,box.y,box.width,box.height,0,0,232,160)
  let [id,name]=shot.a,index=p.photos.findIndex(a=>a.id===id),picture={id,name,day:p.day,time:fmt(p.time),img:canvas.toDataURL('image/webp',.83)}
  if(index===-1){p.photos.push(picture);p.coins+=6;p.leaves++}else p.photos[index]=picture
  toggle(false);api.chime();api.say('「'+name+'」'+(index===-1?'入册 · 校园币 +6':'已换新照片'))
  $('world').classList.remove('flash');void $('world').offsetWidth;$('world').classList.add('flash');api.changed()
 }
 return {toggle,shoot,update,dash,paintGround,characters,after,down,move,up(){drag=null},get camera(){return cam},get ox(){return ox},get oy(){return oy},get speed(){return running||1},get boost(){return fast>0},get wind(){return weatherKind==='风'},get rain(){return weatherKind==='雨'},get signs(){return signs},reset(){fast=cool=0;signs=[];toggle(false)}}
}
