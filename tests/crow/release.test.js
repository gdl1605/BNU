import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { library } from '../../viewer/crow/assets.js'
import { decode, parseGLB } from '../../viewer/crow/decode.js'
import { unpack } from '../../viewer/crow/world.js'

const layers = JSON.parse(readFileSync(new URL('../../campus/v2/layers.json', import.meta.url))).filter(
  (layer) => layer.id.startsWith('v2/crow-'),
)
function binary({ id }) {
  const bytes = readFileSync(new URL('../../campus/' + id + '.glb', import.meta.url))
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
}

test('production geometry round-trips indexed levels, instances, surface channels and branch grips', async () => {
  let short = false,
    wide = false,
    grips = false,
    tree = false
  const parts = new Set()
  for (const layer of layers.filter((layer) => !layer.library)) {
    const buffer = binary(layer)
    const key = layer.id.slice('v2/crow-'.length)
    const data = unpack(await decode(buffer), key)
    let triangles = 0
    for (const part of data) {
      parts.add(part.name)
      if (part.grips?.length) grips = true
      if (part.levels.length === 3 && part.name.includes('Leaves')) tree = true
      for (const [i, geometry] of part.levels.entries()) {
        short ||= geometry.index.array instanceof Uint16Array
        wide ||= geometry.index.array instanceof Uint32Array
        assert.equal(geometry.index.count % 3, 0, key)
        assert.equal(geometry.attributes.surface.count, geometry.attributes.position.count, key)
        assert.ok(
          geometry.index.array.every((v) => v < geometry.attributes.position.count),
          key,
        )
        triangles += (geometry.index.count / 3) * (i === 0 && part.poses ? part.poses.length / 16 : 1)
      }
    }
    assert.equal(triangles, layer.triangles, key)
  }
  assert.ok(grips && tree && short && wide)
  assert.ok(parts.has('student_torso') && parts.has('seat'))
})

test('material libraries are complete and the 1K set covers all scalable 2K textures', () => {
  const all = new Set()
  for (const layer of layers.filter((layer) => layer.library)) {
    const blobMap = library(binary(layer))
    assert.deepEqual([...blobMap.keys()].sort(), [...layer.library].sort())
    for (const [name, blob] of blobMap) {
      assert.ok(blob.size > 0 && !all.has(name), name)
      all.add(name)
    }
  }
  const detail = layers.find((layer) => layer.id === 'v2/crow-maps-2k')
  for (const name of detail.library) assert.ok(all.has(name.replace('.', '-1k.')), name)
  for (const name of ['jingshi-sky.hdr', 'hall-ao.png', 'plane.webp', 'needles.webp'])
    assert.ok(all.has(name))
})

test('incomplete model downloads are rejected before decompression', () => {
  const file = binary(layers[0])
  assert.throws(() => parseGLB(file.slice(0, 12)))
  assert.throws(() => parseGLB(file.slice(0, -1)))
})
