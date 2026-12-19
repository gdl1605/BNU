import * as T from 'three'
const { sin, cos, abs, pow, exp, max, min, floor, sqrt, PI } = Math
export const clamp = (x, a = 0, b = 1) => max(a, min(x, b))
export function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
const cache = new Map()
function texture(data, w, h, color = false) {
  const t = new T.DataTexture(data, w, h)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.generateMipmaps = true
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.anisotropy = 4
  if (color) t.colorSpace = T.SRGBColorSpace
  t.needsUpdate = true
  return t
}
// Author height, opacity, colour and packed occlusion/roughness/metal in the same UV domain.
// Finite differences retain the direction of the barbs when a vane bends.
export function maps(name, w, h, strength, sample) {
  if (cache.has(name)) return cache.get(name)
  const n = w * h,
    albedo = new Uint8Array(4 * n),
    orm = new Uint8Array(4 * n),
    norm = new Uint8Array(4 * n)
  const height = new Float32Array(n),
    rnd = random(471)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        k = i * 4
      const [r, g, b, z, rough, ao = 1, metal = 0, opacity = 1] = sample(
        (x + 0.5) / w,
        (y + 0.5) / h,
        rnd() - 0.5,
      )
      albedo[k] = clamp(r, 0, 255)
      albedo[k + 1] = clamp(g, 0, 255)
      albedo[k + 2] = clamp(b, 0, 255)
      albedo[k + 3] = 255 * clamp(opacity)
      orm[k] = 255 * clamp(ao)
      orm[k + 1] = 255 * clamp(rough)
      orm[k + 2] = 255 * clamp(metal)
      orm[k + 3] = 255
      height[i] = z
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const dx = (height[y * w + ((x + w - 1) % w)] - height[y * w + ((x + 1) % w)]) * strength
      const dy = (height[((y + h - 1) % h) * w + x] - height[((y + 1) % h) * w + x]) * strength
      const d = 127 / sqrt(1 + dx * dx + dy * dy)
      norm[i * 4] = 128 + d * dx
      norm[i * 4 + 1] = 128 + d * dy
      norm[i * 4 + 2] = 128 + d
      norm[i * 4 + 3] = 255
    }
  const packed = texture(orm, w, h)
  const result = {
    map: texture(albedo, w, h, true),
    normalMap: texture(norm, w, h),
    roughnessMap: packed,
    aoMap: packed,
    metalnessMap: packed,
  }
  cache.set(name, result)
  return result
}
function featherMap(u, v, noise) {
  const x = abs(2 * u - 1),
    shaft = exp(-x * x * (620 + v * 2600)),
    edge = x ** 4
  const barb = (v - 0.125 * x - 0.058 * x * x * (1 - v) + 0.002 * sin(51 * v) + 0.001 * sin(41 * x)) * 706
  const line = sin(barb) + 0.45 * sin(2.21 * barb + sin(15 * x)) + 0.2 * sin(barb * 4.8)
  const nick = pow(max(0, sin(barb * 0.18 + sin(barb * 0.036) * 9)), 18)
  const chip = nick * pow(x, 6)
  const c = 28 + 6 * v + 7 * line + 12 * noise + 29 * shaft - 8 * edge - 23 * chip
  return [
    c * 0.83,
    c * 0.95 + 2,
    c * 1.12 + 3,
    shaft * 0.38 + 0.06 * line + 0.05 * noise - 0.21 * chip,
    0.65 - 0.11 * shaft + 0.07 * noise + 0.05 * edge,
    0.48 + 0.49 * sqrt(v),
    0,
    1 - chip * 1.55 - end(v, x, noise),
  ]
}
function end(v, x, n) {
  return (v > 0.965 ? max(0, 1 - (1 - v) * 30) : 0) * (0.62 + n + 0.35 * x)
}
function down(u, v, n) {
  const f = sin(612 * u + 9 * sin(13 * v + u * 80)) + sin(15 * u + 6 * sin(22 * v) + v * 877)
  const c = 27 + n * 14 + f * 4
  return [c * 0.87, c * 0.97, c * 1.16, 0.024 * f + 0.075 * n, 0.63 + 0.13 * n, 0.88 + 0.1 * f]
}
function keratin(u, v, n) {
  const scratch = sin(830 * u + sin(v * 10) * 1.7 + v * 4)
  const light = sin(58 * u + v) * 3 + scratch * 3 + n * 15
  return [37 + light, 38 + light, 43 + light, 0.036 * scratch + 0.04 * n, 0.39 + 0.12 * n + 0.05 * scratch]
}
function scute(u, v, n) {
  const s = sin(v * PI * 14 + 0.9 * cos(2 * PI * u)) ** 8
  const f = 43 + 7 * cos(u * 34) + 9 * n - 17 * s
  return [f, f + 1, f + 4, 0.06 * n - 0.23 * s, 0.55 + 0.12 * n, 0.98 - 0.22 * s]
}
export function plumageMaterials() {
  const vane = new T.MeshPhysicalMaterial({
    ...maps('vane', 512, 1024, 1.8, featherMap),
    side: T.DoubleSide,
    vertexColors: true,
    metalness: 0,
    alphaTest: 0.43,
    iridescence: 0.2,
    iridescenceIOR: 1.28,
    iridescenceThicknessMinimum: 215,
    iridescenceThicknessMaximum: 325,
    sheen: 0.07,
    sheenColor: 0x505e86,
    sheenRoughness: 0.67,
  })
  vane.name = '覆羽与飞羽'
  const coat = new T.MeshStandardMaterial({ ...maps('fluff', 512, 512, 1.1, down), side: T.DoubleSide })
  const bill = new T.MeshStandardMaterial({ ...maps('horn', 512, 512, 0.95, keratin), side: T.DoubleSide })
  const foot = new T.MeshStandardMaterial({ ...maps('scale', 192, 256, 2, scute), side: T.DoubleSide })
  return { vane, coat, bill, foot }
}
