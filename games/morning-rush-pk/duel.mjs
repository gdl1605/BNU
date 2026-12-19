import { ROUTE, random } from './core.mjs';

// One clock drives both scorecards. One decision per gate, with
// time to inspect the next row before committing to a lane.
export const COUNTDOWN = 3;
export const WINDUP = .45;
export const FINISH = 2;
export const speeds = [1, 1.5, 2];

// The countdown uses real seconds. After GO all distances, locks, and score
// deadlines use race seconds, including the run from the final gate to class.
export const raceTime = (seconds, speed) => seconds <= 0 ? seconds : seconds * speed;
const marks = [39, 92, 145, 177, 210, 247, 305, 340, 373,
  430, 463, 495, 555, 585, 615, 643, 695, 721];

export function courseFor(seed) {
  const rng = random(seed);
  let time = 0;
  return marks.map((d, i) => {
    const duration = 5 - Math.floor(i / 6);
    time += duration;
    const bonus = Math.floor(rng() * 3);
    const blocked = i >= 6 ? (bonus + 1 + Math.floor(rng() * 2)) % 3 : -1;
    const first = rng() < .5 ? 'jump' : 'slide';
    const lanes = [0, 1, 2].map(lane => ({
      action: lane === blocked ? 'blocked' : lane === bonus ? first : first === 'jump' ? 'slide' : 'jump',
      value: lane === blocked ? 0 : lane === bonus ? 5 : 3,
    }));
    return { d, time, duration, lanes };
  });
}

export function newMatch(seed) {
  return {
    seed, gate: 0, sequence: 0, players: [0, 1].map(() => ({
      lane: 1, from: 1, action: '', score: 0, combo: 0, misses: 0, gain: 0, last: '', order: 0, first: false,
    })),
  };
}

export function select(match, index, key) {
  const player = match.players[index];
  const wasLane = player.lane, wasAction = player.action;
  if (key === 'jump' || key === 'slide') player.action = key;
  else if (key === 'left' || key === 'right') {
    const lane = player.lane + (key === 'left' ? -1 : 1);
    if (lane >= 0 && lane <= 2 && Math.abs(lane - player.from) <= 1) player.lane = lane;
  }
  if (wasLane !== player.lane || wasAction !== player.action) player.order = ++match.sequence;
}

export function resolveGate(match, gate) {
  const clear = match.players.map(p => p.action !== 'blocked' && gate.lanes[p.lane].action === p.action);
  const contest = clear.every(Boolean) && match.players[0].lane === match.players[1].lane;
  match.players.forEach((p, i) => {
    p.first = contest && p.order < match.players[1-i].order;
    p.gain = clear[i] ? gate.lanes[p.lane].value + Math.min(p.combo, 3) + (!contest || p.first ? 2 : 0) : 0;
    p.score += p.gain;
    p.combo = clear[i] ? p.combo + 1 : 0;
    if (!clear[i]) p.misses++;
    p.last = p.action;
    p.action = '';
    p.from = p.lane;
  });
  match.gate++;
}

export function advanceRace(match, rows, t) {
  const before = match.gate;
  while (rows[match.gate] && t >= rows[match.gate].time) resolveGate(match, rows[match.gate]);
  return before !== match.gate;
}

export function distanceAt(rows, elapsed) {
  if (elapsed <= 0) return 0;
  const i = rows.findIndex(r => elapsed < r.time);
  const prev = rows[i < 0 ? rows.length - 1 : i - 1];
  const row = rows[i] ?? {d: ROUTE.length, duration: FINISH};
  const start = prev?.d ?? 0;
  return start + (row.d - start) * Math.min(1, (elapsed - (prev?.time ?? 0)) / row.duration);
}
