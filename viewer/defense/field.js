import { slots, types, cross, lane, turn, start, end } from './battle.js';
const icons = [
  'M0 -13L11 -9V0Q11 9 0 14Q-11 9 -11 0V-9ZM0 -8V8M-6 -2H6',
  'M-13 10L9 -10M3 -10H10V-3M-12 -8Q6 -8 8 12L-8 7Z',
  'M0 -13V13M-11 -7L11 7M-11 7L11 -7M-5 -10L0 -6L5 -10M-5 10L0 6L5 10M-11 -2L-5 -3L-6 -9M11 -2L5 -3L6 -9M-11 2L-5 3L-6 9M11 2L5 3L6 9',
];
export const badge = (i) =>
  `<svg viewBox="-18 -18 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg>`;
const paths = icons.map((x) => new Path2D(x));
export function field(canvas, point) {
  const g = canvas.getContext('2d');
  let W, H, S;
  const sea = '#72f5dc',
    red = '#ff7c60',
    gold = '#ffdc91',
    ink = '#102334';
  function resize(w, h) {
    W = w;
    H = h;
    S = Math.min(1.35, Math.max(0.76, Math.min(w / 820, h / 715)));
    const ratio = Math.min(2, devicePixelRatio);
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.lineCap = g.lineJoin = 'round';
  }
  function line(pts, c, width = 1, fill = false) {
    g.beginPath();
    for (const p of pts) g.lineTo(...p);
    g.strokeStyle = g.fillStyle = c;
    g.lineWidth = width;
    if (fill) g.fill();
    else g.stroke();
  }
  function circle(x, y, r, c, stroke = 0) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    if (stroke) {
      g.strokeStyle = c;
      g.lineWidth = stroke;
      g.stroke();
    } else {
      g.fillStyle = c;
      g.fill();
    }
  }
  function label(x, y, t, col = gold, size = 12) {
    g.font = `bold ${Math.max(10, size * S)}px system-ui`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const w = g.measureText(t).width + 16,
      h = Math.max(18, 22 * S);
    g.fillStyle = '#071727e8';
    g.beginPath();
    g.roundRect(x - w / 2, y - h / 2, w, h, 3);
    g.fill();
    g.fillStyle = col;
    g.fillText(t, x, y);
  }
  function route(a, b, c, t) {
    const p = point(...a),
      q = point(...b),
      dx = q[0] - p[0],
      dy = q[1] - p[1],
      d = Math.hypot(dx, dy);
    line([p, q], '#341d25a1', 6 * S);
    line([p, q], c, 2.3 * S);
    g.save();
    g.translate(...p);
    g.rotate(Math.atan2(dy, dx));
    g.scale(S, S);
    for (let x = (t * 17) % 37; x < d / S - 4; x += 37) {
      line(
        [
          [x - 4, -4],
          [x, 0],
          [x - 4, 4],
        ],
        '#ffdfb4',
        2.25,
      );
    }
    g.restore();
  }
  function range(u) {
    const t = types[u.type],
      pts = Array.from({ length: 81 }, (_, j) => {
        const a = (j * Math.PI) / 40;
        return point(u.x + Math.cos(a) * t.range, u.y + Math.sin(a) * t.range);
      });
    line(pts, t.color + '34', 0, true);
    g.setLineDash([6, 4]);
    line(pts, t.color, 1.75);
    g.setLineDash([]);
  }
  function pad(i, active, hover, t) {
    const [x, y] = point(...slots[i]);
    g.save();
    g.translate(x, y);
    g.scale(S, S);
    const c = i < 4 ? sea : '#ffe5aa',
      r = hover ? 19 : 16;
    g.globalAlpha = active ? 1 : 0.5;
    g.fillStyle = hover ? c : '#0a2033cd';
    g.strokeStyle = c;
    g.lineWidth = active ? 2 : 1;
    g.beginPath();
    if (i < 4) g.roundRect(-r, -r * 0.8, 2 * r, 1.6 * r, 3);
    else g.ellipse(0, 0, r, r * 0.84, 0, 0, 2 * Math.PI);
    g.fill();
    g.stroke();
    if (active) circle(0, 0, 19 + Math.sin(t * 3), c + '77', 1);
    line(
      [
        [-6, 0],
        [6, 0],
      ],
      hover ? ink : c,
      2,
    );
    line(
      [
        [0, -6],
        [0, 6],
      ],
      hover ? ink : c,
      2,
    );
    g.restore();
  }
  function unit(u, focus, t) {
    const [x, y] = point(u.x, u.y),
      col = types[u.type].color;
    g.save();
    g.translate(x, y);
    g.scale(S, S);
    circle(0, 0, 17, '#071725cb');
    circle(0, 0, 17, col, focus ? 3.6 : 1.6);
    // Little uniformed defenders with a distinct staff, bow or shield.
    g.translate(0, -9 + Math.sin(t * 3 + u.index) * 0.7);
    line(
      [
        [-10, 15],
        [-7, 0],
        [6, 0],
        [10, 15],
      ],
      col,
      1,
      true,
    );
    circle(0, -5, 10, '#15283a');
    circle(-1, -5, 7, '#f1ccb0');
    line(
      [
        [-11, -5],
        [-10, -12],
        [-5, -16],
        [5, -16],
        [10, -11],
        [11, -1],
        [5, -5],
        [2, -9],
        [-3, -6],
        [-8, -6],
        [-10, -2],
      ],
      u.type === 2 ? '#b2aed9' : '#233347',
      1,
      true,
    );
    circle(-4, -4, 1.3, ink);
    circle(2, -4, 1.3, ink);
    line(
      [
        [-8, -12],
        [7, -12],
      ],
      col,
      2,
    );
    g.translate(9, 7);
    circle(0, 0, 10, ink);
    g.scale(0.62, 0.62);
    g.lineWidth = 2.6;
    g.strokeStyle = col;
    g.stroke(paths[u.type]);
    g.restore();
    if (u.level > 1) {
      circle(x - 13 * S, y - 12 * S, 7 * S, ink);
      g.fillStyle = gold;
      g.font = `bold ${12 * S}px system-ui`;
      g.fillText('★', x - 13 * S, y - 12 * S);
    }
  }
  function enemy(m, t, n, frozen) {
    const [x, y] = point(m.x, m.y);
    g.save();
    g.translate(x + n * 10 * S, y);
    const scale = S * (m.boss ? 1.8 : m.heavy ? 1.18 : 0.92);
    g.scale(scale, scale);
    const color = frozen ? '#b3faff' : m.slow ? '#b9aeff' : m.boss ? '#ffba63' : '#ff654e';
    g.fillStyle = '#150d1b75';
    g.beginPath();
    g.ellipse(0, 0, 13, 4, 0, 0, Math.PI * 2);
    g.fill();
    g.translate(0, -9 + Math.sin(t * 6 + m.id) * 1.4);
    const shape = [
      [-11, 9],
      [-7, -2],
      [-10, -11],
      [-4, -8],
      [0, -13],
      [6, -9],
      [10, -12],
      [8, -3],
      [12, 8],
      [4, 6],
      [0, 10],
      [-5, 6],
      [-11, 9],
    ];
    line(shape, m.flash ? '#e9d4ba' : '#221d35', 0, true);
    line(shape, color, 1.45);
    if (m.heavy)
      line(
        [
          [-12, -3],
          [-12, -15],
          [0, -10],
          [12, -15],
          [12, -3],
        ],
        color,
        2,
      );
    line(
      [
        [-5, -3],
        [-2, -2],
      ],
      color,
      2.5,
    );
    line(
      [
        [5, -3],
        [2, -2],
      ],
      color,
      2.5,
    );
    line(
      [
        [-11, -19],
        [11, -19],
      ],
      ink,
      4,
    );
    line(
      [
        [-11, -19],
        [-11 + (22 * m.hp) / m.max, -19],
      ],
      color,
      2,
    );
    g.restore();
  }
  function draw(s, select, focus, hover, t) {
    g.clearRect(0, 0, W, H);
    for (const x of [-lane, lane]) {
      route([x, start], [x, cross], red, t);
      if (x > 0 && s.gate) route([x, cross], [-lane, cross], gold, t);
      else {
        route([x, cross], [x, turn], red, t);
        route([x, turn], [0, turn], red, t);
      }
      const [a, b] = point(x, start);
      label(a, b, x > 0 ? '▲  东路' : '▲  西路', '#ffac98');
    }
    route([0, turn], [0, end], sea, t);
    const [ex, ey] = point(0, end);
    circle(ex, ey, 10 * S, '#0d3537');
    circle(ex, ey, 9 * S, sea, 2);
    label(ex, ey - 20 * S, '前主楼  ·  守护点', sea);
    if (W > 535 && H > 505) {
      const [bx, by] = point(-44, 12, 13);
      label(bx, by - 3, '木铎', gold, 11);
    }
    if (s.gate) {
      const [x, y] = point(lane, cross + 2);
      line(
        [
          [x - 17 * S, y],
          [x + 17 * S, y],
        ],
        ink,
        9 * S,
      );
      g.setLineDash([5, 5]);
      line(
        [
          [x - 17 * S, y],
          [x + 17 * S, y],
        ],
        gold,
        7 * S,
      );
      g.setLineDash([]);
    }
    if (s.students) {
      const l = point(-54, cross),
        r = point(54, cross);
      line([l, r], '#7ce9ba77', 9 * S);
      for (let i = 0; i < 19; i++) {
        const [x, y] = point(-53 + (((s.time - 49) * 8 + i * 5.8) % 106), cross + Math.sin(i * 9) * 2);
        circle(x, y - 3, 4 * S, ink);
        circle(x, y - 4, 3 * S, sea);
        circle(x, y - 8, 2.4 * S, '#ffe3b7');
      }
    }
    if (focus) range(focus);
    const valid = (i) => select !== null && i < 4 === (select === 0);
    if (valid(hover) && slots[hover]) range({ type: select, x: slots[hover][0], y: slots[hover][1] });
    for (let i = 0; i < slots.length; i++)
      if (!s.units.some((u) => u.index === i)) pad(i, valid(i), hover === i && valid(i), t);
    for (const u of s.units) unit(u, u === focus, t);
    const stacked = new Map();
    for (const m of s.mobs) {
      const key = `${m.x}:${Math.floor(m.y / 3)}`,
        n = stacked.get(key) || 0;
      enemy(m, t, n, s.freeze > 0);
      stacked.set(key, n + 1);
    }
    for (const f of s.fx) {
      const [x, y] = point(f.x, f.y),
        k = f.life / f.max;
      g.globalAlpha = k;
      if (f.kind === 'hit') {
        const [a, b] = point(f.u.x, f.u.y),
          c = types[f.u.type].color;
        line(
          [
            [a, b - 10],
            [x, y - 10],
          ],
          c,
          3 * S,
        );
        circle(x, y - 10, 5 * S, c);
        if (f.u.type === 2) circle(x, y, 42 * S * (1 - k), c, 2);
      } else if (f.kind === 'burst') {
        for (let j = 0; j < 8; j++) {
          const a = j * 0.785;
          circle(
            x + Math.cos(a) * 27 * S * (1 - k),
            y - 8 + Math.sin(a) * 27 * S * (1 - k),
            2.5 * S,
            gold,
          );
        }
      } else {
        for (let j = 0; j < 3; j++) circle(x, y, Math.max(0, (1 - k) * W - j * 45), gold, 5 - j);
      }
      g.globalAlpha = 1;
    }
    if (s.freeze) {
      const [x, y] = point(0, 37);
      label(x, y, '共鸣中  ' + s.freeze.toFixed(1) + ' s', gold);
    }
  }
  function hit(x, y) {
    let best = -1,
      d = Math.max(22, 21 * S);
    slots.forEach((slot, i) => {
      const [a, b] = point(...slot),
        dist = Math.hypot(x - a, y - b);
      if (dist < d) {
        best = i;
        d = dist;
      }
    });
    return best;
  }
  return { resize, draw, hit };
}
