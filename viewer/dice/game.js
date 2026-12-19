// A turn is a roll, a campus encounter, then an optional club decision.
const rows = [
  [
    'landmark-006',
    '京师广场',
    819,
    612,
    'bell',
    0,
    '晚风里的木铎',
    '社联在广场摆起了迎新摊。今晚想怎么开场？',
    '帮忙迎新',
    85,
    1,
    '领活动券',
    0,
    0,
    1,
  ],
  [
    'landmark-004',
    '英东楼',
    655,
    643,
    'red',
    165,
    '五分钟小讲台',
    '小朋友问，月亮为什么跟着人走？教具箱里有个手电筒。',
    '做远近演示',
    -30,
    3,
    '整理讲义',
    60,
    1,
  ],
  [
    'wing-015',
    '学8楼',
    396,
    596,
    'dorm',
    105,
    '楼下的快递',
    '室友的快递堆到了门口。一楼的推车只剩一辆。',
    '送上楼',
    65,
    1,
    '借辆单车',
    0,
    0,
    1,
  ],
  [
    'wing-032',
    '新乐群食堂',
    134,
    633,
    'food',
    120,
    '最后一份糖醋里脊',
    '午高峰排到了台阶上，窗口正在招人。',
    '顶班一小时',
    130,
    0,
    '请伙伴加餐',
    -35,
    3,
  ],
  [
    'landmark-013',
    '体育馆',
    278,
    467,
    'gym',
    145,
    '决胜发球',
    '羽毛球队差一个双打队员，裁判席也在招募。',
    '上场搭档',
    -20,
    3,
    '记录比分',
    80,
    1,
  ],
  [
    'landmark-016',
    '西田径场',
    119,
    327,
    'track',
    0,
    '追上最后一棒',
    '隔壁学院在弯道反超了半步。',
    '冲刺交棒',
    35,
    2,
    '借车去取水',
    25,
    0,
    1,
  ],
  [
    'wing-046',
    '田家炳艺术楼',
    108,
    159,
    'art',
    185,
    '画框外的秋天',
    '画室收到了两张委托，天黑前只够完成一幅。',
    '画校园油画',
    -45,
    4,
    '接海报单',
    120,
    0,
  ],
  [
    'wing-092',
    '化学楼',
    310,
    108,
    'lab',
    175,
    '溶液变成了蓝色',
    '科普日的小观众围住了展台，想看颜色背后的秘密。',
    '讲解指示剂',
    -25,
    3,
    '给展台摄影',
    85,
    1,
  ],
  [
    'wing-095',
    '生地楼',
    513,
    105,
    'lab',
    155,
    '走失的叶片',
    '标本盒里有一片没贴标签的银杏叶。',
    '做叶脉拓印',
    -10,
    3,
    '带队认树',
    105,
    0,
  ],
  [
    'landmark-022',
    '科技楼',
    503,
    259,
    'glass',
    210,
    '小车跑偏了',
    '巡线车在最后一个弯道冲进了草坪，路演还有十分钟。',
    '重写转弯程序',
    -65,
    4,
    '修好备用车',
    50,
    0,
    1,
  ],
  [
    'landmark-020',
    '京师学堂',
    487,
    400,
    'hall',
    185,
    '校友的旧照片',
    '老校友拿着一张泛黄的毕业照，正在找当年合影的位置。',
    '陪他复拍',
    0,
    2,
    '接活动跟拍',
    115,
    0,
  ],
  [
    'wing-064',
    '教七楼',
    667,
    328,
    'red',
    160,
    '辩论赛临时换人',
    '正方三辩堵在路上，主持人朝你晃了晃话筒。',
    '上场反驳',
    -20,
    3,
    '做计时员',
    70,
    1,
  ],
  [
    'landmark-001',
    '主楼与图书馆',
    815,
    201,
    'library',
    220,
    '书缝里的借书卡',
    '卡片背面是半首旧诗，落款只剩一个“秋”字。',
    '查馆藏续诗',
    -50,
    4,
    '做整理志愿者',
    90,
    1,
  ],
  [
    'landmark-010',
    '教四楼',
    985,
    313,
    'glass',
    150,
    '课前小测',
    '投影上写着：掷两枚普通骰子，点数之和最常见的是多少？',
    '选 7',
    65,
    2,
    '整理错题',
    0,
    1,
    1,
  ],
  [
    'landmark-012',
    '教三楼',
    974,
    462,
    'red',
    165,
    '外语角的来客',
    '交换生想学一句地道的北京话，你能教会他吗？',
    '排一段小品',
    -25,
    3,
    '带路去食堂',
    95,
    0,
  ],
  [
    'landmark-008',
    '教二楼',
    965,
    600,
    'red',
    135,
    '黑板上的数列',
    '粉笔停在了 1、1、2、3、5 之后。下一个数字藏在前两项里。',
    '写下 8',
    55,
    2,
    '帮忙录课',
    115,
    0,
  ],
  [
    'landmark-007',
    '教十楼',
    717,
    515,
    'glass',
    180,
    '纸桥承重赛',
    '一张纸、两摞书，谁的桥能托起最多硬币？',
    '折成瓦楞',
    -40,
    4,
    '借车搬书',
    15,
    0,
    1,
  ],
  [
    'landmark-011',
    '教九楼',
    586,
    528,
    'red',
    145,
    '消失的结尾',
    '文学课的最后一页被风卷走了，全班在等一个新结局。',
    '即兴朗读',
    0,
    2,
    '印制班刊',
    115,
    0,
  ],
]
export const sites = rows.map(([id, name, x, y, kind, cost, title, story, a, m, s, b, n, t, bike]) => ({
  id,
  name,
  x,
  y,
  kind,
  cost,
  title,
  story,
  options: [
    { label: a, cash: m, star: s },
    { label: b, cash: n, star: t, bike: bike || 0 },
  ],
}))
export const colors = ['#e5513d', '#3278c4', '#8552b3', '#078b72']
export const names = ['小满', '阿柚', '木木', '星野']
export function player(name, bot = false) {
  return { name, bot, pos: 0, cash: 560, star: 0, bike: 1 }
}
const int = (v, lo, hi) => Number.isSafeInteger(v) && v >= lo && v <= hi
const validPlayer = (p) =>
  p &&
  typeof p.name === 'string' &&
  p.name.length <= 12 &&
  typeof p.bot === 'boolean' &&
  int(p.pos, 0, sites.length - 1) &&
  int(p.cash, 0, 100000) &&
  int(p.star, 0, 1000) &&
  int(p.bike, 0, 3)
// Every WebRTC peer is remote input. Validate numbers and indices before rendering.
export function validState(m) {
  if (
    !m ||
    !Array.isArray(m.roster) ||
    !int(m.roster.length, 1, 4) ||
    !m.roster.every(validPlayer) ||
    !int(m.my, 0, m.roster.length - 1) ||
    ![6, 12, 20].includes(m.rounds)
  )
    return false
  const g = m.g,
    n = m.roster.length
  if (g === null) return true
  if (
    !g ||
    !Array.isArray(g.players) ||
    g.players.length !== n ||
    !g.players.every(validPlayer) ||
    !int(g.turn, 0, n - 1) ||
    !int(g.seq, 0, 3 * n * m.rounds) ||
    g.limit !== m.rounds ||
    !int(g.round, 1, g.limit) ||
    !int(g.die, 0, 6) ||
    !['roll', 'story', 'club', 'end'].includes(g.phase) ||
    !Array.isArray(g.log) ||
    g.log.length > 12 ||
    !g.log.every((s) => typeof s === 'string' && s.length <= 150) ||
    !g.clubs ||
    typeof g.clubs !== 'object' ||
    Array.isArray(g.clubs)
  )
    return false
  if (
    g.move &&
    (!int(g.move.seq, 1, g.seq) ||
      !int(g.move.i, 0, n - 1) ||
      !int(g.move.steps, 1, 8) ||
      !int(g.move.from, 0, sites.length - 1))
  )
    return false
  return Object.entries(g.clubs).every(
    ([key, c]) =>
      String(+key) === key &&
      int(+key, 0, sites.length - 1) &&
      c &&
      int(c.owner, 0, n - 1) &&
      int(c.level, 1, 2),
  )
}
export function game(players, limit = 12) {
  return {
    players: players.map((p) => player(p.name, p.bot)),
    turn: 0,
    round: 1,
    limit,
    seq: 0,
    phase: 'roll',
    clubs: {},
    log: ['迎新日 · 从京师广场出发'],
    die: 0,
  }
}
export const price = (site, level = 0) => (level ? Math.round(site.cost * 0.6) : site.cost)
export const rent = (site, level) => Math.round(site.cost * 0.42) * level
export function score(g, i) {
  const p = g.players[i]
  return (
    p.cash +
    35 * p.star +
    Object.entries(g.clubs).reduce(
      (sum, [k, c]) =>
        sum + (c.owner === i ? sites[k].cost + (c.level === 2 ? price(sites[k], 1) : 0) : 0),
      0,
    )
  )
}
export function options(g) {
  const p = g.players[g.turn],
    s = sites[p.pos],
    c = g.clubs[p.pos]
  if (g.phase === 'roll')
    return [
      { label: '掷骰子', key: 'roll' },
      ...(p.bike ? [{ label: '骑车 · 多走 2 格', key: 'bike' }] : []),
    ]
  if (g.phase === 'story')
    return s.options.map((o, i) => ({ ...o, key: 'story' + i, disabled: p.cash + o.cash < 0 }))
  if (g.phase === 'club') {
    const cost = price(s, c?.level)
    return [
      { label: c ? '扩建社团' : '创办社团', key: 'build', cash: -cost, disabled: p.cash < cost },
      { key: 'pass', label: '保留经费' },
    ]
  }
  return []
}
function add(g, line) {
  g.log.unshift(line)
  g.log.length = Math.min(12, g.log.length)
}
function next(g) {
  g.turn = (g.turn + 1) % g.players.length
  if (g.turn === 0 && g.round === g.limit) {
    g.phase = 'end'
    return
  }
  if (g.turn === 0) g.round++
  g.phase = 'roll'
}
export function play(g, i, seq, key, random = Math.random) {
  if (i !== g.turn || seq !== g.seq) return false
  const o = options(g).find((v) => v.key === key)
  if (!o || o.disabled) return false
  const p = g.players[i]
  g.seq++
  if (g.phase === 'roll') {
    g.die = 1 + Math.floor(random() * 6)
    const boost = key === 'bike' ? 2 : 0
    if (boost) p.bike--
    g.move = { seq: g.seq, from: p.pos, i, steps: g.die + boost }
    p.pos += g.move.steps
    if (p.pos >= sites.length) {
      p.pos -= sites.length
      p.cash += 180
      add(g, p.name + ' 绕校一圈，经费 +180')
    }
    const site = sites[p.pos],
      c = g.clubs[p.pos]
    let message = p.name + ' 掷出 ' + g.die + (boost ? ' + 2' : '') + ' · ' + site.name
    if (c && c.owner !== i) {
      const fee = Math.min(rent(site, c.level), p.cash)
      p.cash -= fee
      g.players[c.owner].cash += fee
      message += '，付给 ' + g.players[c.owner].name + ' ' + fee
    }
    add(g, message)
    g.phase = 'story'
  } else if (g.phase === 'story') {
    p.cash += o.cash
    p.star += o.star
    p.bike = Math.min(3, p.bike + (o.bike || 0))
    add(g, p.name + ' · ' + o.label + ' ' + effect(o))
    const c = g.clubs[p.pos],
      s = sites[p.pos]
    if (s.cost && (!c || (c.owner === i && c.level < 2)) && p.cash >= price(s, c?.level))
      g.phase = 'club'
    else next(g)
  } else {
    if (key === 'build') {
      p.cash += o.cash
      g.clubs[p.pos] = { owner: i, level: g.clubs[p.pos] ? 2 : 1 }
      add(g, p.name + ' 在' + sites[p.pos].name + o.label)
    }
    next(g)
  }
  return true
}
export function effect(o) {
  return [
    o.cash ? (o.cash > 0 ? '+' : '') + o.cash + ' 经费' : '',
    o.star ? '+' + o.star + ' 学分' : '',
    o.bike ? '+1 单车' : '',
  ]
    .filter(Boolean)
    .join(' · ')
}
export function auto(g) {
  const choices = options(g).filter((o) => !o.disabled),
    p = g.players[g.turn]
  if (g.phase === 'roll') return choices.at(-1)?.key
  if (g.phase === 'club') return choices[p.cash < 210 && g.round < g.limit ? 1 : 0]?.key
  return choices.sort(
    (a, b) => (b.star - a.star) * 35 + b.cash - a.cash + ((b.bike || 0) - (a.bike || 0)) * 30,
  )[0]?.key
}
