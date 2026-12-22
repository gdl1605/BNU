import { campusAssets } from './assets.js'
import * as T from 'three'
import { MeshBVH } from './bvh.js'
import { campusDetail } from './graphics/campus-detail.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { treeLibrary, treeSpecies } from './graphics/leaves.js'
import { terrain, reflectPlaza, rootMap } from './graphics/materials.js'
import { surface, isGlass } from './graphics/surface.js'
import { meadow } from './graphics/grass.js'
import { viewFilter, partition } from './graphics/distance.js'
import { furnitureHull, signage } from './graphics/plaza.js'
import { border } from './graphics/border.js'
import { occluder, behindHall } from './graphics/visibility.js'
import { localReflections } from './graphics/reflections.js'

const V = T.Vector3,
  down = new V(0, -1, 0)
export function unpack(buffer, layer) {
  const size = new Uint32Array(buffer)[0]
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size)))
  let offset = 4 + size
  function take(type, n) {
    const a = new type(buffer, offset, n)
    offset += a.byteLength
    return a
  }
  const parts = []
  for (const [name, n, count, length, uv, ends, level, grips, short, bounds] of meta) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(take(Float32Array, n * 3), 3))
    if (!bounds) throw Error('请重新构建游戏网格 ' + layer)
    g.setAttribute('normal', new T.BufferAttribute(take(Int8Array, n * 3), 3, true))
    g.setAttribute('color', new T.BufferAttribute(take(Uint8Array, n * 3), 3, true))
    g.setAttribute('surface', new T.BufferAttribute(take(Uint8Array, n * 2), 2))
    g.setIndex(new T.BufferAttribute(take(short ? Uint16Array : Uint32Array, count), 1))
    if (short && count & 1) offset += 2
    const poses = length ? take(Float32Array, length) : null
    if (uv) g.setAttribute('uv', new T.BufferAttribute(take(Float32Array, n * 2), 2))
    g.boundingBox = new T.Box3(new V().fromArray(bounds), new V().fromArray(bounds, 3))
    g.boundingSphere = new T.Sphere(g.boundingBox.getCenter(new V()), bounds[6])
    if (level) {
      const parent = parts.at(-1)
      if (parent.name !== name || parent.levels.length !== level) throw Error('Invalid LOD: ' + name)
      parent.levels.push(g)
    } else parts.push({ name, layer, g, poses, ends, grips, levels: [g] })
  }
  return parts
}

// Keep the original tree coordinates. The species of each group is an
// estimate, not a botanical survey. Only split the materials, not the mesh.
function splitSpecies(data) {
  return data.flatMap((part) => {
    if (!part.poses || !part.name.includes('Leaves | maple')) return part
    const bins = [[], []]
    for (let offset = 0; offset < part.poses.length; offset += 16) {
      const m = part.poses.subarray(offset, offset + 16)
      const ginkgo = m[12] > 0 ? m[14] < -12 : Math.sin(m[14] * 0.034 + m[12] * 0.12) > 0.25
      bins[+ginkgo].push(...m)
    }
    return bins.flatMap((p, i) =>
      p.length
        ? [
            {
              ...part,
              poses: new Float32Array(p),
              name: i ? part.name.replace('maple', 'ginkgo') : part.name,
            },
          ]
        : [],
    )
  })
}

function treeLevel(distanceSq, quality, shrub, last) {
  const scale = (shrub ? 0.37 : 1) * (0.3 + 0.7 * quality)
  // Keep the current level across a small distance band when circling a tree.
  const close = last === 0 ? 16 : 14
  const middle = last === 1 ? 43 : 39
  return distanceSq < (close * scale) ** 2 ? 0 : distanceSq < (middle * scale) ** 2 ? 1 : 2
}

// Keep original window backs, curtains and frames visible through the panes.
// Reorder within each detail band so distance culling and BVH hits keep the same ranges.
function groupWindows(g, ends) {
  const a = g.index.array,
    types = g.attributes.surface.array
  let start = 0
  for (const end of ends) {
    let front = start,
      back = end
    while (front < back) {
      const kind = types[a[front] * 2] & 31
      if (!isGlass(kind)) {
        front += 3
        continue
      }
      back -= 3
      for (let j = 0; j < 3; j++) {
        const swap = a[front + j]
        a[front + j] = a[back + j]
        a[back + j] = swap
      }
    }
    if (front > start) g.addGroup(start, front - start, 0)
    if (end > front) g.addGroup(front, end - front, 1)
    start = end
  }
}

export class Campus {
  constructor(scene, mat, leaves) {
    this.scene = scene
    this.mat = mat
    this.leaves = leaves
    this.parts = []
    this.templates = new Map()
    this.solid = []
    this.visibleParts = []
    this.tiles = []
    this.version = 0
    this.deferBatches = false
    this.cull = viewFilter(this)
    this.prepass = true
    if (leaves) this.depthMat = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false })
  }
  add(data) {
    for (const part of splitSpecies(data)) {
      const { g, name, poses, layer, ends } = part
      const fixture = layer === 'furniture'
      if (fixture && !poses) {
        this.templates.set(name, g)
        continue
      }
      if (fixture) part.collider = furnitureHull(name)
      const leaf = name.includes('Leaves'),
        wood = name.includes('Wood')
      const small = layer === 'hedge' || layer === 'plants' || /grass|flower|salvia|cosmos/.test(name)
      const car = /Saloon|CUV/.test(name),
        bike = name.startsWith('Parked')
      const tree = part.levels.length > 1 && !fixture
      const species = treeSpecies(name)
      const spray = tree && leaf && this.leaves?.species[species]
      let mat = spray
        ? spray.mat
        : tree && wood && this.leaves
          ? this.leaves.stems[species === 'needles' ? 'pine' : 'bark']
          : this.mat
      const detail = name.startsWith('精修')
      const fitting = name.startsWith('门窗配件')
      const medallion = name.includes('同心圆')
      if (layer === 'hall' && !detail && this.materials && ends.length) {
        groupWindows(g, ends)
        mat = [this.mat, this.materials.glass]
      }
      if (medallion && this.materials?.inlay) mat = this.materials.inlay
      const meshes = part.levels.map((geometry, i) => {
        const finish =
          spray && i === 2
            ? spray.far
            : wood && this.leaves && !geometry.hasAttribute('uv')
              ? this.leaves.farWood
              : mat
        const mesh = poses
          ? new T.InstancedMesh(geometry, finish, poses.length / 16)
          : new T.Mesh(geometry, finish)
        if (spray) mesh.customDepthMaterial = spray.depth
        if (poses) {
          mesh.candidates = []
          mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
          // Visibility compacts active shadow casters to the beginning
          // of the same matrix buffer. Leave distant copies out of CSM.
          let visibleCount
          mesh.onBeforeShadow = () => {
            visibleCount = mesh.count
            mesh.count = Math.min(mesh.count, mesh.casterCount)
          }
          mesh.onAfterShadow = () => {
            mesh.count = visibleCount
          }
        }
        mesh.name = name
        mesh.receiveShadow = true
        mesh.visible = false
        mesh.matrixAutoUpdate = false
        // Millimetre trim consumes two shadow passes but is below a shadow texel.
        if (ends.length) {
          let visibleRange
          mesh.onBeforeShadow = () => {
            visibleRange = geometry.drawRange.count
            const shadowBand = layer === 'hall' ? 0 : layer === 'square' ? (/旗绸/.test(name) ? 3 : 2) : 0
            geometry.setDrawRange(0, Math.min(visibleRange, ends[shadowBand]))
          }
          mesh.onAfterShadow = () => geometry.setDrawRange(0, visibleRange)
        }
        this.scene.add(mesh)
        return mesh
      })
      const mesh = meshes[0]
      const range = fitting
        ? name.endsWith('condenser')
          ? 22
          : 56
        : fixture
          ? /drain/.test(name)
            ? 25
            : /sign|board|locker|bin/.test(name)
              ? 97
              : 54
          : small
            ? tree
              ? 33
              : poses
                ? 15
                : 41
            : tree
              ? 136
              : car
                ? 73
                : bike
                  ? 32
                  : poses
                    ? 115
                    : 310
      const skyline =
        !fitting &&
        (layer === 'ground' ||
          (layer === 'city' && g.boundingSphere.radius > 9) ||
          ([
            'north',
            'homes',
            'south',
            'stadium',
            'district',
            'library',
            'hall',
            'science',
            'academy',
          ].includes(layer) &&
            !detail))
      const collides =
        !fitting &&
        !leaf &&
        (!small || (!poses && layer === 'plants')) &&
        layer !== 'botany' &&
        !/Glazing|Cabin|Tyres|Lamps|旗绸|散落的叶片/.test(name) &&
        (!detail || /踏步|管|立柱|柱脚|钢梁/.test(name))
      const lodSurface =
        this.materials?.distant &&
        !tree &&
        !fixture &&
        [
          'ground',
          'roads',
          'city',
          'library',
          'district',
          'homes',
          'north',
          'south',
          'stadium',
          'academy',
          'court',
          'science',
          'street',
        ].includes(layer)
      Object.assign(part, { detail, medallion, leaf, fixture, skyline, lodSurface, fitting })
      Object.assign(part, { mesh, meshes, range, collides, instances: [], car, bike, wood })
      part.depth = occluder(part, this.scene, this.depthMat)
      if (poses) {
        for (let i = 0; i < poses.length; i += 16) {
          if (fitting) {
            const pos = new V().fromArray(poses, i + 12)
            part.instances.push({ pos, offset: i })
            continue
          }
          const matrix = new T.Matrix4().fromArray(poses, i)
          const pos = new V().setFromMatrixPosition(matrix)
          const body = { matrix, pos, offset: i }
          if (collides) {
            body.inverse = matrix.clone().invert()
            body.box = g.boundingBox.clone().applyMatrix4(matrix)
          }
          part.instances.push(body)
        }
        partition(part)
      }
      this.parts.push(part)
    }
  }
  // Update nearby collision candidates independently of camera orientation.
  update(p, quality = 1) {
    this.solid.length = 0
    this.version++
    this.visibleParts.length = 0
    this.tiles.length = 0
    this.birdPoint?.value.copy(p)
    this.grass?.(p, quality)
    this.nearDetail?.(p, quality)
    this.flowerbed?.(p, quality)
    this.reflections?.tick(p)
    const high = T.MathUtils.smoothstep(p.y, 14, 75)
    for (const part of this.parts) {
      const { meshes, g, instances, poses, range, collides, ends, layer } = part
      const tree = meshes.length > 1 && !part.fixture
      let far =
        range * (0.35 + 0.65 * quality) + (tree && layer !== 'hedge' ? high * (130 + 95 * quality) : 0)
      if (part.skyline) far = Math.max(far, (layer === 'ground' ? 428 : 332) + high * 428)
      if (poses) {
        let any = false
        for (const draw of meshes) {
          draw.count = 0
          draw.casterCount = 0
          draw.castShadow = false
          draw.candidates.length = 0
        }
        const local = part.nearby ? part.nearby(p, far) : instances
        for (const b of local) {
          const d = (b.pos.x - p.x) ** 2 + (b.pos.z - p.z) ** 2
          if (d > far * far) continue
          if (
            part.fitting &&
            (p.x - b.pos.x) * poses[b.offset + 8] + (p.z - b.pos.z) * poses[b.offset + 10] < -1.5
          )
            continue
          const dist = d + (p.y - b.pos.y) ** 2
          if (!tree && layer !== 'city' && dist > (far + 3) ** 2) continue
          // The detail layer contains tall, regularly spaced tufts on top of
          // the same square lawns. The new grass replaces those instances only.
          if (part.name === 'Mown grass | tuft' && Math.abs(b.pos.x) < 56 && b.pos.z > -93) continue
          b.level = tree
            ? treeLevel(d + Math.max(0, p.y - b.pos.y - 9) ** 2, quality, layer === 'hedge', b.level)
            : part.fixture && meshes.length > 1 && dist > ((b.level === 0 ? 18 : 15) * quality) ** 2
              ? 1
              : 0
          const draw = meshes[b.level]
          // Six-face captures need the complete, unfiltered list. Gameplay
          // uploads only the matrices surviving the camera and shadow tests.
          if (!this.deferBatches)
            draw.instanceMatrix.array.set(poses.subarray(b.offset, b.offset + 16), 16 * draw.count)
          draw.count++
          b.cast = tree
            ? dist < (56 * quality + high * 38) ** 2 && !(layer === 'hedge' && part.wood)
            : dist < (part.car ? 26 : part.bike ? 9 : part.fitting ? 11 : 24) ** 2 &&
              layer !== 'city' &&
              (!part.car || /Shell/.test(part.name)) &&
              (!part.bike || quality > 0.86) &&
              !/grass|flower|cosmos|salvia/.test(part.name)
          draw.castShadow ||= b.cast
          draw.candidates.push(b)
          any = true
          if (collides && d < 46 ** 2) {
            b.part = part
            this.solid.push(b)
          }
        }
        if (any) this.visibleParts.push(part)
        for (const draw of meshes) {
          draw.visible = draw.count > 0
          draw.casterCount = draw.count
          if (draw.visible && !this.deferBatches) {
            draw.liveIds = null
            draw.instanceMatrix.clearUpdateRanges()
            draw.instanceMatrix.addUpdateRange(0, draw.count * 16)
            draw.instanceMatrix.needsUpdate = true
            draw.computeBoundingSphere()
          }
        }
      } else {
        const box = g.boundingBox,
          d = box.distanceToPoint(p)
        const hidden = d > 104 && d < far && layer !== 'hall' && behindHall(p, box)
        if (part.depth) part.depth.visible = this.prepass && d < 87 && d < far
        if (part.lodSurface) {
          const threshold = (quality < 0.7 ? 34 : quality < 0.9 ? 56 : 88) + (part.coarse ? 0 : 8)
          part.coarse = d > threshold
          part.mesh.material = part.coarse ? this.materials.distant : this.mat
        }
        part.level = tree ? treeLevel(d * d, quality, false, part.level) : 0
        for (const [i, draw] of meshes.entries()) {
          draw.visible = !hidden && d < far && i === part.level
          draw.layers.set(0)
          draw.castShadow =
            d < (layer === 'hall' ? (part.detail ? 67 : 135) : 76 * quality) &&
            !['roads', 'ground', 'city', 'street', 'court', 'peony'].includes(layer) &&
            !(
              layer === 'square' &&
              (!/旗台|国旗杆|旗绸|坐凳|花池/.test(part.name) || (part.name.includes('花池') && d > 25))
            )
        }
        if (meshes[part.level].visible) {
          part.depthActive = part.depth?.visible
          part.shadowActive = meshes[part.level].castShadow
          part.distance = d
          this.tiles.push(part)
        }
        if (collides && d < 128) this.solid.push({ part, box })
        if (ends.length) {
          const broad = ['roads', 'ground', 'street'].includes(layer)
          const r =
            Math.max(d, broad ? 32 : (layer === 'bell' || layer === 'court') && p.y > 9 ? 24 : 0) / quality
          let lod = r < 19 ? 3 : r < 52 ? 2 : r < 115 ? 1 : 0
          if (layer === 'hall' && d < 150)
            lod = d < 24 * quality ? 3 : d < 86 * quality ? 2 : d < 134 || quality >= 0.9 ? 1 : 0
          if (part.detail) lod = r < 19 ? 3 : r < 48 ? 2 : r < 127 ? 1 : 0
          if (layer === 'square' && /国旗杆|花池|坐凳|旗台/.test(part.name)) lod = Math.max(lod, 2)
          if (layer === 'square' && /旗绸/.test(part.name)) lod = 3
          if (layer === 'square' && /路缘石/.test(part.name) && p.y > 3) lod = Math.min(lod, 1)
          g.setDrawRange(0, ends[lod])
        }
      }
    }
  }
  hit(origin, dir, max) {
    let best = null
    const ray = new T.Ray(origin, dir),
      local = new T.Ray(),
      tmp = new V(),
      end = tmp.copy(origin).addScaledVector(dir, max)
    const bounds = new T.Box3().setFromPoints([origin, end])
    for (const body of this.solid) {
      const { part, box, inverse, matrix } = body
      if (!bounds.intersectsBox(box) || !ray.intersectsBox(box)) continue
      if (!part.tree) {
        const g = part.collider || part.g,
          range = g.drawRange.count
        g.setDrawRange(0, Infinity)
        part.tree = new MeshBVH(g, { indirect: true, maxLeafSize: 12 })
        g.setDrawRange(0, range)
      }
      local.copy(ray)
      if (inverse) local.applyMatrix4(inverse)
      const h = part.tree.raycastFirst(local, T.DoubleSide, 0, inverse ? Infinity : max)
      if (!h) continue
      if (matrix) h.point.applyMatrix4(matrix)
      const dist = origin.distanceTo(h.point)
      if (dist > max) continue
      const normal = h.face.normal.clone()
      if (matrix) normal.applyNormalMatrix(new T.Matrix3().getNormalMatrix(matrix))
      if (normal.dot(dir) > 0) normal.negate()
      max = dist
      best = { point: h.point, normal, dist, part }
    }
    return best
  }
  floor(p, above = 0.18, below = 110) {
    return this.hit(new V(p.x, p.y + above, p.z), down, above + below)
  }
  // Snap only to real upward-facing triangles, including narrow branches.
  perch(p) {
    let best = null,
      cost = Infinity
    const target = new V(),
      face = new V(),
      unit = new V(),
      start = new V(),
      across = new V()
    for (const body of this.solid) {
      if (!body.part.grips?.length || body.box.distanceToPoint(p) > 5.2) continue
      for (const grip of body.part.grips) {
        target.fromArray(grip)
        face.fromArray(grip, 3)
        if (body.matrix) {
          target.applyMatrix4(body.matrix)
          face.transformDirection(body.matrix)
        }
        const dy = p.y - target.y
        const sideways = Math.hypot(p.x - target.x, p.z - target.z)
        const score = dy + sideways * 1.32
        if (dy < 0.04 || dy > 4.8 || sideways > 1.55 || score >= cost) continue
        // Verify headroom and approach against the same branch as flight.
        const h = this.floor(target, 0.92, 0.067)
        if (!h?.part.wood || h.normal.y < 0.5 || h.point.y > target.y + 0.049) continue
        const lift = h.point.clone()
        lift.y += 0.185
        start.copy(p)
        start.y += 0.185
        unit.subVectors(lift, start)
        const length = unit.length()
        unit.normalize()
        if (length > 0.2 && this.hit(start, unit, length)) continue
        if (sideways > 0.065) {
          // Sweep both shoulders along the approach and the level flare.
          // A free line to the feet alone can pass through a narrow fork.
          across.set(-unit.z, 0, unit.x).normalize()
          let blocked = false
          for (const side of [0, -0.118, 0.118]) {
            start.copy(p).addScaledVector(across, side)
            start.y += 0.185
            if (this.hit(start, unit, length + 0.108)) {
              blocked = true
              break
            }
            start.y = target.y + 0.478
            const horizontal = new V(unit.x, 0, unit.z).normalize()
            if (this.hit(start, horizontal, sideways + 0.19)) {
              blocked = true
              break
            }
          }
          if (blocked) continue
        }
        best = h.point
        best.bearing = Math.atan2(-face.x, -face.z)
        cost = score
      }
    }
    // Prefer an unmarked branch immediately beneath the feet to a distant
    // marker on a lower tier. Never descend through a nearer foothold.
    if (best && cost < 1.75) return best
    const marked = !!best
    for (let i = 0; i < 39; i++) {
      const r = i * 0.042,
        ax = p.x + r * Math.cos(i * 2.4),
        az = p.z + r * Math.sin(i * 2.4)
      const h = this.floor(new V(ax, p.y, az), 0.23, 9)
      if (!h || h.normal.y < 0.48 || h.point.y > p.y + 0.008) continue
      if (marked && (!h.part.wood || h.dist > 1.34)) continue
      const score = h.dist + r * 1.7
      if (score < cost) {
        if (h.part.wood) {
          const head = this.floor(h.point, 0.91, 0.073)
          if (!head || head.point.y - h.point.y > 0.024) continue
        }
        cost = score
        best = h.point
      }
    }
    return best
  }
}
export async function loadCampus(scene, progress, renderer, quality = 1, touch = false) {
  const wind = { value: 0 }
  const birdPoint = { value: new V(0, 5, 8) },
    pending = []
  const { groups, texture, sky, model, blob } = await campusAssets()
  const low = quality < 0.7,
    scalable = []
  const maxAniso = renderer?.capabilities.getMaxAnisotropy() || 4
  function load(file, srgb = true, filter = low ? 2 : 8) {
    const tex = new T.Texture()
    pending.push(
      texture(file).then((image) => {
        tex.image = image
        tex.needsUpdate = true
      }),
    )
    if (srgb) tex.colorSpace = T.SRGBColorSpace
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = Math.min(maxAniso, filter)
    if (/^(grass|town|bark|granite)(?:-nr)?(?:-1k)?\./.test(file))
      scalable.push({ tex, file: file.replace('-1k.', '.') })
    return tex
  }
  const probe = { value: null },
    ground = rootMap()
  const materials = terrain(probe, ground.texture, load, low, wind)
  const world = new Campus(scene, materials.solid, treeLibrary(load, wind, birdPoint, low))
  world.birdPoint = birdPoint
  world.materials = materials
  world.probe = probe
  world.wind = wind
  const reflections = renderer ? localReflections(world, blob) : null
  const home = new V(0, 5, 8)
  const capture = reflections
    ?.settle(home)
    .then(() => true)
    .catch(() => false)
  // Swap the whole PBR set atomically on a manual choice. The adaptive
  // resolution loop never triggers extra downloads or evicts the current set.
  world.lowMaps = low
  let request = 0
  world.textureQuality = async (q) => {
    const target = q < 0.7,
      id = ++request
    if (world.lowMaps === target) return
    try {
      const images = await Promise.all(
        scalable.map(({ file }) => texture(target ? file.replace('.', '-1k.') : file)),
      )
      if (id !== request) return
      scalable.forEach(({ tex }, i) => {
        tex.dispose()
        tex.image = images[i]
        tex.anisotropy = Math.min(maxAniso, target ? 2 : 8)
        tex.needsUpdate = true
      })
      world.lowMaps = target
    } catch (err) {
      console.warn('贴图未加载，保留当前材质', err)
    }
  }
  scene.background = new T.Color(0xaccfe4)
  scene.fog = new T.FogExp2(0xc3d1db, 0.00261)
  // Blend the sky-only HDR into the same aerial perspective as the distant
  // Haidian street mesh. Nothing below the horizon is sampled as scenery.
  const haze = new T.Mesh(
    new T.SphereGeometry(1200, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      transparent: true,
      uniforms: { hazeTint: { value: scene.fog.color } },
      vertexShader: `varying vec3 horizon;
      void main(){
        horizon=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      }`,
      fragmentShader: `varying vec3 horizon;uniform vec3 hazeTint;
      void main(){
        gl_FragColor=vec4(hazeTint,1.-smoothstep(-.014,.146,normalize(horizon).y));
        #include <colorspace_fragment>
      }`,
    }),
  )
  haze.name = '海淀天际线'
  haze.renderOrder = -100
  haze.frustumCulled = false
  scene.add(haze)
  const environment = sky(new HDRLoader())
    .then((sky) => {
      sky.mapping = T.EquirectangularReflectionMapping
      scene.background = scene.environment = sky
      // Brightest HDR sample is at 34.1 degrees east, 48 degrees up.
      scene.backgroundRotation.y = scene.environmentRotation.y = -2.02
      scene.environmentIntensity = 0.27
      scene.backgroundIntensity = 0.86
    })
    .catch(() => console.warn('HDR unavailable, using daylight only'))
  // These groups start over 35 m from spawn. Stream them first once the menu is usable.
  const deferred = touch ? ['gate', 'bell', 'district'] : []
  const initial = 'ground roads square hall furniture gate street canopy trees grove hedge life district bell'
    .split(' ')
    .filter((key) => !deferred.includes(key))
  const read = async (id) => unpack(await model(id), id)
  // Bound concurrent decompression. Publish in the same order on every
  // machine so that colliders and seeds stay stable across quality presets.
  const pool = new Map()
  const prefetch = (i) => {
    if (i >= initial.length) return
    const key = initial[i]
    pool.set(
      key,
      read(key).catch((error) => ({ error })),
    )
  }
  const concurrent = touch ? 2 : 3
  for (let i = 0; i < concurrent; i++) prefetch(i)
  for (const [i, key] of initial.entries()) {
    progress(groups.find((m) => m.id === 'v2/' + key).name, i / initial.length)
    const data = await pool.get(key)
    if (data.error) throw data.error
    world.add(data)
    pool.delete(key)
    prefetch(i + concurrent)
  }
  for (const part of world.parts) {
    if (part.layer === 'square' && part.name.includes('地被与植床')) ground.lawn(part.g)
    if (!part.wood || part.levels.length < 2 || part.layer === 'hedge') continue
    if (part.poses) for (const { pos } of part.instances) ground.mark(pos.x, pos.z)
    else {
      const center = part.g.boundingBox.getCenter(new V())
      ground.mark(center.x, center.z)
    }
  }
  world.rootMask = ground.texture
  signage(world)
  world.flowerbed = border(world)
  world.grass = meadow(world, load)
  world.nearDetail = campusDetail(world)
  await Promise.all([environment, ...pending])
  if (renderer) {
    if (await capture) world.reflections = reflections
    else reflectPlaza(world, renderer)
    world.deferBatches = true
  }
  world.update(home, quality)
  const queue = groups.filter((m) => !initial.includes(m.id.slice(3)))
  const priority = [...deferred, 'plants', 'details', 'library', 'city', 'stadium', 'homes', 'north']
  const order = (m) => {
    const i = priority.indexOf(m.id.slice(3))
    return i < 0 ? 20 : i
  }
  queue.sort((a, b) => order(a) - order(b))
  const radius = { botany: 32, peony: 89, court: 144, academy: 160, science: 193 }
  let busy = false
  world.stream = async (p, menuOnly = false) => {
    if (busy) return
    const reach = T.MathUtils.smoothstep(p.y, 11, 82)
    const next = queue.findIndex(({ id, bounds: [[x, y], [u, v]] }) => {
      const group = id.slice(3)
      if (menuOnly && !deferred.includes(group)) return false
      const r = (radius[group] ?? (touch ? 146 : 235)) + (group === 'botany' ? 0 : 390 * reach)
      const dx = Math.max(0, x - p.x, p.x - u),
        dz = Math.max(0, y + p.z, -p.z - v)
      return dx * dx + dz * dz < r * r
    })
    if (next < 0) return
    busy = true
    try {
      world.add(await read(queue[next].id.slice(3)))
      queue.splice(next, 1)
      if (menuOnly) world.update(p, quality)
    } catch (error) {
      // Retry transient failures without blocking the rest of the map.
      const [missed] = queue.splice(next, 1)
      missed.failures = (missed.failures || 0) + 1
      if (missed.failures <= 2) queue.push(missed)
      else console.error('未能载入区域', missed.name, error)
    } finally {
      busy = false
    }
  }
  return world
}
