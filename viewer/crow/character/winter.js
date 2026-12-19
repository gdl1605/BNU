import * as T from 'three'
import { V, part, surface, indexed, sweep, rig, TAU } from './surface.js'
import { maps, random } from './maps.js'
const { sin, cos, abs, min, max, PI, floor } = Math
// Repeating eight-point snowflake picked out in individual knitted stitches.
const snow = [
  '.......#.......',
  '......###......',
  '..#....#....#..',
  '...##..#..##...',
  '...###.#.###...',
  '.....#####.....',
  '.#...#####...#.',
  '###############',
  '.#...#####...#.',
  '.....#####.....',
  '...###.#.###...',
  '...##..#..##...',
  '..#....#....#..',
  '......###......',
  '.......#.......',
]
function yarn(name, pattern = false, strip = false) {
  const reps = strip ? 1 : pattern ? 8 : 4
  const set = maps(name, strip ? 384 : 1024, 512, 1.25, (u, v, n) => {
    const tx = u * reps * 22,
      ty = v * (strip ? 43 : 21)
    const x = floor(tx) % 22,
      y = floor(ty) % 21
    const white =
      pattern && (snow[y - 3]?.[x - 4] === '#' || y === 1 || y === 19 || (x % 11 === 1 && y % 7 === 3))
    const wave = abs((tx % 1) - 0.5),
      knit = sin(TAU * (ty + wave * 0.9)) + 0.64 * cos(wave * 11)
    const height = 0.13 * knit + 0.11 * n
    const f = 1 + knit * 0.082 + n * 0.35
    const color = white ? [246, 225, 196] : pattern ? [144, 22, 29] : [144, 13, 22]
    return [...color.map((c) => f * c), height, 0.79 + n * 0.15, 0.91 + 0.04 * knit]
  })
  return new T.MeshPhysicalMaterial({
    ...set,
    side: T.DoubleSide,
    sheen: 0.57,
    sheenColor: 0xb54c3b,
    sheenRoughness: 0.86,
  })
}
export function gold() {
  const set = maps('gold', 256, 256, 0.4, (x, y, n) => {
    const wear = sin(128 * x + sin(y * 23)) ** 64 * n
    return [
      235 + n * 21,
      161 + n * 16,
      64 + n * 17,
      n * 0.032 + wear * 0.31,
      0.26 + n * 0.075 + wear * 0.3,
      1,
      0.94 + wear * 0.1,
    ]
  })
  return new T.MeshStandardMaterial({ ...set, metalness: 1, side: T.DoubleSide })
}
function fleece(parent, fn, count) {
  const m = new T.MeshStandardMaterial({ color: 0xece2d4, roughness: 0.96, side: T.DoubleSide })
  part(parent, '羊羔绒', surface(86, 28, fn), m)
  const pos = [],
    ix = [],
    uv = [],
    rnd = random(count)
  for (let i = 0; i < count; i++) {
    const u = rnd(),
      v = rnd(),
      a = fn(u, v)
    const n = fn(u + 0.002, v)
      .sub(a)
      .cross(fn(u, v + 0.002).sub(a))
      .normalize()
    const tip = a.clone().addScaledVector(n, 0.05 + rnd() * 0.32)
    tip.x += 0.24 * (rnd() - 0.5)
    tip.y += 0.23 * (rnd() - 0.5)
    tip.z += 0.21 * (rnd() - 0.5)
    const k = pos.length / 3
    pos.push(...a, ...tip, a.x + 0.058 * rnd(), a.y + 0.068 * rnd(), a.z + 0.082 * rnd())
    uv.push(0, 0, 0.5, 1, 1, 0)
    ix.push(k, k + 1, k + 2)
  }
  part(parent, '绒毛边', indexed(pos, uv, ix), m)
}
function santa(head) {
  const hat = rig(head, '圣诞帽', 0, 5.18, 0.51)
  hat.rotation.z = -0.13
  hat.rotation.x = 0.16
  const red = yarn('felt')
  // The cross-sections tilt with the drooping tip of the cap.
  const line = new T.CatmullRomCurve3(
    [
      [0, -0.27, 0],
      [0.1, 2.3, 0.44],
      [1.52, 5.26, 1.33],
      [4.73, 6.4, 3.05],
      [7.89, 5.42, 4.83],
      [9.5, 2.64, 6.17],
      [10, 0, 6.57],
    ].map((p) => new V(...p)),
  )
  const cap = surface(72, 43, (u, t) => {
    const a = TAU * u
    const p = line.getPoint(t),
      d = line.getTangent(t),
      s = new V(-0.54, 0, 0.842)
    const n = d.clone().cross(s).normalize()
    const radius =
      7.28 *
      (1 - t) ** 1.2 *
      (1 + 0.036 * sin(12 * a + 3 * t) + 0.043 * cos(7 * a + 9 * t) + 0.036 * sin(29 * t + 3 * sin(a)))
    return p.addScaledVector(n, radius * cos(a)).addScaledVector(s, radius * sin(a))
  })
  part(hat, '软帽与垂褶', cap, red)
  fleece(
    hat,
    (u, v) => {
      const a = TAU * u,
        b = TAU * v,
        f = 1 + 0.05 * cos(17 * a + b * 3) + 0.09 * sin(29 * a + 2 * b)
      const r = 6.66 + 1.22 * cos(b) * f
      return new V(r * sin(a), 1.57 * sin(b) * f + 0.13 * sin(6 * a), -1.05 * r * cos(a))
    },
    6900,
  )
  const string = rig(hat, '帽穗', 9.45, 2.51, 6.12)
  const pom = rig(string, '帽球', 0.56, -2.4, 0.45)
  fleece(
    pom,
    (u, v) => {
      const a = u * TAU,
        b = v * PI
      const r = 2.08 * (1 + 0.037 * sin(11 * a + 17 * b) + 0.064 * cos(12 * b + a * 9))
      return new V(r * cos(a) * sin(b), r * cos(b), r * sin(a) * sin(b))
    },
    3000,
  )
  const sprig = rig(hat, '冬青', 5.47, 0.04, -5.33)
  sprig.rotation.y = 2.31
  const green = new T.MeshStandardMaterial({ color: 0x345326, roughness: 0.55, side: T.DoubleSide })
  for (const angle of [-1.44, -0.45, 0.9]) {
    const leaf = part(
      sprig,
      '锯齿叶',
      surface(8, 24, (u, v) => {
        const x = (u - 0.5) * 2
        return [
          x * 1.11 * sin(PI * v) ** 0.58 * (1 + 0.28 * cos(v * TAU * 4)),
          3.84 * v,
          0.31 * abs(x) + 0.18 * sin(PI * v) + v * 0.67,
        ]
      }),
      green,
    )
    leaf.rotation.z = angle
  }
  for (const [x, y, z] of [
    [0.54, 0.35, 0.68],
    [-0.59, 0.32, 0.86],
    [0, -0.55, 0.93],
  ]) {
    part(
      sprig,
      '冬青果',
      new T.SphereGeometry(0.61, 18, 12),
      new T.MeshPhysicalMaterial({ color: 0xb00d17, clearcoat: 0.64, roughness: 0.37 }),
    ).position.set(x, y, z)
  }
  return { hat, string }
}
function bell(collar) {
  const pivot = rig(collar, '铃扣', -2, -1, -10.61)
  const metal = gold()
  part(pivot, '挂环', new T.TorusGeometry(0.56, 0.14, 10, 24), metal)
  const curve = [
    [0.04, -0.43],
    [0.64, -0.51],
    [1.08, -0.86],
    [1.17, -1.58],
    [1.34, -2.08],
    [1.62, -2.32],
    [1.6, -2.52],
    [1.43, -2.58],
    [1.37, -2.33],
    [0.92, -1.44],
    [0.03, -1.43],
  ]
  part(
    pivot,
    '铜铃',
    new T.LatheGeometry(
      curve.map((p) => new T.Vector2(...p)),
      42,
    ),
    metal,
  )
  const bead = part(pivot, '铃舌', new T.SphereGeometry(0.51, 18, 12), metal)
  bead.position.y = -2.59
  return pivot
}
function scarf(body) {
  const collar = rig(body, '针织围巾', 0, 6.78, -3.58)
  const wool = yarn('jacquard', true)
  const loop = surface(112, 36, (u, v) => {
    const a = u * TAU,
      b = v * TAU
    const r = 9.13 + 1.33 * cos(b) + 0.15 * sin(12 * a + 3 * b)
    return [r * sin(a), 2.22 * sin(b) + 0.59 * cos(a - 0.4) - 0.79 * sin(a), -1.098 * r * cos(a)]
  })
  const uv = loop.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setY(i, 0.5 + 0.5 * sin(TAU * uv.getY(i)))
  part(collar, '雪花围巾', loop, wool)
  const tape = yarn('strip', true, true)
  function ribbon(rear) {
    const knot = rig(collar, '围巾结', rear ? -1 : 2.18, rear ? 1.1 : -0.34, rear ? 10.14 : -11.03)
    const length = rear ? 13.7 : 8.95
    const g = surface(
      16,
      30,
      (u, t) => {
        const x = 2 * u - 1
        return [
          x * (2.32 - 0.22 * sin(PI * t)),
          -t * length,
          0.25 * cos(x * 5 + t * 3) + 0.26 * sin(7 * t) - x * x * 0.22,
        ]
      },
      true,
    )
    part(knot, '围巾尾', g, tape)
    const red = new T.MeshStandardMaterial({ color: 0x96191e, roughness: 0.9 })
    for (let i = -5; i <= 5; i++) {
      const x = i * 0.434
      part(
        knot,
        '流苏',
        sweep(
          [
            [x, -length + 0.3, 0],
            [x + 0.11, -length - 0.82, 0.21],
            [x * 1.16, -length - 2.19 - 0.31 * cos(i), 0.4],
          ],
          [0.14, 0.18, 0.12],
          6,
          6,
        ),
        red,
      )
    }
    return knot
  }
  return { collar, front: ribbon(false), back: ribbon(true), jingle: bell(collar) }
}
export function winter(rig) {
  const { hat, string } = santa(rig.head)
  const { collar, front, back, jingle } = scarf(rig.body)
  let wind = 0,
    swing = 0,
    velocity = 0
  function show(cap, scarf = cap) {
    hat.visible = cap
    collar.visible = scarf
  }
  function tick(b, dt, t, air, flap, phase, lash) {
    if (!hat.visible && !collar.visible) return
    const speed = Math.min(1, b.v.length() / 9),
      beat = sin(phase) * flap
    const target = b.bank * 0.91 + 0.19 * beat + 0.23 * sin(t * 12) * speed
    const h = min(dt, 0.047)
    velocity += h * (82 * (target - swing) - 12 * velocity)
    swing += h * velocity
    wind = T.MathUtils.damp(wind, speed, 5, dt)
    string.rotation.set(-wind * 0.31 + 0.12 * sin(t * 2), 0, 0.19 + swing * 0.41 + 0.65 * air)
    hat.position.y = 5.18 + air * 0.64
    front.rotation.set(0.13 + 0.09 * beat + 0.05 * wind, 0.13, 0.26 + 0.13 * sin(t * 3) + swing * 0.33)
    back.rotation.set(
      -1.25 - wind * 0.12 - 0.08 * beat - 0.08 * sin(t * 4),
      0.38 + swing * 0.34,
      -0.12 - 0.12 * lash,
    )
    jingle.rotation.set(0.28 + 0.17 * sin(phase) + 0.23 * wind, 0.15 * sin(t * 6), swing + 0.08 * sin(t * 5))
  }
  return { hat, collar, front, back, jingle, string, show, tick }
}
