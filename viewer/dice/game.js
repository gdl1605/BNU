import { sites, isDorm, dormIndices, findSite, cards } from './board.js'
import { opening, facilityStatus, facilityPay } from './commissions.js'
import { validSpent, talentOptions, damaged, skillLine } from './talents.js'
import { circuit, maxTaps } from './pipes.js'
import { bookVenue, venues, venueFee, stipend } from './practice.js'
import { lessonFor, diceCount, acceptsPick, solved } from './lessons.js'
import {
  assets,
  holdings,
  connectionBonus,
  operations,
  applyOperation,
  repairPrice,
  dues,
  settleRound,
} from './dorms.js'
export { sites, cards, findSite, isDorm, dormIndices } from './board.js'
export { assets, holdings, connectionBonus, dues } from './dorms.js'

export const version = 5
export const colors = ['#c64932', '#2466a9', '#8551a3', '#067457']
export const names = ['小满', '阿柚', '木木', '星野']
export const mascots = ['橘猫', '蓝鹊', '雪兔', '棕熊']
export const periods = [6, 12, 20]
export const score = (g, i) => g.players[i].cash + 35 * g.players[i].star + assets(g, i)
export const cardKeys = Object.keys(cards)
export function player(name, bot = false, skin = 0) {
  return {
    name,
    bot,
    skin,
    pos: 0,
    cash: 780,
    star: 0,
    bike: 1,
    ticket: 1,
    bus: 1,
    waiver: 0,
    repair: 0,
    stamps: [],
    spent: [],
    distance: 0,
    collected: 0,
    quest: -1,
    ride: false,
    stories: 0,
    nights: 0,
    purchases: 0,
  }
}
export function freeSkin(players, preferred) {
  const free = [0, 1, 2, 3].filter((i) => players.every((p) => p.skin !== i))
  return free.includes(preferred) ? preferred : free[0]
}
export function game(players, limit = 12) {
  if (!periods.includes(limit) || players.length < 2 || players.length > 4)
    throw Error('请选择 2–4 位玩家和有效轮数')
  const seats = []
  for (const p of players) seats.push(player(p.name, p.bot, freeSkin(seats, p.skin)))
  return {
    version,
    work: null,
    booked: [],
    match: Math.floor(Math.random() * 2147483647),
    players: seats,
    turn: 0,
    round: 1,
    limit,
    seq: 0,
    phase: 'roll',
    log: ['新学期 · 从京师广场出发'],
    dorms: {},
    conditions: sites.map((s) => s.condition ?? 0),
    visits: sites.map(() => 0),
    die: 0,
    mode: 'roll',
    move: null,
    variant: 0,
    picks: [],
    memoryShown: false,
    managed: false,
    meet: null,
    result: null,
  }
}
const int = (v, lo, hi) => Number.isSafeInteger(v) && v >= lo && v <= hi
const index = (i) => int(i, 0, sites.length - 1)
const validPlayer = (p) =>
  p &&
  typeof p.name === 'string' &&
  p.name.length > 0 &&
  p.name.length <= 12 &&
  typeof p.bot === 'boolean' &&
  int(p.skin, 0, 3) &&
  index(p.pos) &&
  int(p.cash, 0, 100000) &&
  int(p.star, 0, 1000) &&
  cardKeys.every((k) => int(p[k], 0, 3)) &&
  int(p.distance, 0, 200) &&
  int(p.collected, 0, 100000) &&
  int(p.stories, 0, 20) &&
  int(p.nights, 0, 20) &&
  int(p.purchases, 0, 20) &&
  typeof p.ride === 'boolean' &&
  (p.quest === -1 ? !p.ride : index(p.quest) && !!sites[p.quest].follow) &&
  Array.isArray(p.stamps) &&
  p.stamps.length <= sites.length &&
  new Set(p.stamps).size === p.stamps.length &&
  p.stamps.every((k) => index(k) && !isDorm(k)) &&
  validSpent(p)
const phases = [
  'roll',
  'route',
  'meet',
  'meetReport',
  'lesson',
  'report',
  'estate',
  'manage',
  'repair',
  'rent',
  'end',
]
const moves = ['roll', 'bike', 'ticket', 'bus', 'quest', 'visit']
// Verify all peer and saved data that can reach the UI. Names and log entries are
// also escaped at the rendering boundary. The host accepts no state from a guest.
export function validState(m) {
  if (
    !m ||
    !Array.isArray(m.roster) ||
    !int(m.roster.length, 1, 4) ||
    !m.roster.every(validPlayer) ||
    !int(m.my, 0, m.roster.length - 1) ||
    !periods.includes(m.rounds)
  )
    return false
  const g = m.g,
    n = m.roster.length
  if (g === null) return true
  if (
    !g ||
    n < 2 ||
    g.version !== version ||
    !Array.isArray(g.booked) ||
    g.booked.length > n ||
    new Set(g.booked).size !== g.booked.length ||
    !g.booked.every((i) => index(i) && isDorm(i)) ||
    !int(g.match, 0, 2147483647) ||
    !Array.isArray(g.players) ||
    g.players.length !== n ||
    !g.players.every(validPlayer) ||
    new Set(g.players.map((p) => p.skin)).size !== n ||
    !int(g.turn, 0, n - 1) ||
    !int(g.seq, 0, 1000000) ||
    g.limit !== m.rounds ||
    !int(g.round, 1, g.limit) ||
    !int(g.die, 0, 6) ||
    !moves.includes(g.mode) ||
    !int(g.variant, 0, 65535) ||
    !Array.isArray(g.picks) ||
    g.picks.length > 6 ||
    !phases.includes(g.phase) ||
    typeof g.managed !== 'boolean' ||
    typeof g.memoryShown !== 'boolean' ||
    !Array.isArray(g.log) ||
    g.log.length > 24 ||
    !g.log.every((s) => typeof s === 'string' && s.length <= 200) ||
    !g.dorms ||
    typeof g.dorms !== 'object' ||
    Array.isArray(g.dorms) ||
    !Array.isArray(g.visits) ||
    g.visits.length !== sites.length ||
    !g.visits.every((v) => int(v, 0, 80)) ||
    !Array.isArray(g.conditions) ||
    g.conditions.length !== sites.length ||
    !g.conditions.every((v) => int(v, 0, 3))
  )
    return false
  if (
    g.move &&
    (!int(g.move.seq, 1, g.seq) ||
      !int(g.move.i, 0, n - 1) ||
      !int(g.move.steps, 0, 8) ||
      !index(g.move.from) ||
      !index(g.move.to) ||
      ![-1, 0, 1].includes(g.move.dir) ||
      !moves.includes(g.move.mode))
  )
    return false
  if (
    !Object.entries(g.dorms).every(
      ([key, b]) =>
        String(+key) === key &&
        index(+key) &&
        isDorm(+key) &&
        b &&
        int(b.owner, 0, n - 1) &&
        int(b.level, 1, 3) &&
        int(b.condition, 0, 3),
    )
  )
    return false
  const pos = g.players[g.turn].pos,
    b = g.dorms[pos]
  if (
    g.legacyDice != null &&
    (g.legacyDice !== true ||
      sites[pos].id !== 'landmark-010' ||
      !['lesson', 'report'].includes(g.phase))
  )
    return false
  if (g.phase === 'route' && (!g.die || !['roll', 'bike', 'ticket'].includes(g.mode))) return false
  if (g.phase === 'estate' && (!isDorm(pos) || b)) return false
  if (g.phase === 'manage' && b?.owner !== g.turn) return false
  if (g.phase === 'repair') {
    const w = g.work
    if (
      !w ||
      !index(w.i) ||
      !isDorm(w.i) ||
      g.dorms[w.i]?.owner !== g.turn ||
      g.dorms[w.i].condition === 3 ||
      !['roll', 'manage'].includes(w.back) ||
      (w.back === 'manage' ? w.i !== pos : g.managed) ||
      !Array.isArray(w.taps) ||
      w.taps.length > maxTaps ||
      !w.taps.every((k) => int(k, 0, 8))
    )
      return false
  } else if (g.work != null) return false
  if (g.phase === 'rent' && (!b || b.owner === g.turn)) return false
  if (g.phase === 'meet' || g.phase === 'meetReport') {
    const e = g.meet
    if (
      !e ||
      !int(e.other, 0, n - 1) ||
      e.other === g.turn ||
      g.players[e.other].pos !== pos ||
      !int(e.a, 0, 6) ||
      !int(e.b, 0, 6) ||
      !int(e.delta, -60, 60) ||
      !['team', 'duel', ''].includes(e.choice)
    )
      return false
  }
  if (g.phase === 'lesson' || g.phase === 'report') {
    const q = currentLesson(g)
    if (!q || g.picks.some((p, i) => !acceptsPick(q, g.picks.slice(0, i), p))) return false
    if (g.phase === 'report') {
      const r = g.result
      if (r?.venue) {
        const v = r.venue,
          lot = g.dorms[v.i]
        if (
          !r.pass ||
          !index(v.i) ||
          !isDorm(v.i) ||
          !lot ||
          lot.owner === g.turn ||
          !g.booked.includes(v.i) ||
          lot.condition > 2 ||
          !int(v.rent, 1, 200) ||
          !active(g).nights
        )
          return false
      }
      if (
        !r ||
        typeof r.pass !== 'boolean' ||
        typeof r.chain !== 'boolean' ||
        typeof r.first !== 'boolean' ||
        !int(r.cash, 0, 1000) ||
        !int(r.star, 0, 6) ||
        !Array.isArray(r.cards) ||
        r.cards.length > 3 ||
        !r.cards.every((k) => cardKeys.includes(k)) ||
        r.pass !== solved(q, g.picks) ||
        g.picks.length !== q.solution.length
      )
        return false
    }
  } else if (g.picks.length) return false
  return true
}

export const active = (g) => g.players[g.turn]
export const currentLesson = (g) =>
  g.legacyDice ? diceCount(g.variant) : lessonFor(sites[active(g).pos].id, g.variant)
export const destination = (p) => (p.quest < 0 ? -1 : findSite(sites[p.quest].follow))
export const steps = (g) => g.die + (g.mode === 'bike' ? 2 : 0)
export const offset = (from, delta) => (from + delta + sites.length) % sites.length
export function routeTo(g, delta) {
  const i = offset(active(g).pos, delta),
    b = g.dorms[i]
  return {
    index: i,
    site: sites[i],
    fee: b && b.owner !== g.turn ? dues(g, i) : 0,
    owner: b?.owner,
    meet: g.players.findIndex((p, j) => j !== g.turn && p.pos === i),
  }
}
export const festival = (g) =>
  [
    { title: '新生报到', text: '购入首栋宿舍，返 40 经费。' },
    { title: '运动会', text: '体育馆和西田径场获胜额外 +80。' },
    { title: '开放课堂', text: '完成教学楼挑战额外 +50。' },
    { title: '修缮周', text: '修缮宿舍返还一半费用。' },
  ][Math.floor((g.round - 1) / 3) % 4]
function offerPrice(g, i, who = g.turn) {
  const discount = festival(g).title === '新生报到' && g.players[who].purchases === 0 ? 40 : 0
  return sites[i].cost - discount
}
export const purchaseCost = offerPrice
export function bonusAt(g, i) {
  const phase = festival(g).title
  if (phase === '运动会' && ['gym', 'track'].includes(sites[i].kind)) return 80
  if (phase === '开放课堂' && sites[i].name.startsWith('教')) return 50
  return 0
}
export function options(g) {
  return [...standardOptions(g), ...talentOptions(g)]
}
function standardOptions(g) {
  const p = active(g),
    s = sites[p.pos]
  switch (g.phase) {
    case 'roll':
      return [
        { label: '掷骰子', key: 'roll' },
        ...(p.bike ? [{ label: '骑车 +2', key: 'bike' }] : []),
        ...(p.ticket
          ? Array.from({ length: 6 }, (_, i) => ({ key: 'step' + (i + 1), label: i + 1 + ' 步' }))
          : []),
        ...(p.bus
          ? sites.flatMap((site, i) => (i === p.pos ? [] : [{ label: site.name, key: 'bus' + i }]))
          : []),
        ...(p.ride ? [{ key: 'quest', label: '任务专车 · ' + sites[destination(p)].name }] : []),
        ...(g.managed ? [] : holdings(g, g.turn).flatMap((i) => operations(g, i))),
      ]
    case 'route':
      return [
        { key: 'forward', label: '顺行' },
        { key: 'reverse', label: '逆行' },
      ]
    case 'meet':
      return [
        { key: 'team', label: '组队打卡' },
        { key: 'duel', label: '掷骰对决' },
      ]
    case 'meetReport':
      return [{ key: 'arrive', label: '进入' + s.name }]
    case 'estate': {
      const cost = offerPrice(g, p.pos)
      return [
        { key: 'buy', label: '购买' + s.name, cash: -cost, disabled: p.cash < cost },
        { key: 'pass', label: '做一次楼层值班', cash: 36 },
      ]
    }
    case 'manage':
      return [...operations(g, p.pos), { key: 'done', label: '结束回合' }]
    case 'repair': {
      const { left, lit } = circuit(g)
      if (lit) return [{ key: 'restore', label: '免费修至完好', icon: 'repair' }]
      const cost = repairPrice(g, g.work.i)
      return [
        ...(left ? Array.from({ length: 9 }, (_, i) => ({ key: 'rotate' + i, label: '旋转' })) : []),
        { key: 'outsource', label: '请后勤修好', cash: -cost, disabled: p.cash < cost },
        { key: 'abandon', label: '暂不修缮' },
      ]
    }
    case 'rent': {
      const fee = dues(g, p.pos)
      return [
        { key: 'pay', label: fee ? '支付租金' : '停租中 · 免费经过', cash: -Math.min(fee, p.cash) },
        ...(p.waiver && fee ? [{ key: 'waive', label: '使用免租券' }] : []),
      ]
    }
    case 'lesson': {
      const q = currentLesson(g)
      const skip = { key: 'skip', label: '这次旁听' }
      if (q.kind === 'timing') {
        return [...Array.from({ length: 101 }, (_, i) => ({ label: q.verb, key: 'hit' + i })), skip]
      }
      if (q.kind === 'memory' && !g.memoryShown) return [{ key: 'remember', label: '记住了' }, skip]
      return [
        ...q.choices.map((label, i) => ({
          label,
          key: 'pick' + i,
          disabled: !acceptsPick(q, g.picks, i),
        })),
        ...(q.kind === 'dice'
          ? g.picks.map((k) => ({ key: 'unpick' + k, label: '取消' + q.choices[k] }))
          : []),
        { label: '撤销', key: 'undo', disabled: !g.picks.length },
        { label: '提交', key: 'submit', disabled: g.picks.length !== q.solution.length },
        skip,
      ]
    }
    case 'report':
      return [
        { key: 'continue', label: '结束回合' },
        ...venues(g).map((i) => ({ key: 'book' + i, label: sites[i].name })),
      ]
    default:
      return []
  }
}

function add(g, line) {
  g.log.unshift(line)
  g.log.length = Math.min(24, g.log.length)
}
function finish(g) {
  delete g.legacyDice
  g.picks = []
  g.result = null
  g.meet = null
  g.memoryShown = false
  g.managed = false
  g.turn = (g.turn + 1) % g.players.length
  if (g.turn === 0) {
    settleRound(g, add)
    if (g.round === g.limit) {
      g.phase = 'end'
      return
    }
    g.round++
    g.booked = []
    if (g.round % 3 === 1) add(g, festival(g).title + ' · ' + festival(g).text)
  }
  g.phase = 'roll'
}
function arrive(g) {
  const p = active(g),
    i = p.pos,
    b = g.dorms[i],
    s = sites[i]
  g.meet = null
  if (isDorm(i)) {
    g.phase = !b ? 'estate' : b.owner === g.turn ? 'manage' : 'rent'
    add(
      g,
      s.name +
        ' · ' +
        (!b
          ? '宿舍挂牌出售'
          : b.owner === g.turn
            ? '回到自己的宿舍'
            : b.condition
              ? '来访收租'
              : '维修停租'),
    )
  } else {
    g.variant = ((g.match % 64000) + i * 19 + g.visits[i]++) % 65536
    g.phase = 'lesson'
    add(g, '特殊触发 · ' + s.name + '「' + currentLesson(g).title + '」')
  }
}
function move(g, to, dir, partner = null) {
  const p = active(g),
    from = p.pos,
    count = dir ? steps(g) : 0
  g.move = { seq: g.seq, from, to, i: g.turn, steps: count, mode: g.mode, dir }
  p.pos = to
  if (Math.floor((p.distance + count) / sites.length) > Math.floor(p.distance / sites.length)) {
    p.cash += 180
    add(g, p.name + ' 累计走完一圈，获得 180 经费')
  }
  p.distance += count
  add(g, p.name + (dir ? ' 走了 ' + count + ' 格' : ' 乘车') + ' · ' + sites[to].name)
  const other = partner ?? g.players.findIndex((v, k) => k !== g.turn && v.pos === to)
  if (other >= 0) {
    g.meet = { other, a: 0, b: 0, delta: 0, choice: '' }
    g.phase = 'meet'
  } else arrive(g)
}
function meeting(g, key, rng) {
  const e = g.meet,
    p = active(g),
    other = g.players[e.other]
  e.choice = key
  if (key === 'team') {
    e.delta = 20
    p.cash += 20
    other.cash += 20
    add(g, p.name + ' 与 ' + other.name + ' 组队打卡，各得 20 经费')
  } else {
    e.a = 1 + Math.floor(rng() * 6)
    e.b = 1 + Math.floor(rng() * 6)
    e.delta = e.a === e.b ? 0 : e.a > e.b ? Math.min(60, other.cash) : -Math.min(60, p.cash)
    p.cash += e.delta
    other.cash -= e.delta
    add(
      g,
      p.name +
        ' 与 ' +
        other.name +
        ' 比点 ' +
        e.a +
        ' 比 ' +
        e.b +
        ' · ' +
        (e.delta > 0 ? '+' : '') +
        e.delta +
        ' 经费',
    )
  }
  g.phase = 'meetReport'
}
function grade(g) {
  const q = currentLesson(g),
    p = active(g),
    s = sites[p.pos],
    pass = solved(q, g.picks)
  const first = pass && !p.stamps.includes(p.pos),
    chain = pass && p.pos === destination(p)
  const reward = {
    pass,
    first,
    chain,
    cash: pass ? 42 + bonusAt(g, p.pos) + (chain ? 90 : 0) : 0,
    star: pass ? 2 : 1,
    cards: [],
  }
  function grant(k) {
    if (p[k] < 3) {
      p[k]++
      reward.cards.push(k)
    } else reward.cash += 25
  }
  if (pass) {
    grant(s.card)
    if (first) {
      p.stamps.push(p.pos)
      const unlocked = opening(g, g.turn, p.pos)
      if (unlocked) add(g, unlocked)
      if (p.stamps.length % 3 === 0) grant('ticket')
    }
    if (chain) {
      p.stories++
      p.quest = -1
      p.ride = false
      grant('repair')
      add(g, '跨楼任务完成 · ' + p.name + ' 额外获得 90 经费和维修奖励')
    } else if (p.quest === -1 && s.follow) {
      p.quest = p.pos
      p.ride = true
      add(g, '新线索 · ' + s.quest)
    }
  }
  p.cash += reward.cash
  p.star += reward.star
  add(g, p.name + ' · ' + q.title + (pass ? '成功' : '练习') + '，' + effect(reward))
  g.result = reward
  g.phase = 'report'
}
function repair(g, key) {
  if (key.startsWith('rotate')) {
    g.work.taps.push(+key.slice(6))
    return
  }
  const { i, back } = g.work
  g.phase = back
  g.work = null
  if (key === 'outsource') {
    operate(
      g,
      operations(g, i).find((o) => o.key === 'fix' + i),
    )
    return
  }
  const success = key === 'restore'
  if (success) g.dorms[i].condition = 3
  add(
    g,
    active(g).name +
      ' · ' +
      sites[i].name +
      (success ? ' 点亮楼灯，免费修至完好' : ' 暂缓维修，楼况不变'),
  )
  if (back === 'manage') finish(g)
  else g.managed = true
}
function operate(g, o) {
  const i = Number(o.key.match(/\d+$/)[0]),
    p = active(g)
  if (o.key.startsWith('rewire')) {
    g.work = { i, back: g.phase, taps: [] }
    g.phase = 'repair'
    add(g, p.name + ' · ' + sites[i].name + ' 后勤免单挑战')
    return
  }
  applyOperation(g, i, o)
  const refund =
    festival(g).title === '修缮周' && o.key.startsWith('fix') && o.cash ? Math.floor(-o.cash / 2) : 0
  p.cash += refund
  add(
    g,
    p.name + ' · ' + sites[i].name + ' ' + o.label + ' ' + effect(o) + (refund ? '，返 ' + refund : ''),
  )
  if (g.phase === 'manage') finish(g)
  else g.managed = true
}
function visit(g, key) {
  const p = active(g),
    i = p.pos,
    b = g.dorms[i],
    owner = g.players[b.owner]
  if (key === 'waive') {
    p.waiver--
    add(g, p.name + ' 使用免租券，省下 ' + dues(g, i) + ' 经费')
  } else {
    const rent = dues(g, i)
    const pay = key === 'debate' ? Math.ceil(rent / 2) : Math.min(p.cash, rent)
    const support = key === 'debate' ? rent - pay : 0
    p.cash -= pay
    owner.cash += pay + support
    owner.collected += pay + support
    if (pay) {
      b.condition--
      if (!b.condition) add(g, sites[i].name + ' 停租，等待房主修缮')
      add(
        g,
        p.name +
          ' 向 ' +
          owner.name +
          ' 支付 ' +
          pay +
          ' 租金' +
          (support ? '，学校补足 ' + support : ''),
      )
    }
  }
  finish(g)
}

function useTalent(g, o, rng) {
  const p = active(g),
    t = o.talent
  const line = p.name + ' 使用' + skillLine(t)
  p.spent.push(t.i)
  switch (t.key) {
    case 'adjust':
    case 'reroll': {
      const old = g.die
      // Pick uniformly from the five other faces. Neither option consumes a second bike.
      g.die = t.key === 'adjust' ? old + o.delta : 1 + ((old + Math.floor(rng() * 5)) % 6)
      add(g, line + '，骰子 ' + old + ' → ' + g.die)
      return
    }
    case 'visit': {
      const other = g.players[o.peer]
      g.mode = 'visit'
      g.die = 0
      move(g, other.pos, 0, o.peer)
      add(g, line + '，与' + other.name + '在' + sites[other.pos].name + '会合')
      return
    }
    case 'debate':
      add(g, line)
      visit(g, t.key)
      return
    case 'replay':
      p.star -= g.result.star
      g.phase = 'lesson'
      g.result = null
      g.picks = []
      g.memoryShown = false
      add(g, line + '，撤回 1 学分，重试' + sites[p.pos].name + '挑战')
      return
    case 'poem': {
      const other = g.players[o.peer]
      p.star += 2
      other.star++
      add(g, line + '，' + p.name + ' +2 学分，' + other.name + ' +1 学分')
      return
    }
    case 'bridge': {
      const lots = damaged(g)
      for (const i of lots) g.dorms[i].condition++
      add(g, line + '，' + lots.length + ' 栋宿舍耐久各 +1')
    }
  }
}

// Host-authoritative and revision-checked: clients send only a move, never a balance or score.
export function play(g, i, seq, key, rng = Math.random) {
  if (i !== g.turn || seq !== g.seq || typeof key !== 'string') return false
  const o = options(g).find((v) => v.key === key)
  if (!o || o.disabled) return false
  const p = active(g)
  g.seq++
  if (o.talent) {
    useTalent(g, o, rng)
    return true
  }
  switch (g.phase) {
    case 'roll':
      if (key.startsWith('bus') || key === 'quest') {
        const ride = key === 'quest'
        const to = ride ? destination(p) : Number(key.slice(3))
        if (ride) p.ride = false
        else p.bus--
        g.mode = ride ? 'quest' : 'bus'
        g.die = 0
        move(g, to, 0)
      } else if (key === 'roll' || key === 'bike' || key.startsWith('step')) {
        g.mode = key.startsWith('step') ? 'ticket' : key
        if (g.mode !== 'roll') p[g.mode]--
        g.die = g.mode === 'ticket' ? Number(key.slice(4)) : 1 + Math.floor(rng() * 6)
        g.phase = 'route'
      } else operate(g, o)
      break
    case 'route': {
      const dir = key === 'forward' ? 1 : -1
      move(g, offset(p.pos, steps(g) * dir), dir)
      break
    }
    case 'meet':
      meeting(g, key, rng)
      break
    case 'meetReport':
      arrive(g)
      break
    case 'estate':
      p.cash += o.cash
      if (key === 'buy') {
        p.purchases++
        g.dorms[p.pos] = { owner: g.turn, level: 1, condition: g.conditions[p.pos] }
        add(g, p.name + ' 买下' + sites[p.pos].name + '，花费 ' + -o.cash + ' 经费')
        const unlocked = opening(g, g.turn, p.pos)
        if (unlocked) add(g, unlocked)
        g.phase = 'manage'
      } else {
        add(g, p.name + ' 楼层值班，获得 36 经费')
        finish(g)
      }
      break
    case 'manage':
      if (key === 'done') finish(g)
      else operate(g, o)
      break
    case 'repair':
      repair(g, key)
      break
    case 'rent':
      visit(g, key)
      break
    case 'lesson':
      if (key === 'skip') {
        p.star++
        add(g, p.name + ' 参与旁听，获得 1 学分')
        finish(g)
      } else if (key === 'remember') g.memoryShown = true
      else if (key === 'undo') g.picks.pop()
      else if (key.startsWith('unpick')) g.picks.splice(g.picks.indexOf(Number(key.slice(6))), 1)
      else if (key === 'submit') grade(g)
      else if (key.startsWith('hit')) {
        g.picks.push(Number(key.slice(3)))
        if (g.picks.length === 3) grade(g)
      } else g.picks.push(Number(key.slice(4)))
      break
    case 'report':
      if (key.startsWith('book')) bookVenue(g, +key.slice(4), add)
      else finish(g)
      break
  }
  return true
}
export function effect(o) {
  return [
    o.cash ? (o.cash > 0 ? '+' : '') + o.cash + ' 经费' : '',
    o.star ? '+' + o.star + ' 学分' : '',
    ...(o.cards || []).map((k) => '+' + cards[k].name),
  ]
    .filter(Boolean)
    .join(' · ')
}
function routeValue(g, r) {
  const i = r.index,
    p = active(g)
  if (r.fee) return p.waiver ? 5 : -r.fee
  const f = facilityStatus(g, g.turn, i)
  const valueOfMatch = facilityPay * (g.limit - g.round + 1)
  if (!isDorm(i)) {
    if (i === destination(p)) return 220
    if (f.owned && !f.stamped) return 110 + Math.min(valueOfMatch, 100)
    return f.stamped ? 90 : 110
  }
  if (r.owner === g.turn) return g.dorms[i].condition < 3 ? 85 : 35
  if (r.owner != null || p.cash < offerPrice(g, i)) return 0
  return (
    (g.limit - g.round + 1) * 20 +
    connectionBonus(g, i, g.turn) * 2 +
    g.conditions[i] * 4 +
    (f.stamped ? valueOfMatch : 0)
  )
}
export function auto(g) {
  const p = active(g),
    choices = options(g).filter((o) => !o.disabled)
  switch (g.phase) {
    case 'roll': {
      const poem = choices
        .filter((o) => o.talent?.key === 'poem')
        .sort((a, b) => score(g, a.peer) - score(g, b.peer))[0]
      if (poem) return poem.key
      if (choices.some((o) => o.key === 'bridge')) return 'bridge'
      if (!g.managed) {
        const damaged = holdings(g, g.turn).find((i) => g.dorms[i].condition <= 1)
        const option = choices.find((o) => o.key === 'fixCard' + damaged || o.key === 'fix' + damaged)
        if (option) return option.key
      }
      if (p.ride && g.round % 2 === 0) return 'quest'
      const visit = choices
        .filter((o) => o.talent?.key === 'visit')
        .find((o) => routeValue(g, routeTo(g, g.players[o.peer].pos - p.pos)) >= 110)
      if (visit) return visit.key
      if (p.bus && g.round > 1 && g.round < g.limit) {
        const opportunity = holdings(g, g.turn)
          .map((i) => facilityStatus(g, g.turn, i))
          .find((f) => !f.stamped && f.lesson !== p.pos && g.dorms[f.dorm].condition > 0)
        if (opportunity) return 'bus' + opportunity.lesson
      }
      if (p.bus && g.round >= 3) {
        const link = dormIndices.find(
          (i) =>
            !g.dorms[i] && connectionBonus(g, i, g.turn) > 0 && p.cash >= sites[i].cost && p.pos !== i,
        )
        if (link != null && g.round + 2 < g.limit) return 'bus' + link
      }
      if (p.ticket && g.round > 2) {
        const best = [1, 2, 3, 4, 5, 6]
          .map((n) => [n, Math.max(...[1, -1].map((dir) => routeValue(g, routeTo(g, n * dir))))])
          .sort((a, b) => b[1] - a[1])[0]
        if (best[1] > 115 || g.round === g.limit) return 'step' + best[0]
      }
      return p.bike && g.round % 3 === 0 ? 'bike' : 'roll'
    }
    case 'route': {
      const pair = (n) => [routeValue(g, routeTo(g, n)), routeValue(g, routeTo(g, -n))]
      const [forward, reverse] = pair(steps(g))
      const best = Math.max(forward, reverse)
      const adjusted = choices
        .filter((o) => o.delta)
        .map((o) => ({ key: o.key, value: Math.max(...pair(steps(g) + o.delta)) }))
        .sort((a, b) => b.value - a.value)[0]
      if (adjusted && adjusted.value > best + 20) return adjusted.key
      if (best < 70 && choices.some((o) => o.key === 'reroll')) return 'reroll'
      return forward >= reverse ? 'forward' : 'reverse'
    }
    case 'meet':
      return g.round % 2 ? 'team' : 'duel'
    case 'meetReport':
      return 'arrive'
    case 'estate':
      return choices.some((o) => o.key === 'buy') && (g.round < g.limit || g.conditions[p.pos] === 3)
        ? 'buy'
        : 'pass'
    case 'manage':
      return (
        choices.find(
          (o) =>
            o.key.startsWith('fix') ||
            (o.key.startsWith('upgrade') && p.cash > 330 && g.round < g.limit),
        )?.key || 'done'
      )
    case 'rent':
      return choices.find((o) => o.key === 'waive')?.key || choices.at(-1).key
    case 'repair':
      return circuit(g).lit
        ? 'restore'
        : choices.some((o) => o.key === 'outsource')
          ? 'outsource'
          : 'abandon'
    case 'report': {
      if (choices.some((o) => o.key === 'replay')) return 'replay'
      const venue = venues(g).find((i) => stipend(g.dorms[i].level) + 35 >= venueFee(g, i))
      const keep = sites[p.pos].card
      return venue != null && (p[keep] > 1 || g.round === g.limit || !['bus', 'ticket'].includes(keep))
        ? 'book' + venue
        : 'continue'
    }
    case 'lesson': {
      const q = currentLesson(g)
      if (q.kind === 'timing') return 'hit' + (g.variant % 6 === 0 ? 1 : q.targets[g.picks.length])
      if (q.kind === 'memory' && !g.memoryShown) return 'remember'
      if (g.picks.length === q.solution.length) return 'submit'
      const correct = 'pick' + q.solution[g.picks.length]
      // Continue legally even if an absent human already selected unexpected tiles.
      const tiles = choices.filter((o) => o.key.startsWith('pick'))
      if (g.variant % 5 === 0 && g.picks.length === 0)
        return tiles.find((o) => o.key !== correct)?.key || correct
      return tiles.find((o) => o.key === correct)?.key || tiles[0]?.key || 'skip'
    }
  }
}
