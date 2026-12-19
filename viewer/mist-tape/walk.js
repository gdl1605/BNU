import {V,scene,camera,render,setTime,load,approach,floor,clear,safe,data,clamp,$} from './campus.js'
import {prepare,route} from './nav.js'
import {life} from './life.js'
import planArt from 'art:plan'
import {places} from './story.js'
const map=new Image(),keys=new Set(),p={x:209,y:103,yaw:0,tilt:.15},v=new V()
let actors,time=0,step=0,last=0,task,goal,path=[],drag,ax=0,ay=0,foot=0,refresh=0
let listening=false
export function listen(v){listening=v;reset();$('hud').hidden=v;if(v&&document.pointerLockElement)document.exitPointerLock()}
export let active=false
export const position=()=>({...p})
export const distance=i=>Math.hypot(places[i][1]-p.x,places[i][2]-p.y)
export async function boot(){
 map.src=planArt
 await Promise.all([load(),map.decode()]);prepare()
 for(let a of places){let [x,y]=safe(a[1],a[2],.36);a[1]=x;a[2]=y}
 actors=life();requestAnimationFrame(loop)
}
export async function go(i,old){
 let q=old
 if(!q){
 const [,x,y,a]=places[i]
 for(const d of [11,9,7,6,4,2,0]){
  let X=x-Math.sin(a)*d,Y=y-Math.cos(a)*d
  if(!clear(X,Y,.32))continue
  let yes=true
  for(let k=.25;k<d;k+=.25)if(!clear(x-Math.sin(a)*k,y-Math.cos(a)*k,.3))yes=false
  if(yes){q={x:X,y:Y,yaw:a,tilt:.14};break}
 }
 q??={x,y,yaw:a,tilt:.1}
 }
 await approach(q.x,q.y)
 Object.assign(p,q);foot=floor(p.x,p.y);refresh=0
}
export function pause(){
 active=false;$('hud').hidden=true;reset()
 if(document.pointerLockElement)document.exitPointerLock()
}
export function start(i,phase,label,action){
 goal=i;task=action;active=true;$('hud').hidden=false;refresh=0;path=[]
 setTime(phase);$('target').dataset.text='';$('quest').innerHTML='<b>'+label+'</b><span></span>';view(0);update()
}
const canvas=$('world'),stick=$('stick')
function reset(){drag=null;keys.clear();ax=ay=0;stick.firstElementChild.style.transform=''}
addEventListener('blur',reset)
addEventListener('keydown',e=>{if(active)keys.add(e.code)})
addEventListener('keyup',e=>keys.delete(e.code))
function look(x,y){p.yaw+=x*.003;p.tilt=clamp(p.tilt-y*.003,-1.21,1.25)}
document.addEventListener('mousemove',e=>{if(active&&document.pointerLockElement)look(e.movementX,e.movementY)})
canvas.onpointerdown=e=>{
 if(!active)return
 if(document.pointerLockElement){task();return}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,n:0};canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
 if(!active||drag?.id!==e.pointerId)return
 const x=e.clientX-drag.x,y=e.clientY-drag.y
 drag.x=e.clientX;drag.y=e.clientY;drag.n+=Math.abs(x)+Math.abs(y);look(x*1.5,y*1.5)
}
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(drag.n<6&&active&&!listening){
 if(distance(goal)<=5)task()
 else if(e.pointerType==='mouse')canvas.requestPointerLock?.()?.catch(()=>{})
 }
 drag=null
}
function moveStick(e){
 const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,m=Math.max(36,Math.hypot(x,y))
 ax=x/m;ay=-y/m;stick.firstElementChild.style.transform='translate('+ax*32+'px,'+(-ay*32)+'px)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);moveStick(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))moveStick(e)}
stick.onlostpointercapture=reset
function view(dt){
 const key=k=>Number(keys.has(k))
 p.yaw+=(key('ArrowRight')-key('ArrowLeft'))*dt*(listening?1.25:2)
 const fw=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')+ay,side=key('KeyD')-key('KeyA')+ax
 const d=(listening?0:dt)*(key('ShiftLeft')||key('ShiftRight')||Math.hypot(ax,ay)>.85?10:5)/Math.max(1,Math.hypot(fw,side)),n=Math.ceil(d/.13)||1
 const x=(Math.sin(p.yaw)*fw+Math.cos(p.yaw)*side)*d/n,y=(Math.cos(p.yaw)*fw-Math.sin(p.yaw)*side)*d/n
 for(let i=0;i<n;i++){
 if(clear(p.x+x,p.y,.29))p.x+=x
 if(clear(p.x,p.y+y,.29))p.y+=y
 }
 step+=Math.hypot(x,y)*n*2
 foot+=(floor(p.x,p.y)-foot)*Math.min(1,dt*14)
 camera.position.set(p.x,foot+1.64+Math.sin(step)*.034,-p.y)
 camera.rotation.set(p.tilt,-p.yaw,Math.cos(step*.5)*.007,'YXZ')
 camera.updateMatrixWorld()
 actors(dt,time,p);render(time)
}
function update(){
 const [label,x,y]=places[goal],d=distance(goal),near=d<=5
 let el=$('target')
 const a=Math.atan2(x-p.x,y-p.y)-p.yaw
 v.set(x,2.05+floor(x,y),-y).project(camera)
 const back=Math.cos(a)<0||v.z>1
 const left=back?Math.sin(a)>0?89:11:clamp(50+v.x*50,11,89)
 el.style.left=(near?50:left)+'%';el.style.top=(near?61:back?50:clamp(47-v.y*50,29,73))+'%'
 const txt=near?'[ E ]　'+label+' · 互动':label+'　'+Math.ceil(d)+' m'
 if(el.dataset.text!==txt){
 el.dataset.text=txt;el.className=near?'near':''
 el.innerHTML='<strong>'+txt+'</strong>'+(near?'':'<div><em>!</em></div>')
 $('quest').lastElementChild.textContent=near?'已抵达　/　按 E 调查':'M  地图快移　/　'+label
 }
 if(!near)el.querySelector('em').textContent=left<=11?'◀':left>=89?'▶':'!'
 if(time>=refresh){
  refresh=time+1.1;path=d>6?route(p.x,p.y,x,y):[]
  let closest='京师路',min=1e6
  for(const [n,X,Y] of [...data.places,...places]){const k=Math.hypot(p.x-X,p.y-Y);if(k<min){min=k;closest=n}}
  $('location').textContent='M　'+closest.split('／')[0]
 }
 draw($('mini'),true)
}
export function draw(c,mini=false,ids=[]){
 const ctx=c.getContext('2d'),size=c.width
 const scale=mini?2.55:1,X=x=>mini?size/2+(x-p.x)*scale:x+512,Y=y=>mini?size/2-(y-p.y)*scale:852-y
 ctx.fillStyle='#151521';ctx.fillRect(0,0,c.width,c.height)
 ctx.filter=mini?'grayscale(1) contrast(1.3)':'grayscale(.86) contrast(1.35)'
 if(mini)ctx.drawImage(map,2*(p.x+512)-size/scale,2*(852-p.y)-size/scale,size*2/scale,size*2/scale,0,0,size,size)
 else ctx.drawImage(map,0,0,1024,1152)
 ctx.filter='none'
 if(path.length){
 ctx.strokeStyle='#ffdd27';ctx.lineWidth=mini?5:8;ctx.beginPath()
 for(const [x,y] of path)ctx.lineTo(X(x),Y(y))
 ctx.stroke()
 }
 ctx.save();ctx.translate(X(p.x),Y(p.y));ctx.rotate(p.yaw);ctx.scale(mini?1:1.45,mini?1:1.45)
 ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(13,14);ctx.lineTo(0,9);ctx.lineTo(-13,14);ctx.closePath();ctx.fillStyle='#55f5f0';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#130c17';ctx.stroke();ctx.restore()
 for(const i of mini?[goal]:ids){
 let [,x,y]=places[i];ctx.beginPath();ctx.arc(X(x),Y(y),mini?10:26,0,7);ctx.fillStyle=i===goal?'#ed2117':'#15121a';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke()
 if(!mini){ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 32px Arial';ctx.fillText(i+1,X(x),Y(y)+11)}
 }
}
function loop(now){
 requestAnimationFrame(loop)
 let dt=Math.min(.06,(now-last)/1000);last=now
 if(!active||document.hidden)return
 time+=dt;view(dt);if(!listening)update()
}
