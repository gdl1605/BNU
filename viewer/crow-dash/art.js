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
function crowAt(x, y, t) {
  const f = [0, 1, 2, 1][floor(t * 8) % 4];
  place(crows[f], x - 19, y - 16 + round(1.75 * sin(t * 12)));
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
function hatch(x, y, w, h, c, parity = 0) {
  for (let j = 0; j < h; j++) for (let i = (j + parity) % 2; i < w; i += 2) dot(x + i, y + j, c);
}
function leaves(x, y, r, rnd, colors) {
  const [aa, bb, cc, dd] = colors;
  let blobs = [];
  for (let i = 0; i < 17; i++) {
    const a = rnd() * PI * 2,
      d = r * (0.35 + 0.48 * rnd());
    blobs.push([round(x + d * cos(a)), round(y + d * 0.84 * sin(a)), round(r * (0.24 + 0.28 * rnd()))]);
  }
  blobs.push([x, y, round(0.84 * r)]);
  for (let [u, v, h] of blobs) oval(u, v, h, round(h * 0.85), dd);
  for (let [u, v, h] of blobs) oval(u - 1, v - 2, max(1, h - 1), max(1, round(h * 0.85) - 1), cc);
  for (let i = 0; i < 2 * r; i++) {
    const a = rnd() * PI * 2,
      d = r * sqrt(rnd()) * 1.04;
    let u = round(x + d * cos(a)),
      v = round(y + d * 0.8 * sin(a) - r * 0.18),
      h = round(r * (0.055 + rnd() * 0.18)),
      col = (v - y) * 1.6 + (u - x) * 0.6 + r * rnd() * 0.9 < r * 0.34 ? bb : cc;
    oval(u, v, h, max(1, h - 1), col);
    box(u - h - 1, v + 1, 3, 2, col);
    box(u + 1, v - h - 1, 2, 2, col);
  }
  for (let i = 0; i < r * r * 0.3; i++) {
    const a = rnd() * PI * 2,
      d = r * sqrt(rnd()) * 1.33;
    let u = round(x + d * cos(a)),
      v = round(y + d * 0.84 * sin(a));
    const val = (v - y) * 1.85 + (u - x) * 0.7 + r * (rnd() - 0.5) * 1.35;
    const c = val < -0.84 * r ? aa : val < 0.23 * r ? bb : val < r * 1.1 ? cc : dd;
    box(u, v, rnd() < 0.65 ? 2 : 1, 1, c);
    if (i % 4 === 0) {
      box(u + 1, v - 1, 2, 1, c);
      box(u - 2, v + 1, 1, 1, c);
    }
  }
}
const treetones = [paper, '#d8d9d2', '#b9bbb4', '#989a93'],
  treeNear = ['#eeeee8', '#d1d2ca', '#a8a9a2', '#7e807a'];
function tree(x, y, h, k, tones = treetones) {
  const rnd = seed(k),
    s = h / 100,
    w = max(2, round(6 * s));
  const fork = (u, v, a, b, th) => {
    line(x + u * s, y - v * s, x + a * s, y - b * s, tones[3], max(1, round(th * s)));
    if (th > 3) line(x + u * s, y - v * s, x + a * s, y - b * s, tones[1], max(1, round((th - 3) * s)));
  };
  fork(-3, 5, -2, 47, 7);
  fork(-1, 36, 6, 65, 4);
  fork(-2, 38, -20, 57, 4);
  fork(-1, 26, 13, 42, 5);
  fork(13, 42, 18, 58, 3);
  fork(13, 43, 27, 49, 2);
  fork(-7, 44, -12, 62, 2);
  fork(-1, 30, -17, 42, 2);
  fork(-16, 42, -21, 53, 2);
  box(x - w, y - 1, 2 * w, 2, tones[3]);
  box(x - w + 1, y - 4, 2 * w - 3, 3, tones[3]);
  box(x - w + 3, y - 8, w - 1, 7, tones[2]);
  for (let [a, b, r] of [
    [0, 59, 18],
    [-20, 55, 14],
    [24, 54, 12],
    [16, 69, 18],
    [-12, 69, 21],
    [1, 81, 17],
    [-24, 63, 10],
    [3, 62, 11],
  ]) {
    leaves(round(x + a * s), round(y - b * s), max(3, round(r * s)), rnd, tones);
  }
}
function shrub(x, y, w, h, k) {
  const r = seed(k);
  let off = 0;
  const c = ['#efefe9', '#d2d3cb', '#bfc0b9', '#a7a9a1'];
  while (off < w) {
    let rad = round(3 + r() * h * 0.58);
    leaves(x + off, y - rad * 0.45, rad, r, c);
    off += rad * 1.36;
  }
  box(x - 2, y - 1, w + 7, 3, c[3]);
  box(x - 4, y - 2, w + 5, 2, c[2]);
}
function windows(x, y, n, m, pitch, vpitch, w, h, c = '#b0b1ab', lit = '#ebebe4') {
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      let a = x + i * pitch,
        b = y + j * vpitch;
      box(a, b, w, h, c);
      box(a, b, w, 1, '#a1a29d');
      box(a, b + h, w, 1, paper);
      if (w >= 4) box(a + floor(w / 2), b, 1, h, lit);
      if (h >= 6) box(a, b + 2, w, 1, lit);
      if ((i * 5 + j * 3) % 7 == 0) box(a, b + 1, 1, h - 1, lit);
    }
  }
}
function mainBuilding(x, y) {
  pen.save();
  pen.translate(round(x), round(y));
  const wall = '#e5e6e0',
    side = '#c6c7c0',
    rim = '#969892',
    win = '#a3a59f';
  box(-104, -59, 208, 58, wall);
  box(-105, -61, 210, 3, side);
  box(-106, -63, 212, 1, rim);
  box(-105, -62, 210, 1, paper);
  box(-103, -58, 207, 1, rim);
  box(-101, -66, 202, 3, side);
  box(-109, -66, 218, 1, rim);
  box(-102, -67, 204, 1, paper);
  box(-97, -68, 194, 1, side);
  for (let j = 0; j < 5; j++) {
    box(-104, -55 + j * 10, 208, 2, side);
    box(-104, -55 + j * 10, 208, 1, paper);
  }
  for (let a of [-99, 35]) {
    windows(a, -53, 8, 5, 8, 10, 5, 7, win);
    for (let i = 0; i < 8; i++) box(a + i * 8 - 1, -55, 1, 45, '#f7f7f2');
  }
  for (let a of [-107, 94]) {
    box(a, -61, 13, 61, side);
    box(a + 2, -60, 9, 61, wall);
    windows(a + 4, -55, 1, 5, 6, 10, 5, 7);
  }
  box(-36, -65, 72, 64, side);
  box(-32, -74, 64, 68, wall);
  box(-30, -81, 60, 7, side);
  box(-29, -80, 58, 6, paper);
  for (let i = -27; i < 30; i += 4) box(i, -79, 2, 5, win);
  box(-35, -82, 70, 2, rim);
  box(-34, -83, 68, 1, paper);
  box(-29, -84, 58, 1, side);
  box(-40, -75, 80, 2, rim);
  box(-39, -76, 78, 1, paper);
  box(-36, -73, 72, 3, side);
  box(-34, -70, 68, 2, rim);
  box(-33, -68, 66, 1, paper);
  box(-32, -66, 64, 57, side);
  box(-27, -65, 54, 47, win);
  for (let a = -27; a <= 27; a += 6) {
    box(a, -65, 2, 49, paper);
    box(a + 2, -65, 1, 49, side);
  }
  for (let i = -62; i < -18; i += 9) {
    box(-26, i, 52, 1, wall);
    box(-26, i + 5, 52, 2, side);
  }
  for (let a of [-32, -23, -13, -3, 7, 17, 27]) {
    box(a, -67, 5, 52, wall);
    box(a, -65, 2, 50, paper);
    box(a + 4, -65, 1, 50, side);
  }
  box(-33, -18, 66, 3, paper);
  box(-35, -15, 70, 2, rim);
  box(-33, -13, 66, 12, win);
  for (let a = -32; a <= 32; a += 8) box(a, -14, 3, 13, wall);
  for (let a of [-27, 22]) {
    box(a, -87, 2, 3, side);
    box(a, -91, 1, 4, side);
  }
  box(0, -108, 1, 25, grey);
  box(-1, -109, 3, 2, grey);
  poly([1, -106, 7, -107, 15, -105, 21, -106, 18, -100, 20, -97, 12, -96, 6, -98, 1, -97], grey);
  box(3, -104, 2, 2, paper);
  pen.restore();
}
function signWall(x, y) {
  pen.save();
  pen.translate(round(x), round(y));
  box(-66, -1, 134, 3, '#bfc1ba');
  box(-64, -22, 128, 22, '#8a8b85');
  box(-62, -21, 124, 19, '#737570');
  box(-64, -23, 128, 1, '#a4a59f');
  box(-64, -24, 128, 1, paper);
  box(-64, -2, 128, 1, '#a4a59e');
  for (let i = -60; i < 62; i += 20) box(i, -21, 1, 19, '#7d7f79');
  const s = '北京师范大学';
  for (let j = 0; j < 6; j++)
    type(s[j], -46 + j * 18.5, -11, 15, white, '"STKaiti","KaiTi","Kaiti SC","Noto Serif CJK SC",serif');
  pen.restore();
}
function eastGate(x, y) {
  pen.save();
  pen.translate(round(x), round(y));
  const a = '#a3a49e',
    b = '#b5b6b0',
    c = '#d1d2cc';
  box(-68, -73, 132, 10, a);
  box(-68, -73, 132, 5, b);
  box(-65, -74, 132, 1, soft);
  box(-63, -85, 8, 85, a);
  box(-59, -85, 4, 85, soft);
  box(-49, -81, 4, 81, b);
  box(-46, -81, 2, 81, a);
  box(27, -92, 17, 92, grey);
  box(44, -88, 6, 88, b);
  box(53, -81, 5, 81, b);
  box(-66, -61, 93, 2, c);
  box(20, -84, 3, 84, a);
  box(-57, -24, 34, 23, c);
  box(-59, -26, 37, 3, b);
  windows(-54, -21, 5, 1, 6, 12, 4, 11);
  for (let i = 0; i < 6; i++) type('北京师范大学'[i], 35, -83 + 12 * i, 10, paper, 'serif');
  pen.restore();
}
function stacks(x, y, variant) {
  pen.save();
  pen.translate(round(x), round(y));
  let a = variant ? 71 : 61;
  box(-80, -a, 160, a, '#ddded8');
  box(-83, -a, 166, 2, mid);
  box(-80, -a + 3, 160, 3, soft);
  windows(-75, -a + 8, 19, 5, 8, 10, 5, 7);
  if (!variant) {
    box(-24, -71, 48, 71, soft);
    box(-22, -71, 44, 70, faint);
    box(-27, -73, 54, 4, mid);
    box(-23, -79, 46, 4, soft);
    box(-22, -78, 44, 5, faint);
    box(-28, -80, 56, 2, grey);
    for (let j = 0; j < 6; j++) {
      box(-18 + 7 * j, -51, 3, 48, mid);
      box(-18 + 7 * j, -51, 1, 48, '#a8a9a4');
    }
    type('图书馆', 0, -60, 11, grey, 'serif');
  } else {
    box(-28, -86, 56, 83, faint);
    box(-30, -87, 60, 2, mid);
    box(-25, -100, 50, 11, soft);
    box(-27, -90, 54, 3, mid);
    box(-20, -104, 40, 4, soft);
    windows(-20, -83, 5, 7, 9, 11, 5, 8);
    box(-27, -22, 54, 17, grey);
    type('京师学堂', 0, -13, 11, paper, 'serif');
  }
  pen.restore();
}
function bellTower(x, y) {
  pen.save();
  pen.translate(round(x), round(y));
  const a = '#868882',
    b = '#a8a9a2',
    c = '#c4c6bf';
  box(-30, -4, 61, 4, b);
  box(-26, -7, 52, 4, c);
  for (let i of [-23, 19]) {
    box(i, -57, 5, 50, a);
    box(i + 1, -55, 2, 48, c);
    box(i - 2, -11, 9, 5, b);
    box(i - 2, -54, 8, 3, b);
  }
  box(-26, -58, 52, 5, a);
  box(-27, -60, 54, 3, b);
  box(-24, -63, 48, 4, c);
  box(-6, -55, 12, 5, a);
  box(-3, -51, 6, 8, grey);
  box(-9, -46, 18, 4, a);
  box(-11, -43, 22, 17, b);
  box(-13, -30, 26, 8, a);
  box(-16, -24, 32, 3, b);
  box(-8, -41, 3, 12, soft);
  box(7, -41, 2, 15, a);
  box(-2, -22, 4, 6, a);
  box(-3, -17, 6, 3, a);
  pen.restore();
}
function lamp(x, y, h = 71) {
  x = round(x);
  y = round(y);
  const c = '#747670';
  box(x - 1, y - h, 2, h, c);
  box(x - 3, y - 11, 6, 10, c);
  box(x - 4, y - 3, 8, 3, c);
  box(x - 1, y - 10, 1, 7, mid);
  box(x - 4, y - h, 8, 2, c);
  box(x - 3, y - h + 2, 6, 2, grey);
  box(x - 5, y - h - 8, 10, 8, c);
  box(x - 4, y - h - 9, 8, 8, paper);
  box(x, y - h - 8, 1, 7, soft);
  box(x - 6, y - h - 10, 12, 2, c);
  box(x - 4, y - h - 12, 8, 2, c);
  box(x - 1, y - h - 15, 2, 4, c);
}
function fence(a, b, y) {
  box(a, y - 15, b - a, 1, mid);
  box(a, y - 12, b - a, 1, '#c7c8c1');
  box(a, y - 2, b - a, 2, mid);
  for (let i = a; i < b; i += 4) box(i, y - 14, 1, 13, mid);
  for (let i = a; i < b; i += 36) {
    box(i, y - 17, 4, 17, mid);
    box(i - 1, y - 19, 6, 2, mid);
  }
}
function bike(x, y) {
  const c = '#8f918a';
  for (let i of [-9, 9]) {
    for (let a = 0; a < 6.29; a += 0.09) dot(x + i + 7 * cos(a), y - 7 + 7 * sin(a), c);
    line(x + i, y - 7, x, y - 7, c);
  }
  line(x - 9, y - 7, x - 3, y - 16, c);
  line(x - 3, y - 16, x + 6, y - 16, c);
  line(x + 6, y - 16, x + 9, y - 7, c);
  line(x, y - 7, x - 5, y - 18, c);
  line(x, y - 7, x + 6, y - 16, c);
  box(x - 7, y - 19, 6, 2, c);
  line(x + 6, y - 16, x + 6, y - 21, c);
  box(x + 3, y - 22, 6, 1, c);
  box(x + 8, y - 20, 6, 4, mid);
}
function roadSign(x, y, txt, side = 1) {
  x = round(x);
  y = round(y);
  box(x - 1, y - 51, 3, 51, grey);
  box(x, y - 52, 1, 52, mid);
  box(x - 2, y - 53, 5, 2, grey);
  const w = max(38, txt.length * 11 + 14);
  box(x - floor(w / 2), y - 50, w, 15, grey);
  box(x + floor(w / 2) * side, y - 49, side * 2, 13, grey);
  type(txt, x - side * 3, y - 42, 10, white);
  line(x + side * (w / 2 - 7), y - 46, x + side * (w / 2 - 4), y - 43, white);
  line(x + side * (w / 2 - 7), y - 40, x + side * (w / 2 - 4), y - 43, white);
}

let W, H, G, px, street, road, clouds, skyline, blockWidth;
const stops = ['东门', '京师广场', '图书馆', '京师学堂'];
// Screen the still layers only once, using the original pixel grid as a
// two-times printed texture. Outlines use darker ink than interior hatching.
function printLayer(source, kind) {
  const width = source.width,
    height = source.height;
  const a = source.getContext('2d').getImageData(0, 0, width, height).data;
  const pattern = [0, 10, 3, 13, 8, 4, 15, 6, 2, 12, 1, 11, 14, 7, 9, 5];
  const target = layer(width * 2, height * 2, () => {
    const img = pen.createImageData(width * 2, height * 2);
    const out = img.data;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4,
          alpha = a[i + 3];
        if (!alpha) continue;
        let v = a[i + 1];
        let edge = 0;
        if (kind === 'street' && v < 239) {
          const above = i - width * 4,
            left = i - 4;
          if (!a[above + 3] || !a[left + 3]) edge = 38;
          else edge = min(48, max(0, (a[above + 1] - v) * 0.54, (a[left + 1] - v) * 0.44));
        }
        let density = clamp((250 - v) * (v < 160 ? 1.09 : 1.02) + edge, 0, 240);
        if (kind === 'sky') density *= 0.78;
        for (let a1 = 0; a1 < 2; a1++)
          for (let a2 = 0; a2 < 2; a2++) {
            let xx = x * 2 + a2,
              yy = y * 2 + a1,
              p = (yy * width * 2 + xx) * 4;
            let shade = pattern[(yy % 4) * 4 + (xx % 4)];
            const inked = density > shade * 13 + 10;
            const tone = inked ? max(22, v - 87 - edge) : min(250, v + 48);
            out[p] = out[p + 1] = out[p + 2] = tone;
            out[p + 3] = alpha;
          }
      }
    pen.putImageData(img, 0, 0);
  });
  return target;
}
function campus() {
  const w = (blockWidth = max(500, W)),
    base = 174;
  street = layer(4 * w, base + 5, () => {
    const span = w * 4,
      y = base;
    const rnd = seed(126);
    // Distant poplars and shrubs
    for (let x = 0; x < span; x += 16 + floor(rnd() * 9)) {
      let d = round(12 + rnd() * 19);
      oval(x, y - 20, 12, d, '#e3e4dd');
      oval(x + 4, y - 13, 10, d, '#dcded7');
    }
    const center = round(W * (W > 470 ? 0.745 : 0.735)),
      east = W < 490 ? -114 : round(W * 0.08);
    mainBuilding(center, y - 6);
    if (east > 0) eastGate(east, y - 1);
    for (let i = 1; i < 4; i++) {
      const b = i * w + round(w * 0.55);
      if (i === 1) mainBuilding(b, y - 6);
      else stacks(b, y - 3, i === 3);
      if (i === 2) eastGate(i * w + 60, y);
    }
    for (let i = 0; i < span; i += w) {
      if (i === 0) {
        tree(round(W * 0.3), y - 2, 68, 34);
        tree(round(W * 0.37), y - 5, 43, 55);
        tree(center - 113, y - 6, 73, 43);
        tree(center + 113, y - 6, 89, 39);
      } else {
        tree(i + round(w * 0.3), y - 5, 84, 37 + i);
        tree(i + round(w * 0.79), y - 6, 101, 14 + i);
        tree(i + round(w * 0.12), y - 1, 80, 26 + i);
        tree(i + round(w * 0.85), y - 6, 81, 121 + i);
      }
      for (let x = 0; x < w; x += 47) {
        if (i === 0 && x < 0.2 * W) continue;
        shrub(x + i, y - 6, 51, 11 + floor(rnd() * 11), x + i);
      }
    }
    fence(0, span, y - 2);
    if (east > 0) {
      box(east - 44, y - 15, 63, 15, '#e8e9e3');
      box(east - 44, y - 16, 63, 2, '#e0e1db');
    }
    for (let i = 1; i < 4; i++) {
      let x = round(i * w + 0.55 * w);
      if (i === 1) bellTower(x, y);
      else roadSign(x + 90, y, stops[i]);
      bike(x - 122, y);
      bike(x - 96, y);
      lamp(x - 144, y);
      lamp(x + 137, y);
    }
    for (let x = 0; x < span; x += 52) {
      if (Math.abs(x - center) > 72) shrub(x, y - 2, 54, 10, 10 + x);
    }
    if (W >= 440) {
      lamp(round(W * 0.24), y, 66);
      bike(round(W * 0.315), y - 1);
      bike(round(W * 0.36), y - 1);
    }
    tree(W < 440 ? -10 : 7, y, W < 400 ? 121 : 150, 987, treeNear);
    tree(round(W * 0.972) + 15, y, W < 440 ? 96 : 142, 625, treeNear);
    if (W > 570) {
      tree(W - 32, y, 82, 112);
      tree(W * 0.056, y - 2, 80, 73);
    }
    if (W > 435) roadSign(round(W * 0.092), y - 2, '东门', -1);
    signWall(center, y);
    if (W >= 490) lamp(center + 80, y, 79);
    if (W > 330) lamp(center - 86, y, 65);
    for (let x = 0; x < span; x += w) {
      if (x > 0) {
        tree(x + 6, y, 115, 84 + x, treeNear);
        bike(x + 18, y);
        bike(x + 38, y);
      }
      if (x >= W || W < w) shrub(x + w - 91, y, 95, 17, x + 671);
    }
    if (W < w) tree(w - 12, y, 105, 31);
    box(0, y + 2, span, 3, paper);
    box(0, y + 1, span, 1, '#9c9e97');
    box(0, y + 3, span, 1, soft);
  });
  skyline = layer(825, 115, () => {
    const rand = seed(1392);
    let x = 0;
    while (x < 825) {
      const w = 14 + floor(rand() * 40),
        h = 35 + floor(rand() * 51),
        y = 115 - h;
      box(x, y, w, h, '#eeeee8');
      box(x, y, w, 2, '#e1e2db');
      box(x + floor(w * 0.54), y - 4, 9, 4, '#e1e2db');
      if (rand() > 0.65) {
        box(x + 6, y - 12, 1, 12, soft);
        box(x + 5, y - 13, 3, 2, soft);
      }
      box(x, y, 4, h, '#e4e5de');
      for (let i = x + 7; i < x + w - 4; i += 5)
        for (let b = y + 5; b < 108; b += 7) box(i, b, 3, 4, '#e1e2dc');
      x += w + floor(rand() * 8);
    }
  });
  road = layer(530, 58, () => {
    const rnd = seed(1223);
    box(0, 20, 530, 2, ink);
    box(0, 22, 530, 1, mid);
    for (let i = 0; i < 53; i++) {
      const x = floor(rnd() * 528),
        w = 2 + floor(rnd() * 12);
      box(x, 22, w, 1, dark);
      if (i % 4 === 0) {
        box(x + 1, 23, 2, 2, ink);
        box(x + 2, 25, 1, 1, ink);
        dot(x + 5, 24);
      }
    }
    for (let j = 0; j < 66; j++) {
      let x = rnd() * 530,
        y = 25 + rnd() * 16;
      box(x, y, 1 + floor(rnd() * 5), 1, rnd() < 0.52 ? mid : grey);
      if (j % 4 == 0) box(x + 3, y + 1, 2, 1, soft);
      if (j % 8 === 0) box(x, 22, 3 + floor(rnd() * 10), 1, ink);
    }
    for (let i = 0; i < 34; i++) {
      let x = rnd() * 530;
      box(x, 6 + rnd() * 10, 2 + floor(rnd() * 8), 1, soft);
    }
    for (let x of [14, 60, 174, 243, 252, 331, 476]) {
      let n = 2 + floor(5 * rnd());
      for (let i = 0; i < n; i++) {
        let a = x + i * 2;
        line(a, 19, a + floor(5 * rnd()) - 2, 18 - floor(rnd() * 4), dark);
      }
      box(x - 1, 19, n * 2, 1, ink);
    }
    for (let x of [99, 281, 456]) {
      box(x, 18, 6, 2, dark);
      box(x + 1, 17, 3, 2, grey);
      box(x + 8, 19, 2, 1, dark);
    }
  });
  street = printLayer(street, 'street');
  skyline = printLayer(skyline, 'sky');
  clouds = [0.86, 1.2, 0.64, 1, 0.95].map((s, i) =>
    layer(102, 44, () => {
      const r = seed(80 + i);
      let base = 38;
      const bubbles = [
        [18, 6],
        [28, 10],
        [40, 16],
        [53, 12],
        [61, 8],
        [75, 5],
      ];
      for (let [x, k] of bubbles) {
        let rad = min(18, round(s * (k + r() * 4)));
        oval(x, base - rad + 1, rad, rad, '#b3b3b3');
      }
      box(12, base - 6, 70, 6, '#b3b3b3');
      const q = seed(80 + i);
      for (let [x, k] of bubbles) {
        let rad = min(18, round(s * (k + q() * 4)));
        oval(x, base - rad + 1, rad - 1, rad - 1, paper);
      }
      box(13, base - 4, 67, 4, paper);
      box(22, base - 9, 41, 7, paper);
      box(5, base, 84, 1, '#b3b3b3');
      box(89, base - 2, 6, 1, soft);
      box(2, base - 3, 9, 1, soft);
      for (let [x, y, w] of [
        [15, 2, 20],
        [13, -3, 9],
        [25, -4, 8],
        [48, -4, 23],
        [65, -2, 12],
        [45, 2, 25],
        [86, 2, 6],
      ])
        box(x, base + y, w, 1, faint);
    }),
  );
}
function strip(src, left, top) {
  for (let x = -mod(round(left), src.width); x < W; x += src.width) place(src, x, top);
}
function printedStrip(src, left, top) {
  const w = src.width >> 1;
  for (let x = -mod(round(left), w); x < W; x += w) pen.drawImage(src, x, top, w, src.height >> 1);
}
function flight(x, y, f) {
  line(x - 5, y + f, x - 2, y - 2, grey);
  line(x - 2, y - 2, x, y, grey);
  line(x, y, x + 3, y - 2, grey);
  line(x + 3, y - 2, x + 5, y - 2 + f, grey);
}
function scenery(travel, time, idle) {
  box(-3, -3, W + 6, H + 6, paper);
  const g = G - 28;
  for (let [i, a, y] of [
    [0, 0.13, 0.255],
    [1, 0.85, 0.23],
    [2, 0.333, 0.486],
    [3, 0.644, 0.37],
    [4, 0.04, 0.48],
    [2, 1.12, 0.41],
  ]) {
    if (i === 1) a = 0.878;
    if (idle && i === 3) continue;
    const cx = idle
      ? a * W + sin(time * 0.27 + i) * 6
      : mod(a * W + 65 - time * (i % 2 ? 3.2 : 2) - travel * 0.047, W + 143) - 65;
    place(clouds[i], cx - 50, H * y - 27);
  }
  const x = idle
    ? W * 0.78 + Math.sin(time * 0.3) * 7
    : mod(W * 0.77 - time * 3 - travel * 0.055 + 40, W + 110) - 40;
  const y = round(H * 0.32);
  flight(x, y, sin(time * 6) > 0.2 ? 0 : -3);
  flight(x + 16, y + 6, sin(time * 6 + 2) > 0.2 ? 0 : -3);
  flight(x + 26, y - 4, sin(time * 6 + 5) > 0.3 ? 0 : -4);
  printedStrip(skyline, travel * 0.085, g - 115);
  if (!idle) pen.globalAlpha = 0.83;
  printedStrip(street, travel * 0.228, g - 174);
  pen.globalAlpha = 1;
  strip(road, travel, G - 20);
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
