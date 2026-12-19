import * as T from 'three'
import { isGlass } from './surface.js'

// An early depth-only pass reuses the rendered vertices (including exact
// cut-outs). No coarse boxes occlude doors, sky wells or windows. At long
// distance it is cheaper to draw the existing simplified tile directly.
export function occluder(part, scene, depth) {
  const { g, layer, ends } = part
  if (
    !depth ||
    part.poses ||
    !ends.length ||
    part.detail ||
    part.medallion ||
    ![
      'square',
      'roads',
      'ground',
      'hall',
      'library',
      'district',
      'homes',
      'academy',
      'north',
      'south',
      'court',
      'stadium',
      'science',
    ].includes(layer)
  )
    return
  const va = g.attributes.position,
    type = g.attributes.surface,
    index = g.index.array
  if (g.boundingSphere.radius < 7 || ends[0] < 6 || /旗绸|花池|坐凳/.test(part.name)) return
  const ids = []
  const a = new T.Vector3(),
    b = a.clone(),
    c = a.clone()
  for (let i = 0; i < ends[0]; i += 3) {
    if (isGlass(type.getX(index[i]) & 31)) continue
    a.fromBufferAttribute(va, index[i])
    b.fromBufferAttribute(va, index[i + 1]).sub(a)
    c.fromBufferAttribute(va, index[i + 2]).sub(a)
    if (b.cross(c).lengthSq() < 1.44) continue
    ids.push(index[i], index[i + 1], index[i + 2])
  }
  if (!ids.length) return
  const clip = new T.BufferGeometry()
  clip.setAttribute('position', va)
  clip.setIndex(ids)
  clip.boundingSphere = g.boundingSphere
  const mesh = new T.Mesh(clip, depth)
  mesh.matrixAutoUpdate = false
  mesh.name = '深度 • ' + part.name
  mesh.visible = false
  mesh.renderOrder = -60
  scene.add(mesh)
  return mesh
}

// Only the massive, opaque parts of the front building are blockers.
// A tile has to project completely behind the same interior rectangle.
// Windows, the central recess, truss opening and outside stairways stay open.
const walls = [
  [2, -141, -42.9, 42.9, 0.6, 28.7],
  [0, -38.4, -144, -98, 0.8, 28.4],
  [0, 38.4, -144, -98, 0.8, 28.4],
]
export function behindHall(camera, box) {
  for (const [axis, plane, lo, hi, floor, roof] of walls) {
    const z = axis ? camera.z : camera.x,
      x = axis ? camera.x : camera.z
    const a = axis ? box.min.z : box.min.x,
      b = axis ? box.max.z : box.max.x
    if ((z < plane ? a <= plane : b >= plane) || Math.abs(z - plane) < 1) continue
    const min = axis ? box.min.x : box.min.z,
      max = axis ? box.max.x : box.max.z
    let inside = true
    for (const edge of [a, b]) {
      const f = (plane - z) / (edge - z)
      if (
        x + (min - x) * f <= lo ||
        x + (max - x) * f >= hi ||
        camera.y + (box.min.y - camera.y) * f <= floor ||
        camera.y + (box.max.y - camera.y) * f >= roof
      ) {
        inside = false
        break
      }
    }
    if (inside) return true
  }
  return false
}
