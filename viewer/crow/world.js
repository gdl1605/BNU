import {decode} from './decode.js'
import embedded from './textures.json'
import * as T from 'three'
import { MeshBVH } from './bvh.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'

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
  return meta.map(([name, n, count, length, uv, ends]) => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(take(Float32Array, n * 3), 3))
    const bytes = take(Uint8Array, n * 8),
      normal = new Int8Array(n * 3),
      color = new Uint8Array(n * 3),
      surface = new Uint8Array(n * 2)
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 3; j++) {
        normal[i * 3 + j] = bytes[i * 8 + j] - 128
        color[i * 3 + j] = bytes[i * 8 + 4 + j]
      }
      surface[i * 2] = bytes[i * 8 + 3]
      surface[i * 2 + 1] = bytes[i * 8 + 7]
    }
    g.setAttribute('normal', new T.BufferAttribute(normal, 3, true))
    g.setAttribute('color', new T.BufferAttribute(color, 3, true))
    g.setAttribute('surface', new T.BufferAttribute(surface, 2))
    g.setIndex(new T.BufferAttribute(take(Uint32Array, count), 1))
    const poses = length ? take(Float32Array, length) : null
    if (uv) g.setAttribute('uv', new T.BufferAttribute(take(Float32Array, n * 2), 2))
    g.computeBoundingBox()
    g.computeBoundingSphere()
    return { name, layer, g, poses, ends }
  })
}

function terrain(maps) {
  const loader = new T.TextureLoader()
  const textures = ['stone.jpg', 'turf.jpg', 'gravel.jpg', 'flag.png', 'leaf.png'].map((f) => {
    const t = loader.load(embedded[f] ?? maps[f])
    if (f !== 'leaf.png') t.colorSpace = T.SRGBColorSpace
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.anisotropy = 4
    return t
  })
  const mat = new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true })
  mat.onBeforeCompile = (s) => {
    textures.forEach((value, i) => (s.uniforms['detail' + i] = { value }))
    const vars = 'varying vec2 kind; varying vec2 st; varying vec3 site;\n'
    s.vertexShader =
      vars +
      'attribute vec2 surface;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   kind=surface; st=uv; site=position; vColor.rgb=pow(vColor.rgb,vec3(2.2));`,
      )
    s.fragmentShader =
      vars +
      textures.map((t, i) => 'uniform sampler2D detail' + i + ';').join('\n') +
      '\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
   #include <color_fragment>
   if(kind.x>4.5) diffuseColor.rgb*=.54+.48*texture2D(detail4,st).g;
   else if(kind.x>3.5) diffuseColor.rgb*=texture2D(detail3,st).rgb;
   else if(kind.x>.5){
    vec3 d=kind.x<1.5?texture2D(detail0,site.xz*.5).rgb:kind.x<2.5?texture2D(detail1,site.xz/3.).rgb:texture2D(detail2,site.xz*.5).rgb;
    diffuseColor.rgb*=mix(vec3(1.),clamp(d*3.,.28,1.9),.62);
   }`,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(kind.y/255.,.25,1.);')
  }
  return mat
}

export class Campus {
  constructor(scene, mat) {
    this.scene = scene
    this.mat = mat
    this.parts = []
    this.solid = []
  }
  add(data) {
    for (const part of data) {
      const { g, name, poses, layer } = part
      const leaf = name.includes('Leaves'),
        wood = name.includes('Wood')
      const small = layer === 'hedge' || layer === 'plants' || /grass|flower|salvia|cosmos/.test(name)
      const car = /Saloon|CUV/.test(name),
        bike = name.startsWith('Parked')
      const mesh = poses ? new T.InstancedMesh(g, this.mat, poses.length / 16) : new T.Mesh(g, this.mat)
      mesh.receiveShadow = true
      mesh.visible = false
      if (poses) mesh.frustumCulled = false
      mesh.matrixAutoUpdate = false
      this.scene.add(mesh)
      const range = small ? 27 : leaf || wood ? 83 : car ? 73 : bike ? 32 : poses ? 115 : 310
      const collides = !leaf && !small && layer !== 'botany' && !/Glazing|Cabin|Tyres|Lamps/.test(name)
      Object.assign(part, { mesh, range, collides, instances: [], car, bike, wood })
      if (poses) {
        for (let i = 0; i < poses.length; i += 16) {
          const matrix = new T.Matrix4().fromArray(poses, i)
          const pos = new V().setFromMatrixPosition(matrix)
          const body = { matrix, pos, offset: i }
          if (collides) {
            body.inverse = matrix.clone().invert()
            body.box = g.boundingBox.clone().applyMatrix4(matrix)
          }
          part.instances.push(body)
        }
      }
      this.parts.push(part)
    }
  }
  // Update nearby collision candidates independently of camera orientation.
  update(p, quality = 1) {
    this.solid.length = 0
    for (const part of this.parts) {
      const { mesh, g, instances, poses, range, collides, ends, layer } = part
      const far = range * (0.35 + 0.65 * quality)
      if (poses) {
        let n = 0,
          shadow = false
        for (const b of instances) {
          const d = (b.pos.x - p.x) ** 2 + (b.pos.z - p.z) ** 2
          if (d > far * far) continue
          mesh.instanceMatrix.array.set(poses.subarray(b.offset, b.offset + 16), 16 * n++)
          if (d < 32 ** 2) shadow = true
          if (collides && d < 46 ** 2) this.solid.push({ part, ...b })
        }
        mesh.count = n
        mesh.visible = n > 0
        mesh.castShadow =
          shadow && layer !== 'city' && layer !== 'grove' && ((!part.car && !part.bike) || quality > 0.9)
        if (n) mesh.instanceMatrix.needsUpdate = true
      } else {
        const box = g.boundingBox,
          d = box.distanceToPoint(p)
        mesh.visible = d < far
        if (collides && d < 128) this.solid.push({ part, box })
        mesh.castShadow = d < 26 * quality && !['roads', 'ground', 'street'].includes(layer)
        if (ends.length) {
          const broad = ['roads', 'ground', 'street'].includes(layer)
          const r =
            Math.max(d, broad ? 32 : (layer === 'bell' || layer === 'court') && p.y > 9 ? 24 : 0) / quality
          g.setDrawRange(0, ends[r < 19 ? 3 : r < 52 ? 2 : r < 115 ? 1 : 0])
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
        const g = part.g,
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
    for (let i = 0; i < 39; i++) {
      const r = i * 0.042,
        ax = p.x + r * Math.cos(i * 2.4),
        az = p.z + r * Math.sin(i * 2.4)
      const h = this.floor(new V(ax, p.y, az), 0.23, 9)
      if (!h || h.normal.y < 0.48) continue
      const score = h.dist + r * 1.7
      if (score < cost) {
        cost = score
        best = h.point
      }
    }
    return best
  }
}
export async function loadCampus(scene, progress) {
  const manifest=await fetch(document.querySelector('meta[name="campus"]').content,{cache:'no-cache'})
  if(!manifest.ok)throw Error('场景清单加载失败 '+manifest.status)
  const site=await manifest.json()
  const world = new Campus(scene, terrain(site.campus.maps))
  scene.background = new T.Color(0xaccfe4)
  scene.fog = new T.FogExp2(0xc3d1db, 0.00355)
  new HDRLoader().load(site.campus.shots[1].sky, (sky) => {
    sky.mapping = T.EquirectangularReflectionMapping
    scene.background = scene.environment = sky
    scene.backgroundRotation.y = scene.environmentRotation.y = -1.88
    scene.environmentIntensity = 0.37
    scene.backgroundIntensity = 1.1
  })
  const groups = site.modules.filter(m=>m.id.startsWith('v2/crow-')).map(m=>({...m,id:m.id.replace('v2/crow-','v2/')}))
  const files=new Map(groups.map(m=>[m.id.slice(3),m.url]))
  if(files.size!==27)throw Error('乌鸦校园资源不完整，请刷新重试')
  const initial = 'ground roads square hall gate street canopy trees grove hedge life district bell'.split(
    ' ',
  )
  const read = async (id) => {
    const res = await fetch(files.get(id))
    if (!res.ok) throw Error(id + ' ' + res.status)
    world.add(unpack(await decode(await res.arrayBuffer()), id))
  }
  let ready=0
  const pending=initial.slice()
  async function worker(){
   while(pending.length){
    const key=pending.shift()
    progress(groups.find((m) => m.id === 'v2/' + key).name, ready / initial.length)
    await read(key)
    ready++
   }
  }
  await Promise.all([worker(),worker(),worker()])
  world.update(new V(0, 5, 8))
  const queue = groups.filter((m) => !initial.includes(m.id.slice(3)))
  let busy = false
  world.stream = async (p) => {
    if (busy) return
    const next = queue.findIndex(
      ({ bounds: [[x, y], [u, v]] }) => p.x > x - 235 && p.x < u + 235 && -p.z > y - 235 && -p.z < v + 235,
    )
    if (next < 0) return
    busy = true
    try {
      await read(queue[next].id.slice(3))
      queue.splice(next, 1)
    } finally {
      busy = false
    }
  }
  return world
}
