import * as T from 'three'
import {inSight} from './paths.mjs'
import {gather} from './commons.mjs'

// Follow the kerbs and pedestrian paths from world.mjs. Distances are in
// world units, so a walker keeps the same pace on straight paths and bends.
const halfPi=Math.PI/2
function circuit(x,z,w,d,r,ground,people,speed,type='walk'){
 const across=w-2*r,along=d-2*r,arc=r*halfPi
 const side=across+along+2*arc,length=2*side
 const left=x-w/2+r,top=z-d/2,front=z-d/2+r
 return {ground,people,speed,type,length,at(s,out){
   s%=length
   const back=s>=side
   if(back)s-=side
   let a,X,Z
   if(s<across){a=halfPi;X=left+s;Z=top}
   else if((s-=across)<arc){
     const u=s/r
     a=halfPi-u;X=left+across+r*Math.sin(u);Z=front-r*Math.cos(u)
   }else if((s-=arc)<along){a=0;X=left+across+r;Z=front+s}
   else{
     const u=(s-along)/r
     a=-u;X=left+across+r*Math.cos(u);Z=front+along+r*Math.sin(u)
   }
   out.x=back?2*x-X:X;out.z=back?2*z-Z:Z;out.a=back?a+Math.PI:a
 }}
}

const paths=[
 // Academic lanes, cycling route, library, residence hall and the south gate.
 circuit(.7,-7.7,105.7,101.4,7,.17,22,1.42),
 circuit(.7,73.5,105.7,80.8,7,.17,20,1.58),
 circuit(117.4,-7.9,126,82.3,6,.17,13,1.52),
 circuit(-116.1,-7.8,125,82.6,5,.17,12,1.38),
 circuit(-116.1,74.2,125,61.9,4,.17,12,1.61),
 circuit(117.6,74.2,125,61.9,6,.17,11,1.39),
 circuit(.7,-101,105.7,83.1,7,.17,11,1.55),
 circuit(0,145,12,48,4,.15,7,1.48),
 circuit(0,-8,88,84,5,.18,10,5.74,'bike'),
 circuit(0,74,364,64,6,.18,12,6.14,'bike'),
 // Two loops through the paved square, skirting the flower beds and benches.
 circuit(0,70,24.5,24.5,12.25,.45,7,1.14),
 // Keep the north arc clear of the flag platform and the east benches.
 circuit(0,68.9,34.6,74.4,8.4,.185,16,1.33),
 // Three staggered heats on the 31-unit straights of the oval.
 ...[26,27.35,28.63].map((r,i)=>circuit(-141,-9,2*r,31+2*r,r,.32-.03*i,5,3.45+i*.21,'run'))
]

// Short loops cover library, faculty entrance and the dining hall.
const routes=[circuit(84,10,6,40,2,.17,12,1.43),circuit(143,21.7,32,6,2,.17,10,1.48),circuit(-54,160,35,5,2,.17,8,1.37)]
const shirts=[0x168c98,0xd33c30,0xffbb27,0xfff3d8,0x3c77ca,0x24645c,0xf68464,0x5675a3]
const ink=0x1c3241,sun=0xffaf12,pale=0xfff0cc,red=0xed5031

// Footings sit clear of the buildings, planted borders, field and plaza.
// The last two numbers specify boom height and the direction of the lift.
const sites=[
 [-33,20,42,1],[104,-9,51,-1],[33,-74,42,-1],[-102,-60,30,1],
 [165,18,36,-1],[-111,28,25,-1],[-155,91,37,1],[-82,158,28,1],
 [102,94,26,-1],[-20,47,25,1]
]

export function campusLife(world){
 const mat=new T.MeshLambertMaterial({flatShading:true})
 const batches=[]
 const make=(geometry,count,material=mat)=>{
   const mesh=new T.InstancedMesh(geometry,material,count)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.frustumCulled=false
   mesh.receiveShadow=true
   world.add(mesh)
   const batch={mesh,index:0}
   batches.push(batch)
   return batch
 }
 const box=make(new T.BoxGeometry(),4400)
 const ball=make(new T.IcosahedronGeometry(.52,0),1120)
 const tire=new T.TorusGeometry(.45,.058,4,12)
 tire.rotateY(halfPi)
 const wheel=make(tire,50)
 const disk=new T.CircleGeometry(.5,9)
 disk.rotateX(-halfPi)
 const shade=make(disk,260,new T.MeshBasicMaterial({color:0x173437,transparent:true,opacity:.32,depthWrite:false}))
 const matrix=new T.Matrix4(),colors=new Map()
 let originX,originZ,sin,cos,recolor=true,stamp=''
 function face(x,z,a){
   originX=x;originZ=z;sin=Math.sin(a);cos=Math.cos(a)
 }
 // Local +Z is forward. Pitch articulated limbs about the local X axis.
 function piece(batch,color,x,y,z,w,h,d,pitch=0){
   const i=batch.index++,mesh=batch.mesh
   const s=Math.sin(pitch),c=Math.cos(pitch)
   matrix.set(
     w*cos,h*sin*s,d*sin*c,originX+x*cos+z*sin,
     0,h*c,-d*s,y,
     -w*sin,h*cos*s,d*cos*c,originZ-x*sin+z*cos,
     0,0,0,1
   )
   mesh.setMatrixAt(i,matrix)
   if(recolor&&color!=null){
     if(!colors.has(color))colors.set(color,new T.Color(color))
     mesh.setColorAt(i,colors.get(color))
   }
 }
 function beam(c,y,z,Y,Z,width){
   piece(box,c,0,(y+Y)/2,(z+Z)/2,width,Math.hypot(Y-y,Z-z),width,Math.atan2(Z-z,Y-y))
 }
 function crane(id,t,night){
   const [x,z,h,dir]=sites[id]
   const yellow=0xffbc1f
   face(x,z,dir*halfPi)
   piece(box,ink,0,.6,0,4.5,1,4.5)
   for(const a of [-1,1])for(const b of [-1,1]){
     piece(box,yellow,a*.93,h/2,b*.93,.34,h,.34)
   }
   for(let i=0;i<h-2;i+=3){
     piece(box,i%6===0?yellow:0xe6780d,0,i+1,0,2.2,.26,2.2)
     for(const a of [-1,1])piece(box,yellow,a*.86,i+1.55,0,.22,3.5,.24,a*.56)
   }
   for(const a of [-1,1]){
     piece(box,pale,0,1.05,3.7*a,.5,1.66,4)
     for(let k=-1;k<=1;k++)piece(box,red,0,1.05,3.7*a+k*1.5,.55,1.66,.73)
   }
   face(x,z,dir*halfPi+Math.sin(t*.47+id)*.31)
   piece(box,ink,0,h-1,0,3.1,.89,3.1)
   piece(box,0x326579,0,h-.3,2.16,2.56,2.61,2.36)
   piece(box,yellow,0,h+.96,2.16,2.92,.36,2.69)
   piece(box,0x586474,0,h,-7,3.24,2.74,4)
   piece(box,yellow,0,h+1.8,7.5,1.64,.6,33)
   piece(box,yellow,0,h+3,7.5,.62,.43,33)
   for(let j=-8;j<24;j+=2)piece(box,yellow,0,h+2.4,j,.5,2.28,.33,j%4?.99:-.99)
   beam(yellow,h+2,-1,h+8,0,.4);beam(yellow,h+2,1,h+8,0,.4)
   for(const end of [-8,21])beam(ink,h+8,0,h+3,end,.15)
   const travel=13+6*Math.sin(t*.68+id)
   const drop=5.55+3.35*Math.cos(t*.92+id)
   piece(box,ink,0,h+1,travel,1.3,1,2.22)
   for(const a of [-1,1])piece(box,ink,0,h+.5-drop/2,travel+a*.67,.115,drop,.115)
   piece(box,red,0,h+.21-drop,travel,1.64,.77,1.6)
   for(const a of [-1,1])beam(ink,h-drop,travel,h-drop-1.7,travel+a*1.74,.14)
   piece(box,0xc07631,0,h-drop-2.3,travel,2.6,1.35,4.8)
   for(const a of [-1,1])piece(box,pale,0,h-drop-2.3,travel+a*1.46,2.71,1.45,.31)
   piece(ball,night?0xffeac7:red,0,h+8.3,0,.85,.91,.85)
 }
 // Students at stops share geometry, material and buffers with the walking crowd.
 function atStop(g,t,season){
   const {kind,x,z,count}=g,grad=kind==='graduate'
   const floor=kind==='blossom'&&x===82?.64:.17
   if(kind==='snow'){
     face(x,z,0)
     piece(ball,0xfffffb,0,.88,0,1.55,1.63,1.55)
     piece(ball,0xfaffff,0,1.89,0,1.13,1.12,1.15)
     piece(box,red,0,1.46,0,1.22,.18,1.18)
     piece(box,red,.3,1.21,.65,.26,.51,.15)
     piece(box,ink,0,2.34,0,1.2,.1,1.1)
     piece(box,ink,0,2.58,0,.72,.44,.66)
     piece(box,0xe66c27,0,1.86,.59,.14,.12,.27)
     for(const s of [-1,1])piece(ball,ink,.2*s,2.02,.49,.1,.1,.1)
   }
   if(kind==='club'||grad){
     face(x,z-1,0)
     if(grad){
       piece(box,0x61483c,0,.42,1.55,6.8,.50,1.41)
       piece(box,0xe9c69a,0,.71,1.55,6.85,.08,1.46)
     }else{
     piece(box,0xf2d39a,0,1.21,0,4,.19,1.07)
     for(const d of [-1,1])piece(box,ink,1.6*d,.71,0,.18,1.05,.64)
     for(let i=-3;i<=3;i++)piece(box,i%2?red:pale,i*.5,1.36,0,.43,.09,.65)
     }
   }
   for(let i=0;i<count;i++){
     const pair=kind==='pair',meal=kind==='meal',book=kind==='books'||kind==='class'||kind==='reading'
     const side=i%2?1:-1,cl=grad?0x172c3a:shirts[(i+kind.length)%shirts.length]
     const ox=grad?(i%5-2+(i>4?.5:0))*1.28:kind==='snow'?side*1.36:pair?side*.55:side*(.79+.12*(i%3))
     const oz=grad?Math.floor(i/5)*1.58+.53:Math.floor(i/2)*1.64
     const a=grad?-.036*ox:pair?-.3*side:kind==='blossom'?-.8:-side*1.24
     face(x+ox,z+oz,a)
     const base=floor+(grad&&i<5?.58:0)
     const y=base+Math.sin(t*1.71+i)*.016
     const skin=i%3?0xf3b471:0xffd3a4
     piece(shade,null,.09,base+.015,.05,1.45,1,1.17)
     for(const d of [-1,1]){
       piece(box,ink,d*.184,y+.52,0,.26,.9,.28)
       piece(box,pale,d*.19,y+.09,.05,.28,.16,.41)
       piece(box,cl,d*.44,y+1.26,.09,.22,.6,.27,-.35)
       piece(ball,skin,d*.43,y+1,.21,.23,.24,.25)
     }
     piece(box,cl,0,y+1.28,0,.73,grad?1.21:.84,.49)
     if(grad){
       const hair=[0x40322a,0x262c30,0x292321][i%3]
       piece(box,skin,0,y+1.95,0,.58,.61,.55)
       piece(box,hair,0,y+2.2,-.02,.68,.22,.64)
       piece(box,hair,0,y+1.98,-.24,.62,i%2?.62:.33,.17)
       for(const d of [-1,1])piece(box,hair,d*.298,y+2.05,-.03,.06,.29,.39)
       piece(box,0x983e32,0,y+1.83,.29,.12,.02,.025)
     }else{
       piece(ball,skin,0,y+1.95,0,.68,.77,.66)
       piece(ball,ink,0,y+2.16,-.05,.77,.51,.72)
     }
     for(const d of [-1,1])piece(box,ink,d*.12,y+1.97,grad?.286:.312,.047,.05,.04)
     if(season===1&&!grad)piece(box,i%2?red:sun,0,y+1.64,0,.78,.16,.58)
     if(grad){
       piece(box,ink,0,y+2.345,0,.63,.13,.6)
       piece(box,ink,0,y+2.45,0,.97,.105,.93)
       piece(box,sun,.41,y+2.27,.39,.038,.4,.038)
       piece(box,[0x338681,0x28628c,0x90363a][i%3],0,y+1.56,.24,.68,.26,.07)
       piece(box,0x9c2c22,0,y+1,.33,.76,.48,.09)
       piece(box,sun,0,y+1.1,.388,.37,.041,.018)
       piece(box,sun,0,y+.99,.388,.22,.028,.018)
     }else if(meal||book){
       piece(box,meal?0xfff2c2:0x945934,0,y+1,.37,.83,meal?.1:.4,.28)
       piece(box,meal?0xbd4938:pale,0,y+(meal?1.1:1.23),.4,.69,.09,.2)
     }else if(kind==='blossom'){
       piece(box,0x243142,.22,y+1.42,.42,.47,.3,.35)
       piece(ball,0x4a98b9,.22,y+1.44,.62,.2,.2,.19)
     }else if(pair&&i===1){
       piece(box,0x426844,-.43,y+1.24,.29,.04,.68,.05)
       piece(ball,0xf06469,-.43,y+1.58,.3,.34,.34,.34)
     }
   }
 }
 const point={},sphere=new T.Sphere(),tag=new T.Vector3()
 const actors=[]
 let groups=[],lanes=paths,farTick=-1
 function update(t,season,day,plan=[],s,camera,frustum,moving=false,width=0){
   const night=day===2
   const key=season+'|'+day+'|'+plan.join()+'|'+(s?.levels[1]||1)+'|'+s?.t+'|'+s?.care+'|'+s?.history.at(-1)?.care
   if(stamp!==key){
     groups=s?gather(s,season,day):[]
     lanes=paths.concat(routes.map((r,j)=>({...r,people:j===0?3+(s?.levels[1]||1)*2:j===1?(day?3:10):day?8:3})))
   }
   recolor=key!==stamp;stamp=key
   for(const b of batches)b.index=0
   let n=0,slot=0,lane=-1
   const encounter=camera.userData.encounter
   const listening=encounter?.ready
   let best=56,student=-1,labelX=0,labelY=0
   const perspective=camera.isPerspectiveCamera,eye=camera.position
   // At map scale a whole walker can be under six pixels high. Reuse the
   // existing distant silhouette, keeping movement on the full map clock.
   const tiny=camera.isOrthographicCamera&&width>0&&width/(camera.right-camera.left)<2.8
   const tick=Math.floor(t*8),reuse=perspective&&!moving&&farTick===tick
   farTick=tick
   function seen(x,z,r){
     sphere.center.set(x,1.6,z)
     sphere.radius=r
     return frustum.intersectsSphere(sphere)
   }
   // Refill colours from the first visible actor whose slot has changed.
   function draw(id){
     if(actors[slot]!==id)recolor=true
     actors[slot++]=id
   }
   for(const path of lanes){
     lane++
     const run=path.type==='run',bike=path.type==='bike'
     // A library expansion or a change of class time must not reshuffle
     // the identities, colours or walking phase on the following lanes.
     if(lane>=paths.length)n=192+32*(lane-paths.length)
     for(let i=0;i<path.people;i++,n++){
       if(night&&n%3!==0||run&&day!==1&&n%2)continue
       const jitter=Math.sin(n*13.21)*.26
       const distance=path.speed*t+path.length*(i+.43+jitter)/path.people
       path.at(distance,point)
       if(!seen(point.x,point.z,3))continue
       if(listening){
         const dx=point.x-encounter.x,dz=point.z-encounter.z
         const id=lane*32+i,previous=id===encounter.id
         // Modest hysteresis stops the label bouncing between two walkers.
         const dist=(dx*dx+dz*dz)*(previous?.65:1)
         if(dist<best){
           tag.set(point.x,path.ground+2.96,point.z).project(camera)
           if(tag.z>0&&tag.z<1&&Math.abs(tag.x)<.87&&Math.abs(tag.y)<.72&&inSight(encounter.x,encounter.z,point.x,point.z)){
             best=dist;student=id;labelX=tag.x;labelY=tag.y
           }
         }
       }
       const far=tiny||perspective&&sphere.center.distanceToSquared(eye)>105*105
       draw(far?-n-1:n)
       // Reuse distant silhouettes for up to 125 ms only when the same
       // actors still occupy the same contiguous instance slots.
       if(far&&reuse&&!recolor){
         shade.index++;box.index+=2;ball.index+=bike?4:2
         continue
       }
       face(point.x,point.z,point.a)
       const floor=path.ground
       const phase=distance*(bike?1.13:run?2.35:3.52)+n
       const step=Math.sin(phase),lift=Math.cos(phase)
       const hip=floor+(bike?1.12:run?1.03+.06*step*step:1.02-.1*step*step)
       const top=hip+.84,lean=bike?.31:run?.20:.04
       const hue=run?(n%2?0xd8322a:pale):shirts[(n*5+Math.floor(n/7))%shirts.length]
       const skin=n%3===0?0xd18c58:0xf5bc83
       const pants=n%4===0?0x405b72:ink
       piece(shade,null,.12,floor+.023,.03,1.74,1,bike?3.5:1.11)
       piece(box,hue,0,hip+.38,lean*.5,.78,.95,.58,lean)
       if(far){
         piece(ball,skin,0,top+.31,lean,.75,.84,.72)
         piece(ball,run?sun:ink,0,top+.52,lean-.06,.85,.63,.83)
         piece(box,pants,0,(hip+floor)*.5,0,.52,hip-floor,.32)
         if(bike)for(const a of [-1,1])piece(ball,ink,0,floor+.5,a*.83,.16,1,1)
         continue
       }
       if(!run&&n%3!==0)piece(box,n%2?0x335573:0x84392e,0,hip+.45,lean*.5-.37,.59,.71,.31,lean)
       piece(ball,skin,0,top+.31,lean,.73,.84,.72)
       piece(ball,run?sun:bike?0x337f98:n%3?0x392923:0x624334,0,top+.52,lean-.06,.85,.63,.83)
       if(season===1&&!run)piece(box,n%2?red:sun,0,top-.04,lean,.8,.21,.63)
       if(bike){
         for(const a of [-1,1]){
           piece(wheel,ink,0,floor+.5,a*.83,1,1,1,2*distance)
           beam(sun,floor+.5,a*.83,floor+.49,.02,.109)
           beam(sun,floor+.5,a*.83,floor+1.14,a===1?.71:-.07,.118)
         }
         beam(sun,floor+1.11,.76,floor+1.02,-.14,.12)
         piece(box,ink,0,hip+.35,.77,.92,.11,.11)
       }
       for(const a of [-1,1]){
         const stride=step*a,angle=(run?.98:.55)*stride
         // Pull the planted foot back along the path and lift only the
         // advancing foot. Solve the knee in the local sagittal plane.
         const footZ=bike?.22+.24*stride:(run?.59:.43)*stride
         const footY=floor+(bike?.51+.21*a*lift:.09+Math.max(0,a*lift)*(run?.46:.2)+(run?.25*step**4:0))
         const rise=hip-footY
         const bend=.5*Math.sqrt(Math.max(0,.98**2/(rise*rise+footZ*footZ)-1))
         const kneeZ=footZ*.5+rise*bend
         const kneeY=(footY+hip)/2+footZ*bend
         const side=a*(bike?.23:.185)
         piece(box,pants,side,(kneeY+hip)/2,kneeZ/2,.265,.58,.29,-Math.atan2(kneeZ,hip-kneeY))
         piece(box,run?skin:pants,side,(kneeY+footY)/2,(kneeZ+footZ)/2,.22,.51,.23,Math.atan2(kneeZ-footZ,kneeY-footY))
         piece(box,pale,side,footY,footZ+.064,.26,.15,.38)
         const arm=bike?-.85:angle*.86
         piece(box,hue,a*.45,hip+.36,lean-.29*Math.sin(arm),.21,.63,.25,arm)
         piece(ball,skin,a*.45,hip+.65-.61*Math.cos(arm),lean-.6*Math.sin(arm),.24,.29,.27)
       }
     }
   }
   if(listening)encounter.place(student,labelX,labelY)
   for(const g of groups)if(seen(g.x,g.z,13)){draw(g);atStop(g,t,season)}
   for(const id of plan)if(sites[id]){draw(sites[id]);crane(id,t,night)}
   actors.length=slot
   for(const {mesh,index} of batches){
     mesh.count=index
     if(!index)continue
     upload(mesh.instanceMatrix,index)
     if(recolor&&mesh.instanceColor)upload(mesh.instanceColor,index)
   }
 }
 function upload(attr,n){
   attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize)
   attr.needsUpdate=true
 }
 return {update}
}
