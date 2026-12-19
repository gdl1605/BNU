import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Independent support and clearance geometry. Width, height, depth, centre.
const shapes = {
  seat: [[1.94, 0.105, 0.49, 0, 0.404, 0], ...[1, -1].map((s) => [0.212, 0.441, 0.56, s * 0.822, 0.221, 0])],
  lamp: [[0.175, 0.971, 0.175, 0, 0.486, 0]],
  bin: [[0.988, 1.094, 0.479, 0, 0.547, 0]],
  rack: Array.from({ length: 5 }, (_, i) => [0.05, 0.778, 0.608, (i - 2) * 0.716, 0.389, 0]),
  sign: [
    [0.121, 2.94, 0.121, 0, 1.47, 0],
    [1.386, 0.739, 0.089, 0.21, 2.51, 0.037],
  ],
  board: [
    [2.21, 1.253, 0.154, 0, 1.457, 0],
    ...[1, -1].map((s) => [0.107, 0.87, 0.107, s * 1.011, 0.435, 0]),
  ],
  locker: [[2.47, 2.06, 0.611, 0, 1.03, 0.032]],
  drain: [[0.536, 0.018, 0.536, 0, 0.009, 0]],
}
export function furnitureHull(name) {
  const boxes = shapes[name]
  if (!boxes) return null
  return mergeGeometries(boxes.map(([w, h, d, x, y, z]) => new T.BoxGeometry(w, h, d).translate(x, y, z)))
}

// Print directly onto the physical boards. Only system fonts are used and
// the labels share one draw. Copy is local to the game, not real notices.
export function signage(world) {
  const atlas = document.createElement('canvas')
  atlas.width = atlas.height = 2048
  const c = atlas.getContext('2d')
  const coords = {}
  function block(id, x, y, w, h, color, paint) {
    coords[id] = [x, y, w, h]
    c.save()
    c.translate(x, y)
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    paint(w, h)
    c.restore()
  }
  function label(text, x, y, size, color = '#fffff8', weight = 600) {
    c.font = weight + ' ' + size + 'px "Microsoft YaHei", system-ui, sans-serif'
    c.fillStyle = color
    c.fillText(text, x, y)
  }
  const navy = '#234b5c',
    bone = '#f0eee5',
    carbon = '#25353c'
  block('bulletin', 6, 6, 1536, 790, bone, () => {
    for (let k = 0; k < 4; k++) {
      const x = 28 + 379 * k
      const ink = ['#286057', '#92473b', '#315077', '#395469'][k]
      c.fillStyle = '#d0cbbb'
      c.fillRect(x + 6, 45, 338, 701)
      c.fillStyle = '#fffcf5'
      c.fillRect(x, 38, 338, 701)
      c.fillStyle = ink
      c.fillRect(x, 38, 338, 98)
      label(['文化讲堂', '校园音乐会', '新书推荐', '校园导览'][k], x + 169, 86, 39)
      if (k === 3) {
        const grid = [
          [52, 200, 238, 104],
          [54, 332, 96, 109],
          [189, 332, 96, 109],
          [54, 474, 96, 109],
          [189, 474, 96, 109],
        ]
        for (const [a, b, w, h] of grid) {
          c.fillStyle = b === 200 ? ink : '#729071'
          c.fillRect(x + a, b, w, h)
        }
        label('前主楼', x + 169, 250, 29)
        label('京师广场', x + 169, 621, 25, ink)
      } else {
        label(['人文与教育', '木铎之声', '阅 读 京 师'][k], x + 169, 211, 32, ink)
        for (let j = 0; j < 19; j++) {
          const len = 61 + 65 * Math.sin(j * 0.4)
          c.fillStyle = ink
          c.fillRect(x + 42 + j * 13, 389 - len * 0.53, 7, len)
        }
        for (let j = 0; j < 6; j++) {
          c.fillStyle = '#a4a7a4'
          c.fillRect(x + 39, 524 + j * 21, j === 5 ? 162 : 251, 6)
        }
        label('北 京 师 范 大 学', x + 169, 692, 19, ink)
      }
      c.fillStyle = carbon
      c.beginPath()
      c.arc(x + 170, 53, 6, 0, Math.PI * 2)
      c.fill()
    }
  })
  block('heading', 8, 824, 1480, 115, navy, () =>
    label('校 园 公 告 栏       /       CAMPUS  BULLETIN', 740, 57, 49),
  )
  block('locker', 8, 958, 1450, 58, navy, () =>
    label('校 园 快 递 柜          PARCEL   LOCKERS', 725, 29, 36),
  )
  block('touch', 1582, 8, 352, 444, '#102b35', () => {
    label('京师校园', 176, 74, 42)
    label('自 助 取 件', 176, 174, 40, '#9fd8c0')
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 3; x++) label(String(y * 3 + x + 1), 86 + 90 * x, 255 + 57 * y, 35)
  })
  for (let i = 0; i < 2; i++)
    block('bin' + i, 12 + i * 530, 1040, 512, 360, '#344244', () => {
      label(i ? '其他垃圾' : '可回收物', 256, 218, 62)
      label(i ? 'RESIDUAL WASTE' : 'RECYCLABLES', 256, 295, 30)
      if (!i) label('♻', 256, 91, 137, '#9ddecf')
      else {
        c.fillStyle = '#d0d4ac'
        c.fillRect(209, 65, 94, 95)
        c.fillRect(191, 43, 130, 13)
        c.fillRect(236, 28, 40, 15)
        c.fillStyle = '#344244'
        for (let k = 0; k < 3; k++) c.fillRect(226 + k * 25, 80, 8, 58)
      }
    })
  for (const [i, str] of [
    '↑   前主楼       Main Building',
    '←   木铎             Mu Duo',
    '京师大厦  Jingshi Tower   →',
    '←   教十楼       Teaching Bldg. 10',
    '↑   图书馆             Library',
    '教二楼   Teaching Bldg. 2  →',
  ].entries()) {
    block('sign' + i, 8 + (i % 2) * 1008, 1426 + Math.floor(i / 2) * 180, 991, 157, navy, () => {
      label(str, 495, 76, 54)
    })
  }
  block('hall', 1088, 1050, 836, 303, '#604327', () => {
    label('前  主  楼', 418, 108, 102, '#fff2c0')
    label('MAIN   BUILDING', 418, 229, 48, '#f7dda2')
  })
  const texture = new T.CanvasTexture(atlas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const pos = [],
    uv = [],
    ix = []
  function face(matrix, id, x, y, z, w, h) {
    const [a, b, d, e] = coords[id],
      start = pos.length / 3
    for (const [s, t] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ]) {
      const p = new T.Vector3(x + (s - 0.5) * w, y + (t - 0.5) * h, z).applyMatrix4(matrix)
      pos.push(...p.toArray())
      uv.push((a + 2 + (d - 4) * s) / 2048, 1 - (b + 2 + (e - 4) * (1 - t)) / 2048)
    }
    ix.push(start, start + 1, start + 2, start + 1, start + 3, start + 2)
  }
  for (const p of world.parts.filter((p) => p.layer === 'furniture')) {
    for (const [idx, { matrix: m }] of p.instances.entries()) {
      if (p.name === 'board') {
        face(m, 'bulletin', 0, 1.355, 0.067, 1.862, 0.937)
        face(m, 'heading', 0, 1.922, 0.091, 1.827, 0.137)
      }
      if (p.name === 'bin')
        for (const s of [-1, 1]) face(m, s === 1 ? 'bin1' : 'bin0', s * 0.229, 0.46, 0.246, 0.313, 0.22)
      if (p.name === 'sign')
        for (let k = 0; k < 3; k++)
          face(
            m,
            'sign' + [idx === 2 ? 4 : 0, idx ? 3 : 1, idx === 2 ? 5 : 2][k],
            0.21,
            2.763 - 0.249 * k,
            0.085,
            1.349,
            0.196,
          )
      if (p.name === 'locker') {
        face(m, 'locker', 0, 1.97, 0.436, 2.41, 0.097)
        face(m, 'touch', 0, 1.243, 0.347, 0.273, 0.345)
      }
    }
  }
  face(new T.Matrix4(), 'hall', 8.26, 2.18, -127.93, 1.13, 0.41)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  const m = new T.MeshLambertMaterial({
    map: texture,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  })
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `
      #include <project_vertex>
      if (dot(mvPosition.xyz,mvPosition.xyz)>52.*52.)gl_Position=vec4(0.,0.,-2.,1.);
    `,
    )
  }
  const mesh = new T.Mesh(g, m)
  mesh.name = '京师广场 • 导视与公告'
  mesh.receiveShadow = true
  world.scene.add(mesh)
}

export function campusItems(game) {
  const { bag, world } = game
  if (!world.templates?.has('takeaway')) return
  for (const [id, x, z] of [
    ['takeaway', -6.94, 17.11],
    ['takeaway', -42.65, -35.58],
    ['notebook', 6.79, 17.12],
    ['notebook', -22.46, -9.84],
  ])
    bag.spawn(id, x, z)
  for (const [x, z, style] of [
    [-11.311, 17.57, '03 town'],
    [-10.608, 17.51, '01 hire'],
    [11.317, 17.59, '07 road'],
    [12.76, 17.52, '02 electric'],
    [-35.91, -35.49, '06 electric'],
    [35.19, -35.47, '03 town'],
  ]) {
    const bike = bag.spawn('cycle', x, z, null, style)
    bike.o.rotation.y = Math.sin(x) * 0.061
  }
}
