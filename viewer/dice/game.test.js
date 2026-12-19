import test from 'node:test'
import assert from 'node:assert/strict'
import { sites, player, game, auto, play, score, options, rent, validState } from './game.js'
const pair = () => game([player('京'), player('师')], 6)
test('accept valid snapshots and reject malformed state before rendering', () => {
  const g = pair()
  const msg = { roster: g.players, my: 1, rounds: 6, g }
  assert.ok(validState(msg))
  assert.ok(play(g, 0, 0, 'bike', () => 0.9))
  assert.ok(validState(msg))
  assert.equal(g.players[0].pos, 8)
  assert.equal(g.players[0].bike, 0)
  assert.equal(validState({ ...msg, my: 3 }), false)
  assert.equal(validState({ ...msg, g: { ...g, turn: -1 } }), false)
  assert.equal(validState({ ...msg, g: { ...g, clubs: { 2: { owner: 4, level: 1 } } } }), false)
  g.players[0].cash = '<span>'
  assert.equal(validState(msg), false)
})
test('all 18 stops have different stories, legal options and a way out of zero cash', () => {
  assert.equal(new Set(sites.map((s) => s.title)).size, 18)
  for (const [i, s] of sites.entries()) {
    const g = pair()
    Object.assign(g.players[0], { pos: i, cash: 0 })
    g.phase = 'story'
    assert.equal(options(g).length, 2)
    assert.ok(play(g, 0, 0, options(g).find((o) => !o.disabled).key), s.name)
  }
})
test('reject a forged roll, another player, repeated input and unaffordable actions', () => {
  const g = pair()
  assert.equal(play(g, 1, 0, 'roll'), false)
  assert.equal(play(g, 0, 0, 'build'), false)
  assert.ok(play(g, 0, 0, 'roll', () => 0))
  assert.equal(play(g, 0, 0, 'story1'), false)
  g.players[0].cash = 0
  assert.equal(play(g, 0, 1, 'story0'), false)
  assert.equal(g.seq, 1)
})
test('pass the square and pay the correct owner, price counts as assets', () => {
  const g = pair()
  g.players[0].pos = 17
  assert.ok(play(g, 0, 0, 'roll', () => 0.2))
  assert.equal(g.players[0].cash, 740)
  play(g, 0, 1, 'story1')
  const before = score(g, 0)
  play(g, 0, 2, 'build')
  assert.equal(score(g, 0), before)
  play(g, 1, 3, 'roll', () => 0)
  assert.equal(score(g, 0), before + rent(sites[1], 1))
  assert.equal(g.players[1].cash, 560 - rent(sites[1], 1))
})
test('every player gets exactly one turn each round at every table size', () => {
  for (const count of [2, 3, 4])
    for (const limit of [6, 12, 20]) {
      const g = game(
        Array.from({ length: count }, (_, i) => player('同学' + i)),
        limit,
      )
      const turns = Array(count).fill(0)
      while (g.phase !== 'end') {
        if (g.phase === 'roll') turns[g.turn]++
        assert.ok(play(g, g.turn, g.seq, auto(g), () => 0.4))
        assert.ok(g.seq <= count * limit * 3)
        g.players.forEach((p, i) => assert.ok(p.cash >= 0 && Number.isFinite(score(g, i))))
      }
      assert.deepEqual(turns, Array(count).fill(limit))
      assert.equal(play(g, 0, g.seq, 'roll'), false)
    }
})
