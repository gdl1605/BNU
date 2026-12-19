import places from '../../reference/v2/places.json' with { type: 'json' }
import { sites, isDorm, colors, steps, offset, destination, purchaseCost } from './game.js'
import { districtColors, district } from './board.js'
import { miniature, group, rect, path, circle, text } from './buildings.js'
import { face } from './avatars.js'

const layers = [
  ['#ad6a29', '#eea839', '#ffe064'],
  ['#bb8229', '#f7c342', '#ffe98c'],
  ['#326e63', '#529077', '#96b871'],
  ['#a14f2b', '#d66c37', '#ff9c4f'],
]
function tree(palette) {
  const [dark, mid, light] = palette
  return (
    '<ellipse cx="6" rx="13" ry="4" fill="#326c4a3d"/>' +
    rect(-2, -18, 4, 18, '#896443', 1) +
    circle(0, -18, 12, dark) +
    circle(-2, -23, 11, mid) +
    circle(-4, -26, 8, light) +
    circle(1, -22, 5, mid) +
    path('M-9-25l3-3m7-2 2 2', 'none', '#fffac7aa', 1.9)
  )
}
const defs = `<defs>
  <linearGradient id="lawn" x1="0" y1="0" x2=".18" y2="1"><stop stop-color="#f1d99b"/><stop offset="1" stop-color="#d6c58a"/></linearGradient>
  <pattern id="grass" width="67" height="56" patternUnits="userSpaceOnUse">
    <path d="M12 17l3 4 4-5M44 41l2 3 3-4" fill="none" stroke="#b19653" stroke-width="2" opacity=".36"/>
    <circle cx="36" cy="9" r="1.5" fill="#e1f4b3"/><circle cx="57" cy="38" r="1.5" fill="#e1f4b3"/>
  </pattern>
  ${layers.map((p, i) => '<g id="tree' + i + '">' + tree(p) + '</g>').join('')}
  <g id="flowers">${circle(0, 0, 5, '#7bb975') + circle(-3, -3, 2.4, '#fffed2') + circle(4, 1, 2.6, '#ffe063') + circle(5, -4, 2.2, '#fffed2')}</g>
  <g id="bench">${rect(-13, -5, 26, 10, '#915a38', 2) + rect(-13, -8, 26, 7, '#ecac62', 2) + rect(-11, 4, 3, 4, '#795433') + rect(8, 4, 3, 4, '#795433')}</g>
</defs>`
function landscape() {
  let seed = 461
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let art = rect(0, 0, 1280, 864, 'url(#lawn)') + rect(0, 0, 1280, 864, 'url(#grass)')
  for (const [id, , x, y, w, h] of places) {
    const u = 973 + x * 1.25,
      v = 758 - y * 1.13
    if (id.startsWith('road')) {
      art += rect(
        u - w * 0.625,
        v - h * 0.565,
        Math.max(w * 1.25, 5),
        Math.max(h * 1.13, 5),
        '#fff1cf',
        2,
        'opacity=".86"',
      )
    }
  }
  for (const [id, , x, y, w, h] of places) {
    if (!id.startsWith('wing') || y > 689) continue
    const u = 973 + x * 1.25 - w * 0.55,
      v = 758 - y * 1.13 - h * 0.51
    art +=
      rect(u + 2, v + 3, w * 1.1, h * 1.02, '#89623a', 3, 'opacity=".25"') +
      rect(u, v, w * 1.1, h * 1.02, '#d7b680', 3, 'opacity=".77"')
  }
  // A second track, a planted courtyard and a small garden break up the street grid.
  art += group(
    417,
    232,
    rect(-60, -43, 120, 86, '#da8964', 40) +
      rect(-53, -36, 106, 72, 'none', 30, 'stroke="#fff4cc" stroke-width="2"') +
      rect(-46, -29, 92, 58, '#7bb878', 27) +
      rect(-32, -24, 64, 48, 'none', 2, 'stroke="white" stroke-width="1.5"') +
      '<circle cx="0" cy="0" r="11" fill="none" stroke="white" stroke-width="1.6"/>' +
      path('M0-24v48', 'none', 'white', 1.5),
    0.85,
  )
  art += group(
    732,
    130,
    rect(-53, -36, 106, 72, '#87bd75', 15) +
      rect(-40, -27, 80, 54, '#f0d59b', 13) +
      rect(-28, -19, 56, 38, '#8ac680', 12) +
      circle(0, 0, 12, '#faf1bc') +
      circle(0, 0, 9, '#75c8bb'),
  )
  art += group(
    848,
    72,
    rect(-105, -22, 210, 47, '#523627', 14) +
      rect(-105, -26, 210, 46, '#fff1c0', 13, 'stroke="#896238" stroke-width="2"') +
      text(0, 5, '北京师范大学', '#673722', 24) +
      rect(-78, 20, 156, 28, '#96392a', 9) +
      text(0, 40, '银 杏 季', '#fff2cd', 20),
  )
  for (let i = 0; i < 930; i++) {
    const x = Math.floor(r() * 1280),
      y = Math.floor(r() * 886),
      inner = x > 35 && x < 1242 && y > 38 && y < 835
    if (inner && r() > 0.35) continue
    if (
      sites.some(
        (s) => Math.abs(x - s.x) < (isDorm(sites.indexOf(s)) ? 52 : 68) && y > s.y - 80 && y < s.y + 45,
      )
    )
      continue
    if ((x > 720 && x < 1075 && y < 112) || (x > 355 && x < 472 && y > 192 && y < 277)) continue
    const sprite =
      r() < 0.13
        ? 'flowers'
        : r() < 0.03
          ? 'bench'
          : 'tree' + (r() < 0.65 ? Math.floor(r() * 2) : 2 + Math.floor(r() * 2))
    art += `<use href="#${sprite}" transform="translate(${x} ${y}) scale(${(0.53 + r() * 0.78).toFixed(2)})"/>`
  }
  for (let j = 0; j < 125; j++) {
    const x = Math.floor(r() * 1280),
      y = Math.floor(r() * 864)
    art += `<g transform="translate(${x} ${y}) rotate(${r() * 360}) scale(${0.5 + r() * 0.65})">
    <path d="M0 3Q-9 1-8-5Q-4-10-1-7L0-3L2-8Q8-7 9-3Q6 1 0 3Z" fill="${j % 3 ? '#e99a33' : '#fef2a2'}"/><path d="M0 1v6" stroke="#ba6d2c"/></g>`
  }
  return art
}

function walkways() {
  let base = '',
    chevrons = ''
  sites.forEach((s, i) => {
    const b = sites[(i + 1) % sites.length]
    const angle = (Math.atan2(b.y - s.y, b.x - s.x) * 180) / Math.PI
    const d = `M${s.x} ${s.y} L${b.x} ${b.y}`
    base +=
      path(d, 'none', '#966f47a1', 37) + path(d, 'none', '#c99154', 32) + path(d, 'none', '#fff9e6', 26)
    const k = Math.abs(s.x - b.x) < 50 ? (b.y < s.y ? 0.67 : 0.34) : 0.5
    chevrons += group(
      s.x + (b.x - s.x) * k,
      s.y + (b.y - s.y) * k,
      `<g transform="rotate(${angle})">${path('M-6 -5L0 0L-6 5M1-5L7 0L1 5', 'none', '#aa6c39', 3)}</g>`,
    )
  })
  return base + chevrons
}
function stop(s, i) {
  const dorm = isDorm(i),
    width = s.name.length * 19 + 26,
    zoneColor = dorm ? districtColors[s.zone] : '#34574d'
  const tile =
    `<ellipse rx="${dorm ? 48 : 62}" ry="12" cy="-8" fill="#41613945"/>` +
    group(0, -11, miniature(s), dorm ? 0.81 : s.kind === 'library' ? 1.04 : 0.94) +
    rect(-width / 2, 0, width, 33, '#765632', 10) +
    rect(
      -width / 2,
      -4,
      width,
      33,
      dorm ? '#fff2d1' : i ? '#1c5059' : '#ffcd4a',
      10,
      'stroke="' + zoneColor + '" stroke-width="2" class="nameplate"',
    ) +
    text(0, 19, s.name, dorm || !i ? '#623320' : '#fff8de', 19) +
    `<g id="lot${i}" class="lot"></g><g id="hint${i}" class="spot-hint"></g>`
  return `<g class="stop ${dorm ? 'dorm' : 'place'}" role="button" tabindex="0" aria-label="${s.name}" data-site="${i}" transform="translate(${s.x} ${s.y})"><title>${s.name} · ${dorm ? '宿舍地产' : s.title}</title>${tile}</g>`
}

export function board() {
  return `<svg viewBox="0 0 1280 864" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="北京师范大学海淀校园，36 站环线" stroke-linejoin="round" stroke-linecap="round">
  ${defs}<g aria-hidden="true" pointer-events="none">${landscape()}${walkways()}</g>
  <g id="district-lines" pointer-events="none"></g>
  ${sites.map(stop).join('')}
  <g id="pawns"></g></svg>`
}
function badge(label, color, x, y, size = 15) {
  const w = Math.max(46, label.length * (size * 0.88) + 16)
  return group(
    x,
    y,
    rect(-w / 2, -14, w, 26, color, 10, 'stroke="#fff8de" stroke-width="2"') +
      text(0, 4, label, 'white', size),
  )
}
export function refreshBoard(g, me = 0, goal = null) {
  const p = g?.players[g.turn],
    pos = p?.pos,
    phase = g?.phase,
    link = goal?.i ?? (g?.players[me] ? destination(g.players[me]) : -1)
  document.getElementById('board').classList.toggle('routing', phase === 'route')
  let lines = ''
  sites.forEach((s, i) => {
    const b = g?.dorms[i],
      dom = document.querySelector('[data-site="' + i + '"]'),
      lot = document.getElementById('lot' + i)
    const owner = b ? colors[g.players[b.owner].skin] : null
    dom.style.setProperty('--owner', owner || '')
    dom.classList.toggle('owned', !!b)
    dom.classList.toggle('needs-fix', b?.condition === 0)
    dom.classList.toggle('is-here', pos === i)
    let mark = ''
    if (phase === 'route' && offset(pos, steps(g)) === i) mark = '顺行'
    if (phase === 'route' && offset(pos, -steps(g)) === i) mark = '逆行'
    if (!mark && i === link) mark = '目标'
    dom.classList.toggle('possible', !!mark)
    const color = mark === '目标' ? '#754790' : mark === '逆行' ? '#286c97' : '#b33d29'
    document.getElementById('hint' + i).innerHTML = mark ? badge(mark, color, 0, -83, 16) : ''
    if (!isDorm(i)) return
    if (!b) {
      lot.innerHTML =
        g && (mark || pos === i) ? badge(String(purchaseCost(g, i, me)), '#783e2b', 36, -54, 15) : ''
      return
    }
    lot.innerHTML = badge(
      b.condition === 0 ? '停租' : '★'.repeat(b.level),
      b.condition ? owner : '#883329',
      34,
      -57,
      14,
    )
    if (b.condition > 0) {
      const next = district(i).find(
        (j) => j > i && g.dorms[j]?.owner === b.owner && g.dorms[j].condition > 0,
      )
      if (next != null)
        lines += path(`M${s.x} ${s.y}L${sites[next].x} ${sites[next].y}`, 'none', owner, 8)
    }
  })
  document.getElementById('district-lines').innerHTML = lines
  pieces(g)
}
export function pieces(g, pos) {
  const pawns = document.getElementById('pawns')
  if (!g) {
    pawns.innerHTML = ''
    return
  }
  const occupants = sites.map(() => [])
  g.players.forEach((p, i) => occupants[pos?.i === i ? pos.pos : p.pos].push(i))
  let active = '',
    rest = ''
  for (const [at, ids] of occupants.entries()) {
    const s = sites[at]
    ids.forEach((i, k) => {
      const p = g.players[i],
        lead = i === g.turn && g.phase !== 'end',
        tint = colors[p.skin]
      const x = s.x + (k - (ids.length - 1) / 2) * (ids.length === 4 ? 27 : 34),
        y = s.y - 35 - (lead ? 8 : 0)
      const size = ids.length > 2 ? (lead ? 0.87 : 0.72) : lead ? 1 : 0.84
      const token = group(
        x,
        y,
        `<g class="${lead ? 'bounce' : 'piece'}" color="${tint}">
      <ellipse cx="0" cy="18" rx="20" ry="6" fill="#241e1744"/>
      ${path('M-10 10L0 22L10 10', tint, 'white', 3)}${circle(0, -9, 28, '#fffaf0') + circle(0, -9, 25, tint) + circle(0, -9, 21, '#fff4cf')}
      ${group(-22, -34, face(p.skin), 0.69)}
      </g>`,
        size,
      )
      if (lead) active = token
      else rest += token
    })
  }
  pawns.innerHTML = rest + active
}
