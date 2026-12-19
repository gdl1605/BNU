import test from 'node:test'
import assert from 'node:assert/strict'
import { shortcuts } from '../../viewer/crow/controls.js'
import { bird } from '../../viewer/crow/flight.js'
import { settings } from '../../viewer/crow/menu.js'

function fixture() {
  return {
    b: bird(),
    bag: { candidate: null },
    vehicle: { near: false },
    race: { count: 0, active: false, near: false },
  }
}

test('available shortcuts follow flight, landing, aim, inventory and vehicle state', () => {
  const g = fixture()
  const buttons = () => Object.fromEntries(shortcuts(g))
  assert.deepEqual(buttons(), { Space: '按住爬升', KeyF: '降落', KeyZ: '俯视', KeyQ: '投放' })
  g.aimMode = true
  g.landing = '树枝'
  assert.equal(buttons().KeyF, '降至树枝')
  assert.equal(buttons().KeyZ, '还原视角')
  g.b.land = true
  assert.equal(buttons().KeyF, '取消降落')
  g.b.ammo = 0
  assert.ok(!buttons().KeyQ)
  g.b.air = g.b.land = false
  g.bag.candidate = { name: '包子', restore: 2 }
  assert.equal(buttons().KeyZ, '还原视角')
  g.aimMode = false
  assert.deepEqual(buttons(), { KeyE: '叼起包子', Space: '按住起飞' })
  g.b.held = g.bag.candidate
  g.vehicle.near = true
  assert.deepEqual(buttons(), { KeyX: '吃掉包子', KeyE: '放下包子', KeyG: '上车', Space: '按住起飞' })
  g.b.held = { name: '校园卡' }
  assert.equal(buttons().KeyX, undefined)
  g.b.driving = true
  assert.deepEqual(buttons(), { ShiftLeft: '漂移', Space: '腾跃', KeyG: '下车' })
})

test('aim, landing and lift remain accessible among several nearby interactions', () => {
  const g = fixture()
  g.b.held = { name: '面包', restore: 3 }
  g.vehicle.near = g.race.near = g.aimMode = true
  const air = Object.fromEntries(shortcuts(g))
  assert.equal(air.KeyF, '降落')
  assert.equal(air.KeyQ, '投放')
  assert.equal(air.KeyZ, '还原视角')
  g.b.air = false
  const ground = Object.fromEntries(shortcuts(g))
  assert.equal(ground.KeyZ, '还原视角')
  assert.equal(ground.Space, '按住起飞')
})

test('no repeated entry during a race, no actions during countdown', () => {
  const g = fixture()
  g.race.near = true
  assert.ok(shortcuts(g).some(([key]) => key === 'KeyB'))
  g.race.active = true
  assert.ok(!shortcuts(g).some(([key]) => key === 'KeyB'))
  g.race.count = 2
  assert.deepEqual(shortcuts(g), [])
})

test('older saved settings receive the new shortcut preference and keep valid choices', () => {
  const old = globalThis.localStorage
  try {
    globalThis.localStorage = {
      getItem: () => JSON.stringify({ volume: 0, mouse: 1.35, quality: 0.78, auto: false }),
    }
    const s = settings()
    assert.equal(s.quick, true)
    assert.equal(s.volume, 0)
    assert.equal(s.mouse, 1.35)
    assert.equal(s.quality, 0.78)
    assert.equal(s.auto, false)
    globalThis.localStorage = {
      getItem: () => JSON.stringify({ volume: -40, mouse: 45, quality: 'bad', quick: false }),
    }
    const invalid = settings()
    assert.equal(invalid.quality, 1)
    assert.equal(invalid.volume, 0)
    assert.equal(invalid.mouse, 2)
    assert.equal(invalid.quick, false)
  } finally {
    if (old === undefined) delete globalThis.localStorage
    else globalThis.localStorage = old
  }
})
