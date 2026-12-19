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
 const spheres=[],keep=new Uint8Array(count)
 const transform=new T.Matrix4()
 if(!geometry.boundingSphere)geometry.computeBoundingSphere()
 for(let i=0;i<count;i++){
   transform.fromArray(matrices,i*16)
   const sphere=geometry.boundingSphere.clone().applyMatrix4(transform)
   // Leave a guard band for motion between visibility updates.
   sphere.radius+=6+Math.min(16,sphere.center.length()*.018)
   spheres.push(sphere)
 }
 let version=-1
 return (frustum,shadow)=>{
   source.visible=shadow
   draw.visible=!shadow
   if(shadow)return
   let changed=version!==source.instanceColor.version
   version=source.instanceColor.version
   for(let i=0;i<count;i++){
     const visible=+frustum.intersectsSphere(spheres[i])
     if(keep[i]!==visible){keep[i]=visible;changed=true}
   }
   if(!changed)return
   let total=0
   for(let i=0;i<count;){
     if(!keep[i]){i++;continue}
     const start=i
     while(i<count&&keep[i])i++
     draw.instanceMatrix.array.set(matrices.subarray(16*start,16*i),16*total)
     draw.instanceColor.array.set(colors.subarray(3*start,3*i),3*total)
     total+=i-start
   }
   draw.count=total
   for(const attr of [draw.instanceMatrix,draw.instanceColor]){
     attr.clearUpdateRanges()
     if(total){attr.addUpdateRange(0,total*attr.itemSize);attr.needsUpdate=true}
   }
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
