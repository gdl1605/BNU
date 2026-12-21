// Three-second moving illustrations for the campus paper, in a 133 × 61 print area.
import { box, dot, line, cross, ink, paper, grey, mid, type, crowAt, boys, place } from './art.js';

const { round, floor, abs, sin, cos, PI } = Math;
const TAU = PI * 2;
const step = (a) => Math.min(1, Math.max(0, a));
const digits = {
  0: [7, 5, 5, 5, 7],
  1: [2, 6, 2, 2, 7],
  2: [7, 1, 7, 4, 7],
  5: [7, 4, 7, 1, 7],
  7: [7, 1, 2, 2, 2],
  9: [7, 5, 7, 1, 7],
};
function ticker(x, y, s, c = ink, scale = 1) {
  let a = x - Math.floor(((s.length * 4 - 1) * scale) / 2);
  for (const n of s) {
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 3; i++)
        if (digits[n][row] & (4 >> i)) box(a + scale * i, y + scale * row, scale, scale, c);
    a += 4 * scale;
  }
}
function miniCrow(x, y, t, side) {
  const wing = round(5 * sin(t * TAU * 4));
  box(x - 5, y - 2, 11, 6);
  box(x + side * 4 - 3, y - 5, 7, 6);
  box(x + side * 8 - 2, y - 2, 5, 2);
  box(x + side * 5 - 1, y - 4, 2, 2, paper);
  line(x - 3 * side, y + 1, x - 10 * side, y - 2, ink, 2);
  line(x - 2 * side, y - 1, x - 6 * side, y + wing - 3, ink, 3);
  line(x - 1 * side, y + 1, x - 4 * side, y + round(wing * 0.5), grey);
}

function tower(x, y, t) {
  const collapse = step((t - 1) / 0.72) * (1 - step((t - 2.35) / 0.54));
  box(x - 58, y + 22, 116, 2);
  // Each volume slips off a different side, then neatly stacks itself.
  for (let i = 0; i < 8; i++) {
    const dir = i % 2 ? 1 : -1;
    const f = step(collapse * 1.35 - 0.045 * i);
    const w = 31 - (i % 3) * 2;
    const cx = x - 9 + round((i % 3) + i * sin(t * TAU * 2) * (1 - f) * 0.75 + dir * f * (20 + i * 1.1));
    const a = cx - floor(w / 2),
      b = y + 16 - round(6 * i * (1 - f) + 6 * floor(i / 2) * f + sin(f * PI) * (i * 0.33));
    box(a, b, w, 6);
    box(a + 3, b + 1, w - 5, 3, paper);
    box(a + 4, b + 3, w - 9, 1, mid);
    box(a + 5 + (i % 3) * 3, b + 1, 2, 3);
  }
  const d = round(collapse * 6);
  miniCrow(x + 29 + d, y - 9 - round(6 * collapse), t, -1);
  if (collapse > 0.4) {
    for (let s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const a = x - 8 + s * (8 + i * 8 + d),
          b = y - 4 - round((8 + i * 4) * sin(collapse * PI));
        box(a - 3, b - 2, 8, 6);
        box(a - 2, b - 1, 6, 4, paper);
        box(a - 1, b, 4, 1, grey);
      }
    cross(x + 49, y + 8, 3);
  } else {
    box(x + 20, y - 21, 2, 6);
    box(x + 20, y - 13, 2, 2);
  }
}
function hotpot(x, y, t) {
  const f = t / 3;
  for (let d of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const p = (f + i * 0.5 + (d === -1 ? 0.16 : 0)) % 1;
      const a = x + d * round(52 - 36 * p),
        b = y + 8 - round(18 * sin(p * PI));
      miniCrow(a, b, t + i * 0.13, -d);
      for (let j = 0; j < 2; j++) box(a + d * 10 - (d > 0 ? 0 : 3), b + j * 3, 4, 1, grey);
    }
  }
  for (let i = -1; i <= 1; i++) {
    const p = (t + i * 0.35 + 1) % 1;
    for (let k = 0; k < 8; k++) {
      const a = x + i * 9 + round(2 * sin(t * TAU + k * 0.61 + i));
      box(a, y + 4 - round(p * 19) - k, 2, 1, k < 4 ? grey : mid);
    }
  }
  box(x - 22, y + 8, 45, 6);
  box(x - 17, y + 5, 35, 13);
  box(x - 13, y + 16, 27, 5);
  box(x - 15, y + 22, 31, 2);
  box(x - 15, y + 7, 31, 3, paper);
  for (let i = 0; i < 6; i++) {
    const p = (t * 2 + 0.48 * i) % 1;
    box(x - 13 + i * 5, y + 8 - round(p * 6), 2, 2);
  }
  box(x - 8, y + 12, 17, 3, paper);
  line(x - 12, y + 7, x - 22, y - 9, ink, 2);
  line(x - 10, y + 7, x - 17, y - 10, ink, 2);
}
function rollCall(x, y, t) {
  const p = t / 3;
  for (let i = 0; i < 36; i++) {
    const a = x + ((31 * i) % 121) - 60 + round(3 * sin(p * TAU + i));
    const b = y - 27 + floor((i * 7 + 53 * p) % 53);
    if (i % 7 === 0) cross(a, b, 2, grey);
    else dot(a, b, grey);
  }
  box(x - 42, y + 3, 84, 21);
  box(x - 40, y + 4, 39, 18, paper);
  box(x + 1, y + 4, 39, 18, paper);
  box(x - 37, y + 2, 33, 3);
  box(x + 4, y + 2, 33, 3);
  ticker(x - 20, y + 7, '1999');
  for (let i = 0; i < 3; i++) {
    box(x - 34, y + 14 + 3 * i, 22 - i * 3, 1, grey);
    box(x + 4, y + 8 + 5 * i, 15 + i, 1, grey);
  }
  const stamp = step((t - 0.74) / 0.19) * (1 - step((t - 1.16) / 0.35));
  const by = y - 11 + round(stamp * 7);
  const a = x + 26;
  crowAt(a, by, t);
  box(a - 3, by + 6, 7, 8);
  box(a - 7, by + 12, 15, 4);
  if (t > 0.92 && t < 2.77) {
    box(a - 6, y + 12, 13, 9);
    box(a - 5, y + 13, 11, 7, paper);
    line(a - 3, y + 16, a - 1, y + 18, ink, 2);
    line(a - 1, y + 18, a + 3, y + 14, ink, 2);
  }
  if (stamp > 0.3) {
    line(a + 10, y + 8, a + 17, y + 4);
    line(a - 10, y + 8, a - 17, y + 4);
    cross(a + 18, y + 12, 2);
  }
}
const stars = [
  [-30, -1],
  [-21, -4],
  [-18, -10],
  [-8, -10],
  [-4, -5],
  [10, -14],
  [22, -16],
  [13, -4],
  [29, 0],
  [21, 3],
  [30, 9],
  [11, 7],
  [3, 12],
  [-10, 11],
  [-20, 5],
  [-21, 0],
  [-30, -1],
];
function observatory(x, y, t) {
  for (let j = 0; j <= 52; j++) {
    const q = (j / 52 - 1) * PI;
    box(x + round(cos(q) * 48) - 1, y + 16 + round(sin(q) * 42), 3, 2);
  }
  box(x - 53, y + 17, 107, 3);
  box(x - 46, y + 20, 93, 5, grey);
  for (let j = 0; j < 11; j++) box(x - 41 + j * 8, y + 21, 4, 3, paper);
  const n = round((stars.length - 1) * step(t / 1.5) * (1 - step((t - 2.6) / 0.4)));
  for (let j = 0; j < stars.length - 1; j++) {
    const [a, b] = stars[j],
      [c, d] = stars[j + 1];
    if (j < n) line(x + a, y + b, x + c, y + d, grey);
  }
  for (let j = 0; j < stars.length - 1; j++) {
    const [a, b] = stars[j];
    cross(x + a, y + b, j % 3 === 0 && sin(t * TAU + j) > 0.2 ? 2 : 1);
  }
  cross(x - 14, y - 5, t > 1.36 && t < 2.5 ? 3 : 1);
  for (let s of [-1, 1]) {
    cross(x + s * 49, y - 16, 2);
    cross(x + s * 56, y + 1, 3);
    dot(x + s * 29, y - 22);
  }
}
function gate(x, y, t) {
  const p = t / 3;
  for (let i = 0; i < 2; i++) {
    const a = x + round(33 - 6 * i + 3 * sin(TAU * p + i)),
      b = y - 17 + i * 4;
    box(a, b, 20, 1, mid);
    box(a + 6, b - 2, 7, 2, mid);
  }
  box(x - 45, y + 20, 91, 3);
  box(x - 50, y + 24, 101, 2);
  for (let s of [-1, 1]) {
    box(x + s * 32 - 4, y - 6, 9, 27);
    box(x + s * 32 - 2, y - 4, 3, 22, grey);
    box(x + s * 17 - 2, y + 1, 5, 19);
    box(x + s * 27 - 13, y - 10, 26, 5);
    for (let i = 0; i < 5; i++) box(x + s * (34 + i) - 3, y - 10 - i, 7, 2);
  }
  box(x - 24, y - 14, 49, 17);
  box(x - 29, y - 15, 59, 4);
  box(x - 19, y - 18, 39, 4);
  box(x - 13, y - 21, 27, 3);
  box(x - 21, y - 11, 43, 12, paper);
  ticker(x, y - 10, '1902', ink, 2);
  box(x - 15, y + 3, 31, 3);
  box(x - 9, y + 8, 19, 12, grey);
  box(x, y + 8, 1, 12, paper);
  const c = round(42 * cos(TAU * p));
  miniCrow(x + c, y - 20 + round(2 * cos(p * TAU)), t, c > 0 ? 1 : -1);
}
function classroom(x, y, t) {
  const k = floor(t),
    p = t - k;
  const a = x + round(cos((TAU * t) / 3) * 19);
  const top = y + 4 + round(3 * sin(TAU * p));
  line(a - 19, top, a - 6, y - 4);
  line(a + 19, top, a - 1, y - 4);
  box(a - 31, top, 63, 18);
  box(a - 29, top + 2, 59, 14, paper);
  type(['第五教室', '风雨操场', '大操场'][k], a, top + 9, 11);
  crowAt(a + 2, y - 9, t);
  if (p < 0.3) {
    cross(a - 36, top + 6, 3);
    cross(a + 36, top + 3, 2);
  }
  box(a + 24, y - 10, 11, 1);
  box(a + 27, y - 7, 7, 1);
}
function gale(x, y, t) {
  for (let i = 0; i < 24; i++) {
    const p = (i * 0.137 + t * 2) % 1,
      a = x + ((31 * i) % 107) - 41 - round(16 * p),
      b = y - 28 + round(50 * p);
    line(a, b, a - 4, b + 6, mid);
  }
  const p = step((t - 0.76) / 0.13) * (1 - step((t - 2.17) / 0.12));
  const a = x + round(14 * p + cos(TAU * t) * 2),
    b = y - 10;
  box(a - 1, b - 10, 2, 27);
  box(a - 6, b + 15, 6, 2);
  box(a - 6, b + 12, 2, 3);
  for (let i = -25; i <= 25; i++) {
    const h = round((1 - (i / 25) ** 2) * 13);
    const z = b + round(6 * p - (1 - p) * h - p * (13 - h));
    box(a + i, z, 1, 4);
    if ((i + 25) % 10 < 2) line(a + i, z + 4, a, b + 4, grey);
  }
  box(a - 1, b - 15 + round(p * 18), 3, 4);
  crowAt(x - 3 - round(p * 9), y + 9, t);
  if (p > 0.85) {
    box(x - 37, y - 10, 3, 8);
    box(x - 37, y + 1, 3, 3);
  }
}
function treadmill(x, y, t) {
  const phase = (t * 2) % 1;
  box(x - 45, y + 18, 82, 9);
  box(x - 42, y + 20, 76, 5, paper);
  for (let i = 0; i < 8; i++) box(x - 41 + i * 9 + round((1 - phase) * 8), y + 21, 4, 3);
  line(x + 41, y - 6, x + 31, y + 18, ink, 3);
  box(x + 19, y - 19, 39, 16);
  if (phase < 0.84) ticker(x + 38, y - 16, '5975', paper, 2);
  place(boys[floor(t * 12) % 6], x - 35, y - 28);
  box(x - 52, y - 7, 16, 2);
  box(x - 59, y - 2, 18, 1);
  box(x - 48, y + 7, 9, 1);
  box(x - 41, y - 18 - round(4 * phase), 2, 3);
}
function woodblock(x, y, t) {
  const take = step((t - 0.71) / 1.7),
    fly = sin((PI * take) / 2);
  const a = x - 24 - round(24 * take),
    b = y + 10 - round(17 * fly);
  box(x - 37, y - 1, 74, 23);
  box(x - 35, y + 1, 70, 19, paper);
  box(x - 34, y + 23, 68, 2, grey);
  for (let i = 1; i < 4; i++) type('无负今日'[i], x - 24 + i * 16, y + 10, 14);
  if (t < 2.8) {
    const cx = a + 17 + round((1 - step(t / 0.64)) * 39);
    const cy = b - 5 - round((1 - step(t / 0.64)) * 14);
    crowAt(cx, cy, t);
    if (take > 0) box(a - 9, b - 9, 17, 18);
    type('无', a, b, 14, take > 0 ? paper : ink);
  } else type('无', x - 24, y + 10, 14);
}
const pictures = [tower, hotpot, rollCall, observatory, gate, classroom, gale, treadmill, woodblock];
export function pressArt(id, x, y, t) {
  const picture = pictures[id - 4];
  if (picture) picture(round(x), round(y), ((t % 3) + 3) % 3);
}
