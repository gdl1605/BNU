// The markers are fixed to positions on the road. The same clock drives the
// warnings, flight, collision windows and scenery, including after a pause.
function createAngel(seed) {
  const { abs, min, max, round, floor, sin } = Math;
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
  const mod = (x, n) => ((x % n) + n) % n;
  const mix = (a, b, u) => a + (b - a) * u;
  const smooth = (u) => ((u = clamp(u)), u * u * (3 - 2 * u));
  function hash(x) {
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  }
  let counter = seed | 0;
  const rand = () => hash(++counter);
  const duration = 72;
  const metresAt = (t) => 9 * t + (t * t) / 24;
  const travel = (t) => metresAt(t) * 16;
  let time = 0,
    road = 0,
    hits = 0,
    blocks = 0,
    combo = 0,
    bestCombo = 0;
  let capacity = 1,
    recovering = 0,
    empty = false,
    guarding = false;
  let hitAt = -5,
    shieldAt = -5,
    lastOutcome = '',
    clean = false,
    done = false;
  let duck = false,
    alt = 0;
  const attacks = [],
    debris = [];
  // Gaps between groups are generous enough to land, change posture, and
  // read the next cue. A burst is one decision with several impacts.
  function group(at, pattern) {
    const guard = pattern[0] === 'd';
    const count = pattern.length;
    for (let i = 0; i < count; i++) {
      const centre = at + i * (guard ? 0.235 : 0.195);
      const land = centre + (guard ? 0.075 : -0.69);
      attacks.push({
        at: centre,
        start: at,
        guard,
        i,
        count,
        land,
        pos: travel(centre),
        offset: rand(),
        warned: false,
        landed: false,
        resolved: false,
      });
    }
  }
  group(3.8, 'd');
  group(7.1, 'u');
  group(10.1, 'd');
  group(12.9, 'u');
  const bars = [
    [
      15.7,
      2.28,
      [
        ['dd', 'u', 'd', 'u'],
        ['u', 'dd', 'u', 'd'],
      ],
    ],
    [
      25.5,
      1.89,
      [
        ['u', 'd', 'dd', 'uu', 'd'],
        ['dd', 'u', 'u', 'd', 'dd'],
      ],
    ],
    [
      36.5,
      1.76,
      [
        ['ddd', 'uu', 'd', 'd', 'u', 'dd'],
        ['uu', 'd', 'dd', 'u', 'ddd', 'u'],
      ],
    ],
    [
      48.4,
      1.57,
      [
        ['u', 'dd', 'u', 'dd', 'uu', 'ddd'],
        ['dd', 'u', 'dd', 'uu', 'd', 'ddd'],
      ],
    ],
    [
      59.3,
      1.42,
      [
        ['dd', 'uu', 'd', 'u', 'ddd', 'u', 'dd'],
        ['u', 'ddd', 'u', 'dd', 'uu', 'd', 'ddd'],
      ],
    ],
  ];
  for (const [at, gap, variants] of bars) {
    const order = variants[floor(rand() * variants.length)];
    order.forEach((pattern, i) => group(at + gap * i + (rand() - 0.5) * 0.12, pattern));
  }
  const phase = () =>
    time < 14
      ? '入夜'
      : time < 35
        ? '群鸦归巢'
        : time < 58.5
          ? '树影深处'
          : time < 68.75
            ? '最后一排树'
            : '走出天使路';
  function info() {
    return {
      metres: floor(metresAt(time)),
      remaining: max(0, duration - time),
      total: metresAt(duration),
      elapsed: time,
      finished: done,
      arrived: done,
      duration,
      hits,
      blocks,
      combo,
      capacity,
      phase: phase(),
      bestCombo,
      guarding,
    };
  }
  // Drop height above ground. A late drop strikes around head height just
  // before the runner reaches its road coordinate. Jumping over it is possible.
  function height(e) {
    const u = clamp(1 + (time - e.land) / 0.61);
    return 5 + 120 * (1 - u * u);
  }
  function spray(x, h, kind) {
    for (let i = 0; i < 10; i++) {
      const k = hash(floor(time * 1000) + i + 813);
      const m = hash(floor(time * 1000) + i - 421);
      debris.push({
        x,
        h,
        age: 0,
        vx: (k - 0.5) * 134,
        vy: 35 + 94 * m,
        size: 1 + (i % 3),
        pale: kind === 'shield' || i % 3 === 0,
      });
    }
  }
  function step(dt, input) {
    if (done) return [];
    time = min(duration, time + dt);
    if (duration - time < 1e-7) time = duration;
    road = travel(time);
    duck = input.duck && input.alt <= 0.01;
    alt = input.alt;
    for (let i = debris.length - 1; i >= 0; i--) {
      const p = debris[i];
      p.age += dt;
      if (p.age > 0.48) debris.splice(i, 1);
    }
    const events = [];
    function dispatch(type, value) {
      events.push(
        type === 'sound'
          ? { type, key: value }
          : type === 'story'
            ? { type, id: value }
            : type === 'end'
              ? { type, reason: value }
              : { type, text: value },
      );
    }
    if (duck) {
      recovering = 0.16;
      capacity = max(0, capacity - dt * 0.218);
      if (!capacity && !empty) {
        empty = true;
        dispatch('notice', '书包滑下来了，松开 ↓ 回力');
      }
    } else {
      recovering = max(0, recovering - dt);
      if (!recovering) capacity = min(1, capacity + dt * 0.49);
      if (capacity > 0.17) empty = false;
    }
    guarding = duck && !empty && capacity > 0;
    function resolved(e, result, h) {
      e.resolved = true;
      e.result = result;
      if (result === 'hit') {
        // Grouped attacks share a brief grace interval on taking a hit.
        if (time - hitAt < 0.55) return;
        hitAt = time;
        combo = 0;
        hits++;
        lastOutcome = e.guard ? '头顶中招' : '踩到了';
        spray(road, h, 'hit');
        dispatch('sound', 'break');
        return;
      }
      if (result === 'block') {
        shieldAt = time;
        blocks++;
        capacity = max(0, capacity - 0.103);
        if (capacity === 0) {
          empty = true;
          guarding = false;
        }
        lastOutcome = '挡住了';
        spray(road, 31, 'shield');
        if (e.i === 0) dispatch('sound', 'shield');
        if (blocks === 1) dispatch('story', 13);
      }
      combo++;
      bestCombo = max(combo, bestCombo);
      if (!clean && combo >= 6) {
        clean = true;
        dispatch('story', 14);
      }
    }
    for (const e of attacks) {
      const left = e.at - time;
      if (left > 1.65) break;
      if (e.resolved) continue;
      if (!e.warned) {
        e.warned = true;
        if (e.i === 0) dispatch('sound', 'caw');
      }
      const dx = e.pos - road;
      const h = height(e);
      if (time >= e.land && !e.landed) {
        e.landed = true;
        spray(e.pos, 4, 'ground');
        if (e.i === 0) dispatch('sound', 'splat');
      }
      if (e.guard && !e.landed && abs(dx) < 18 && h >= alt - 1 && h <= alt + (duck ? 33 : 44)) {
        resolved(e, guarding ? 'block' : 'hit', h);
      } else if (e.landed && abs(dx) < 19 && alt < 10) {
        resolved(e, 'hit', 6);
      } else if (dx < -19) {
        resolved(e, 'safe', h);
      }
    }
    if (time >= duration) {
      done = true;
      dispatch('story', 15);
      dispatch('sound', 'milestone');
      dispatch(
        'end',
        hits === 0
          ? '天使路幸存者'
          : hits === 1
            ? '初入师门'
            : hits <= 3
              ? '正宗师大人'
              : '乌鸦重点培养对象',
      );
    }
    return events;
  }

  // All scenery is drawn at logical pixel resolution. Wide tree silhouettes
  // and building elevations are cached independently of the viewport.
  const ink = '#141414',
    white = '#fff',
    paper = '#fafafa';
  let ctx, W, H, G, px, layers;
  function rect(x, y, w, h, c = ink) {
    ctx.fillStyle = c;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  }
  function line(x, y, a, b, c = ink, w = 1) {
    const n = max(1, round(max(abs(a - x), abs(b - y))));
    let lastX = round(x),
      lastY = round(y);
    const vertical = abs(a - x) < abs(b - y);
    for (let i = 1; i <= n; i++) {
      const xx = round(x + ((a - x) * i) / n),
        yy = round(y + ((b - y) * i) / n);
      if (i === n || (vertical ? xx !== lastX : yy !== lastY)) {
        if (vertical) rect(lastX, min(yy, lastY), w, abs(yy - lastY) + 1, c);
        else rect(min(lastX, xx), lastY, abs(xx - lastX) + 1, w, c);
        lastX = xx;
        lastY = yy;
      }
    }
  }
  function oval(x, y, w, h, c = ink) {
    h = max(1, round(h));
    for (let i = -h; i <= h; i++) {
      const span = round(w * Math.sqrt(1 - (i * i) / (h * h)));
      rect(x - span, y + i, span * 2 + 1, 1, c);
    }
  }
  function tile(w, h, paint) {
    const image = document.createElement('canvas'),
      saved = ctx;
    image.width = w;
    image.height = h;
    ctx = image.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    paint();
    ctx = saved;
    return image;
  }
  function tinyCrow(x, y, side, frame, colour) {
    ctx.save();
    ctx.translate(round(x), round(y));
    ctx.scale(side, 1);
    const nod = frame === 1 ? 2 : 0;
    rect(-2, -3, 1, 4, colour);
    rect(2, -3, 1, 4, colour);
    rect(-6, -8, 11, 5, colour);
    rect(-4, -10, 8, 8, colour);
    rect(-7, -7, 3, 4, colour);
    rect(-10, -5, 6, 3, colour);
    rect(-11, -3, 5, 2, colour);
    rect(1, -13 + nod, 6, 7, colour);
    rect(2, -14 + nod, 4, 1, colour);
    rect(6, -11 + nod, 4, 2, colour);
    rect(6, -9 + nod, 2, 1, colour);
    rect(5, -12 + nod, 1, 1, paper);
    rect(-5, -7, 5, 1, '#888');
    if (frame === 2) {
      rect(-6, -14, 5, 8, colour);
      rect(-8, -17, 4, 7, colour);
      rect(-9, -19, 2, 7, colour);
      rect(-5, -18, 1, 4, colour);
    }
    ctx.restore();
  }
  function tree(id, density) {
    const birds = [];
    const image = tile(284, 228, () => {
      const trunk = '#8b8b8b',
        twigs = '#8a8a8a';
      let s = 111 + id * 317,
        branchNo = 0;
      const r = () => hash(++s);
      function limb(x, y, dx, dy, v, fork) {
        const a = x + dx * 0.45 + (r() - 0.5) * min(13, abs(dy) * 0.4),
          b = y + dy * 0.41;
        const u = x + dx,
          z = y + dy;
        const col = v >= 4 ? trunk : twigs;
        line(x, y, a, b, col, max(v, 1));
        line(a, b, u, z, col, max(v - 1, 1));
        if (v >= 4) {
          line(x + v - 2, y, a + v - 2, b, '#ababab', 2);
          line(a + v - 2, b, u + v - 2, z, '#aaa', 1);
        }
        if (fork <= 0 || z < 5) return;
        const sign = dx < 0 ? -1 : 1;
        limb(a, b, dx * 0.2 + sign * (4 + r() * 10), dy * 0.51 - 3, max(1, v - 2), fork - 1);
        limb(u, z, dx * 0.56 + sign * (r() * 6), dy * 0.49, max(1, v - 2), fork - 1);
        limb(u, z, dx * 0.32 - sign * (5 + r() * 10), dy * 0.38 - 5, max(1, v - 2), fork - 1);
      }
      const stem = 139 + (r() - 0.5) * 12;
      const top = 71 + (id % 3) * 7;
      line(137, 226, 139, 156, trunk, 11);
      line(139, 157, stem, top, trunk, 8);
      line(146, 223, 146, 151, '#aaa', 2);
      line(146, 151, stem + 6, top, '#aaa', 2);
      limb(stem, top + 4, 9, -39, 6, 3);
      limb(stem, top + 14, -24, -44, 4, 2);
      for (const side of [-1, 1]) {
        const y = 75 + ((id * 13 + (side + 1) * 21) % 29);
        const ax = stem + side * 27,
          ay = y - 8;
        line(stem + 2, 133, ax, ay, trunk, 5);
        line(stem + 2, 146, stem + side * 22, 119, trunk, 5);
        limb(stem + side * 22, 119, side * 51, -19, 3, 2);
        limb(ax, ay, side * 12, -40, 3, 2);
        const endX = stem + side * 129,
          endY = ay - 11;
        line(ax, ay, ax + side * 36, ay - 7, trunk, 4);
        line(ax + side * 36, ay - 7, endX, endY, trunk, 3);
        limb(endX - side * 14, endY + 2, side * 12, -28, 2, 2);
        limb(ax + side * 42, ay - 7, side * 13, -34, 2, 2);
        limb(ax + side * 63, ay - 8, side * 25, -21, 2, 2);
        const n = density === 0 ? 0 : density === 1 ? 2 + floor(r() * 3) : 5 + floor(r() * 2);
        for (let j = 0; j < n; j++) {
          const len = 5 + j * (n >= 5 ? 18 : 25);
          const bx = ax + side * len;
          const by = ay - (len <= 36 ? (len * 7) / 36 : 7 + ((len - 36) * 4) / 67);
          const dir = r() > 0.5 ? 1 : -1;
          const animated = branchNo++ % 5 === 1;
          if (animated) birds.push([bx, by, dir, r() * 8]);
          else tinyCrow(bx, by, dir, r() > 0.8 ? 1 : 0, '#3e3e3e');
        }
        if (density === 2) {
          for (let i = 0; i < 2; i++)
            tinyCrow(stem + side * (40 + i * 19), 112 - 7 * i, side, i, '#555');
        }
      }
      rect(137, 188, 12, 3, '#dadada');
      rect(137, 191, 12, 31, '#bbb');
      rect(136, 220, 14, 4, '#999');
      rect(133, 223, 20, 2, '#999');
      for (let i = 0; i < 25; i++)
        rect(139 + floor(r() * 8), 123 + floor(r() * 93), 1, 1 + r() * 4, '#aaa');
    });
    return { image, birds };
  }
  function buildings() {
    return tile(912, 140, () => {
      for (let j = 0; j < 9; j++) {
        const x = j * 112 - 15,
          h = 52 + floor(hash(201 + j) * 53);
        rect(x, 140 - h, 108, h, '#d6d6d6');
        rect(x + 91, 140 - h, 17, h, '#cfcfcf');
        rect(x - 2, 139 - h, 111, 3, '#c9c9c9');
        rect(x + 27, 134 - h, 18, 6, '#d2d2d2');
        for (let k = 0; k < h / 12 - 1; k++)
          for (let i = 0; i < 9; i++) {
            const y = 146 - h + 12 * k;
            rect(
              x + 4 + i * 11,
              y,
              7,
              7,
              hash(1200 + j * 180 + k * 9 + i) > 0.79 ? '#f4f4f4' : '#bebebe',
            );
            rect(x + 7 + i * 11, y, 1, 7, '#d5d5d5');
          }
      }
      for (let a of [95, 577]) {
        // Recessed facade, overhanging slabs and paired pilasters.
        rect(a, 53, 246, 87, '#cfcfcf');
        rect(a + 8, 49, 230, 5, '#b3b3b3');
        rect(a + 28, 58, 190, 82, '#aaa');
        for (let k = 0; k < 6; k++) {
          const y = 62 + k * 13;
          rect(a + 30, y, 186, 8, '#c7c7c7');
          for (let j = 0; j < 15; j++)
            rect(a + 34 + j * 12, y + 1, 8, 6, hash(j + k * 310 + a) > 0.75 ? '#eee' : '#b3b3b3');
        }
        for (let j = 0; j < 9; j++) rect(a + 30 + j * 23, 58, 4, 81, '#ddd');
        for (let side of [a, a + 219]) {
          rect(side, 51, 27, 88, '#cecece');
          rect(side + 7, 58, 3, 78, '#b5b5b5');
          rect(side + 15, 58, 3, 78, '#b5b5b5');
        }
        rect(a + 71, 108, 105, 32, '#e1e1e1');
        rect(a + 67, 106, 113, 4, '#bcbcbc');
        rect(a + 77, 117, 93, 23, '#b9b9b9');
        for (let j = 0; j < 7; j++) rect(a + 78 + j * 15, 118, 3, 22, '#e2e2e2');
      }
    });
  }
  function lamp() {
    return tile(105, 134, () => {
      for (let y = 0; y < 96; y++) {
        const w = 6 + floor(y * 0.45);
        rect(52 - w, 23 + y, 2 * w, 1, 'rgba(255,255,255,.25)');
      }
      oval(52, 20, 20, 19, 'rgba(255,255,255,.3)');
      oval(52, 20, 13, 12, 'rgba(255,255,255,.49)');
      rect(51, 26, 3, 101, '#999');
      rect(52, 30, 1, 96, '#ddd');
      rect(49, 119, 7, 11, '#888');
      rect(47, 128, 11, 3, '#888');
      rect(45, 13, 15, 2, '#777');
      rect(47, 11, 11, 2, '#777');
      rect(50, 9, 5, 2, '#777');
      rect(51, 6, 3, 4, '#777');
      rect(47, 15, 11, 12, '#777');
      rect(48, 16, 9, 9, white);
      rect(52, 16, 1, 9, '#ccc');
      rect(49, 27, 7, 2, '#777');
    });
  }
  function makeLayers() {
    return {
      trees: Array.from({ length: 3 }, (_, i) => Array.from({ length: 4 }, (_, j) => tree(j, i))),
      campus: buildings(),
      lamp: lamp(),
    };
  }
  const shades = Array.from({ length: 256 }, (_, i) => 'rgb(' + i + ',' + i + ',' + i + ')');
  function sky() {
    const night = smooth((time - 6) / 37) * (1 - smooth((time - 64) / 9));
    const base = round(209 - 53 * night);
    const edge = round(H * 0.155);
    rect(0, 0, W, H, paper);
    for (let j = 0; j < 24; j++) {
      const u = j / 23,
        h = round(mix(edge, G - 8, u));
      rect(0, h, W, Math.ceil((G - edge) / 23) + 2, shades[round(mix(base, 248, u))]);
    }
    // A few flattened, broken cloud banks, a pale winter moon and birds
    // drifting against the opposite direction of travel.
    for (let i = 0; i < 13; i++) {
      const x = round(mod(hash(143 + i) * W * 1.4 - road * 0.018, W + 230) - 158);
      const y = round(edge + 11 + hash(243 + i) * (G - edge) * 0.39);
      rect(x, y, 56 + hash(380 + i) * 85, 3, 'rgba(255,255,255,.17)');
      rect(x + 22, y - 4, 24 + hash(51 + i) * 64, 4, 'rgba(255,255,255,.15)');
      rect(x - 19, y + 5, 44, 1, 'rgba(255,255,255,.21)');
    }
    const mx = round(W * 0.795 - road * 0.009),
      my = round(edge + (G - edge) * 0.345 - 15 * night);
    oval(mx, my, 39, 39, 'rgba(255,255,255,.13)');
    oval(mx, my, 33, 33, 'rgba(255,255,255,.16)');
    oval(mx, my, 25, 25, '#fefefe');
    rect(mx - 38, my + 9, 52, 2, 'rgba(195,195,195,.35)');
    rect(mx - 31, my + 13, 82, 1, 'rgba(195,195,195,.32)');
    for (let i = 0; i < 21; i++) {
      const d = hash(i + 391);
      const x = round(mod(W * 0.45 + hash(830 + i) * 272 - time * 24, W + 84) - 42);
      const y = round(edge + 14 + d * (G - edge) * 0.34 + sin(x * 0.024 + time) * 8);
      const t = round(sin(time * 4 + 13 * i) * 2);
      line(x - 4, y + t, x, y + 1, '#878787');
      line(x, y + 1, x + 4, y + t, '#878787');
    }
    // Fade toward the top controls without darkening the score.
    for (let j = 0; j < 10; j++) rect(0, edge + j * 3, W, 3, 'rgba(250,250,250,' + (10 - j) / 10 + ')');
  }
  function roadSign(x, y, label) {
    rect(x - 1, y - 71, 3, 70, '#949494');
    rect(x - 32, y - 78, 65, 23, '#777');
    rect(x - 30, y - 76, 61, 19, '#f0f0f0');
    rect(x - 28, y - 74, 57, 15, '#6e6e6e');
    ctx.fillStyle = white;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 11px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    ctx.fillText(label, round(x), round(y - 66));
  }
  function scenery() {
    sky();
    const exit = smooth((time - 65) / 6);
    const edge = round(H * 0.155);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, edge, W, G - edge);
    ctx.clip();
    const start = G - 17;
    const stretch = clamp((start - edge) / 228, 0.45, 1);
    const yTop = start - round(228 * stretch);
    const cityScale = clamp((G - edge) / 245, 0.7, 1.2);
    ctx.globalAlpha = 0.88;
    for (let x = -mod(road * 0.087, 912); x < W; x += 912) {
      ctx.drawImage(
        layers.campus,
        round(x),
        start - round(140 * cityScale),
        912,
        round(140 * cityScale),
      );
    }
    ctx.globalAlpha = 1;
    for (let x = -mod(road * 0.195, 148) - 148; x < W; x += 148) {
      const tree = layers.trees[0][mod(round((x + road * 0.195) / 148), 4)];
      ctx.globalAlpha = 0.38;
      ctx.drawImage(tree.image, round(x), start - round(158 * stretch), 187, round(158 * stretch));
    }
    ctx.globalAlpha = 1;
    rect(0, start - 57, W, 58, 'rgba(255,255,255,.24)');
    for (let x = -mod(road * 0.21, 29); x < W; x += 29) {
      rect(x, start - 23, 3, 23, '#b6b6b6');
      rect(x + 9, start - 20, 1, 20, '#bbb');
      rect(x + 19, start - 20, 1, 20, '#bbb');
      rect(x - 1, start - 25, 5, 2, '#b6b6b6');
    }
    rect(0, start - 21, W, 2, '#b6b6b6');
    rect(0, start - 5, W, 2, '#b6b6b6');
    const speed = road * 0.38;
    for (let i = floor(speed / 237) - 1; i <= floor((speed + W) / 237) + 1; i++) {
      const x = round(237 * i - speed - 53);
      const variant = mod(i, 4);
      const pos = 237 * i;
      const density = pos < 850 ? 1 : pos > travel(68) * 0.38 + W * 0.42 ? 0 : 2;
      const tree = layers.trees[density][variant];
      ctx.globalAlpha = density === 0 ? 0.53 : 1 - exit * 0.63;
      ctx.drawImage(tree.image, x, yTop, 284, round(228 * stretch));
      for (const [bx, by, dir, offset] of tree.birds) {
        const t = mod(time + offset, 5);
        const flap = t < 0.14 || (t > 0.2 && t < 0.32);
        tinyCrow(x + bx, yTop + by * stretch, dir, flap ? 2 : t > 4.2 ? 1 : 0, '#3e3e3e');
      }
    }
    ctx.globalAlpha = 1;
    for (let x = -mod(road * 0.49 + 86, 298); x < W + 62; x += 298) {
      ctx.drawImage(layers.lamp, round(x - 52), start - 132);
    }
    const finishLamp = round(px + (travel(duration - 0.55) - road) * 0.52);
    if (finishLamp < W + 108) {
      ctx.save();
      ctx.globalAlpha = 0.82;
      ctx.drawImage(layers.lamp, finishLamp - 69, start - 177, 139, 177);
      ctx.restore();
    }
    rect(0, start - 12, W, 13, '#cecece');
    rect(0, start - 12, W, 2, '#bcbcbc');
    rect(0, start - 4, W, 2, '#eee');
    for (let i = floor((road * 0.51 - 160) / 844); i * 844 < road * 0.51 + W + 80; i++) {
      const x = round(i * 844 + 278 - road * 0.51);
      if (i % 2 === 0) roadSign(x, start + 2, i === 0 ? '天使路' : i % 4 === 0 ? '教二楼' : '天使路');
      else {
        for (let j = 0; j < 3; j++) rect(x - 35, start - 29 + j * 6, 70, 5, '#a5a5a5');
        rect(x - 37, start - 11, 74, 4, '#888');
        for (let side of [-1, 1]) rect(x + side * 27, start - 27, 4, 27, '#939393');
      }
    }
    rect(0, start, W, 20, '#f2f2f2');
    // Light foreground haze protects the silhouette of the runner and arrows.
    for (let i = 0; i < 7; i++)
      rect(0, start - 99 + i * 15, W, 15, 'rgba(255,255,255,' + (0.14 + i * 0.051) + ')');
    for (let x = -mod(road * 0.67, 47); x < W; x += 47) {
      rect(x, start + 4, 1, 7, '#c8c8c8');
      rect(x + 1, start + 10, 45, 1, '#ccc');
      rect(x + 5, start + 7, 3, 1, '#d0d0d0');
    }
    rect(0, start + 2, W, 2, '#aeaeae');
    ctx.restore();
    rect(0, G, W, H - G, paper);
    rect(0, G, W, 2, ink);
    for (let x = -mod(road, 43); x < W; x += 43) {
      rect(x, G + 3, 22, 1, '#a2a2a2');
      rect(x + 7, G + 7, 16, 1, '#ccc');
      rect(x + 28, G + 10, 3, 1, '#bbb');
      rect(x + 38, G + 6, 2, 1, '#aaa');
    }
    if (time >= 68.75) {
      for (let i = 0; i < 12; i++) {
        const u = time - 68.75;
        const x = W * (0.35 + hash(811 + i) * 0.59) - u * (27 + hash(341 + i) * 31);
        const y = G - 128 - hash(201 + i) * 28 - u * (22 + hash(331 + i) * 22);
        if (y > edge + 11) flyingCrow(x, y, i, 0.59);
      }
    }
  }
  function flyingCrow(x, y, offset, size = 1) {
    ctx.save();
    ctx.translate(round(x), round(y));
    ctx.scale(size, size);
    const frame = mod(floor(time * 9 + offset * 8), 4);
    const d = [-1, 0, 1, 0][frame];
    // Animated folded quills, short neck, beak and a single pale eye.
    rect(-12, -3, 23, 9, paper);
    rect(-10, -6, 9, 4, paper);
    rect(-18, -1, 9, 4, paper);
    rect(-13, -4, 9, 8, ink);
    rect(-11, -5, 6, 3, ink);
    rect(-18, 0, 6, 2, ink);
    rect(-15, -1, 3, 2, ink);
    rect(-10, 0, 19, 5, ink);
    rect(-7, 4, 12, 2, ink);
    rect(5, 0, 10, 3, ink);
    rect(11, -2, 6, 3, ink);
    rect(-11, -3, 2, 2, white);
    if (d === 0) {
      rect(-5, -2, 10, 4);
      rect(1, -4, 10, 5);
      rect(7, -5, 9, 4);
      rect(10, -7, 8, 2);
      rect(1, -1, 7, 1, '#777');
    } else {
      rect(-5, d < 0 ? -6 : 1, 10, 7);
      rect(-2, d < 0 ? -11 : 5, 9, 7);
      rect(3, d < 0 ? -14 : 10, 6, 5);
      rect(6, d * 15 - 1, 5, 3);
      rect(10, d * 17 - 1, 3, 3);
      rect(-2, d * 6, 6, 1, '#777');
      rect(1, d * 8, 5, 1, '#777');
    }
    ctx.restore();
  }
  function cue(x, y, down, count) {
    const h = down ? 1 : -1;
    rect(x - 11, y - 11, 23, 23, white);
    rect(x - 9, y - 10, 19, 21, ink);
    rect(x - 10, y - 9, 21, 19, ink);
    rect(x - 1, y - 6, 3, 13, white);
    for (let i = 0; i < 6; i++)
      (rect(x - i - 1, y + (5 - i) * h, 3, 2, white), rect(x + i - 1, y + (5 - i) * h, 3, 2, white));
    if (count > 1)
      for (let i = 0; i < count; i++) {
        rect(x + 13, y - 3 * (count - 1) + i * 6 - 2, 5, 5, white);
        rect(x + 14, y - 3 * (count - 1) + i * 6 - 1, 3, 3, ink);
      }
  }
  function puddle(x) {
    oval(x, G - 3, 17, 4, white);
    oval(x, G - 3, 15, 3, ink);
    rect(x - 8, G - 7, 17, 5);
    rect(x - 5, G - 10, 11, 5);
    rect(x - 2, G - 13, 5, 5);
    rect(x + 1, G - 15, 4, 3);
    rect(x - 10, G - 4, 7, 1, white);
    rect(x + 2, G - 6, 4, 1, white);
    rect(x - 3, G - 9, 2, 2, white);
    rect(x + 14, G - 7, 3, 2);
  }
  function threat(e) {
    const x = round(px + e.pos - road),
      h = height(e);
    const left = e.at - time;
    if (x < -32 || x > W + 33 || left > 1.65) return;
    if (e.resolved && e.result !== 'safe') return;
    if (!e.landed) {
      const y = G - 125 + round(sin(time * 7 + e.offset) * 3);
      const bx = x - 8 + (e.land - time - 0.6) * 11;
      const launch = e.land - time - 0.61;
      const lift =
        launch > 0
          ? -51 * smooth((launch - 0.09) / (e.guard ? 0.8 : 0.28))
          : -22 * smooth(-launch / 0.55);
      flyingCrow(bx, max(H * 0.16 + 18, y + lift), e.offset);
      if (launch > 0.02 && launch < 0.265) {
        for (let j = 0; j < 3; j++) {
          const dx = 15 + j * 4;
          line(bx + dx, y - 10 + j * 3, bx + dx + 3, y - 15 + j * 3, ink, 2);
        }
      }
      if (time > e.land - 0.61) {
        const by = G - h;
        rect(x - 1, by - 21, 2, 11, white);
        rect(x + 3, by - 16, 1, 8, white);
        rect(x - 5, by - 6, 11, 13, white);
        rect(x - 7, by - 3, 15, 8, white);
        rect(x - 2, by - 10, 5, 6, white);
        rect(x - 5, by - 2, 11, 6);
        rect(x - 3, by - 5, 7, 10);
        rect(x - 1, by - 8, 3, 4);
        rect(x - 3, by - 2, 2, 3, white);
      }
      const span = 10 + round(6 * clamp((e.land - time) / 0.75));
      for (const s of [-1, 1]) {
        rect(x + s * span - 1, G - 5, 3, 6, ink);
        rect(x + s * span - 3, G, 7, 2, ink);
      }
      rect(x - span + 2, G - 3, span * 2 - 4, 1, '#777');
    } else puddle(x);
    if (e.i === 0 && left > 0.105) {
      cue(x - (e.guard ? 16 : 0), G - (e.guard ? 67 : 42) + round(2 * sin(time * 8)), e.guard, e.count);
    }
  }
  function bag() {
    const x = px - 2,
      y = G - (guarding ? 32 : 19);
    const main = guarding ? ink : '#999';
    rect(x - 18, y - 7, 37, 11, white);
    rect(x - 17, y - 6, 35, 10, main);
    rect(x - 14, y - 8, 28, 2, main);
    rect(x - 14, y - 4, 29, 4, '#717171');
    rect(x - 9, y - 5, 3, 8, white);
    rect(x + 8, y - 5, 3, 8, white);
    rect(x - 2, y - 2, 5, 3, white);
    rect(x - 16, y + 2, 3, 6, main);
    rect(x + 12, y + 2, 3, 6, main);
    if (time - shieldAt < 0.18) rect(x - 15, y - 9, 31, 2, white);
  }
  function draw(context, w, h, g, x, player) {
    ctx = context;
    W = w;
    H = h;
    G = g;
    px = x;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (!layers) layers = createAngel.sceneryCache ??= makeLayers();
    scenery();
    for (const e of attacks) {
      if (e.at - time > 1.65) break;
      if (e.at - time > -0.42) threat(e);
    }
    ctx.save();
    if (time - hitAt < 0.6 && floor((time - hitAt) * 14) % 2) ctx.globalAlpha = 0.55;
    player();
    ctx.restore();
    if (duck) bag();
    for (const p of debris) {
      const t = p.age;
      const x = px + p.x - road + p.vx * t;
      const y = G - p.h - p.vy * t + 255 * t * t;
      if (y < G) rect(x, y, p.size, p.size, p.pale ? white : ink);
    }
    const dt = time - max(hitAt, shieldAt);
    if (dt < 0.48) {
      const top = G - alt - 62 - round(15 * dt);
      rect(px - 24, top - 8, 49, 16, paper);
      ctx.fillStyle = ink;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
      ctx.fillText(lastOutcome, px, top);
    }
    ctx.restore();
  }
  return { step, draw, info };
}
export { createAngel };
