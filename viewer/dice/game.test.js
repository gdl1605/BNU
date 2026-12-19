import test from 'node:test'
import assert from 'node:assert/strict'
import {
  sites,
  player,
  game,
  auto,
  play,
  score,
  validState,
  steps,
  currentLesson,
  active,
  routeTo,
  isDorm,
  dormIndices,
  dues,
  holdings,
  connectionBonus,
  assets,
  purchaseCost,
  destination,
} from './game.js'
import { acceptsPick, solved, hasLesson, lessonFor, traceRoute } from './lessons.js'
import { district } from './board.js'
import { settleRound, repairPrice, value, sellPrice, baseRent, revenue } from './dorms.js'
const pair = () => game([player('春'), player('夏')], 12)
const act = (g, key, rng = () => 0.23) => play(g, g.turn, g.seq, key, rng)
const roundTrip = (g) =>
  validState(JSON.parse(JSON.stringify({ g, roster: g.players, my: 1, rounds: g.limit })))
const named = (name) => sites.findIndex((s) => s.name === name)
function solve(g) {
  const q = currentLesson(g)
  if (q.kind === 'memory') assert.ok(act(g, 'remember'))
  for (const k of q.solution) assert.ok(act(g, (q.kind === 'timing' ? 'hit' : 'pick') + k))
  if (q.kind !== 'timing') assert.ok(act(g, 'submit'))
  assert.equal(g.phase, 'report')
  assert.equal(g.result.pass, true)
}

test('36 linked stations, 18 uniquely numbered dorms and 18 auto-triggered encounters', () => {
  assert.equal(new Set(sites.map((s) => s.id)).size, 36)
  assert.equal(dormIndices.length, 18)
  assert.deepEqual(
    dormIndices.map((i) => sites[i].number).sort((a, b) => a - b),
    Array.from({ length: 18 }, (_, i) => i + 1),
  )
  for (const [i, s] of sites.entries()) {
    const g = pair()
    const p = active(g)
    if (i === 0) {
      p.pos = 1
      g.players[1].pos = 2
    }
    assert.ok(act(g, 'bus' + i))
    assert.ok(roundTrip(g))
    if (isDorm(i)) {
      assert.equal(g.phase, 'estate')
      assert.equal(district(i).length, 3)
      assert.ok(!hasLesson(s.id))
      assert.ok(!act(g, 'submit'))
      assert.ok(act(g, 'buy'))
      assert.equal(g.dorms[i].owner, 0)
      assert.equal(g.phase, 'manage')
      assert.ok(act(g, 'done'))
    } else {
      assert.ok(hasLesson(s.id), s.name)
      assert.equal(g.phase, 'lesson')
      assert.ok(!act(g, 'buy'))
      solve(g)
      assert.equal(g.dorms[i], undefined)
      assert.ok(roundTrip(g))
      assert.ok(act(g, 'continue'))
    }
    assert.equal(g.turn, 1)
  }
})
test('each possible opening throw offers a teaching building or a dorm', () => {
  for (let n = 1; n <= 6; n++) {
    const g = pair()
    assert.ok(act(g, 'roll', () => (n - 0.1) / 6))
    assert.equal(steps(g), n)
    assert.match(routeTo(g, n).site.name, /^教.楼$/)
    assert.ok(isDorm(routeTo(g, -n).index))
    const reverse = structuredClone(g)
    act(g, 'forward')
    act(reverse, 'reverse')
    assert.equal(g.phase, 'lesson')
    assert.equal(reverse.phase, 'estate')
  }
})
test('all seven teaching buildings run distinct activities; none can ever be purchased', () => {
  const buildings = sites.filter((s) => /^教.楼$/.test(s.name))
  assert.equal(buildings.length, 7)
  assert.equal(new Set(buildings.map((s) => lessonFor(s.id).title)).size, 7)
  assert.ok(buildings.every((s) => !s.cost))
})
test('4,608 activity variants admit their advertised solution', () => {
  for (const s of sites.filter((s) => s.kind !== 'dorm'))
    for (let v = 0; v < 256; v++) {
      const q = lessonFor(s.id, v),
        picks = []
      assert.equal(new Set(q.choices).size, q.choices.length, s.name)
      for (const key of q.solution) {
        assert.ok(acceptsPick(q, picks, key), s.name)
        picks.push(key)
      }
      assert.ok(solved(q, picks))
      assert.ok(!acceptsPick(q, picks, 0))
      assert.ok(!solved(q, picks.slice(1)))
      if (q.kind === 'order') assert.ok(!solved(q, picks.reverse()))
      if (['light', 'mix', 'balance'].includes(q.kind)) assert.ok(solved(q, picks.reverse()))
      if (q.kind === 'path') {
        assert.ok(!traceRoute(q, picks).blocked)
        assert.ok(traceRoute(q, [0, 0, 0, 0]).blocked)
      }
    }
})
test('a stale request, an out of turn move and a forged classroom action do nothing', () => {
  const g = pair()
  assert.equal(play(g, 1, 0, 'roll'), false)
  assert.ok(act(g, 'step2'))
  assert.equal(play(g, 0, 0, 'reverse'), false)
  assert.ok(act(g, 'forward'))
  assert.equal(act(g, 'submit'), false)
  assert.equal(act(g, 'pick99'), false)
  assert.ok(act(g, 'pick0'))
  assert.equal(act(g, 'pick0'), false)
  assert.ok(act(g, 'undo'))
  solve(g)
  const before = structuredClone(g)
  assert.ok(!act(g, 'submit'))
  assert.ok(!play(g, 0, g.seq - 1, 'submit'))
  assert.deepEqual(g, before)
})
test('a cross-campus story leads to another building, awards once and unlocks a repair', () => {
  const g = pair(),
    p = active(g)
  act(g, 'bus1')
  solve(g)
  assert.equal(destination(p), 3)
  assert.equal(p.ride, true)
  act(g, 'continue')
  act(g, 'bus4')
  act(g, 'skip')
  assert.equal(g.turn, 0)
  assert.ok(act(g, 'quest'))
  assert.equal(p.pos, 3)
  assert.ok(!p.ride)
  solve(g)
  assert.ok(g.result.chain)
  assert.equal(p.stories, 1)
  assert.equal(p.quest, -1)
  assert.equal(p.repair, 1)
  assert.equal(p.stamps.length, 2)
})
test('timing rounds use three independent shots; missing twice gives only participation credit', () => {
  for (const correct of [0, 1, 2, 3]) {
    const g = pair()
    act(g, 'bus' + named('体育馆'))
    const q = currentLesson(g)
    assert.ok(!act(g, 'hit101'))
    assert.ok(!act(g, 'submit'))
    for (let i = 0; i < 3; i++) assert.ok(act(g, 'hit' + (i < correct ? q.targets[i] : 0)))
    assert.equal(g.phase, 'report')
    assert.equal(g.result.pass, correct >= 2)
    assert.equal(active(g).stamps.length, Number(correct >= 2))
  }
})
test('purchasing, repair, upgrading and selling are owner-only, transparent and budgeted', () => {
  const g = pair(),
    i = named('学15楼'),
    p = active(g)
  act(g, 'bus' + i)
  const price = purchaseCost(g, i)
  assert.equal(price, sites[i].cost - 40)
  assert.ok(act(g, 'buy'))
  assert.equal(p.cash, 780 - price)
  assert.ok(!act(g, 'upgrade' + i))
  assert.ok(!act(g, 'fix34'))
  const cost = repairPrice(g, i)
  assert.ok(act(g, 'fix' + i))
  assert.equal(g.dorms[i].condition, 3)
  assert.equal(g.turn, 1)
  assert.equal(p.cash, 780 - price - cost)
  assert.ok(!act(g, 'sell' + i))
  act(g, 'bus5')
  act(g, 'skip')
  const total = score(g, 0)
  assert.ok(act(g, 'upgrade' + i))
  assert.equal(g.dorms[i].level, 2)
  assert.equal(score(g, 0), total)
  assert.ok(!act(g, 'upgrade' + i))
  assert.equal(assets(g, 0), value(g, i))
  const sell = sellPrice(g, i)
  assert.ok(sell < value(g, i))
  g.managed = false
  const before = p.cash
  assert.ok(act(g, 'sell' + i))
  assert.equal(p.cash, before + sell)
  assert.equal(holdings(g, 0).length, 0)
})
test('collect rent from the correct player, a worn dorm closes, repair restores adjacent bonuses', () => {
  const g = pair(),
    i = named('学14楼'),
    p = active(g)
  const [a, b, c] = district(i)
  for (const k of [a, b, c]) g.dorms[k] = { owner: 1, level: 2, condition: 3 }
  g.dorms[i].condition = 1
  assert.equal(connectionBonus(g, i), 50)
  assert.equal(dues(g, i), Math.round(baseRent(i, 2, 1) * 1.5))
  act(g, 'bus' + i)
  assert.equal(g.phase, 'rent')
  assert.ok(!act(g, 'waive'))
  p.cash = 5
  assert.ok(act(g, 'pay'))
  assert.equal(p.cash, 0)
  assert.equal(g.players[1].cash, 785)
  assert.equal(dues(g, i), 0)
  assert.equal(connectionBonus(g, a), 25)
  g.players[1].repair = 1
  assert.ok(act(g, 'fixCard' + i))
  assert.equal(g.players[1].repair, 0)
  assert.equal(connectionBonus(g, a), 50)
  assert.ok(dues(g, i) > 0)
})
test('rent waiver, recurring deposits, inspections, resale condition and insolvency', () => {
  const g = pair(),
    i = named('学9楼')
  g.dorms[i] = { owner: 1, level: 1, condition: 1 }
  const earned = revenue(g, 1)
  active(g).waiver = 1
  act(g, 'bus' + i)
  act(g, 'waive')
  assert.equal(g.dorms[i].condition, 1)
  assert.equal(g.players[0].cash, 780)
  g.round = 4
  settleRound(g, () => {})
  assert.equal(g.players[1].cash, 780 + earned)
  assert.equal(g.dorms[i].condition, 0)
  assert.equal(revenue(g, 1), 0)
  assert.ok(act(g, 'sell' + i))
  assert.equal(g.conditions[i], 0)
  const poor = pair()
  active(poor).cash = 0
  act(poor, 'bus' + i)
  assert.ok(!act(poor, 'buy'))
  assert.ok(act(poor, 'pass'))
  assert.equal(poor.players[0].cash, 36)
})
test('a same-stop encounter transfers only available cash and continues into its original activity', () => {
  const g = pair()
  g.players[1].pos = 1
  g.players[1].cash = 7
  act(g, 'bus1')
  assert.equal(g.phase, 'meet')
  const values = [0.99, 0]
  assert.ok(act(g, 'duel', () => values.shift()))
  assert.equal(g.meet.delta, 7)
  assert.equal(g.players[1].cash, 0)
  assert.equal(g.players[0].cash, 787)
  assert.ok(!act(g, 'duel'))
  assert.ok(act(g, 'arrive'))
  assert.equal(g.phase, 'lesson')
})
test('crossing the starting tile back and forth never farms lap allowances', () => {
  const g = pair()
  act(g, 'step1')
  act(g, 'reverse')
  assert.equal(active(g).cash, 780)
  assert.equal(active(g).distance, 1)
  const rich = pair()
  active(rich).distance = 35
  act(rich, 'step1')
  act(rich, 'forward')
  assert.equal(active(rich).cash, 960)
})
test('all player counts and game lengths finish with equal turns and valid wire snapshots', () => {
  for (const count of [2, 3, 4])
    for (const limit of [6, 12, 20]) {
      const g = game(
        Array.from({ length: count }, (_, i) => player('同学' + i)),
        limit,
      )
      const turns = Array(count).fill(0)
      const rng = () => 0.371
      while (g.phase !== 'end') {
        const move = auto(g)
        if (g.phase === 'roll' && /^(step|roll|bike|bus|quest)/.test(move)) turns[g.turn]++
        assert.ok(act(g, move, rng), g.phase + ' ' + move)
        assert.ok(g.seq <= count * limit * 14)
        assert.ok(roundTrip(g))
        g.players.forEach((p, i) => assert.ok(p.cash >= 0 && Number.isInteger(score(g, i))))
      }
      assert.deepEqual(turns, Array(count).fill(limit))
      assert.ok(!act(g, 'roll'))
    }
})
test('reject malformed snapshots before display', () => {
  const g = pair()
  assert.ok(roundTrip(g))
  g.dorms[1] = { level: 1, owner: 0, condition: 3 }
  assert.ok(!roundTrip(g))
  g.dorms = {}
  act(g, 'bus1')
  g.picks = [999]
  assert.ok(!roundTrip(g))
  g.picks = []
  g.phase = 'report'
  assert.ok(!roundTrip(g))
  g.phase = 'lesson'
  g.players[1].cash = '<img>'
  assert.ok(!roundTrip(g))
})
