import {mouseLook} from './look.mjs'
import * as T from 'three'
import {mentors} from './mentors.mjs'
import {createAvatar} from './avatar.mjs'
import {prefs,tips} from './options.mjs'
import {promptKey,relabel} from './keyboard.mjs'
import {step,ground,boom,bindPaths,inSight} from './paths.mjs'
import {sites,clamp} from './sim.mjs'
import {lots} from './world.mjs'
import {icon} from './art.mjs'

const start={x:-7.4,z:53}
const $=s=>document.getElementById(s)
function atmosphere(world){
 const sky=new T.Mesh(new T.SphereGeometry(480,48,24),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,fog:false,
   uniforms:{phase:{value:0},horizon:{value:new T.Color()}},
   vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 dir;uniform int phase;uniform vec3 horizon;
   float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.545);}
   void main(){
    vec3 v=normalize(dir);
    float h=max(0.,v.y);
    vec3 zenith=phase==2?vec3(.003,.009,.054):phase==1?vec3(.21,.24,.56):vec3(.08,.38,.82);
    vec3 low=phase==2?vec3(.14,.18,.29):phase==1?vec3(1.,.47,.21):vec3(.91,.97,1.);
    vec3 c=mix(horizon,mix(low,zenith,smoothstep(0.,.86,pow(h,.69))),smoothstep(0.,.17,h));
    vec3 sun=normalize(vec3(-.68,phase==1?.23:.54,-.85));
    float a=max(0.,dot(v,sun));
    c+=vec3(1.,.74,.38)*pow(a,22.)*(phase==2?.07:.34);
    c=mix(c,phase==2?vec3(.89,.93,1.):vec3(1.,.98,.78),smoothstep(.9981,.99855,a));
    if(phase==2&&h>.08){
       vec2 uv=v.xz/(.44+v.y)*170.;float n=rnd(floor(uv));
       if(n>.983)c+=vec3(.87,.9,1.)*(1.-smoothstep(.01,.12,length(fract(uv)-.5)))*smoothstep(.08,.32,h);
    }
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 }))
 sky.visible=false;sky.frustumCulled=false;sky.renderOrder=-20;world.add(sky)
 return sky
}
export function campusWalk(world,canvas,refresh,select){
 bindPaths(world)
 const camera=new T.PerspectiveCamera(63,1,.075,590)
 const actor=createAvatar(),sky=atmosphere(world)
 actor.root.visible=false;world.add(actor.root)
 const p={...start},keys=new Set()
 const holder=document.createElement('div')
 holder.id='walkUI'
 holder.innerHTML=`<div class="walk-switch shell"><button data-view="0">${icon('flat',17)}俯瞰</button><button data-view="1">${icon('eye',17)}第一人称</button><button data-view="3">${icon('person',17)}第三人称</button></div>
 <button class="walk-home shell" title="回京师广场" aria-label="回京师广场" data-home>${icon('reset',19)}</button>
 <button class="walk-sky shell" title="切换时段" aria-label="切换时段" data-action="sky">${icon('sun',18)}</button>
 <button class="walk-gear shell" title="设置" aria-label="游戏设置" data-action="settings">${icon('gear',19)}</button><div class="walk-compass"><b>北</b><span></span></div>
 <div class="walk-cross"></div>
 <div id="stick" aria-label="拖动摇杆行走"><i></i></div>
 <button id="visit" class="shell" hidden></button>
 <div class="walk-tip" role="status" hidden><span></span><b>左侧摇杆移动　·　滑动画面转头</b></div>`
 $('game').append(holder)
 const staff=mentors(world,holder),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Only this camera accepts passing students. Map overviews and films skip the lookup.
 camera.userData.encounter=staff.encounter
 let campus=null
 const building=$('visit')
 let lastSiteX,lastSiteZ
 function update(s){campus=s;staff.sync(s,mode);lastSiteX=undefined}
 let guided=false,mode=0,yaw=.19,pitch=.135,follow=.01,avatarYaw=0,clock=0,then=0,speed=0,arm=7.2,visit=-1
 let look=null,stick=null,ax=0,ay=0,coast=0,shown=false,hintTimer=0
 const joy=$('stick'),knob=joy.firstElementChild
 const arrow=holder.querySelector('.walk-compass span'),compass=holder.querySelector('.walk-compass b')
 const directions=['北','东北','东','东南','南','西南','西','西北']
 let heading
 function release(){
   keys.clear();look=stick=null;ax=ay=0;knob.style.transform='';speed=0
 }
 function home(){
   Object.assign(p,start);yaw=guided ? .535 : .19;avatarYaw=-yaw;pitch=guided ? .06 : .135;follow=.01;arm=7.2
   release();refresh()
 }
 const hint=holder.querySelector('.walk-tip')
 const mouse=mouseLook(canvas,()=>!!mode,rotate,()=>set(0),release)
 function set(n){
   guided=document.body.classList.contains('guided')
   if(guided&&n&&!mode)home()
   if(guided&&!n){guided=false;home()}
   release();mode=n;then=0
   mouse.change()
   if(!n){hint.hidden=true;clearTimeout(hintTimer)}
   else if(!shown&&!document.body.classList.contains('guided')){
     shown=true;hint.hidden=false
     hint.querySelector('span').textContent=tips()
     hint.classList.toggle('touch-tip',mouse.touch)
     hintTimer=setTimeout(()=>{hint.hidden=true},5200)
   }
   document.body.dataset.view=String(mode)
   document.body.classList.toggle('walking',!!mode)
   $('hud').inert=!!mode
   $('markers').inert=!!mode
   holder.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.view)===n)))
   world.fog.near=mode?74:706;world.fog.far=mode?350:1130
   staff.sync(campus,mode);actor.root.visible=mode===3
   sky.visible=!!mode
   if(mode)holder.querySelector('[data-view="'+mode+'"]').focus({preventScroll:true})
   else $('hud').querySelector('[data-action=walk]')?.focus({preventScroll:true})
   refresh(true)
 }
 function enter(){
   if(visit<0)return
   release();select(visit)
 }
 building.onclick=enter
 holder.querySelector('[data-home]').onclick=home
 holder.querySelectorAll('[data-view]').forEach(el=>{
   el.onclick=()=>set(Number(el.dataset.view))
   // A fast swipe over the canvas can suppress the next synthetic click.
   // Handle an actual tap on a camera button once, retaining keyboard clicks.
   el.addEventListener('touchend',e=>{
     if(!e.cancelable||e.touches.length||e.changedTouches.length!==1)return
     const p=e.changedTouches[0]
     if(!el.contains(document.elementFromPoint(p.clientX,p.clientY)))return
     e.preventDefault();el.click()
   },{passive:false})
 })
 const motions=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
 document.addEventListener('keydown',e=>{
   if(!mode||guided||mouse.holding||e.altKey||e.ctrlKey||e.metaKey||$('modal').open)return
   const code=Object.keys(prefs.keys).find(k=>prefs.keys[k]===e.code)||e.code
   if(['forward','back','left','right','sprint'].includes(code)||motions.includes(code)){if(!keys.size)refresh();keys.add(e.code);e.preventDefault()}
   else if(code==='talk'||code==='visit'){
     e.preventDefault()
     if(e.repeat)return
     const target=code==='talk'?holder.querySelector('.teacher-tag:not([hidden])'):building
     if(target&&!target.hidden){release();target.click()}
   }else if(!e.repeat){
     if(code==='switch')set(mode===1?3:1)
     if(e.code==='Escape'||code==='map')set(0)
     if(code==='home')home()
   }
 },true)
 document.addEventListener('keyup',e=>keys.delete(e.code))
 function rotate(dx,dy,touch){
   const f=(touch?3.8*prefs.touch:3.2*prefs.mouse)/100/Math.max(470,Math.min(1100,canvas.clientWidth))
   yaw+=dx*f
   if(mode===1)pitch=clamp(pitch-dy*f,-1.12,1.15)
   else follow=clamp(follow-dy*f,-.85,.26)
   coast=performance.now()+100;refresh()
 }
 function aim(e){
   if(!look||e.pointerId!==look.id)return
   rotate(e.clientX-look.x,e.clientY-look.y,true)
   look.x=e.clientX;look.y=e.clientY
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!mode||guided||look||e.pointerType==='mouse')return
   canvas.setPointerCapture(e.pointerId);look={id:e.pointerId,x:e.clientX,y:e.clientY}
 })
 canvas.addEventListener('pointermove',aim)
 canvas.addEventListener('lostpointercapture',e=>{if(look?.id===e.pointerId)look=null})
 canvas.addEventListener('wheel',e=>{
   if(!guided&&mode===3&&!mouse.holding&&!$('modal').open){arm=clamp(arm+e.deltaY*.009,4.8,13);refresh()}
 },{passive:true})
 function joystick(e){
   if(e.pointerId!==stick)return
   const r=joy.getBoundingClientRect(),x=(e.clientX-r.x-r.width/2)/(r.width*.34),y=(e.clientY-r.y-r.height/2)/(r.height*.34),d=Math.max(1,Math.hypot(x,y))
   ax=x/d;ay=y/d;knob.style.transform='translate('+ax*r.width*.34+'px,'+ay*r.height*.34+'px)';refresh()
 }
 joy.onpointerdown=e=>{if(guided)return;stick=e.pointerId;joy.setPointerCapture(stick);joystick(e)}
 joy.onpointermove=joystick
 joy.onlostpointercapture=e=>{if(e.pointerId===stick){stick=null;ax=ay=0;knob.style.transform=''}}
 function frame(now,w,h,phase){
   const dt=then?clamp((now-then)/1000,0,.055):0
   then=now;clock+=dt
   const down=(a,b)=>Number(keys.has(prefs.keys[a])||keys.has(b))
   const sx=ax+down('right','ArrowRight')-down('left','ArrowLeft'),sz=ay+down('back','ArrowDown')-down('forward','ArrowUp')
   const n=Math.hypot(sx,sz),m=(down('sprint')||Math.hypot(ax,ay)>.92?12:6)/Math.max(1,n)
   const sin=Math.sin(yaw),cos=Math.cos(yaw)
   const dx=(sx*cos-sz*sin)*m,dz=(sx*sin+sz*cos)*m
   const prevX=p.x,prevZ=p.z
   if(n>.04)step(p,dx*dt,dz*dt)
   if(n>.04)coast=now+220
   speed=dt?Math.hypot(p.x-prevX,p.z-prevZ)/dt:0
   const targetYaw=speed>.08?Math.atan2(-dx,-dz):-yaw
   avatarYaw+=Math.atan2(Math.sin(targetYaw-avatarYaw),Math.cos(targetYaw-avatarYaw))*(1-Math.exp(-14*dt))
   const y=ground(p.x,p.z)
   actor.root.position.set(p.x,y,p.z)
   actor.root.rotation.y=avatarYaw
   if(mode===3)actor.pose(clock,speed)
   const aspect=w/h,fov=aspect<.78?79:63
   if(camera.aspect!==aspect||camera.fov!==fov){camera.aspect=aspect;camera.fov=fov;camera.updateProjectionMatrix()}
   const height=mode===1?2.2:2.48
   camera.position.set(p.x,y+height,p.z)
   if(mode===3){
     const distance=arm*Math.cos(follow)
     const bx=-sin*distance,bz=cos*distance
     const amount=boom(p.x,p.z,bx,bz)
     camera.position.x+=amount*bx;camera.position.z+=amount*bz
     camera.position.y+=amount*(.95-arm*Math.sin(follow))
     actor.root.visible=amount*distance>1.18
   }
   camera.rotation.set(mode===1?pitch:follow,-yaw,0,'YXZ')
   sky.position.copy(camera.position)
   sky.material.uniforms.phase.value=phase;sky.material.uniforms.horizon.value.copy(world.fog.color)
   staff.frame(clock,p,camera,w,h,guided||reduced.matches,speed>8)
   if(heading!==yaw){
     heading=yaw
     arrow.style.transform='rotate('+-yaw+'rad)'
     const label=directions[(Math.round(yaw/(Math.PI/4))%8+8)%8]
     if(compass.textContent!==label)compass.textContent=label
   }
   if(lastSiteX===p.x&&lastSiteZ===p.z)return
   lastSiteX=p.x;lastSiteZ=p.z
   let best=225,next=-1
   for(let id=0;id<lots.length;id++){
     const [x,z,l,d]=lots[id]
     const a=clamp(p.x,x-l/2,x+l/2),b=clamp(p.z,z-d/2,z+d/2)
     const dist=(a-p.x)**2+(b-p.z)**2
     if(dist<best&&inSight(p.x,p.z,a,b)){next=id;best=dist}
   }
   visit=next
   if(building.hidden!==(next<0))building.hidden=next<0
   if(next>=0){
     const level=campus?.levels[next]??1
     const title=sites[next].name+' · Lv.'+level
     const verb=campus?.plan.includes(next)?'已安排':level===4||(!campus?.free&&campus?.t>=20)?'查看':'升级'
     const label=title+verb
     if(building.dataset.label!==label){
       building.dataset.label=label
       promptKey(building,'visit',title,verb)
     }
   }
 }
 return {inMotion:now=>keys.size>0||stick!==null||now<coast,frame,set,camera,release,update,refreshTips(){relabel(holder);hint.querySelector('span').textContent=tips()},get mode(){return mode}}
}
