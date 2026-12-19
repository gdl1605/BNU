// The same illustrated seal appears in the collection, class result and dorm card.
// The border is generated in local coordinates; no remote fonts or images.
import { group, miniature, circle, rect, text, path } from './buildings.js'
import { sites } from './board.js'
import { facilityStatus, facilityPay } from './commissions.js'
import { icon } from './icons.js'

export function seal(lesson, stamped = true, paired = false, size = 74) {
  const site = sites[lesson]
  const ink = paired ? '#9a471f' : site.name.startsWith('教') ? '#ad4132' : '#25645d'
  const ground = paired ? '#ffe195' : site.name.startsWith('教') ? '#ffe5d3' : '#dcf0e4'
  const rim = Array.from(
    { length: 24 },
    (_, n) => `<g transform="rotate(${15 * n})">${circle(0, -44, 5.7, ink)}</g>`,
  ).join('')
  const name = site.name
    .replace('田家炳艺术楼', '艺术楼')
    .replace('主楼与图书馆', '图书馆')
    .replace('新乐群食堂', '新乐群')
  const symbol = paired
    ? path('M0-46l2 4 5 1-3.5 3.5.9 4.9L0-35l-4.4 2.4.9-4.9L-7-41l5-1Z', '#ffd856')
    : ''
  return `<svg class="seal${stamped ? ' inked' : ''}${paired ? ' guild' : ''}" viewBox="-52 -52 104 104" height="${size}" width="${size}" aria-hidden="true">
   ${rim}${circle(0, 0, 46, ink)}${circle(0, 0, 42, ground)}
   <circle r="38" fill="none" stroke="${ink}" stroke-width="1.6" stroke-dasharray="2.3 3.3"/>
   ${symbol}${group(0, 10, miniature(site), site.kind === 'library' ? 0.37 : 0.47)}
   ${rect(-36, 11, 72, 19, ink, 6)}${text(0, 25, name, '#fff8da', 14)}
   ${[0, 1, 2].map((k) => circle((k - 1) * 7, 35, 1.6, ink)).join('')}
 </svg>`
}
export function dormFeature(g, i, who) {
  const f = facilityStatus(g, who, i)
  const from = sites[f.lesson].name
  const hint = f.open
    ? '已开放 · 每轮 +' + facilityPay
    : f.linked
      ? '修好宿舍后恢复 · 每轮 +' + facilityPay
      : f.stamped
        ? '已有印章 · 买下并开业后每轮 +' + facilityPay
        : '拿到' + from + '印章 · 开业后每轮 +' + facilityPay
  return `<div class="feature${f.open ? ' feature-live' : ''}">${seal(f.lesson, f.stamped, f.linked, 42)}
 <div><b>${f.title}</b><small>${hint}</small></div></div>`
}
export function stampResult(g) {
  const p = g.players[g.turn],
    f = facilityStatus(g, g.turn, p.pos)
  const detail = f.linked
    ? sites[f.dorm].name + ' · ' + f.title + (f.open ? ' 开放，每轮 +' + facilityPay : ' 已解锁，待修缮')
    : '可在' + sites[f.dorm].name + '开设' + f.title
  return `<div class="stamp-reward new-seal${f.linked ? ' matched' : ''}">${seal(p.pos, true, f.linked, 70)}<div>
   <strong>${sites[p.pos].name} · 新印章</strong><small>${detail}</small>
   <small>${p.stamps.length} / 18 · ${p.stamps.length % 3 ? '再集 ' + (3 - (p.stamps.length % 3)) + ' 枚获选点券' : '集章奖励已发放'}</small>
 </div></div>`
}
export function travelStrip(g, plan) {
  const p = g.players[g.turn]
  if (!plan) return ''
  const index = plan.i,
    site = sites[index]
  const caption = plan.reason === 'quest' ? '跨楼任务' : plan.reason === 'mark' ? '我的标记' : plan.title
  const hint = plan.free ? '免费直达' : plan.way + ' ' + plan.distance + ' 格'
  const action = plan.free ? 'quest' : 'site' + index
  const actionLabel = plan.free ? '任务专车' : '看路线'
  return (
    `<button type="button" data-action="${action}" class="guide-link${plan.free ? ' free-ride' : ''}">
 ${icon('flag', 21)}<span><b>${site.name} · ${hint}</b><small>${caption}</small></span>
 <strong>${actionLabel} ›</strong></button>` +
    (p.ride && !plan.free
      ? '<small class="extra-ride">跨楼任务专车仍可从「背包与任务」搭乘。</small>'
      : '')
  )
}
