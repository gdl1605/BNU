// 场景坐标用人物脚下的像素，室内按物件执行动作。
const el=id=>document.getElementById(id), W=368,H=240
const norm=(p,x,y)=>Math.hypot(p.x-x,p.y-y)
const arrows={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]}
const isSpot=(u,v)=>v?.id===u?.id
function nearestFree(x,y,solid){
 x=Math.round(x);y=Math.round(y)
 for(let r=0;r<=60;r++)for(let i=-r;i<=r;i++)for(let [xx,yy] of [[x+i,y-r],[x+i,y+r],[x-r,y+i],[x+r,y+i]])if(xx>=0&&yy>=0&&xx<W&&yy<H&&!solid(xx,yy))return [xx,yy]
}
export function indoorPath(p,x,y,solid){
 const goal=nearestFree(x,y,solid);if(!goal)return []
 const origin=nearestFree(p.x,p.y,solid);if(!origin)return []
 const step=2,cols=W/step,rows=H/step
 let anchor=origin.map(a=>a%2)
 const X=i=>(i%cols)*step+anchor[0],Y=i=>Math.floor(i/cols)*step+anchor[1]
 const size=cols*rows,via=new Int32Array(size).fill(-1),q=new Int32Array(size)
 let a=Math.floor(origin[1]/step)*cols+Math.floor(origin[0]/step),n=0,j=1
 q[0]=a;via[a]=a
 let best=a,delta=Infinity
 while(n<j){
  const i=q[n++],dx=goal[0]-X(i),dy=goal[1]-Y(i),dd=dx*dx+dy*dy
  if(dd<delta){best=i;delta=dd;if(dd<=2)break}
  let sx=dx<0?-1:1,sy=dy<0?-1:1
  for(let [u,v] of [[sx,0],[0,sy],[sx,sy],[-sx,0],[0,-sy],[-sx,sy],[sx,-sy],[-sx,-sy]]){
   const m=i+u+v*cols
   if(via[m]!==-1||Math.abs(X(m)-X(i))>step||solid(X(m),Y(m)))continue
   if(u*v&&(solid(X(m),Y(i))||solid(X(i),Y(m))))continue
   via[m]=i;q[j++]=m
  }
 }
 let path=[]
 for(let i=best;i!==a;i=via[i])path.push([X(i),Y(i)])
 return path.reverse()
}
export function interiorEngine(ui){
 const canvas=el('interiorCanvas'),g=canvas.getContext('2d'),container=el('inside'),joystick=el('roomJoy')
 const input=new Set(),guests=new Map()
 let scene=null,p=null,live=0,prev=0,walking=0,stick=[0,0],path=[],dest=null,near=null,hover=null,tools=[],items=[],busy=false,raf=0,age=0,name='',toolbarKey='',tagKey='',infoKey='',crossed=0
 const pause=()=>ui.paused()||document.hidden
 const free=(x,y)=>x>=1&&x<W-1&&y>=3&&y<H-1&&!scene.solid(x,y)
 function stop(){path=[];dest=null;input.clear();stick=[0,0];joystick.firstChild.style.transform='';if(p)p.frame=0}
 function leave(){
  cancelAnimationFrame(raf);guests.clear();raf=0;stop();busy=false;scene=null;name='';container.hidden=true;el('mapLayer').hidden=false;el('hud').hidden=false
  el('roomTools').innerHTML='';toolbarKey=tagKey=infoKey=''
 }
 function enter(key,next){
  leave()
  name=key;scene=next;container.hidden=false;el('mapLayer').hidden=el('hud').hidden=true
  let [x,y]=scene.spawn
  p={x,y,frame:0,dir:'down'}
  if(!free(x,y)){const found=nearestFree(x,y,(x,y)=>!free(x,y));if(found)[p.x,p.y]=found}
  live=0;prev=performance.now();age=0;hover=null;near=null;crossed=0;items=[];tools=[]
  g.imageSmoothingEnabled=false
  el('roomTag').hidden=true;el('roomTitle').textContent=scene.title
  el('roomTarget').textContent='';el('sceneHelp').textContent=''
  canvas.setAttribute('aria-label',scene.title+'，点击物件或靠近按 E 互动')
  raf=requestAnimationFrame(loop)
 }
 function call(item){
  if(!scene||busy||pause()||!item?.run||item.disabled)return
  const last=scene
  stop();ui.tap()
  try{
   const res=item.run()
   if(res?.then){busy=true;res.catch(e=>{console.error(e);ui.say('连接有些慢，请再试一次。')}).finally(()=>{if(last===scene)busy=false})}
  }catch(e){ui.say('请重新靠近试试');console.error(e)}
 }
 function face(dx,dy){if(dx||dy)p.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'}
 function tick(dt){
  let speed=92*dt,did=0
  if(path.length){
   while(path.length&&speed>0){
    const [x,y]=path[0],d=norm(p,x,y),z=Math.min(d,speed)
    if(!free(x,y)){path=[];break}
    face(x-p.x,y-p.y)
    if(d>.01){p.x+=z*(x-p.x)/d;p.y+=z*(y-p.y)/d;speed-=z;did+=z}
    if(d<=z+.01)path.shift();else break
   }
  }else{
   let [x,y]=stick
   for(let k of input){x+=arrows[k][0];y+=arrows[k][1]}
   let len=Math.hypot(x,y)
   if(len>.15){
    face(x,y)
    for(let i=0,n=Math.ceil(speed);i<n;i++){
      let dx=x*speed/len/n,dy=y*speed/len/n,oldX=p.x,oldY=p.y
      if(free(p.x+dx,p.y))p.x+=dx
      if(free(p.x,p.y+dy))p.y+=dy
      did+=Math.hypot(p.x-oldX,p.y-oldY)
    }
   }
  }
  walking+=did;p.frame=did>.01?1+Math.floor(walking/5)%4:0
  if(dest){
    let hit=items.find(u=>isSpot(u,dest))
    if(hit&&(norm(p,hit.x,hit.y)<3||(!path.length&&norm(p,hit.x,hit.y)<=hit.range+1))){dest=null;p.dir='up';call(hit)}
    else if(!path.length){dest=null;if(hit)ui.say('绕到正面，靠近再互动。')}
  }
 }
 function point(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 function under(x,y){
  return items.filter(o=>{if(o.box){let [a,b,w,h]=o.box;if(x>=a&&x<=a+w&&y>=b&&y<=b+h)return true}
   return Math.hypot(x-o.x,y-o.y)<10}).sort((a,b)=>norm(a,x,y)-norm(b,x,y))[0]
 }
 canvas.onpointermove=e=>{if(!scene)return;hover=under(...point(e));canvas.style.cursor=hover?'pointer':'crosshair'}
 canvas.onpointerleave=()=>hover=null
 canvas.onpointerdown=e=>{
  if(!scene||pause()||busy||e.button!==0)return
  stop()
  let [x,y]=point(e),hit=under(x,y)
  if(hit&&norm(p,hit.x,hit.y)<=hit.range+1){call(hit);return}
  if(hit){x=hit.x;y=hit.y;dest=hit}
  path=indoorPath(p,x,y,(x,y)=>!free(x,y))
  if(!path.length&&!hit)ui.say('点地板移动，点物件走近互动。')
 }
 function interact(){if(near)call(near);else if(items.length)ui.say('靠近闪光的物件，或直接点它。');else ui.say('用下方的操作键试试。')}
 el('roomAct').onclick=interact
 el('roomTools').onclick=e=>{let b=e.target.closest('[data-tool]');if(b)call(tools[+b.dataset.tool])}
 el('roomLeave').onclick=()=>{if(scene&&!pause()&&!busy)ui.exit()}
 const keydown=e=>{
  if(!scene||pause()||e.ctrlKey||e.metaKey||e.altKey)return
  if(arrows[e.code]){e.preventDefault();input.add(e.code);path=[];dest=null;return}
  if(e.repeat)return
  let tool=tools.find(a=>String(a.key)===e.key)
  if(tool){e.preventDefault();call(tool)}
  else if(['KeyE','Space','Enter'].includes(e.code)){e.preventDefault();interact()}
  else if(e.key==='Escape'){e.preventDefault();if(!busy)ui.exit()}
 }
 document.addEventListener('keydown',keydown)
 document.addEventListener('keyup',e=>input.delete(e.code))
 window.addEventListener('blur',stop)
 function drag(e){let r=joystick.getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5,z=Math.max(20,Math.hypot(x,y));stick=[x/z,y/z];joystick.firstChild.style.transform='translate('+stick[0]*22+'px,'+stick[1]*22+'px)'}
 joystick.onpointerdown=e=>{stop();joystick.setPointerCapture(e.pointerId);drag(e)}
 joystick.onpointermove=e=>{if(joystick.hasPointerCapture(e.pointerId))drag(e)}
 joystick.onlostpointercapture=stop
 function hints(){
  let avail=items.filter(a=>norm(p,a.x,a.y)<=a.range+1).sort((a,b)=>norm(p,a.x,a.y)-norm(p,b.x,b.y))
  near=avail[0]||null
  if(hover)hover=items.find(o=>isSpot(o,hover))
  let cur=dest||hover||near
  const label=el('roomTag')
  label.hidden=!cur||!!cur.noTag
  if(cur&&!label.hidden){
   label.textContent=cur.label
   let r=el('sceneBox').clientWidth
   const x=cur.x/W*r,top=(cur.y-43)/H*100
   label.style.left=Math.max(.15*r,Math.min(.85*r,x))+'px'
   label.style.top=Math.max(1,Math.min(95,top))+'%'
  }
  const info=ui.info(),h=typeof scene.help==='function'?scene.help():scene.help||''
  if(info!==infoKey){infoKey=info;ui.fill('roomInfo',info)}
  if(h!==el('sceneHelp').textContent)el('sceneHelp').textContent=h
  let target=busy?'稍等…':near?.label||'靠近物品'
  if(tagKey!==target){tagKey=target;el('roomAct').disabled=!near||busy;el('roomTarget').textContent=target}
  const key=tools.map(v=>[v.label,v.key,v.icon,!!v.active,!!v.disabled].join('/')).join('|')
  if(key!==toolbarKey){toolbarKey=key;ui.fill('roomTools',tools.map((v,i)=>'<button data-tool="'+i+'" class="'+(v.active?'gold':'')+'" '+(v.disabled?'disabled':'')+'><kbd>'+ui.esc(v.key)+'</kbd>'+ui.icon(v.icon)+'<span>'+ui.esc(v.label)+'</span></button>').join(''))}
 }
 function classmates(dt){
  if(scene.locked?.())return
  for(const peer of ui.peers()){
   const to=peer.indoor,at=guests.get(peer.id)||{x:to.x,y:to.y}
   const f=Math.min(1,dt*9)
   at.x+=(to.x-at.x)*f;at.y+=(to.y-at.y)*f;guests.set(peer.id,at)
   const overlap=norm(at,p.x,p.y)<17
   const x=Math.round(at.x),y=Math.round(at.y)
   g.save()
   g.globalAlpha=overlap?.28:.88
   window.paintHero(g,x,y,peer.style,to.dir,to.frame)
   g.globalAlpha=.92
   g.font='bold 9px sans-serif';g.textAlign='center';g.textBaseline='middle'
   const nick=Array.from(peer.nick).slice(0,6).join(''),w=Math.ceil(g.measureText(nick).width)+8
   const u=Math.max(w/2,Math.min(W-w/2,x)),v=Math.max(8,y-(overlap?51:42))
   g.fillStyle='#215573';g.fillRect(u-w/2,v-6,w,12)
   g.fillStyle='#fffbe2';g.fillText(nick,u,v)
   g.restore()
  }
 }
 function loop(ms){
  if(!scene)return
  const dt=Math.min(.055,(ms-prev)/1000);prev=ms
  if(pause()){raf=requestAnimationFrame(loop);return}
  let before=scene
  if(!scene.locked?.())tick(dt);else stop();if(before!==scene)return
  live+=dt
  g.save()
  try{scene.render(g,live,p)}finally{g.restore()}
  if(before!==scene)return
  classmates(dt)
  items=(scene.spots?.()||[]).map(u=>({range:18,...u}));tools=scene.tools?.()||[]
  if(path.length){
    g.fillStyle='#ffef97'
    for(let j=0;j<path.length;j+=4){let [x,y]=path[j];g.fillRect(x,y,2,2)}
  }
  for(let a of items){
    if(a.noTag||a.hideDot||!a.box||norm(p,a.x,a.y)<12)continue
    let [x,y,w,h]=a.box
    x=Math.round(x+w*.5);y=Math.round(y+Math.min(h*.4,12)+Math.sin(live*3+a.x)*1.5)
    g.fillStyle='#895324';g.fillRect(x-3,y-1,7,3);g.fillRect(x-1,y-3,3,7)
    g.fillStyle='#ffe252';g.fillRect(x-2,y,5,1);g.fillRect(x,y-2,1,5);g.fillStyle='#fffef0';g.fillRect(x,y,1,1)
  }
  if(ms-age>45){hints();age=ms}
  raf=requestAnimationFrame(loop)
 }
 return {enter,leave,stop,get active(){return !!scene},get name(){return name},get player(){return p}}
}
