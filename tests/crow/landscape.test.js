import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene, Vector3 } from 'three'
import { stickVector } from '../../viewer/crow/mobile.js'
import { settings } from '../../viewer/crow/menu.js'
import { decode } from '../../viewer/crow/decode.js'
import { unpack } from '../../viewer/crow/world.js'
import { campusDetail, lampPads, frontPanes } from '../../viewer/crow/graphics/campus-detail.js'

test('thumbstick is quiet at rest, allows fine movement and keeps diagonal speed bounded', () => {
  assert.deepEqual(stickVector(0.02, -0.09), { x: 0, y: 0 })
  const forward = stickVector(0.03, 0.48)
  assert.equal(forward.x, 0)
  assert.ok(forward.y > 0.35 && forward.y < 0.5)
  assert.equal(stickVector(0, -2).y, -1)
  const full = stickVector(-2, 2)
  assert.ok(Math.abs(Math.hypot(full.x, full.y) - 1) < 1e-6)
  assert.equal(full.x, -full.y)
})

test('touch starts with a lighter preset and preserves existing quality and preference choices', () => {
  const storage = globalThis.localStorage
  try {
    globalThis.localStorage = { getItem: () => null }
    assert.equal(settings(true).quality, 0.56)
    assert.equal(settings(false).quality, 1)
    globalThis.localStorage = { getItem: () => '{"quality":0.78,"quick":false}' }
    assert.equal(settings(true).quality, 0.78)
    assert.equal(settings(true).quick, false)
  } finally {
    if (storage === undefined) delete globalThis.localStorage
    else globalThis.localStorage = storage
  }
})

test('plaza additions line up with the source geometry, stay finite and cull at distance', async () => {
  const parts = []
  for (const key of ['hall', 'street', 'canopy']) {
    const bytes = readFileSync(new URL('../../campus/v2/crow-' + key + '.glb', import.meta.url))
    const pack = await decode(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
    for (const part of unpack(pack, key)) {
      part.wood = part.name.includes('Wood')
      part.instances = []
      if (part.poses)
        for (let i = 0; i < part.poses.length; i += 16)
          part.instances.push({ pos: new Vector3().fromArray(part.poses, i + 12) })
      parts.push(part)
    }
  }
  const panes = frontPanes(parts),
    lamps = lampPads(parts)
  assert.equal(panes.length, 205)
  assert.equal(lamps.length, 28)
  assert.equal(new Set(panes.map(({ x, up }) => x + '/' + up)).size, panes.length)
  const scene = new Scene()
  const update = campusDetail({ parts, scene })
  update(lamps[0], 0.56)
  assert.ok(scene.children.some((o) => o.name.includes('投光灯') && o.count > 0))
  update(new Vector3(-12, 1, 12), 0.56)
  assert.ok(scene.children.some((o) => o.name.includes('树下') && o.count > 0))
  update(new Vector3(8, 4, -115), 0.56)
  assert.ok(scene.children.some((o) => o.name.includes('内百叶') && o.visible))
  for (const child of scene.children) {
    assert.ok(child.geometry.attributes.position.array.every(Number.isFinite))
    assert.ok(child.geometry.attributes.normal.array.every(Number.isFinite))
  }
  update(new Vector3(350, 70, -250), 1)
  assert.ok(scene.children.every((o) => !o.visible))
})
