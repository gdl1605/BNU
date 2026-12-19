import {visibility,resolution} from './detail.mjs'
import {createWeather} from './weather.mjs'
import {makeHandover} from './successor.mjs'
import {campusWalk} from './walk.mjs'
import {campusLife} from './life.mjs'
import {setupLight} from './light.mjs'
import fallback from './fallback.mjs'
import {nationalFlag} from './national-flag.mjs'
import * as T from 'three'
import {landscape,lots,construction,graduationBanner} from './world.mjs'
import {clamp} from './sim.mjs'
const $=id=>document.getElementById(id)
const TAU=2*Math.PI, V=T.Vector3
const base={x:0,z:12,zoom:1,a:.40,p:.68}
export function setupMap(select,ready){
 const canvas=$('map'),markers=$('markers')
 let cull,campus,walk,weather,renderer,light,world,camera,flag,staticMap=false
 let w=1,h=1,unit=1,target={...base},pose={...base},moving=0,hov=-1,selected=-1,labels=true
 let plan=[],levels=[],season=0,phase=0,upgrade,previousLevels='',life,climate,lastClimate=-1
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const fit=()=>staticMap?Math.max(w/436,h/280):Math.max(w/466,h/465,Math.min(w/397,h/242))
 function constrain(q){
   q.zoom=clamp(q.zoom,1,4.2)
   if(staticMap){
     q.p=base.p;q.a=base.a
     const u=fit()*q.zoom,dx=Math.max(0,218-w/(2*u)),dz=Math.max(0,140-h/(2*u))/Math.sin(q.p)
     const c=Math.cos(q.a),b=Math.sin(q.a)
     const x=clamp(q.x*c-(q.z-base.z)*b,-dx,dx),z=clamp(q.x*b+(q.z-base.z)*c,-dz,dz)
     q.x=x*c+z*b;q.z=base.z-x*b+z*c
   }else{
     const span=1-1/q.zoom
     q.x=clamp(q.x,-82-135*span,82+135*span)
     q.z=clamp(q.z,-64-114*span,82+145*span)
   }
 }
 // Merge input, camera and crowd updates into at most one draw per frame.
 const touch=matchMedia('(pointer: coarse)')
 let economy=false
 try{economy=localStorage.getItem('bnu.power')==='eco'}catch{}
 let portrait,graduating=false,banner,quality=1
 const adapt=resolution(next=>{quality=next;buffer()})
 let cinema=null,sceneOn=false,menu=true,paused=false,lastDraw=0,tick=0,elapsed=0,dirty=true,frameId=0
 function schedule(){
   if(!paused&&!staticMap&&!frameId&&!document.hidden)frameId=requestAnimationFrame(animate)
 }
 function animate(now){
   frameId=0
   if(paused||document.hidden)return
   const modal=$('modal').open
   const roaming=walk?.mode&&!modal
   const active=!reduced.matches&&!modal
   const step=sceneOn?(economy||touch.matches?32:16):economy?90:touch.matches?60:42
   const walking=active&&now-tick>=step
   // Keep movement responsive. Idle cameras need only the ambient animation cadence.
   const moving=roaming&&walk.inMotion(now)
   if(dirty||walking||moving&&now-lastDraw>=(economy?31:12)){
     // Use a single continuous clock for locomotion and the surrounding
     // people. Only the stationary view runs at the lower ambient cadence.
     if(active){elapsed+=Math.min(95,now-tick)*.001;tick=now}
     adapt(now,moving&&!economy)
     lastDraw=now
     if(sceneOn)cinema.frame(now,w,h)
     else if(walk?.mode)walk.frame(now,w,h,phase)
     if(menu){
       const narrow=w<=700&&h>540
       const drift=reduced.matches?0:Math.sin(elapsed*.086)
       const a=.16+drift*.17,angle=narrow?.49:.43
       const scale=narrow?Math.max(w/186,h/240):Math.max(w/205,h/132)
       const offset=narrow?0:w/scale*.182
       const x=-Math.cos(a)*offset,z=9+Math.sin(a)*offset
       camera.left=-w*.5/scale;camera.right=-camera.left
       camera.top=h*(narrow?.43:.52)/scale;camera.bottom=camera.top-h/scale
       camera.position.set(x+650*Math.sin(a)*Math.cos(angle),650*Math.sin(angle),z+650*Math.cos(a)*Math.cos(angle))
       camera.lookAt(x,0,z);camera.updateProjectionMatrix()
     }
     if(graduating){
       portrait.aspect=w/h
       portrait.fov=w<h?Math.min(88,50*h/w):44
       portrait.position.set(.28*Math.sin(elapsed*.62),3.53,45.4+Math.max(8.1,4.9*h/w))
       portrait.lookAt(0,1.65,44.45);portrait.updateProjectionMatrix()
     }
     const lens=graduating?portrait:sceneOn?cinema.camera:walk?.mode?walk.camera:camera
     lens.updateMatrixWorld()
     const frame=cull(lens,w,season,renderer.shadowMap.needsUpdate)
     life.update(elapsed,season,phase,plan,campus,lens,frame,moving,w)
     weather?.update(lens,elapsed,season,phase,'auto',reduced.matches)
     flag(elapsed,phase,season,reduced.matches,lens,w)
     renderer.render(world,lens)
     dirty=false
   }
   if(active||moving)schedule()
 }
 const view=new V(),ray=new T.Raycaster()
 const bounds=lots.map(([x,z,w,d,y])=>new T.Box3(new V(x-w/2,0,z-d/2),new V(x+w/2,y,z+d/2)))
 const cursor=new T.Vector2()
 // A single draw for all active lot outlines. The site itself shows the
 // finished work, so level changes do not plant extra flags around the plaza.
 let outlines
 function decorate(){
   const edges=lots.map(([x,z,w,d])=>{
     const m=[]
     for(const side of [-1,1]){
       m.push(new T.Matrix4().makeScale(w+4,.5,.95).setPosition(x,1.2,z+(d/2+2)*side))
       m.push(new T.Matrix4().makeScale(.95,.5,d+5).setPosition(x+(w/2+2)*side,1.2,z))
     }
     return m
   })
   const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),lots.length*4)
   mesh.frustumCulled=false;mesh.visible=false
   world.add(mesh)
   const tint=new T.Color()
   let last=-1
   outlines=()=>{
     let mask=0
     if(!walk?.mode)for(let i=0;i<lots.length;i++){
       const mode=plan.includes(i)?3:i===selected?2:i===hov?1:0
       mask|=mode<<(i*2)
     }
     if(last===mask)return
     last=mask
     mesh.visible=!!mask
     if(!mask)return
     let count=0
     for(let i=0;i<lots.length;i++){
       const mode=(mask>>(i*2))&3
       if(!mode)continue
       tint.setHex(mode===3?0xffbb1e:mode===2?0xffffb2:0xfff8db)
       for(const edge of edges[i]){
         mesh.setMatrixAt(count,edge);mesh.setColorAt(count++,tint)
       }
     }
     mesh.count=count
     mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
   }
 }
 function paint(){
   const {a,p,x,z,zoom}=pose, small=w<=700
   unit=fit()*zoom
   const ox=w/2,oy=h*(staticMap?.5:.535),sin=Math.sin(a),cos=Math.cos(a)
   if(!staticMap){
     camera.left=-ox/unit;camera.right=(w-ox)/unit;camera.top=oy/unit;camera.bottom=-(h-oy)/unit
     camera.position.set(x+650*sin*Math.cos(p),650*Math.sin(p),z+650*cos*Math.cos(p))
     camera.lookAt(x,0,z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
     outlines()
     if(lastClimate!==season*3+phase){
       lastClimate=season*3+phase;climate(season,phase)
     }
     const version=levels.join('')
     if(upgrade&&version!==previousLevels){
        upgrade(levels)
        previousLevels=version
        renderer.shadowMap.needsUpdate=true
     }
     dirty=true;schedule()
   }else{
     const tx=x*cos-(z-base.z)*sin,ty=(x*sin+(z-base.z)*cos)*Math.sin(p)
     const el=$('backup')
     el.style.width=unit*436+'px';el.style.height=unit*280+'px'
     el.style.left=ox-(tx+218)*unit+'px';el.style.top=oy-(ty+140)*unit+'px'
   }
   const placed=[]
   const nodes=Array.from(markers.children)
   const order=nodes.map((n,i)=>i).sort((i,j)=>(j===selected)-(i===selected)||plan.includes(j)-plan.includes(i))
   for(const i of order){
     const [X,Z,, ,Y]=lots[i],el=nodes[i],xp=X-x,zp=Z-z
     const px=ox+unit*(cos*xp-sin*zp)
     const py=oy+unit*((xp*sin+zp*cos)*Math.sin(p)-Math.cos(p)*Y)
     const compact=small&&h<570
     const top=small?(compact?133:202):(h<570?91:103)
     const bottom=small?(compact?60:133):20
     const underSwitch=Math.abs(px-ox)<(small?100:119)&&py<(small?151:top+49)
     const disabled=!labels||underSwitch||py<top||py>h-bottom||px<16||px>w-16
     const cramped=placed.some(([lx,ly])=>Math.abs(px-lx)<(small?76:100)&&Math.abs(py-ly)<(small?30:38))
     if(!disabled&&!cramped)placed.push([px,py])
     el.classList.toggle('pip',cramped||((small&&zoom<1.18||px<55||px>w-55)&&i!==selected&&!plan.includes(i)))
     el.style.visibility=disabled?'hidden':'visible'
     el.style.transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0) translate(-50%,-100%)'
   }
   if(showcaseSite){
     const b=footprint(showcaseSite.id,a,p)
     const cx=ox+unit*((b.x-x)*cos-(b.z-z)*sin)
     const cy=oy+unit*(((b.x-x)*sin+(b.z-z)*cos)*Math.sin(p)-Math.cos(p)*b.y*.5)
     showcaseSite.place({x:cx,y:cy,w:unit*b.w,h:unit*b.h})
   }
   const north=$('north')
   if(north)north.style.transform='rotate('+a+'rad)'
 }
 function buffer(){
   const budget=economy?1150000:touch.matches?1750000:3800000
   const ratio=Math.min(window.devicePixelRatio,economy?1.15:1.7,Math.sqrt(budget/(w*h)))
   renderer.setDrawingBufferSize(w,h,ratio*(economy?1:quality))
 }
 function resize(){
   w=canvas.clientWidth;h=canvas.clientHeight
   constrain(target);constrain(pose)
   if(renderer)buffer()
   if(showcaseSite)centerSite(0);else paint()
 }
 function go(q,duration=410){
   cancelAnimationFrame(moving)
   target={...target,...q}
   constrain(target)
   if(!duration||matchMedia('(prefers-reduced-motion: reduce)').matches){
     pose={...target};paint();return
   }
   const first=performance.now(),was={...pose}
   function frame(t){
     const time=clamp((t-first)/duration,0,1),ease=time*time*(3-2*time)
     for(let k in pose)pose[k]=was[k]+(target[k]-was[k])*ease
     paint()
     if(time<1)moving=requestAnimationFrame(frame)
   }
   moving=requestAnimationFrame(frame)
 }
 function panBy(dx,dy,zoom=pose.zoom){
   const {a,p,x,z}=pose;dx/=unit;dy/=unit*Math.sin(p)
   go({a,p,x:x-dx*Math.cos(a)-dy*Math.sin(a),z:z+dx*Math.sin(a)-dy*Math.cos(a),zoom},0)
 }
 function hit(e){
   if(staticMap)return -1
   cursor.set(2*e.clientX/w-1,1-2*e.clientY/h)
   ray.setFromCamera(cursor,camera)
   let min=Infinity,index=-1
   bounds.forEach((box,i)=>{
     if(ray.ray.intersectBox(box,view)){
       const dist=view.distanceTo(camera.position)
       if(dist<min){min=dist;index=i}
     }
   })
   return index
 }
 function flyover(){
   if(staticMap||reduced.matches)return
   go({...base,x:-24,z:51,a:.11,p:1.02,zoom:1.26},0)
   go(base,1650)
 }
 let showcaseSite=null
 function showcase(id,place){
   showcaseSite={id,place}
   centerSite()
   return ()=>{showcaseSite=null}
 }
 function footprint(id,a,p){
   const [x,z,b,d,y]=lots[id],c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a))
   return {x,z,y,w:b*c+d*s,h:(d*c+b*s)*Math.sin(p)+y*Math.cos(p)}
 }
 function centerSite(duration=920){
   const narrow=w<700&&h>520
   const a=staticMap?base.a:base.a+.1+Math.round((pose.a-base.a)/TAU)*TAU,p=staticMap?base.p:.61
   const b=footprint(showcaseSite.id,a,p)
   const zoom=clamp(Math.min(w*(narrow?.72:.42)/b.w,h*(narrow?.43:.59)/b.h)/fit(),1,4.2)
   const u=fit()*zoom,c=Math.cos(a),s=Math.sin(a)
   const dx=(narrow?0:.14)*w/u
   const dz=((narrow?.595:.52)-(staticMap?.5:.535))*h/u/Math.sin(p)+b.y*.5/Math.tan(p)
   go({x:b.x-c*dx-s*dz,z:b.z+s*dx-c*dz,a,p,zoom},duration)
 }
 function highlight(id){
   const [x,z]=lots[id]||lots[0]
   const a=base.a+Math.round((pose.a-base.a)/TAU)*TAU
   go({x,z:z-5,zoom:w<=700?1.52:2.05,p:.63,a:a+.13},920)
 }
 function control(op){
   if(op==='walk'){
     if(!walk)return
     cancelAnimationFrame(moving);target={...pose};hov=-1
     walk.set(3);return
   }
   if(op==='power'){
     economy=!economy
     try{localStorage.setItem('bnu.power',economy?'eco':'normal')}catch{}
     resize();return economy
   }
   if(op==='labels'){labels=!labels;paint();return labels}
   if(op==='plus'||op==='minus')go({zoom:target.zoom*(op==='plus'?1.28:1/1.28)},210)
   if(op==='reset')go({...base,a:base.a+Math.round((pose.a-base.a)/TAU)*TAU})
   if(op==='flat')go({p:target.p>1.25?base.p:1.50})
   if(op==='turn')go({a:target.a+Math.PI/4})
   if(op==='north')go({a:Math.round(target.a/TAU)*TAU})
 }
 function bind(){
   const pointers=new Map()
   let dragged=false
   const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
   canvas.onpointerdown=e=>{
     if(walk?.mode||document.body.classList.contains('guided'))return
     canvas.setPointerCapture(e.pointerId)
     pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY})
     dragged=pointers.size>1
     cancelAnimationFrame(moving);target={...pose}
   }
   function hover(id){if(hov!==id){hov=id;canvas.classList.toggle('over',id>=0);paint()}}
   canvas.onpointermove=e=>{
     if(walk?.mode)return
     const pt=pointers.get(e.pointerId)
     if(!pt){if(!pointers.size&&e.pointerType==='mouse')hover(hit(e));return}
     if(!dragged&&Math.hypot(pt.ox-e.clientX,pt.oy-e.clientY)<4)return
     dragged=true
     const dx=e.clientX-pt.x,dy=e.clientY-pt.y,prev=pointers.size===2?distance():1
     pt.x=e.clientX;pt.y=e.clientY
     if(pointers.size===2)panBy(dx/2,dy/2,pose.zoom*distance()/Math.max(1,prev))
     else if(e.buttons===2&&!staticMap)go({a:pose.a-dx*.007,p:clamp(pose.p+dy*.004,.59,1.52)},0)
     else panBy(dx,dy)
   }
   canvas.onpointerleave=()=>hover(-1)
   canvas.onpointercancel=e=>pointers.delete(e.pointerId)
   canvas.onpointerup=e=>{
     if(walk?.mode){pointers.delete(e.pointerId);return}
     if(!dragged&&pointers.has(e.pointerId)&&e.button===0)select(hit(e))
     pointers.delete(e.pointerId)
   }
   canvas.addEventListener('wheel',e=>{
     e.preventDefault()
     if(walk?.mode)return
     const factor=clamp(pose.zoom*Math.exp(-e.deltaY*.0012),1,4.2)/pose.zoom
     panBy((e.clientX-w/2)*(1/factor-1),(e.clientY-h*.535)*(1/factor-1),pose.zoom*factor)
   },{passive:false})
   canvas.oncontextmenu=e=>e.preventDefault()
   markers.onpointerover=e=>hover(+(e.target.closest('button')?.dataset.id??-1))
   markers.onpointerleave=()=>hover(-1)
   window.addEventListener('resize',resize)
 }
 function focus(i){
   if(i<0)return
   const [X,Z]=lots[i],a=pose.a,zoom=Math.max(pose.zoom,1.34)
   const scale=unit*zoom/pose.zoom
   const offset=w<=700?0:Math.min(w*.165,195)/scale
   const down=w<=700?Math.min(h*(h<570?.10:.19),156)/scale/Math.sin(pose.p):0
   go({x:X+offset*Math.cos(a)+down*Math.sin(a),z:Z-offset*Math.sin(a)+down*Math.cos(a),zoom})
 }
 async function init(){
   try{
     renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
     const size=Math.min(renderer.capabilities.maxTextureSize,touch.matches?2048:3072)
     renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
     camera=new T.OrthographicCamera(-200,200,130,-130,1,1500)
     world=new T.Scene();world.background=new T.Color('#aac89a')
     world.add(new T.HemisphereLight(0xfff6ee,0xd5e5ff,1.89))
     light=new T.DirectionalLight(0xffefcc,2.36)
     light.position.set(-235,305,147)
     light.castShadow=true;light.shadow.mapSize.set(size,size)
     Object.assign(light.shadow.camera,{left:-292,right:292,top:284,bottom:-284,near:10,far:849})
     light.shadow.normalBias=.17;light.shadow.bias=-.00007;light.shadow.radius=2.5
     world.add(light)
     const [deferred,cloth]=await Promise.all([landscape(world),nationalFlag(world)])
     flag=cloth
     decorate();upgrade=construction(world)
     cull=visibility(world)
     climate=setupLight(world,light)
     life=campusLife(world)
     weather=createWeather(world)
     deferred?.pending.then(ready=>{
       if(!ready||staticMap)return
       climate(season,phase,true)
       renderer.shadowMap.needsUpdate=true
       dirty=true;schedule()
     })
   }catch(e){
     console.warn('三维渲染不可用，切换固定视角',e)
     renderer?.dispose();renderer=null;staticMap=true;document.body.classList.add('flat-mode')
const img=document.createElement('img');img.src=fallback;img.id='backup';canvas.before(img)
     canvas.style.opacity=0
   }
   resize();bind()
   if(!staticMap){
     document.addEventListener('visibilitychange',schedule)
     $('modal').addEventListener('close',schedule)
     reduced.addEventListener('change',schedule)
     canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;resize()})
     walk=campusWalk(world,canvas,viewChange=>{
       if(viewChange)paint()
       else{dirty=true;schedule()}
     },select)
     if(campus)walk.update(campus)
     if(!menu)flyover()
   }
   ready(staticMap)
 }
 function scene(command,value){
   if(staticMap||!world)return
   if(command==='begin'||command==='farewell'){
     cancelAnimationFrame(moving)
     cinema??=makeHandover(world)
     sceneOn=true
     if(command==='farewell')cinema.begin(value.still,value)
     else cinema.begin(value)
   }else if(command==='cue')cinema?.cue(value)
   else if(command==='stop'){sceneOn=false;cinema?.stop()}
   dirty=true;schedule()
 }
 const start=init()
 function ceremony(on){
   if(staticMap)return
   if(on)portrait??=new T.PerspectiveCamera(45,1,.1,1650)
   graduating=on;dirty=true;schedule()
 }
 return {scene,ceremony,menu(value){menu=value;cancelAnimationFrame(moving);if(w>1)paint()},pause(value){paused=value;if(!paused){dirty=true;schedule()}},get walk(){return walk},control,focus,start,highlight,flyover,showcase,get economy(){return economy},update(s,id,viewSeason,viewPhase){
   if(!staticMap&&world){
     const present=s.care===5||s.history.at(-1)?.care===5
     if(present&&!banner)banner=graduationBanner(world)
     if(banner)banner.visible=present
   }
   campus=s;walk?.update(s);levels=s.levels;plan=s.plan;selected=id;season=viewSeason;phase=viewPhase

   if(w>1)paint()
 }}
}
