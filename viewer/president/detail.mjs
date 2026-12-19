import * as T from 'three'

// Keep the original batches for collisions, seasonal colour edits and the
// cached shadow pass. Compact only the visible instances, in their draw order.
function subset(world,source){
 const {geometry,material,count}=source
 const draw=new T.InstancedMesh(geometry,material,count)
 draw.visible=false;draw.frustumCulled=false
 draw.receiveShadow=source.receiveShadow
 draw.instanceMatrix.setUsage(T.DynamicDrawUsage)
 draw.instanceColor=new T.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
 world.add(draw)
 const matrices=source.instanceMatrix.array,colors=source.instanceColor.array
 // Group neighbouring instances in their authoring order. Reject a group
 // or accept it as a single span when none of the six planes cut through it.
 const stride=32,groups=[],bounds=new Float64Array(count*4)
 const transform=new T.Matrix4(),sphere=new T.Sphere()
 if(!geometry.boundingSphere)geometry.computeBoundingSphere()
 for(let i=0;i<count;i++){
   if(i%stride===0)groups.push(new T.Box3())
   transform.fromArray(matrices,i*16)
   sphere.copy(geometry.boundingSphere).applyMatrix4(transform)
   sphere.radius+=6+Math.min(16,sphere.center.length()*.018)
   const {x,y,z}=sphere.center,r=sphere.radius,j=i*4
   bounds[j]=x;bounds[j+1]=y;bounds[j+2]=z;bounds[j+3]=r
   const {min,max}=groups[groups.length-1]
   min.x=Math.min(min.x,x-r);min.y=Math.min(min.y,y-r);min.z=Math.min(min.z,z-r)
   max.x=Math.max(max.x,x+r);max.y=Math.max(max.y,y+r);max.z=Math.max(max.z,z+r)
 }
 let spans=new Uint32Array(count+2),previous=new Uint32Array(count+2)
 let used=0,last=0,version=-1
 function append(start,end){
   if(used&&spans[used-1]===start)spans[used-1]=end
   else{spans[used++]=start;spans[used++]=end}
 }
 function dirty(attr,from,total){
   if(from>=total)return
   // A second camera update may run before an earlier upload has reached GL.
   let offset=from*attr.itemSize
   if(attr.updateRanges.length)offset=Math.min(offset,attr.updateRanges[0].start)
   attr.clearUpdateRanges()
   attr.addUpdateRange(offset,total*attr.itemSize-offset)
   attr.needsUpdate=true
 }
 return (frustum,shadow)=>{
   source.visible=shadow
   draw.visible=!shadow
   if(shadow)return
   const planes=frustum.planes
   used=0
   group:for(let k=0;k<groups.length;k++){
     const {min,max}=groups[k]
     let mask=0
     for(let j=0;j<6;j++){
       const {normal:n,constant:d}=planes[j]
       if(n.x*(n.x<0?min.x:max.x)+n.y*(n.y<0?min.y:max.y)+n.z*(n.z<0?min.z:max.z)+d<0)continue group
       if(n.x*(n.x<0?max.x:min.x)+n.y*(n.y<0?max.y:min.y)+n.z*(n.z<0?max.z:min.z)+d<0)mask|=1<<j
     }
     const start=k*stride,end=Math.min(count,start+stride)
     if(!mask){append(start,end);continue}
     item:for(let i=start;i<end;i++){
       const q=i*4
       for(let bits=mask;bits;bits&=bits-1){
         const {normal:n,constant:d}=planes[31-Math.clz32(bits&-bits)]
         if(n.x*bounds[q]+n.y*bounds[q+1]+n.z*bounds[q+2]+d < -bounds[q+3])continue item
       }
       append(i,i+1)
     }
   }
   // Reuse the complete unchanged prefix, including its GPU buffers.
   const recolor=version!==source.instanceColor.version
   version=source.instanceColor.version
   let total=0,from=count
   for(let j=0;j<used;j+=2){
     const a=spans[j],b=spans[j+1]
     if(from===count&&(j>=last||previous[j]!==a||previous[j+1]!==b))from=total
     if(from<count)draw.instanceMatrix.array.set(matrices.subarray(a*16,b*16),total*16)
     if(recolor||from<count)draw.instanceColor.array.set(colors.subarray(a*3,b*3),total*3)
     total+=b-a
   }
   draw.count=total
   dirty(draw.instanceMatrix,from,total)
   dirty(draw.instanceColor,recolor?0:from,total)
   last=used
   const tmp=previous;previous=spans;spans=tmp
 }
}

export function visibility(world){
 const scenery=world.userData.scenery
 const batches=Object.values(scenery).filter(m=>m.isInstancedMesh&&m.count>=100).map(m=>subset(world,m))
 const matrix=new T.Matrix4(),frustum=new T.Frustum()
 const pos=new T.Vector3(),rotation=new T.Quaternion(),projection=new T.Matrix4()
 let last,season=-1,shadowPass=false
 return (lens,width,index,shadow)=>{
   matrix.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)
   frustum.setFromProjectionMatrix(matrix)
   const ortho=lens.isOrthographicCamera
   const scale=ortho?width/(lens.right-lens.left):0
   for(const mesh of scenery.landmarks){
     const {near,far,bounds}=mesh.userData.detail
     mesh.visible=shadow||frustum.intersectsBox(bounds)
     if(!mesh.visible)continue
     const close=mesh.geometry.index===near
     // Hysteresis prevents a change on every step near a distance boundary.
     const fine=ortho?scale>(close?5.5:6.2):bounds.distanceToPoint(lens.position)<(close?67:57)
     mesh.geometry.setIndex(fine?near:far)
   }
   if(last!==lens||shadowPass!==shadow||index!==season||pos.distanceToSquared(lens.position)>4||
      Math.abs(rotation.dot(lens.quaternion))<.999987||!projection.equals(lens.projectionMatrix)){
     last=lens;shadowPass=shadow;season=index
     pos.copy(lens.position);rotation.copy(lens.quaternion);projection.copy(lens.projectionMatrix)
     for(const refresh of batches)refresh(frustum,shadow)
   }
   return frustum
 }
}

// Sample only continuous input. Ignore modal dialogs, idle animation throttling,
// background tabs and the long frame after allocating a new drawing buffer.
export function resolution(change){
 let slow=0,fast=0,previous=0,factor=1,until=0,idle=0
 return (now,active)=>{
   if(active)idle=0
   else{
     if(!idle)idle=now
     if(factor<1&&now-idle>1500){factor=1;change(1)}
   }
   const dt=now-previous
   previous=active?now:0
   if(!active||now<until||dt>170){slow=fast=0;return}
   slow=dt>37?slow+1:Math.max(0,slow-2)
   fast=dt<24?fast+1:Math.max(0,fast-1)
   const next=slow>=16?Math.max(.8,factor-.1):fast>=95?Math.min(1,factor+.1):factor
   if(next!==factor){factor=next;change(factor);until=now+1700;slow=fast=0}
 }
}
