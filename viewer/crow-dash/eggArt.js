// Four campus keepsakes. The same ink silhouettes appear on the stamps and in the sky.
import { box, line, dot, cross, ink, paper, crowAt } from './art.js';

const { sin, cos, PI, round, abs, min, max } = Math;
const pins = [
  [
    '###############',
    '#.............#',
    '###############',
    '#.............#',
    '#..###..#####.#',
    '#..###........#',
    '#...#...###...#',
    '#.#####.......#',
    '#.#####..####.#',
    '#.............#',
    '###############',
  ],
  [
    '......###......',
    '......#.#......',
    '.....#####.....',
    '....#.....#....',
    '...##.##..##...',
    '...#..#....#...',
    '...#.......#...',
    '...#.......#...',
    '..##.......##..',
    '..#.........#..',
    '.#############.',
    '.#...........#.',
    '.#############.',
    '......###......',
    '.......#.......',
  ],
  [
    '...............',
    '.#####...#####.',
    '.#....#.#.#..#.',
    '##.....#..#..##',
    '##.##..#.....##',
    '##.....#.###.##',
    '##.###.#.....##',
    '##.....#.##..##',
    '##.##..#.....##',
    '##.....#.....##',
    '######.#.######',
    '##....###....##',
    '..###########..',
    '......###......',
    '...............',
  ],
  [
    '......###......',
    '....#######....',
    '..###########..',
    '#######..######',
    '..###########.#',
    '...#.#######..#',
    '...##.####.#..#',
    '...###....##..#',
    '...#########..#',
    '....#######..##',
    '.............##',
  ],
  [
    '...#####...',
    '..#######..',
    '.##.....##.',
    '.##.....##.',
    '.......###.',
    '.....####..',
    '....###....',
    '....##.....',
    '...........',
    '....##.....',
    '....##.....',
  ],
];
// Collapse ink runs once so the reveals do not allocate any images or create canvases.
const runs = pins.map((rows) =>
  rows.flatMap((row, j) =>
    Array.from(row.matchAll(/#+/g), (m) => [
      m.index - (row.length >> 1),
      j - (rows.length >> 1),
      m[0].length,
    ]),
  ),
);

function sprite(id, x, y, s = 1, shear = 0, col = ink) {
  for (const [i, j, w] of runs[id]) {
    box(x + i * s + round(shear * j), y + j * s, w * s, s, col);
  }
}
function frame(x, y, r, c) {
  box(x - r + 3, y - r, r * 2 - 5, r * 2 + 1, c);
  box(x - r + 1, y - r + 1, r * 2 - 1, r * 2 - 1, c);
  box(x - r, y - r + 3, r * 2 + 1, r * 2 - 5, c);
}
export function drawStamp(id, x, y, unlocked = true) {
  x = round(x);
  y = round(y);
  frame(x, y, 12, paper);
  frame(x, y, 11, ink);
  if (unlocked) {
    frame(x, y, 9, paper);
    sprite(id, x, y);
    if (id === 1) {
      for (const side of [-1, 1]) {
        box(x + 8 * side, y - 3, 1, 4);
        dot(x + 7 * side, y - 4);
        dot(x + 7 * side, y + 1);
      }
    }
    cross(x + 13, y - 9, 2);
    cross(x - 13, y + 6, 1);
    dot(x - 14, y + 9);
  } else {
    sprite(4, x, y, 1, 0, paper);
  }
}

function lanyard(x, y, t, u) {
  const cx = x + round(22 * cos((PI * t) / 2));
  const cy = y - 6 + round(4 * (1 - u));
  const feet = cy + round(1.75 * sin(t * 12)) + 9;
  const wx = cx - 3 + round(3 * sin(9 * t));
  line(cx - 4, feet - 1, wx, feet + 5);
  line(cx, feet - 1, wx + 2, feet + 5);
  box(wx - 7, feet + 5, 15, 11, paper);
  sprite(0, wx, feet + 10);
  crowAt(cx, cy, t);
  const dx = round(2 * sin(t * 10));
  box(cx + 20 + dx, cy, 8, 1);
  box(cx + 23 + dx, cy - 4, 5, 1);
  if (sin(7 * t) > 0.2) cross(wx - 11, feet + 8, 2);
}
function chime(x, y, t, u) {
  const tilt = sin(14 * t) * u * 0.74;
  const cx = x + round(6 * tilt),
    cy = y + round((1 - u) * 4);
  sprite(1, cx, cy, 2, tilt);
  for (const side of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const phase = (t * 2 + 0.5 * k) % 1;
      const a = cx + side * (18 + round(phase * 12));
      const r = 4 + round(phase * 6);
      box(a, cy - r, 1, 2 * r + 1);
      line(a, cy - r, a - side * 3, cy - r - 4);
      line(a, cy + r, a - side * 3, cy + r + 4);
    }
    for (let i = 0; i < 2; i++) {
      const bx = x + side * round(19 + 20 * (t / 2) + 9 * i);
      const by = y - 11 - round(8 * sin((PI * t) / 2) + side * 3 + i);
      const wing = round(2.5 * sin(t * 16 + i * 2 + side));
      for (const d of [-1, 1]) {
        line(bx, by, bx + 3 * d, by - 2);
        line(bx + 3 * d, by - 2, bx + 5 * d, by - 2 + wing);
      }
    }
  }
}
// The two covers flap on a shared spine. A loose page sweeps across on each downbeat.
function book(x, y, t, r) {
  const bend = 0.4 + 0.43 * sin(t * 9);
  const h = round(r * 0.8);
  for (let i = 0; i <= r; i++) {
    const top = y - round(bend * i) - round(2 * sin((PI * i) / r));
    for (const side of [-1, 1]) {
      const a = x + side * i;
      box(a, top, 1, h, paper);
      box(a, top, 1, 1);
      box(a, top + h, 1, 2);
      if (i === 0 || i === r) box(a, top, 1, h);
      if (r > 9 && i > 3 && i < r - 2) {
        dot(a, top + 4);
        if (i < r - 4) dot(a, top + 7);
      }
    }
  }
  if (r > 9) {
    const a = x + round((r - 3) * cos(t * 8));
    const b = y - round(12 * abs(sin(t * 8)) + 3);
    line(x, y, a, b);
    line(a, b, a, b + 5);
    box(x + 9, y + h - round(bend * 9) - 4, 3, 7);
    dot(x + 10, y + h - round(bend * 9) + 2, paper);
  }
}
function library(x, y, t, u) {
  book(x, y - 1, t, 15);
  for (const side of [-1, 1]) {
    book(x + side * round(22 + 18 * u), y + round(7 * sin(6 * t + side * 2)), t + side, 7);
    cross(x + side * 21, y - 14 + round(2 * sin(t * 8 + side)), 2);
    dot(x + side * 28, y + 16);
    dot(x + side * 31, y + 14);
  }
}
function graduation(x, y, t, u) {
  for (let i = 0; i < 18; i++) {
    const a = x + round(((i * 13) % 92) - 46 + 3 * sin(t * 6 + i));
    const b = y + round(((i * 19 + t * 28) % 43) - 22);
    if (abs(a) < 17 && abs(b) < 14) continue;
    if (i % 4 === 0) cross(a, b, 1);
    else line(a, b, a + round(2 * cos(i + t * 6)), b + 1);
  }
  for (const d of [-1, 0, 1]) {
    const f = t / 2;
    const cx = x + d * round(22 + 20 * f);
    const cy = y + round(10 - (d === 0 ? 21 : 13) * sin(PI * f));
    const angle = d === 0 ? sin(t * 5) : d * cos(t * 5);
    sprite(3, cx, cy, d === 0 ? 2 : 1, 0.45 * angle);
    if (f < 0.46) {
      line(cx - 2, cy + 14, cx - 2, cy + 17);
      line(cx + 2, cy + 15, cx + 2, cy + 17);
    }
  }
}
const reveals = [lanyard, chime, library, graduation];
export function drawSecret(id, x, y, t) {
  if (!(t > 0 && t < 2)) return;
  const u = min(1, t / 0.28, (2 - t) / 0.26);
  // A short twinkle bookends the full-size emblems.
  if (u < 0.5) {
    cross(round(x), round(y), max(1, round(u * 11)));
    return;
  }
  reveals[id](round(x), round(y), t, u);
  if (u < 1) {
    const dx = round(29 + 18 * u);
    for (let d of [-1, 1]) cross(round(x) + d * dx, round(y) - d * 9, 2);
  }
}
