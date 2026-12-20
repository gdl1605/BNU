// Each event is scheduled by time, so resizing the canvas never changes its hit window.
function createBonus(mode, seed) {
  const late = mode === 'late';
  const span = late ? 24 : 18;
  const duration = span * 4;
  const chapters = late
    ? ['宿舍区', '食堂门前', '教学区', '教室门口']
    : ['1902', '1916', '1932', '当代'];
  const { abs, floor, min, max, round, sin, cos, PI } = Math;
  const mod = (v, step) => ((v % step) + step) % step;
  const clamp = (x, lo, hi) => min(hi, max(lo, x));
  let randomSeed = (seed | 0) ^ (late ? 72951 : 1932);
  function random() {
    randomSeed = (Math.imul(1664525, randomSeed) + 1013904223) >>> 0;
    return randomSeed / 4294967296;
  }
  const itinerary = [];
  const schedule = (at, kind, extra) => itinerary.push({ at, kind, extra });
  for (let i = 0; i < 4; i++) {
    const origin = span * i;
    if (late) {
      // The early clock teaches the high route before the first clock/banner fork.
      const patterns = [
        ['bike', 'bar', 'clock', 'crowd', 'bike', 'bar', 'fork', 'crowd', 'bar', 'bike'],
        ['bar', 'bike', 'crowd', 'fork', 'bike', 'bar', 'bike', 'crowd', 'bar', 'fork', 'bike', 'bar'],
        [
          'crowd',
          'bike',
          'fork',
          'bar',
          'bike',
          'bar',
          'crowd',
          'fork',
          'bike',
          'bar',
          'crowd',
          'bar',
          'bike',
        ],
        [
          'bike',
          'bar',
          'crowd',
          'fork',
          'bike',
          'crowd',
          'bar',
          'bike',
          'fork',
          'bar',
          'bike',
          'crowd',
          'bar',
          'bike',
        ],
      ];
      const line = [...patterns[i]];
      if (i > 0 && random() > 0.5) line.reverse();
      line.forEach((k, j) => {
        const t = 2.1 + j * (19.9 / (line.length - 1)) + (random() - 0.5) * 0.24;
        const kind =
          (k === 'bike' || k === 'crowd') && random() < 0.33 ? (k === 'bike' ? 'crowd' : 'bike') : k;
        schedule(origin + t, kind, i);
      });
    } else {
      const main = [
        ['case', 'bar', 'case', 'crowd', 'bar', 'crowd'],
        ['crowd', 'case', 'bar', 'case', 'bar', 'case'],
        ['bar', 'sign', 'sign', 'sign', 'crowd', 'case'],
        ['bike', 'bar', 'crowd', 'bike', 'bar', 'crowd'],
      ][i].slice();
      if (i !== 2 && random() < 0.5) main.reverse();
      const plan = ['seal', main[0], main[1], main[2], main[3], 'seal', main[4], main[5], 'seal'];
      plan.forEach((kind, j) =>
        schedule(origin + 2.1 + j * 1.75 + (random() - 0.5) * 0.16, kind, kind === 'sign' ? j - 2 : i),
      );
    }
  }
  const once = new Set();
  const spreads = [0, 0, 0, 0];
  const pairs = () => spreads.filter((bits) => bits === 3).length;
  let now = 0,
    hits = 0,
    tokens = 0,
    streak = 0,
    high = 0,
    low = 0,
    signs = 0;
  let index = 0,
    finished = false,
    hurt = 0,
    picked = 0,
    pickupText = '',
    pickupY = 0;
  let phase = 0,
    currentAlt = 0;
  const remaining = () => max(0, late ? 120 - now - 4 * hits + 3 * tokens : duration - now);
  function info() {
    return {
      metres: min(duration * 10, floor(now * 10 + 1e-7)),
      remaining: remaining(),
      hits,
      tokens,
      high,
      low,
      streak,
      pairs: pairs(),
      phase: chapters[phase],
      total: duration * 10,
      finished,
      elapsed: now,
      arrived: now >= duration - 1e-7,
    };
  }
  function step(dt, input) {
    if (finished) return [];
    now = min(duration, now + dt);
    if (duration - now < 1e-7) now = duration;
    phase = min(3, floor(now / span));
    currentAlt = input.alt;
    hurt = max(0, hurt - dt);
    picked = max(0, picked - dt);
    const events = [];
    const sound = (key) => events.push({ type: 'sound', key });
    function story(id) {
      if (once.has(id)) return;
      once.add(id);
      events.push({ type: 'story', id });
    }
    const e = itinerary[index];
    if (e) {
      const delta = now - e.at;
      const zone = e.kind === 'crowd' || e.kind === 'bike' || e.kind === 'sign' ? 0.126 : 0.103;
      const isUnder = input.duck && input.alt <= 0.5;
      const isOver = input.alt >= 104;
      const collectible = e.kind === 'seal' || e.kind === 'clock' || e.kind === 'fork';
      if (abs(delta) <= zone + 0.0001 && !e.resolved) {
        if (collectible && (isOver || (isUnder && e.kind === 'seal'))) {
          e.resolved = true;
          e.taken = true;
          tokens++;
          if (isOver) high++;
          else low++;
          const before = spreads[phase];
          spreads[phase] |= isOver ? 1 : 2;
          const matched = !late && before !== 3 && spreads[phase] === 3;
          picked = 0.72;
          pickupY = isOver ? 149 : 48;
          pickupText = late ? '+3 s' : matched ? '双印成对' : isOver ? '名章 +1' : '书印 +1';
          sound('shield');
          story(late ? 16 : 18);
        } else {
          const limit = { bike: 31, crowd: 42, case: 26, sign: 28 }[e.kind];
          // A player may choose to pass under the fork or clear the entire banner.
          const struck =
            e.kind === 'bar'
              ? !isUnder && input.alt < 103
              : e.kind === 'fork'
                ? !isUnder && input.alt < 72
                : limit !== undefined && input.alt < limit;
          if (struck) {
            e.resolved = true;
            e.foul = true;
            hits++;
            streak = 0;
            hurt = 0.64;
            sound('break');
          }
        }
      }
      if (delta >= zone) {
        if (e.kind === 'sign') {
          signs = e.foul ? 0 : signs + 1;
          if (signs === 3) story(19);
        }
        if (!e.foul && (!collectible || e.taken || e.kind === 'fork')) streak++;
        index++;
      }
    }
    if (now >= duration || (late && remaining() <= 1e-7)) {
      finished = true;
      let reason;
      if (late) {
        if (now >= duration) {
          story(17);
          reason =
            remaining() >= 23 ? '比老师先到！' : remaining() > 5 ? '赶上早八了！' : '压着铃声进门！';
        } else reason = '上课铃响了！';
      } else {
        story(20);
        reason =
          pairs() === 4 && tokens === 12 && !hits
            ? '四代双印，完美归档！'
            : tokens === 12
              ? '十二枚印章集齐！'
              : pairs() === 4
                ? '四代双印集齐！'
                : tokens === 0
                  ? '空着手回到了今天'
                  : '从京师跑到今天';
      }
      events.push({ type: 'end', reason });
    }
    return events;
  }

  // Integer-aligned monochrome scenery. The same silhouettes sit on two depth planes.
  const ink = '#151515',
    deep = '#444',
    pewter = '#818181',
    fog = '#bcbcbc',
    stone = '#d3d3d3',
    pale = '#e6e6e6',
    milk = '#f6f6f6',
    white = '#fff';
  let c;
  function rect(x, y, w, h, col = ink) {
    c.fillStyle = col;
    c.fillRect(round(x), round(y), round(w), round(h));
  }
  function line(x, y, xx, yy, col = ink, size = 1) {
    const count = max(1, abs(round(xx - x)), abs(round(yy - y)));
    for (let i = 0; i <= count; i++)
      rect(x + ((xx - x) * i) / count, y + ((yy - y) * i) / count, size, size, col);
  }
  function ring(x, y, r, col = ink, inside = white, thickness = 2) {
    for (let i = -r; i <= r; i++) {
      const d = round(Math.sqrt(r * r - i * i));
      rect(x - d, y + i, 2 * d + 1, 1, col);
      if (abs(i) <= r - thickness) {
        const k = round(Math.sqrt((r - thickness) ** 2 - i * i));
        rect(x - k, y + i, 2 * k + 1, 1, inside);
      }
    }
  }
  function letters(str, x, y, size, color = ink, family = 'sans-serif') {
    c.font = 'bold ' + size + 'px "Noto Sans CJK SC","Microsoft YaHei",' + family;
    c.fillStyle = color;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(str, round(x), round(y));
  }
  function roof(x, y, w, h) {
    const left = round(x - w / 2);
    for (let i = 0; i < h; i += 2) {
      const inset = round(((h - i) / h) ** 0.8 * w * 0.19);
      rect(left + inset, y + i, w - 2 * inset, 2, i % 6 ? '#999' : '#aaa');
    }
    rect(left + w * 0.18, y - 2, w * 0.64, 3, pewter);
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 6; i++)
        rect(x + side * (w / 2 - i * 2) - 1, y + h - 6 + min(i, 5), 4, 4, pewter);
      rect(x + side * (w * 0.31) - 1, y - 5, 3, 6, pewter);
    }
    rect(left + 8, y + h, w - 16, 3, pewter);
    rect(left + 11, y + h + 3, w - 22, 2, stone);
    for (let i = 11; i < w - 12; i += 6) rect(left + i, y + h + 3, 3, 3, '#aaa');
  }
  function gate(x, y, chapter) {
    // Wood lattice, tiled eaves, stone newels and lanterns.
    const color = '#999';
    for (const side of [-1, 1]) {
      const a = x + side * 90;
      rect(a - 54, y - 50, 108, 50, stone);
      rect(a - 48, y - 42, 96, 37, '#b9b9b9');
      for (let j = -4; j <= 4; j++) rect(a + j * 10, y - 42, 3, 37, pale);
      for (let j = 0; j < 3; j++) rect(a - 47, y - 40 + j * 10, 95, 2, pale);
      roof(a, y - 72, 127, 19);
    }
    rect(x - 59, y - 82, 118, 82, '#c2c2c2');
    rect(x - 28, y - 55, 56, 55, '#a0a0a0');
    rect(x - 25, y - 50, 50, 50, '#ededed');
    rect(x - 23, y - 22, 46, 22, stone);
    for (const i of [-2, -1, 1, 2]) {
      const a = x + 26 * i;
      rect(a - 3, y - 80, 7, 80, color);
      rect(a - 5, y - 8, 11, 8, pewter);
      rect(a - 8, y - 77, 17, 6, pale);
      rect(a - 6, y - 74, 12, 4, color);
    }
    roof(x, y - 111, 156, 26);
    rect(x - 44, y - 77, 88, 20, pale);
    rect(x - 42, y - 75, 84, 16, pewter);
    letters(chapter === 0 ? '京师大学堂师范馆' : '北京高等师范学校', x, y - 67, 9, milk);
    for (const side of [-1, 1]) {
      const a = x + side * 40;
      rect(a, y - 56, 1, 26, pewter);
      rect(a - 4, y - 51, 9, 14, pale);
      rect(a - 6, y - 49, 13, 10, '#aaa');
      rect(a - 4, y - 49, 2, 10, stone);
      rect(a - 3, y - 53, 7, 2, pewter);
      rect(a - 3, y - 39, 7, 2, pewter);
      rect(a - 2, y - 36, 4, 9, fog);
    }
  }
  function lectureHall(x, y, chapter) {
    const old = !late && chapter < 3;
    const h = old ? 67 : 94;
    rect(x - 116, y - h, 232, h, stone);
    if (old) roof(x, y - h - 24, 258, 21);
    else {
      rect(x - 119, y - h - 5, 238, 6, '#939393');
      rect(x - 116, y - h - 3, 232, 3, pale);
      for (let i = -114; i < 114; i += 20) rect(x + i, y - h, 2, h - 1, pale);
    }
    for (let j = 0; j < (old ? 3 : 4); j++) {
      const top = y - h + 7 + j * 21;
      rect(x - 116, top + 15, 232, 2, '#bbb');
      for (let k = 0; k < 11; k++) {
        const a = x - 108 + k * 20;
        rect(a - 1, top - 1, 17, 13, '#999');
        rect(a, top + 1, 15, 11, '#bbb');
        rect(a + 7, top, 1, 12, milk);
        rect(a, top + 4, 15, 1, pale);
        if (late && chapter === 0 && j < 3) {
          rect(a - 2, top + 11, 19, 3, '#aaa');
          if ((k + j) % 3 === 0) {
            rect(a + 2, top + 9, 7, 8, '#929292');
            rect(a + 7, top + 9, 2, 7, milk);
          }
        }
      }
    }
    rect(x - 34, y - 53, 68, 53, pale);
    rect(x - 27, y - 30, 54, 30, '#969696');
    for (let i = -2; i < 3; i++) rect(x + i * 10 - 4, y - 27, 8, 25, i === 0 ? '#aaa' : '#c0c0c0');
    rect(x - 42, y - 37, 84, 5, '#aaa');
    rect(x - 39, y - 37, 78, 2, '#979797');
    if (old) {
      rect(x - 35, y - 83, 70, 40, pale);
      for (let i = -2; i <= 2; i++) rect(x - 3 + 12 * i, y - 78, 6, 22, '#aaa');
      roof(x, y - 112, 103, 26);
    }
    letters(
      late
        ? ['学生公寓', '学五食堂', '教学楼', '教室入口'][chapter]
        : ['师范馆', '讲堂', '演讲会', '北京师范大学'][chapter],
      x,
      y - 45,
      10,
      '#717171',
    );
  }
  function belltower(x, y) {
    rect(x - 50, y - 5, 100, 5, pewter);
    rect(x - 45, y - 10, 90, 5, fog);
    rect(x - 4, y - 88, 8, 32, '#888');
    for (const side of [-1, 1]) {
      const a = x + 34 * side;
      rect(a - 5, y - 81, 10, 72, '#999');
      rect(a - 8, y - 19, 16, 9, pewter);
      rect(a - 9, y - 77, 18, 7, pale);
      rect(a - 7, y - 73, 14, 8, pewter);
    }
    rect(x - 46, y - 90, 92, 10, '#999');
    roof(x, y - 110, 128, 19);
    rect(x - 11, y - 65, 22, 5, pewter);
    rect(x - 16, y - 60, 32, 28, '#999');
    rect(x - 10, y - 58, 4, 18, pale);
    rect(x - 19, y - 39, 38, 7, pewter);
    rect(x - 22, y - 32, 44, 5, '#999');
    rect(x - 3, y - 27, 6, 6, pewter);
    for (const d of [-1, 1]) {
      line(x, y - 69, x + d * 12, y - 75, pewter, 3);
      line(x, y - 69, x + d * 12, y - 67, pewter, 3);
      rect(x + d * 12, y - 75, 2, 9, pewter);
    }
  }
  function tree(x, y, variant) {
    const h = 49 + variant * 5;
    rect(x - 3, y - h, 6, h, '#909090');
    for (let j = -1; j <= 1; j += 2) line(x, y - 25, x + j * 16, y - h + 9, '#909090', 2);
    for (let n = 0; n < 4; n++) {
      const a = x + [0, -14, 15, 2][n];
      const b = y - h + [-18, 0, -5, 3][n];
      const shade = ['#bbb', '#ababab', '#b5b5b5', '#a2a2a2'][n];
      for (let j = -3; j <= 3; j++) {
        const half = 18 - abs(j * j) - ((j + n) % 2 < 0 ? 4 : 1);
        rect(a - half, b + j * 4, half * 2, 5, shade);
        if ((n + j) % 2 === 0) rect(a - half + 3, b + j * 4, 4, 2, stone);
      }
    }
  }
  function backdrop(chapter) {
    const canvas = c.canvas.ownerDocument
      ? c.canvas.ownerDocument.createElement('canvas')
      : new OffscreenCanvas(760, 155);
    canvas.width = 1520;
    canvas.height = 310;
    const mainCtx = c;
    c = canvas.getContext('2d');
    c.scale(2, 2);
    for (let i = 0; i < 22; i++) {
      const h = 12 + ((i * 17 + 12) % 43);
      const a = i * 37;
      rect(a, 155 - h, 35, h, '#e3e3e3');
      rect(a - 1, 154 - h, 37, 2, '#d7d7d7');
      for (let k = 0; k < 3; k++) rect(a + 4 + k * 10, 158 - h, 5, 4, '#cecece');
    }
    if (!late && chapter < 2) gate(171, 150, chapter);
    else lectureHall(167, 150, chapter);
    if (!late && chapter === 1) belltower(531, 150);
    else if (!late && chapter === 0) lectureHall(544, 150, chapter);
    else if (!late && chapter === 2) {
      rect(442, 84, 209, 52, stone);
      rect(438, 82, 217, 5, '#969696');
      rect(447, 90, 200, 20, pale);
      letters('大 操 场', 547, 100, 14, '#858585');
      for (let i = 0; i < 4; i++) rect(437 - i * 3, 112 + i * 8, 217 + 6 * i, 6, '#aaa');
      rect(540, 38, 3, 45, pewter);
      rect(543, 42, 25, 15, '#888');
    } else if (late && chapter === 1) {
      for (let i = 0; i < 2; i++) {
        const x = 449 + 127 * i;
        rect(x - 52, 79, 104, 70, '#ccc');
        rect(x - 45, 103, 90, 36, '#aaa');
        for (let j = 0; j < 11; j++) rect(x - 55 + j * 10, 97, 10, 12, j % 2 ? '#999' : pale);
        letters(i ? '馄  饨' : '包  子', x, 88, 10, '#777');
        rect(x - 48, 130, 96, 5, pale);
        for (let j = -1; j <= 1; j++) rect(x + j * 26 - 9, 119, 17, 11, milk);
      }
    } else if (chapter === 3) belltower(514, 150);
    else {
      lectureHall(539, 150, chapter);
      // Early morning laundry, strung across the gap between dormitory windows.
      if (chapter === 0) {
        for (let i = 0; i < 8; i++) {
          const a = 435 + i * 25;
          rect(a, 89, 25, 1, pewter);
          rect(a + 2, 90, 15, 7, i % 2 ? '#999' : '#eee');
          rect(a + 5, 95, 9, 8, i % 2 ? '#999' : '#eee');
        }
      }
    }
    for (const x of [41, 307, 359, 399, 664, 717]) tree(x, 151, x % 4);
    for (let i = 0; i < 190; i++) {
      const h = (i * 17 + (i % 13)) % 10;
      rect(i * 4, 149 - h, 4, h + 6, '#b7b7b7');
    }
    rect(0, 150, 760, 3, pewter);
    rect(0, 153, 760, 2, stone);
    c = mainCtx;
    return canvas;
  }
  const cache = [];
  function landscape(W, H, G, px, speed) {
    rect(0, 0, W, H, '#fafafa');
    const top = G - 8;
    const sunY = max(round(H * 0.34), G - (late ? 121 + round(now * 0.68) : 151));
    const sunX = round(W * 0.76 - now * 0.43);
    ring(sunX, sunY, 31, '#dcdcdc', '#eaeaea', 1);
    for (let i = 0; i < 5; i++) {
      const x = mod(i * 203 - now * 4.3, W + 110) - 50;
      const y = max(H * 0.28, G - 177 + ((i * 37) % 63));
      rect(x - 24, y, 68, 3, stone);
      rect(x - 18, y - 4, 41, 4, pale);
      rect(x - 8, y - 7, 20, 4, pale);
      rect(x + 49, y + 1, 12, 2, stone);
    }
    for (let i = 0; i < 5; i++) {
      const x = W - mod(now * 12 + i * 17 - 42, W + 95) + 35;
      const y = max(H * 0.31, G - 175) + sin(now * 0.63 + i) * 4 + abs(i - 2) * 5;
      const flap = round(sin(now * 6 - i) * 3);
      line(x - 4, y + flap, x, y, pewter, 1);
      line(x, y, x + 4, y + flap, pewter, 1);
    }
    const f = min(1, mod(now, span) / 1.2);
    const layers = phase && f < 1 ? [phase - 1, phase] : [phase];
    const offset = mod(now * 27 + (late ? 0 : 112), 760);
    for (const chapter of layers) {
      if (!cache[chapter]) cache[chapter] = backdrop(chapter);
      c.globalAlpha = layers.length === 2 ? (chapter === phase ? f : 1 - f) * 0.84 : 0.84;
      for (let a = -round(offset); a < W; a += 760) c.drawImage(cache[chapter], a, top - 155, 760, 155);
    }
    c.globalAlpha = 1;
    for (let x = 86 - round(mod(now * 54, 298)); x < W + 20; x += 298) {
      rect(x - 1, G - 80, 3, 71, '#979797');
      rect(x - 3, G - 21, 7, 12, '#999');
      rect(x - 6, G - 92, 13, 12, '#999');
      rect(x - 4, G - 90, 9, 8, milk);
      rect(x, G - 91, 1, 10, '#aaa');
      rect(x - 9, G - 94, 19, 3, pewter);
      rect(x - 5, G - 97, 11, 3, pewter);
      rect(x - 1, G - 100, 3, 4, pewter);
    }
    rect(0, G - 8, W, 8, '#ebebeb');
    rect(0, G, W, 2, ink);
    rect(0, G + 2, W, 2, fog);
    const path = now * speed;
    for (let x = -round(mod(path, 94)); x < W; x += 94) {
      rect(x, G + 8, 13, 1, '#888');
      rect(x + 21, G + 10, 4, 1, '#aaa');
      rect(x + 32, G + 12, 3, 1, fog);
      rect(x + 62, G + 6, 5, 1, '#888');
      rect(x + 67, G + 14, 14, 1, '#ddd');
    }
    const finish = round(px + (duration - now) * speed);
    if (finish < W + 12) {
      rect(finish - 1, G - 111, 3, 111, deep);
      rect(finish - 38, G - 139, 76, 31, ink);
      rect(finish - 36, G - 137, 72, 27, white);
      letters(late ? '上课了' : '无负今日', finish, G - 123, 13);
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 3; i++)
          rect(finish + 2 + i * 4, G - 107 + j * 4, 4, 4, (i + j) % 2 ? white : ink);
    }
  }
  function arrow(x, y, down = false, pair = false) {
    for (const offset of pair ? [-7, 7] : [0]) {
      const a = x + offset,
        dir = down ? 1 : -1;
      rect(a - 7, y - 7, 15, 15, white);
      rect(a - 1, y - 5, 3, 11, ink);
      for (let j = 0; j < 5; j++) rect(a - j, y + dir * (4 - j), j * 2 + 1, 2, ink);
    }
  }
  function clock(x, y) {
    for (const d of [-1, 1]) {
      line(x + 5 * d, y + 9, x + 8 * d, y + 13, ink, 2);
      rect(x + 8 * d - 3, y - 12, 7, 5, ink);
    }
    rect(x - 2, y - 14, 5, 3, ink);
    ring(x, y, 11, ink, white, 2);
    for (let k = 0; k < 4; k++) rect(x + cos((PI * k) / 2) * 7 - 1, y + sin((PI * k) / 2) * 7 - 1, 2, 2);
    rect(x - 1, y - 6, 2, 7);
    line(x, y, x + 4, y + 2, ink, 2);
  }
  function seal(x, y, upper) {
    const drift = sin(now * 7);
    rect(x - 13, y - 13, 27, 27);
    rect(x - 11, y - 11, 23, 23, white);
    rect(x - 9, y - 9, 19, 19, upper ? ink : white);
    letters(upper ? '名' : '书', x, y, 14, upper ? white : ink);
    for (const s of [-1, 1]) {
      const a = x + s * 20,
        b = y + s * round(drift * 7);
      rect(a - 3, b, 7, 1);
      rect(a, b - 3, 1, 7);
    }
  }
  function wheel(x, y) {
    ring(x, y, 10, ink, '#eee', 2);
    for (let i = 0; i < 6; i++) {
      const angle = now * 6.5 + (i * PI) / 3;
      line(x, y, x + 7 * cos(angle), y + 7 * sin(angle), pewter);
    }
    rect(x - 1, y - 1, 3, 3);
  }
  function bike(x, y) {
    wheel(x - 15, y - 10);
    wheel(x + 15, y - 10);
    line(x - 15, y - 10, x - 11, y - 30, ink, 2);
    line(x - 14, y - 21, x + 5, y - 21, ink, 2);
    line(x - 14, y - 21, x, y - 8, ink, 2);
    line(x, y - 8, x + 16, y - 10, ink, 2);
    line(x, y - 8, x + 7, y - 25, ink, 2);
    line(x + 6, y - 21, x + 15, y - 10, ink, 2);
    rect(x + 2, y - 26, 11, 3);
    rect(x - 16, y - 31, 10, 2);
    rect(x - 25, y - 26, 11, 6);
    rect(x - 23, y - 24, 8, 2, white);
    rect(x - 2, y - 11, 6, 5);
    rect(x + 3, y - 7, 4, 2);
  }
  function student(x, y, dress, side) {
    const stride = round(3 * sin(now * 8 + side));
    const back = side === 1;
    const coat = dress ? ink : deep;
    rect(x - 7, y - 41, 14, 13);
    rect(x - 5, y - 43, 10, 2);
    rect(x - 5, y - 37, 10, 8, white);
    rect(x - 6, y - 39, 12, 3);
    rect(x + side * 5 - 1, y - 37, 3, 7);
    rect(x - side * 3 - 1, y - 35, 2, 2);
    rect(x - 3, y - 29, 6, 3);
    if (back) {
      rect(x + 3, y - 38, 7, 6);
      rect(x + 7, y - 34, 4, 10);
    }
    rect(x - 7, y - 27, 14, 16, coat);
    rect(x - 6, y - 27, 11, 2, white);
    rect(x - 2, y - 27, 3, 12, ink);
    if (dress) {
      rect(x - 9, y - 17, 18, 9, ink);
      rect(x - 8, y - 11, 16, 1, pewter);
      rect(x - 1, y - 25, 1, 15, pewter);
    } else {
      rect(x + 3, y - 24, 7, 12);
      rect(x + 6, y - 22, 3, 6, pewter);
    }
    rect(x - 10, y - 23, 12, 9);
    rect(x - 9, y - 22, 10, 6, white);
    rect(x - 8, y - 21, 3, 3, pewter);
    rect(x - 10, y - 17, 5, 3);
    for (const d of [-1, 1]) {
      line(x + d * 3, y - 11, x + d * (4 + stride), y - 3, ink, 3);
      rect(x + d * (4 + stride) - 3, y - 3, 6, 3);
    }
  }
  function sign(x, y, text) {
    rect(x - 22, y - 10, 3, 10);
    rect(x + 20, y - 10, 3, 10);
    rect(x - 27, y - 29, 55, 23);
    rect(x - 25, y - 27, 51, 18, white);
    letters(text, x, y - 18, 10);
  }
  function banner(x, y, fork, idx) {
    const a = fork ? y - 67 : y - 100;
    // Poles are placed behind the runner. Only the hanging cloth blocks the lane.
    for (const d of [-1, 1]) {
      rect(x + 39 * d - 1, a - 4, 3, y - a - 9, pewter);
      rect(x + 39 * d - 3, a - 5, 7, 4, pewter);
      rect(x + 39 * d - 4, y - 15, 9, 6, pewter);
    }
    rect(x - 39, a, 79, 3);
    rect(x - 35, a + 2, 71, y - a - 32);
    rect(x - 33, a + 4, 67, y - a - 36, white);
    rect(x - 31, a + 6, 63, 2);
    rect(x - 31, y - 36, 63, 2);
    const tag = late
      ? ['宿舍检查', '早餐供应', '社团招新', '早八课堂'][idx]
      : ['入学告示', '讲堂开课', '演讲通知', '社团招新'][idx];
    letters(tag, x, a + 16, 12);
    if (!fork) {
      rect(x - 27, a + 26, 54, 1, pewter);
      for (let d = -1; d <= 1; d++) {
        const off = d * 17;
        rect(x + off - 2, y - 69, 5, 21);
        for (let i = 0; i < 7; i++) rect(x + off - i, y - 42 - i, 2 * i + 1, 1);
      }
    }
    arrow(x, y - 18, true);
  }
  function obstacle(e, x, y) {
    const k = e.kind;
    c.save();
    if (e.foul) c.globalAlpha = 0.34;
    if (k === 'seal' || k === 'clock' || k === 'fork') {
      if (k === 'fork') banner(x, y, true, e.extra);
      if (!e.taken) {
        const a = y - 137 + round(sin(now * 6) * 2);
        if (k === 'seal') {
          seal(x, a, true);
          seal(x, y - 15, false);
          arrow(x, y - 44, true);
        } else {
          clock(x, a);
          rect(x + 16, a - 6, 27, 14, white);
          letters('+3s', x + 29, a + 1, 12);
        }
        arrow(x, a - 27, false, true);
      }
    } else if (k === 'bar') banner(x, y, false, e.extra);
    else {
      rect(x - 25, y - 1, 51, 2, fog);
      if (k === 'bike') bike(x, y);
      else if (k === 'crowd') {
        student(x - 9, y, !late && e.extra < 3, 1);
        student(x + 9, y, !late && e.extra < 3, -1);
      } else if (k === 'case') {
        for (let i = 0; i < 3; i++) {
          const a = x - 20 + [0, 4, -1][i];
          rect(a, y - 9 - i * 9, 38, 9);
          rect(a + 2, y - 7 - i * 9, 32, 5, white);
          rect(a + 5, y - 5 - i * 9, 5, 1);
          rect(a + 21, y - 6 - i * 9, 8, 3, stone);
        }
      } else if (k === 'sign') sign(x, y, ['第五教室', '风雨操场', '大操场'][e.extra]);
      arrow(x, y - (k === 'crowd' ? 59 : 46));
    }
    c.restore();
  }
  function draw(ctx, W, H, G, px, player) {
    c = ctx;
    c.save();
    c.imageSmoothingEnabled = false;
    const speed = clamp((W - px) / 2.5, 168, 254);
    landscape(W, H, G, px, speed);
    for (let i = max(0, index - 3); i < itinerary.length; i++) {
      const e = itinerary[i],
        x = round(px + (e.at - now) * speed);
      if (x > W + 55) break;
      if (x > -55) obstacle(e, x, G);
    }
    c.restore();
    c.save();
    if (hurt && floor(hurt * 14) % 2) c.globalAlpha = 0.5;
    player();
    c.restore();
    c.save();
    if (!late && spreads[phase] && now < duration - 1 && mod(now, span) < 17.5) {
      // A pair of tiny impressions beside the runner records this chapter's two routes.
      for (let d = 0; d < 2; d++) {
        const x = px - 49 + d * 15,
          y = G + 11;
        const earned = !!(spreads[phase] & (1 << d));
        rect(x - 7, y - 6, 14, 13, earned ? deep : fog);
        rect(x - 6, y - 5, 12, 11, earned ? ink : white);
        letters(d === 0 ? '名' : '书', x, y, 9, earned ? white : pewter);
      }
    }
    if (hurt || picked) {
      const injury = hurt > 0;
      const t = injury ? 0.64 - hurt : 0.72 - picked;
      const x = round(px - 24 - 23 * t);
      const y = round(G - (injury ? currentAlt + 55 : pickupY) - 38 * t);
      const msg = injury ? (late ? '−4 s' : '碰撞') : pickupText;
      c.globalAlpha = clamp((injury ? hurt : picked) * 5, 0, 1);
      rect(x - 25, y - 9, 50, 18, ink);
      letters(msg, x, y, 11, white);
      for (let i = 0; i < 6; i++) {
        const m = 6 + t * 67;
        const a = px + m * cos((i * PI) / 3);
        const b = G - (injury ? currentAlt + 22 : pickupY - 13) + m * sin((i * PI) / 3) + 54 * t * t;
        rect(a - 2, b, 5, 1);
        rect(a, b - 2, 1, 5);
      }
    }
    c.restore();
  }
  return { step, draw, info };
}
export { createBonus };
