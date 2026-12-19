import * as T from 'three'
import library from './droppings.json' with { type: 'json' }
import { rules } from '../rules.js'

// Generated in Blender by art/droppings.py. The meshes use local +Y for
// the trailing end or surface normal. Positions, normals and both pigments
// are shared by the standalone game and the project build.
const V = T.Vector3
const up = new V(0, 1, 0)
const { clamp, smoothstep } = T.MathUtils
const templates = new Map()

function geometry(id) {
  if (templates.has(id)) return templates.get(id)
  const { count, scale, bytes } = library[id]
  const data = Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0))
  const read = new DataView(data.buffer)
  const positions = new Float32Array(count * 3)
  const normals = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const normal = new V()
  for (let i = 0; i < count; i++) {
    const j = 10 * i
    for (let k = 0; k < 3; k++) positions[i * 3 + k] = read.getInt16(j + 2 * k, true) * scale
    normal
      .set(read.getInt8(j + 6), read.getInt8(j + 7), read.getInt8(j + 8))
      .normalize()
      .toArray(normals, i * 3)
    const value = data[j + 9]
    const tone = (value & 127) / 127
    const white = value >= 128
    const tint = white ? 0.83 + 0.25 * tone : 0.54 + 0.83 * tone
    colors[i * 3] = tint * (white ? 0.863 : 0.021)
    colors[i * 3 + 1] = tint * (white ? 0.849 : 0.023)
    colors[i * 3 + 2] = tint * (white ? 0.784 : 0.026)
  }
  const g = new T.BufferGeometry()
  g.name = 'BNU • ' + id
  g.setAttribute('position', new T.BufferAttribute(positions, 3))
  g.setAttribute('normal', new T.BufferAttribute(normals, 3))
  g.setAttribute('color', new T.BufferAttribute(colors, 3))
  g.setIndex(new T.BufferAttribute(new Uint16Array(data.buffer, 10 * count), 1))
  g.computeBoundingSphere()
  templates.set(id, g)
  return g
}

function wetMaterial() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.395, metalness: 0 })
  m.name = '炭黑湿面与乳白流痕'
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `
      #include <roughnessmap_fragment>
      roughnessFactor=mix(.329,.424,smoothstep(.06,.55,vColor.g));
    `,
    )
  }
  return m
}

// Project the silhouette onto the actual cap, hair or canopy once. A local
// height field avoids running thousands of rays during a hit. The mark then
// inherits the joint pose, including the twist during a student's reaction.
function drape(mark, surface, gap) {
  const source = surface.geometry
  const toMark = new T.Matrix4()
  mark.updateWorldMatrix(true, false)
  surface.updateWorldMatrix(true, false)
  toMark.copy(mark.matrixWorld).invert().multiply(surface.matrixWorld)
  const size = 45,
    stride = size + 1,
    unit = 0.52 / size
  const field = new Float32Array(stride * stride).fill(-Infinity)
  const positions = source.getAttribute('position')
  const index = source.index?.array
  const points = new Float32Array(positions.count * 3)
  const p = new V()
  for (let i = 0; i < positions.count; i++) {
    p.fromBufferAttribute(positions, i).applyMatrix4(toMark)
    points[3 * i] = (p.x + 0.26) / unit
    points[3 * i + 1] = p.y
    points[3 * i + 2] = (p.z + 0.26) / unit
  }
  const n = index?.length ?? positions.count
  for (let i = 0; i < n; i += 3) {
    const a = 3 * (index ? index[i] : i),
      b = 3 * (index ? index[i + 1] : i + 1),
      c = 3 * (index ? index[i + 2] : i + 2)
    const x = points[a],
      z = points[a + 2]
    const bx = points[b] - x,
      bz = points[b + 2] - z,
      cx = points[c] - x,
      cz = points[c + 2] - z
    const det = bx * cz - cx * bz
    if (Math.abs(det) < 1e-8) continue
    const x0 = Math.max(0, Math.ceil(x + Math.min(0, bx, cx)))
    const x1 = Math.min(size, Math.floor(x + Math.max(0, bx, cx)))
    const z0 = Math.max(0, Math.ceil(z + Math.min(0, bz, cz)))
    const z1 = Math.min(size, Math.floor(z + Math.max(0, bz, cz)))
    for (let j = z0; j <= z1; j++)
      for (let k = x0; k <= x1; k++) {
        const u = ((k - x) * cz - (j - z) * cx) / det
        const v = ((j - z) * bx - (k - x) * bz) / det
        if (u < -0.0001 || v < -0.0001 || u + v > 1.0001) continue
        const h = (1 - u - v) * points[a + 1] + u * points[b + 1] + v * points[c + 1]
        const slot = j * stride + k
        if (h > field[slot]) field[slot] = h
      }
  }
  const g = mark.geometry.clone()
  const verts = g.getAttribute('position')
  const missing = new Set()
  for (let i = 0; i < verts.count; i++) {
    const x = clamp((verts.getX(i) + 0.26) / unit, 0, size - 0.001)
    const z = clamp((verts.getZ(i) + 0.26) / unit, 0, size - 0.001)
    const a = Math.floor(x),
      b = Math.floor(z),
      slot = b * stride + a
    const u = x - a,
      v = z - b
    const h =
      (1 - v) * ((1 - u) * field[slot] + u * field[slot + 1]) +
      v * ((1 - u) * field[slot + stride] + u * field[slot + stride + 1])
    // A detached bead past the rim must not float in midair.
    if (Number.isFinite(h)) verts.setY(i, verts.getY(i) + h + gap / mark.scale.y)
    else missing.add(i)
  }
  if (missing.size) {
    const keep = [],
      idx = g.index.array
    for (let i = 0; i < idx.length; i += 3) {
      if (!missing.has(idx[i]) && !missing.has(idx[i + 1]) && !missing.has(idx[i + 2]))
        keep.push(idx[i], idx[i + 1], idx[i + 2])
    }
    g.setIndex(keep)
  }
  g.computeVertexNormals()
  g.computeBoundingSphere()
  mark.geometry = g
  mark.userData.conformed = true
}

// For a grazing hit, the gameplay cylinder can be outside a swinging arm
// or a backpack. Use the nearest piece in the current pose, not the head.
function fitSide(mark, hit, angle) {
  const { actor } = hit
  if (!actor.surfaces?.length) return false
  actor.root.updateWorldMatrix(true, true)
  let nearest,
    distance = Infinity
  const point = new V(),
    bounds = new T.Box3()
  for (const part of actor.surfaces) {
    if (!part.visible || !part.parent.visible) continue
    if (!part.geometry.boundingBox) part.geometry.computeBoundingBox()
    bounds.copy(part.geometry.boundingBox).applyMatrix4(part.matrixWorld)
    const d = bounds.distanceToPoint(hit.point)
    if (d < distance) {
      nearest = part
      distance = d
    }
  }
  if (!nearest) return false
  nearest.add(mark)
  const box = nearest.geometry.boundingBox
  const size = box.getSize(new V())
  const normal = hit.normal.clone().transformDirection(new T.Matrix4().copy(nearest.matrixWorld).invert())
  const center = box.getCenter(new V())
  point.copy(hit.point).applyMatrix4(new T.Matrix4().copy(nearest.matrixWorld).invert())
  point.sub(center).clamp(size.clone().multiplyScalar(-0.25), size.clone().multiplyScalar(0.25))
  mark.position.copy(center).add(point)
  mark.quaternion.setFromUnitVectors(up, normal)
  mark.rotateY(angle)
  const span = clamp(Math.min(size.x, size.z) * 1.48, 0.16, 0.43)
  mark.scale.set(span, 0.48, span)
  drape(mark, nearest, 0.002)
  return true
}

function fitActor(mark, hit, angle) {
  const actor = hit.actor
  const umbrella = hit.kind === 'umbrella'
  if (!umbrella && hit.normal && hit.normal.y < 0.5) return fitSide(mark, hit, angle)
  const surface = umbrella ? actor.umbrella?.canopy : actor.crown
  if (!surface) return false
  const parent = surface.parent
  parent.add(mark)
  const anchor = parent.worldToLocal(hit.point.clone())
  if (umbrella) {
    const r = Math.max(1, Math.hypot(anchor.x, anchor.z) / 0.377)
    mark.position.set(anchor.x / r, 0.25, anchor.z / r)
    mark.scale.set(0.83, 0.78, 0.83)
  } else {
    const helmet = actor.ride
    // The gameplay target is wider than the visible head. Keep the splash
    // inside the crown even when the ballistic sweep just catches its edge.
    const x = clamp(anchor.x, -0.014, 0.014)
    const z = clamp(anchor.z, -0.024, 0.004) - 0.013
    mark.position.set(x, helmet ? 0.299 : 0.27, z)
    const span = helmet ? 0.406 : 0.316
    mark.scale.set(span, 0.52, span)
  }
  mark.rotation.y = angle
  drape(mark, surface, umbrella ? 0.0018 : 0.00215)
  return true
}

// A single short-lived instance batch handles all players, including the
// simultaneous releases of the three AI birds. Cosmetic motion is seeded
// separately so it never consumes the simulation's random sequence.
export function droppingModels(scene) {
  const material = wetMaterial()
  const falling = geometry('fall'),
    bead = geometry('bead')
  const prints = [geometry('printA'), geometry('printB')]
  const marks = [],
    expanding = [],
    spray = []
  const splinters = new T.InstancedMesh(bead, material, 17 * 8)
  splinters.instanceMatrix.setUsage(T.DynamicDrawUsage)
  splinters.name = '鸟屎 • 飞溅小滴'
  splinters.frustumCulled = false
  splinters.count = 0
  splinters.visible = false
  scene.add(splinters)
  const temp = new V(),
    rot = new T.Quaternion(),
    matrix = new T.Matrix4()
  let sequence = 0,
    seed = 21575
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296

  function create() {
    const o = new T.Mesh(falling, material)
    o.name = '鸟屎 • 黑白下坠'
    o.receiveShadow = o.castShadow = true
    o.userData.variant = sequence % 2
    o.userData.phase = sequence++ * 2.399963
    const tail = new T.Mesh(bead, material)
    tail.name = '鸟屎 • 尾滴'
    o.add(tail)
    scene.add(o)
    return o
  }

  function pose(shot) {
    const { o, v, p, age } = shot
    const phase = o.userData.phase
    o.position.copy(p)
    temp.set(-0.54 * v.x, 3.35 - Math.min(v.y, 0), -0.54 * v.z).normalize()
    o.quaternion.setFromUnitVectors(up, temp).multiply(rot.setFromAxisAngle(up, phase + age * 0.73))
    const stretch = 1 + Math.min(0.217, 0.014 * v.length()) + 0.048 * Math.sin(age * 25) * Math.exp(-age * 4)
    const r = 1 / Math.sqrt(stretch)
    o.scale.set(r, stretch, r)
    const trail = o.children[0]
    const separation = smoothstep(age, 0.017, 0.31)
    trail.position.set(0.024 + 0.013 * separation, 0.078 + 0.063 * separation, -0.004)
    trail.scale.setScalar(0.58 * smoothstep(age, 0.01, 0.12) * (1 - smoothstep(age, 0.39, 0.69)))
    trail.visible = trail.scale.x > 0.01
  }

  function impact(hit, shot) {
    const normal = hit.normal || up
    const angle = shot.o.userData.phase
    const mark = new T.Mesh(prints[shot.o.userData.variant], material)
    mark.name = '鸟屎 • 黑白溅痕'
    mark.receiveShadow = true
    if (!hit.actor || !fitActor(mark, hit, angle)) {
      scene.add(mark)
      mark.position.copy(hit.point).addScaledVector(normal, 0.00135)
      mark.quaternion.setFromUnitVectors(up, normal)
      const tangent = temp.copy(shot.v).addScaledVector(normal, -shot.v.dot(normal))
      const lateral = tangent.length()
      tangent.applyQuaternion(rot.copy(mark.quaternion).invert())
      mark.rotateY(lateral > 0.9 ? Math.atan2(-tangent.z, tangent.x) : angle)
      if (hit.actor) {
        mark.scale.setScalar(0.44)
        hit.actor.root.attach(mark)
      } else {
        const radius = clamp(0.76 + 0.022 * shot.v.length(), 0.81, 1.12)
        const skew = Math.min(0.45, lateral * 0.027)
        const target = new V(radius * (1 + skew), 1, radius * (1 - 0.54 * skew))
        mark.scale.set(0.18 * target.x, 2.5, 0.18 * target.z)
        expanding.push({ mark, target, t: 0 })
      }
    }
    marks.push(mark)
    if (marks.length > 45) {
      const expired = marks.shift()
      expired.removeFromParent()
      if (expired.userData.conformed) expired.geometry.dispose()
    }
    for (let i = 0; i < 17; i++) {
      if (spray.length === splinters.instanceMatrix.count) spray.shift()
      const a = (i + random() * 0.73) * 2.399963 + angle
      const speed = 0.33 + random() * 0.94
      const v = new V(Math.cos(a) * speed, 0.64 + random() * 1.31, Math.sin(a) * speed)
      v.applyQuaternion(rot.setFromUnitVectors(up, normal))
      spray.push({ p: hit.point.clone(), v, normal, origin: hit.point, age: 0, size: 0.43 + random() * 0.69 })
    }
  }

  function tick(dt) {
    for (let i = expanding.length - 1; i >= 0; i--) {
      const item = expanding[i],
        { mark, target } = item
      const t = Math.min(1, (item.t += dt) / 0.15)
      const r = 1 - 0.82 * (1 - t) ** 3 + 0.044 * Math.sin(t * Math.PI * 2)
      mark.scale.set(r * target.x, 1 + 1.5 * (1 - t) ** 4, r * target.z)
      if (t >= 1) expanding.splice(i, 1)
    }
    if (!spray.length) return
    let count = 0
    for (let i = spray.length - 1; i >= 0; i--) {
      const s = spray[i]
      s.age += dt
      s.v.y -= rules.gravity * dt
      s.p.addScaledVector(s.v, dt)
      if (s.age >= 0.45 || temp.subVectors(s.p, s.origin).dot(s.normal) < -0.004) {
        spray.splice(i, 1)
        continue
      }
      const size = s.size * (1 - smoothstep(s.age, 0.11, 0.45))
      rot.setFromUnitVectors(up, temp.copy(s.v).negate().normalize())
      matrix.compose(s.p, rot, temp.set(size, size * (0.84 + 0.22 * s.v.length()), size))
      splinters.setMatrixAt(count++, matrix)
    }
    splinters.visible = !!count
    splinters.count = count
    if (count) {
      const attr = splinters.instanceMatrix
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, count * 16)
      attr.needsUpdate = true
    }
  }
  function clear() {
    spray.length = 0
    splinters.visible = false
    splinters.count = 0
    for (const { mark, target } of expanding) mark.scale.copy(target)
    expanding.length = 0
  }
  return { create, pose, impact, tick, clear, marks }
}
