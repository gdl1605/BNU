import * as T from 'three'
import { surface } from './surface.js'

const V = T.Vector3,
  { smoothstep } = T.MathUtils
function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}

// The texture atlas consists of seven longitudinal grass scans. Each blade
// follows its own curved centreline with a folded tip and a darker sheath.
function tuft() {
  const rand = random(3328),
    pos = [],
    norm = [],
    col = [],
    uv = [],
    ix = []
  const rows = [0.089, 0.214, 0.397, 0.508, 0.646, 0.782, 0.907]
  for (let j = 0; j < 15; j++) {
    const x = rand() * 0.195 - 0.098,
      z = rand() * 0.195 - 0.098
    const angle = rand() * Math.PI * 2,
      dx = Math.sin(angle),
      dz = Math.cos(angle)
    const h = 0.052 + 0.056 * rand(),
      lean = 0.018 + rand() * 0.059,
      width = 0.0024 + 0.0023 * rand()
    const row = rows[j % rows.length],
      tone = 0.87 + 0.22 * rand()
    const k = pos.length / 3
    for (const [t, span, light] of [
      [0, 1, 0.39],
      [0.58, 0.77, 0.85],
      [1, 0, 1.19],
    ]) {
      for (const side of span ? [-1, 1] : [0]) {
        const bend = lean * t * t - 0.009 * t
        pos.push(x + dz * width * span * side + dx * bend, t * h, z - dx * width * span * side + dz * bend)
        const n = new V(-dx * (1 - t * 0.78), 0.88, -dz * (1 - t * 0.78)).normalize()
        norm.push(...n.toArray())
        col.push(tone * light, tone * light, tone * light)
        uv.push(0.084 + t * 0.82, 1 - row - side * 0.013 * span)
      }
    }
    ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4)
  }
  const g = new T.BufferGeometry()
  for (const [name, a, size] of [
    ['position', pos, 3],
    ['normal', norm, 3],
    ['uv', uv, 2],
    ['color', col, 3],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(a, size))
  g.setIndex(ix)
  return g
}
function turf(map, time) {
  const mat = new T.MeshLambertMaterial({ map: map || null, side: T.DoubleSide, vertexColors: true })
  mat.onBeforeCompile = (s) => {
    s.uniforms.clockGrass = time
    s.vertexShader =
      'uniform float clockGrass;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec2 at=instanceMatrix[3].xz;
      float wave=sin(dot(at,vec2(2.83,1.46))+clockGrass*2.34);
      transformed.x+=wave*position.y*position.y*.95;
    `,
      )
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      diffuseColor.rgb=(.43+diffuseColor.g*2.3)*vec3(.145,.259,.049);
      diffuseColor.a=1.;
    `,
      )
      .replace(
        '#include <normal_fragment_begin>',
        `
      #include <normal_fragment_begin>
      normal*=faceDirection;
    `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
      outgoingLight+=diffuseColor.rgb*.27;
      #include <opaque_fragment>
    `,
      )
  }
  return mat
}

function understorey(map, time) {
  // Short, splayed groups of real scanned blades below the individually
  // bent tips. The lower edge sits inside the soil instead of above it.
  const g = new T.BufferGeometry()
  const pos = [],
    uv = [],
    ix = []
  for (const [x, z, angle, width, height] of [
    [0, -0.037, 0.12, 0.132, 0.072],
    [-0.031, 0, 1.72, 0.121, 0.081],
    [0.083, -0.081, 0.59, 0.106, 0.061],
    [-0.087, 0.067, 0.81, 0.117, 0.055],
    [0.047, 0.079, -0.63, 0.126, 0.056],
  ]) {
    const start = pos.length / 3
    const u = Math.cos(angle),
      v = Math.sin(angle)
    for (const y of [0, 1])
      for (const side of [-1, 1]) {
        const w = side * width * (1 + y * 0.14)
        pos.push(x + w * u - 0.029 * y * v, y * height - 0.003, z + w * v + 0.029 * y * u)
        uv.push(side > 0 ? 1 : 0, y)
      }
    ix.push(start, start + 1, start + 2, start + 1, start + 3, start + 2)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute(
    'normal',
    new T.Float32BufferAttribute(
      Array(pos.length / 3)
        .fill([0, 1, 0])
        .flat(),
      3,
    ),
  )
  g.setIndex(ix)
  const mat = new T.MeshLambertMaterial({
    map: map || null,
    side: T.DoubleSide,
    alphaTest: 0.37,
    alphaToCoverage: true,
  })
  mat.onBeforeCompile = (s) => {
    s.uniforms.clockGrass = time
    s.vertexShader =
      'uniform float clockGrass; varying float bladeLight;\n' +
      s.vertexShader
        .replace(
          '#include <uv_vertex>',
          `
      #include <uv_vertex>
      #ifdef USE_MAP
        int slot=abs(int(dot(instanceMatrix[3].xz,vec2(23.,17.)))+gl_VertexID/4);
        vMapUv=(vMapUv*.99+.005+vec2(float(slot%2),float((slot/2)%2)))*.5;
      #endif
      bladeLight=.46+.76*uv.y;
    `,
        )
        .replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      transformed.x+=.008*uv.y*sin(dot(instanceMatrix[3].xz,vec2(2.83,1.46))+clockGrass*2.34);
    `,
        )
    s.fragmentShader =
      'varying float bladeLight;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      #include <map_fragment>
      diffuseColor.rgb=(.48+diffuseColor.g*2.65)*vec3(.138,.239,.047)*bladeLight;
    `,
        )
        .replace(
          '#include <normal_fragment_begin>',
          `
      #include <normal_fragment_begin>
      normal*=faceDirection;
    `,
        )
  }
  return [g, mat]
}

function litterGeometry() {
  const g = new T.BufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        -0.092, 0.014, -0.058, 0, 0.002, -0.058, 0.092, 0.007, -0.058, -0.092, 0.003, 0.054, 0, 0.006, 0.054,
        0.092, 0.021, 0.054,
      ],
      3,
    ),
  )
  g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 0.5, 1, 1, 1, 0, 0, 0.5, 0, 1, 0], 2))
  g.setIndex([0, 3, 1, 1, 3, 4, 1, 4, 2, 2, 4, 5])
  g.computeVertexNormals()
  return g
}

function instanced(scene, name, g, material, max) {
  const obj = new T.InstancedMesh(g, material, max)
  obj.name = name
  obj.frustumCulled = false
  obj.count = 0
  obj.receiveShadow = true
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(obj)
  return obj
}
function finish(mesh) {
  mesh.visible = !!mesh.count
  if (!mesh.count) return
  for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
    if (!attr) continue
    attr.clearUpdateRanges()
    attr.addUpdateRange(0, mesh.count * attr.itemSize)
    attr.needsUpdate = true
  }
}

// Use the actual lawn triangles. Rasterise only a handful of 4 m cells at
// player height instead of building millions of tuples during the first frame.
export function meadow(world, load) {
  const grass = instanced(
    world.scene,
    'Jingshi | Turf tips',
    tuft(),
    turf(load?.('blades.webp', true, 2), world.wind || { value: 0 }),
    5200,
  )
  const low = instanced(
    world.scene,
    'Jingshi | Fine grass',
    ...understorey(load?.('undergrowth.webp', true, 2), world.wind || { value: 0 }),
    5200,
  )
  const litterMat = new T.MeshLambertMaterial({
    map: load?.('autumn.webp', true, 4) || null,
    side: T.DoubleSide,
    alphaTest: 0.45,
    alphaToCoverage: true,
  })
  litterMat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      #ifdef USE_MAP
        vec2 quadrant=vec2(mod(float(gl_InstanceID),4.),mod(floor(float(gl_InstanceID)*.25),4.));
        vMapUv=(vMapUv*.994+.003+quadrant)*.25;
      #endif
    `,
    )
  }
  const leaves = instanced(world.scene, 'Jingshi | Leaf litter', litterGeometry(), litterMat, 510)
  const bins = new Map(),
    size = 4,
    cell = (x, z) => x * 4096 + z
  let seen = 0
  function register() {
    const tri = new T.Triangle(),
      up = new V()
    while (seen < world.parts.length) {
      const { layer, g, poses } = world.parts[seen++]
      if (
        poses ||
        ![
          'square',
          'ground',
          'library',
          'district',
          'garden',
          'stadium',
          'homes',
          'science',
          'plants',
        ].includes(layer)
      )
        continue
      const a = g.attributes
      for (let i = 0; i < g.index.count; i += 3) {
        const id = g.index.getX(i)
        if ((a.surface.getX(id) & 31) !== surface.turf) continue
        tri.a.fromBufferAttribute(a.position, id)
        tri.b.fromBufferAttribute(a.position, g.index.getX(i + 1))
        tri.c.fromBufferAttribute(a.position, g.index.getX(i + 2))
        if (tri.a.y < -0.06 || Math.abs(tri.getNormal(up).y) < 0.945) continue
        const { a: A, b: B, c: C } = tri
        const det = (B.z - C.z) * (A.x - C.x) + (C.x - B.x) * (A.z - C.z)
        if (Math.abs(det) < 0.0001) continue
        const data = [A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z, 1 / det]
        const loX = Math.max(-187, Math.floor(Math.min(A.x, B.x, C.x) / size))
        const hiX = Math.min(52, Math.floor(Math.max(A.x, B.x, C.x) / size))
        const loZ = Math.max(-210, Math.floor(Math.min(A.z, B.z, C.z) / size))
        const hiZ = Math.min(51, Math.floor(Math.max(A.z, B.z, C.z) / size))
        for (let x = loX; x <= hiX; x++)
          for (let z = loZ; z <= hiZ; z++) {
            const key = cell(x, z)
            if (!bins.has(key)) bins.set(key, { triangles: [] })
            const bin = bins.get(key)
            bin.triangles.push(data)
            bin.points = null
          }
      }
    }
  }
  const shade = world.rootMask?.image.data
  function seed(bin, i, j) {
    const r = random(Math.imul(i, 82917) + Math.imul(j, 257371) + 11)
    const points = []
    for (let a = 0; a < 23; a++)
      for (let b = 0; b < 23; b++) {
        const x = (i + (a + r()) / 23) * size,
          z = (j + (b + r()) / 23) * size
        let y = -Infinity
        for (const [ax, ay, az, bx, by, bz, cx, cy, cz, inv] of bin.triangles) {
          const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) * inv
          const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) * inv
          if (u < 0 || v < 0 || u + v > 1) continue
          y = Math.max(y, u * ay + v * by + (1 - u - v) * cy)
        }
        if (!Number.isFinite(y)) continue
        const ix = Math.floor((x + 128) * 4),
          iz = Math.floor((z + 176) * 4)
        const mask =
          ix >= 0 && ix < 1024 && iz >= 0 && iz < 1024 && shade ? shade[(iz * 1024 + ix) * 2] / 255 : 0
        const dead = r() < 0.013 + mask * 0.19
        const patch = 0.51 + 0.26 * Math.sin(x * 2.9 + z * 0.85) + 0.23 * Math.cos(x * 1.11 - z * 4.65)
        if (!dead && (r() < mask * 0.89 || r() > patch * 0.19 + 0.81)) continue
        points.push(
          x,
          y,
          z,
          r() * Math.PI * 2,
          (0.58 + 0.71 * r()) * (0.68 + 0.64 * patch),
          r(),
          dead ? 1 : 0,
        )
      }
    return new Float32Array(points)
  }
  const m = new T.Matrix4(),
    rgb = new T.Color()
  const last = new V()
  let quality = -1, parts = -1
  return (p, q = 1) => {
    if (quality === q && parts === world.parts.length && last.distanceToSquared(p) < 0.01) return
    last.copy(p)
    quality = q
    parts = world.parts.length
    const far = 4.2 + 3.2 * q,
      r2 = far * far
    grass.count = low.count = leaves.count = 0
    if (p.y < far + 2) {
      register()
      for (let i = Math.floor((p.x - far) / size); i <= Math.floor((p.x + far) / size); i++)
        for (let j = Math.floor((p.z - far) / size); j <= Math.floor((p.z + far) / size); j++) {
          const bin = bins.get(cell(i, j))
          if (!bin) continue
          const patch = bin.points ?? (bin.points = seed(bin, i, j))
          for (let k = 0; k < patch.length; k += 7) {
            const x = patch[k],
              y = patch[k + 1],
              z = patch[k + 2],
              tone = patch[k + 5],
              dead = !!patch[k + 6]
            const d = (p.x - x) ** 2 + (p.z - z) ** 2 + (p.y - y) ** 2
            if (d >= r2 || (!dead && tone > q * 1.14)) continue
            const mesh = dead ? leaves : grass
            if (mesh.count >= mesh.instanceMatrix.count) continue
            const fade = 1 - smoothstep(d, 0.29 * r2, r2)
            const height = patch[k + 4] * fade
            m.makeRotationY(patch[k + 3]).setPosition(x, y + (dead ? 0.002 : -0.006), z)
            if (dead) m.scale(new V(height, height, height))
            else {
              m.elements[5] = Math.max(0.008, height)
              rgb.setRGB(0.63 + 0.67 * tone, 0.65 + 0.45 * tone, 0.57 + 0.28 * tone)
              mesh.setColorAt(mesh.count, rgb)
              if (d < (2.31 + q * 2.9) ** 2) {
                m.elements[5] *= 1 - smoothstep(d, 0.19 * r2, 0.49 * r2)
                if (m.elements[5] > 0.01) low.setMatrixAt(low.count++, m)
                m.elements[5] = Math.max(0.008, height)
              }
            }
            mesh.setMatrixAt(mesh.count++, m)
          }
        }
    }
    finish(grass)
    finish(leaves)
    finish(low)
  }
}
