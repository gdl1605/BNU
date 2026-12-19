import { talents, talentAt, talentOptions, available, learned, damaged, skillLine } from './talents.js'
import { sites } from './board.js'
import { avatar } from './avatars.js'
import { dues, health, revenue } from './dorms.js'
import { routeTo, steps, game, player, play, currentLesson } from './game.js'
import { btn, label, note, esc } from './ui.js'
import { die, icon } from './icons.js'

const style = {
  adjust: ['#265949', 'add'],
  visit: ['#315a99', 'friends'],
  reroll: ['#a63b32', 'history'],
  debate: ['#7c4276', 'shield'],
  replay: ['#414883', 'rewind'],
  poem: ['#78572e', 'book'],
  bridge: ['#16645b', 'repair'],
}
function emblem(t) {
  const [color, glyph] = style[t.key]
  return `<span class="emblem" style="background:${color}">${icon(glyph, 22)}</span>`
}
export function talentPreview(i, p, reward = false) {
  const t = talentAt(i)
  if (!t) return ''
  const owned = p && learned(p, t)
  const state = reward ? '习得' : owned ? (available(p, t) ? '可用 1 次' : '已使用') : '首通解锁'
  return `<div class="skill-summary${reward ? ' unlocked' : ''}">${emblem(t)}<div><b>${state} · ${t.title}</b>
     <small>${t.when}，${t.description}</small></div></div>`
}
function choice(g, o) {
  let body = '',
    detail = ''
  if (o.peer != null) {
    const other = g.players[o.peer]
    body = avatar(other.skin, 35) + esc(other.name)
    detail = o.talent.key === 'visit' ? '前往' + sites[other.pos].name : '送诗笺 · 你 +2，对方 +1 学分'
  } else if (o.delta) {
    const distance = steps(g) + o.delta
    body = (o.delta > 0 ? '增加' : '减少') + ' 1 点 · 走 ' + distance + ' 格'
    detail = '← ' + routeTo(g, -distance).site.name + ' / ' + routeTo(g, distance).site.name + ' →'
  } else if (o.key === 'bridge') {
    const lots = damaged(g)
    body = '加固 ' + lots.length + ' 栋宿舍'
    detail = lots.map((i) => sites[i].name).join('、')
  } else if (o.key === 'reroll') {
    body = '重掷 ' + g.die + ' 点'
    detail = '以新的骰点为准'
  } else if (o.key === 'debate') {
    body = '谈判后支付 ' + -o.cash + ' 经费'
  } else {
    body = '倒带，重试这道题'
  }
  return btn(
    o.key,
    '<b>' + body + '</b>' + (detail ? '<small>' + detail + '</small>' : ''),
    'skill-action',
  )
}
export function talentPage(g, who, mine, all = false) {
  const p = g.players[who]
  const actions = mine ? talentOptions(g) : []
  const ready = (t) => actions.some((o) => o.talent === t)
  const ordered = talents.filter((t) => all || ready(t))
  const order = (t) => (ready(t) ? 0 : available(p, t) ? 1 : learned(p, t) ? 2 : 3)
  ordered.sort((a, b) => order(a) - order(b))
  return (
    label('课堂技能 · 每项每局限用一次', all ? '我的技能册' : '本回合可用技能') +
    (all
      ? note(
          '首次通过对应教学楼挑战就能习得。轮到你时，可用的技能会出现在相应操作旁。选点券指定的点数不能再改。',
        )
      : '') +
    ordered
      .map((t) => {
        const state = ready(t)
          ? '现在可用'
          : available(p, t)
            ? '待用'
            : learned(p, t)
              ? '已使用'
              : '未习得'
        return `<section class="skill-sheet${ready(t) ? ' ready' : ''}">
      ${btn('site' + t.i, emblem(t) + '<strong>' + skillLine(t) + '</strong><small>' + state + ' ›</small>', 'skill-title', false, 'aria-label="查看' + sites[t.i].name + '，' + state + '"')}
      <p>${t.when}，${t.description}</p>
      ${actions
        .filter((o) => o.talent === t)
        .map((o) => choice(g, o))
        .join('')}
      </section>`
      })
      .join('') +
    (all ? '' : btn('all-skills', '查看全部技能', 'link'))
  )
}

// A fresh practice table for each example. Never broadcast or save it.
// Only the setup is staged. Buttons go through the production action validator.
export function rehearsal(i, name, skin) {
  const t = talentAt(i)
  const table = game([player(name, false, skin), player('小晴', true), player('小树', true)], 6)
  const [me, friend, other] = table.players
  me.stamps.push(i)
  me.pos = i
  friend.pos = 4
  other.pos = 35
  let description = ''
  const act = (key) => play(table, 0, table.seq, key, () => 0.4)
  if (t.key === 'adjust' || t.key === 'reroll') {
    act('roll')
    description = '你在' + sites[i].name + '掷出了 ' + table.die + ' 点。现在试试改变这次的两个落点。'
  } else if (t.key === 'visit') {
    description = '小晴在教十楼，小树在学15楼。不用车票就能赶去和一人会合。'
  } else if (t.key === 'poem') {
    description = '小晴和小树都等着你的回信。只能选一位同学分享学分。'
  } else if (t.key === 'bridge') {
    table.dorms[35] = { owner: 0, condition: 0, level: 1 }
    table.dorms[34] = { owner: 0, condition: 2, level: 1 }
    description = '学15楼停租了，学14楼有轻损。上课时学的加固方法刚好能派上用场。'
  } else if (t.key === 'debate') {
    table.dorms[34] = { owner: 1, condition: 3, level: 1 }
    act('bus34')
    description = '你到小晴的学14楼借住。原价 ' + dues(table, 34) + ' 经费，试试向学校申请差额补助。'
  } else if (t.key === 'replay') {
    act('bus1')
    act('pick' + ((currentLesson(table).solution[0] + 1) % 4))
    act('submit')
    description = '刚在教二楼答错数列，只有 1 学分。按下倒带，再答一次。'
  }
  return { i, table, description }
}
function routesAt(g) {
  return [routeTo(g, -steps(g)).site.name, routeTo(g, steps(g)).site.name].join(' / ')
}
export function rehearsalMenu({ i, table, description }) {
  const t = talentAt(i)
  return (
    label('独立体验 · ' + sites[i].name, t.title) +
    note(description) +
    talentPreview(i, table.players[0]) +
    (table.phase === 'route'
      ? '<div class="mission">' + die(table.die, 29) + routesAt(table) + '</div>'
      : '') +
    talentOptions(table)
      .map((o) => choice(table, o))
      .join('')
  )
}
export function rehearsalResult({ i, table }, old, o) {
  const [me, friend] = table.players
  const t = talentAt(i)
  const rows = (list) =>
    list
      .map(
        ([s, a, b]) =>
          `<div class="practice-change"><b>${s}</b><span>${a} → <strong>${b}</strong></span></div>`,
      )
      .join('')
  let bill = ''
  switch (t.key) {
    case 'adjust':
    case 'reroll':
      bill = rows([
        ['骰点', die(old.die, 32), die(table.die, 32)],
        ['落点', routesAt(old), routesAt(table)],
      ])
      break
    case 'debate':
      bill = rows([
        ['你支付', dues(old, 34), old.players[0].cash - me.cash],
        ['学校补助', 0, friend.collected + o.cash],
        ['楼主入账', 0, friend.collected],
      ])
      break
    case 'poem':
      bill = rows([
        ['你的学分', 0, me.star],
        [table.players[o.peer].name + '的学分', 0, table.players[o.peer].star],
      ])
      break
    case 'bridge':
      bill =
        rows(
          [35, 34].map((k) => [
            sites[k].name,
            health[old.dorms[k].condition],
            health[table.dorms[k].condition],
          ]),
        ) + rows([['每轮收入', revenue(old, 0), revenue(table, 0)]])
      break
  }
  return (
    label('独立体验 · ' + sites[i].name, t.title + '生效') +
    bill +
    note('正式对局中，每项技能每局可用一次。') +
    btn('try-skill' + i, icon('rewind') + '再试一次') +
    btn('close', '回到校园', 'primary')
  )
}
