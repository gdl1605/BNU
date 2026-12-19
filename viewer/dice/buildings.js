// Miniature vector buildings, authored in local coordinates with the base at (0, 0).
export const group = (x, y, body, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`
export const rect = (x, y, w, h, c, r = 0, attr = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${attr}/>`
export const path = (d, c, s = 'none', w = 1) =>
  `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
export const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
export const text = (x, y, t, c, size = 16) =>
  `<text text-anchor="middle" x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="800">${t}</text>`
const row = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const edge = '#694f3a'
const trim = '#fff5cb'
function flag(x, y) {
  return group(
    x,
    y,
    path('M0 0v-26', 'none', edge, 2) +
      path('M1-26Q10-30 22-24L20-13Q10-18 1-15Z', '#e45138', '#a8482f', 1) +
      circle(4, -23, 1.6, '#ffe072'),
  )
}
function staircase(x, y, w) {
  return group(
    x,
    y,
    rect(-w / 2, -4, w, 4, '#b19977', 1) +
      rect(-w / 2 + 2, -7, w - 4, 4, '#f7dbad', 1) +
      rect(-w / 2 + 4, -10, w - 8, 4, '#fff3d0', 1),
  )
}
function windowPane(x, y, h, lit = false) {
  return group(
    x,
    y,
    rect(-1, 0, 10, h + 1, '#fff3cb', 1) +
      rect(0, 0, 8, h, lit ? '#d78a4e' : '#345e67', 0.6) +
      rect(1, 2, 6, h - 3, lit ? '#ffda77' : '#8dc7ca', 0.5) +
      path('M4 1v' + (h - 2) + 'M0 4h8', 'none', '#fce8c1', 0.9) +
      rect(-2, h, 12, 1.5, '#f9eccd'),
  )
}
const palettes = {
  tile: ['#d66243', '#a14031', '#ffe2aa', '#c08a5d'],
  brick: ['#ab4732', '#813f32', '#e28d62', '#ac5c44'],
  blue: ['#4c8191', '#30536c', '#f9ddac', '#b38467'],
  green: ['#438572', '#31665b', '#ffdea8', '#a4794f'],
  modern: ['#51778b', '#334958', '#f2d4b0', '#b5896e'],
}
function block(x, y, cols, floors, paint = 'tile', flat = false) {
  const [roof, shade, wall, side] = palettes[paint]
  const w = cols * 14 + 8,
    h = floors * 15 + 6
  let b =
    path(`M0 0 l15 -10 v-${h} l-15 10Z`, side, edge, 1.6) +
    rect(-w, -h, w, h, wall, 1, 'stroke="' + edge + '" stroke-width="1.5"')
  b +=
    rect(-w, -5, w, 5, '#b6815f') + rect(-w, -6, w, 2, trim) + path(`M0-6l15-10`, 'none', '#e6b288', 2)
  for (let j = 0; j < floors; j++) {
    const wy = -h + 6 + j * 15
    b += rect(-w, wy - 2, w, 1.5, paint === 'brick' ? '#f6b583' : '#edc38d')
    b += row(cols, (i) => windowPane(-w + 7 + i * 14, wy, 9, (i * 3 + j + cols) % 7 === 0))
    b += path('M4 ' + (wy - 2) + ' l7 -5v9 l-7 5Z', '#505d57')
  }
  if (flat) {
    b += path(`M-${w + 3} -${h}l16-13h${w + 5}l-16 13Z`, roof, edge, 1.6)
    b += path(`M-${w} -${h + 2}l12-9h${w - 1}`, 'none', '#90b6b5', 2)
    b += rect(-w - 2, -h, w + 5, 4, shade) + rect(-w - 2, -h, w + 5, 2, trim)
    b += rect(-w + 21, -h - 13, 15, 8, '#cfad89') + rect(-w + 20, -h - 14, 17, 4, '#f2dbab')
  } else {
    b += path(`M-${w + 4} -${h}l16-16h${w - 4}l-10 16Z`, roof, edge, 1.5)
    b += path(`M2 -${h}l6-16 12 7 -17 10Z`, shade, edge, 1.5)
    b += row(cols * 2, (i) => path(`M${-w + 3 + i * 7} -${h + 2}l10 -12`, 'none', '#fff7c638', 1.35))
    b +=
      rect(-w + 10, -h - 18, w, 3, roof, 1.5) +
      rect(-w - 4, -h, w + 7, 4, shade, 1) +
      rect(-w - 4, -h, w + 7, 1.8, '#ffe5a4')
  }
  return group(x + w / 2 - 7, y, b)
}
function portico(x, y) {
  const body =
    rect(-20, -51, 40, 50, '#e8b476', 1) +
    rect(-15, -38, 30, 33, '#815943', 1) +
    row(4, (i) =>
      group(
        -17 + i * 11.4,
        0,
        rect(-2, -40, 5, 36, trim, 1) + rect(-3, -41, 7, 4, '#fff9df') + rect(-3, -9, 7, 5, '#ffe4ba'),
      ),
    ) +
    path('M-26-43L0-62L26-43Z', '#c0553a', edge, 1.7) +
    path('M-20-45L0-58L20-45Z', '#ffe2a9') +
    rect(-24, -44, 48, 4, '#ffefbe', 1) +
    circle(0, -50, 3.8, '#b75134') +
    staircase(0, 3, 48)
  return group(x, y, body)
}
function entry(x, y, awning = false) {
  let art =
    rect(-11, -22, 22, 20, '#ffebbd', 2) +
    rect(-8, -19, 16, 17, '#3a5961', 1) +
    path('M0-19v17', 'none', '#edce9d', 1.5) +
    staircase(0, 5, 30)
  if (awning) art += row(7, (i) => rect(-21 + i * 6, -25, 6, 10, i % 2 ? '#fff2ce' : '#df4532', 2))
  else art += rect(-14, -24, 28, 5, '#97523e', 1) + rect(-15, -25, 30, 2, '#fff1c4', 1)
  return group(x, y, art)
}
function tower(x, y, motif, paint = 'brick') {
  let art = block(0, 0, 2, 4, paint, true) + entry(-4, 0)
  art += rect(-19, -63, 29, 26, '#f1c178', 3, 'stroke="#966549"') + circle(-4, -51, 10, '#ffefbc')
  if (motif === 'clock') art += path('M-4 -58 v7 l5 2', 'none', '#534638', 2)
  else art += text(-4, -46, motif, '#954a33', 13)
  return group(x, y, art)
}
function sportField(w = 126) {
  return (
    rect(-w / 2, -68, w, 68, '#bc6b47', 34, 'stroke="#965338" stroke-width="1.5"') +
    row(4, (i) =>
      rect(
        -w / 2 + 2 + i * 3,
        -66 + i * 3,
        w - 4 - i * 6,
        64 - 6 * i,
        'none',
        33 - 3 * i,
        'stroke="#ffedbd" stroke-width="1.25"',
      ),
    ) +
    rect(-w / 2 + 13, -55, w - 26, 42, '#75b977', 21) +
    rect(-w / 2 + 23, -52, w - 46, 36, 'none', 1, 'stroke="white" stroke-width="1.5"') +
    path('M0-52V-16 M-40-42h10v16h-10M40-42H30v16h10', 'none', '#fffbe7', 1.4) +
    '<circle cx="0" cy="-34" r="8" fill="none" stroke="#fffbe7" stroke-width="1.3"/>'
  )
}
function muduo() {
  return (
    rect(-61, -21, 122, 25, '#b48356', 7) +
    rect(-61, -26, 122, 24, '#f5d499', 7) +
    staircase(0, 6, 83) +
    row(2, (i) =>
      group(
        i ? 42 : -42,
        -11,
        rect(-6, -67, 12, 63, '#854025', 1) +
          rect(-5, -65, 6, 60, '#c75232') +
          rect(-10, -7, 20, 7, '#d3a15b', 1) +
          rect(-8, -13, 16, 6, '#73462e', 1),
      ),
    ) +
    path('M-55-76L-45-83H45L55-76L50-68H-50Z', '#963e2e', edge, 2) +
    path('M-51-72H51', 'none', '#f1b85c', 3) +
    path('M-57-78q16 1 23-9h68q7 10 23 9q-26 5-57 5t-57-5', '#425956', '#473b2e', 2) +
    path('M0-68v10', 'none', edge, 4) +
    circle(0, -59, 5, '#937033') +
    path('M-24-19L-19-26L-14-51Q-12-60 0-60T14-51L19-26L24-19Z', '#d99838', '#825830', 2) +
    path('M-14-48H14M-16-39H16M-19-26H19', 'none', '#ffee8a', 3) +
    path('M-10-46l-3 15', 'none', '#f6c761', 4) +
    circle(1, -33, 3, '#915d28') +
    '<ellipse cx="0" cy="-18" rx="24" ry="5" fill="#865331" stroke="#f2bc59" stroke-width="3"/>' +
    rect(-3, -19, 6, 10, '#d29335', 2)
  )
}
export function miniature(s, grouped = false) {
  switch (s.kind) {
    case 'bell':
      return muduo()
    case 'track':
      return sportField()
    case 'library':
      return (
        block(-43, -10, 4, 3) +
        block(42, -10, 4, 3) +
        block(0, -6, 5, 4, 'tile') +
        portico(0, 0) +
        flag(0, -88)
      )
    case 'hall':
      return block(0, -3, 7, 2, 'brick') + portico(0, 1) + flag(0, -62)
    case 'red': {
      const symbol = {
        'wing-064': '七',
        'landmark-012': '三',
        'landmark-008': '二',
        'landmark-011': '九',
      }[s.id]
      if (!symbol) return block(0, -2, 6, 3, 'brick') + portico(-4, 0)
      const alt = s.id === 'landmark-011' || s.id === 'landmark-012'
      return (
        block(0, -3, 6, alt ? 2 : 3, alt ? 'brick' : 'tile', alt) +
        tower(alt ? -26 : 20, 0, grouped ? '课' : symbol, alt ? 'tile' : 'brick')
      )
    }
    case 'dorm': {
      const c = ['tile', 'blue', 'brick', 'green', 'tile', 'brick'][s.zone],
        tall = [16, 17, 18].includes(s.number)
      return (
        block(0, 0, tall ? 5 : 6, tall ? 4 : 3, c, s.zone % 2 === 0 || tall) +
        entry(-6, 0) +
        rect(9, -44, 26, 23, '#873d2e', 2, 'stroke="#ffdfa5"') +
        text(22, -27, grouped ? '宿' : s.number, '#fff7cf', 16) +
        (s.number % 2 === 0 ? path('M-28-58v-19m-6 5h13', 'none', '#565649', 1.6) : '')
      )
    }
    case 'green':
      return block(0, -4, 7, 3, 'green') + tower(4, 0, '八', 'green')
    case 'food':
      return (
        block(0, 0, 6, 2, 'green') +
        entry(0, 0, true) +
        rect(-26, -47, 52, 17, '#a83d2c', 3) +
        text(0, -34, '新乐群', trim, 13) +
        path('M-31-53q-6-5 0-11m9 9q-7-6 0-11', 'none', '#ffffdd', 3)
      )
    case 'art':
      return (
        block(7, -3, 5, 3, 'brick') +
        tower(-27, -2, 'clock', 'tile') +
        entry(12, 0) +
        group(
          42,
          -2,
          path('M-11 2L0-32L10 2', 'none', '#8b5939', 3) +
            rect(-12, -26, 24, 18, '#fff3cc', 1) +
            path('M-9-11l5-9 5 4 3-4 5 9Z', '#53a782') +
            circle(5, -22, 2.5, '#eb7546'),
        )
      )
    case 'gym':
      return (
        rect(-51, -40, 102, 39, '#edcc8b', 1, 'stroke="#7f653f" stroke-width="1.7"') +
        path('M-54-39Q-51-78 1-78Q55-78 56-39Z', '#498098', '#4a5e63', 2) +
        row(5, (i) => path(`M${-47 + i * 23}-41Q${-41 + i * 22}-64 1-77`, 'none', '#a8d5d9', 2)) +
        rect(-55, -42, 112, 5, trim, 1) +
        row(6, (i) => rect(-46 + i * 16, -32, 12, 23, '#447e8f', 1)) +
        entry(0, 0) +
        flag(0, -77)
      )
    case 'leaf':
    case 'lab':
      return (
        block(-11, -4, 5, 3, s.id === 'wing-092' ? 'blue' : 'green', true) +
        block(29, 0, 2, 3, 'blue', true) +
        entry(-15, 0) +
        (s.id === 'wing-092'
          ? rect(21, -78, 12, 18, '#d79364') +
            rect(19, -81, 16, 4, '#89644b') +
            path('M24-74h6', 'none', '#fff8cb', 3)
          : path('M-40-63q-20-18 0-29q20 11 0 29', '#54a465', '#407653', 2) +
            path('M-40-64v-20', 'none', '#faf3c4', 2))
      )
    case 'glass': {
      const high = s.id === 'landmark-022'
      return (
        block(-10, -3, 5, high ? 4 : 3, 'blue', true) +
        block(26, 0, 3, 2, 'modern', true) +
        rect(-27, high ? -72 : -55, 27, 53, '#3e6d78', 1) +
        row(3, (i) => rect(-25 + i * 8, high ? -69 : -52, 6, high ? 49 : 33, '#92c4c5')) +
        path('M-24-32l19-11M-24-36l19-11', 'none', '#b8e1dd', 2) +
        entry(-14, 1) +
        (high
          ? path('M-5-82v-18m-5 9H0', 'none', edge, 2) + circle(-5, -100, 3, '#e24e32')
          : text(15, -35, s.id === 'landmark-010' ? '四' : '十', trim, 14))
      )
    }
    default:
      return block(0, -4, 5, 3) + entry(0, 0)
  }
}
export const buildingPicture = (s, size = 105) =>
  `<svg viewBox="-90 -126 180 138" width="${size}" height="${(size * 138) / 180}" role="img" aria-label="${s.name}" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="3" cy="-3" rx="70" ry="10" fill="#86663529"/>${miniature(s)}</svg>`
