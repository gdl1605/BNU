// Metres are shared by the camera and collision tests. Each 100 m leg
// ramps smoothly. After the warm-up every lap has its own quick and easy legs.
export const ZONE_METRES = 100;
const ramps = [10, 12, 14, 16, 18, 19, 20, 21];
const offsets = [0, 2.4, 4.2, -2.4];
export const stageFor = (m) => Math.max(0, Math.floor(m / ZONE_METRES));
export function targetPace(stage) {
  if (stage < 8) return ramps[stage];
  const lap = Math.floor((stage - 8) / 4);
  // Later laps still change, with a finite cap on preview speed.
  const base = 22 + 8 * (1 - Math.exp(-lap / 11)) + 1.8 * (1 - Math.exp(-lap / 78));
  return base + offsets[(stage + (lap % 3 === 2 ? 1 : 0)) % 4];
}
export const speedFactor = (stage) => targetPace(stage) / 10;
const legs = [],
  ramp = 1.5;
function extend() {
  const id = legs.length,
    prev = legs.at(-1),
    pace = targetPace(id);
  const initial = prev?.pace ?? pace,
    start = id * ZONE_METRES;
  const at = prev ? prev.at + ramp + (start - prev.end) / initial : 0;
  legs.push({
    initial,
    pace,
    start,
    at,
    accel: (pace - initial) / ramp,
    end: start + (ramp * (initial + pace)) / 2,
  });
}
extend();
function legAtTime(t) {
  while (legs.at(-1).at <= t) extend();
  let a = 0,
    b = legs.length - 1;
  while (a + 1 < b) {
    const m = (a + b) >> 1;
    if (legs[m].at <= t) a = m;
    else b = m;
  }
  return legs[a];
}
export function paceAt(t) {
  const s = legAtTime(t);
  return s.initial + s.accel * Math.min(ramp, t - s.at);
}
export function distanceAt(t) {
  const s = legAtTime(t),
    dt = t - s.at;
  return dt < ramp ? s.start + dt * (s.initial + dt * 0.5 * s.accel) : s.end + (dt - ramp) * s.pace;
}
export function timeAt(metres) {
  const id = stageFor(metres);
  while (id >= legs.length) extend();
  const s = legs[id],
    d = metres - s.start;
  if (metres >= s.end) return s.at + ramp + (metres - s.end) / s.pace;
  return s.at + (2 * d) / (s.initial + Math.sqrt(s.initial ** 2 + 2 * s.accel * d));
}
// Compress distant metres gently on narrow displays. Map both the runner
// and the fixed obstacle through the same function to avoid any position jumps.
export const pixelsPerMetre = (visible) => Math.min(18.5, visible / 38.5);
export function roadAt(m, k) {
  return k * m + (18.5 - k) * 360 * -Math.expm1(-m / 360);
}
export function scaleAt(m, k) {
  return k + (18.5 - k) * Math.exp(-m / 360);
}
function randomSource(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let x = Math.imul(seed ^ (seed >>> 15), seed | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
export const needsDuck = (e) =>
  ['low', 'flock', 'lunch'].includes(e.kind) || (e.kind === 'stamp' && e.site === 2);
export const needsTwo = (e) => e.kind === 'books' || e.kind === 'star';
const ground = (k) => ['cone', 'pair', 'rail', 'poop', 'sign'].includes(k);
export const isHazard = (e) => ground(e.kind) || ['low', 'flock', 'books'].includes(e.kind);
// Constraints refer to centre-to-centre times. Jump physics: 0.726s from
// takeoff to landing; high stacks need a second impulse and a longer approach.
export function clearance(a, b) {
  if (!a) return 0;
  const downA = needsDuck(a),
    downB = needsDuck(b);
  if (a.kind === 'stamp' && a.site === 2) return 2.06;
  if (a.kind === 'lunch') return 2.9;
  if (a.kind === 'sign' || b.kind === 'sign') return 1.14;
  if (a.kind === 'stamp' || b.kind === 'stamp') return 1.14;
  if (needsTwo(a) || needsTwo(b)) return needsTwo(a) && needsTwo(b) ? 1.37 : 1.12;
  if (a.kind === 'bell' || b.kind === 'bell') return 0.95;
  if (downA !== downB) return a.kind === 'flock' || b.kind === 'flock' ? 0.71 : 0.64;
  return downA ? 0.6 : 0.816;
}
function* specials(from, hasStamp, random) {
  // These moments get reserved before placing ordinary hazards.
  for (let lap = Math.floor(from / 400); ; lap++) {
    const base = lap * 400;
    const events = [];
    for (let i = 0; i < 4; i++) {
      const m = base + [46, 143, 246, 351][i] + Math.floor(random() * 13) - 6;
      if (lap === 0 || !hasStamp(i)) events.push({ kind: 'stamp', site: i, m });
    }
    if ([1, 3, 8].includes((lap - 1) % 9)) events.push({ kind: 'poop', m: base + 100 });
    if (lap % 5 === 1) events.push({ kind: 'lunch', m: base + 182 });
    if ([2, 4, 7].includes((lap - 1) % 9)) events.push({ kind: 'star', m: base + 188 });
    if (lap % 9 === 4) {
      const start = timeAt(base + 332);
      for (let i = 0; i < 3; i++) events.push({ kind: 'sign', site: i, m: distanceAt(start + 1.64 * i) });
    }
    for (const item of events.sort((a, b) => a.m - b.m)) {
      if (item.m >= from && item.m < base + 400 + 80) yield { ...item, at: timeAt(item.m) };
    }
  }
}
const flows = [
  ['ground', 'duck', 'ground'],
  ['duck', 'ground', 'high'],
  ['ground', 'ground', 'duck', 'ground'],
  ['high', 'duck', 'ground'],
  ['duck', 'duck', 'ground'],
  ['ground', 'high'],
  ['ground', 'duck', 'high', 'ground'],
  ['duck', 'ground', 'ground', 'high'],
  ['ground', 'ground'],
  ['high', 'ground', 'duck'],
];
// The scheduler looks ahead, keeping a landing window on both sides of special
// events. Good dodges tighten future waves; damage buys time on the next wave.
// Obstacles that are visible or already queued never move in response to input.
export function* makeCourse(seed, hasStamp = () => false, from = 0, feedback = () => 0) {
  const random = randomSource(seed),
    pick = (a) => a[Math.floor(random() * a.length)];
  const between = (lo, hi) => lo + random() * (hi - lo);
  const reserved = specials(from, hasStamp, random);
  let special = reserved.next().value;
  let step = 0,
    prev = null,
    prev2 = null,
    flow = [],
    lastFlow = null;
  let bellAt = from + between(87, 134),
    highAt = from + between(115, 160);
  let lastHigh = -100;
  // A class bell buys a quiet stretch on long runs. A reserved story always
  // takes priority. Move the break forward until a full gap is available.
  let recessAt = from === 0 ? 1090 : Infinity;
  const depart = timeAt(from);
  while (special.at < depart + 1.45) special = reserved.next().value;
  while (true) {
    const m = prev?.m ?? from;
    const stage = stageFor(m),
      beat = stage % 4;
    const load = 1 - Math.exp(-m / 1320);
    const bias = Math.max(-1, Math.min(1, feedback()));
    const tension = Math.max(
      0,
      Math.min(1, 0.1 + load * 0.69 + (stage >= 8 ? [0.01, 0.15, 0.29, -0.19][beat] : 0) + bias * 0.14),
    );
    const newPhrase = flow.length === 0;
    if (newPhrase) {
      const pool = flows.filter((f) => f !== lastFlow);
      lastFlow = pick(pool);
      flow = [...lastFlow];
      if (m > 900 && random() < tension * 0.68) flow.push(...pick(pool).slice(0, 2));
    }
    let input = flow.shift();
    if (m < 100 && input === 'high') input = 'ground';
    let kind;
    if (step === 0) kind = pick(['cone', 'rail', 'cone', 'poop']);
    else if (m >= bellAt) kind = 'bell';
    else if (
      m > highAt ||
      (input === 'high' && m > 150 && m - lastHigh > 54 && random() < 0.46 + tension * 0.5)
    )
      kind = 'books';
    else if (input === 'duck' && m > 27)
      kind = m >= 180 && random() < 0.3 + 0.57 * tension ? 'flock' : 'low';
    else {
      const bag = ['cone', 'rail', 'poop', 'poop'];
      if (m >= 86) bag.push('pair', 'pair');
      if (m > 730 && random() < tension) bag.push('pair', 'rail');
      kind = pick(
        bag.filter((k) => k !== prev?.kind || ((k === 'rail' || k === 'cone') && k !== prev2?.kind)),
      );
    }
    const candidate = { kind };
    const safe = clearance(prev, candidate);
    let gap;
    if (!prev) gap = between(1.55, 2.06);
    else if (m < 90) gap = between(1.31, 1.99);
    else {
      const extra = between(0.04, 0.29) * (1 - 0.66 * tension);
      const release = newPhrase ? between(0.22, 0.71) * (1.1 - 0.5 * tension) : 0;
      gap = Math.max(safe, 0.61 + 0.6 * (1 - tension)) + extra + release;
      if (bias < 0) gap -= bias * 0.23;
      if (prev.kind === 'lunch') gap = 3.18;
    }
    if (m >= recessAt && prev.kind !== 'sign') gap = Math.max(gap, 3.9);
    const at = (prev?.at ?? depart) + Math.max(gap, safe);
    let event;
    // Skip an optional scene only if it would overlap the preceding special.
    while (prev && special.at - prev.at < clearance(prev, special) - 1e-7)
      special = reserved.next().value;
    if (at + clearance(candidate, special) > special.at) {
      event = { ...special };
      special = reserved.next().value;
      flow = [];
    } else {
      event = { kind, at, m: distanceAt(at) };
      if (kind === 'books') {
        lastHigh = event.m;
        highAt = lastHigh + between(94, 184);
      }
      if (kind === 'bell') bellAt = event.m + between(145, 224) + load * 220;
    }

    if (m >= recessAt && event.at - prev.at >= 3.65) {
      event.recess = prev.at + 0.34;
      recessAt += 1200;
      flow = [];
    }
    const result = { ...event, step: step++, phrase: newPhrase };
    yield result;
    prev2 = prev;
    prev = result;
  }
}
