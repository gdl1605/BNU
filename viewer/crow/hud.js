import { festive } from './wardrobe.js'
import { rules } from './rules.js'
import { paths, colors, serif, sans, numerals, script } from './theme.js'
import { Vector3, Box3 } from 'three'
const { paper, gold, ink, pine, red } = colors
const bright = '#ead19c',
  radians = Math.PI * 2
const clamp = (x) => Math.min(1, Math.max(0, x))
// Interactive action prompts and the pause panel live in controls.js.
export function hud(game, places) {
  const canvas = document.querySelector('#hud'),
    c = canvas.getContext('2d')
  const {
    camera,
    b,
    bag,
    bombs: { state: s },
  } = game
  const glyphs = Object.fromEntries(Object.entries(paths).map(([k, d]) => [k, new Path2D(d)]))
  let W,
    H,
    scale,
    msg = '',
    when = -10,
    badge,
    score = 0,
    drive = 0,
    lastCombo = 0,
    lastTime = 0,
    nextScan = 0
  const ammo = Array(rules.capacity).fill(1),
    feathers = []
  const scratch = new Box3(),
    tmp = new Vector3()
  const trees = game.world.parts.flatMap((o) =>
    o.wood && /broad|maple|pine|cedar/.test(o.name) ? o.instances.map((i) => i.pos) : [],
  )
  function text(str, x, y, size = 16, color = paper, align = 'left', family = sans, weight = 'normal') {
    c.font = weight + ' ' + size + 'px ' + family
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(str, x, y)
  }
  function icon(k, x, y, size, color, angle = 0) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(size / 32, size / 32)
    c.translate(-16, -16)
    c.fillStyle = color
    c.fill(glyphs[k], 'evenodd')
    c.restore()
  }
  function circle(x, y, r, fill, stroke, width = 1) {
    c.beginPath()
    c.arc(x, y, r, 0, radians)
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke()
    }
  }
  function line(x, y, u, v, color, width = 1) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function wash(x, y, w, h, opacity = 0.85) {
    const g = c.createLinearGradient(x, 0, x + w, 0)
    for (const t of [0, 0.22, 0.5, 0.78, 1])
      g.addColorStop(
        t,
        'rgba(21,25,22,' + (t === 0 || t === 1 ? 0 : t === 0.5 ? opacity : opacity * 0.8) + ')',
      )
    c.fillStyle = g
    c.fillRect(x, y, w, h)
  }
  function portrait() {
    const x = 69,
      y = 68
    circle(x, y, 42, '#232d28c4', gold, 1.1)
    circle(x, y, 38, '#364338', paper, 1.1)
    c.save()
    c.clip()
    if (game.portrait) c.drawImage(game.portrait, x - 38, y - 38, 76, 76)
    else icon('bird', x, y, 49, paper)
    c.restore()
    if (festive(game.wardrobe.current)) {
      icon('leaf', x - 31, y + 24, 18, pine, -1.45)
      for (const [i, j] of [
        [-26, 29],
        [-32, 24],
        [-35, 30],
      ])
        circle(x + i, y + j, 3.8, red, bright, 0.67)
    } else icon('feather', x - 31, y + 29, 23, bright, -1.51)
  }
  function meters(dt) {
    c.save()
    c.shadowColor = '#151a17'
    c.shadowBlur = 5
    c.shadowOffsetY = 1
    const gradient = c.createRadialGradient(101, 44, 1, 101, 44, 300)
    gradient.addColorStop(0, '#101611bb')
    gradient.addColorStop(0.7, '#10161146')
    gradient.addColorStop(1, '#10161100')
    c.save()
    c.shadowBlur = 0
    c.scale(1, 0.5)
    c.fillStyle = gradient
    c.fillRect(0, 0, 415, 380)
    c.restore()
    portrait()
    text('体力', 125, 48, 17, paper, 'left', serif, 600)
    text('鸟屎', 125, 81, 17, paper, 'left', serif, 600)
    const bar = b.stamina / rules.stamina.max
    line(172, 55, 327, 55, '#ffffff66')
    for (let i = 0; i < 14; i++) {
      const x = 172 + i * 10.95
      const amount = clamp(bar * 14 - i)
      line(x, 50, x + 5, 42, '#24272399', 8)
      if (amount) line(x, 50, x + 5 * amount, 50 - 8 * amount, bar < 0.2 ? '#f5a189' : bright, 8)
    }
    icon('feather', 338, 45, 21, paper, 0.2)
    for (let j = 0; j < ammo.length; j++) {
      ammo[j] += (Number(j < b.ammo) - ammo[j]) * (1 - Math.exp(-dt * 14))
      c.globalAlpha = 1
      icon('drop', 182 + 23 * j, 80, 15, '#272c26b5', 0.24)
      c.globalAlpha = ammo[j]
      const size = 18 + 3 * sinPulse(ammo[j])
      icon('drop', 182 + 23 * j, 80, size, paper, 0.24)
      c.shadowBlur = 0
      icon('dropInk', 182 + 23 * j, 80, size, '#171a1c', 0.24)
      c.shadowBlur = 5
    }
    c.globalAlpha = 1
    text(b.ammo + ' / ' + rules.capacity, 300, 81, 19, bright, 'left', numerals, 'italic')
    const result = game.race?.active ? game.race.player : s
    score += (result.points - score) * (1 - Math.exp(-dt * 14))
    const shade = c.createRadialGradient(W - 88, 13, 0, W - 88, 13, 230)
    shade.addColorStop(0, '#101510ba')
    shade.addColorStop(1, '#15191100')
    c.save()
    c.shadowBlur = 0
    c.scale(1, 0.62)
    c.fillStyle = shade
    c.fillRect(W - 345, 0, 345, 255)
    c.restore()
    text('积分', W - 162, 55, 18, bright, 'right', serif, 600)
    text(String(Math.round(score)).padStart(5, '0'), W - 31, 51, 39, paper, 'right', numerals, 'italic')
    line(W - 198, 77, W - 35, 77, '#eddab582')
    if (result.combo > 1) {
      if (result.combo !== lastCombo)
        for (let i = 0; i < 8; i++) feathers.push({ x: W - 43 - i * 15, t: game.t + i * 0.035 })
      text('连击  × ' + result.combo, W - 38, 99, 23, bright, 'right', serif, 600)
      line(W - 38, 77, W - 38 - 156 * clamp(result.remaining / rules.comboTime), 77, bright, 2)
    }
    lastCombo = result.combo
    for (let j = feathers.length - 1; j >= 0; j--) {
      const p = feathers[j],
        age = game.t - p.t
      if (age > 1.2) {
        feathers.splice(j, 1)
        continue
      }
      c.globalAlpha = clamp(1 - age)
      icon('feather', p.x + 17 * Math.sin(age * 5 + j), 100 + age * 69, 13, bright, age * 3 + j)
    }
    c.restore()
  }
  function sinPulse(a) {
    return Math.sin(Math.PI * a)
  }
  function radar() {
    const r = 80,
      m = 1.06 / (1 + b.p.y * 0.015 + drive * 0.35)
    c.save()
    if (game.touch) {
      const r = Math.min(42, H * 0.113)
      c.translate(left + r + 8, 53 + r)
      c.scale(r / 90, r / 90)
    } else c.translate(116, H - 130)
    circle(0, 0, r + 6, '#21251fbd', gold, 1)
    circle(0, 0, r + 2, null, paper, 1)
    circle(0, 0, r, '#677363e8')
    c.save()
    c.clip()
    c.scale(m, m)
    c.translate(-b.p.x, -b.p.z)
    let zone = '海淀校园',
      nearest = 95
    for (const [id, name, x, n, w, h] of places) {
      const d = Math.hypot(x - b.p.x, n + b.p.z)
      if (d > r / m + (w + h) * 0.6) continue
      const road = id.startsWith('road'),
        wing = id.startsWith('wing')
      if (!road && d < nearest) {
        nearest = d
        zone = name
      }
      c.fillStyle = road ? '#bcb7a3' : wing ? '#343c37' : '#78816c'
      c.strokeStyle = wing ? '#c7b995' : '#919078'
      c.lineWidth = 0.78
      c.fillRect(x - w / 2, -n - h / 2, w, h)
      if (!road) c.strokeRect(x - w / 2, -n - h / 2, w, h)
    }
    // The square's pedestrian pavement and flag terrace in the v2 GLB coordinate frame.
    c.fillStyle = '#c2b9a3'
    for (const [x, z, w, h] of [
      [-6, -90, 12, 136],
      [-54, -5, 108, 10],
      [-55, -46, 110, 8],
      [-54, -80, 108, 6],
      [-12, -72, 3, 56],
      [9, -72, 3, 56],
      [-53, -75, 4, 114],
      [49, -75, 4, 114],
    ])
      c.fillRect(x, z, w, h)
    circle(0, 0, 12, '#d1c2a4', '#686856')
    circle(0, 0, 9, null, '#88775c')
    circle(0, 0, 3, '#978766')
    c.fillStyle = '#343e38'
    c.fillRect(-51, -154, 102, 26)
    for (const x of [-51, 33]) c.fillRect(x, -129, 18, 40)
    for (const p of trees)
      if (Math.abs(p.x - b.p.x) < r / m && Math.abs(p.z - b.p.z) < r / m) circle(p.x, p.z, 1.9, '#394f40b3')
    for (const a of game.actors)
      if (a.root.visible) circle(a.p.x, a.p.z, 1.85 / m, a.shield ? '#e0866e' : '#ffefd6', ink, 0.54 / m)
    function pin(o, k, tint) {
      if (!o) return
      const x = o.x - b.p.x,
        z = o.z - b.p.z,
        d = Math.min(1, (r - 9) / (Math.hypot(x, z) * m || 1))
      const px = b.p.x + d * x,
        pz = b.p.z + d * z
      circle(px, pz, 7.6 / m, ink, tint, 0.7 / m)
      icon(k, px, pz, 10.4 / m, tint)
    }
    for (const item of bag.items)
      if (item.restore && !item.timer && b.held !== item && item.p.distanceTo(b.p) < r / m)
        pin(item.p, 'food', '#b7e5ae')
    if (!game.vehicle?.mounted) pin(game.vehicle?.p, 'scooter', paper)
    if (!game.race?.active) pin(game.race?.gate, 'trophy', bright)
    else for (const a of game.race.bots) pin(a.b.p, 'bird', '#f4a990')
    c.restore()
    c.save()
    c.rotate(-b.look)
    c.beginPath()
    c.moveTo(0, 0)
    c.arc(0, 0, 42, -2.04, -1.1)
    c.closePath()
    c.fillStyle = '#ffe3a038'
    c.fill()
    c.rotate(b.look - b.yaw)
    c.beginPath()
    c.moveTo(0, -10)
    c.lineTo(7, 7)
    c.lineTo(0, 4)
    c.lineTo(-7, 7)
    c.closePath()
    c.strokeStyle = ink
    c.lineWidth = 2.7
    c.stroke()
    c.fillStyle = '#f4ca75'
    c.fill()
    c.restore()
    for (let i = 0; i < 32; i++) {
      const a = (i * radians) / 32,
        l = i % 4 ? 81 : 77
      line(l * Math.cos(a), l * Math.sin(a), 84 * Math.cos(a), 84 * Math.sin(a), '#f1ebddad')
    }
    circle(0, -82, 10, ink, gold)
    text('N', 0, -82, 13, paper, 'center', numerals)
    c.shadowColor = ink
    c.shadowBlur = 4
    if (!game.touch) {
      wash(-91, 89, 182, 27, 0.69)
      icon('pin', -zone.length * 8.5 - 8, 102, 14, bright)
      text(zone, 8, 103, 16, paper, 'center', serif, 600)
    }
    c.restore()
  }
  function prompt(content, y = H - 75, tone = paper, x = W / 2) {
    const w = Array.from(content).reduce((z, v) => z + (v.charCodeAt(0) > 255 ? 18 : 10), 56)
    wash(x - w / 2, y - 20, w, 40)
    c.save()
    c.shadowColor = ink
    c.shadowBlur = 3
    text(content, x, y, 18, tone, 'center', serif, 600)
    c.restore()
  }
  function focus() {
    if (!s.aim || !b.ammo || !b.air || b.driving) return
    const pos = tmp.copy(s.aim.point).project(camera)
    if (pos.z > 1 || pos.z < -1) return
    const x = (W * (1 + pos.x)) / 2,
      y = (H * (1 - pos.y)) / 2,
      color = s.aim.actor ? bright : paper
    if (x < 0 || x > W || y < 0 || y > H - 36) return
    c.save()
    c.translate(x, y)
    c.shadowColor = ink
    c.shadowBlur = 4
    circle(0, 0, s.aim.actor ? 18 : 13, null, color, 1.6)
    circle(0, 0, 1.9, color)
    for (let j = 0; j < 4; j++) {
      c.rotate(Math.PI / 2)
      line(0, 10, 0, 21, color, 1.6)
    }
    if (s.aim.actor) text('+' + rules.scores[s.aim.kind], 0, -32, 21, bright, 'center', numerals, 'italic')
    c.restore()
  }
  function hint() {
    const item = bag.candidate
    if (!b.driving && item) {
      const center = scratch.setFromObject(item.o).getCenter(tmp).project(camera)
      if (center.z < 1 && Math.abs(center.x) < 0.95 && Math.abs(center.y) < 0.92) {
        const x = (W * (1 + center.x)) / 2,
          y = (H * (1 - center.y)) / 2
        circle(x, y, 20 + 2 * Math.sin(game.t * 3), null, '#f6e4b7bf', 1.3)
        icon('star', x, y - 21, 10, paper)
      }
    }
    if (game.t > nextScan) {
      nextScan = game.t + 0.21
      const h = b.air && game.world.floor(b.p, 0.14, 5)
      game.landing = h?.part?.wood
        ? '树枝'
        : h?.part?.name?.includes('路灯')
          ? '灯头'
          : h?.point?.y > 2
            ? '高处'
            : null
    }
  }
  function extras(dt) {
    const { chaos, stamp, race, vehicle } = game
    if (chaos.level && game.t < chaos.until) {
      const x = W / 2,
        y = race?.active ? 128 : 48
      wash(x - 137, y - 19, 274, 58)
      for (let j = 0; j < 5; j++)
        icon('feather', x + (j - 2) * 26, y, 22, j < chaos.level ? bright : '#797566', -0.38)
      text(
        ['', '偶尔失手', '广场惯犯', '全校抬头', '雨伞告急', '京师鸦王'][chaos.level],
        x,
        y + 24,
        17,
        paper,
        'center',
        script,
      )
    }
    if (stamp && game.t - stamp.time < 3.2) {
      c.save()
      // Leave space for the speedometer and the pause button.
      c.translate(0, b.driving || drive > 0.05 ? -212 : -36)
      wash(W - 321, H - 104, 330, 54)
      icon('feather', W - 257, H - 78, 30, bright)
      text('手册已记录', W - 220, H - 88, 12, bright)
      text(stamp.text, W - 220, H - 67, 17, paper, 'left', script)
      c.restore()
    }
    if (game.t - when < 2) {
      c.globalAlpha = clamp((2 - (game.t - when)) * 3)
      prompt(msg, H * 0.33 - 10 * (game.t - when), bright)
      if (badge) text(badge, W / 2, H * 0.33 + 24, 18, paper, 'center', script)
      c.globalAlpha = 1
    }
    drive += (Number(!!b.driving) - drive) * (1 - Math.exp(-dt * 10))
    if (drive > 0.02 && vehicle) {
      c.save()
      c.globalAlpha = drive
      c.translate(W - 148, H - 147 + (1 - drive) * 75)
      circle(0, 0, 93, '#181f1bc9', gold, 1)
      for (let i = 0; i < 41; i++) {
        const a = (0.76 + i * 0.037) * Math.PI,
          r = i % 5 ? 72 : 67
        line(
          r * Math.cos(a),
          r * Math.sin(a),
          80 * Math.cos(a),
          80 * Math.sin(a),
          i <= vehicle.kmh * 0.8 ? bright : '#756f5f',
          2,
        )
      }
      text(Math.round(vehicle.kmh), 0, -8, 57, paper, 'center', numerals, 'italic')
      text('KM/H', 0, 29, 12, bright, 'center')
      text(vehicle.status, 0, 58, 16, paper, 'center', serif)
      c.restore()
    }
    if (race?.active) {
      const r = race.player,
        sec = Math.ceil(race.time)
      wash(W / 2 - 160, 16, 320, 75)
      text(
        Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'),
        W / 2,
        42,
        34,
        paper,
        'center',
        numerals,
      )
      text(
        '命中 ' + r.people.size + ' 人  ·  ' + r.hits + ' / ' + r.shots + ' 发',
        W / 2,
        73,
        14,
        bright,
        'center',
      )
      race.ranks.forEach((entry, i) => {
        const y = 149 + i * 32
        wash(W - 280, y - 15, 294, 30, entry === r ? 0.91 : 0.63)
        text('0' + (i + 1), W - 226, y, 16, bright, 'left', numerals, 'italic')
        text(entry.name, W - 189, y, 16, entry === r ? bright : paper, 'left', serif, 600)
        text(entry.points, W - 42, y, 17, paper, 'right', numerals)
      })
      if (race.count > -0.6)
        text(race.count > 0 ? Math.ceil(race.count) : '开赛', W / 2, H * 0.43, 90, bright, 'center', serif)
    }
  }
  game.notify = (m, a) => {
    msg = m
    badge = a
    when = game.t
  }
  let left = 12,
    right = 12
  function phoneMeters() {
    const { race, chaos, vehicle, stamp } = game
    const result = race.active ? race.player : s
    function plate(x, y, w, h) {
      c.fillStyle = '#101f1dd6'
      c.strokeStyle = '#f1deb449'
      c.lineWidth = 1
      c.beginPath()
      if (c.roundRect) c.roundRect(x, y, w, h, 12)
      else c.rect(x, y, w, h)
      c.fill()
      c.stroke()
    }
    const fraction = clamp(b.stamina / rules.stamina.max)
    plate(left, 7, 147, 40)
    c.save()
    c.translate(left - 6, 1)
    c.scale(0.39, 0.39)
    portrait()
    c.restore()
    icon('feather', left + 49, 18, 14, bright)
    line(left + 60, 18, left + 135, 18, '#fbf0cd36', 5)
    line(left + 60, 18, left + 60 + 75 * fraction, 18, fraction < 0.2 ? '#fa9c72' : bright, 5)
    for (let i = 0; i < rules.capacity; i++)
      icon('drop', left + 48 + i * 13, 34, 11, i < b.ammo ? paper : '#f9f0d840')
    text(b.ammo + '/' + rules.capacity, left + 137, 34, 12, bright, 'right', numerals)
    const edge = W - right - 51
    plate(edge - 104, 8, 104, 37)
    text('积分', edge - 94, 27, 12, bright)
    text(String(result.points).padStart(4, '0'), edge - 11, 26, 22, paper, 'right', numerals, 'italic')
    if (result.combo > 1) {
      plate(edge - 90, 51, 90, 23)
      text('连击 × ' + result.combo, edge - 45, 63, 12, bright, 'center')
    }
    if (race.active) {
      const sec = Math.ceil(race.time)
      const rank = race.ranks.indexOf(result) + 1
      plate(W / 2 - 61, 8, 122, 39)
      text(
        Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'),
        W / 2 - 30,
        27,
        20,
        paper,
        'center',
        numerals,
      )
      text('第 ' + rank + ' 名', W / 2 + 28, 27, 13, bright, 'center')
      if (race.count > -0.6) {
        c.save()
        c.shadowColor = ink
        c.shadowBlur = 6
        text(race.count > 0 ? Math.ceil(race.count) : '开赛', W / 2, H * 0.43, 47, bright, 'center', serif)
        c.restore()
      }
    } else if (b.driving || (chaos.level && game.t < chaos.until)) {
      const title = b.driving
        ? Math.round(vehicle.kmh) + ' km/h · ' + vehicle.status
        : ['', '偶尔失手', '广场惯犯', '全校抬头', '雨伞告急', '京师鸦王'][chaos.level]
      plate(W / 2 - 58, 12, 116, 30)
      text(title, W / 2, 27, 14, bright, 'center')
    }
    const notice =
      game.t - when < 1.75 ? msg : stamp && game.t - stamp.time < 3.2 ? '已记录 · ' + stamp.text : ''
    if (notice && race.count <= 0) {
      const width = Math.max(108, String(notice).length * 14 + 26)
      plate((W - width) / 2, 54, width, 29)
      text(notice, W / 2, 69, 13, bright, 'center')
    }
  }
  return function draw() {
    const d = Math.min(devicePixelRatio, 2)
    if (canvas.width !== Math.round(innerWidth * d) || canvas.height !== Math.round(innerHeight * d)) {
      canvas.width = Math.round(innerWidth * d)
      canvas.height = Math.round(innerHeight * d)
      if (game.touch) {
        const css = getComputedStyle(document.documentElement)
        left = 12 + (parseFloat(css.getPropertyValue('--safe-l')) || 0)
        right = 12 + (parseFloat(css.getPropertyValue('--safe-r')) || 0)
      }
    }
    scale = game.touch ? 1 : Math.min(innerWidth / 1080, innerHeight / 675, 1.25)
    W = innerWidth / scale
    H = innerHeight / scale
    const dt = Math.max(0.001, game.t - lastTime)
    lastTime = game.t
    c.setTransform(scale * d, 0, 0, scale * d, 0, 0)
    c.clearRect(0, 0, W, H)
    if (game.page && game.page !== 'play') return
    if (game.touch) phoneMeters()
    else meters(dt)
    radar()
    focus()
    hint()
    if (!game.touch) extras(dt)
  }
}
