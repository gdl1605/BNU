// The illustrated map groups the same stops as the detailed board. This layout
// has no effect on movement, destinations, district bonuses or ownership.
import { sites, isDorm } from './board.js'
import { active, colors, destination, steps, routeTo, purchaseCost } from './game.js'
import { face } from './avatars.js'
import { extraIncome } from './commissions.js'
import { guideFor } from './guide.js'
import { talentAt, available, learned } from './talents.js'
import { classroomIcon } from './teaching.js'
import { lessonFor } from './lessons.js'
import { circle, path, rect, group, text, miniature, buildingPicture } from './buildings.js'
import { btn, esc, label } from './ui.js'

export const areas = [
  { name: '京师广场', x: 1029, y: 704, stops: [0], scale: 1.86 },
  { name: '教学楼', x: 1097, y: 402, stops: [1, 2, 3, 8, 6, 5, 4], scale: 1.59 },
  { name: '主楼学堂', x: 870, y: 194, stops: [7, 9], scale: 1.48 },
  { name: '科艺区', x: 506, y: 192, stops: [13, 12, 11, 10], scale: 1.55 },
  { name: '北区宿舍', x: 163, y: 222, stops: [14, 15, 16], scale: 1.48 },
  { name: '运动区', x: 632, y: 452, stops: [17, 24, 25], scale: 1.85 },
  { name: '西区宿舍', x: 172, y: 480, stops: [19, 18, 20, 21, 22, 23], scale: 1.51 },
  { name: '生活区', x: 270, y: 712, stops: [29, 26, 27, 28], scale: 1.62 },
  { name: '南区宿舍', x: 649, y: 711, stops: [34, 30, 31, 32, 33, 35], scale: 1.55 },
]
export const areaOf = (i) => areas.findIndex((a) => a.stops.includes(i))
function oval(x, y, w, h, color, stroke = 'none', sw = 0) {
  return `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`
}
const use = (id, x, y, k = 1) => `<use href="#park-${id}" transform="translate(${x} ${y}) scale(${k})"/>`
const shade = '#5c552637'
const palettes = [
  ['#b46525', '#e6992d', '#ffca3f', '#ffea80'],
  ['#ad7b24', '#edb330', '#ffdf5c', '#fff29a'],
  ['#934928', '#cb5a29', '#ed8041', '#ffc56b'],
  ['#435e44', '#58834b', '#88a950', '#c8d97f'],
  ['#305a4a', '#3e7959', '#65a36a', '#ace195'],
]
function tree(k) {
  const [a, b, c, d] = palettes[k]
  return (
    oval(9, 1, 30, 9, shade) +
    path('M2-11L26-9L46 1L6 4Z', shade) +
    path('M-4 0L-2-45H4L5 0Z', '#96532e') +
    path('M0 -17Q-7-31-17-32M1-22L19-35', 'none', '#85432d', 3.8) +
    circle(2, -41, 28, a) +
    circle(17, -44, 17, a) +
    circle(-16, -41, 14, a) +
    circle(-1, -49, 28, b) +
    circle(12, -48, 19, b) +
    circle(-17, -46, 14, c) +
    circle(-7, -57, 20, c) +
    circle(11, -55, 15, c) +
    circle(-10, -62, 13, d) +
    circle(10, -60, 9, d) +
    circle(7, -51, 10, c) +
    path('M-21-55l3-3m7-9 7-2m3 28 3-3m12-5 4-2m-3 18 2-2', 'none', '#fff8c581', 3)
  )
}
const bench =
  oval(3, 4, 28, 5, shade) +
  rect(-20, -10, 5, 15, '#675240') +
  rect(15, -10, 5, 15, '#675240') +
  rect(-24, -18, 48, 9, '#a46233', 2) +
  rect(-24, -18, 48, 6, '#e5994b', 2) +
  rect(-24, -6, 48, 7, '#95582d', 2) +
  rect(-24, -6, 48, 4, '#f4b85e', 2)
const flower =
  oval(1, 1, 15, 5, shade) +
  circle(-7, -3, 7, '#829c4e') +
  circle(5, -6, 9, '#6c944e') +
  circle(9, -8, 3, '#ffea8a') +
  circle(-7, -5, 3.5, '#fff7d8') +
  circle(0, -11, 2.4, '#faf7bc')
const lamp =
  oval(6, 1, 10, 3, shade) +
  rect(-2, -37, 4, 37, '#555143') +
  rect(-5, -7, 10, 8, '#7d5a3b', 2) +
  path('M-5-30L-8-45H8L5-30Z', '#fff6a8', '#7e4a2a', 2) +
  path('M-10-45L0-54L10-45Z', '#6a4f3c')
function parkDefs() {
  return `<defs>
 <linearGradient id="park-meadow" x1="0" x2=".24" y1="0" y2="1"><stop stop-color="#dfdf9c"/><stop offset=".5" stop-color="#ccda8e"/><stop offset="1" stop-color="#bdce82"/></linearGradient>
 <radialGradient id="park-light"><stop stop-color="#fff9cc" stop-opacity=".92"/><stop offset="1" stop-color="#fff5aa" stop-opacity="0"/></radialGradient>
 <pattern id="park-turf" width="106" height="78" patternUnits="userSpaceOnUse">
 <path d="M28 53l-4-5m5 5 3-7M86 27l-4-5m5 4 3-5" stroke="#7f9d55" stroke-width="2.7" opacity=".38"/>
 <circle cx="62" cy="38" r="2.7" fill="#fce9a5"/><circle cx="8" cy="3" r="2" fill="#f8e382"/>
 </pattern>
 ${palettes.map((_, i) => `<g id="park-tree${i}">${tree(i)}</g>`).join('')}
 <g id="park-bench">${bench}</g><g id="park-flower">${flower}</g><g id="park-lamp">${lamp}</g>
 <g id="park-leaf"><path d="M0 3Q-9 1-8-5Q-4-10-1-7L0-3L2-8Q8-7 9-3Q6 1 0 3Z" fill="currentColor"/><path d="M0 1v6" stroke="#b17427" stroke-width="2"/></g>
 </defs>`
}
function ground(fork, walks = '') {
  let seed = 448216
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  const variant = () => (rand() < 0.44 ? Math.floor(rand() * 2) : 2 + Math.floor(rand() * 3))
  let art =
    rect(-1800, -1400, 4880, 3600, 'url(#park-meadow)') +
    rect(-1800, -1400, 4880, 3600, 'url(#park-turf)')
  // Plantings extend beyond the viewBox to avoid empty borders on wide displays.
  art += walks
  for (let band = 0; band < 2; band++) {
    for (let k = -27; k < 53; k++) {
      const n = 28 + Math.round(rand() * 35),
        x = k * 62 + Math.floor(rand() * 22)
      art += use('tree' + variant(), x, band ? 915 - n : n - 15, (0.84 + rand() * 0.79).toFixed(2))
      art += use('tree' + variant(), x - 6, band ? 985 - n : -n, (1 + rand() * 0.77).toFixed(2))
    }
    for (let k = -14; k < 34; k++) {
      const n = Math.round(rand() * 35)
      art += use('tree' + variant(), band ? 1280 - n : n, k * 59 + 23, (0.91 + rand() * 0.75).toFixed(2))
      art += use('tree' + variant(), band ? 1375 - n : n - 80, k * 58 + 30, (0.92 + rand()).toFixed(2))
    }
  }
  for (let j = 0; j < 220; j++) {
    const x = Math.round(rand() * 1380) - 50,
      y = Math.round(rand() * 924) - 30
    if (!fork && areas.some((a) => Math.abs(x - a.x) < 130 && Math.abs(y - a.y) < 116)) continue
    if (j % 5 === 0) art += use('flower', x, y, (0.46 + rand() * 0.5).toFixed(2))
    else
      art += `<use href="#park-leaf" transform="translate(${x} ${y}) rotate(${Math.round(360 * rand())}) scale(${(0.33 + rand() * 0.45).toFixed(2)})" color="${j % 3 ? '#ec9d30' : '#ffe775'}"/>`
  }
  return art
}
function grove(points) {
  return points.map(([x, y, type, k]) => use('tree' + type, x, y, k)).join('')
}
const road = (d, width = 42) =>
  path(d, 'none', '#b98a5470', width + 7) +
  path(d, 'none', '#edc079', width + 3) +
  path(d, 'none', '#fff0c5', width)
function campusPark() {
  let art = ''
  const lanes = [
    'M-30 359H319Q365 359 365 315V-40',
    'M-60 590H420Q457 590 457 624V930',
    'M400 340H780Q828 340 828 378V580Q828 624 877 624H1310',
    'M1134-120V132Q1134 206 1204 206H1350',
    'M-40 753H318L405 805H747',
    'M745-80V175',
    'M80 834V487',
    'M850 500L1120 755',
  ]
  art += lanes.map((d) => path(d, 'none', '#faf2be', 13) + path(d, 'none', '#fffadb', 2)).join('')
  art += road(
    'M1029 702Q1146 596 1097 404Q1058 266 870 195Q713 146 506 192Q316 234 163 222Q129 347 172 480Q180 599 270 712Q486 748 649 711Q846 688 1029 702',
  )
  art += road('M172 480Q377 483 632 452T1097 404', 35)
  art += road('M506 192Q625 267 632 452Q692 590 649 711', 28)
  art = ground(false, art)
  art += grove([
    [60, 140, 4, 1.1],
    [88, 117, 2, 1.26],
    [270, 101, 0, 1.3],
    [315, 110, 1, 1.28],
    [345, 157, 4, 0.88],
    [681, 95, 0, 1.1],
    [705, 117, 1, 1.1],
    [1052, 130, 3, 1.18],
    [1194, 125, 0, 1.66],
    [1233, 178, 1, 1.2],
    [52, 340, 1, 0.87],
    [311, 367, 4, 1.26],
    [356, 375, 3, 1.55],
    [410, 365, 0, 1.2],
    [458, 391, 1, 0.9],
    [805, 351, 1, 1.19],
    [852, 357, 0, 1.2],
    [895, 377, 1, 1.24],
    [934, 394, 0, 1.12],
    [1220, 339, 3, 1.36],
    [1240, 502, 0, 1.18],
    [1203, 537, 1, 1.24],
    [49, 584, 1, 1.21],
    [93, 636, 4, 1.38],
    [140, 626, 3, 1.1],
    [395, 579, 0, 1.09],
    [442, 594, 1, 1.3],
    [488, 604, 0, 1.3],
    [522, 632, 1, 0.95],
    [795, 564, 4, 1.12],
    [835, 557, 2, 1.17],
    [877, 536, 1, 0.92],
    [866, 718, 1, 1.32],
    [832, 752, 0, 0.9],
    [1191, 714, 0, 1.49],
    [1228, 694, 1, 1.2],
    [1190, 780, 2, 0.85],
    [88, 792, 1, 1.37],
    [479, 812, 2, 1.1],
    [527, 824, 0, 1.25],
    [797, 830, 4, 0.91],
  ])
  art +=
    use('bench', 374, 406) +
    use('bench', 864, 398, 0.94) +
    use('bench', 451, 643) +
    use('bench', 810, 606) +
    use('bench', 1182, 243)
  art +=
    use('lamp', 331, 598) +
    use('lamp', 1025, 553) +
    use('lamp', 565, 337) +
    use('lamp', 302, 302) +
    use('lamp', 708, 584)
  return art
}

function token(p, size = 1) {
  const hue = colors[p.skin]
  return group(
    0,
    0,
    oval(0, 30, 24, 7, shade) +
      path('M-13 16L0 32L13 16', hue, 'white', 3) +
      circle(0, -8, 33, '#fff9ea', '#684731', 2) +
      circle(0, -8, 30, hue) +
      circle(0, -8, 25, '#fff6df') +
      `<g color="${hue}">${group(-25, -36, face(p.skin), 0.79)}</g>`,
    size,
  )
}
function platform(w, focus = false) {
  return (
    oval(3, 8, w, 39, '#6b573652') +
    oval(0, 4, w, 38, focus ? '#c88934' : '#b7925a') +
    oval(0, -3, w, 38, focus ? '#f7cc6d' : '#e9ce95', focus ? '#fff0a1' : '#ffe6a8', 3) +
    oval(0, -6, w - 9, 32, focus ? '#fff0b1' : '#f5e7b5')
  )
}
function sign(name, count, dorm, active = false) {
  const width = active ? Math.max(186, 34 * name.length + 42) : name.length * 31 + (count > 1 ? 85 : 45)
  const x = -width / 2
  const base = active ? '#ffce4c' : dorm ? '#fff3cd' : '#1d5058'
  const edge = active ? '#813921' : dorm ? '#965332' : '#12383b'
  const ink = active ? '#592819' : dorm ? '#733421' : '#fff8df'
  const inset = count > 1 ? 22 : 0
  return (
    `<g class="map-sign">` +
    rect(x, -24, width, 55, edge, 15) +
    rect(x, -28, width, 53, base, 15, 'stroke="' + edge + '" stroke-width="2.8"') +
    text(-inset, 10, name, ink, 30) +
    (count > 1
      ? circle(-x - 29, -1, 18, dorm ? '#ead299' : '#4f7880') + text(-x - 29, 7, count, ink, 23)
      : '') +
    '</g>'
  )
}
function overline(x, y, t, ink = '#923727') {
  const font = Math.min(30, Math.floor(326 / t.length))
  const w = 28 + (font + 1) * t.length
  return group(
    x,
    y,
    rect(-w / 2, -22, w, 44, ink, 22, 'stroke="#fff3d7" stroke-width="3"') +
      text(0, 10, t, '#fff4d9', font),
  )
}
function propertyFlag(g, list) {
  if (!list.length) return ''
  const closed = list.some((i) => !g.dorms[i].condition)
  const live = list.some((i) => extraIncome(g, i))
  const status = closed ? '!' : live ? '★' : ''
  const color = closed ? '#ad302a' : '#145e46'
  return group(
    82,
    -103,
    path('M-32 0V62', 'none', '#69432b', 5) +
      circle(-32, -3, 5, '#fff1af', '#885728', 2) +
      path('M-31 0H35L27 18 35 36H-31Z', color, '#fff5cf', 3) +
      group(status ? -11 : -3, 18, path('M-12 0L0-10L12 0H9V9H3V2H-3V9H-9V0Z', '#fff7ce')) +
      (status ? text(13, 26, status, '#ffe472', 22) : ''),
  )
}
function campusMarker(g, me, a, j, goal) {
  const users = g?.players || [],
    current = g && g.phase !== 'end' ? g.turn : -1
  const occupants = users.filter((p, i) => i !== current && a.stops.includes(p.pos))
  const lead = current >= 0 && a.stops.includes(users[current].pos)
  const target = goal?.i ?? -1
  const quest = a.stops.includes(target)
  const focus = (!g && j === 0) || lead
  const idx = lead ? users[current].pos : quest ? target : a.stops[0]
  const s = sites[idx]
  const mine = g ? a.stops.filter((i) => g.dorms[i]?.owner === me) : []
  const size = focus
    ? Math.min(1.94, s.kind === 'library' ? 1.48 : a.scale + 0.25)
    : a.scale * (g && !quest && g.phase !== 'end' ? 0.86 : 0.95)
  const here = lead ? (current === me ? '你在' : '当前 · ') + s.name : ''
  const caption = quest
    ? lead
      ? idx === target
        ? '目标 · ' + s.name
        : s.name + ' → ' + sites[target].name
      : '目标 · ' + sites[target].name
    : here || (!g && j === 0 ? '起点' : '')
  const desc = [
    a.name + '，' + a.stops.length + ' 个地点',
    caption,
    mine.length ? '你的宿舍 ' + mine.length + ' 栋' : '',
  ]
    .filter(Boolean)
    .join('，')
  const key = a.stops.length === 1 ? 'site' + idx : 'area' + j
  const perimeter = focus
    ? oval(0, -55, 198, 161, 'url(#park-light)') +
      oval(0, -3, 145, 54, '#fff3ab88', '#fffcdf', 5) +
      oval(0, -3, 150, 60, 'none', '#c66e2f', 2) +
      '<ellipse class="spot-pulse" cy="-3" rx="146" ry="55" fill="none" stroke="#fff8b4" stroke-width="7"/>'
    : ''
  const stamp = lead ? group(-99, -53, token(users[current], 1.28)) : ''
  const others = occupants
    .map((p, k) => group(80 - (occupants.length - 1 - k) * 39, -18, token(p, 0.65)))
    .join('')
  return (
    `<g class="area-mark${focus ? ' focal' : ''}${quest ? ' tracked' : ''}" transform="translate(${a.x} ${a.y})" tabindex="0" role="button" data-action="${key}" aria-label="${desc}"><title>${desc}</title>` +
    rect(-126, -163, 252, 249, 'transparent', 10) +
    perimeter +
    platform(focus ? 134 : 110, focus) +
    group(0, -6, miniature(s, !lead && !quest), size) +
    propertyFlag(g, mine) +
    stamp +
    others +
    group(0, 46, sign(a.name, a.stops.length, isDorm(a.stops[0]), focus)) +
    (caption ? overline(0, 110, caption, quest ? '#733e85' : '#9d3924') : '') +
    '</g>'
  )
}
export function areaPage(g, index, me = g?.turn, goal = guideFor(g, me)) {
  const a = areas[index]
  const p = g && g.phase !== 'end' ? g.players[me] : null
  const entries = a.stops
    .map((i) => {
      const s = sites[i],
        b = g?.dorms[i]
      const t = talentAt(i)
      const award = t ? (p && learned(p, t) ? (available(p, t) ? '待用' : '已用') : '首通') : ''
      const art = t ? classroomIcon(t) : buildingPicture(s, 100)
      const skill = t ? '<span class="class-prize">' + award + ' · ' + t.title + '</span>' : ''
      let meta = isDorm(i)
        ? b
          ? esc(g.players[b.owner].name) + ' · ' + (b.condition ? 'Lv.' + b.level : '停租')
          : '可购 · ' + (g ? purchaseCost(g, i, me) : s.cost)
        : lessonFor(s.id).title
      if (b?.owner === me && b)
        meta =
          (b.condition ? '我的' : '已停租') +
          ' · ' +
          (extraIncome(g, i) ? '设施开放' : '耐久 ' + b.condition + '/3')
      if (p && p.pos === i) meta = '当前 · ' + meta
      else if (goal?.i === i) meta = '目标 · ' + meta
      return btn(
        'site' + i,
        art + '<strong>' + s.name + '</strong><small>' + meta + '</small>' + skill,
        'area-tile' +
          (isDorm(i) ? ' lot-tile' : '') +
          (p?.pos === i ? ' is-here' : '') +
          (goal?.i === i ? ' is-target' : ''),
      )
    })
    .join('')
  return (
    label('银杏季 · ' + a.stops.length + ' 站', a.name) +
    '<div class="area-list">' +
    entries +
    '</div>' +
    '<small>' +
    (g ? '点一栋楼查看当前状态和可用操作。' : '点一栋楼查看详情，能直接试玩。') +
    '</small>'
  )
}
function forkPark() {
  let art = ground(true)
  art += oval(640, 668, 397, 230, 'url(#park-light)')
  art += grove([
    [86, 178, 1, 1.7],
    [121, 145, 0, 1.5],
    [440, 155, 3, 1.22],
    [484, 171, 1, 1.55],
    [760, 148, 3, 1.2],
    [815, 127, 0, 1.22],
    [1180, 174, 0, 1.56],
    [1223, 224, 1, 1.7],
    [93, 567, 0, 1.56],
    [152, 601, 1, 1.9],
    [189, 554, 4, 1.16],
    [1093, 538, 3, 1.19],
    [1147, 603, 0, 1.54],
    [1191, 563, 1, 1.62],
    [108, 761, 4, 1.8],
    [190, 826, 1, 1.61],
    [236, 796, 0, 1.2],
    [337, 815, 1, 1.3],
    [950, 836, 2, 1.5],
    [995, 798, 1, 1.68],
    [1084, 838, 4, 1.18],
    [1122, 786, 0, 1.65],
    [1200, 762, 2, 1.73],
  ])
  art +=
    use('bench', 180, 654, 1.39) +
    use('bench', 1148, 642, 1.39) +
    use('lamp', 235, 624, 1.4) +
    use('lamp', 1066, 614, 1.4)
  return art
}
const forkPoint = (dir, t) => ({ x: 640 + dir * (740 * t - 370 * t * t), y: 678 - 378 * t * t })
function trail(n, dir, color) {
  const d = `M640 678 Q${640 + 370 * dir} 678 ${640 + 370 * dir} 300`
  let art = road(d, 59) + path(d, 'none', color, 36)
  art += `<path class="route-dash" d="${d}" fill="none" stroke="#fff6dd" stroke-width="4" stroke-dasharray="11 14"/>`
  for (let k = 1; k < n; k++) {
    const p = forkPoint(dir, 0.18 + (0.62 * k) / n)
    art += circle(p.x, p.y, 14, '#fff6d5', color, 5) + circle(p.x, p.y, 5, color)
  }
  return art
}
function routeCard(g, dir, canMove, goal) {
  const r = routeTo(g, dir * steps(g)),
    s = r.site
  const sign = dir === 1 ? '顺行' : '逆行'
  const color = dir === 1 ? '#a03923' : '#245b7c'
  const key = canMove ? (dir === 1 ? 'go-forward' : 'go-reverse') : 'site' + r.index
  let sub = isDorm(r.index)
    ? r.owner === g.turn
      ? '我的宿舍'
      : r.owner == null
        ? '买入 ' + purchaseCost(g, r.index)
        : r.fee
          ? '交租 ' + r.fee
          : '停租中'
    : lessonFor(s.id).title
  const marked = canMove && goal?.i === r.index
  if (r.meet >= 0) sub = '相遇 · ' + sub
  else if (destination(active(g)) === r.index) sub = '任务 · ' + sub
  const width = Math.max(345, 38 * s.name.length + 78, 28 * sub.length + 40)
  return (
    `<g transform="translate(${640 + 370 * dir} 300)" class="fork-choice${marked ? ' tracked' : ''}" data-dir="${dir}" role="button" tabindex="0" data-action="${key}" aria-label="${sign} ${steps(g)} 格，${s.name}，${sub}"><title>${s.name} · ${sub}</title>` +
    rect(-198, -258, 396, 408, 'transparent', 30) +
    oval(0, -97, 235, 218, 'url(#park-light)') +
    group(0, 1, platform(169), 1.13) +
    group(0, -4, miniature(s), s.kind === 'library' ? 1.66 : s.kind === 'track' ? 2.46 : 2.18) +
    `<g class="fork-label">` +
    rect(-width / 2, 30, width, 110, '#745432', 22) +
    rect(
      -width / 2,
      24,
      width,
      109,
      isDorm(r.index) ? '#fff1c3' : '#fffbee',
      22,
      'stroke="' + color + '" stroke-width="4"',
    ) +
    text(canMove ? -18 * dir : 0, 73, s.name, '#283f37', 39) +
    text(0, 111, sub, color, 28) +
    (canMove
      ? path(`M${dir * (width / 2 - 42)} 48l${dir * 11} 11 ${-dir * 11} 11`, 'none', color, 5)
      : '') +
    '</g>' +
    (marked ? overline(0, 169, '我的目标', '#733e85') : '') +
    '<g class="direction-sign">' +
    rect(-106, -266, 212, 58, color, 27, 'stroke="#fff6cd" stroke-width="4"') +
    text(0, -225, sign + ' ' + steps(g) + ' 格', '#fffaf0', 33) +
    '</g></g>'
  )
}
function turnView(g, canMove, goal) {
  const p = active(g),
    n = steps(g),
    s = sites[p.pos]
  return (
    trail(n, -1, '#347499') +
    trail(n, 1, '#c65f34') +
    routeCard(g, -1, canMove, goal) +
    routeCard(g, 1, canMove, goal) +
    group(
      640,
      677,
      platform(153, true) + group(0, -12, miniature(s), s.kind === 'library' ? 1.76 : 1.94),
    ) +
    group(640, 741, sign(s.name, 1, isDorm(p.pos), true), 1.19) +
    overline(640, 807, '当前位置') +
    `<g id="traveller" transform="translate(517 618)" pointer-events="none">${token(p, 1.55)}</g>`
  )
}
export function focusedMap() {
  return `<svg viewBox="0 0 1280 864" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="京师校园 · 九个片区" stroke-linecap="round" stroke-linejoin="round">
 ${parkDefs()}<g id="campus-park" aria-hidden="true" pointer-events="none">${campusPark()}</g>
 <g id="fork-park" aria-hidden="true" pointer-events="none" display="none">${forkPark()}</g>
 <g id="highlights"></g></svg>`
}
let lastKey = ''
export function updateFocus(g, me, canMove, goal = guideFor(g, me)) {
  const fork = g?.phase === 'route'
  const key = g
    ? [
        g.match,
        g.turn,
        fork ? g.seq : g.phase === 'end' ? 'end' : 'park',
        me,
        canMove,
        goal?.i,
        Object.entries(g.dorms)
          .filter(([, lot]) => lot.owner === me)
          .map(([id, b]) => id + '-' + b.condition + '-' + extraIncome(g, +id)),
        g.players.map((p) => p.pos),
      ].join('_')
    : 'home'
  if (key === lastKey) return
  lastKey = key
  document.getElementById('campus-park').setAttribute('display', fork ? 'none' : 'inline')
  document.getElementById('fork-park').setAttribute('display', fork ? 'inline' : 'none')
  const highlights = document.getElementById('highlights')
  highlights.classList.toggle('playing-campus', Boolean(g && !fork && g.phase !== 'end'))
  highlights.closest('svg').setAttribute('aria-label', fork ? '选择一个落点' : '京师校园 · 九个片区')
  highlights.innerHTML = fork
    ? turnView(g, canMove, goal)
    : areas.map((a, j) => campusMarker(g, me, a, j, goal)).join('')
}
export function walkFocus(move, t) {
  const pawn = document.getElementById('traveller')
  if (!pawn || !move.dir) return
  const f = Math.min(1, t / (100 * move.steps + 70))
  const p = forkPoint(move.dir, f)
  const lift = Math.sin(Math.PI * f * move.steps)
  const x = p.x - 123 * Math.pow(1 - f, 8)
  pawn.setAttribute('transform', `translate(${x} ${p.y - 60 - 29 * Math.abs(lift)})`)
}
