// World coordinates are metres east and north of the plaza centre.
export const types = [
  {
    name: '执盾',
    role: '近卫',
    cost: 8,
    color: '#71ebdd',
    range: 13,
    hit: 21,
    delay: 0.87,
    info: '拦截两只墨影，重击近处目标',
  },
  {
    name: '飞弦',
    role: '射手',
    cost: 12,
    color: '#ffd380',
    range: 32,
    hit: 23,
    delay: 0.68,
    info: '优先射击最接近主楼的目标',
  },
  {
    name: '霜序',
    role: '术师',
    cost: 14,
    color: '#b5b4ff',
    range: 27,
    hit: 13,
    delay: 1.5,
    info: '范围攻击，减速 55% 持续 2 秒',
  },
];
export const slots = [
  [-33, 65],
  [33, 65],
  [-33, 28],
  [33, 28],
  [-16, 57],
  [16, 57],
  [-17, 26],
  [17, 26],
  [-47, 48],
  [47, 48],
];
export const waveTimes = [0, 24, 49, 75];
const waves = [
  ['w', 'w', 'e', 'w', 'e', 'e'],
  ['e', 'W', 'e', 'w', 'E', 'w', 'e', 'W', 'e'],
  ['w', 'e', 'W', 'E', 'w', 'e', 'w', 'e', 'W', 'E'],
  ['e', 'w', 'E', 'W', 'e', 'B', 'w', 'e', 'W', 'E', 'w', 'e'],
];
const events = waves.flatMap((row, i) =>
  row.map((code, j) => [waveTimes[i] + j * [3, 2.25, 1.95, 1.85][i], code, i]),
);
export const total = events.length;
export const lane = 33,
  cross = 43,
  turn = 77,
  end = 88,
  start = -5;
export function fresh() {
  return {
    mode: 'ready',
    time: 0,
    life: 5,
    points: 22,
    charge: 30,
    gate: false,
    students: false,
    freeze: 0,
    wave: 1,
    spawn: 0,
    kills: 0,
    units: [],
    mobs: [],
    fx: [],
    serial: 0,
  };
}
export function place(s, index, type) {
  const t = types[type];
  if (
    !t ||
    !slots[index] ||
    s.points < t.cost ||
    s.units.some((u) => u.index === index) ||
    index < 4 !== (type === 0)
  )
    return false;
  s.points -= t.cost;
  const [x, y] = slots[index];
  s.units.push({ index, type, x, y, cd: 0, level: 1, spent: t.cost });
  return true;
}
export function upgrade(s, u) {
  const cost = types[u.type].cost;
  if (u.level !== 1 || s.points < cost) return false;
  s.points -= cost;
  u.spent += cost;
  u.level++;
  return true;
}
export function remove(s, u) {
  s.points += Math.floor(u.spent * (s.mode === 'ready' ? 1 : 0.65));
  s.units = s.units.filter((v) => v !== u);
}
export function ring(s) {
  if (s.mode !== 'run' || s.charge < 100) return false;
  s.freeze = 5;
  s.charge = 0;
  s.fx.push({ kind: 'bell', x: -44, y: 12, life: 1.6, max: 1.6 });
  return true;
}
function spawn(s, code, i) {
  const boss = code === 'B',
    heavy = code === code.toUpperCase(),
    hp = boss ? 1230 : heavy ? 230 + i * 42 : 65 + i * 26;
  s.mobs.push({
    id: ++s.serial,
    x: code.toLowerCase() === 'w' ? -lane : lane,
    y: start,
    leg: 0,
    hp,
    max: hp,
    speed: boss ? 4.6 : heavy ? 5.7 : 8.6 + i * 0.92,
    heavy,
    boss,
    slow: 0,
    flash: 0,
  });
}
function advance(m, d, gate) {
  // Commit to the diversion only at the intersection. No mid-route teleporting.
  while (d > 0 && m.leg < 5) {
    const leg = m.leg,
      goal = [cross, -lane, turn, 0, end][leg],
      axis = leg % 2 ? 'x' : 'y',
      delta = goal - m[axis];
    if (Math.abs(delta) > d) {
      m[axis] += Math.sign(delta) * d;
      return;
    }
    m[axis] = goal;
    d -= Math.abs(delta);
    m.leg++;
    if (leg === 0 && (m.x < 0 || !gate)) m.leg = 2;
  }
}
export function tick(s, dt, notify = () => {}) {
  if (s.mode !== 'run') return;
  const before = s.time;
  s.time += dt;
  s.points += dt * 0.48;
  s.freeze = Math.max(0, s.freeze - dt);
  s.fx = s.fx.filter((f) => (f.life -= dt) > 0);
  if (before < 42 && s.time >= 42) notify('下课倒计时 7 秒 · 请补防东路');
  if (before < 49 && s.time >= 49) {
    s.gate = false;
    s.students = true;
    notify('下课让行 · 东路恢复直行');
  }
  if (before < 69 && s.time >= 69) {
    s.students = false;
    notify('学生已通过 · 可重新设障');
  }
  if (before < 75 && s.time >= 75) notify('最终波 · 巨型墨影从东路来袭');
  while (s.spawn < total && events[s.spawn][0] <= s.time) {
    const [, code, i] = events[s.spawn++];
    s.wave = i + 1;
    spawn(s, code, i);
  }
  const live = s.mobs.sort(
    (a, b) =>
      b.leg - a.leg ||
      (a.leg === 3 ? Math.abs(a.x) - Math.abs(b.x) : a.leg === 1 ? a.x - b.x : b.y - a.y),
  );
  const blocks = new Map();
  for (const m of live) {
    m.slow = Math.max(0, m.slow - dt);
    m.flash = Math.max(0, m.flash - dt);
    const guard = s.units.find(
      (u) =>
        u.type === 0 &&
        u.x === m.x &&
        u.y - m.y >= 0 &&
        u.y - m.y <= 5 &&
        (blocks.get(u) || 0) < u.level + 1,
    );
    if (guard) blocks.set(guard, (blocks.get(guard) || 0) + 1);
    m.blocked = !!guard;
    if (!s.freeze)
      advance(m, m.speed * dt * (m.slow ? 0.45 : 1) * (guard ? (m.boss ? 0.55 : 0) : 1), s.gate);
    if (m.leg === 5) {
      m.hp = 0;
      s.life = Math.max(0, s.life - (m.boss ? 5 : 1));
      notify(m.boss ? '巨型墨影突破防线' : '防线被突破 · 耐久 −1');
      if (!s.life) {
        s.mode = 'lost';
        return;
      }
    }
  }
  for (const u of s.units) {
    if ((u.cd -= dt) > 0) continue;
    const t = types[u.type],
      target = live.find((m) => m.hp > 0 && Math.hypot(u.x - m.x, u.y - m.y) <= t.range);
    if (!target) continue;
    u.cd = t.delay;
    s.fx.push({ kind: 'hit', u, x: target.x, y: target.y, life: 0.23, max: 0.23 });
    for (const m of live) {
      if (
        m.hp <= 0 ||
        (m !== target && (u.type !== 2 || Math.hypot(target.x - m.x, target.y - m.y) > 11))
      )
        continue;
      m.hp -= t.hit * (u.level === 2 ? 1.8 : 1);
      m.flash = 0.12;
      if (u.type === 2) m.slow = 2;
      if (m.hp <= 0) {
        s.kills++;
        s.charge = Math.min(100, s.charge + 9);
        s.points += 0.85;
        s.fx.push({ kind: 'burst', x: m.x, y: m.y, life: 0.42, max: 0.42 });
      }
    }
  }
  s.mobs = live.filter((m) => m.hp > 0);
  if (s.spawn === total && !s.mobs.length) s.mode = 'won';
}
