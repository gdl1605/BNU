import * as T from 'three'
import { stations } from './zones.js'

// Cubes are baked from six untonemapped views of the playable scene. Keep
// three nearby stations in memory, and blend only while crossing a boundary.
export function localReflections(world, blob) {
  const cache = new Map()
  const uniforms = world.materials
  let active,
    requested,
    changing,
    started = 0
  function choose(p) {
    if (Math.abs(p.x) < 50 && p.z > -154 && p.z < 58 && p.y < 34) return stations[0]
    let best,
      score = Infinity
    for (const row of stations) {
      const [id, x, y, z] = row
      const d = (x - p.x) ** 2 + (z - p.z) ** 2 + 2.4 * (y - p.y) ** 2
      if (d < score) {
        best = row
        score = d
      }
    }
    return best
  }
  async function load(row) {
    const [id, , , , size] = row
    const file = 'reflection-' + id + '.webp'
    const image = await createImageBitmap(await blob(file), { colorSpaceConversion: 'none' })
    if (image.width !== size || image.height !== 6 * size) {
      image.close()
      throw Error('反射面尺寸错误 ' + id)
    }
    const sides = await Promise.all(
      [0, 1, 2, 3, 4, 5].map((i) => createImageBitmap(image, 0, i * size, size, size)),
    )
    image.close()
    const texture = new T.CubeTexture(sides)
    texture.name = '周围建筑 • ' + id
    texture.colorSpace = T.SRGBColorSpace
    texture.needsUpdate = true
    return texture
  }
  function activate(row, cube) {
    const old = world.probe.value
    uniforms.previous.value = old || cube
    world.probe.value = cube
    uniforms.station.value.set(row[1], row[2], row[3])
    uniforms.transition.value = old ? 0 : 1
    uniforms.captured.value = true
    started = old ? performance.now() : -1e5
    active = row
    cache.delete(row)
    cache.set(row, cube)
    for (const [station, texture] of cache) {
      if (cache.size <= 3) break
      if (texture === old || texture === cube) continue
      cache.delete(station)
      texture.dispose()
      for (const bitmap of texture.image) bitmap.close()
    }
  }
  async function change(row) {
    try {
      const cube = cache.get(row) || (await load(row))
      if (requested === row) activate(row, cube)
      else if (!cache.has(row)) {
        cube.dispose()
        for (const bitmap of cube.image) bitmap.close()
      }
    } catch (error) {
      if (!active) throw error
      console.warn('沿用上一区域环境反射', error)
    }
  }
  function tick(p) {
    const row = choose(p)
    uniforms.transition.value = T.MathUtils.smoothstep(performance.now() - started, 0, 760)
    if (row !== requested) {
      requested = row
      changing = active === row ? null : change(row)
    }
    return changing
  }
  return {
    tick,
    async settle(p) {
      await tick(p)
      started = -1e5
      uniforms.transition.value = 1
    },
    get current() {
      return active?.[0]
    },
  }
}
