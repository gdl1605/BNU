import * as T from 'three'

// Frustum culling the combined bounding sphere of thousands of instances
// retains almost the entire campus. Compact visible matrices per prototype,
// plus a conservative sunward margin so offscreen trees keep casting shadows.
export function viewFilter(world){
  const frustum=new T.Frustum(),vp=new T.Matrix4()
  const last=new T.Vector3(0,1e4,0), rotation=new T.Quaternion()
  const sphere=new T.Sphere()
  let version=-1,zoom=0
  return function cull(camera){
    if(world.version===version&&last.distanceToSquared(camera.position)<.25&&
       Math.abs(rotation.dot(camera.quaternion))>.9997&&zoom===camera.fov)return
    last.copy(camera.position)
    rotation.copy(camera.quaternion)
    zoom=camera.fov
    version=world.version
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),
      T.WebGLCoordinateSystem,camera.reversedDepth)
    for (const part of world.visibleParts){
      for(const mesh of part.meshes){
        const candidates=mesh.candidates
        if(!candidates?.length)continue
        let count=0, shadows=false
        for(const b of candidates){
          sphere.copy(mesh.geometry.boundingSphere).applyMatrix4(b.matrix)
          const pad=part.wood||part.leaf?14:part.car?3.5:2
          sphere.radius+=b.cast?pad:1.45
          if(!frustum.intersectsSphere(sphere))continue
          shadows||=b.cast
          mesh.instanceMatrix.array.set(part.poses.subarray(b.offset,b.offset+16),16*count++)
        }
        mesh.count=count
        mesh.visible=count>0
        mesh.castShadow=shadows
        if(!count)continue
        const attr=mesh.instanceMatrix
        attr.clearUpdateRanges()
        attr.addUpdateRange(0,count*16)
        attr.needsUpdate=true
        // The unfiltered sphere from world.update still bounds this subset.
      }
    }
  }
}

// Preserve the articulated transforms and hit targets. Repeated body parts
// share their original geometry and one RGB instance buffer per shape.
export function crowdBatches({actors,scene,camera}){
  const groups=new Map()
  const people=actors.map(({root})=>{
    const parts=[]
    root.traverse(o=>{
      const cloth=o.userData.dye
      if(!o.isMesh||(!cloth&&(!o.material.isMeshStandardMaterial||o.material.vertexColors||o.material.map)))return
      const g=o.geometry
      const key=cloth?g.uuid:g.type+':'+JSON.stringify(g.parameters)+':'+o.material.side
      let group=groups.get(key)
      if(!group){
        group={g,material:cloth?o.material:o.material.clone(),max:0,label:cloth?o.name:g.type}
        group.material.color.set(0xffffff)
        groups.set(key,group)
      }
      group.max++
      // Keep mesh visibility available to pose, shadow and score code.
      o.layers.set(2)
      parts.push({o,group})
    })
    return {root,parts}
  })
  for (const group of groups.values()){
    const obj=new T.InstancedMesh(group.g,group.material,group.max)
    obj.name='Crowd | '+group.label
    obj.count=0
    obj.frustumCulled=false
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    obj.receiveShadow=true
    group.batch=obj
    scene.add(obj)
  }
  const frustum=new T.Frustum(),vp=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),1.71)
  return ()=>{
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),
      T.WebGLCoordinateSystem,camera.reversedDepth)
    for (const {batch} of groups.values())batch.count=0
    for (const {root,parts} of people) {
      if(!root.visible)continue
      sphere.center.copy(root.position)
      sphere.center.y+=.92
      if(!frustum.intersectsSphere(sphere))continue
      root.updateMatrixWorld()
      for(const {o,group} of parts){
        if(!o.visible||!o.parent.visible)continue
        const batch=group.batch
        batch.setColorAt(batch.count,o.userData.dye||o.material.color)
        batch.setMatrixAt(batch.count++,o.matrixWorld)
      }
    }
    for(const {batch} of groups.values()){
      batch.visible=!!batch.count
      if(batch.count) {
        batch.instanceMatrix.needsUpdate=true
        batch.instanceColor.needsUpdate=true
      }
    }
  }
}

// Tiny interactive objects cast at close range. Grounded items beyond the
// first cascade retain physics while their screws and seams leave the pass.
export function localShadows(game){
  const cache=new WeakMap()
  function set(group,on){
    if(!cache.has(group)){
      const parts=[]
      group.traverse(o=>{if(o.isMesh&&o.castShadow)parts.push(o)})
      cache.set(group,parts)
    }
    for(const mesh of cache.get(group))mesh.castShadow=on
  }
  return ()=>{
    const {b,quality,bag,vehicle}=game
    set(vehicle.root,vehicle.mounted||vehicle.p.distanceToSquared(b.p)<(20*quality)**2)
    for(const i of bag.items){
      if(i===b.held){set(i.o,true);continue}
      set(i.o,!i.timer&&i.p.distanceToSquared(b.p)<((i.fixed?17:10)*quality)**2)
    }
  }
}
