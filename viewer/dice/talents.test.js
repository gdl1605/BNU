import assert from 'node:assert/strict'
import test from 'node:test'
import {
  active,
  game,
  player,
  play,
  options,
  sites,
  steps,
  validState,
  currentLesson,
  auto,
} from './game.js'
import { dues, revenue } from './dorms.js'
import { talents, talentAt, available, talentOptions } from './talents.js'
import { rehearsal } from './talent-cards.js'
import { solved, diceCount } from './lessons.js'
import { getSave, saveTable } from './storage.js'

const example = (key) => rehearsal(talents.find((t) => t.key === key).i, '春', 0).table
const two = () => game([player('春'), player('夏')])
const snapshot = (g) =>
  validState(JSON.parse(JSON.stringify({ g, roster: g.players, my: 0, rounds: g.limit })))
function act(g, key, n = 0.45) {
  assert.ok(
    play(g, g.turn, g.seq, key, () => n),
    g.phase + ' ' + key,
  )
  assert.ok(snapshot(g), 'invalid state after ' + key)
}
function denied(g, key) {
  const old = structuredClone(g)
  assert.equal(play(g, g.turn, g.seq, key), false)
  assert.deepEqual(g, old)
}
function solve(g) {
  const q = currentLesson(g)
  if (q.kind === 'memory') act(g, 'remember')
  for (const k of q.solution) act(g, 'pick' + k)
  act(g, 'submit')
  assert.ok(g.result.pass)
}

test('all seven schools award distinct abilities on the first success only', () => {
  assert.equal(talents.length, 7)
  assert.equal(new Set(talents.map((t) => t.key)).size, 7)
  assert.equal(new Set(talents.map((t) => t.title)).size, 7)
  for (const t of talents) {
    assert.match(sites[t.i].name, /^教.楼$/)
    const g = two(),
      p = active(g)
    assert.equal(talentAt(t.i), t)
    assert.equal(available(p, t), false)
    act(g, 'bus' + t.i)
    const skipped = structuredClone(g)
    act(skipped, 'skip')
    assert.equal(available(skipped.players[0], t), false)
    solve(g)
    assert.ok(available(p, t))
    assert.ok(!available(g.players[1], t))
    assert.ok(g.result.first)
    p.spent.push(t.i)
    assert.ok(snapshot(g))
    assert.ok(!available(p, t))
    act(g, 'continue')
    act(g, 'bus10')
    act(g, 'skip')
    p.pos = 0
    p.bus = 1
    act(g, 'bus' + t.i)
    solve(g)
    assert.ok(!g.result.first)
    assert.ok(!available(p, t))
  }
})
test('trial actions must be earned, phase-correct, unique and revision-checked', () => {
  for (const t of talents) {
    const g = example(t.key)
    const choices = talentOptions(g)
    assert.ok(choices.length > 0)
    for (const o of choices) {
      const before = structuredClone(g)
      assert.equal(play(g, 1, g.seq, o.key), false)
      assert.equal(play(g, 0, g.seq - 1, o.key), false)
      assert.deepEqual(g, before)
      const other = structuredClone(g)
      active(other).stamps = []
      denied(other, o.key)
      const played = structuredClone(g)
      act(played, o.key)
      assert.deepEqual(played.players[0].spent, [t.i])
      assert.deepEqual(played.players[0].stamps, [t.i])
      denied(played, o.key)
      assert.ok(!talentOptions(played).some((a) => a.talent.i === t.i))
      played.players[0].spent.push(t.i)
      assert.ok(!snapshot(played))
      played.players[0].spent = [0]
      assert.ok(!snapshot(played))
    }
  }
  const noStamp = two()
  active(noStamp).spent = [1]
  assert.ok(!snapshot(noStamp))
})
test('adjust stays within one die, keeps the bike bonus and never changes chosen tickets', () => {
  for (const mode of ['roll', 'bike', 'step4']) {
    for (let n = 1; n <= 6; n++) {
      const g = two()
      active(g).stamps = [1, 3]
      act(g, mode, (n - 0.5) / 6)
      for (const [key, d] of [
        ['adjustUp', 1],
        ['adjustDown', -1],
      ]) {
        const test = structuredClone(g)
        if (mode === 'step4' || n + d < 1 || n + d > 6) {
          denied(test, key)
          continue
        }
        act(test, key)
        denied(test, d === 1 ? 'adjustDown' : 'adjustUp')
        const dist = n + d + (mode === 'bike' ? 2 : 0)
        assert.equal(steps(test), dist)
        assert.equal(active(test).bike, mode === 'bike' ? 0 : 1)
        act(test, 'reverse')
        assert.equal(active(test).pos, 36 - dist)
        assert.equal(active(test).distance, dist)
      }
      if (mode === 'step4') {
        denied(g, 'reroll')
        continue
      }
      const rolled = new Set()
      for (let k = 0; k < 5; k++) {
        const copy = structuredClone(g)
        act(copy, 'reroll', (k + 0.5) / 5)
        rolled.add(copy.die)
        assert.ok(copy.die >= 1 && copy.die <= 6)
        assert.equal(copy.mode, mode)
        assert.equal(active(copy).bike, mode === 'bike' ? 0 : 1)
      }
      assert.equal(rolled.size, 5)
      assert.ok(!rolled.has(n))
    }
  }
})
test('visit uses the exact partner on a shared tile, preserves cards and triggers the original activity', () => {
  const g = example('visit')
  const p = active(g)
  denied(g, 'visit0')
  denied(g, 'visit3')
  g.players[2].pos = g.players[1].pos
  act(g, 'visit2')
  assert.equal(g.phase, 'meet')
  assert.equal(g.meet.other, 2)
  assert.equal(p.distance, 0)
  assert.equal(p.bus, 1)
  act(g, 'team')
  assert.equal(p.cash, 800)
  assert.equal(g.players[1].cash, 780)
  assert.equal(g.players[2].cash, 800)
  act(g, 'arrive')
  assert.equal(currentLesson(g).kind, 'balance')
  solve(g)
  const home = example('visit')
  home.players[1].pos = active(home).pos
  denied(home, 'visit1')
  act(home, 'visit2')
  act(home, 'duel')
  act(home, 'arrive')
  assert.equal(home.phase, 'estate')
})
test('rental negotiation balances the subsidy, owner income and wear exactly', () => {
  for (const condition of [1, 2, 3]) {
    const g = example('debate'),
      p = active(g),
      landlord = g.players[1],
      i = p.pos
    g.dorms[i].condition = condition
    const rent = dues(g, i)
    const half = Math.ceil(rent / 2)
    p.cash = half - 1
    denied(g, 'debate')
    p.cash++
    const option = options(g).find((o) => o.key === 'debate')
    assert.equal(option.cash, -half)
    act(g, 'debate')
    assert.equal(p.cash, 0)
    assert.equal(landlord.cash, 780 + rent)
    assert.equal(landlord.collected, rent)
    assert.equal(g.dorms[i].condition, condition - 1)
  }
  const closed = example('debate')
  closed.dorms[34].condition = 0
  denied(closed, 'debate')
})

test('replay replaces a failed grade without a new visit, card or duplicate bonus', () => {
  const g = example('replay'),
    p = active(g)
  assert.equal(p.star, 1)
  const before = p.cash
  const variant = g.variant,
    visits = [...g.visits]
  act(g, 'replay')
  assert.equal(p.star, 0)
  assert.equal(g.variant, variant)
  assert.deepEqual(g.visits, visits)
  assert.deepEqual(g.picks, [])
  const fail = structuredClone(g)
  act(fail, 'pick' + ((currentLesson(fail).solution[0] + 1) % 4))
  act(fail, 'submit')
  denied(fail, 'replay')
  assert.equal(active(fail).star, 1)
  solve(g)
  assert.equal(p.star, 2)
  assert.equal(p.cash - before, 42)
  assert.equal(p.ticket, 2)
  assert.equal(p.bus, 0)
  denied(g, 'replay')
  const ok = two()
  active(ok).stamps = [6]
  act(ok, 'bus1')
  solve(ok)
  denied(ok, 'replay')
})
test('poems credit exactly the two chosen seats and preserve the right to move', () => {
  const g = example('poem')
  denied(g, 'poem0')
  denied(g, 'poem3')
  act(g, 'poem2')
  assert.deepEqual(
    g.players.map((p) => p.star),
    [2, 0, 1],
  )
  assert.equal(g.phase, 'roll')
  denied(g, 'poem1')
  act(g, 'step3')
  act(g, 'forward')
  assert.equal(g.turn, 0)
})
test('bridge repairs only owned properties, never exceeds three and preserves remote management', () => {
  const g = example('bridge')
  g.dorms[33] = { owner: 1, condition: 0, level: 1 }
  g.dorms[32] = { owner: 0, condition: 3, level: 2 }
  const cash = active(g).cash
  const before = revenue(g, 0)
  act(g, 'bridge')
  assert.deepEqual(
    [32, 33, 34, 35].map((i) => g.dorms[i].condition),
    [3, 0, 3, 1],
  )
  assert.ok(revenue(g, 0) > before)
  assert.equal(active(g).cash, cash)
  assert.equal(g.managed, false)
  act(g, 'fix35')
  assert.equal(g.managed, true)
  act(g, 'roll')
  const empty = two()
  active(empty).stamps.push(4)
  denied(empty, 'bridge')
  empty.dorms[30] = { owner: 0, condition: 3, level: 2 }
  denied(empty, 'bridge')
})
test('each dice lab target is an exact set of ordered red/blue outcomes, in any selection order', () => {
  for (let seed = 0; seed < 9; seed++) {
    const g = two()
    act(g, 'bus3')
    g.variant = seed
    const q = currentLesson(g)
    assert.equal(q.kind, 'dice')
    assert.equal(q.choices.length, 36)
    const pairs = q.pairs.flatMap(([r, b], k) => (r + b === q.sum ? [k] : []))
    assert.equal(pairs.length, 6 - Math.abs(q.sum - 7))
    assert.ok(solved(q, pairs.reverse()))
    denied(g, 'unpick0')
    act(g, 'pick0')
    denied(g, 'pick0')
    act(g, 'unpick0')
    denied(g, 'unpick0')
    for (const i of pairs) act(g, 'pick' + i)
    const wrong = structuredClone(g)
    act(wrong, 'unpick' + pairs[0])
    denied(wrong, 'submit')
    act(wrong, 'pick0')
    act(wrong, 'submit')
    assert.ok(!wrong.result.pass)
    act(g, 'submit')
    assert.ok(g.result.pass)
    assert.ok(available(active(g), talentAt(3)))
  }
})
test('pending v5 dice questions and reports retain their exact progress on refresh', () => {
  const desc = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const db = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => db.get(key) ?? null,
      setItem: (key, val) => db.set(key, val),
      removeItem: (key) => db.delete(key),
    },
  })
  try {
    for (const seed of [1, 2, 3, 7, 15, 83]) {
      const g = two()
      act(g, 'bus3')
      g.variant = seed
      g.version = 4
      g.players.forEach((p) => delete p.spent)
      const old = diceCount(seed)
      g.picks = [...old.solution]
      assert.ok(saveTable('local', g))
      const saved = getSave().g
      assert.deepEqual(currentLesson(saved), old)
      act(saved, 'submit')
      assert.ok(saved.result.pass)
      const balance = active(saved).cash
      const copy = structuredClone(saved)
      delete copy.legacyDice
      copy.version = 4
      copy.players.forEach((p) => delete p.spent)
      assert.ok(saveTable('local', copy))
      const restored = getSave().g
      assert.equal(active(restored).cash, balance)
      assert.deepEqual(currentLesson(restored), old)
      act(restored, 'continue')
      assert.ok(!restored.legacyDice)
      act(restored, 'bus3')
      act(restored, 'team')
      act(restored, 'arrive')
      assert.equal(currentLesson(restored).kind, 'dice')
    }
  } finally {
    if (desc) Object.defineProperty(globalThis, 'localStorage', desc)
    else delete globalThis.localStorage
  }
})
test('four automated players with all classroom skills finish varied matches with valid states', () => {
  let seed = 1597
  const random = () => {
    seed = (seed * 48271) % 2147483647
    return seed / 2147483647
  }
  for (let n = 0; n < 10; n++) {
    const g = game(
      Array.from({ length: 4 }, (_, n) => player('同学' + n, true)),
      20,
    )
    g.match = Math.floor(random() * 2147483647)
    for (const p of g.players) p.stamps = talents.map((t) => t.i)
    for (let i = 0; i < 4; i++) g.dorms[35 - i] = { owner: i, condition: i, level: 1 }
    while (g.phase !== 'end') {
      const key = auto(g)
      act(g, key, random())
      assert.ok(g.seq < 1200)
    }
    assert.equal(g.round, 20)
    for (const p of g.players) assert.ok(p.spent.length > 0 && p.spent.length <= 7)
  }
})
