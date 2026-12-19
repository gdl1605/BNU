import * as T from 'three'
import { V, Vanes, rig, part } from './surface.js'
import { clamp } from './maps.js'
const up = new V(0, 1, 0)
const tips = [
  [41, -4.8],
  [45, -1],
  [46.3, 3.1],
  [45.7, 7.5],
  [44.2, 11.6],
  [41.8, 14.9],
  [39, 17.2],
  [35.7, 19.2],
  [32.7, 20.6],
  [30, 21.2],
]
function mantlePoint(t, x, y) {
  // Fold around the curved flank, taper into the rump.
  const u = Math.max(0, t - 6) / 20
  return new V(
    4.44 + 1.39 * Math.sin(t * 0.182) - 5 * u * u - 0.043 * (x + 2) ** 2 + y * 0.65,
    x - y * 0.33 - t * 0.18,
    t,
  )
}
export function wing(body, sign, m, lite) {
  const shoulder = rig(body, sign > 0 ? '左肩' : '右肩', 4.3 * sign, 3.3, -6.1)
  shoulder.scale.x = sign
  const fan = new Vanes(lite)
  function insert(a, b, width, amp, tone, long, z0, z1, y0, y1, level) {
    const side = new V(b.z - a.z, 0, a.x - b.x).normalize()
    fan.add(a, b, side, up, width, amp, tone, long, (r, w, depth) => {
      const z = z0 + (z1 - z0) * r
      const y = T.MathUtils.lerp(y0, y1, r) + w * 0.74
      return mantlePoint(z, y, level + depth * 0.55)
    })
  }
  for (let i = 0; i < 10; i++) {
    const [x, z] = tips[i],
      f = i / 9
    insert(
      new V(19.6 - 2 * f, 1.2 - f * 0.5, -3.1 + f * 7.8),
      new V(x, -2.4 + f * 2.7, z),
      2.43,
      0.94,
      1.02,
      true,
      7 + f,
      27.7 - 6.8 * f,
      -0.6 - 4 * f,
      -0.3 - 4.1 * f,
      0,
    )
  }
  for (let i = 0; i < 14; i++) {
    const f = i / 13
    insert(
      new V(19 * (1 - f), 0.91, 1.15 + 1.36 * f),
      new V(27.4 - 27 * f, -0.1, 21.4 + Math.sin(f * 3.9) * 1.13 - 5.2 * f),
      2.15,
      1.06,
      1.11,
      true,
      5.7 - 3 * f,
      22.5 - 10 * f,
      -1.8 - 4 * f,
      -1.1 - 6 * f,
      0.47,
    )
  }
  const layers = lite ? 2 : 4
  for (let row = 0; row < layers; row++) {
    const t = row / (layers - 1),
      count = lite ? 8 : 17 + row
    for (let i = 0; i < count; i++) {
      const f = (i + 0.35 * (row % 2)) / (count - 0.4),
        x = f * 22.5
      const z = -2.2 - 2.4 * Math.sin(f * 1.78) + 4 * (1 - f) ** 4
      const y = 1 + row * 0.52 + 0.6 * Math.sin(f * 3.14)
      const length = 14.9 - 3.1 * t * 3 + fan.rnd() - 0.65
      insert(
        new V(x, y, z),
        new V(x + f * (11 - 7 * t), y - 0.75, z + length - 3 * f ** 6),
        1.86 - 0.55 * t,
        1.15,
        1.24 + row * 0.035,
        false,
        -1 + 12 * f,
        7.6 + f * 10 - t * 4.7 + fan.rnd() * 0.93,
        -0.1 + f * 1.45 + t * 2.23,
        -5.2 + f * 5 + t * 4.68 + fan.rnd() * 0.81,
        1.12 + row * 0.2,
      )
    }
  }
  const g = fan.geometry()
  const skinIndices = [],
    skinWeights = []
  for (let i = 0; i < g.attributes.position.count; i++) {
    const x = g.attributes.position.getX(i)
    const j = x > 16 ? 1 : 0
    const w = clamp((x - (j ? 16 : 6)) / (j ? 10 : 9))
    const t = w * w * (3 - 2 * w)
    skinIndices.push(j, j + 1, 0, 0)
    skinWeights.push(1 - t, t, 0, 0)
  }
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(skinIndices, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(skinWeights, 4))
  const o = new T.SkinnedMesh(g, m.vane)
  o.name = '初级飞羽 · 次级飞羽 · 覆羽'
  o.castShadow = true
  o.receiveShadow = true
  o.frustumCulled = false
  shoulder.add(o)
  const arm = rig(o, '肱骨'),
    elbow = rig(arm, '肘', 10, 1, 2),
    wrist = rig(elbow, '腕', 10, 0, -4)
  o.updateWorldMatrix(true, true)
  o.bind(new T.Skeleton([arm, elbow, wrist]))
  o.morphTargetInfluences[0] = 1
  return { shoulder, arm, elbow, wrist, o }
}
export function tail(body, m, lite) {
  const fan = new Vanes(lite),
    base = rig(body, '尾综骨', 0, 1.5, 8.2)
  for (let i = -6; i <= 6; i++) {
    const f = i / 6
    fan.add(
      new V(f * 2.9, 1.8 - Math.abs(f), -1),
      new V(f * 9.2, -2.2 - 0.82 * f * f, 18 - 3 * f * f),
      new V(1, 0, -f * 0.27),
      up,
      2,
      0.91,
      1.04,
      true,
    )
  }
  if (!lite)
    for (let row = 0; row < 3; row++)
      for (let i = -5; i <= 5; i++) {
        const f = i / 5
        fan.add(
          new V(f * 4, 3.3 + 0.34 * row - Math.abs(f), -2),
          new V(5.9 * f, 1.32 - 2 * f * f, 9 - row * 2 - f * f),
          new V(1, 0, -f * 0.2),
          up,
          1.81,
          0.77,
          1.16,
        )
      }
  part(base, '尾羽与覆尾羽', fan.geometry(), m.vane)
  return base
}
