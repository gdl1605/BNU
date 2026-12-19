import * as T from 'three'
import {ground} from './paths.mjs'
import {candidates} from './academics.mjs'

// All three visitors share a single instanced draw. Their name tags are interactive.
export function mentors(world,holder){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),96)
 mesh.visible=false;mesh.frustumCulled=false;mesh.receiveShadow=true
 world.add(mesh)
 const m=new T.Matrix4(),local=new T.Matrix4(),c=new T.Color(),point=new T.Vector3()
 let visitors=[],last=null,lastTime=-1,near=-1
 const paths=[[-4.8,48.6,1.25],[12.2,36,3.2],[-19,39,3.8]]
 const tags=paths.map(()=>{
   const el=document.createElement('button')
   el.className='teacher-tag';el.hidden=true;holder.append(el)
   return el
 })
 function sync(s,active){
   mesh.visible=!!active
   if(!active||!s){tags.forEach(el=>el.hidden=true);return}
   if(last===s)return
   last=s;lastTime=-1
   visitors=candidates(s)
   for(const [k,p] of visitors.entries()){
     const el=tags[k];el.hidden=true
     if(!p||p.full)continue
     el.dataset.action='meet';el.dataset.id=String(p.id)
     el.textContent=p.name+' · '+(s.job===p.id+1?'已预约':'交谈')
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
   for(let k=0;k<3;k++){
     const prof=visitors[k],el=tags[k]
     if(!prof||prof.full)continue
     const [ox,z,range]=paths[k],angle=t*.51+k,x=ox+range*Math.sin(angle)
     const dist=Math.hypot(p.x-x,p.z-z)
     if(dist>52){el.hidden=true;continue}
     const y=ground(x,z)
     const walking=!still&&dist>6
     const facing=walking?Math.sin(Math.PI*.5*Math.cos(angle))*1.44:Math.atan2(p.x-x,p.z-z)
     const stride=walking?.17*Math.sin(t*5.6):0
     const suit=clothes[k],skin='#e5b489',hair=['#42454d','#422d2c','#24282e'][k]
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
     box(0,1.86,-.2,.53,k===1?.71:.31,.18,hair)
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
     el.hidden=true
   }
   if(near!==-1){
     const el=tags[near],[ox,z,range]=paths[near],x=ox+range*Math.sin(t*.51+near)
     point.set(x,ground(x,z)+2.44,z).project(camera)
     el.hidden=false;el.style.left=Math.min(w-70,Math.max(70,w*(point.x+1)/2))+'px';el.style.top=Math.max(111,h*(1-point.y)/2)+'px'
   }
   mesh.count=count;mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
 let lastX,lastZ,width,height
 const lastQ=new T.Quaternion()
 return {sync,frame}
}
