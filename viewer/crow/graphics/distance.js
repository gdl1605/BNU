import * as T from 'three'

// Preserve every feather, both endpoints, the shaft, UVs, normal maps and
// the wardrobe's full geometry. Reindex only the dense 7 by 5 contour meshes
// in reduced-resolution play. Wings, feet, rig and all clothing stay intact.
export function flightDetail(model) {
  const pieces = []
  model.root.traverse((o) => {
    if (!o.isMesh || !['头部短羽', '胸颈蓑羽'].includes(o.name)) return
    const full = o.geometry,
      count = full.attributes.position.count
    if (count % 35 || full.index.count * 35 !== count * 144 || full.morphAttributes.position) return
    function level(rows) {
      const g = new T.BufferGeometry()
      for (const [k, a] of Object.entries(full.attributes)) g.setAttribute(k, a)
      const ix = []
      for (let start = 0; start < count; start += 35)
        for (let j = 1; j < rows.length; j++) {
          for (const c of [0, 2]) {
            const a = start + 5 * rows[j - 1] + c,
              b = start + 5 * rows[j] + c
            ix.push(a, a + 2, b + 2, a, b + 2, b)
          }
        }
      g.setIndex(ix)
      return g
    }
    pieces.push({ o, full, mid: level([0, 1, 2, 3, 4, 5, 6]), low: level([0, 2, 4, 5, 6]) })
  })
  let previous
  return (q) => {
    const key = q >= 0.9 ? 'full' : q >= 0.7 ? 'mid' : 'low'
    if (key === previous) return
    for (const item of pieces) item.o.geometry = item[key]
    previous = key
  }
}

// 48 m bins for repeated canopies and façade fittings. Lists are reused
// during the flight. The simulation's collision candidates use the same bins.
export function partition(part) {
  if (part.instances.length < 272) return
  const buckets = new Map()
  const code = (x, z) => x * 1024 + z
  for (const body of part.instances) {
    const key = code(Math.floor(body.pos.x / 48), Math.floor(body.pos.z / 48))
    if (!buckets.has(key)) buckets.set(key, [])
    buckets.get(key).push(body)
  }
  const selection = []
  let previous
  part.nearby = (p, far) => {
    const x0 = Math.floor((p.x - far) / 48),
      x1 = Math.floor((p.x + far) / 48)
    const z0 = Math.floor((p.z - far) / 48),
      z1 = Math.floor((p.z + far) / 48)
    const key = code(x0, z0) * 65536 + code(x1, z1)
    if (key === previous) return selection
    previous = key
    selection.length = 0
    for (let x = x0; x <= x1; x++)
      for (let z = z0; z <= z1; z++) {
        const list = buckets.get(code(x, z))
        if (list) for (const body of list) selection.push(body)
      }
    return selection
  }
}

// Frustum culling the combined bounding sphere of thousands of instances
// retains almost the entire campus. Compact visible matrices per prototype,
// plus a conservative sunward margin so offscreen trees keep casting shadows.
export function viewFilter(world) {
  const frustum = new T.Frustum(),
    vp = new T.Matrix4()
  const last = new T.Vector3(0, 1e4, 0),
    rotation = new T.Quaternion()
  const sphere = new T.Sphere(),
    matrix = new T.Matrix4()
  const box = new T.Box3(),
    extra = []
  // Instance poses for buildings, trees and street furniture are immutable.
  // Track the exact order, without a position hash or floating-point tolerance.
  let changed = false
  function copyTo(mesh, part, b, i) {
    if (mesh.liveIds && mesh.liveIds[i] === b.offset) return
    if (mesh.liveIds) mesh.liveIds[i] = b.offset
    mesh.instanceMatrix.array.set(part.poses.subarray(b.offset, b.offset + 16), 16 * i)
    changed = true
  }
  let version = -1,
    zoom = 0,
    aspect = 0
  return function cull(camera) {
    if (
      world.version === version &&
      last.distanceToSquared(camera.position) < 0.16 &&
      Math.abs(rotation.dot(camera.quaternion)) > 0.99997 &&
      zoom === camera.fov &&
      aspect === camera.aspect
    )
      return
    last.copy(camera.position)
    rotation.copy(camera.quaternion)
    zoom = camera.fov
    aspect = camera.aspect
    version = world.version
    frustum.setFromProjectionMatrix(
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      T.WebGLCoordinateSystem,
      camera.reversedDepth,
    )
    // Bounding spheres of long walls extend across the street. Test the
    // actual axis-aligned bounds, then sweep the shadow footprint sunward.
    for (const part of world.tiles) {
      const mesh = part.meshes[part.level]
      box.copy(mesh.geometry.boundingBox).expandByScalar(0.6 + 0.018 * part.distance)
      const visible = frustum.intersectsBox(box)
      let cast = part.shadowActive
      if (!visible && cast) {
        const height = Math.max(0.01, box.max.y)
        box.max.x += height * 0.78
        box.min.z -= height * 0.453
        box.min.y = Math.min(0, box.min.y)
        cast = frustum.intersectsBox(box)
      }
      mesh.layers.set(visible ? 0 : 1)
      mesh.visible = visible || cast
      mesh.castShadow = cast
      if (part.depth) part.depth.visible = visible && part.depthActive
    }
    for (const part of world.visibleParts) {
      for (const mesh of part.meshes) {
        const candidates = mesh.candidates
        if (!candidates?.length) continue
        let count = 0
        changed = false
        if (world.deferBatches) mesh.liveIds ??= []
        extra.length = 0
        for (const b of candidates) {
          sphere
            .copy(mesh.geometry.boundingSphere)
            .applyMatrix4(b.matrix || matrix.fromArray(part.poses, b.offset))
          sphere.radius += 0.62 + 0.017 * camera.position.distanceTo(sphere.center)
          if (!frustum.intersectsSphere(sphere)) {
            if (!b.cast) continue
            const h = Math.max(0.07, sphere.center.y + sphere.radius)
            sphere.center.x += 0.39 * h
            sphere.center.z -= 0.2265 * h
            sphere.center.y -= 0.5 * h
            sphere.radius += 0.68 * h
            if (!frustum.intersectsSphere(sphere)) continue
          }
          if (b.cast) copyTo(mesh, part, b, count++)
          else extra.push(b)
        }
        mesh.casterCount = count
        mesh.castShadow = count > 0
        for (const b of extra) copyTo(mesh, part, b, count++)
        mesh.count = count
        mesh.visible = count > 0
        if (mesh.liveIds) mesh.liveIds.length = count
        if (!count || !changed) continue
        const attr = mesh.instanceMatrix
        attr.clearUpdateRanges()
        attr.addUpdateRange(0, count * 16)
        attr.needsUpdate = true
        if (world.deferBatches) mesh.computeBoundingSphere()
      }
    }
  }
}

// Updating a buffer still consumed by the last GPU frame forces ANGLE to
// stall on integrated graphics. Rotate fixed-size buffers together, without
// allocating or dropping an animation sample during play.
export function motionBuffers(mesh, withColor = false) {
  const max = mesh.instanceMatrix.count
  const matrix = [mesh.instanceMatrix, mesh.instanceMatrix.clone(), mesh.instanceMatrix.clone()]
  const colors = withColor
    ? matrix.map(() => new T.InstancedBufferAttribute(new Float32Array(max * 3), 3))
    : null
  for (const a of [...matrix, ...(colors || [])]) a.setUsage(T.StreamDrawUsage)
  let index = 0
  return () => {
    mesh.instanceMatrix = matrix[index]
    if (colors) mesh.instanceColor = colors[index]
    index = (index + 1) % matrix.length
    mesh.count = 0
  }
}

// Preserve the articulated transforms and hit targets. Repeated body parts
// share their original geometry and one RGB instance buffer per shape.
export function crowdBatches({ actors, scene, camera }) {
  const groups = new Map()
  const people = actors.map(({ root }) => {
    const parts = []
    root.traverse((o) => {
      const cloth = o.userData.dye
      if (
        !o.isMesh ||
        (!cloth && (!o.material.isMeshStandardMaterial || o.material.vertexColors || o.material.map))
      )
        return
      const g = o.geometry
      const key = cloth ? g.uuid : g.type + ':' + JSON.stringify(g.parameters) + ':' + o.material.side
      let group = groups.get(key)
      if (!group) {
        group = {
          g,
          material: cloth ? o.material : o.material.clone(),
          max: 0,
          label: cloth ? o.name : g.type,
        }
        group.material.color.set(0xffffff)
        groups.set(key, group)
      }
      group.max++
      // Keep mesh visibility available to pose, shadow and score code.
      o.layers.set(2)
      parts.push({ o, group })
    })
    return { root, parts }
  })
  for (const group of groups.values()) {
    const obj = new T.InstancedMesh(group.g, group.material, group.max)
    obj.name = 'Crowd | ' + group.label
    obj.count = 0
    obj.frustumCulled = false
    group.begin = motionBuffers(obj, true)
    obj.receiveShadow = true
    group.batch = obj
    scene.add(obj)
  }
  const frustum = new T.Frustum(),
    vp = new T.Matrix4(),
    sphere = new T.Sphere(new T.Vector3(), 1.71)
  return () => {
    frustum.setFromProjectionMatrix(
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      T.WebGLCoordinateSystem,
      camera.reversedDepth,
    )
    for (const group of groups.values()) group.begin()
    for (const { root, parts } of people) {
      if (!root.visible) continue
      sphere.center.copy(root.position)
      sphere.center.y += 0.92
      if (!frustum.intersectsSphere(sphere)) continue
      root.updateMatrixWorld()
      for (const { o, group } of parts) {
        if (!o.visible || !o.parent.visible) continue
        const batch = group.batch
        batch.setColorAt(batch.count, o.userData.dye || o.material.color)
        batch.setMatrixAt(batch.count++, o.matrixWorld)
      }
    }
    for (const { batch } of groups.values()) {
      batch.visible = !!batch.count
      if (batch.count) {
        batch.instanceMatrix.needsUpdate = true
        batch.instanceColor.needsUpdate = true
      }
    }
  }
}

// Tiny interactive objects cast at close range. Grounded items beyond the
// first cascade retain physics while their screws and seams leave the pass.
export function localShadows(game) {
  const cache = new WeakMap()
  function set(group, on) {
    if (!cache.has(group)) {
      const parts = []
      group.traverse((o) => {
        if (o.isMesh && o.castShadow) parts.push(o)
      })
      cache.set(group, parts)
    }
    for (const mesh of cache.get(group)) mesh.castShadow = on
  }
  return () => {
    const { b, quality, bag, vehicle } = game
    set(vehicle.root, vehicle.mounted || vehicle.p.distanceToSquared(b.p) < (20 * quality) ** 2)
    for (const i of bag.items) {
      if (i === b.held) {
        set(i.o, true)
        continue
      }
      set(i.o, !i.timer && i.p.distanceToSquared(b.p) < ((i.fixed ? 17 : 10) * quality) ** 2)
    }
  }
}
