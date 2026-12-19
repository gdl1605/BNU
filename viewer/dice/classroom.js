import { stampResult } from './album.js'
import { talentPreview } from './talent-cards.js'
import { talentOptions, talentAt } from './talents.js'
import { teachingStage, filmIcon } from './teaching.js'
import { facilityStatus, facilityPay } from './commissions.js'
import { nightResult, invitation, repairBoard } from './workshop.js'
import {
  active,
  sites,
  colors,
  cards,
  options,
  currentLesson,
  bonusAt,
  purchaseCost,
  effect,
  destination,
} from './game.js'
import { dues, health } from './dorms.js'
import { traceRoute, hits } from './lessons.js'
import { avatar } from './avatars.js'
import { die, icon } from './icons.js'
import {
  btn,
  row,
  option,
  label,
  note,
  tag,
  intro,
  esc,
  ownerName,
  districtLine,
  propertyCard,
  estateDetails,
} from './ui.js'

const slot = (t, on = false) => `<span class="slot ${on ? 'filled' : ''}">${t}</span>`
const slots = (q, picks) =>
  `<div class="slots">${q.solution.map((_, i) => slot(picks[i] == null ? '·' : q.choices[picks[i]], picks[i] != null)).join('')}</div>`
function challengeBoard(g, q, mine) {
  const picks = g.picks
  switch (q.kind) {
    case 'diceCount':
      return `<div class="chalk dice-line">${die(Math.floor(q.sum / 2), 40, '#c94037')} + ${die(Math.ceil(q.sum / 2), 40, '#2367ad')} <span>目标和　${q.sum}</span></div>`
    case 'path': {
      const r = traceRoute(q, picks)
      return `<div class="robot-panel"><div class="robot-grid">${Array.from(
        { length: 9 },
        (_, i) =>
          `<span class="${q.walls.includes(i) ? 'blocker' : r.history.includes(i) ? 'walked' : ''}">
        ${i === r.history.at(-1) ? icon('bot', 27) : i === q.goal ? icon('flag', 25) : q.walls.includes(i) ? '×' : i === q.start ? '起' : '·'}</span>`,
      ).join('')}</div>
        <div><small>${r.blocked ? '撞到路障了，可撤销重排。' : '路线 · 可重复方向'}</small>${slots(q, picks)}</div></div>`
    }
    case 'light':
    case 'mix': {
      const colors =
        q.kind === 'mix' ? ['#e95940', '#f6c639', '#4581c6'] : ['#ed4637', '#38ad6d', '#4264dc']
      return `<div class="swatches"><div><i style="--ink:${q.tint}"></i>目标</div><b>＝</b>
        <div><i style="--ink:${colors[picks[0]] || '#faf9ed'}"></i>${q.choices[picks[0]] || '未选'}</div><b>＋</b>
        <div><i style="--ink:${colors[picks[1]] || '#faf9ed'}"></i>${q.choices[picks[1]] || '未选'}</div></div>`
    }
    case 'order':
      return slots(q, picks)
    case 'meal':
      return `<div class="meal"><small>取餐单</small><b>${q.explain.split('：')[1]}</b></div>${slots(q, picks)}`
    case 'memory':
      return g.memoryShown
        ? slots(q, picks)
        : `<div class="memory">${q.solution.map((n, i) => `<span class="symbol sym${n}" style="--order:${i}">${q.choices[n]}</span>`).join('')}</div>`
    case 'timing': {
      const n = picks.length
      return `<div class="timing">
        <div class="timing-head"><b>第 ${n + 1} / 3 次</b><span>${hits(q, picks)} 次命中</span></div>
        <div class="timing-field ${q.verb === '击球' ? 'badminton' : 'relay'}">
          <div class="net"></div>
          <div class="sweet" style="left:${q.targets[n] - q.tolerance}%;width:${q.tolerance * 2}%"></div>
          <div id="needle" class="needle"><i></i></div>
        </div>
        <div class="timing-record">${picks.map((v, i) => (Math.abs(v - q.targets[i]) <= q.tolerance ? tag('命中', 'earned') : tag('偏离'))).join('')}</div>
        ${mine ? btn('strike', q.verb + ' · 空格键 / 点击', 'primary strike') : ''}</div>`
    }
    default:
      return ''
  }
}
const waitFor = (p) => note(esc(p.name) + ' 正在操作，结果会同步到你的屏幕。')
export function lessonPage(g, mine) {
  const p = active(g),
    s = sites[p.pos],
    q = currentLesson(g),
    picks = g.picks
  const skip = btn('skip', '旁听，领取 1 学分', 'link')
  const from = destination(p) === p.pos ? sites[p.quest] : null
  const banner =
    intro(s, '特殊触发 · ' + s.name, q.title, s.story, 'special') +
    (from
      ? '<div class="mission">' + icon('flag') + '来自' + from.name + '的任务 · ' + from.quest + '</div>'
      : '')
  const prompt = `<div class="prompt">${q.task}</div>`
  const board = teachingStage(g, q, mine, s) ?? challengeBoard(g, q, mine)
  let controls = ''
  if (!mine) controls = waitFor(p)
  else if (q.kind === 'timing') controls = skip
  else if (q.kind === 'memory' && !g.memoryShown)
    controls = btn('remember', '记住了，开始复原', 'primary') + skip
  else {
    const choices =
      q.kind === 'dice'
        ? ''
        : options(g)
            .filter((o) => o.key.startsWith('pick'))
            .map((o, i) => {
              const selected = picks.includes(i) && !['memory', 'path'].includes(q.kind)
              const text =
                q.kind === 'path'
                  ? ['↑ 上', '→ 右', '↓ 下', '← 左'][i]
                  : s.id === 'landmark-009'
                    ? filmIcon(i, o.label)
                    : o.label
              return btn(
                o.key,
                text,
                'tile ' + (selected ? 'selected ' : '') + (q.kind === 'memory' ? 'sym' + i : ''),
                o.disabled,
              )
            })
            .join('')
    controls = `${choices ? '<div class="tiles ' + q.kind + '">' + choices + '</div>' : ''}
    ${row(btn('undo', icon('rewind') + '撤销', '', !picks.length), btn('submit', '提交答案', 'primary', picks.length !== q.solution.length))}
    ${skip}`
  }
  const bonus = bonusAt(g, p.pos),
    extra = destination(p) === p.pos ? ' · 任务加奖 90' : ''
  const project = facilityStatus(g, g.turn, p.pos)
  const feature =
    project.owned && !project.stamped
      ? ' · 解锁' + sites[project.dorm].name + project.title + '（在营每轮 +' + facilityPay + '）'
      : ''
  const prize = `<div class="prize">${icon('badge')} 通关奖励　+${42 + bonus} 经费 · +2 学分 · ${cards[s.card].name}${extra}${feature}</div>`
  if (talentAt(p.pos) && q.kind !== 'dice') {
    return `<div class="school-lesson"><div class="class-board">${banner}${prompt}${board}</div><div class="class-controls">${controls}${prize}</div></div>`
  }
  return banner + prompt + board + controls + prize
}
export function reportPage(g, mine) {
  const p = active(g),
    s = sites[p.pos],
    q = currentLesson(g),
    r = g.result
  if (r.venue) return nightResult(g, mine)
  const outcome = r.chain ? '跨楼任务完成' : r.pass ? '挑战成功！' : '再练一次就更好了'
  const book = r.first ? stampResult(g) + talentPreview(p.pos, p, true) : ''
  const redo =
    mine && talentOptions(g).some((o) => o.key === 'replay')
      ? btn(
          'replay',
          icon('rewind') + '教八楼 · 倒带重试<small>替换这次 1 学分 · 每局一次</small>',
          'skill-action',
        )
      : ''
  const next =
    p.quest === p.pos && p.ride
      ? `<div class="mission">${icon('flag', 24)}<div><b>解锁后续 · ${sites[destination(p)].name}</b>${note(s.quest + ' 下回合可以搭任务专车。')}</div></div>`
      : ''
  const extra = q.kind === 'timing' ? hits(q, g.picks) + ' / 3 命中。' : ''
  return (
    intro(s, '事件结果 · ' + s.name, outcome, extra + q.explain, r.pass ? 'success' : '') +
    '<div class="prize">' +
    effect(r) +
    '</div>' +
    book +
    redo +
    next +
    (mine ? invitation(g) : '') +
    (mine ? btn('continue', '结束回合', 'primary') : waitFor(p))
  )
}
function encounter(g, mine) {
  const p = active(g),
    e = g.meet,
    other = g.players[e.other]
  const isResult = g.phase === 'meetReport'
  const result =
    e.choice === 'team'
      ? '两人各得 20 经费'
      : !e.delta
        ? '平局 · 经费不变'
        : esc(p.name) + (e.delta > 0 ? ' 赢得 ' : ' 支出 ') + Math.abs(e.delta) + ' 经费'
  const stage = `<div class="meet-stage">${[p, other].map((v, i) => `<div style="color:${colors[v.skin]}">${avatar(v.skin, 75)}<b>${esc(v.name)}</b>${e.choice === 'duel' ? die(i ? e.b : e.a, 42) : ''}</div>`).join('<b>×</b>')}</div>`
  return (
    label('特殊触发 · ' + sites[p.pos].name, isResult ? '相遇结果' : '在同一格碰面了！') +
    stage +
    (isResult
      ? note(result) + (mine ? btn('arrive', '进入' + sites[p.pos].name, 'primary') : waitFor(p))
      : mine
        ? btn('team', '组队打卡<small>两人各得 20 经费</small>', 'choice primary') +
          btn('duel', '掷骰对决<small>输家付给赢家 60 经费，平局不付</small>', 'choice')
        : waitFor(p))
  )
}
export function eventPage(g, mine) {
  const p = active(g),
    i = p.pos,
    s = sites[i],
    b = g.dorms[i]
  const opts = options(g)
  switch (g.phase) {
    case 'repair':
      return repairBoard(g, mine)
    case 'lesson':
      return lessonPage(g, mine)
    case 'report':
      return reportPage(g, mine)
    case 'meet':
    case 'meetReport':
      return encounter(g, mine)
    case 'estate':
      return (
        estateDetails(g, i) +
        `<div class="subtle">经费 ${p.cash} · ${purchaseCost(g, i) < s.cost ? '迎新补贴已抵 40 经费' : '买入后可立即修缮或升级'}</div>` +
        (mine ? opts.map((o, j) => option(o, j === 0)).join('') : waitFor(p))
      )
    case 'manage':
      return (
        intro(s, '我的宿舍 · 可操作一次', s.name + ' 管理处', '', 'house') +
        districtLine(g, i) +
        propertyCard(g, i, mine) +
        (mine ? btn('done', '暂不处理 · 结束回合') : waitFor(p))
      )
    case 'rent': {
      const landlord = g.players[b.owner]
      return (
        intro(
          s,
          '宿舍来访 · ' + s.name,
          b.condition ? '拜访同学的宿舍' : '楼栋检修，暂停收租',
          '',
          'house',
        ) +
        `<div class="landlord">${avatar(landlord.skin, 44)}${ownerName(landlord)}<span>Lv.${b.level} · ${health[b.condition]}</span></div>` +
        note(
          b.condition
            ? '本次租金 ' + dues(g, i) + ' 经费。实际支付不会超过余额，支付后楼栋耐久减 1。'
            : '本次免租。楼主修好后才会恢复收入。',
        ) +
        (mine ? opts.map((o, j) => option(o, j === 0)).join('') : waitFor(p))
      )
    }
    default:
      return ''
  }
}
