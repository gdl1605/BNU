import { sites, colors } from './game.js'
import places from '../../reference/v2/places.json' with { type: 'json' }
const loc = Object.fromEntries(places.map(([id, name, x, y, w, h]) => [id, { name, x, y, w, h }]))
const group = (x, y, content, k = 1) =>
  '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + content + '</g>'
const rect = (x, y, w, h, c, r = 0, extra = '') =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  c +
  '" ' +
  extra +
  '/>'
const path = (d, c, s = 'none', w = 1) =>
  '<path d="' + d + '" fill="' + c + '" stroke="' + s + '" stroke-width="' + w + '"/>'
const circle = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'
const label = (x, y, t, c, size = 16) =>
  '<text text-anchor="middle" x="' +
  x +
  '" y="' +
  y +
  '" font-size="' +
  size +
  '" fill="' +
  c +
  '" font-weight="800">' +
  t +
  '</text>'
function tree(x, y, k, n) {
  const [dark, light] = [
    ['#419b76', '#7ecd80'],
    ['#399379', '#61b781'],
    ['#94ac4d', '#dddc66'],
    ['#d68450', '#ffb76d'],
  ][n]
  return group(
    x,
    y,
    '<ellipse rx="12" ry="5" cx="4" fill="#38694b33"/>' +
      rect(-2, -13, 4, 14, '#8b704e') +
      circle(0, -16, 11, dark) +
      circle(-2, -20, 10, light) +
      circle(-5, -24, 3, '#ffffff57'),
    k,
  )
}
function building(s) {
  if (s.kind === 'track')
    return (
      rect(-59, -71, 118, 61, '#cc7156', 31) +
      rect(-54, -66, 108, 51, 'none', 26, 'stroke="white" stroke-width="1.4"') +
      rect(-47, -59, 94, 37, '#68bb77', 19, 'stroke="white" stroke-width="2"') +
      rect(-30, -56, 60, 31, 'none', 1, 'stroke="white"') +
      circle(0, -41, 9, '#ffffff66')
    )
  if (s.kind === 'bell')
    return (
      rect(-58, -29, 116, 22, '#c5a77b', 7) +
      rect(-58, -33, 116, 21, '#ffe0ab', 7) +
      path('M-16-25 L-12-57 Q0-76 12-57 L16-25Z', '#e5a236', '#91602b', 3) +
      rect(-21, -31, 42, 9, '#ffcd4c', 3) +
      rect(-3, -71, 6, 10, '#a26a34') +
      path('M-41-16 V-80 H41 V-16 M-48-73 H48', 'none', '#a43f2f', 7) +
      path('M-53-78 L-41-88 H41 L53-78 Q0-72-53-78', '#304c5a')
    )
  const big = s.kind === 'library',
    roof = ['red', 'hall', 'dorm', 'art', 'food', 'library'].includes(s.kind) ? '#c9583e' : '#426c81'
  const w = big ? 125 : s.kind === 'gym' ? 108 : 87,
    h = big ? 62 : s.kind === 'food' ? 29 : 43
  let art =
    path('M0 0 l17 -10 v-' + h + ' l-17 10Z', '#b48664') +
    rect(-w, -h, w, h, s.kind === 'red' ? '#e9a374' : '#ffdda5', 2)
  art +=
    path('M-' + (w + 5) + ' -' + h + ' l17 -17 h' + (w + 5) + ' l5 17Z', roof) +
    path('M0 -' + h + ' l-5 -17 l24 6 l-14 11Z', '#975042') +
    rect(-w - 5, -h, w + 10, 4, '#ffefc3', 2)
  for (let y = -h + 9; y < -5; y += 15)
    for (let x = -w + 6; x < -8; x += 14)
      art +=
        rect(x, y, 8, 10, '#fff2cf', 1) +
        rect(x + 1, y, 6, 8, '#46667a', 1) +
        rect(x + 1, y + 1, 6, 3, '#8dcadb')
  art += rect(-w / 2 - 8, -16, 16, 16, '#4b5259') + rect(-w / 2 - 12, -17, 24, 4, '#fff1cb')
  if (big || s.kind === 'hall') {
    art += rect(-w / 2 - 23, -h - 7, 46, h + 7, '#f8d59c')
    for (let j = -2; j < 3; j++) art += rect(-w / 2 + j * 9 - 3, -h + 5, 6, h - 4, '#fff1cf')
    art +=
      path('M-' + (w / 2 + 30) + ' -' + (h - 5) + ' l30 -20 l30 20Z', '#ac4330') +
      circle(-w / 2, -h - 3, 6, '#ffe5a6') +
      rect(-w / 2, -h - 41, 2, 28, '#665644') +
      path('M-' + (w / 2 - 2) + ' -' + (h + 41) + ' l22 5 -22 7Z', '#e84939')
  }
  if (s.kind === 'lab')
    art += rect(-w + 15, -h - 28, 11, 15, '#f3dcad') + rect(-w + 12, -h - 30, 17, 5, '#57778a')
  return group(w / 2 - 6, -14, art)
}
export function board() {
  let seed = 126,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let out =
    '<svg viewBox="0 0 1080 710" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="海淀校园环游棋盘" stroke-linejoin="round" stroke-linecap="round">'
  out +=
    '<defs><pattern id="grass" width="59" height="47" patternUnits="userSpaceOnUse"><path d="M10 18l3 4 3-6 M42 38l2 3 3-4" fill="none" stroke="#74b979" stroke-width="2" opacity=".5"/></pattern></defs>' +
    rect(0, 0, 1080, 710, '#a9d88c') +
    rect(0, 0, 1080, 710, 'url(#grass)')
  const road =
    'M-30 233H399 Q424 233 424 208 V-40 M-20 549H313 Q351 549 351 516 V198 M207 720 V-10 M600 -20 V240 H1088 M785 -20 V720 M-10 371 H1100 M888 0V720 M20 40 L980 706'
  out += path(road, 'none', '#e9e5b0', 14) + path(road, 'none', '#fff7cf', 2)
  // Project the reference campus blocks underneath the compressed game route.
  for (const [id, , x, y, w, h] of places)
    if (id.startsWith('wing') && y < 700) {
      out += rect(
        796 + x * 0.985 - w * 0.45,
        611 - y * 0.82 - h * 0.36,
        w * 0.9,
        h * 0.72,
        '#ebd5a1',
        3,
        'opacity=".76"',
      )
    }
  out +=
    rect(257, 246, 156, 117, '#de8564', 58) +
    rect(267, 256, 136, 97, 'none', 54, 'stroke="#fff4d5" stroke-width="2"') +
    rect(278, 267, 114, 75, '#7bbc73', 39) +
    rect(295, 275, 80, 57, 'none', 0, 'stroke="white" stroke-width="2"') +
    circle(335, 303, 13, '#fff5') +
    path('M335 275v57', 'none', 'white', 2)
  out += rect(658, 44, 244, 60, '#77ba79', 28) + rect(665, 51, 230, 46, '#88ca8f', 21)
  out += label(780, 81, '北 京 师 范 大 学', '#337158', 21)
  for (let i = 0; i < 570; i++) {
    let x = Math.floor(rand() * 1080),
      y = Math.floor(rand() * 720)
    if (
      sites.some((s) => Math.hypot((x - s.x) * 0.9, y - s.y + 23) < 69) ||
      (x > 240 && x < 420 && y > 230 && y < 367) ||
      (x > 641 && x < 914 && y < 120)
    )
      continue
    if (x > 48 && x < 1037 && y > 45 && y < 675 && rand() < 0.5) continue
    out += tree(x, y, 0.52 + rand() * 0.67, Math.floor(rand() * 3.24))
  }
  const d = 'M' + sites.map((s) => s.x + ' ' + s.y).join(' L') + ' Z'
  out +=
    path(d, 'none', '#96775670', 33) + path(d, 'none', '#ffe7af', 28) + path(d, 'none', '#fff8dc', 20)
  for (let i = 0; i < sites.length; i++) {
    const a = sites[i],
      b = sites[(i + 1) % sites.length]
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
    out += group(
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      '<g transform="rotate(' + angle + ')">' + path('M-6-6 L3 0 -6 6', 'none', '#c59858', 4) + '</g>',
    )
  }
  sites.forEach((s, i) => {
    const w = s.name.length * 17 + 24
    out +=
      '<g class="stop" role="button" tabindex="0" aria-label="' +
      s.name +
      '" data-site="' +
      i +
      '"><title>' +
      loc[s.id].name +
      ' · ' +
      s.title +
      '</title>' +
      group(
        s.x,
        s.y,
        '<ellipse rx="58" ry="11" fill="#36493f38" cy="-9"/>' +
          building(s) +
          rect(-w / 2, 1, w, 31, '#93693e', 10) +
          rect(-w / 2, -3, w, 31, i ? '#fffaf0' : '#ffce54', 10, 'stroke="#785637" stroke-width="2"') +
          label(0, 19, s.name, '#3b3c32', 17) +
          '<g id="lot' +
          i +
          '"></g>',
      ) +
      '</g>'
  })
  return out + '<g id="pawns"></g></svg>'
}
export function pieces(g, pos) {
  for (let i = 0; i < sites.length; i++) {
    const c = g.clubs[i]
    document.getElementById('lot' + i).innerHTML = c
      ? group(
          38,
          -72,
          rect(-17, -14, 34, 25, colors[c.owner], 8, 'stroke="white" stroke-width="2"') +
            label(0, 5, '★'.repeat(c.level), 'white', 14),
        )
      : ''
  }
  document.getElementById('pawns').innerHTML = g.players
    .map((p, i) => {
      const at = pos?.i === i ? pos.pos : p.pos,
        s = sites[at],
        k = g.players.slice(0, i).filter((p) => p.pos === at).length
      return group(
        s.x - 27 + k * 21,
        s.y - 12,
        '<g class="' +
          (g.turn === i ? 'bounce' : '') +
          '">' +
          path('M0 0Q-34-32-18-46Q0-61 18-46Q34-32 0 0', colors[i], '#fff', 3) +
          circle(0, -32, 14, '#fff') +
          label(0, -25, i + 1, colors[i], 19) +
          '</g>',
        i === g.turn ? 1.1 : 0.88,
      )
    })
    .join('')
}
