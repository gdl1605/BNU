import * as T from 'three'
import {ground} from './paths.mjs'
import {gather} from './commons.mjs'
import {candidates,resident} from './academics.mjs'

// One instanced draw for applicants and returning faculty. Only one nearby tag is shown.
export function mentors(world,holder){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),208)
 mesh.visible=false;mesh.frustumCulled=false;mesh.receiveShadow=true
 world.add(mesh)
 const m=new T.Matrix4(),local=new T.Matrix4(),c=new T.Color(),point=new T.Vector3()
 let visitors=[],last=null,lastTime=-1,near=-1
 let climate='',groups=[]
 const paths=[[-4.8,48.6,1.25],[12.2,36,3.2],[-19,39,3.8],[-7.8,49.3,.46],[9.8,41.5,1.2],[-8,32,1.5],[2.6,49,1.4],[14,60,.8],[-14,60,.9]]
 const nearby=document.createElement('button')
 nearby.className='teacher-tag student-tag';nearby.dataset.action='campusTalk';nearby.hidden=true;holder.append(nearby)
 const tags=paths.map(()=>{
   const el=document.createElement('button')
   el.className='teacher-tag';el.hidden=true;holder.append(el)
   return el
 })
 function sync(s,active){
   mesh.visible=!!active
   if(!active||!s){tags.forEach(el=>el.hidden=true);nearby.hidden=true;last=null;return}
   const {season,phase}=document.body.dataset
   if(last===s&&climate===season+phase)return
   climate=season+phase;last=s;lastTime=-1
   groups=gather(s,+season,+phase)
   tags.forEach(el=>el.hidden=true)
   visitors=Object.assign(Array(3),candidates(s)).concat(s.acad.staff.map(id=>resident(s,id)))
   for(const [k,p] of visitors.entries()){
     const el=tags[k];el.hidden=true
     if(!p||p.full)continue
     el.dataset.action=p.onStaff?'colleague':'meet';el.dataset.id=String(p.id)
     el.textContent=p.name+' · '+(p.onStaff?'听近况':s.job===p.id+1?'已预约':'交谈')
   }
 }
 const clothes=['#245b66','#8b4840','#3e537a']
 function frame(t,p,camera,w,h,still){
   if(!mesh.visible||!last)return
   if(still)t=0
   if(lastTime>=0&&Math.abs(t-lastTime)<.045&&p.x===lastX&&p.z===lastZ&&camera.quaternion.equals(lastQ)&&width===w&&height===h)return
   lastTime=t;lastX=p.x;lastZ=p.z;lastQ.copy(camera.quaternion);width=w;height=h
   camera.updateMatrixWorld()
   let count=0,closest=8
   near=-1
   const showing=tags.find(el=>!el.hidden)
   for(let k=0;k<visitors.length;k++){
     const prof=visitors[k],el=tags[k]
     if(!prof||prof.full)continue
     const [ox,z,range]=paths[k],angle=t*.51+k,x=ox+range*Math.sin(angle)
     const dist=Math.hypot(p.x-x,p.z-z)
     if(dist>52)continue
     const y=ground(x,z)
     const walking=!still&&dist>6
     const facing=walking?Math.sin(Math.PI*.5*Math.cos(angle))*1.44:Math.atan2(p.x-x,p.z-z)
     const stride=walking?.17*Math.sin(t*5.6):0
     const subject=Math.floor(prof.id/3),suit=clothes[subject],skin='#e5b489',hair=['#42454d','#422d2c','#24282e'][subject]
     m.makeRotationY(facing).setPosition(x,y+Math.abs(stride)*.1,z)
     function box(a,b,d,u,v,g,color){
       local.makeScale(u,v,g).setPosition(a,b,d).premultiply(m)
       mesh.setMatrixAt(count,local);mesh.setColorAt(count++,c.set(color))
     }
     box(0,1.12,0,.57,.77,.34,suit)
     box(0,1.3,.174,.16,.41,.02,'#fff6d9')
     box(0,1.29,.19,.058,.31,.03,'#cb8b3f')
     box(0,1.79,0,.5,.52,.46,skin)
     box(0,2.05,-.04,.55,.18,.52,hair)
     box(0,1.86,-.2,.53,subject===1?.71:.31,.18,hair)
     box(0,1.82,.24,.45,.036,.03,hair)
     for(const j of [-1,1]){
       box(.148*j,1.8,.245,.18,.108,.023,'#3c454b')
       box(.16*j,.46,j*stride,.23,.8,.24,'#303e4b')
       box(.16*j,.085,.05+j*stride,.24,.15,.36,'#3d3128')
       box(.353*j,1.16,-stride*j,.15,.61,.23,suit)
       box(.353*j,.807,-stride*j,.136,.17,.18,skin)
     }
     box(-.373,.96,.16,.1,.47,.36,'#be773f')
     box(-.373,1.17,.16,.11,.035,.32,'#fff5d4')
     point.set(x,y+2.44,z).project(camera)
     if(dist<closest&&point.z<1&&point.z>0&&Math.abs(point.x)<.97&&Math.abs(point.y)<.87){near=k;closest=dist}
   }
   if(showing&&showing!==tags[near])showing.hidden=true
   let student=false
   if(near===-1){
     let distance=11.2,choice=-1
     for(let j=0;j<groups.length;j++){
       const g=groups[j],d=Math.hypot(p.x-g.x,p.z-g.z)
       if(d>distance)continue
       point.set(g.x,ground(g.x,g.z)+2.75,g.z).project(camera)
       if(point.z<0||point.z>1||Math.abs(point.x)>.96||Math.abs(point.y)>.77)continue
       choice=j;distance=d
     }
     if(choice>=0){
       const g=groups[choice]
       point.set(g.x,ground(g.x,g.z)+2.75,g.z).project(camera)
       student=true
       if(nearby.dataset.id!==String(choice)||nearby.hidden){
         nearby.dataset.id=String(choice)
         nearby.textContent=g.kind==='graduate'?'毕业合影 · 交谈':'路过同学 · 交谈'
       }
       nearby.style.left=Math.max(70,Math.min(w-70,(point.x+1)*w/2))+'px'
       nearby.style.top=Math.max(111,h*(1-point.y)/2)+'px'
       if(nearby.hidden)nearby.hidden=false
     }
   }
   if(!student&&!nearby.hidden)nearby.hidden=true
   if(near!==-1){
     const el=tags[near],[ox,z,range]=paths[near],x=ox+range*Math.sin(t*.51+near)
     point.set(x,ground(x,z)+2.44,z).project(camera)
     if(el.hidden)el.hidden=false
     el.style.left=Math.min(w-70,Math.max(70,w*(point.x+1)/2))+'px';el.style.top=Math.max(111,h*(1-point.y)/2)+'px'
   }
   mesh.count=count;mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
 let lastX,lastZ,width,height
 const lastQ=new T.Quaternion()
 return {sync,frame}
}
