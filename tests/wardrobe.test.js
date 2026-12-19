import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { crow } from '../viewer/crow/model.js'
import { bird } from '../viewer/crow/flight.js'
import { wardrobe, presets, items, outfit, signature, presetId, maxSaved } from '../viewer/crow/wardrobe.js'

function browser(legacy) {
  const data = new Map([['bnu.skin', legacy]])
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
}
test('legacy values load, mixed outfits and favorites survive reload', () => {
  for (const legacy of ['classic', 'winter']) {
    const store = browser(legacy)
    const closet = wardrobe(() => store)
    assert.equal(presetId(closet.current), legacy)
    closet.wear('painter')
    closet.change('hat', 'winter')
    closet.change('glasses', 'round')
    assert.deepEqual(closet.current, { plumage: 'auburn', hat: 'winter', neck: 'silk', glasses: 'round' })
    assert.equal(closet.toggle(), true)
    const restored = wardrobe(() => store)
    assert.deepEqual(restored.current, closet.current)
    assert.deepEqual(restored.saved, [closet.current])
    restored.shuffle()
    assert.notDeepEqual(restored.current, closet.current)
    restored.undo()
    assert.equal(restored.favorite, 0)
    restored.toggle()
    assert.equal(wardrobe(() => store).saved.length, 0)
  }
})
test('a full favorites collection never silently replaces an outfit', () => {
  const store = browser('winter'),
    w = wardrobe(() => store)
  for (const id of Object.keys(presets)) {
    w.wear(id)
    assert.equal(w.toggle(), true)
  }
  w.change('plumage', 'violet')
  assert.equal(w.toggle(), false)
  assert.equal(w.saved.length, maxSaved)
  assert.deepEqual(w.saved[0], outfit('classic'))
})
test('damaged or unavailable storage cannot break dressing', () => {
  const store = browser('classic')
  store.setItem('bnu.crow.wardrobe.v1', '{')
  assert.equal(presetId(wardrobe(() => store).current), 'classic')
  assert.deepEqual(outfit({ hat: 'constructor', plumage: 'toString', neck: null }), outfit('classic'))
  const w = wardrobe(() => {
    throw new Error('denied')
  })
  w.wear('rose')
  w.toggle()
  assert.equal(w.favorite, 0)
  assert.equal(w.persistent, false)
})
test('every combination attaches a single item per slot and reuses the same rig', () => {
  const actor = crow(new Scene()),
    b = bird(),
    seen = new Set(),
    roots = new Set()
  const initial = actor.grip
  for (const plumage of Object.keys(items.plumage))
    for (const hat of Object.keys(items.hat))
      for (const glasses of Object.keys(items.glasses))
        for (const neck of Object.keys(items.neck)) {
          const selection = { plumage, hat, glasses, neck }
          actor.setSkin(selection)
          b.air = seen.size % 2 === 0
          b.bank = Math.sin(seen.size * 0.13) * 0.5
          actor.pose(b, 1 / 60, seen.size / 60)
          assert.equal(actor.grip, initial)
          assert.deepEqual(actor.look, selection)
          for (const slot of ['hat', 'neck', 'glasses']) {
            const root = actor.worn[slot]
            assert.equal(Boolean(root), selection[slot] !== 'none')
            if (!root) continue
            roots.add(root)
            assert.equal(root.visible, true)
            assert.equal(root.parent, slot === 'neck' ? actor.body : actor.head)
            assert(root.getWorldPosition(new Vector3()).toArray().every(Number.isFinite))
          }
          for (const root of roots) assert.equal(root.visible, Object.values(actor.worn).includes(root))
          seen.add(signature(actor.look))
        }
  assert.equal(seen.size, 600)
  assert.equal(roots.size, 11)
  actor.setSkin('classic')
  assert([...roots].every((root) => !root.visible))
})
