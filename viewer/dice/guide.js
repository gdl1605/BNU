import { sites, isDorm, destination, purchaseCost, offset, steps } from './game.js'
import { facilities, facilityAt } from './commissions.js'
import { lessonFor } from './lessons.js'
import { talentAt } from './talents.js'

// The player can take either direction around the same ring. These suggestions
// never spend a card or change the authoritative state of a table.
export function directions(from, to) {
  const forward = (to - from + sites.length) % sites.length
  const reverse = (from - to + sites.length) % sites.length
  const distance = Math.min(forward, reverse)
  return {
    distance,
    direction: forward === reverse ? 0 : forward < reverse ? 1 : -1,
    way: !distance ? '已到达' : forward === reverse ? '双向' : forward < reverse ? '顺行' : '逆行',
  }
}
export function journey(p, i) {
  const route = directions(p.pos, i)
  return {
    i,
    ...route,
    free: route.distance > 0 && p.ride && destination(p) === i,
    ticket: route.distance > 0 && route.distance <= 6 && p.ticket > 0,
    bus: route.distance > 0 && p.bus > 0,
  }
}
export function guideFor(g, who, mark = -1) {
  if (!g || g.phase === 'end') return null
  const p = g.players[who]
  const pick = (i, reason, title) => ({ ...journey(p, i), reason, title })
  if (Number.isInteger(mark) && sites[mark] && mark !== p.pos) return pick(mark, 'mark', '我的标记')
  const next = destination(p)
  if (next >= 0 && next !== p.pos && p.ride) return pick(next, 'quest', '跨楼任务')
  const possible = []
  for (const { lesson, dorm, title } of facilities) {
    const lot = g.dorms[dorm],
      stamped = p.stamps.includes(lesson)
    if (lot?.owner === who && !stamped && lesson !== p.pos)
      possible.push(pick(lesson, 'lesson', sites[dorm].name + ' · ' + title))
    if (!lot && stamped && dorm !== p.pos && p.cash >= purchaseCost(g, dorm, who))
      possible.push(pick(dorm, 'dorm', title))
  }
  if (next >= 0 && next !== p.pos) possible.push(pick(next, 'quest', '跨楼任务'))
  // Prefer a task in walking range, then the closest matching dorm or class.
  possible.sort((a, b) => a.distance - b.distance || a.i - b.i)
  return possible[0] ?? null
}
export function directionHint(g, goal, dir) {
  if (!goal || g.phase !== 'route') return ''
  const to = offset(g.players[g.turn].pos, dir * steps(g))
  const { distance } = directions(to, goal.i)
  if (!distance) return '抵达目标'
  const other = offset(g.players[g.turn].pos, -dir * steps(g))
  return distance < directions(other, goal.i).distance ? '距目标 ' + distance + ' 格' : ''
}

const normalize = (s) =>
  s
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[\s·\-]/gu, '')
const numbers = [
  '零',
  '一',
  '二',
  '三',
  '四',
  '五',
  '六',
  '七',
  '八',
  '九',
  '十',
  '十一',
  '十二',
  '十三',
  '十四',
  '十五',
  '十六',
  '十七',
  '十八',
]
function words(s, i) {
  const names = [s.name, facilityAt(i).title]
  if (isDorm(i)) names.push('学' + numbers[s.number] + '楼', '宿舍' + s.number, '学' + s.number + '楼')
  else {
    const q = lessonFor(s.id)
    names.push(q.title, s.title)
    const t = talentAt(i)
    if (t) names.push(t.title)
    const n = numbers.indexOf(s.name.slice(1, -1))
    if (s.name.startsWith('教') && n > 0)
      names.push('教' + n + '楼', '教学楼' + n, '第' + numbers[n] + '教学楼')
  }
  return names.map(normalize)
}
const searchKeys = sites.map(words)
export function searchStops(text, tab = 'special') {
  const q = normalize(text)
  const matches = []
  for (const [i, values] of searchKeys.entries()) {
    if (!q && isDorm(i) !== (tab === 'dorm')) continue
    if (q && !values.some((name) => name.includes(q))) continue
    const direct = values.some((name) => name === q || name === q + '楼' || name === '学' + q + '楼')
    matches.push({ i, direct })
  }
  matches.sort(
    (a, b) =>
      Number(b.direct) - Number(a.direct) ||
      (isDorm(a.i) && isDorm(b.i) ? sites[a.i].number - sites[b.i].number : a.i - b.i),
  )
  return matches.map((m) => m.i)
}
