import * as T from 'three'
import { V, TAU, part, rig, surface, sweep, profile, mantle, Vanes } from './surface.js'
import { maps, plumageMaterials } from './maps.js'
import { wing, tail } from './wings.js'

function eye(head, s, lite) {
  const socket = rig(head, '眼睑', s * 5.88, 1.19, -5.47)
  // Local +Z faces outwards and slightly forwards.
  socket.rotation.y = s * 2.3
  const iris = maps('iris', 256, 256, 0.6, (u, v, n) => {
    const x = 2 * u - 1,
      y = 2 * v - 1,
      r = Math.hypot(x, y),
      a = Math.atan2(y, x)
    const grain = 8 * Math.sin(a * 58 + Math.sin(a * 135) + r * 4) + 19 * n
    const i = r < 0.59 ? 3 : r < 0.91 ? 62 + grain - y * 33 : r < 0.98 ? 26 : 9
    return [i + 1, 0.62 * i + 3, 0.35 * i + 4, r < 0.59 ? 0 : n * 0.025, 0.15]
  })
  const globe = surface(
    lite ? 16 : 48,
    lite ? 6 : 17,
    (u, v) => {
      const a = TAU * u,
        r = 1.95 * v
      return [r * Math.cos(a), r * 0.96 * Math.sin(a), 1.12 * Math.sqrt(Math.max(0.001, 1 - v * v)) - 0.08]
    },
    true,
  )
  const uv = globe.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const a = uv.getX(i) * TAU,
      r = uv.getY(i) * 0.5
    uv.setXY(i, 0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a))
  }
  const material = new T.MeshPhysicalMaterial({
    ...iris,
    side: T.DoubleSide,
    clearcoat: 1,
    clearcoatRoughness: 0.065,
    envMapIntensity: 1.1,
  })
  part(socket, '角膜与放射虹膜', globe, material)
  if (!lite) {
    const lid = new T.MeshStandardMaterial({ color: 0x25242b, roughness: 0.46, side: T.DoubleSide })
    part(
      socket,
      '眼缘',
      surface(48, 9, (u, v) => {
        const a = u * TAU,
          r = 1.94 + 0.23 * Math.cos(v * TAU)
        return [r * Math.cos(a), 0.95 * r * Math.sin(a), 0.04 + 0.27 * Math.sin(v * TAU) + Math.sin(a) * 0.04]
      }),
      lid,
    )
    for (const [x, y, r] of [
      [-0.62, 0.76, 0.19],
      [-0.13, 0.98, 0.074],
    ]) {
      const gleam = part(
        socket,
        '眼神光',
        new T.SphereGeometry(r, 10, 7),
        new T.MeshBasicMaterial({ color: 0xfff6e7 }),
      )
      gleam.position.set(x, y, 1.02)
    }
  }
  return socket
}
function mouth(head, m, lite) {
  const skin = new T.MeshStandardMaterial({ color: 0x682e2b, side: T.DoubleSide, roughness: 0.61 })
  const jaw = rig(head, '下颌', 0, -0.46, -5.65)
  const upper = [
    [-5, 0.07, 3.15, 1.87],
    [-7, 0.31, 3.02, 1.72],
    [-9, 0.22, 2.4, 1.43],
    [-12, 0.17, 1.77, 1.16],
    [-14.7, 0.02, 1.12, 0.91],
    [-16.35, -0.39, 0.57, 0.6],
    [-17, -1.18, 0.05, 0.09],
  ]
  const lower = [
    [0.35, -0.31, 2.74, 0.71],
    [-1.6, -0.72, 2.76, 0.78],
    [-5, -0.81, 1.92, 0.69],
    [-8, -0.59, 1.2, 0.53],
    [-10.8, -0.47, 0.061, 0.078],
  ]
  function mandible(obj, knots, invert) {
    const fn = profile(knots, 'z')
    const g = surface(lite ? 12 : 44, lite ? 12 : 35, (u, v) => {
      const p = fn(u, v)
      if (invert) p.y = Math.min(p.y, -0.36 + 0.13 * v)
      else p.y = Math.max(p.y, -0.94 + 0.36 * v - 0.65 * v ** 8)
      return p
    })
    part(obj, invert ? '下喙' : '喙脊', g, m.bill)
  }
  mandible(head, upper, false)
  mandible(jaw, lower, true)
  if (!lite) {
    const tongue = profile(
      [
        [0, -0.12, 2.31, 0.16],
        [-2, -0.21, 2.29, 0.28],
        [-5, -0.36, 1.46, 0.31],
        [-9, -0.31, 0.08, 0.05],
      ],
      'z',
    )
    part(jaw, '舌', surface(24, 16, tongue), skin)
    const tufts = new Vanes()
    for (const s of [-1, 1]) {
      const naris = part(
        head,
        '鼻孔',
        new T.SphereGeometry(1, 18, 12),
        new T.MeshStandardMaterial({ color: 0x080607 }),
      )
      naris.position.set(s * 2.03, 0.96, -9.3)
      naris.scale.set(0.28, 0.29, 0.8)
      naris.rotation.y = -s * 0.47
      for (let i = 0; i < 25; i++) {
        const f = i / 24
        tufts.add(
          new V(0.27 * s, 2.83 - f * 2, -6.4),
          new V((0.6 + f * 2.48) * s, 1.48 - f * 2.1, -10.7 + f * 3.56 + tufts.rnd() * 0.56),
          new V(0.82 * s, -0.6, 0),
          new V(0.5 * s, 0.7, -0.3),
          0.19,
          0.38,
          0.84,
        )
      }
    }
    part(head, '鼻须', tufts.geometry(), m.vane)
  }
  const grip = rig(head, '衔物点', 0, -1.09, -16.08)
  grip.scale.setScalar(100)
  return { jaw, grip }
}
function foot(root, m, s, lite) {
  const hock = rig(root, '跗关节', s * 3.86, 10.8, 1)
  part(
    hock,
    '跗跖骨',
    sweep(
      [
        [0, 0.73, 0],
        [0, -1.86, 1.73],
        [0, -3.2, 2.08],
        [0, -6, 0.63],
        [0, -9.99, -1.42],
      ],
      [1.04, 0.94, 0.88, 0.68, 0.78],
      lite ? 6 : 15,
      lite ? 9 : 29,
    ),
    m.foot,
  )
  const toes = []
  for (const [x, z] of [
    [-2.67, -4.35],
    [0, -6.34],
    [2.86, -4.67],
    [-0.73, 3.78],
  ]) {
    const joint = rig(hock, '趾节', 0, -9.99, -1.42)
    joint.rotation.y = Math.atan2(-x * s, -z)
    const L = Math.hypot(x, z)
    part(
      joint,
      '趾鳞',
      sweep(
        [
          [0, 0, 0.38],
          [0, -0.12, -L * 0.33],
          [0, 0.05, -L * 0.57],
          [0, -0.12, -L * 0.75],
          [0, 0.04, -L],
        ],
        [0.59, 0.48, 0.53, 0.37, 0.42],
        lite ? 5 : 11,
        lite ? 5 : 19,
      ),
      m.foot,
    )
    part(
      joint,
      '爪尖',
      sweep(
        [
          [0, 0.06, -L + 0.2],
          [0, 0.15, -L - 0.39],
          [0, -0.024, -L - 0.95],
          [0, -0.64, -L - 1.31],
        ],
        [0.39, 0.3, 0.16, 0.012],
        lite ? 5 : 10,
        lite ? 4 : 11,
      ),
      m.bill,
    )
    toes.push(joint)
  }
  return { hock, toes }
}
// All sculpt profiles and joint locations below are in centimetres. The game API uses metres.
export function anatomy(scene, lite = false) {
  const m = plumageMaterials(),
    root = new T.Group()
  root.name = lite ? '竞赛乌鸦' : '北师大乌鸦'
  scene.add(root)
  const base = rig(root, '躯干根')
  base.scale.setScalar(0.01)
  const body = rig(base, '胸骨', 0, 16, 0)
  const shape = profile([
    [12.9, -5, 1, 2],
    [10, -4.72, 6.9, 7.25],
    [6.4, -2.9, 8.42, 10.14],
    [2, -0.12, 9.7, 12.74],
    [-2, 0.5, 9.47, 12.1],
    [-6, 0.11, 7.68, 9.93],
    [-8.7, -0.18, 4.5, 5.81],
    [-9.45, 0, 0.1, 0.12],
  ])
  part(body, '胸腹轮廓', surface(lite ? 18 : 52, lite ? 12 : 37, shape), m.coat)
  if (!lite) mantle(body, m.vane, shape, 'y', 17, 71, 1.94)
  const head = rig(body, '枕骨', 0, 11, -6.7)
  const skull = profile(
    [
      [-8.4, 0.03, 1.2, 1.8],
      [-7.47, 0.12, 4.49, 4.48],
      [-4.77, -0.06, 6.96, 6.7],
      [-0.56, -0.15, 7.86, 7.96],
      [3.54, -0.74, 7.55, 7.49],
      [7.35, -1.9, 5.04, 5.46],
      [9.63, -3.96, 0.07, 0.19],
    ],
    'z',
  )
  part(head, '圆顶与颊部', surface(lite ? 18 : 54, lite ? 12 : 38, skull, true), m.coat)
  if (!lite)
    mantle(
      head,
      m.vane,
      skull,
      'z',
      19,
      80,
      1.96,
      (u, t) => t < 0.31 && Math.abs(Math.min(u, 1 - u) - 0.224) < 0.037,
    )
  const eyes = [-1, 1].map((s) => eye(head, s, lite))
  const { jaw, grip } = mouth(head, m, lite)
  const wings = [-1, 1].map((s) => wing(body, s, m, lite))
  const fan = tail(body, m, lite)
  const feet = [-1, 1].map((s) => foot(base, m, s, lite))
  return { root, base, body, head, eyes, jaw, grip, wings, fan, feet, lite }
}
