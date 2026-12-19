import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { maps, random } from './maps.js'
import { part, profile, rig, surface, sweep, TAU, V } from './surface.js'
import { gold } from './winter.js'

const { sin, cos, PI, abs } = Math

// Neutral weave shared by the caps. The beret has much less directional nap than the canvas.
function cloth(color, wool = false) {
  const weave = maps(wool ? 'boiled-wool' : 'hat-twill', 512, 192, 1.22, (u, v, n) => {
    const yarn = wool
      ? sin(37 * TAU * u + 2 * sin(12 * TAU * v)) * 0.35
      : cos(142 * TAU * u) * cos(46 * TAU * v) + 0.42 * sin(TAU * (82 * u - 29 * v))
    const shade = 229 + 18 * yarn + (wool ? 76 : 48) * n
    return [shade, shade, shade, 0.1 * yarn + 0.24 * n, 0.78 + n * 0.15, 0.96 + 0.04 * yarn]
  })
  return new T.MeshPhysicalMaterial({
    ...weave,
    color,
    side: T.DoubleSide,
    sheen: wool ? 0.48 : 0.21,
    sheenColor: color,
    sheenRoughness: 0.82,
  })
}

// Circumferential binding follows the same path as the base fabric.
function welt(parent, path, radius, material) {
  const points = Array.from({ length: 64 }, (_, i) => new V(...path(i / 64)))
  const curve = new T.CatmullRomCurve3(points, true)
  return part(parent, '包边', new T.TubeGeometry(curve, 80, radius, 6, true), material)
}

function scholar(root) {
  const blue = cloth(0x213256)
  const metal = gold()
  const silk = new T.MeshStandardMaterial({ color: 0xe5ac38, roughness: 0.46, metalness: 0.21 })
  const crown = profile([
    [4.45, 0, 7.28, 7.5],
    [3.42, 0, 7.02, 7.34],
    [1.1, 0, 6.96, 7.14],
    [0.06, 0, 7.33, 7.5],
    [-0.1, 0, 7.19, 7.38],
    [0.03, 0, 6.15, 6.31],
  ])
  const shape = (u, v) => {
    const p = crown(u, v)
    p.y += (1 - v) * 0.05 + v * (0.5 * cos(TAU * u) - 0.27 * cos(2 * TAU * u))
    return p
  }
  part(root, '藏青帽墙', surface(60, 16, shape), blue)
  welt(root, (u) => shape(u, 0.57), 0.059, silk)
  // Slightly rolled corners keep the square silhouette crisp at a distance.
  const board = rig(root, '方帽板', 0, 4.41, 0)
  board.rotation.x = -0.052
  board.rotation.y = -0.13
  part(board, '绸面帽板', new RoundedBoxGeometry(20.7, 0.69, 20.7, 2, 0.23), blue)
  const edge = new T.MeshStandardMaterial({ color: 0x4d6382, roughness: 0.62 })
  part(board, '滚边', new RoundedBoxGeometry(20.77, 0.1, 20.77, 2, 0.045), edge)
  part(board, '帽纽', new T.SphereGeometry(0.59, 20, 10), metal).scale.y = 0.93
  const cord = sweep(
    [
      [0, 0.43, 0],
      [3, 0.47, 1],
      [7, 0.47, 2.14],
      [10.16, 0.47, 2.6],
      [10.52, 0.25, 2.64],
      [10.6, -0.25, 2.64],
    ],
    [0.14, 0.13, 0.13],
    9,
    32,
  )
  part(board, '丝绳', cord, silk)
  const pendulum = rig(board, '垂穗', 10.6, -0.2, 2.64)
  part(pendulum, '吊索', new T.CylinderGeometry(0.113, 0.136, 2.96, 9), silk).position.y = -1.42
  part(pendulum, '穗结', new T.SphereGeometry(0.49, 16, 10), silk).position.y = -2.87
  part(pendulum, '鎏金箍', new T.CylinderGeometry(0.38, 0.46, 0.57, 18), metal).position.y = -3.36
  const rnd = random(624)
  const tassels = Array.from({ length: 19 }, (_, i) => {
    const a = (TAU * i) / 19,
      r = 0.65 + rnd() * 0.31
    return sweep(
      [
        [0.22 * sin(a), -3.51, 0.22 * cos(a)],
        [0.48 * sin(a), -4.5, 0.47 * cos(a)],
        [r * sin(a + 0.17), -7.32 - rnd() * 0.57, r * cos(a + 0.17)],
      ],
      [0.1, 0.145, 0.095],
      5,
      6,
    )
  })
  part(pendulum, '金丝流苏', mergeGeometries(tassels), silk)
  let angle = 0,
    velocity = 0,
    trail = 0
  return (b, dt, t, air, flap, phase, lash) => {
    if (!root.visible) return
    const h = Math.min(dt, 0.046)
    const target = 0.06 + 0.23 * b.bank + 0.053 * sin(t * 2.7) + 0.12 * flap * sin(phase)
    velocity += h * (60 * (target - angle) - 7 * velocity)
    angle += velocity * h
    trail = T.MathUtils.damp(trail, Math.min(1, b.v.length() / 10), 6, dt)
    pendulum.rotation.set(-trail * 0.84 - air * 0.11, 0, Math.max(-0.12, angle) + 0.12 * lash)
  }
}

function painter(root) {
  const wool = cloth(0x9d273d, true)
  const band = cloth(0x501a29)
  const crown = profile([
    [5.32, 0, 0.025, 0.025],
    [5.5, 0, 2.65, 2.81],
    [4.83, 0, 6.63, 7.09],
    [3.08, 0, 8.93, 9.22],
    [1.73, 0, 9.34, 9.48],
    [0.72, 0, 8.19, 8.4],
    [0.55, 0, 6.6, 6.75],
  ])
  const cap = (u, v) => {
    const p = crown(u, v),
      a = TAU * u
    const fold = sin(PI * v) * (0.11 * sin(9 * a + 4 * v) + 0.06 * cos(15 * a - 3 * v))
    p.x += -1.08 * (1 - v ** 5) + fold * sin(a)
    p.z += 0.55 * (1 - v) - fold * cos(a)
    p.y += 0.104 * p.x + fold
    return p
  }
  part(root, '酒红羊毛毡', surface(76, 26, cap), wool)
  part(
    root,
    '罗纹帽口',
    surface(
      64,
      8,
      profile([
        [1.34, 0, 7, 7.25],
        [0.31, 0, 7.37, 7.57],
        [-0.1, 0, 7.18, 7.31],
        [0.04, 0, 6.08, 6.21],
      ]),
    ),
    band,
  )
  part(
    root,
    '帽蒂',
    sweep(
      [
        [-1, 5.17, 0.55],
        [-1.15, 5.85, 0.59],
        [-1.52, 6.08, 0.58],
      ],
      [0.27, 0.24, 0.12],
      10,
      12,
    ),
    wool,
  )
  // Pin the brooch to the sloping wall. The incised barbs and spine are separate forms.
  const metal = gold()
  const anchor = rig(root, '金羽别针', ...cap(0.121, 0.62))
  anchor.rotation.y = 2.36
  const pin = rig(anchor, '羽徽', 0, 0, 0.2)
  pin.rotation.z = 0.94
  const vane = surface(6, 32, (u, v) => {
    const s = 2 * u - 1
    const notch = Math.round(v * 32) % 4 === (s > 0 ? 0 : 2) && abs(s) > 0.98
    const w = (0.53 + s * 0.09) * sin(PI * v) ** 0.67
    return [
      0.5 * v * v + s * w * (notch ? 0.42 : 1),
      3.16 * v - 1.34 + abs(s) * 0.26,
      0.11 * (1 - abs(s)) - 0.08 * v,
    ]
  })
  part(pin, '羽片', vane, metal)
  part(
    pin,
    '羽轴',
    sweep(
      [
        [0, -1.83, 0.08],
        [0.1, 0, 0.09],
        [0.47, 1.76, 0.03],
      ],
      [0.068, 0.054, 0.017],
      6,
      13,
    ),
    metal,
  )
}

function ranger(root) {
  const cotton = cloth(0xc3a574)
  const leather = new T.MeshStandardMaterial({ color: 0x522e1d, roughness: 0.57, side: T.DoubleSide })
  const brim = (u, v) => {
    const a = TAU * u,
      r = 6.03 + v * 5.69
    const rim = 0.44 * sin(a * 2 + 0.75) + 1.28 * sin(a) ** 4 - 0.68
    return [sin(a) * r, v * v * rim - 0.31 * sin(PI * v), -cos(a) * (r + 0.72)]
  }
  part(root, '棉帆布宽檐', surface(84, 10, brim), cotton)
  welt(root, (u) => brim(u, 1), 0.135, cloth(0x7d5638))
  welt(root, (u) => brim(u, 0.935), 0.034, cloth(0xe2cb9d))
  const crown = profile([
    [4.67, 0, 0.02, 0.02],
    [4.78, 0, 1.92, 3.36],
    [5.73, 0, 4.41, 5.25],
    [5.07, 0, 5.81, 6.13],
    [2.23, 0, 6.75, 7.04],
    [-0.15, 0, 7.26, 7.56],
  ])
  part(
    root,
    '捏褶帽冠',
    surface(68, 24, (u, v) => {
      const p = crown(u, v),
        a = TAU * u
      const pinch = Math.exp(-(((v - 0.58) / 0.19) ** 2 + ((cos(a) - 0.73) / 0.15) ** 2))
      p.x *= 1 - pinch * 0.17
      p.z *= 1 - pinch * 0.12
      p.y += 0.24 * cos(2 * a) * sin(PI * v)
      return p
    }),
    cotton,
  )
  part(
    root,
    '深棕皮带',
    surface(
      64,
      6,
      profile([
        [1.73, 0, 7.06, 7.44],
        [1.52, 0, 7.15, 7.5],
        [0.25, 0, 7.35, 7.68],
        [0.13, 0, 7.29, 7.61],
      ]),
    ),
    leather,
  )
  const buckle = rig(root, '黄铜日字扣', 6.04, 0.93, -4.26)
  buckle.rotation.y = 2.18
  const metal = gold()
  const bars = []
  for (const s of [-1, 1]) {
    bars.push(new RoundedBoxGeometry(2.08, 0.17, 0.2, 1, 0.08).translate(0, s * 0.71, 0.12))
    bars.push(new RoundedBoxGeometry(0.17, 1.48, 0.2, 1, 0.08).translate(s * 0.96, 0, 0.12))
  }
  bars.push(new RoundedBoxGeometry(0.15, 1.41, 0.19, 1, 0.07).translate(0, 0, 0.19))
  part(buckle, '扣框', mergeGeometries(bars), metal)
}

export function makeHat(head, id) {
  const build = { scholar, painter, ranger }[id]
  if (!build) throw Error('未知头饰 ' + id)
  const root = rig(head, id, 0, 4.47, 0.09)
  root.rotation.x = 0.064
  return { root, tick: build(root) ?? (() => {}) }
}
