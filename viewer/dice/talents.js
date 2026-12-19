// A stamp is permanent. The associated classroom ability can be used once per
// player and match. Only the host constructs actions, prices and valid partners.
import { findSite, sites } from './board.js'
import { dues, holdings, maxCondition } from './dorms.js'

export const talents = [
  [
    'landmark-008',
    'adjust',
    '改写点数',
    '选方向时',
    '把刚掷出的骰子加 1 或减 1。点数仍在 1 到 6 之间，骑车加成保留。',
  ],
  [
    'landmark-012',
    'visit',
    '结伴访学',
    '掷骰前',
    '直接去另一位同学所在的地点。先相遇，再触发当地事件。本回合不再掷骰。',
  ],
  [
    'landmark-010',
    'reroll',
    '再掷一次',
    '选方向时',
    '重新掷出一个不同的点数，必须用新点数选路。骑车加成保留。',
  ],
  [
    'wing-064',
    'debate',
    '租金谈判',
    '到访宿舍时',
    '你付一半租金，零头向上取整。学校补足差额，楼主照常收租，耐久减 1。',
  ],
  ['landmark-009', 'replay', '倒带重试', '挑战失手时', '回到同一道题重试，用新成绩替换这次的 1 学分。'],
  [
    'landmark-011',
    'poem',
    '飞花传笺',
    '掷骰前',
    '选一位同学收下诗笺。你获得 2 学分，对方获得 1 学分。仍可掷骰。',
  ],
  [
    'landmark-007',
    'bridge',
    '全楼加固',
    '掷骰前',
    '自己所有受损的宿舍恢复 1 点耐久，停租的楼能重新营业。仍可管理和掷骰。',
  ],
].map(([id, key, title, when, description]) => ({ i: findSite(id), key, title, when, description }))
export const talentAt = (i) => talents.find((t) => t.i === i)
export const learned = (p, t) => p.stamps.includes(t.i)
export const available = (p, t) => learned(p, t) && !p.spent.includes(t.i)
export const validSpent = (p) =>
  Array.isArray(p.spent) &&
  p.spent.length <= talents.length &&
  new Set(p.spent).size === p.spent.length &&
  p.spent.every((i) => talentAt(i) && p.stamps.includes(i))
export const damaged = (g) => holdings(g, g.turn).filter((i) => g.dorms[i].condition < maxCondition)
export function talentOptions(g) {
  const p = g.players[g.turn],
    actions = []
  for (const t of talents) {
    if (!available(p, t)) continue
    const add = (suffix = '', details = {}) =>
      actions.push({
        key: t.key + suffix,
        label: t.title,
        talent: t,
        ...details,
      })
    if (g.phase === 'route' && (g.mode === 'roll' || g.mode === 'bike')) {
      if (t.key === 'adjust') {
        if (g.die > 1) add('Down', { delta: -1 })
        if (g.die < 6) add('Up', { delta: 1 })
      }
      if (t.key === 'reroll') add()
    }
    if (g.phase === 'rent' && t.key === 'debate') {
      const cost = Math.ceil(dues(g, p.pos) / 2)
      if (cost > 0 && cost <= p.cash) add('', { cash: -cost, sub: '学校补差价 · 楼主收全租' })
    }
    if (
      g.phase === 'report' &&
      t.key === 'replay' &&
      !g.result.pass &&
      g.result.star === 1 &&
      p.star > 0
    )
      add()
    if (g.phase !== 'roll') continue
    if (t.key === 'bridge' && damaged(g).length) add()
    if (t.key === 'poem' || t.key === 'visit') {
      for (const [peer, q] of g.players.entries()) {
        if (peer === g.turn || (t.key === 'visit' && q.pos === p.pos)) continue
        add(peer, { peer })
      }
    }
  }
  return actions
}
export function skillLine(t) {
  return sites[t.i].name + ' · ' + t.title
}
