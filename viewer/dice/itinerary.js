import { sites, isDorm, cards } from './board.js'
import { facilities, facilityAt, facilityStatus, facilityPay } from './commissions.js'
import { journey, searchStops } from './guide.js'
import { seal } from './album.js'
import { talentPreview } from './talent-cards.js'
import { talentAt } from './talents.js'
import { lessonFor } from './lessons.js'
import { purchaseCost, bonusAt, destination } from './game.js'
import { health } from './dorms.js'
import { icon } from './icons.js'
import { btn, label, note, intro, esc } from './ui.js'
import { buildingPicture } from './buildings.js'

export function stopList(g, me, tab, query, bus) {
  const matches = searchStops(query, tab)
  if (!matches.length)
    return '<p class="empty-stops">没找到这栋楼。可以搜「教二」「学15」或「纸桥」。</p>'
  return matches
    .map((i) => {
      const site = sites[i],
        b = g?.dorms[i],
        here = g && g.players[me].pos === i
      const detail = isDorm(i)
        ? b
          ? esc(g.players[b.owner].name) + ' · ' + health[b.condition]
          : '售价 ' + (g ? purchaseCost(g, i, me) : site.cost)
        : lessonFor(site.id).title
      const title = isDorm(i) ? facilityAt(i).title : talentAt(i)?.title
      const sub = query.trim() && title ? title + ' · ' + detail : detail
      return btn(
        'site' + i,
        `<strong>${site.name}</strong><small>${here ? '当前 · ' : ''}${sub}</small>`,
        'station' + (isDorm(i) ? ' dorm-stop' : ''),
        !!bus && here,
      )
    })
    .join('')
}
export function catalogPage(g, me, { bus, tab, query }) {
  return (
    label(bus ? '道具 · 校车票' : '地图索引', bus ? '选择校车目的地' : '查找校园地点') +
    `<label class="stop-search">${icon('compass')}<input type="search" id="search-stops" aria-label="搜索楼名、楼号、活动或技能" placeholder="搜教二、学15、纸桥、倒带…" autocomplete="off" maxlength="32" value="${esc(query)}"/></label>` +
    '<div class="tabs search-tabs"' +
    (query.trim() ? ' hidden' : '') +
    '>' +
    ['special', 'dorm']
      .map((t) =>
        btn(
          (bus ? 'busTab-' : 'tab-') + t,
          t === 'special' ? '特殊事件 · 18' : '宿舍地产 · 18',
          t === tab ? 'selected' : '',
        ),
      )
      .join('') +
    '</div>' +
    '<div id="search-results" class="directory">' +
    stopList(g, me, tab, query, bus) +
    '</div>'
  )
}
export function activityPreview(g, who, i) {
  const site = sites[i]
  const f = facilityStatus(g, who, i)
  const award = 42 + (g ? bonusAt(g, i) + (destination(g.players[who]) === i ? 90 : 0) : 0)
  const extra = f.linked ? '印章已配对' : f.stamped ? '已集章' : '通关集章'
  return (
    intro(site, '特殊触发 · ' + site.name, lessonFor(site.id).title, site.story, 'special') +
    `<div class="feature">${seal(i, f.stamped, f.linked, 55)}
    <div><b>${award} 经费 · 2 学分 · ${cards[site.card].name}</b>
    <small>${extra} · ${sites[f.dorm].name}的${f.title}</small></div></div>` +
    talentPreview(i, g?.players[who]) +
    (site.quest ? '<div class="mission">' + icon('flag', 20) + site.quest + '</div>' : '')
  )
}
export function travelActions(g, i, me, mark, mine) {
  if (g.phase === 'end') return ''
  const p = g.players[me],
    j = journey(p, i)
  if (!j.distance) return '<div class="subtle">你已在这里。</div>'
  const way = j.way + ' ' + j.distance + ' 格'
  const exact = mine && g.phase === 'roll'
  const path = `<div class="walk-sign"><b>${sites[p.pos].name}</b><span>${way}</span><b>${sites[i].name}</b></div>`
  const ride =
    exact && j.free
      ? btn('quest', icon('flag') + '任务专车 · 免费直达', 'primary')
      : exact
        ? (j.ticket
            ? btn(
                'guided' + i,
                icon('ticket') + '用选点券走 ' + j.distance + ' 格 · 再选方向',
                'primary',
              )
            : '') +
          (j.bus
            ? btn('bus' + i, icon('bus') + '乘校车直达 · 消耗 1 张车票', j.ticket ? '' : 'primary')
            : '')
        : ''
  const star =
    mark === i
      ? btn('unmark', icon('pin') + '取消我的标记', 'link')
      : btn('mark' + i, icon('pin') + '标记为目的地', 'link')
  return path + ride + star
}
export function albumPage(g, who, tab) {
  const p = g.players[who]
  const items = facilities.map((f) => facilityStatus(g, who, f.dorm))
  const owned = items.filter((f) => f.owned),
    live = owned.filter((f) => f.open)
  const selected =
    tab === 'mine'
      ? owned
      : items
          .filter((f) => sites[f.lesson].name.startsWith('教') === (tab === 'schools'))
          .sort((a, b) => a.lesson - b.lesson)
  const pages = [
    ['schools', '教学楼'],
    ['other', '校园活动'],
    ['mine', '我的宿舍'],
  ]
  const tiles = selected
    .map((f) => {
      const state = f.open
        ? '已开放'
        : f.linked
          ? '待修'
          : f.stamped
            ? '已集章'
            : f.owned
              ? '去集章'
              : '未收集'
      return btn(
        'pair' + f.lesson,
        seal(f.lesson, f.stamped, f.linked, 74) +
          `<b>${sites[f.lesson].name}</b><small>${sites[f.dorm].name} · ${state}</small>`,
        'album-item' + (f.linked ? ' matched' : f.stamped ? ' collected' : ''),
        false,
        `aria-label="${sites[f.lesson].name}，${sites[f.dorm].name}，${state}，${f.title}"`,
      )
    })
    .join('')
  return (
    `<div class="album-head">${label('京师大富翁 · 银杏季', '校园印章册')}<div class="album-progress">
  <span>集章 <b>${p.stamps.length} / 18</b></span>
  <span>设施 <b>${live.length} 处</b></span>
  <span>每轮 <b>+${live.length * facilityPay}</b></span></div></div>` +
    note('集章并持有配对宿舍，即可开放专属设施。每栋在营宿舍每轮多收 ' + facilityPay + ' 经费。') +
    '<div class="tabs album-tabs">' +
    pages.map(([t, name]) => btn('album-' + t, name, t === tab ? 'selected' : '')).join('') +
    '</div>' +
    (tiles
      ? '<div class="album-grid">' + tiles + '</div>'
      : note('你还没有宿舍。可以先去教学楼集章，之后买对应的宿舍。'))
  )
}
export function pairPage(g, who, i) {
  const f = facilityStatus(g, who, i),
    b = g.dorms[f.dorm]
  const dorm = sites[f.dorm],
    course = sites[f.lesson]
  const status = f.open
    ? '设施开放中，每轮获得 ' + facilityPay + ' 经费。'
    : f.linked
      ? '宿舍已停租，修好后恢复设施收入。'
      : b && !f.owned
        ? esc(g.players[b.owner].name) + ' 持有这栋宿舍。只有楼主的印章能为它增加收入。'
        : f.owned
          ? '去' + course.name + '完成「' + lessonFor(course.id).title + '」，收集印章。'
          : f.stamped
            ? '已获得印章，买下' + dorm.name + '即可配对。'
            : '拿到' + course.name + '印章并购入' + dorm.name + '，先后顺序不限。'
  return (
    label('宿舍专属设施 · 每轮 +' + facilityPay, f.title) +
    `<div class="pair-art">${seal(f.lesson, f.stamped, f.linked, 96)}${icon('add', 25)}${buildingPicture(dorm, 128)}</div>` +
    note(f.story) +
    talentPreview(f.lesson, g.players[who]) +
    '<div class="mission">' +
    icon(f.open ? 'check' : 'flag') +
    status +
    '</div>' +
    btn(
      'site' + f.lesson,
      course.name + ' · ' + (f.stamped ? '已集章' : lessonFor(course.id).title),
      f.stamped ? '' : 'primary',
    ) +
    btn(
      'site' + f.dorm,
      dorm.name +
        ' · ' +
        (f.owned ? health[b.condition] : b ? '查看楼主' : '售价 ' + purchaseCost(g, f.dorm, who)),
      f.stamped && !b ? 'primary' : '',
    ) +
    btn('album-return', '返回印章册', 'link')
  )
}
