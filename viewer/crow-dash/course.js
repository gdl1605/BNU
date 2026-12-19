// Distances are shared by the HUD, the camera and the collision model.
// Accelerate for 1.6 s at each marker. Keep approaching hazards anchored
// to the ground, even when several of them are already on screen.
export const ZONE_METRES = 100;
const ramp = 1.6;
const stages = [];
for (const [metres, pace] of [
  [0, 10],
  [100, 12],
  [200, 14],
  [300, 16],
  [400, 18],
  [600, 20],
  [800, 22],
]) {
  const prev = stages.at(-1);
  const initial = prev?.pace ?? pace;
  const at = prev ? prev.at + ramp + (metres - prev.end) / initial : 0;
  const end = metres + (ramp * (initial + pace)) / 2;
  stages.push({ metres, pace, at, initial, end, accel: (pace - initial) / ramp });
}
export function stageFor(metres) {
  return Math.max(
    0,
    stages.findLastIndex((s) => s.metres <= metres),
  );
}
export function speedFactor(level) {
  return stages[level].pace / 10;
}
export function paceAt(t) {
  const stage = stages.findLast((s) => t >= s.at) ?? stages[0];
  return stage.initial + stage.accel * Math.min(ramp, t - stage.at);
}
export function distanceAt(t) {
  const s = stages.findLast((s) => t >= s.at) ?? stages[0];
  const elapsed = t - s.at;
  return elapsed < ramp
    ? s.metres + elapsed * (s.initial + 0.5 * s.accel * elapsed)
    : s.end + (elapsed - ramp) * s.pace;
}
export function timeAt(metres) {
  const s = stages[stageFor(metres)],
    d = metres - s.metres;
  if (metres >= s.end) return s.at + ramp + (metres - s.end) / s.pace;
  return s.at + (2 * d) / (s.initial + Math.sqrt(s.initial * s.initial + 2 * s.accel * d));
}
export function pixelsPerMetre(visible) {
  return Math.min(18.5, visible / (22 * 1.05));
}
// Only the course consumes this per-run generator. Particle counts and
// different frame rates can't move an encounter or change its type.
function randomSource(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let x = Math.imul(seed ^ (seed >>> 15), seed | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
export function* makeCourse(seed, hasStamp = () => false) {
  const random = randomSource(seed);
  const between = (lo, hi) => lo + random() * (hi - lo);
  const choose = (items) => items[Math.floor(random() * items.length)];
  let at = between(1.58, 2.17),
    step = 0,
    last = '',
    secondLast = '',
    sinceBell = 0;
  let previousAt = -Infinity;
  let nextBell = 5 + Math.floor(random() * 3),
    burst = 0,
    section = 0;
  function stampAt(n) {
    return timeAt(n * ZONE_METRES + between(38, 62));
  }
  let stamp = stampAt(0);
  for (;;) {
    // On later laps, turn already collected stamps into ordinary encounters.
    if (section >= 4 && at >= stamp - 1.16 && hasStamp(section % 4)) stamp = stampAt(++section);
    const isStamp = at >= stamp - 1.16;
    if (isStamp) at = stamp;
    const m = distanceAt(at),
      level = stageFor(m);
    let kind, site;
    if (isStamp) {
      kind = 'stamp';
      site = section % 4;
      stamp = stampAt(++section);
      burst = 0;
    } else if (sinceBell >= nextBell && last !== 'stamp' && stamp - at >= 2.2) {
      kind = 'bell';
      sinceBell = 0;
      nextBell = 5 + Math.floor(random() * 5);
      burst = 0;
    } else {
      const options =
        step === 0 ? ['cone', 'rail', 'cone', 'poop'] : ['cone', 'rail', 'poop', 'low', 'poop'];
      if (level >= 1 && at - previousAt >= 0.98) options.push('pair', 'pair');
      if (level >= 2 && at - previousAt >= 0.98) options.push('flock', 'flock');
      // A short burst alternates approaches. Occasional repeats break the
      // rhythm, but never stack three identical obstacles or two warnings.
      const pool = options.filter((k) => {
        if (k === last && (last === secondLast || ['poop', 'pair', 'flock'].includes(k))) return false;
        if (['flock', 'low'].includes(k) && ['flock', 'low'].includes(last)) return false;
        return true;
      });
      kind = choose(pool);
      sinceBell++;
    }
    yield { step: step++, kind, site, at, m };
    let gap;
    if (isStamp || kind === 'bell') {
      gap = level === 0 ? between(1.27, 1.77) : between(1.02, 1.48);
    } else {
      const minGap = [1.36, 1.12, 1.01, 0.97, 0.94, 0.91, 0.88][level];
      if (level > 0 && burst === 0 && random() < 0.09 + level * 0.065)
        burst = level >= 3 && random() < 0.54 ? 2 : 1;
      if (burst > 0) {
        gap = between(Math.max(0.85, minGap - 0.17), minGap + 0.14);
        burst--;
      } else {
        gap = between(minGap, minGap + (level === 0 ? 0.91 : 0.78));
        if (random() < 0.13) gap += between(0.17, 0.48);
      }
      // Landing room at both ends of a double cone or flock.
      if (kind === 'pair' || kind === 'flock') gap = Math.max(gap, 0.98);
      if (kind === 'poop') gap = Math.max(gap, 1.04);
    }
    secondLast = last;
    last = kind;
    previousAt = at;
    at += gap;
  }
}
