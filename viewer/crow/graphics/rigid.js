import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Merge only unanimated siblings. Wheels, steering, the moving handlebar
// and each pickup remain independent physics/pose objects.
export function batchRigid(parent) {
  const buckets = new Map()
  for (const o of parent.children) {
    if (!o.isMesh || o.children.length || o.isSkinnedMesh) continue
    const m = o.material
    if (
      !m.isMeshStandardMaterial ||
      m.vertexColors ||
      m.map ||
      m.transparent ||
      o.geometry.morphAttributes.position
    )
      continue
    const key = [
      m.type,
      m.metalness,
      m.roughness,
      m.clearcoat,
      m.emissive.getHex(),
      m.emissiveIntensity,
      m.side,
      o.castShadow,
      o.receiveShadow,
    ].join(':')
    if (!buckets.has(key)) buckets.set(key, [])
    buckets.get(key).push(o)
  }
  for (const group of buckets.values()) {
    if (group.length < 2) continue
    const gs = group.map((o) => {
      o.updateMatrix()
      const g = o.geometry.clone()
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
      for (const name of Object.keys(g.attributes))
        if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
      g.applyMatrix4(o.matrix)
      const colors = new Float32Array(3 * g.attributes.position.count)
      for (let i = 0; i < colors.length; i += 3) o.material.color.toArray(colors, i)
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
      return g
    })
    const first = group[0],
      mat = first.material.clone()
    mat.vertexColors = true
    mat.color.set(0xffffff)
    const merged = mergeGeometries(gs)
    if (!merged) continue
    const mesh = new T.Mesh(merged, mat)
    mesh.name = '刚体 • ' + group.length
    mesh.castShadow = first.castShadow
    mesh.receiveShadow = first.receiveShadow
    for (const o of group) parent.remove(o)
    parent.add(mesh)
  }
  return parent
}
