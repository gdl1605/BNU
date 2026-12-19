import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { V, part, rig, surface, TAU } from './surface.js'
import { maps } from './maps.js'
import { gold } from './winter.js'

const { sin, cos, abs, PI } = Math

// The bone frame is in centimetres, with the beak pointing toward -Z.
function wire(points, radius, closed = false, segments = 24) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(points, closed), segments, radius, 7, closed)
}

function fabric(id) {
  const silk = id === 'silk'
  const tint = { silk: [249, 226, 184], trail: [44, 97, 73], bow: [27, 50, 92] }[id]
  const weave = maps('trimming-' + id, 256, 256, 1.15, (u, v, n) => {
    const thread = sin(42 * TAU * u) * cos(36 * TAU * v)
    const grain = 0.97 + thread * 0.052 + n * 0.14
    const dx = u * 3 + (Math.floor(v * 2) % 2) * 0.5
    const dotted = silk && Math.hypot((dx % 1) - 0.5, ((v * 2) % 1) - 0.5) < 0.175
    const [r, g, b] = dotted ? [176, 34, 48] : tint
    return [r * grain, g * grain, b * grain, thread * 0.11 + n * 0.12, (silk ? 0.4 : 0.64) + n * 0.12]
  })
  return new T.MeshPhysicalMaterial({
    ...weave,
    sheen: silk ? 0.56 : 0.37,
    sheenColor: silk ? 0xf3cfa8 : id === 'bow' ? 0x8196d7 : 0x70957c,
    sheenRoughness: silk ? 0.36 : 0.65,
    side: T.DoubleSide,
  })
}

function collar(root, cloth, id) {
  const bow = id === 'bow'
  const ring = surface(84, 20, (u, v) => {
    const a = TAU * u,
      t = TAU * v
    const roll = cos(t) * (bow ? 0.52 : 0.91) + 0.085 * sin(12 * a + 4 * t)
    const y = (bow ? 0.93 : 1.52) * sin(t) - 0.68 * cos(a) + 0.32 * sin(a * 2 + 0.2)
    return [(9.42 + roll) * sin(a), y, -(11.16 + roll) * cos(a)]
  })
  const uv = ring.attributes.uv
  // Keep the pattern a constant size around the neck rather than stretching one motif.
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 12 * uv.getX(i), 0.5 + 0.5 * sin(TAU * uv.getY(i)))
  part(root, '领带', ring, cloth)
}

function bowTie(root, cloth, metal) {
  const knot = rig(root, '绅士结', 0, -1.67, -11.72)
  const edges = []
  for (const side of [-1, 1]) {
    // Fold the ribbon back around its outer edge. Both plies pinch into the knot.
    function fold(u, t) {
      const a = TAU * u
      const span = (1 - cos(a)) * 0.5
      const f = t * 2 - 1
      const pleat = Math.sin(2.1 * PI * f) * (1 - span) * 0.43
      const x = side * (0.47 + 4.86 * span + 0.46 * span * f * f)
      const y = f * (0.89 + 1.62 * span) + 0.24 * span * side
      const z = 1.68 * span ** 2 + pleat - (0.66 + 0.32 * f * f) * sin(a)
      return new V(x, y, z)
    }
    part(knot, '藏蓝蝶翼', surface(40, 22, fold), cloth)
    for (const edge of [0.025, 0.975]) {
      edges.push(
        wire(
          Array.from({ length: 36 }, (_, i) => fold(i / 36, edge)),
          0.049,
          true,
          40,
        ),
      )
    }
  }
  part(knot, '金线锁边', mergeGeometries(edges), metal)
  part(
    knot,
    '束结',
    surface(28, 14, (u, v) => {
      const r = 1.0 + 0.12 * sin(PI * v) + 0.035 * sin(8 * TAU * v)
      return [r * sin(TAU * u), 2.35 * (v - 0.5), -r * cos(TAU * u)]
    }),
    cloth,
  )
  const pin = part(knot, '菱形领针', new T.OctahedronGeometry(0.62), metal)
  pin.scale.z = 0.4
  pin.position.z = -1.12
  return knot
}

function neckerchief(root, cloth, metal) {
  const knot = rig(root, '丝巾结', 3.84, -1.15, -11.18)
  const binding = new T.MeshStandardMaterial({ color: 0xb12e3b, roughness: 0.52, side: T.DoubleSide })
  const edges = []
  for (const side of [-1, 1]) {
    const ribbon = rig(knot, '燕尾', side * 0.27, 0, side * 0.25)
    ribbon.rotation.z = side === 1 ? 0.37 : -0.22
    const length = side === 1 ? 5.55 : 7.48
    function point(u, t) {
      const f = u * 2 - 1
      const x = f * (0.54 + t * 1.28)
      const y = -length * t - (1 - abs(f)) * 1.36 * t * t
      const z = 0.28 * sin(t * 7 + f) + 0.11 * sin(PI * f) + t * t * (side === 1 ? 1.64 : 0.32)
      return new V(x, y, z)
    }
    const sheet = surface(12, 22, point)
    const uv = sheet.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 2.2)
    part(ribbon, '红豆丝巾', sheet, cloth)
    ribbon.updateMatrix()
    const hem = []
    for (let i = 0; i <= 14; i++) hem.push(point(0, i / 14))
    for (let i = 1; i <= 12; i++) hem.push(point(i / 12, 1))
    for (let i = 1; i <= 14; i++) hem.push(point(1, 1 - i / 14))
    edges.push(wire(hem, 0.084, false, 54).applyMatrix4(ribbon.matrix))
  }
  part(knot, '红绸滚边', mergeGeometries(edges), binding)
  part(
    knot,
    '玫瑰扣',
    surface(32, 16, (u, v) => {
      const a = TAU * u,
        t = TAU * v,
        r = 1.09 + 0.33 * cos(t)
      return [r * sin(a), 0.83 * sin(t) + 0.44 * sin(2 * a), -r * cos(a)]
    }),
    binding,
  )
  part(knot, '扣珠', new T.SphereGeometry(0.32, 14, 9), metal).position.z = -1.36
  return knot
}

function trailScarf(root, cloth, metal) {
  const bib = rig(root, '山径方巾', 0, -0.15, -11.52)
  function point(u, v) {
    const f = 2 * u - 1
    const x = 7.45 * f * (1 - 0.978 * v)
    const y = 0.65 * f * f - 8.35 * v + 0.26 * sin(PI * f)
    const z = x * x * 0.073 + 1.41 * v * v - 0.42 * sin(PI * v) + 0.21 * cos(5 * PI * f) * (1 - v)
    return new V(x, y, z)
  }
  part(bib, '松柏绿三角巾', surface(36, 20, point), cloth)
  const seams = []
  for (const u of [0.025, 0.975]) {
    const points = Array.from({ length: 19 }, (_, i) => point(u, i / 18))
    seams.push(wire(points, 0.071, false, 24))
  }
  part(bib, '亚麻压线', mergeGeometries(seams), new T.MeshStandardMaterial({ color: 0xe1cd9a }))
  const leather = new T.MeshStandardMaterial({ color: 0x854523, roughness: 0.58, side: T.DoubleSide })
  const tab = rig(bib, '皮扣', 0, -1.45, -0.22)
  part(
    tab,
    '皮革搭袢',
    surface(28, 15, (u, v) => {
      const a = TAU * u
      return [1.11 * sin(a), 3.18 * v - 0.21 * cos(2 * a), -(0.65 + 0.49 * v) * cos(a)]
    }),
    leather,
  )
  part(tab, '黄铜铆钉', new T.SphereGeometry(0.34, 16, 10), metal).position.set(0, 0.71, -0.76)
  const buckle = part(tab, '登山扣', new T.TorusGeometry(0.85, 0.142, 9, 28), metal)
  buckle.position.set(0, -0.69, -0.51)
  return bib
}

export function makeNeck(body, id) {
  const root = rig(body, '颈饰 · ' + id, 0, 6.29, -3.28)
  const cloth = fabric(id)
  collar(root, cloth, id)
  const bib = { bow: bowTie, silk: neckerchief, trail: trailScarf }[id](root, cloth, gold())
  let sway = 0,
    speed = 0
  function tick(b, dt, t, air, flap, phase, lash) {
    const flutter = flap * sin(phase - 0.4)
    const target = 0.28 * b.bank + 0.08 * flutter + 0.048 * sin(3.1 * t)
    const h = Math.min(dt, 0.045)
    speed += h * (82 * (target - sway) - 13 * speed)
    sway += speed * h
    bib.rotation.z = sway * (id === 'silk' ? 1 : 0.44)
    bib.rotation.x = id === 'bow' ? -0.08 : 0.08 + air * 0.1 + 0.05 * flutter + lash * 0.07
    root.position.y = 6.29 - 0.43 * air - b.peck * 0.64
  }
  return { root, tick }
}

// Fit a slightly convex lens to each lateral eye, rather than putting a flat
// rectangle in front of the beak. The frame and tinted glass share the contour.
export function makeGlasses(head, id) {
  const root = rig(head, '眼饰 · ' + id, 0, 1.19, 0)
  const rose = id === 'rose',
    pilot = id === 'shades'
  const metal = gold()
  const frame = rose
    ? new T.MeshPhysicalMaterial({ color: 0xb5324b, clearcoat: 0.71, roughness: 0.32 })
    : metal
  const lens = new T.MeshPhysicalMaterial({
    color: rose ? 0xff819b : pilot ? 0x203649 : 0xcfe7f2,
    transparent: true,
    opacity: rose ? 0.42 : pilot ? 0.88 : 0.13,
    depthWrite: false,
    roughness: 0.14,
    clearcoat: 0.67,
    clearcoatRoughness: 0.085,
    envMapIntensity: pilot ? 0.84 : 0.4,
    side: T.DoubleSide,
  })
  lens.forceSinglePass = true
  const rims = [],
    wires = [],
    lenses = []
  function contour(sign, angle, t = 1) {
    const c = cos(angle),
      s = sin(angle)
    let x = 2.71 * c,
      y = 2.71 * s
    if (pilot) {
      x = c * (2.96 + 0.23 * s)
      y = s * (2.47 - 0.29 * c) - 0.18 * c - 0.23 * s * s
    } else if (rose) {
      x = 2.94 * c ** 3
      y = 0.171 * (19 * s - 2 * s * s - 8 * s ** 3 - 8 * s ** 4 + 6)
    }
    const depth = 0.31 * (1 - t * t)
    return new V(sign * (6.86 + 0.762 * x * t + 0.648 * depth), y * t, -6.73 + 0.648 * x * t - 0.762 * depth)
  }
  for (const sign of [-1, 1]) {
    const rim = Array.from({ length: 64 }, (_, i) => contour(sign, (TAU * i) / 64))
    rims.push(wire(rim, rose ? 0.215 : pilot ? 0.149 : 0.109, true, 74))
    lenses.push(surface(64, 9, (u, v) => contour(sign, u * TAU, v), sign < 0))
    const end = contour(sign, 0)
    wires.push(
      wire(
        [
          end,
          new V(sign * 9.23, end.y, -3.85),
          new V(sign * 8.71, 0.15, 0.4),
          new V(sign * 7.85, -0.12, 3.51),
          new V(sign * 6.28, -1.04, 5.48),
        ],
        0.128,
      ),
    )
    wires.push(new T.SphereGeometry(0.255, 10, 7).translate(end.x, end.y, end.z))
  }
  const left = contour(-1, PI),
    right = contour(1, PI)
  wires.push(
    wire([left, new V(-3.54, 1.04, -9.06), new V(0, 1.54, -9.49), new V(3.54, 1.04, -9.06), right], 0.126),
  )
  if (pilot) {
    wires.push(wire([contour(-1, PI * 0.78), new V(0, 2.41, -8.96), contour(1, PI * 0.78)], 0.108))
  }
  part(root, '镜圈', mergeGeometries(rims), frame)
  part(root, '镜腿与鼻梁', mergeGeometries(wires), metal)
  const glass = part(root, '弧面镜片', mergeGeometries(lenses), lens)
  glass.castShadow = false
  glass.renderOrder = 2
  return { root }
}
