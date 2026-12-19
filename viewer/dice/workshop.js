import { sites, cards } from './board.js'
import { active, options } from './game.js'
import { workshop, venues, venueFee, stipend } from './practice.js'
import { circuit, maxTaps } from './pipes.js'
import { icon } from './icons.js'
import { buildingPicture } from './buildings.js'
import { avatar } from './avatars.js'
import { repairPrice, dues } from './dorms.js'
import { btn, option, ownerName, esc, intro, note, label } from './ui.js'

function lantern(g, i, rent) {
  const p = active(g),
    b = g.dorms[i],
    host = g.players[b.owner]
  return `<div class="night-scene" aria-hidden="true">
 <div class="moon"></div><span>✦　 .　　✧　　　✦</span>
 <div style="color:var(--ink)">${avatar(p.skin, 56)}${buildingPicture(sites[i], 144)}${avatar(host.skin, 56)}</div></div>
 <div class="bill-line">${ownerName(p)}<span>授课 +${stipend(b.level)} 经费 · +1 学分</span></div>
 <div class="bill-line">${ownerName(host)}<span>场租 +${rent} 经费 · 耐久 −1</span></div>`
}
export function nightResult(g, mine) {
  const p = active(g),
    { i, rent } = g.result.venue,
    project = workshop(p.pos)
  return (
    label('宿舍夜校 · ' + sites[i].name, project.title) +
    lantern(g, i, rent) +
    note(project.story) +
    (g.dorms[i].condition === 0
      ? '<div class="prize">' + sites[i].name + ' 耐久耗尽，修好后可重新接待。</div>'
      : '') +
    (mine ? btn('continue', '收工 · 结束回合', 'primary') : note(esc(p.name) + ' 的夜校圆满结束。'))
  )
}
export function invitation(g) {
  const list = venues(g)
  if (!list.length) return ''
  const { title, card } = workshop(active(g).pos)
  return btn(
    'venues',
    `<span>${icon('club', 24)}<b>开夜校 · ${title}</b></span><small>用 1 张${cards[card].name} · 选宿舍</small>`,
    'night-invite',
  )
}
export function selectVenue(g) {
  const p = active(g),
    project = workshop(p.pos),
    list = venues(g)
  const choose = list
    .map((i) => {
      const b = g.dorms[i],
        host = g.players[b.owner]
      return btn(
        'book' + i,
        `${buildingPicture(sites[i], 78)}<span>
      <b>${sites[i].name} · Lv.${b.level}</b>
      <small>我 +${stipend(b.level)} 经费 · +1 学分</small>
      <small>${esc(host.name)} 收场租 ${venueFee(g, i)} · 耐久 ${b.condition} → ${b.condition - 1}</small>
   </span>`,
        'venue',
      )
    })
    .join('')
  return (
    label('宿舍夜校 · ' + sites[p.pos].name, project.title) +
    note(
      '选一栋同学的宿舍，使用 1 张' +
        cards[project.card].name +
        ' 开课。学校出场租和讲课费，棋子留在原站。',
    ) +
    choose +
    btn('return-report', '保留道具，回到结算', 'slim') +
    '<small>场租为当前租金的一半，向上取整。每栋在营宿舍每轮限接一次。</small>'
  )
}

const ports = ['上', '右', '下', '左']
function switchTile(mask, live, index, disabled) {
  const joins = ports.flatMap((v, d) => (mask & (1 << d) ? [d] : []))
  const ends = ['30 0', '60 30', '30 60', '0 30']
  const d =
    'M' + ends[joins[0]] + (Math.abs(joins[0] - joins[1]) === 2 ? 'L' : 'Q30 30 ') + ends[joins[1]]
  const shape = `<svg viewBox="0 0 60 60" aria-hidden="true" fill="none">
    <path d="${d}" stroke="#102628" stroke-width="17"/>
    <path d="${d}" stroke="currentColor" stroke-width="10"/>
    <path d="${d}" stroke="#fff" stroke-width="2" opacity=".55"/>
  </svg>`
  return btn(
    'rotate' + index,
    shape,
    'wire' + (live ? ' live' : ''),
    disabled,
    `aria-label="第 ${index + 1} 块，${joins.map((x) => ports[x]).join('连')}${live ? '，已通电' : ''}，顺时针旋转"`,
  )
}
export function repairBoard(g, mine) {
  const { i } = g.work,
    s = sites[i],
    b = g.dorms[i]
  const { cells, start, goal, live, lit, left } = circuit(g)
  const price = repairPrice(g, i)
  const result = lit
    ? '灯亮了！可以免费修好整栋楼。'
    : !left
      ? '步数用完了。可付费维修，或保留楼况。'
      : '点击方块顺时针旋转，把左侧电源接到右侧楼灯。'
  const tiles = cells.map((v, k) => switchTile(v, live.has(k), k, !mine || !left || lit)).join('')
  const board = `<div class="puzzle${lit ? ' solved' : ''}">
    <div class="circuit-head"><b>${lit ? '通电成功' : '剩余 ' + left + ' / ' + maxTaps + ' 步'}</b><span>免单 ${price} 经费</span></div>
    <div class="wire-field">
       <span class="power" style="grid-row:${1 + Math.floor(start / 3)}" aria-label="左侧电源">
        <svg viewBox="0 0 30 36" width="27" height="32" aria-hidden="true"><path d="M18 2 4 21h10l-3 13L27 14H17Z" fill="#ffdf6d"/></svg>
       </span>
       <div class="wires">${tiles}</div>
       <span class="light" style="grid-row:${1 + Math.floor(goal / 3)}" aria-label="右侧楼灯">
        <svg viewBox="0 0 32 42" width="28" height="37" aria-hidden="true">
          <path d="M11 29Q10 24 7 21C-7 3 38-6 26 20Q22 24 21 29Z" stroke="currentColor" stroke-width="2" fill="currentColor"/>
          <path d="M11 33h10M13 37h6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
        </svg>
       </span>
    </div></div>`
  const actions = mine
    ? options(g)
        .filter((o) => !o.key.startsWith('rotate'))
        .map((o) =>
          o.key === 'abandon'
            ? btn('abandon', '暂不修缮 · 用掉这次管理机会', 'link')
            : option(o, lit || !left),
        )
        .join('')
    : note(esc(active(g).name) + ' 正在维修。')
  return (
    intro(s, '后勤免单挑战 · ' + s.name, '点亮楼灯', '', 'house') +
    '<div class="repair-intro">' +
    result +
    '</div>' +
    board +
    '<div class="subtle">当前耐久 ' +
    b.condition +
    '/3 · 单次租金 ' +
    dues(g, i) +
    ' · 修好恢复满耐久</div>' +
    actions
  )
}
