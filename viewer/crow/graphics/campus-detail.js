import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { surface } from './surface.js'

function generator(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

// Fit returns and blinds to the front elevation's glazing triangles. Two triangles
// share each pane, so retain a single, stable record for each physical opening.
export function frontPanes(parts) {
  const g = parts.find((p) => p.layer === 'hall' && p.name.includes('前主楼 · 南 / 墙身'))?.g
  if (!g) return []
  const { position: p, surface: finish } = g.attributes,
    ix = g.index.array
  const found = new Map()
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i],
      b = ix[i + 1],
      c = ix[i + 2]
    if ((finish.getX(a) & 31) !== surface.glass || Math.abs(p.getZ(a) + 128.178) > 0.035) continue
    const left = Math.min(p.getX(a), p.getX(b), p.getX(c)),
      right = Math.max(p.getX(a), p.getX(b), p.getX(c))
    const down = Math.min(p.getY(a), p.getY(b), p.getY(c)),
      up = Math.max(p.getY(a), p.getY(b), p.getY(c))
    const w = right - left,
      h = up - down
    if (w < 0.62 || w > 1.21 || h < 1.5 || h > 3.35) continue
    const x = (left + right) / 2
    found.set(x.toFixed(2) + '/' + down.toFixed(2), { x, w, h, up, down, z: -128.178 })
  }
  return [...found.values()].sort((a, b) => a.up - b.up || a.x - b.x)
}

// Locate the pad from the real slab top. Cable posts occupy the same source mesh.
export function lampPads(parts) {
  const g = parts.find((p) => p.layer === 'street' && p.name.includes('投光灯'))?.g
  if (!g) return []
  const p = g.attributes.position,
    ix = g.index.array,
    pads = new Map()
  for (let i = 0; i < ix.length; i += 3) {
    const tri = [ix[i], ix[i + 1], ix[i + 2]]
    if (!tri.every((j) => Math.abs(p.getY(j) - 0.209) < 0.002)) continue
    const xs = tri.map((j) => p.getX(j)),
      zs = tri.map((j) => p.getZ(j))
    const x0 = Math.min(...xs),
      z0 = Math.min(...zs),
      x1 = Math.max(...xs),
      z1 = Math.max(...zs)
    if (Math.abs(x1 - x0 - 0.34) > 0.003 || Math.abs(z1 - z0 - 0.27) > 0.003) continue
    pads.set(x0 + '/' + z0, new T.Vector3((x0 + x1) / 2, 0, (z0 + z1) / 2))
  }
  return [...pads.values()]
}

function geometryKit() {
  const pieces = []
  function add(g, colour, x, y, z, rx = 0, ry = 0, rz = 0) {
    const c = new T.Color(colour)
    const rgb = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb, i)
    g.setAttribute('color', new T.BufferAttribute(rgb, 3))
    g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z)
    pieces.push(g)
  }
  return {
    add,
    box: (w, h, d, ...rest) => add(new T.BoxGeometry(w, h, d), ...rest),
    finish() {
      const result = mergeGeometries(pieces, false)
      for (const g of pieces) g.dispose()
      return result
    },
  }
}

function glassDetails(panes) {
  if (!panes.length) return
  const kit = geometryKit()
  const random = generator(11884)
  const bays = new Map()
  for (const pane of panes) {
    const { x, w, h, up, down, z } = pane
    const bay = Math.round((Math.abs(x) - 1.9) / 4.01)
    const key = [Math.sign(x), bay, Math.round(up)].join('/')
    if (!bays.has(key))
      bays.set(key, { lower: random() < 0.48 ? 0 : 0.17 + 0.57 * random(), warm: random() > 0.42 })
    const { lower, warm } = bays.get(key)
    // Dark sash gaskets, sill caps and tiny opening handles.
    kit.box(w - 0.024, 0.028, 0.07, 0x4b504e, x, down + 0.022, z + 0.025)
    kit.box(w - 0.018, 0.028, 0.085, 0x323e40, x, up - 0.03, z + 0.038)
    const side = x > 0 ? -1 : 1
    const handle = x + side * (w * 0.5 - 0.047)
    kit.box(0.031, 0.17, 0.036, 0x898881, handle, down + 0.48 * h, z + 0.04)
    kit.box(0.024, 0.135, 0.032, 0xbdbab0, handle, down + 0.48 * h - 0.012, z + 0.068)
    if (!lower) continue
    const reach = h * lower
    for (let i = 0; i < Math.floor(reach / 0.079); i++) {
      kit.box(w - 0.032, 0.014, 0.076, warm ? 0xc7bca2 : 0x92a6a4, x, up - 0.063 - i * 0.079, z - 0.099, 0.58)
    }
    kit.box(w - 0.02, 0.034, 0.036, 0x696e68, x, up - reach, z - 0.1)
    for (const sign of [-1, 1])
      kit.box(0.009, reach, 0.01, 0xb1a993, x + sign * w * 0.31, up - reach * 0.5, z - 0.058)
  }
  // Edge binding on the existing red carpet. Leave the entrance threshold clear.
  for (const sign of [-1, 1]) {
    for (const [gap, width, tint] of [
      [0.04, 0.055, 0x57292a],
      [0.16, 0.018, 0xb49869],
      [0.2, 0.012, 0xc3a36d],
    ]) {
      kit.box(width, 0.008, 6.0 - 2 * gap, tint, (2.45 - gap) * sign, 0.355, -130.142)
      kit.box(4.9 - 2 * gap, 0.008, width, tint, 0, 0.355, -130.142 + (3.0 - gap) * sign)
    }
    // Satin door fittings set on the two flat glass walls next to the turnstile.
    for (const low of [1.37, 1.49]) {
      kit.box(4.33, 0.022, 0.009, 0xc2ccb9, sign * 4.84, low, -135.768)
    }
    for (let i = 0; i < 26; i++) {
      kit.box(0.081, 0.045, 0.009, 0x94aa9d, sign * (2.78 + i * 0.164), 1.43, -135.767)
    }
    for (const x of [4.741, 4.918]) {
      kit.add(new T.CylinderGeometry(0.019, 0.019, 0.88, 10), 0xa2926b, x * sign, 1.48, -135.682)
      for (const y of [1.12, 1.84])
        kit.add(new T.CylinderGeometry(0.017, 0.017, 0.105, 10), 0x8b846d, x * sign, y, -135.732, Math.PI / 2)
    }
  }
  return kit.finish()
}

// Rim centres from the existing ten entrance planters. Each blade has a
// curved midrib and folded edge strips so it keeps its profile across views.
function lobbyPlanting() {
  const pos = [],
    rgb = [],
    ix = [],
    random = generator(4139)
  const pots = [
    [9.18, -126.558, -126.708],
    [15.44, -126.633, -126.568],
    [19.78, -126.705, -126.735],
    [23.92, -126.756, -126.706],
    [28.13, -126.607, -126.622],
  ]
  for (const [cx, west, east] of pots)
    for (const sign of [-1, 1]) {
      const x = cx * sign,
        z = sign < 0 ? west : east
      for (let j = 0; j < 36; j++) {
        const base = pos.length / 3,
          angle = j * 2.39996 + random() * 0.63
        const dx = Math.cos(angle),
          dz = Math.sin(angle)
        const core = j < 15
        const height = core ? 0.42 + random() * 0.34 : 0.19 + random() * 0.21
        const reach = (core ? 0.26 : 0.38) + random() * 0.23
        const width = 0.024 + random() * 0.05
        const tint = new T.Color().setHSL(
          0.216 + random() * 0.092,
          0.34 + random() * 0.22,
          0.23 + random() * 0.115,
        )
        for (let row = 0; row <= 7; row++) {
          const t = row / 7
          const radius = 0.063 + reach * (0.29 * t + 0.71 * t * t)
          const y = 0.533 + height * (1.12 * t + Math.sin(t * Math.PI) * 0.63) - (core ? 0.06 : 0.24) * t * t
          for (let col = -1; col <= 1; col++) {
            const spread = width * col * (0.04 + 0.96 * Math.sin(t * Math.PI) ** 0.73)
            pos.push(
              x + dx * radius - dz * spread,
              y - Math.abs(spread) * 0.53 + col * 0.032 * t * t,
              z + dz * radius + dx * spread,
            )
            const light = (col === 0 ? 1.28 : col > 0 ? 0.81 : 1) * (0.29 + 0.64 * Math.sin(t * 1.94))
            rgb.push(tint.r * light, tint.g * light, tint.b * light)
          }
          if (row)
            for (let j = 0; j < 2; j++) {
              const i = base + (row - 1) * 3 + j
              ix.push(i, i + 1, i + 3, i + 3, i + 1, i + 4)
            }
        }
      }
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}

// Bent metal cradle, pivot fasteners, reflector cups and heat sink for each
// existing lawn projector. Local Y follows the tilted face of the housing.
function fixture() {
  const kit = geometryKit()
  const steel = 0x424d4b
  kit.box(0.262, 0.016, 0.178, steel, 0, 0.215, 0)
  for (const dir of [-1, 1]) {
    kit.box(0.016, 0.152, 0.053, steel, dir * 0.221, 0.309, 0)
    kit.box(0.13, 0.022, 0.053, steel, dir * 0.165, 0.237, 0)
    kit.add(
      new T.CylinderGeometry(0.031, 0.031, 0.044, 10),
      0x828a84,
      dir * 0.219,
      0.375,
      0,
      0,
      0,
      Math.PI / 2,
    )
    for (const side of [-1, 1])
      kit.add(new T.CylinderGeometry(0.012, 0.014, 0.015, 6), 0xa7aaa2, dir * 0.103, 0.23, side * 0.064)
  }
  const tilt = Math.PI * 0.15
  function point(y, z) {
    return [0.342 + y * Math.cos(tilt) - z * Math.sin(tilt), 0.063 + y * Math.sin(tilt) + z * Math.cos(tilt)]
  }
  for (let j = -4; j <= 4; j++) kit.box(0.008, 0.19, 0.058, steel, j * 0.041, ...point(0.001, -0.171), tilt)
  for (let j = -1; j <= 1; j++)
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.048
      kit.add(
        new T.CylinderGeometry(0.019, 0.021, 0.006, 8),
        0x96aaab,
        x,
        ...point(j * 0.052, 0.012),
        tilt + Math.PI / 2,
      )
      kit.add(
        new T.CylinderGeometry(0.01, 0.012, 0.007, 7),
        0xeee1b8,
        x,
        ...point(j * 0.052, 0.017),
        tilt + Math.PI / 2,
      )
    }
  for (const sign of [-1, 1]) kit.box(0.395, 0.009, 0.055, 0x303b39, 0, ...point(0.105 * sign, 0.023), tilt)
  return kit.finish()
}

function fronds() {
  const random = generator(75234),
    pos = [],
    colours = [],
    indices = []
  // Narrow, curved blades folded along the midrib, with separate lit and shadow sides.
  for (let j = 0; j < 24; j++) {
    const angle = j * 2.39996 + random() * 0.55,
      x = Math.cos(angle),
      z = Math.sin(angle)
    const w = 0.009 + random() * 0.015
    const reach = 0.14 + random() * 0.24,
      height = 0.12 + random() * 0.18
    const tint = new T.Color().setHSL(0.18 + random() * 0.087, 0.31 + random() * 0.28, 0.22 + random() * 0.13)
    const base = pos.length / 3
    for (let row = 0; row <= 4; row++) {
      const t = row * 0.25,
        radius = 0.018 + reach * t ** 1.68
      const y = height * (1.28 * t + Math.sin(t * Math.PI) * 0.46) - 0.013
      for (let side = -1; side <= 1; side++) {
        const dx = side * w * (0.26 + 0.74 * Math.sin(Math.PI * t)) * (row === 4 ? 0.05 : 1)
        pos.push(x * radius - z * dx, y - Math.abs(dx) * 0.39, z * radius + x * dx)
        const light = (side === 0 ? 1.19 : side > 0 ? 0.82 : 0.99) * (0.22 + t * 0.91)
        colours.push(tint.r * light, tint.g * light, tint.b * light * 0.85)
      }
      if (row)
        for (let k = 0; k < 2; k++) {
          const a = base + (row - 1) * 3 + k
          indices.push(a, a + 3, a + 1, a + 1, a + 3, a + 4)
        }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function underTrees(parts) {
  const result = [],
    rng = generator(31371)
  for (const part of parts) {
    if (!part.poses || !part.wood || !/(pine|cedar|maple|broad|cypress)/.test(part.name)) continue
    for (const { pos } of part.instances) {
      if (Math.abs(pos.x) > 56 || pos.z < -87 || pos.z > 38 || Math.abs(pos.y - 0.04) > 0.009) continue
      const bearing = rng() * Math.PI * 2
      const count = Math.floor(11 + rng() * 11)
      for (let j = 0; j < count; j++) {
        const theta = bearing + (0.31 + j * 0.3) * (0.77 + 0.27 * rng())
        const offset = 0.54 + rng() * 0.42
        const x = pos.x + Math.cos(theta) * offset,
          z = pos.z + Math.sin(theta) * offset
        const size = 0.47 + 0.59 * rng()
        const matrix = new T.Matrix4()
          .makeRotationY(rng() * 6.28)
          .scale(new T.Vector3(size, size * (0.61 + rng() * 0.42), size))
        matrix.setPosition(x, pos.y - 0.006, z)
        result.push({ x, y: pos.y, z, matrix })
      }
    }
  }
  return result
}

export function campusDetail(world) {
  const seed = underTrees(world.parts)
  const lamps = lampPads(world.parts)
  const glass = glassDetails(frontPanes(world.parts))
  const metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.53, metalness: 0.29 })
  const windowMesh = glass && new T.Mesh(glass, metal)
  if (windowMesh) {
    windowMesh.name = '前主楼 · 内百叶、窗台收口与执手'
    windowMesh.receiveShadow = true
    world.scene.add(windowMesh)
  }
  const plant = new T.InstancedMesh(
    fronds(),
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
    Math.max(1, seed.length),
  )
  const lobby = new T.Mesh(lobbyPlanting(), plant.material)
  lobby.name = '前主楼 · 门厅盆栽下层叶片'
  lobby.receiveShadow = true
  world.scene.add(lobby)
  plant.name = '京师广场 · 树下麦冬'
  const lights = new T.InstancedMesh(fixture(), metal, Math.max(1, lamps.length))
  lights.name = '京师广场 · 投光灯透镜与支架'
  for (const mesh of [plant, lights]) {
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    world.scene.add(mesh)
  }
  const identity = new T.Matrix4()
  return (p, q) => {
    if (windowMesh) windowMesh.visible = Math.abs(p.x) < 63 && p.z < -54 && p.z > -142 && p.y < 59
    lobby.visible = Math.abs(p.x) < 48 && p.z < -81 && p.z > -135 && p.y < 28
    plant.count = lights.count = 0
    const reach = 10 + q * 14
    for (const item of seed) {
      const d2 = (item.x - p.x) ** 2 + (item.z - p.z) ** 2 + (item.y - p.y) ** 2
      if (d2 > reach * reach) continue
      identity.copy(item.matrix)
      identity.elements[5] *= 1 - T.MathUtils.smoothstep(d2, 0.56 * reach * reach, reach * reach)
      plant.setMatrixAt(plant.count++, identity)
    }
    for (const lamp of lamps)
      if (lamp.distanceToSquared(p) < (9 + 9 * q) ** 2)
        lights.setMatrixAt(lights.count++, identity.makeTranslation(lamp.x, 0, lamp.z))
    for (const mesh of [plant, lights]) {
      mesh.visible = mesh.count > 0
      if (mesh.count) {
        mesh.instanceMatrix.clearUpdateRanges()
        mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16)
        mesh.instanceMatrix.needsUpdate = true
      }
    }
  }
}
