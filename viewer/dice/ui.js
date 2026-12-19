import { dormFeature, travelStrip } from './album.js'
import { talentOptions, skillLine } from './talents.js'
import { guideFor, directionHint } from './guide.js'
import { facilityStatus, facilityPay } from './commissions.js'
import { icon, die } from './icons.js'
import { avatar } from './avatars.js'
import {
  colors,
  sites,
  active,
  score,
  cards,
  cardKeys,
  mascots,
  names,
  steps,
  routeTo,
  festival,
  destination,
  purchaseCost,
  bonusAt,
  isDorm,
} from './game.js'
import {
  revenue,
  health,
  holdings,
  assets,
  operations,
  dues,
  value,
  repairReason,
  connectionBonus,
  baseRent,
  income,
  sellPrice,
} from './dorms.js'
import { district, districtColors, districtNames } from './board.js'
import { buildingPicture } from './buildings.js'

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
export const btn = (key, body, cls = '', disabled = false, attributes = '') =>
  `<button type="button" data-action="${key}" class="${cls}" ${disabled ? 'disabled' : ''} ${attributes}>${body}</button>`
export const label = (k, h) => `<div class="eyebrow">${k}</div><h2>${h}</h2>`
export const note = (s) => `<p>${s}</p>`
export const field = (id, title, value = '', readonly = false) =>
  `<label class="field">${title}<textarea id="${id}" rows="2" spellcheck="false" ${readonly ? 'readonly' : ''}>${esc(value)}</textarea></label>`
export const currency = (n) => `<span class="currency">${icon('coin', 17)}${n}</span>`
export const row = (...parts) => `<div class="row">${parts.join('')}</div>`
export const intro = (s, k, t, body = '', cl = '') =>
  `<div class="scene-head ${cl}"><div>${label(k, t)}</div>${buildingPicture(s, 126)}</div>${body ? note(body) : ''}`
export const ownerName = (p) => `<b style="color:${colors[p.skin]}">${esc(p.name)}</b>`
export const tag = (label, cls = '') => `<span class="tag ${cls}">${label}</span>`
export const toolBtn = (key, glyph, title) =>
  btn(
    key,
    icon(glyph, 19) + '<span>' + title + '</span>',
    'tool',
    false,
    'aria-label="' + title + '" title="' + title + '"',
  )
export const option = (o, primary = false) => {
  const delta = o.cash ? (o.cash > 0 ? '+' : '') + o.cash + ' 经费' : ''
  return btn(
    o.key,
    `<span>${o.icon ? icon(o.icon) : ''}${o.label}</span>${o.sub || delta ? '<small>' + [o.sub, delta].filter(Boolean).join(' · ') + '</small>' : ''}`,
    (primary ? 'primary ' : '') + 'choice',
    o.disabled,
  )
}
export const nicknameField = (name, placeholder) =>
  `<label class="field">你的昵称<input id="nick" autocomplete="nickname" maxlength="9" value="${esc(name)}" placeholder="${placeholder}" /></label>`

export function startMenu(profile, save, invite) {
  const skins = mascots
    .map((name, i) =>
      btn(
        'skin' + i,
        avatar(i, 46) + '<span>' + name + '</span>',
        'skin',
        false,
        `aria-label="${name}" aria-pressed="${i === profile.skin}" style="--color:${colors[i]}"`,
      ),
    )
    .join('')
  const select = (id, values, choice) =>
    `<select id="${id}">${values.map(([n, t]) => `<option value="${n}" ${n === choice ? 'selected' : ''}>${t}</option>`).join('')}</select>`
  return `<div class="entry">
  <div>${label(invite ? '收到一份邀请' : '银杏季 · 北师大海淀校区', invite ? '同学在等你' : '选一只校园搭子')}
  ${note(invite ? '确认昵称和棋子，把回执发给房主。' : '走进课堂解谜，买下宿舍，办一场银杏树下的夜校。')}</div>
  <div class="skins" role="group" aria-label="选择棋子">${skins}</div>
  ${nicknameField(profile.name, names[profile.skin])}
  ${
    invite
      ? btn('answer', icon('friends') + '接受好友邀请', 'primary') + btn('ignore', '自己开一局', 'link')
      : row(
          '<label class="field">学期长度' +
            select(
              'limit',
              [
                [6, '6 轮 · 短局'],
                [12, '12 轮 · 标准'],
                [20, '20 轮 · 长局'],
              ],
              profile.rounds,
            ) +
            '</label>',
          '<label class="field">同屏人数' +
            select(
              'count',
              [
                [2, '2 人'],
                [3, '3 人'],
                [4, '4 人'],
              ],
              profile.count,
            ) +
            '</label>',
        ) +
        (save
          ? btn('resume', icon('history') + '继续上局 · 第 ' + save.g.round + ' 轮', 'resume')
          : '') +
        btn('host', icon('friends', 23) + '创建联机房间', 'primary') +
        row(btn('solo', icon('solo') + '单人练习'), btn('local', icon('home') + '同屏对战')) +
        btn('guest', icon('link') + '已有邀请？加入房间', 'link')
  }
  <small class="tip">点教学楼或宿舍片区，可以单独试玩。</small>
 </div>`
}
export function roster(players, me, mode, g) {
  return `<div class="roster ${g ? 'playing' : ''}">${players
    .map((p, i) => {
      const own = mode !== 'local' && me === i
      const title = esc(p.name) + (p.bot ? ' · 电脑' : own ? ' · 我' : '')
      const body = `${avatar(p.skin, 39)}<span class="who"><strong>${title}</strong><small>${g ? currency(p.cash) + '<span>' + icon('star', 15) + p.star + '</span>' : i ? '已加入' : '房主'}</small></span>
   ${g ? '<span class="person-total">' + score(g, i) + '<small>总分</small></span>' : ''}`
      const attr = `style="--color:${colors[p.skin]}" title="${title}"`
      return g
        ? btn('player' + i, body, 'person ' + (i === g.turn ? 'active' : ''), false, attr)
        : `<div class="person" ${attr}>${body}</div>`
    })
    .join('')}</div>`
}
export function cardStrip(p) {
  return `<div class="cards">${
    cardKeys
      .filter((k) => p[k])
      .map(
        (k) =>
          `<span title="${cards[k].use}">${icon(cards[k].icon, 16)}${cards[k].name} ×${p[k]}</span>`,
      )
      .join('') || '<small>完成课堂挑战可以获得道具。</small>'
  }</div>`
}
export function routeChoice(g, dir, goal = null) {
  const r = routeTo(g, steps(g) * dir),
    s = r.site
  const dorm = isDorm(r.index)
  const p = active(g)
  const bonus = bonusAt(g, r.index) + (r.index === destination(p) ? 90 : 0)
  const gain = dorm
    ? r.owner == null
      ? '买入 ' + purchaseCost(g, r.index)
      : r.owner === g.turn
        ? '我的宿舍'
        : r.fee
          ? '租金 ' + r.fee
          : '停租免租'
    : '通关 +' + (42 + bonus) + ' 经费'
  const detail = dorm
    ? r.owner == null
      ? '当前租金 ' + baseRent(r.index, 1, g.conditions[r.index])
      : r.owner === g.turn
        ? '可修缮或升级'
        : p.waiver && r.fee
          ? '可用免租券'
          : '楼主 ' + esc(g.players[r.owner].name)
    : '+2 学分 · ' + cards[s.card].name
  const cue = directionHint(g, goal, dir)
  const paired = facilityStatus(g, g.turn, r.index)
  const opens = dorm ? r.owner == null && paired.stamped : paired.owned && !paired.stamped
  const foot = opens
    ? (dorm ? g.conditions[r.index] : g.dorms[paired.dorm].condition)
      ? (dorm ? '买下' : '通关') + '后每轮 +' + facilityPay
      : '设施需修好宿舍后开放'
    : detail
  return btn(
    dir === 1 ? 'forward' : 'reverse',
    `<span class="way">${dir === 1 ? '顺行 →' : '← 逆行'}</span><strong>${s.name}</strong><small>${r.meet >= 0 ? '相遇 · ' : ''}${gain}</small><small>${foot}</small>${cue ? '<small class="goal-hint">' + icon('flag', 15) + cue + '</small>' : ''}`,
    'route-card ' +
      (dir === 1 ? 'clockwise ' : 'counterclockwise ') +
      (dorm ? 'residence' : 'classroom'),
  )
}
export function logBook(g, all = false) {
  const rows = all ? g.log : g.log.slice(0, 2)
  return `<div class="log">${all ? '' : btn('log', '校园动态 ' + icon('history', 16), 'log-title')}${rows.map((s) => '<p>' + esc(s) + '</p>').join('')}</div>`
}
export function sidebar(g, mode, my, mine, goal = guideFor(g, g.turn)) {
  const p = active(g),
    i = g.turn,
    s = sites[p.pos],
    event = festival(g)
  const recipient = mode === 'local' ? i : my
  let controls = ''
  if (g.phase === 'end') return finalScores(g, mode)
  if (!mine) {
    controls = `<div class="standby"><strong>${esc(p.name)}${p.bot ? ' 正在行动' : ' 的回合'}</strong><p>${s.name} · ${phaseName[g.phase]}</p>${!['roll', 'route'].includes(g.phase) ? btn('view-event', '查看现场', 'slim') : ''}</div>`
  } else if (g.phase === 'roll') {
    controls = `<div class="turn-head">${ownerName(p)}<span>${icon('pin', 15)}${s.name}</span></div>
    ${btn('roll', die(5, 34) + '掷骰子 · 1–6 格', 'primary big-roll')}
    ${g.round === 1 ? '<div class="subtle">掷骰后选方向，顺行上课，逆行买楼。</div>' : ''}
    <div class="travel-tools">${btn('bike', icon('bike') + '骑车 +2<small>×' + p.bike + '</small>', '', !p.bike)}
    ${btn('choose', icon('ticket') + '选点<small>×' + p.ticket + '</small>', '', !p.ticket)}
    ${btn('bus', icon('bus') + '校车<small>×' + p.bus + '</small>', '', !p.bus)}</div>
    ${travelStrip(g, goal)}`
  } else if (g.phase === 'route') {
    controls = `<div class="turn-head">${ownerName(p)}<span>${die(g.die, 26)}${g.mode === 'bike' ? '骑车 ' : ''}${steps(g)} 格 · 选方向</span></div>
    <div class="row routes">${routeChoice(g, -1, goal)}${routeChoice(g, 1, goal)}</div>`
  } else {
    controls = `<div class="turn-head">${ownerName(p)}<span>${s.name}</span></div>
   <h2>${phaseName[g.phase]}</h2>${btn('view-event', '继续操作', 'primary')}`
  }
  if (mine && (g.phase === 'roll' || g.phase === 'route')) {
    const ready = [...new Set(talentOptions(g).map((o) => o.talent))]
    if (ready.length) {
      const caption = ready.length === 1 ? skillLine(ready[0]) : ready.map((t) => t.title).join(' / ')
      controls += btn(
        'abilities',
        icon('caps', 20) + '<span>' + caption + '</span><strong>使用 ›</strong>',
        'skill-strip',
      )
    }
  }
  const owned = holdings(g, recipient)
  const broken = owned.filter((k) => g.dorms[k].condition < 2).length
  return `<div class="score-head"><b>第 ${g.round} / ${g.limit} 轮</b>${btn('album', icon('badge', 16) + '印章 ' + g.players[recipient].stamps.length, 'link open-album')}${btn('rules', event.title + icon('book', 15), 'link')}</div>
 ${roster(g.players, my, mode, g)}<div class="turn">${controls}</div>
 <div class="tools-row">${btn('player' + recipient, icon('home') + '我的宿舍 ' + owned.length + (broken ? ' <em>' + broken + ' 待修</em>' : ''), 'slim')}
 ${btn('bag', icon('backpack') + '背包与任务', 'slim')}</div>
 ${logBook(g)}`
}
export const phaseName = {
  roll: '准备掷骰',
  route: '选择路线',
  lesson: '特殊事件',
  report: '挑战结算',
  estate: '宿舍出售',
  manage: '宿舍管理',
  repair: '后勤免单挑战',
  rent: '宿舍来访',
  meet: '同学相遇',
  meetReport: '相遇结果',
  end: '学期结算',
}
export function stats(entries) {
  return `<div class="stats">${entries.map(([key, n]) => `<div><small>${key}</small><b>${n}</b></div>`).join('')}</div>`
}
export function finalScores(g, mode) {
  const ranks = g.players
    .map((p, i) => ({ ...p, i, total: score(g, i) }))
    .sort((a, b) => b.total - a.total)
  return `<div class="results"><div class="winner">${icon('trophy', 38)}${label(
    '学期结算 · ' + g.limit + ' 轮',
    ranks
      .filter((p) => p.total === ranks[0].total)
      .map((p) => esc(p.name))
      .join('、') + ' 获胜',
  )}</div>
 ${ranks.map((p) => btn('player' + p.i, avatar(p.skin, 45) + '<span><strong>' + esc(p.name) + '　' + p.total + ' 分</strong><small>经费 ' + p.cash + ' · 宿舍 ' + assets(g, p.i) + ' · 学分 ' + p.star + '</small></span>', 'rank-row')).join('')}
 ${note('点击名字查看学期记录。总分 = 经费 + 宿舍估值 + 学分 × 35。')}
 ${btn('album', icon('badge') + '查看校园印章册', 'slim')}
 ${mode === 'guest' ? note('等待房主开始下一局') : btn('again', '再来一局', 'primary') + ''}
 ${btn('quit', '返回首页')}</div>`
}
export function propertyCard(g, i, allow = false) {
  const b = g.dorms[i],
    s = sites[i],
    p = g.players[b.owner]
  const h = b.condition
  const noteText =
    h === 0
      ? '停租中，修好后恢复收入。'
      : h < 3
        ? repairReason(i, g.round) + '，修好可恢复满额租金。'
        : b.level === 3
          ? '已建成共享书吧，可接待夜校。'
          : '耐久完好，可投资设施提高租金。'
  const actions = operations(g, i)
    .filter((o) => !o.key.startsWith('sell'))
    .map((o, j) => option(o, j === 0 && !o.disabled))
    .join('')
  return `<section class="property">
  <div class="turn-head"><b>${s.name} · Lv.${b.level}</b>${ownerName(p)}</div>
  ${stats([
    ['估值', value(g, i)],
    ['收租', dues(g, i)],
    ['每轮', income(g, i)],
    ['连片', '+' + connectionBonus(g, i) + '%'],
  ])}
  <div class="condition"><b>${health[h]}</b><span class="bars">${[1, 2, 3].map((n) => '<i class="' + (n <= h ? 'on' : '') + '"></i>').join('')}</span><small>耐久 ${h}/3</small></div>
  ${note(noteText)}
  ${dormFeature(g, i, b.owner)}
    ${g.booked.includes(i) ? '<span class="tag earned">本轮已办夜校</span>' : ''}
  ${allow ? actions + btn('confirm' + i, '出售 · +' + sellPrice(g, i) + ' 经费', 'link danger') : ''}
 </section>`
}
export function profilePage(g, i, canManage) {
  const p = g.players[i],
    own = holdings(g, i),
    allowed = canManage && g.turn === i && g.phase === 'roll' && !g.managed
  return `<div class="profile-head" style="color:${colors[p.skin]}">${avatar(p.skin, 60)}<div>${label('学期档案 · ' + score(g, i) + ' 分', esc(p.name))}</div></div>
 ${stats([
   ['经费', p.cash],
   ['学分', p.star],
   ['宿舍估值', assets(g, i)],
   ['每轮收入', revenue(g, i)],
 ])}
 <div class="subtle">已收租及经营收入 ${p.collected} · 跨楼任务 ${p.stories} 次 · 夜校 ${p.nights} 场 · 已走 ${p.distance} 格</div>
 ${cardStrip(p)}
 <div><h3>宿舍地产 · ${own.length} 栋</h3>
 ${note(!own.length ? '落在待售宿舍即可购买。相邻同组宿舍会增加租金。' : allowed ? '掷骰前可远程修缮、升级或出售一栋宿舍。' : g.managed && i === g.turn ? '本回合已经远程管理过一次。' : '轮到自己时，可在掷骰前远程管理一次。')}</div>
 ${own
   .sort((a, b) => g.dorms[a].condition - g.dorms[b].condition)
   .map((k) => propertyCard(g, k, allowed))
   .join('')}
 <h3>校园印章 · ${p.stamps.length} / 18</h3><div class="cards">${p.stamps.map((k) => tag(sites[k].name, 'earned')).join('') || '<small>完成挑战即可集章。</small>'}</div>`
}
export function districtLine(g, i) {
  return `<div class="district"><span style="color:${districtColors[sites[i].zone]}">${districtNames[sites[i].zone]}</span>${district(
    i,
  )
    .map((k) => {
      const b = g?.dorms[k]
      return `<span class="area ${i === k ? 'here' : ''}" style="--zone:${b ? colors[g.players[b.owner].skin] : '#607c6d'}">${sites[k].name}${b ? ' · ' + (b.condition ? '★'.repeat(b.level) : '停租') : ''}</span>`
    })
    .join('')}</div>`
}
export function estateDetails(g, i, who = g?.turn ?? 0) {
  const s = sites[i],
    condition = g?.conditions[i] ?? s.condition,
    cost = g ? purchaseCost(g, i, who) : s.cost
  return (
    intro(s, '宿舍地产 · ' + districtNames[s.zone], s.name + ' 挂牌出售', s.story, 'house') +
    stats([
      ['买入价', cost],
      ['当前收租', baseRent(i, 1, condition)],
      ['完好收租', baseRent(i, 1, 3)],
      ['耐久', condition + '/3'],
    ]) +
    districtLine(g, i) +
    dormFeature(g, i, who) +
    note('同组每多一栋在营宿舍，租金增加 25%，最多增加 50%。每轮另有经营收入。')
  )
}
