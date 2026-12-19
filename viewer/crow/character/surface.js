import * as T from 'three'
import { clamp, random } from './maps.js'
export const V = T.Vector3,
  TAU = Math.PI * 2
export function rig(parent, name, x = 0, y = 0, z = 0) {
  const bone = new T.Bone()
  bone.name = name
  bone.position.set(x, y, z)
  parent.add(bone)
  return bone
}
export function part(parent, name, g, m) {
  const obj = new T.Mesh(g, m)
  obj.name = name
  obj.castShadow = obj.receiveShadow = true
  parent.add(obj)
  return obj
}
export function indexed(pos, uv, ix) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}
export function surface(cols, rows, fn, reverse = false) {
  const pos = [],
    uv = [],
    ix = []
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= cols; x++) {
      const u = x / cols,
        v = y / rows,
        a = pos.length / 3,
        b = a - cols - 1
      pos.push(...fn(u, v))
      uv.push(u, v)
      if (x * y) ix.push(b - 1, b, a, b - 1, a, a - 1)
    }
  if (reverse) ix.reverse()
  return indexed(pos, uv, ix)
}
// A cubic profile carries longitudinal coordinate, eccentricity and two independent radii.
export function profile(knots, axis = 'y') {
  const curve = new T.CatmullRomCurve3(
    knots.map(([a, b, c]) => new V(a, b, c)),
    false,
    'catmullrom',
  )
  const other = new T.CatmullRomCurve3(
    knots.map(([a, b, , d]) => new V(a, b, d)),
    false,
    'catmullrom',
  )
  return (u, v) => {
    const { x: a, y: b, z: c } = curve.getPoint(clamp(v)),
      d = other.getPoint(clamp(v)).z
    const x = Math.sin(TAU * u) * c,
      z = Math.cos(TAU * u) * d
    return axis === 'y' ? new V(x, a, b - z) : new V(x, b + z, a)
  }
}
export function sweep(points, radii, cols = 12, rows = 24, flatten = 1) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new V(...p)))
  const frames = curve.computeFrenetFrames(rows, false)
  return surface(cols, rows, (u, t) => {
    const i = Math.round(t * rows),
      k = (radii.length - 1) * t,
      j = Math.floor(k),
      r = T.MathUtils.lerp(radii[j], radii[j + 1] ?? radii[j], k - j)
    return curve
      .getPointAt(t)
      .addScaledVector(frames.normals[i], r * Math.cos(TAU * u))
      .addScaledVector(frames.binormals[i], r * flatten * Math.sin(TAU * u))
  })
}
// Curved, overlapping vanes. Flight feathers have a continuous underside and a ridged rachis.
export class Vanes {
  constructor(lite = false) {
    this.lite = lite
    this.pos = []
    this.uv = []
    this.colors = []
    this.ix = []
    this.folded = []
    this.rnd = random(728)
  }
  add(a, b, across, normal, width, rise, tone = 1, primary = false, fold = null) {
    const rnd = this.rnd,
      curl = (rnd() - 0.5) * width * 0.6,
      rows = this.lite ? 4 : primary ? 15 : 6
    const cross = this.lite
      ? [-1, 0, 1]
      : primary
        ? [-1, -0.66, -0.24, -0.036, 0, 0.036, 0.24, 0.66, 1]
        : [-1, -0.25, 0, 0.25, 1]
    const closed = primary && !this.lite
    const strip = closed ? cross.concat([0.4, 0, -0.4, -1]) : cross
    const w = strip.length,
      offset = this.pos.length / 3,
      mul = tone * (0.81 + 0.35 * rnd())
    for (let j = 0; j <= rows; j++) {
      const t = j / rows,
        arch = Math.sin(Math.PI * t)
      const breadth =
        width * (0.052 + 0.948 * Math.sin(Math.PI * t ** (primary ? 1.24 : 1.57)) ** (primary ? 0.47 : 0.37))
      for (let i = 0; i < w; i++) {
        const s = strip[i],
          f = Math.abs(s),
          under = i >= cross.length
        const r = t - f * 0.067 * arch,
          margin = f === 1 && rnd() < 0.045 ? 0.87 : 1
        const side = breadth * s * (s < 0 ? 0.89 : 1.08) * margin + curl * t * t
        const depth = rise * arch + breadth * (under ? -0.29 : -0.24 * f + (s === 0 ? 0.04 : 0))
        const p = a.clone().lerp(b, r).addScaledVector(across, side).addScaledVector(normal, depth)
        this.pos.push(...p)
        if (fold) this.folded.push(...fold(r, side, depth, p))
        this.uv.push(0.5 + s * 0.499, 0.002 + 0.996 * t)
        const c = mul * (0.65 + 0.43 * t) * (under ? 0.68 : 1) * (s < 0 ? 0.91 : 1)
        this.colors.push(c * 0.96, c, c * 1.035)
        if (j * i) {
          const k = offset + j * w + i
          this.ix.push(k - w - 1, k - w, k, k - w - 1, k, k - 1)
        }
      }
    }
  }
  geometry() {
    const g = indexed(this.pos, this.uv, this.ix)
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    if (this.folded.length) {
      const folded = indexed(this.folded, this.uv, this.ix)
      for (const attr of ['position', 'normal']) g.morphAttributes[attr] = [folded.attributes[attr]]
    }
    return g
  }
}
// Contour-following short feathers. Stagger the roots so the seams never line up.
export function mantle(parent, m, shape, axis, rows, cols, scale, exclude) {
  const batch = new Vanes(),
    rnd = batch.rnd,
    fuzz = [],
    tx = [],
    ix = []
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const u = (i + 0.48 * (j % 2) + rnd() * 0.33) / cols,
        t = 0.04 + (0.86 * (j + rnd() * 0.32)) / rows
      if (exclude?.(u, t)) continue
      const a = shape(u, t),
        end = Math.min(0.992, t + (scale * (0.8 + 0.45 * rnd())) / rows)
      const b = shape(u + ((rnd() - 0.5) * 0.55) / cols, end)
      const side = shape(u + 0.5 / cols, t).sub(shape(u - 0.5 / cols, t))
      const width = side.length() * (0.57 + 0.28 * rnd())
      const n = side
        .clone()
        .cross(b.clone().sub(a))
        .normalize()
        .multiplyScalar(axis === 'y' ? 1 : -1)
      a.addScaledVector(n, -0.1)
      b.addScaledVector(n, (axis === 'y' ? 0.27 : 0.13) * (0.58 + rnd()))
      side.normalize()
      const tangent = b.clone().sub(a)
      for (let k = 0; k < 9; k++) {
        const start = a
          .clone()
          .addScaledVector(side, (rnd() - 0.5) * width * 1.15)
          .addScaledVector(n, 0.18)
        const tip = start
          .clone()
          .addScaledVector(tangent, 0.87 + rnd() * 0.43)
          .addScaledVector(side, (rnd() - 0.5) * 0.24)
          .addScaledVector(n, rnd() * 0.17)
        const id = fuzz.length / 3
        fuzz.push(...start, ...start.clone().addScaledVector(side, 0.011 + rnd() * 0.049), ...tip)
        tx.push(0.25, 0.1, 0.54, 0.1, 0.73, 0.99)
        ix.push(id, id + 1, id + 2)
      }
      batch.add(a, b, side.normalize(), n, width, 0.141 + rnd() * 0.06, axis === 'y' ? 0.86 : 1)
    }
  part(
    parent,
    '绒羽',
    indexed(fuzz, tx, ix),
    new T.MeshStandardMaterial({ side: T.DoubleSide, color: 0x1a202b, roughness: 0.79 }),
  )
  return part(parent, axis === 'y' ? '胸颈蓑羽' : '头部短羽', batch.geometry(), m)
}
