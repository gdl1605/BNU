import { facilities, facilityAt, facilityPay, extraIncome, facilityStatus } from './commissions.js'
import { guideFor, journey, directionHint, searchStops } from './guide.js'
import { getSave, saveTable } from './storage.js'
import { areas, areaOf } from './routes.js'
import { routeChoice } from './ui.js'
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
import { circuit, maxTaps } from './pipes.js'
import { venues, workshop, stipend } from './practice.js'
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
        if (g.phase === 'roll' && /^(step|roll|bike|bus|quest|visit)/.test(move)) turns[g.turn]++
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

function solveCircuit({ cells, start, goal, left }) {
  // Follow each possible simple path using only the visible connectors.
  function visit(cell, incoming, seen, plan) {
    if (cell < 0 || cell >= 9 || seen.includes(cell)) return null
    let mask = cells[cell]
    for (let k = 0; k < 4 && k + plan.length <= left; k++) {
      if (mask & (1 << incoming)) {
        const outgoing = [0, 1, 2, 3].find((d) => d !== incoming && mask & (1 << d))
        const taps = [...plan, ...Array(k).fill(cell)]
        if (cell === goal && outgoing === 1) return taps
        const next = cell + [-3, 1, 3, -1][outgoing]
        if (Math.abs((next % 3) - (cell % 3)) <= 1) {
          const hit = visit(next, (outgoing + 2) % 4, [...seen, cell], taps)
          if (hit) return hit
        }
      }
      mask = ((mask << 1) & 15) | (mask >> 3)
    }
    return null
  }
  return visit(start, 3, [], [])
}
test('5,000 repair boards have an actual path in at most seven turns', () => {
  for (let match = 0; match < 5000; match++) {
    const g = { match, round: 1, work: { i: 35, taps: [] } }
    const start = circuit(g)
    assert.equal(start.lit, false)
    const plan = solveCircuit(start)
    assert.ok(plan && plan.length > 0 && plan.length <= maxTaps)
    g.work.taps = plan
    assert.ok(circuit(g).lit)
  }
})
test('a hands-on repair stays in sync, consumes one management opportunity and costs nothing', () => {
  for (const local of [true, false]) {
    const g = pair(),
      i = named('学15楼'),
      p = active(g)
    if (local) {
      act(g, 'bus' + i)
      act(g, 'buy')
    } else g.dorms[i] = { owner: g.turn, level: 2, condition: 0 }
    p.cash = 0
    assert.ok(act(g, 'rewire' + i))
    assert.ok(!act(g, 'restore') && !act(g, 'rotate10') && !act(g, 'outsource'))
    assert.ok(!play(g, 1, g.seq, 'rotate0'))
    const taps = solveCircuit(circuit(g))
    for (const k of taps) {
      assert.ok(act(g, 'rotate' + k))
      assert.ok(roundTrip(g))
    }
    assert.ok(!act(g, 'rotate0'))
    assert.ok(!act(g, 'sell' + i))
    assert.ok(act(g, 'restore'))
    assert.ok(!act(g, 'restore'))
    assert.equal(g.dorms[i].condition, 3)
    assert.equal(p.cash, 0)
    assert.equal(g.work, null)
    assert.equal(g.turn, local ? 1 : 0)
    assert.equal(g.managed, !local)
    assert.ok(roundTrip(g))
    assert.ok(!act(g, 'sell' + i))
  }
})
test('an unsolved job can be abandoned or paid, with the repair-week refund applied exactly once', () => {
  for (const action of ['outsource', 'abandon']) {
    const g = pair(),
      i = named('学15楼'),
      p = active(g)
    g.round = 10
    g.dorms[i] = { owner: 0, level: 3, condition: 1 }
    const cost = repairPrice(g, i)
    act(g, 'rewire' + i)
    for (let n = 0; n < 7; n++) assert.ok(act(g, 'rotate4'))
    assert.ok(!act(g, 'rotate4') && !act(g, 'restore'))
    const bad = structuredClone(g)
    bad.work.taps[0] = -1
    assert.ok(!roundTrip(bad))
    assert.ok(act(g, action))
    assert.equal(p.cash, 780 - (action === 'outsource' ? Math.ceil(cost / 2) : 0))
    assert.equal(g.dorms[i].condition, action === 'outsource' ? 3 : 1)
    assert.ok(g.managed)
    assert.ok(!act(g, 'rewire' + i))
  }
})
test('each of the 18 successful activities has a distinct workshop that can be booked once', () => {
  const titles = new Set()
  for (const [k, s] of sites.entries()) {
    if (isDorm(k)) continue
    const g = pair(),
      p = active(g),
      host = g.players[1],
      i = named('学15楼')
    if (!k) {
      p.pos = 1
      host.pos = 2
    }
    g.dorms[i] = { owner: 1, level: (k % 3) + 1, condition: 2 }
    const fee = Math.ceil(dues(g, i) / 2)
    assert.ok(act(g, 'bus' + k))
    assert.ok(!act(g, 'book' + i))
    solve(g)
    titles.add(workshop(k).title)
    const card = p[s.card],
      cash = p.cash,
      quest = p.quest
    assert.deepEqual(venues(g), [i])
    assert.ok(!act(g, 'book1'))
    assert.ok(act(g, 'book' + i))
    assert.equal(p.cash, cash + stipend(g.dorms[i].level))
    assert.equal(p.star, 3)
    assert.equal(p.nights, 1)
    assert.equal(p[s.card], card - 1)
    assert.equal(p.pos, k)
    assert.equal(p.quest, quest)
    assert.equal(host.cash, 780 + fee)
    assert.equal(host.collected, fee)
    assert.equal(g.dorms[i].condition, 1)
    assert.ok(roundTrip(g))
    const snap = structuredClone(g)
    assert.ok(!act(g, 'book' + i))
    assert.deepEqual(g, snap)
    assert.ok(act(g, 'continue'))
    assert.equal(g.turn, 1)
  }
  assert.equal(titles.size, 18)
})
test('no self-rent or repeat workshops, closed buildings must reopen before the next booking', () => {
  const g = game([player('春'), player('夏'), player('秋')]),
    i = named('学15楼'),
    j = named('学14楼')
  g.dorms[i] = { owner: 2, condition: 2, level: 1 }
  g.dorms[j] = { owner: 0, condition: 1, level: 1 }
  act(g, 'bus1')
  solve(g)
  assert.ok(!act(g, 'book' + j))
  assert.ok(act(g, 'book' + i))
  act(g, 'continue')
  act(g, 'bus2')
  solve(g)
  assert.ok(!act(g, 'book' + i))
  assert.ok(act(g, 'book' + j))
  assert.equal(dues(g, j), 0)
  act(g, 'continue')
  act(g, 'bus3')
  solve(g)
  assert.deepEqual(venues(g), [])
  act(g, 'continue')
  assert.equal(g.round, 2)
  assert.deepEqual(g.booked, [])
  assert.ok(act(g, 'quest'))
  assert.ok(act(g, 'team'))
  assert.ok(act(g, 'arrive'))
  solve(g)
  assert.deepEqual(venues(g), [i])
  const state = structuredClone(g)
  state.result.venue = { i, rent: 0 }
  assert.ok(!roundTrip(state))
})
test('a failed class cannot be used for a booking even if the player has the right card', () => {
  const g = pair(),
    i = named('学15楼')
  g.dorms[i] = { owner: 1, level: 2, condition: 2 }
  act(g, 'bus1')
  act(g, 'pick' + ((currentLesson(g).solution[0] + 1) % 4))
  act(g, 'submit')
  assert.ok(!g.result.pass)
  assert.ok(!act(g, 'book' + i))
  assert.ok(act(g, 'continue'))
})
test('normal six-sided movement, bike and chosen rolls use the same 36 stops', () => {
  for (const [key, n] of [
    ['roll', 6],
    ['bike', 8],
    ['step6', 6],
  ]) {
    const g = pair()
    assert.ok(act(g, key, () => 0.9999))
    assert.equal(steps(g), n)
  }
})
test('the nine map areas cover all 36 stops exactly once, including all seven teaching buildings', () => {
  assert.equal(areas.length, 9)
  assert.deepEqual(
    areas.flatMap((a) => a.stops).sort((a, b) => a - b),
    sites.map((_, i) => i),
  )
  assert.deepEqual(
    areas[areaOf(1)].stops.map((i) => sites[i].name),
    ['教二楼', '教三楼', '教四楼', '教七楼', '教八楼', '教九楼', '教十楼'],
  )
  for (const [i] of sites.entries()) assert.ok(areas[areaOf(i)].stops.includes(i))
})
test('all 576 direction cards show the exact building where the player will land', () => {
  for (let i = 0; i < sites.length; i++) {
    for (let n = 1; n <= 8; n++) {
      const g = pair()
      active(g).pos = i
      const roll = n > 6 ? 'bike' : 'roll'
      assert.ok(act(g, roll, () => ((n > 6 ? n - 2 : n) - 0.1) / 6))
      for (const d of [-1, 1]) {
        const next = structuredClone(g)
        const loc = (i + sites.length + d * n) % sites.length
        const card = routeChoice(next, d)
        assert.ok(card.includes(sites[loc].name))
        assert.ok(card.includes(d === 1 ? '顺行' : '逆行'))
        assert.ok(!card.includes('undefined'))
        assert.ok(act(next, d === 1 ? 'forward' : 'reverse'))
        assert.equal(active(next).pos, loc)
        assert.equal(active(next).distance, n)
        assert.ok(roundTrip(next))
      }
    }
  }
})
test('every stamp and dorm form one facility, in either acquisition order', () => {
  assert.equal(facilities.length, 18)
  assert.equal(new Set(facilities.map((f) => f.title)).size, 18)
  assert.equal(new Set(facilities.flatMap((f) => [f.lesson, f.dorm])).size, sites.length)
  for (const f of facilities) {
    const { lesson, dorm } = f
    assert.equal(facilityAt(dorm), f)
    assert.equal(facilityAt(lesson), f)
    assert.ok(isDorm(dorm) && !isDorm(lesson))
    for (const first of [lesson, dorm]) {
      const g = pair(),
        p = active(g)
      if (!lesson) {
        p.pos = 1
        g.players[1].pos = 2
      }
      p.bus = 2
      const visit = (i) => {
        assert.ok(act(g, 'bus' + i))
        if (i === dorm) {
          assert.ok(act(g, 'buy'))
          assert.ok(act(g, 'done'))
        } else {
          solve(g)
          assert.ok(act(g, 'continue'))
        }
        assert.ok(roundTrip(g))
      }
      visit(first)
      assert.equal(extraIncome(g, dorm), 0)
      assert.ok(act(g, 'bus' + (lesson === 9 ? 8 : 9)))
      assert.ok(act(g, 'skip'))
      visit(first === dorm ? lesson : dorm)
      assert.ok(g.log.some((line) => line.includes(f.title)))
      assert.equal(extraIncome(g, dorm), 12)
      assert.equal(facilityStatus(g, 1, lesson).linked, false)
      assert.deepEqual(p.stamps, [lesson])
      const base = Math.round(dues(g, dorm) * 0.34)
      const before = p.cash
      settleRound(g, () => {})
      assert.equal(p.cash - before, base + facilityPay)
      assert.equal(revenue(g, 0), base + facilityPay)
      assert.equal(revenue(g, 1), 0)
      assert.ok(roundTrip(g))
    }
  }
})
test('rent and valuation exclude facilities, inspections and repairs switch income off and on', () => {
  const g = pair(),
    p = active(g),
    i = named('学15楼'),
    j = named('教二楼')
  g.dorms[i] = { owner: 0, level: 1, condition: 1 }
  const rent = dues(g, i),
    estate = value(g, i),
    base = revenue(g, 0)
  g.players[1].stamps.push(j)
  assert.equal(extraIncome(g, i), 0)
  p.stamps.push(j)
  assert.equal(dues(g, i), rent)
  assert.equal(value(g, i), estate)
  assert.equal(revenue(g, 0), base + facilityPay)
  g.round = 4
  const ledger = []
  settleRound(g, (_, msg) => ledger.push(msg))
  assert.match(ledger[0], /含设施 \+12/)
  assert.ok(facilityStatus(g, 0, i).linked)
  assert.equal(revenue(g, 0), 0)
  assert.equal(facilityStatus(g, 0, i).open, false)
  assert.ok(act(g, 'fix' + i))
  assert.equal(revenue(g, 0), 37)
  assert.ok(facilityStatus(g, 0, i).open)
  assert.ok(act(g, 'bus' + j))
  solve(g)
  assert.equal(g.result.first, false)
  assert.equal(revenue(g, 0), 37)
  assert.deepEqual(p.stamps, [j])
})
test('after a sale only the next owner’s own stamps count', () => {
  const g = pair(),
    i = named('学15楼'),
    j = named('教二楼')
  const p = active(g)
  p.stamps.push(j)
  g.dorms[i] = { owner: 0, level: 1, condition: 3 }
  assert.ok(act(g, 'sell' + i))
  assert.equal(revenue(g, 0), 0)
  assert.deepEqual(p.stamps, [j])
  assert.ok(act(g, 'bus5'))
  assert.ok(act(g, 'skip'))
  assert.ok(act(g, 'bus' + i))
  assert.ok(act(g, 'buy'))
  assert.equal(revenue(g, 1), 25)
  assert.equal(extraIncome(g, i), 0)
  assert.equal(facilityStatus(g, 0, j).owned, false)
  assert.equal(facilityStatus(g, 1, j).stamped, false)
  assert.ok(roundTrip(g))
})

test('directions and card eligibility for all 1,296 origin / destination pairs', () => {
  const p = player('春')
  for (let from = 0; from < sites.length; from++) {
    p.pos = from
    for (let to = 0; to < sites.length; to++) {
      const j = journey(p, to)
      const gap = Math.abs(to - from)
      assert.equal(j.distance, Math.min(gap, sites.length - gap))
      assert.equal(j.ticket, j.distance > 0 && j.distance <= 6)
      assert.equal(j.bus, from !== to)
      if (gap === 0 || gap * 2 === sites.length) assert.equal(j.direction, 0)
      else assert.equal((from + j.direction * j.distance + sites.length) % sites.length, to)
      assert.equal(j.free, false)
    }
  }
})
test('one personal goal takes precedence over a quest and matching properties, with no state mutations', () => {
  const g = pair(),
    p = active(g)
  const dorm = named('学15楼')
  assert.equal(guideFor(g, 0), null)
  g.dorms[dorm] = { owner: 0, level: 1, condition: 3 }
  p.pos = dorm
  assert.equal(guideFor(g, 0).i, 1)
  assert.equal(guideFor(g, 1), null)
  assert.ok(act(g, 'bus1'))
  solve(g)
  assert.ok(act(g, 'continue'))
  assert.ok(act(g, 'bus10'))
  assert.ok(act(g, 'skip'))
  const before = structuredClone(g)
  const next = guideFor(g, 0)
  assert.equal(next.i, named('教四楼'))
  assert.equal(next.free, true)
  assert.equal(areaOf(p.pos), areaOf(next.i))
  assert.equal(guideFor(g, 0, 0).i, 0)
  assert.equal(guideFor(g, 0, 0).free, false)
  assert.equal(guideFor(g, 0, p.pos).i, 3)
  assert.equal(guideFor(g, 0, 300).i, 3)
  assert.deepEqual(g, before)
  assert.ok(act(g, 'step2'))
  assert.equal(directionHint(g, next, 1), '抵达目标')
  assert.equal(directionHint(g, next, -1), '')
  assert.ok(act(g, 'forward'))
  assert.ok(act(g, 'skip'))
  assert.ok(guideFor(g, 0) === null)
})
test('recommendations respect each player’s budget and only offer usable tickets', () => {
  const g = pair(),
    p = g.players[1],
    i = named('学15楼')
  active(g).purchases = 1
  p.stamps.push(1)
  p.ticket = 0
  p.bus = 0
  p.cash = sites[i].cost - 41
  assert.equal(guideFor(g, 1), null)
  p.cash++
  const target = guideFor(g, 1)
  assert.equal(target.i, i)
  assert.equal(target.bus, false)
  assert.equal(target.ticket, false)
  assert.equal(target.way, '逆行')
  g.dorms[i] = { owner: 0, level: 2, condition: 3 }
  assert.equal(guideFor(g, 1), null)
})
test('the directory finds Chinese and Arabic building numbers, lesson and facility titles', () => {
  for (const name of ['教2', '第 二 教学楼', '教学楼２', '教二楼'])
    assert.deepEqual(searchStops(name), [named('教二楼')])
  for (const name of ['学15', '学十五', '学 １５ 楼', '宿舍15', '15'])
    assert.equal(searchStops(name)[0], named('学15楼'))
  assert.equal(searchStops('学1')[0], named('学1楼'))
  assert.deepEqual(searchStops('纸桥'), [named('教十楼'), named('学12楼')])
  assert.equal(searchStops('', 'special').length, 18)
  assert.deepEqual(
    searchStops('', 'dorm').map((i) => sites[i].number),
    Array.from({ length: 18 }, (_, i) => i + 1),
  )
  assert.deepEqual(searchStops('没有这栋楼'), [])
  for (const { lesson, dorm, title } of facilities) {
    assert.ok(searchStops(lessonFor(sites[lesson].id).title).includes(lesson))
    assert.ok(searchStops(title).includes(dorm))
  }
})
test('saved local tables keep separate goals and migrate older games without writing over them', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const records = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k) => records.get(k) ?? null,
      setItem: (k, v) => records.set(k, v),
      removeItem: (k) => records.delete(k),
    },
  })
  try {
    const table = pair()
    table.players[0].pos = 35
    table.players[0].stamps.push(1)
    table.dorms[35] = { owner: 0, level: 1, condition: 3 }
    assert.ok(saveTable('local', table, [0, 1]))
    assert.deepEqual(getSave().marks, [0, 1])
    assert.ok(!('marks' in getSave().g))
    assert.ok(!saveTable('guest', table, [4, 5]))
    assert.deepEqual(getSave().marks, [0, 1])
    for (const v of [2, 3, 4]) {
      const old = structuredClone(table)
      old.version = v
      old.players.forEach((p) => delete p.spent)
      if (v === 2) {
        delete old.work
        delete old.booked
        old.players.forEach((p) => delete p.nights)
      }
      assert.ok(saveTable('local', old, [35, 91]))
      const before = [...records.values()]
      const save = getSave()
      assert.deepEqual(save.marks, [-1, -1])
      assert.deepEqual(save.g, table)
      assert.equal(revenue(save.g, 0), 37)
      assert.deepEqual([...records.values()], before)
    }
    table.phase = 'end'
    assert.ok(saveTable('local', table))
    assert.equal(getSave(), null)
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  }
})
