import { paintSky, paintAir, buildSnowLine, weatherState } from './weather.js';
// Small integer drawing primitives. All scene layers share a single pixel grid.
const $ = (id) => document.getElementById(id);
const ink = '#101010',
  paper = '#fafafa',
  white = '#ffffff',
  grey = '#777777',
  dark = '#333333',
  mid = '#ababab',
  soft = '#cdcdcd',
  faint = '#e5e5e5';
const screen = $('world'),
  ctx = screen.getContext('2d', { alpha: false, desynchronized: true });
let pen = ctx;
const { floor, ceil, round, max, min, abs, sin, cos, PI, sqrt } = Math,
  clamp = (a, b, c) => min(c, max(b, a)),
  mod = (x, n) => ((x % n) + n) % n;
function layer(w, h, paint) {
  const el = document.createElement('canvas');
  el.width = round(w);
  el.height = round(h);
  use(el, paint);
  return el;
}
function use(el, paint) {
  let old = pen;
  pen = el.getContext('2d');
  pen.imageSmoothingEnabled = false;
  pen.clearRect(0, 0, el.width, el.height);
  paint(el.width, el.height);
  pen = old;
}
function place(src, x = 0, y = 0) {
  pen.drawImage(src, round(x), round(y));
}
function box(x, y, w = 1, h = 1, c = ink) {
  pen.fillStyle = c;
  pen.fillRect(round(x), round(y), round(w), round(h));
}
function dot(x, y, c = ink) {
  box(x, y, 1, 1, c);
}
function erase(x, y, w = 1, h = 1) {
  pen.clearRect(x, y, w, h);
}
function line(x, y, xx, yy, c = ink, w = 1) {
  const n = max(abs(yy - y), abs(xx - x), 1);
  pen.fillStyle = c;
  for (let i = 0; i <= n; i++)
    pen.fillRect(round(x + ((xx - x) * i) / n), round(y + ((yy - y) * i) / n), w, w);
}
function poly(p, c = ink) {
  let t = Infinity,
    b = -Infinity;
  for (let i = 1; i < p.length; i += 2) {
    t = min(t, p[i]);
    b = max(b, p[i]);
  }
  for (let y = ceil(t); y < b; y++) {
    const scan = [];
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const a = p[j + 1],
        z = p[i + 1];
      if (a > y != z > y) scan.push(round(p[i] + ((p[j] - p[i]) * (y - z)) / (a - z)));
    }
    scan.sort((a, b) => a - b);
    for (let i = 1; i < scan.length; i += 2) box(scan[i - 1], y, scan[i] - scan[i - 1], 1, c);
  }
}
function oval(x, y, rx, ry, c = ink) {
  for (let i = -ry; i <= ry; i++) {
    let r = round(rx * sqrt(1 - (i / (ry + 0.25)) ** 2));
    box(x - r, y + i, r * 2 + 1, 1, c);
  }
}
function seed(n) {
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function cross(x, y, r = 3, c = ink) {
  box(x - r, y, 2 * r + 1, 1, c);
  box(x, y - r, 1, 2 * r + 1, c);
  if (r >= 3) box(x - 1, y - 1, 3, 3, c);
}
function outline(pic, size = 1, color = paper) {
  const mask = layer(pic.width, pic.height, () => {
    place(pic);
    pen.globalCompositeOperation = 'source-in';
    box(0, 0, pic.width, pic.height, color);
    pen.globalCompositeOperation = 'source-over';
  });
  return layer(pic.width + size * 2, pic.height + size * 2, () => {
    for (let j = -size; j <= size; j++)
      for (let i = -size; i <= size; i++)
        if (i * i + j * j <= size * size + 1) place(mask, size + i, size + j);
    place(pic, size, size);
  });
}
const font = [
  [14, 27, 27, 27, 27, 27, 14],
  [4, 12, 28, 12, 12, 12, 31],
  [14, 27, 3, 6, 12, 24, 31],
  [30, 3, 3, 14, 3, 3, 30],
  [6, 14, 22, 22, 31, 6, 6],
  [31, 24, 30, 3, 3, 27, 14],
  [14, 24, 24, 30, 27, 27, 14],
  [31, 3, 3, 6, 12, 12, 12],
  [14, 27, 27, 14, 27, 27, 14],
  [14, 27, 27, 15, 3, 3, 14],
];
Object.assign(font, {
  H: [27, 27, 27, 31, 27, 27, 27],
  I: [31, 4, 4, 4, 4, 4, 31],
  M: [17, 27, 31, 21, 17, 17, 17],
  B: [30, 27, 27, 30, 27, 27, 30],
  N: [17, 25, 29, 31, 23, 19, 17],
  U: [27, 27, 27, 27, 27, 27, 14],
  R: [30, 27, 27, 30, 28, 30, 27],
  '!': [4, 4, 4, 4, 4, 0, 4],
});
function bits(s, x, y, c = ink, step = 7) {
  for (let char of s) {
    const rows = font[char];
    if (rows)
      rows.forEach((row, j) => {
        for (let i = 0; i < 5; i++) if (row & (16 >> i)) dot(x + i, y + j, c);
      });
    x += step;
  }
}
function scoreText(n) {
  return String(n).padStart(5, '0');
}
function paintHi(n) {
  use($('hi'), (w) => {
    let s = scoreText(n);
    bits('HI', w - 7 * s.length - 17, 1, grey);
    bits(s, w - 7 * s.length, 1, grey);
  });
  $('hi').ariaLabel = '最佳成绩 ' + n + ' 米';
}
function paintScore(n) {
  use($('meter'), (w) => {
    let s = scoreText(n);
    bits(s, w - 7 * s.length - 8, 1);
    bits('M', w - 5, 1);
  });
  $('meter').ariaLabel = '已跑 ' + n + ' 米';
}
function heart(x, y, full) {
  const a = [
    '..####...####..',
    '.######.######.',
    '###############',
    '###############',
    '###############',
    '###############',
    '.#############.',
    '..###########..',
    '...#########...',
    '....#######....',
    '.....#####.....',
    '......###......',
    '.......#.......',
  ];
  a.forEach((r, j) =>
    Array.from(r).forEach((v, i) => {
      if (v != '#') return;
      if (full || a[j - 2]?.[i] != '#' || a[j + 2]?.[i] != '#' || r[i - 2] != '#' || r[i + 2] != '#')
        dot(i + x, y + j, full ? ink : mid);
    }),
  );
  if (full) {
    box(x + 3, y + 2, 2, 1, paper);
    box(x + 2, y + 3, 1, 2, paper);
  }
}
function lives(n, guard) {
  use($('hearts'), () => {
    for (let i = 0; i < 3; i++) heart(i * 19, 0, n > i);
  });
  $('life').ariaLabel = '剩余 ' + n + ' 颗心' + (guard ? '，木铎护身' : '');
  $('amulet').hidden = !guard;
}
function icon(id, which) {
  use($(id).firstElementChild, () => {
    if (which == 'on' || which == 'off') {
      box(1, 7, 5, 5);
      poly([3, 7, 8, 3, 9, 3, 9, 16, 8, 16, 3, 12]);
      if (which == 'on') {
        box(10, 6, 1, 2);
        box(11, 7, 1, 5);
        box(10, 11, 1, 2);
        box(13, 4, 2, 2);
        box(14, 6, 2, 2);
        box(15, 8, 2, 3);
        box(14, 11, 2, 2);
        box(13, 13, 2, 2);
      } else {
        line(11, 7, 15, 11, ink, 2);
        line(11, 11, 15, 7, ink, 2);
      }
    }
    if (which == 'help') {
      box(4, 1, 10, 2);
      box(4, 15, 10, 2);
      box(1, 4, 2, 10);
      box(15, 4, 2, 10);
      for (let i of [2, 14]) for (let j of [2, 14]) box(i, j, 2, 2);
      box(7, 5, 4, 1);
      box(6, 6, 2, 2);
      box(10, 6, 2, 2);
      box(9, 8, 2, 1);
      box(8, 9, 2, 2);
      box(8, 12, 2, 1);
    }
    if (which == 'pause') {
      box(4, 3, 4, 12);
      box(11, 3, 4, 12);
    }
    if (which == 'x') {
      line(3, 3, 12, 12, ink, 3);
      line(3, 12, 12, 3, ink, 3);
    }
  });
}
// Three hand-lettered type blocks, with ink spatter and a perched crow.
function logo() {
  const word = layer(83, 23, () => {
    // 快
    box(0, 5, 2, 8);
    box(3, 1, 4, 21);
    box(8, 5, 2, 6);
    box(11, 4, 9, 3);
    box(17, 6, 3, 6);
    box(9, 11, 13, 3);
    box(12, 0, 4, 13);
    poly([12, 14, 16, 14, 13, 19, 10, 22, 7, 22, 7, 19, 10, 17]);
    poly([13, 14, 18, 14, 20, 18, 22, 19, 22, 22, 19, 22, 16, 19]);
    // 跑
    box(25, 2, 9, 8);
    erase(28, 5, 3, 2);
    box(29, 9, 3, 10);
    box(25, 12, 3, 8);
    box(31, 12, 3, 3);
    box(25, 19, 9, 3);
    box(31, 18, 3, 2);
    box(37, 0, 4, 4);
    box(36, 3, 11, 3);
    box(35, 5, 3, 3);
    box(44, 4, 3, 12);
    box(43, 14, 3, 2);
    box(36, 8, 7, 3);
    box(40, 10, 3, 4);
    box(36, 13, 6, 3);
    box(35, 13, 3, 7);
    box(36, 19, 11, 3);
    box(44, 17, 3, 2);
    // 鸦
    box(50, 2, 11, 3);
    box(56, 5, 3, 16);
    box(53, 19, 5, 3);
    box(50, 6, 3, 6);
    box(50, 10, 11, 3);
    box(54, 13, 3, 2);
    box(52, 15, 3, 2);
    box(50, 17, 3, 2);
    box(49, 18, 2, 2);
    box(65, 0, 4, 2);
    box(62, 2, 11, 3);
    box(62, 5, 3, 9);
    box(70, 5, 3, 6);
    box(66, 6, 2, 2);
    dot(68, 8);
    box(69, 9, 2, 2);
    box(62, 12, 12, 3);
    box(71, 15, 3, 6);
    box(68, 20, 5, 2);
    box(61, 16, 9, 3);
    // The ink drop under the exclamation mark
    box(77, 1, 6, 8);
    box(78, 9, 5, 3);
    box(78, 12, 4, 3);
    box(77, 18, 6, 3);
    box(78, 17, 4, 5);
  });
  const wordArt = layer(90, 24, () => {
    for (let i = 0; i < 23; i++) pen.drawImage(word, 0, i, 83, 1, 1 + floor((22 - i) / 4), i, 83, 1);
  });
  use($('logo'), () => {
    let r = seed(517);
    // Offset printed shadow in halftone
    const shadow = layer(90, 24, () => {
      place(wordArt);
      pen.globalCompositeOperation = 'source-in';
      box(0, 0, 90, 24, '#7b7b7b');
      pen.globalCompositeOperation = 'source-over';
      for (let y = 0; y < 24; y++) for (let x = y % 2; x < 90; x += 2) erase(x, y);
    });
    place(shadow, 17, 12);
    place(wordArt, 18, 11);
    // Speed strokes, broken nib, and escaped droplets
    box(6, 20, 13, 2);
    box(2, 24, 14, 1);
    box(11, 27, 7, 1);
    box(14, 17, 5, 1);
    dot(4, 20);
    box(1, 21, 2, 1);
    box(108, 18, 11, 2);
    box(109, 22, 6, 1);
    box(113, 16, 7, 1);
    cross(13, 11, 3);
    cross(115, 28, 3);
    dot(119, 24);
    dot(12, 32);
    for (let [x, y, w] of [
      [120, 13, 1],
      [108, 29, 1],
      [109, 32, 2],
      [111, 30, 1],
      [106, 35, 1],
      [99, 34, 1],
      [6, 31, 2],
      [9, 30, 1],
      [7, 34, 1],
      [16, 30, 1],
      [109, 13, 1],
      [9, 16, 1],
    ])
      box(x, y, w, w);
    // The crow perches with its claws around the headline.
    box(83, 0, 6, 1);
    box(81, 1, 9, 2);
    box(78, 3, 14, 3);
    box(81, 5, 14, 2);
    box(83, 7, 14, 1);
    box(85, 8, 9, 1);
    box(85, 9, 1, 3);
    box(90, 9, 1, 3);
    box(94, 5, 4, 2);
    box(97, 4, 2, 2);
    box(92, 4, 2, 1);
    box(82, 2, 2, 2, paper);
    dot(83, 3);
    box(88, 5, 3, 1, grey);
    box(91, 6, 2, 1, grey);
    box(74, 3, 2, 1);
    line(75, 0, 76, 1);
    line(75, 6, 76, 5);
  });
  use($('en'), () => {
    bits('BNU', 0, 0, ink, 9);
    bits('RUN', 30, 0, ink, 9);
  });
}

// Each pose is inked once on a small transparent cel.
function boy(frame) {
  const run = frame >= 0 && frame <= 5,
    jump = frame === 6 || frame === 7,
    duck = frame === 8 || frame === 9,
    blink = frame === 11,
    hurt = frame === 12;
  const bob = run ? [1, 0, 0, 1, 0, 0][frame] : 0;
  const raw = layer(46, 46, () => {
    pen.save();
    // Legs and two-tone trainers
    function leg(a, b, x, y) {
      line(18, 33, a, b, ink, 5);
      line(a, b, x, y, ink, 4);
      box(x - 1, y + 1, 8, 4);
      box(x + 1, y, 4, 2);
      box(x + 2, y + 2, 3, 1, paper);
      box(x, y + 4, 7, 1, paper);
      box(x - 1, y + 5, 9, 1);
    }
    if (duck) {
      box(5, 38, 22, 6);
      box(2, 35, 5, 8);
      box(3, 36, 1, 5, paper);
      box(25, 36, 9, 7);
      box(32, 39, 9, 5);
      box(33, 42, 7, 1, paper);
      box(11, 32, 15, 10);
      box(6, 27, 16, 11);
      box(8, 26, 10, 1);
      box(8, 28, 12, 6, dark);
      box(9, 28, 6, 1, white);
      box(16, 30, 14, 11);
      box(16, 32, 11, 7, white);
      box(14, 38, 13, 5);
      box(16, 40, 8, 1, white);
      pen.translate(8, 16);
    } else {
      if (run) {
        const legs = [
          [12, 37, 7, 36],
          [17, 36, 12, 38],
          [23, 34, 24, 39],
          [25, 33, 28, 37],
          [20, 36, 19, 38],
          [13, 35, 8, 32],
        ];
        leg(...legs[frame]);
        leg(...legs[(frame + 3) % 6]);
      } else if (jump) {
        leg(12, 35, 7, 31);
        leg(25, 31, 25, 35);
      } else if (hurt) {
        leg(11, 36, 8, 38);
        leg(26, 33, 30, 35);
      } else {
        leg(15, 34, 12, 38);
        leg(22, 34, 23, 38);
      }
      pen.translate(run || jump ? 2 : 0, bob);
      // flapping strap, rucksack, shirt
      box(6, 20, 9, 3);
      box(4, 22, 12, 12);
      box(6, 33, 8, 3);
      box(3, 26, 4, 7);
      box(6, 23, 7, 10, dark);
      box(7, 24, 4, 1, white);
      box(5, 28, 6, 1, ink);
      box(5, 29, 5, 3, grey);
      box(14, 20, 12, 15);
      box(13, 27, 14, 8);
      box(15, 23, 9, 10, white);
      box(15, 32, 10, 1, mid);
      box(15, 23, 2, 8);
      box(18, 30, 5, 1);
      box(22, 24, 1, 3);
      dot(23, 28);
      if (run || jump) {
        const swing = jump ? 3 : [3, 2, 1, 0, 1, 2][frame];
        let fx = 23 + swing * 2,
          fy = 29 - swing * 2;
        line(22, 26, fx, fy, ink, 5);
        box(fx + 1, fy + 1, 3, 3, paper);
        box(24, 28, 4, 2);
        let ax = 16 - swing * 3,
          ay = 29 - swing;
        line(14, 24, ax, ay, ink, 6);
        line(15, 25, ax + 1, ay + 1, white, 3);
        box(ax - 1, ay + 1, 6, 5);
        box(ax, ay + 2, 3, 2, white);
      } else {
        box(24, 25, 5, 8);
        box(25, 27, 2, 4, paper);
        box(12, 24, 7, 10);
        box(13, 25, 5, 4, white);
        box(14, 30, 3, 2, white);
      }
    }
    // Hair, ears and face
    box(11, 5, 20, 13);
    box(13, 4, 16, 16);
    box(16, 14, 16, 7);
    box(20, 15, 10, 7);
    box(15, 9, 14, 9, white);
    box(18, 11, 12, 8, white);
    box(20, 16, 8, 4, white);
    box(12, 13, 5, 5);
    box(13, 14, 3, 2, white);
    box(15, 14, 2, 3, white);
    box(10, 5, 5, 10);
    box(9, 8, 3, 5);
    box(8, 6, 3, 2);
    box(10, 13, 2, 3);
    box(12, 4, 20, 6);
    box(14, 3, 16, 5);
    box(18, 2, 10, 2);
    box(13, 1, 2, 3);
    box(15, 2, 2, 3);
    box(20, 0, 2, 3);
    dot(22, 0);
    box(29, 6, 5, 3);
    box(30, 9, 2, 2);
    box(27, 8, 3, 2);
    box(24, 9, 3, 2);
    box(14, 8, 6, 5);
    box(16, 11, 2, 4);
    box(20, 8, 3, 3);
    box(20, 11, 1, 1);
    box(14, 6, 3, 1, grey);
    box(17, 5, 5, 1, grey);
    box(24, 5, 2, 1, grey);
    if (hurt) {
      [
        [20, 12],
        [26, 12],
      ].forEach(([x, y]) => {
        line(x, y, x + 2, y + 2);
        line(x + 2, y, x, y + 2);
      });
      box(23, 17, 3, 2);
    } else {
      if (!blink) {
        box(21, 12, 2, 4);
        box(28, 12, 2, 4);
      } else {
        box(20, 14, 3, 1);
        box(27, 14, 3, 1);
      }
      box(18, 16, 2, 1, mid);
      box(27, 16, 2, 1, mid);
      if (run || jump) {
        box(24, 17, 3, 2);
        dot(26, 17, white);
      } else {
        box(24, 17, 2, 1);
        dot(26, 16);
      }
    }
    pen.restore();
  });
  return outline(raw);
}
const boys = Array.from({ length: 13 }, (_, i) => boy(i));
function bird(f) {
  return outline(
    layer(37, 30, () => {
      // Tail
      poly([22, 15, 36, 10, 35, 14, 32, 16, 35, 16, 33, 18, 24, 21]);
      box(29, 15, 3, 1, grey);
      if (f === 0) poly([12, 12, 11, 5, 10, 2, 13, 3, 20, 11]);
      // Body
      box(8, 12, 17, 10);
      box(11, 20, 11, 3);
      box(17, 15, 11, 5);
      box(24, 14, 6, 4);
      box(6, 9, 11, 10);
      box(8, 8, 7, 1);
      box(5, 11, 2, 5);
      box(2, 13, 6, 3);
      box(0, 15, 7, 1);
      box(4, 16, 4, 1);
      box(3, 17, 5, 1);
      box(8, 11, 4, 4, white);
      box(9, 12, 2, 2);
      box(8, 10, 3, 1);
      dot(8, 11);
      dot(11, 14);
      box(14, 21, 1, 3);
      box(13, 24, 2, 1);
      box(18, 21, 1, 4);
      box(17, 24, 2, 1);
      if (f === 0) {
        poly([15, 14, 19, 7, 25, 3, 29, 1, 31, 1, 29, 6, 34, 4, 32, 9, 35, 8, 31, 13, 25, 17, 18, 17]);
        line(19, 13, 23, 8, dark);
        line(24, 8, 27, 6, grey);
        line(24, 14, 28, 11, grey);
      } else if (f === 1) {
        poly([16, 13, 22, 10, 36, 6, 33, 11, 36, 10, 31, 16, 23, 19, 17, 19]);
        box(21, 13, 4, 1, grey);
        box(25, 12, 5, 1, grey);
        line(24, 16, 30, 14, dark);
      } else {
        poly([15, 16, 24, 15, 30, 20, 34, 25, 30, 24, 32, 27, 28, 26, 29, 29, 25, 28, 20, 24, 17, 21]);
        line(19, 17, 23, 17, grey);
        line(24, 18, 28, 21, dark);
        line(21, 20, 25, 24, grey);
        box(18, 21, 2, 4, ink);
      }
    }),
  );
}
const crows = [bird(0), bird(1), bird(2)];
let graduated = false;
export function graduateCrows(value) {
  graduated = value;
}
function crowAt(x, y, t) {
  const f = [0, 1, 2, 1][floor(t * 8) % 4];
  const lift = round(1.75 * sin(t * 12));
  place(crows[f], x - 19, y - 16 + lift);
  if (graduated) {
    const a = round(x) - 9,
      top = round(y) + lift - 12;
    box(a - 11, top - 2, 23, 4, paper);
    box(a - 6, top, 12, 6, paper);
    box(a - 5, top, 10, 5);
    box(a - 10, top - 1, 21, 2);
    box(a - 7, top - 2, 15, 4);
    box(a - 3, top - 3, 7, 6);
    box(a - 9, top, 1, 7);
    box(a - 10, top + 6, 3, 3);
    box(a - 3, top, 7, 1, grey);
  }
}
const cone = outline(
  layer(23, 25, () => {
    box(0, 21, 23, 4);
    box(2, 19, 19, 3);
    box(2, 22, 17, 1, mid);
    poly([10, 1, 14, 1, 20, 20, 3, 20]);
    box(10, 0, 4, 1);
    poly([9, 7, 14, 7, 15, 11, 8, 11], white);
    poly([6, 15, 16, 15, 17, 18, 5, 18], white);
    dot(11, 2, white);
    box(10, 4, 1, 2, grey);
  }),
);
const rail = outline(
  layer(37, 26, () => {
    for (let x of [4, 28]) {
      box(x, 10, 5, 15);
      box(x - 3, 24, 11, 2);
      box(x + 1, 14, 1, 8, paper);
      box(x, 0, 5, 4);
    }
    box(0, 3, 37, 11);
    box(2, 5, 33, 7, white);
    for (let x = 1; x <= 31; x += 10)
      for (let j = 0; j < 7; j++) box(x + 4 - floor(j * 0.8), 5 + j, 5, 1);
  }),
);
const gift = outline(
  layer(19, 21, () => {
    box(7, 0, 5, 2);
    box(6, 1, 2, 4);
    box(11, 1, 2, 4);
    box(5, 4, 9, 2);
    box(4, 6, 11, 9);
    box(3, 10, 13, 5);
    box(2, 14, 15, 3);
    box(1, 16, 17, 2);
    box(7, 18, 5, 2);
    box(8, 20, 3, 1);
    box(6, 7, 7, 7, grey);
    box(6, 7, 4, 2, white);
    box(5, 10, 2, 4, white);
    box(13, 11, 1, 3, mid);
    box(4, 15, 11, 1, white);
    dot(9, 19, paper);
  }),
);
const bomb = outline(
  layer(14, 18, () => {
    box(5, 0, 3, 5);
    box(4, 4, 5, 4);
    box(3, 7, 9, 4);
    box(1, 10, 12, 6);
    box(3, 15, 8, 3);
    box(6, 4, 1, 4, white);
    box(5, 8, 3, 6, white);
    box(3, 11, 8, 3, white);
    box(5, 14, 4, 2, paper);
    dot(9, 10, paper);
    dot(4, 13, mid);
  }),
);
const mess = outline(
  layer(32, 14, () => {
    box(2, 10, 27, 4);
    box(6, 7, 19, 5);
    box(10, 4, 12, 7);
    box(12, 2, 8, 6);
    box(12, 0, 4, 3);
    box(14, 3, 3, 2, paper);
    box(12, 5, 8, 3, white);
    box(8, 9, 15, 2, white);
    box(23, 11, 3, 1, white);
    box(4, 11, 3, 1, white);
    box(1, 6, 3, 2);
    box(26, 5, 3, 2);
    box(30, 9, 2, 2);
  }),
);
function samples() {
  use($('amulet'), () => place(gift, 0, 0));
  use($('birdmark'), () => place(crows[1], -3, -4));
  use($('sample1'), () => {
    place(cone, 0, -1);
    place(mess, 15, 10);
  });
  use($('sample2'), () => place(crows[0], 0, -1));
  use($('sample3'), () => {
    place(gift, 9, 1);
    cross(4, 10);
    cross(34, 16, 2);
  });
}

// Scenery is rendered into reusable strips; geometry, shadows and leaf clusters use a fixed seed.
function type(text, x, y, size, color = ink, face = 'sans-serif', weight = 700) {
  pen.font = weight + ' ' + size + 'px ' + face;
  pen.fillStyle = color;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillText(text, round(x), round(y));
}
// The campus is a silhouette strip, one screen per 100 m. Keep the
// foreground black for the things the runner can hit or collect.
let W, H, G, px, blockWidth, street, cover, road, cloud;
const stops = ['东门', '京师广场', '图书馆', '京师学堂'];
const shadow = '#818181',
  slate = '#a9a9a9',
  stone = '#d0d0d0',
  mist = '#e8e8e8';
function crown(x, y, s = 1) {
  pen.save();
  pen.translate(round(x), round(y));
  pen.scale(s, s);
  // Rounded blocks with large stepped corners and two flat ink values.
  box(-2, -36, 5, 36, shadow);
  box(-5, -2, 11, 2, shadow);
  line(0, -17, -12, -29, shadow, 3);
  line(0, -22, 10, -32, shadow, 3);
  for (const [a, b, w, h] of [
    [-17, -72, 33, 45],
    [-24, -64, 47, 33],
    [-30, -55, 59, 19],
    [-12, -78, 20, 7],
    [15, -68, 5, 10],
  ])
    box(a, b, w, h, slate);
  for (const [a, b, w, h] of [
    [-21, -63, 34, 19],
    [-28, -55, 49, 16],
    [-13, -70, 22, 16],
    [-7, -75, 14, 6],
    [14, -60, 4, 7],
    [-22, -45, 13, 11],
    [0, -46, 11, 7],
  ])
    box(a, b, w, h, stone);
  box(-18, -58, 4, 4, paper);
  box(-14, -62, 7, 4, paper);
  box(-6, -67, 8, 4, paper);
  box(-3, -39, 4, 4, slate);
  box(8, -44, 4, 4, slate);
  box(17, -52, 4, 4, slate);
  box(-1, -35, 3, 14, shadow);
  line(1, -25, -8, -34, shadow, 3);
  pen.restore();
}
function bushes(x, y, w) {
  for (let i = 0; i < w - 15; i += 21) {
    const h = (i % 4) * 2 + 10;
    box(x + i, y - h, 21, h, stone);
    box(x + i + 4, y - h - 4, 13, 5, stone);
    box(x + i + 12, y - 7, 9, 7, slate);
  }
}
function gate(x, y) {
  pen.save();
  pen.translate(round(x), round(y));
  box(-47, -63, 93, 8, shadow);
  box(-47, -64, 93, 5, slate);
  box(-42, -68, 9, 68, slate);
  box(-42, -55, 4, 55, shadow);
  box(22, -74, 15, 74, shadow);
  box(37, -70, 5, 70, stone);
  box(-32, -21, 28, 21, stone);
  box(-34, -23, 32, 4, slate);
  box(-28, -17, 20, 7, paper);
  box(-19, -17, 2, 7, slate);
  for (let i = 0; i < 3; i++) type('北师大'[i], 29, -60 + i * 15, 12, white);
  pen.restore();
}
function lamp(x, y) {
  box(x - 1, y - 52, 3, 52, slate);
  box(x - 3, y - 8, 7, 8, slate);
  box(x - 5, y - 60, 11, 11, shadow);
  box(x - 3, y - 58, 7, 7, paper);
  box(x - 7, y - 62, 15, 3, shadow);
  box(x - 3, y - 65, 7, 3, shadow);
}
function roof(x, y, w) {
  box(x - w / 2, y, w, 3, shadow);
  box(x - w / 2 + 4, y + 3, w - 8, 3, stone);
}
function mainBuilding(x, y) {
  pen.save();
  pen.translate(round(x), round(y));
  box(-87, -54, 174, 54, mist);
  roof(0, -55, 184);
  for (let side of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        let a = side * (39 + 10 * i);
        box(a - 3, -44 + 12 * j, 6, 8, slate);
        box(a - 3, -44 + 12 * j, 6, 2, shadow);
      }
    box(side * 30 - 3, -51, 6, 51, stone);
  }
  box(-26, -69, 52, 69, stone);
  box(-23, -61, 46, 61, paper);
  roof(0, -68, 69);
  roof(0, -77, 60);
  box(-22, -71, 44, 3, slate);
  for (let a = -20; a <= 20; a += 8) box(a - 2, -59, 4, 45, slate);
  box(0, -98, 2, 21, shadow);
  box(2, -97, 13, 8, shadow);
  box(15, -95, 6, 8, shadow);
  pen.restore();
}
function emblem(x, y) {
  box(x - 61, y - 18, 122, 18, shadow);
  box(x - 65, y - 2, 130, 2, slate);
  for (let i = 0; i < 6; i++)
    type(
      '北京师范大学'[i],
      x - 44 + 17.5 * i,
      y - 9,
      14,
      white,
      '"Kaiti SC","KaiTi","Noto Serif CJK SC",serif',
    );
}
function bellCourt(x, y) {
  pen.save();
  pen.translate(round(x), round(y));
  for (let side of [-1, 1]) {
    box(side * 27 - 3, -66, 6, 66, shadow);
    box(side * 27 - 6, -7, 12, 7, slate);
    box(side * 27 - 8, -64, 16, 6, shadow);
  }
  box(-34, -69, 68, 6, shadow);
  roof(0, -75, 78);
  box(-2, -68, 5, 17, shadow);
  box(-9, -54, 18, 6, slate);
  box(-13, -49, 26, 23, slate);
  box(-16, -32, 32, 9, shadow);
  box(-18, -26, 36, 5, shadow);
  box(-3, -21, 6, 7, shadow);
  box(-5, -15, 10, 3, shadow);
  box(-9, -46, 4, 11, paper);
  box(-14, -29, 28, 2, stone);
  box(-40, -3, 80, 3, shadow);
  pen.restore();
}
// Beijing campus, front elevation. The tall central block steps down at both
// sides. Only the seal beside the entrance inscription is round.
function library(x, y) {
  pen.save();
  pen.translate(Math.round(x), Math.round(y));
  const slab = '#cdcdcd',
    pale = '#e2e2e2',
    shadow = '#a8a8a8',
    deep = '#757575',
    window = '#8c8c8c',
    lit = '#eeeeee';
  const rect = (x, y, w, h, c) => box(x, y, w, h, c);
  function sash(x, y, w, h) {
    rect(x, y, w, h, window);
    rect(x, y, w, 1, deep);
    rect(x, y + h, w, 1, lit);
    if (w > 4) rect(x + Math.floor(w / 2), y + 1, 1, h - 1, slab);
  }
  function shaft(x, top, bottom, width) {
    rect(x - width / 2 - 1, top, width + 2, bottom - top, shadow);
    rect(x - width / 2, top, width, bottom - top, pale);
    rect(x - width / 2, top + 1, width, 1, lit);
    rect(x + width / 2 - 2, top + 1, 2, bottom - top, shadow);
    rect(x - 4, top + 6, 7, bottom - top - 6, deep);
    rect(x - 3, top + 7, 5, bottom - top - 7, window);
    rect(x - 1, top + 6, 1, bottom - top - 6, shadow);
    for (let z = top + 10; z < bottom; z += 4) rect(x - 4, z, 7, 1, shadow);
  }
  // Recessed top floor under a floating horizontal eave.
  rect(-65, -103, 130, 93, slab);
  rect(-70, -107, 140, 3, shadow);
  rect(-68, -104, 136, 2, deep);
  rect(-64, -102, 128, 6, window);
  for (let i = -60; i <= 60; i += 10) rect(i, -102, 1, 6, slab);
  rect(-65, -96, 130, 1, lit);
  for (let row = 0; row < 12; row++) {
    let z = -94 + row * 5;
    rect(-65, z + 3, 130, 1, '#c0c0c0');
    for (const side of [-1, 1]) {
      for (const offset of [12, 19, 26, 33, 53, 60]) sash(side * offset - 2, z, 4, 3);
    }
    sash(-6, z, 12, 3);
  }
  for (const side of [-1, 1]) {
    shaft(43 * side, -114, -39, 14);
    rect(side * 43 - 6, -111, 5, 1, shadow);
    rect(side * 43 + 1, -111, 5, 1, shadow);
    const a = side < 0 ? -95 : 64;
    rect(a, -47, 31, 46, slab);
    rect(a - 1, -48, 33, 2, shadow);
    for (let row = 0; row < 5; row++) {
      rect(a, -45 + row * 8, 31, 1, pale);
      for (let k = 0; k < 3; k++) sash(a + 4 + k * 10, -43 + row * 8, 5, 5);
    }
    rect(side * 62 - 6, -60, 12, 59, shadow);
    shaft(side * 57, -62, 0, 18);
  }
  rect(-47, -41, 94, 40, pale);
  for (let z = -40; z <= -24; z += 7) {
    rect(-46, z + 4, 92, 1, slab);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) sash(s * (13 + i * 9) - 2, z, 5, 4);
    sash(-6, z, 13, 4);
  }
  rect(-46, -24, 92, 14, slab);
  rect(-46, -25, 92, 1, lit);
  rect(-46, -11, 92, 2, shadow);
  rect(-40, -9, 80, 8, '#606060');
  rect(-39, -8, 78, 3, window);
  for (let i = -36; i <= 36; i += 6) rect(i, -8, 1, 7, shadow);
  for (const a of [-28, -6, 16]) {
    rect(a, -5, 12, 5, '#505050');
    rect(a + 5, -5, 1, 5, shadow);
  }
  oval(-23, -18, 5, 5, deep);
  oval(-23, -18, 4, 4, pale);
  oval(-23, -18, 3, 3, window);
  rect(-24, -20, 3, 3, lit);
  rect(-23, -17, 1, 2, lit);
  for (let i = 0; i < 3; i++)
    type('图书馆'[i], -8 + 15 * i, -17, 12, '#545454', '"KaiTi","Noto Serif CJK SC",serif', 900);
  rect(-46, -1, 92, 1, deep);
  rect(-49, 0, 98, 1, pale);
  for (const s of [-1, 1]) {
    const a = s * 76;
    rect(a, -22, 1, 22, deep);
    line(a, -21, a - 5, -24, deep);
    line(a, -21, a + 5, -24, deep);
    rect(a - 7, -24, 5, 1, lit);
    rect(a + 3, -24, 5, 1, lit);
    rect(a - 8, -3, 17, 3, deep);
    rect(a - 6, -5, 12, 3, shadow);
  }
  pen.restore();
}
function academy(x, y) {
  pen.save();
  pen.translate(round(x), round(y));
  box(-46, -82, 92, 12, stone);
  box(-34, -90, 68, 10, stone);
  box(-21, -95, 42, 8, slate);
  roof(0, -97, 51);
  box(-71, -76, 142, 76, mist);
  roof(0, -76, 154);
  for (let i = 0; i < 11; i++) {
    let a = -60 + i * 12;
    box(a - 3, -65, 6, 52, slate);
    box(a - 3, -65, 6, 3, shadow);
  }
  box(-27, -38, 54, 38, stone);
  box(-15, -25, 30, 25, shadow);
  box(-13, -23, 12, 23, paper);
  box(2, -23, 11, 23, paper);
  box(-32, -45, 64, 18, shadow);
  type('京師學堂', 0, -35, 12, paper, 'serif');
  pen.restore();
}

function campus() {
  blockWidth = W;
  const base = 120;
  street = layer(4 * W, 124, () => {
    for (let zone = 0; zone < 4; zone++) {
      pen.save();
      pen.translate(zone * W, 0);
      const cx = round(W * 0.734),
        g = base;
      // Isolated marks and open paper around each landmark.
      box(0, g - 1, W, 2, slate);
      bushes(round(0.21 * W), g, round(0.14 * W));
      bushes(cx - 110, g, 38);
      bushes(cx + 74, g, 45);
      crown(0.303 * W, g, 0.74);
      crown(0.359 * W, g, 0.44);
      if (zone === 0) gate(W * 0.104, g);
      else if (zone === 1) {
        lamp(0.12 * W, g);
        crown(0.18 * W, g, 0.56);
      } else {
        crown(0.14 * W, g, 0.82);
        lamp(0.22 * W, g);
      }
      if (zone === 0 || zone === 1) {
        mainBuilding(cx, g - 2);
        if (zone === 0) emblem(cx, g);
        else bellCourt(cx, g);
      } else if (zone === 2) library(cx, g);
      else academy(cx, g);
      if (W >= 540) lamp(0.547 * W, g);
      crown(W * 0.013, g, 1.22);
      crown(0.927 * W, g, 0.73);
      if (zone === 3) crown(W * 1.013, g, 1.22);
      pen.restore();
    }
  });
  buildSnowLine(street);
  cover = layer(W, 124, () => {
    const x = round(W * 0.741);
    box(0, 119, W, 2, slate);
    gate(0.107 * W, 120);
    crown(0.012 * W, 120, 1.11);
    crown(0.335 * W, 120, 0.64);
    crown(0.37 * W, 120, 0.39);
    bushes(round(0.225 * W), 120, round(0.095 * W));
    bushes(x - 113, 120, 42);
    library(x, 120);
    crown(0.987 * W, 120, 0.98);
    if (W > 615) lamp(W * 0.54, 120);
    // Six-character school name on the entrance pillar.
    const a = round(0.107 * W) + 29;
    box(a - 7, 34, 15, 86, shadow);
    box(a + 8, 39, 5, 80, stone);
    for (let i = 0; i < 6; i++) type('北京师范大学'[i], a, 44 + i * 13, 11, white);
  });
  road = layer(512, 48, () => {
    let r = seed(12);
    box(0, 16, 512, 2, ink);
    for (let i = 0; i < 22; i++) {
      const a = round(r() * 512);
      box(a, 20 + floor(r() * 9), 2 + floor(r() * 5), 1, r() > 0.55 ? mid : grey);
      if (i % 4 === 0) box(a, 17, 8, 2, ink);
    }
    for (let x of [15, 111, 262, 389, 444]) {
      box(x, 12, 2, 4, dark);
      box(x + 2, 14, 5, 2, dark);
      box(x + 5, 11, 2, 3, dark);
      dot(x + 7, 10);
    }
  });
  cloud = layer(72, 22, () => {
    const parts = [
      [1, 15, 68, 5],
      [8, 10, 50, 8],
      [19, 5, 25, 6],
      [25, 1, 14, 6],
    ];
    for (let [x, y, w, h] of parts) box(x, y, w, h, stone);
    for (let [x, y, w, h] of parts) box(x + 2, y + 2, w - 4, h - 2, paper);
    box(2, 18, 66, 2, stone);
    box(9, 18, 15, 2, paper);
    box(40, 18, 6, 2, paper);
  });
}
function strip(src, left, top) {
  for (let x = -mod(round(left), src.width); x < W; x += src.width) place(src, x, top);
}
function skyBird(x, y, frame) {
  for (let sign of [-1, 1]) {
    box(x + (sign < 0 ? -3 : 0), y, 3, 2, grey);
    box(x + (sign < 0 ? -6 : 3), y + frame, 3, 2, grey);
  }
}
function scenery(travel, time, idle, distance, w = weatherState(distance)) {
  box(-3, -3, W + 6, H + 6, paper);
  paintSky(w, time, travel);
  pen.globalAlpha = w.cloudAlpha;
  for (let [a, b] of [
    [0.125, 0.26],
    [0.885, 0.22],
    [0.285, 0.45],
  ]) {
    const x = mod(a * W + 45 - time * 1.5 - travel * 0.042, W + 98) - 45;
    place(cloud, x - 36, H * b - 11);
  }
  const x = mod(0.794 * W + 35 - time * 3.4 - travel * 0.063, W + 98) - 35;
  for (let j = 0; j < 3; j++)
    skyBird(x + j * 17, H * 0.344 - (j === 1 ? 7 : 0), sin(time * 5 + j) > 0.1 ? -2 : 2);
  pen.globalAlpha = idle ? 1 : w.streetAlpha;
  if (idle) place(cover, 0, G - 148);
  else strip(street, (distance * blockWidth) / 100, G - 148);
  pen.globalAlpha = 1;
  strip(road, travel, G - 16);
  paintAir(w, time, travel);
}

function resizeWorld() {
  const a = screen.clientWidth / Math.max(1, screen.clientHeight);
  if (!(a > 0)) return;
  W = clamp(round(388 * a), 420, 1440);
  H = round(W / a);
  G = round(H * 0.793);
  px = round(max(44, min(W * 0.197, 184)));
  if (!isFinite(H) || H < 1 || W < 1) return;
  screen.width = W * 2;
  screen.height = H * 2;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.imageSmoothingEnabled = false;
  campus();
}

export {
  use,
  $,
  screen,
  pen,
  ink,
  dark,
  grey,
  mid,
  paper,
  dot,
  line,
  box,
  place,
  oval,
  cross,
  lives,
  icon,
  paintScore,
  paintHi,
  logo,
  samples,
  boys,
  cone,
  mess,
  bomb,
  gift,
  rail,
  crowAt,
  W,
  H,
  G,
  px,
  blockWidth,
  scenery,
  stops,
  type,
  resizeWorld,
  mod,
  clamp,
};
