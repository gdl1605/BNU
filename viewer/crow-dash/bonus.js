// Each event is scheduled by time, so resizing the canvas never changes its hit window.
function createBonus(mode, seed) {
  const late = mode === 'late';
  const span = late ? 24 : 18;
  const chapters = late
    ? ['宿舍区', '食堂门前', '教学区', '教室门口']
    : ['1902', '1916', '1932', '1955', '当代'];
  const eraInfo = [
    { title: '京师大学堂师范馆', place: '马神庙 · 初开师范', detail: '外文课本 · 晚清砖瓦' },
    { title: '北京高等师范学校', place: '南新华街 · 木铎初鸣', detail: '翻名牌 · 校友会杂志' },
    { title: '国立北平师范大学', place: '鲁迅来校演讲', detail: '第五教室 · 风雨操场 · 大操场' },
    { title: '北京师范大学', place: '铁狮子坟 · 新校舍', detail: '麦地和柏树林 · 兔子闯进课堂' },
    { title: '北京师范大学', place: '学院南路 · 今日京师', detail: '图书馆 · 木铎 · 乌鸦' },
  ];
  const duration = span * chapters.length;
  const totalTokens = late ? 0 : chapters.length * 3;
  const totalPairs = late ? 0 : chapters.length;
  const motionReduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  for (let i = 0; i < chapters.length; i++) {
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
      // At least two seconds of unobstructed running after a portal. Every
      // era offers its local episode and three stamps. The three lecture
      // notices must arrive consecutively and in historical order.
      const main = [
        ['foreign', 'bar', 'case', 'crowd', 'bar', 'case'],
        ['crowd', 'nameplate', 'case', 'bar', 'crowd', 'bar'],
        ['bar', 'sign', 'sign', 'sign', 'crowd', 'case'],
        ['case', 'bar', 'rabbit', 'crowd', 'case', 'bar'],
        ['bike', 'bar', 'crowd', 'bike', 'bar', 'crowd'],
      ][i].slice();
      if (i !== 2 && random() < 0.5) main.reverse();
      const plan = ['seal', main[0], main[1], main[2], main[3], 'seal', main[4], main[5], 'seal'];
      plan.forEach((kind, j) => {
        schedule(origin + 2.2 + j * 1.70 + (random() - 0.5) * 0.16, kind, kind === 'sign' ? j - 2 : i);
      });
    }
  }
  const once = new Set();
  const spreads = Array(chapters.length).fill(0);
  const pairs = () => spreads.filter((bits) => bits === 3).length;
  let now = 0,
    hits = 0,
    tokens = 0,
    streak = 0,
    high = 0,
    low = 0,
    signs = 0,
    venue = 0;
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
      phaseLabel: late ? chapters[phase] : phase === 2 ? ['第五教室', '风雨操场', '大操场'][venue] : eraInfo[phase].place,
      totalTokens,
      totalPairs,
      chapter: phase + 1,
      chapters: chapters.length,
      venue,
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
    const oldPhase = phase;
    phase = min(chapters.length - 1, floor(now / span));
    currentAlt = input.alt;
    hurt = max(0, hurt - dt);
    picked = max(0, picked - dt);
    const events = [];
    const sound = (key) => events.push({ type: 'sound', key });
    if (phase !== oldPhase && !late) {
      sound('milestone');
      // The overlay is diegetic and does not interrupt movement.
    }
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
        if (e.kind === 'nameplate' && isUnder) e.flipped = true;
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
          const limit = { bike: 31, crowd: 42, case: 26, sign: 28, foreign: 27, rabbit: 27 }[e.kind];
          // A player may choose to pass under the fork or clear the entire banner.
          const struck =
            e.kind === 'bar' || e.kind === 'nameplate'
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
          venue = min(2, e.extra + 1);
          if (signs === 3) story(19);
          events.push({ type: 'notice', text: ['改场！风雨操场', '再改场！大操场', '到齐了吗？'][e.extra] });
        }
        if (!e.foul && !late) {
          const episode = { foreign: [29, '外文课本，翻过去了！'], nameplate: [30, '名牌已翻，准许出门！'], rabbit: [31, '小白兔平安跑出了教室！'] }[e.kind];
          if (episode && (e.kind !== 'nameplate' || e.flipped)) {
            story(episode[0]);
            events.push({ type: 'notice', text: episode[1] });
            sound('shield');
          }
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
        if (pairs() === totalPairs) story(32);
        reason =
          pairs() === totalPairs && tokens === totalTokens && !hits
            ? '五代鸦印，完美归档！'
            : tokens === totalTokens
              ? '十五枚印章集齐！'
              : pairs() === totalPairs
                ? '五代双印集齐！'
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
    const old = !late && chapter === 0;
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
        : ['师范馆', '讲堂', '演讲会', '物理楼', '北京师范大学'][chapter],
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
  // Each period has its own monochrome scene and ground material. These
  // are stylized period impressions based on school archives, not surveyed
  // reconstructions of buildings. The settings intentionally keep hazards
  // darker than the distant landscape.
  const historicalWidth = 880;
  const historicPalettes = [
    ['#faf8f4', '#e4e0d9', '#bfbab0', '#97938a'],
    ['#f3f3ef', '#d9dad8', '#b4b7b4', '#919590'],
    ['#f5f5f2', '#dededa', '#b8bab6', '#838683'],
    ['#fafaf6', '#e4e5db', '#bfc4b4', '#a2aa95'],
    ['#fafafa', '#e0e3e4', '#b7c0c2', '#89969b'],
  ];
  function oldWall(x, y, w) {
    rect(x, y - 55, w, 55, '#c3c0b9');
    rect(x, y - 52, w, 2, '#e5e1d9');
    for (let r = 0; r < 7; r++) {
      const h = y - 50 + r * 7;
      rect(x + 3, h, w - 6, 1, '#d4d0ca');
      for (let xx = x + 4 + (r % 2) * 11; xx < x + w - 4; xx += 23)
        rect(xx, h, 1, 7, '#d9d4cc');
    }
    for (let xx = x + 8; xx < x + w; xx += 75) rect(xx, y - 53, 5, 53, '#b0ada6');
    roof(x + w / 2, y - 63, w + 12, 9);
  }
  function brickHall(x, y, w, storeys = 2, pediment = true) {
    const h = storeys * 31 + 8;
    rect(x - w / 2, y - h, w, h, '#c3c5c1');
    for (let j = 0; j < h; j += 5) {
      rect(x - w / 2 + 2, y - h + j, w - 4, 1, '#d3d5d1');
      for (let a = x - w / 2 + 6 + (floor(j / 5) % 2) * 8; a < x + w / 2 - 5; a += 16)
        rect(a, y - h + j, 1, 5, '#d3d5d1');
    }
    rect(x - w / 2 - 5, y - h - 5, w + 10, 7, '#9fa39f');
    rect(x - w / 2 - 3, y - h - 4, w + 6, 1, '#dde0db');
    for (let r = 0; r < storeys; r++) {
      const b = y - h + 10 + r * 30;
      rect(x - w / 2, b + 23, w, 3, '#aaaead');
      const count = floor(w / 27);
      for (let k = 0; k < count; k++) {
        const a = x - (count - 1) * 13 + k * 26;
        rect(a - 8, b + 2, 16, 20, '#929793');
        rect(a - 6, b + 5, 12, 15, '#b4b9b5');
        if (pediment) {
          rect(a - 5, b, 10, 3, '#929793');
          rect(a - 3, b - 2, 6, 3, '#929793');
        }
        rect(a, b + 5, 1, 15, '#e6e7e2');
        rect(a - 6, b + 11, 12, 1, '#d3d6d1');
        rect(a - 9, b + 21, 18, 2, milk);
      }
    }
    rect(x - 16, y - 32, 33, 32, '#878d88');
    rect(x - 13, y - 29, 27, 29, '#aeb4af');
    rect(x, y - 29, 2, 29, pale);
    for (let s = 0; s < 4; s++) rect(x - 21 - s * 2, y - 5 + s * 2, 43 + s * 4, 2, s % 2 ? '#aaa' : '#ddd');
    if (pediment) {
      for (let n = 0; n < 23; n++) rect(x - 2 - n * 2, y - h - 26 + n, 5 + n * 4, 1, '#a6aaa6');
      rect(x - 48, y - h - 4, 97, 4, '#dadcd7');
      ring(x, y - h - 9, 7, '#989c98', '#d2d5d0', 1);
    }
  }
  function woodenBellPrint(x, y) {
    // The documented 1916 motif belongs to the magazine cover, not a
    // conjectural historic bell tower.
    rect(x - 36, y - 85, 73, 75, '#a2a7a0');
    rect(x - 33, y - 82, 67, 69, '#e2e4db');
    rect(x - 30, y - 79, 61, 19, '#c1c8be');
    letters('校友會雜誌', x, y - 69, 10, '#6f786f', 'serif');
    rect(x - 2, y - 58, 5, 24, '#848c84');
    for (let n = 1; n < 9; n++) rect(x - n, y - 53 + n, 2 * n + 1, 2, '#a0a89e');
    rect(x - 11, y - 40, 23, 3, '#80897f');
    rect(x - 2, y - 35, 4, 7, '#818b80');
    for (const d of [-1, 1]) {
      line(x, y - 57, x + d * 10, y - 63, '#8f988e');
      line(x + d * 10, y - 63, x + d * 9, y - 54, '#8f988e');
      line(x + d * 9, y - 54, x, y - 57, '#8f988e');
      line(x + d * 18, y - 28, x + d * 21, y - 54, '#a3aa9e');
      for (let n = 0; n < 5; n++) rect(x + d * (18 + n % 2 * 5) - 2, y - 34 - n * 4, 5, 3, '#a3aa9e');
    }
    letters('一九一六', x, y - 20, 8, '#80897e', 'serif');
    for (const side of [-1, 1]) rect(x + side * 28 - 1, y - 11, 3, 11, '#9da49a');
  }
  function audience(x, y, w, depth, seats = false) {
    for (let row = 0; row < depth; row++) {
      const base = y - 12 * (depth - row - 1);
      if (seats) rect(x, base - 3, w, 4, '#b0b1ac');
      for (let col = 0; col < w - 9; col += 11) {
        const a = x + col + ((row + col) % 2) * 3;
        const tone = ['#a4a6a0', '#b4b6b0', '#92958f'][(row + floor(col / 11)) % 3];
        rect(a + 2, base - 12, 5, 4, tone);
        rect(a + 1, base - 8, 8, 7, tone);
        if (row === depth - 1) rect(a + 2, base - 8, 2, 4, '#c6c8c1');
      }
    }
  }
  function lectureScene(y, site) {
    if (site === 0) {
      // Fifth classroom: tight windows and crowded seats spilling into an aisle.
      rect(38, y - 142, 804, 142, '#dadbd6');
      rect(33, y - 148, 814, 8, '#afb3ad');
      rect(38, y - 136, 804, 3, '#bfc2bc');
      for (let n = 0; n < 9; n++) {
        const a = 60 + n * 90;
        rect(a, y - 127, 61, 65, '#a8ada6');
        rect(a + 4, y - 123, 53, 56, '#c8ccc5');
        for (let k = 1; k < 4; k++) rect(a + 4 + k * 13, y - 121, 2, 54, '#e0e3dc');
        rect(a + 4, y - 96, 53, 2, '#e0e3dc');
      }
      rect(66, y - 69, 101, 44, '#a7aca4');
      rect(70, y - 65, 93, 36, '#c2c6be');
      letters('第五教室', 116, y - 47, 13, '#747b72', 'serif');
      rect(225, y - 59, 35, 39, '#acafa8');
      rect(229, y - 56, 27, 33, pale);
      audience(286, y - 17, 514, 5, true);
    } else if (site === 1) {
      // A covered sports hall. Roof trusses and a standing crowd.
      rect(42, y - 141, 796, 136, '#dbded8');
      for (let n = 0; n < 31; n++) {
        const inset = abs(n - 15) * 12;
        rect(20 + inset, y - 160 + n, 840 - 2 * inset, 1, n % 4 ? '#b5b9b1' : '#a3a99f');
      }
      for (let n = 0; n < 9; n++) {
        const a = 64 + 92 * n;
        rect(a, y - 132, 8, 125, '#9da59a');
        rect(a - 4, y - 18, 16, 7, '#90998c');
        if (n < 8) line(a, y - 131, a + 92, y - 113, '#b0b6ab', 3);
      }
      rect(333, y - 128, 214, 25, '#c6cac0');
      letters('風雨操場', 440, y - 115, 16, '#7b8477', 'serif');
      audience(89, y - 17, 714, 4, false);
    } else {
      // Outdoor grounds: open sky, temporary platform and many listeners.
      for (let n = 0; n < 4; n++) rect(43 - n * 3, y - 62 + n * 11, 794 + n * 6, 8, '#b9beb4');
      rect(274, y - 80, 332, 43, '#aeb4a8');
      rect(267, y - 82, 346, 7, '#9ba397');
      rect(284, y - 72, 312, 22, '#dce0d7');
      letters('大操場 · 校內演講', 440, y - 61, 15, '#7c8579', 'serif');
      rect(432, y - 46, 16, 13, '#929d8e');
      audience(43, y - 10, 800, 5, false);
      for (const a of [83, 775]) {
        rect(a, y - 142, 2, 94, '#969e92');
        rect(a + 2, y - 139, 24, 14, '#b0b7a9');
        line(a + 2, y - 136, a + 19, y - 131, '#dfe2db');
      }
    }
  }
  function wheat(x, y, variant) {
    const h = 9 + variant % 6;
    line(x, y, x + 1, y - h, '#b0b5a3');
    for (let k = 0; k < 4; k++) {
      line(x, y - h + k * 2, x + (k % 2 ? -3 : 4), y - h + k * 2 - 2, '#aeb59e');
    }
  }
  function librarySilhouette(x, y) {
    rect(x - 111, y - 141, 222, 135, '#c7d0d1');
    rect(x - 115, y - 146, 230, 4, '#9daaad');
    rect(x - 110, y - 142, 220, 9, '#9cacb0');
    for (let r = 0; r < 15; r++) {
      const top = y - 130 + r * 6;
      rect(x - 106, top + 4, 212, 1, '#b2c0c3');
      for (let k = -7; k <= 7; k++) {
        const a = x + 14 * k;
        rect(a - 4, top, 8, 4, '#9babb0');
        rect(a, top, 1, 4, '#dce4e4');
      }
    }
    for (const d of [-1, 1]) {
      const a = x + d * 74;
      rect(a - 13, y - 156, 26, 122, '#afbdc0');
      rect(a - 9, y - 152, 18, 118, '#dce2e2');
      rect(a - 5, y - 144, 11, 104, '#90a2a8');
      for (let k = 0; k < 18; k++) rect(a - 5, y - 141 + k * 6, 11, 1, '#bac7cb');
      rect(x + d * 125 - 26, y - 51, 52, 51, '#c7cfd0');
      for (let k = 0; k < 5; k++) rect(x + d * 125 - 22, y - 47 + k * 9, 44, 3, '#9aa9ac');
    }
    rect(x - 82, y - 38, 164, 37, '#dce3e3');
    rect(x - 72, y - 35, 144, 8, '#9dabb1');
    for (let k = 0; k < 9; k++) rect(x - 67 + k * 17, y - 35, 1, 8, '#dce3e3');
    ring(x - 40, y - 20, 6, '#819297', '#dee4e4', 2);
    letters('图书馆', x + 13, y - 20, 14, '#77898f', 'serif');
    rect(x - 60, y - 10, 120, 10, '#87989e');
    for (let n = 0; n < 8; n++) rect(x - 57 + n * 16, y - 9, 1, 9, '#c4cecf');
    for (let n = 0; n < 3; n++) rect(x - 70 - n * 4, y + 2 * n, 140 + n * 8, 2, '#aeb9bd');
  }
  function historyBackdrop(chapter, site) {
    const canvas = c.canvas.ownerDocument
      ? c.canvas.ownerDocument.createElement('canvas')
      : new OffscreenCanvas(historicalWidth * 2, 364);
    canvas.width = historicalWidth * 2;
    canvas.height = 364;
    const mainCtx = c;
    c = canvas.getContext('2d');
    c.scale(2, 2);
    const y = 178;
    const pal = historicPalettes[chapter];
    // Low distant forms make the skyline itself part of the chronology.
    for (let k = 0; k < 19; k++) {
      const a = 47 * k;
      const h = chapter === 4 ? 38 + (k * 31 % 94) : chapter === 2 || chapter === 3 ? 12 + k * 11 % 18 : 26 + k * 7 % 38;
      rect(a, y - h, 45, h, pal[1]);
      rect(a - 3, y - h, 51, 3, pal[2]);
      if (chapter === 0 || chapter === 1) roof(a + 21, y - h - 10, 61, 9);
      if (chapter === 4)
        for (let row = 10; row < h; row += 12) for (let j = 6; j < 42; j += 10)
          rect(a + j, y - h + row, 5, 5, '#cdd6d6');
    }
    if (chapter === 0) {
      oldWall(9, y, 177);
      oldWall(367, y, 147);
      oldWall(669, y, 210);
      gate(270, y, 0);
      gate(590, y, 0);
      // Second courtyard plaque identifies the associated old site.
      rect(547, y - 77, 87, 20, '#99968e');
      rect(549, y - 75, 83, 16, '#b5b1a7');
      letters('嘉公主府', 590, y - 67, 12, '#f2f0e9', 'serif');
      tree(85, y, 2);
      tree(448, y, 3);
      tree(806, y, 1);
    } else if (chapter === 1) {
      brickHall(213, y, 290, 3, true);
      brickHall(661, y, 340, 2, true);
      rect(133, y - 54, 160, 16, '#a0a79f');
      letters('北京高等師範學校', 213, y - 46, 11, milk, 'serif');
      woodenBellPrint(425, y);
      tree(48, y, 2);
      tree(515, y, 1);
      tree(837, y, 1);
    } else if (chapter === 2) {
      lectureScene(y, site);
    } else if (chapter === 3) {
      brickHall(179, y - 7, 265, 2, false);
      rect(139, y - 50, 80, 11, '#9fa89a');
      letters('物理樓', 179, y - 44, 9, milk, 'serif');
      brickHall(686, y - 10, 251, 1, false);
      rect(646, y - 47, 80, 11, '#a2a89d');
      letters('數學樓', 686, y - 41, 9, milk, 'serif');
      // Wheat patches and open construction land between the early teaching blocks.
      rect(318, y - 24, 236, 24, '#d6d9ca');
      for (let row = 0; row < 5; row++) {
        const a = y - 20 + row * 5;
        rect(322 - row, a, 226 + row * 3, 1, '#c0c7b5');
        for (let n = 0; n < 26; n++) wheat(324 + n * 9 + row % 2 * 4, a, n + row);
      }
      for (const x of [30, 306, 552, 818]) tree(x, y - 7, 3);
      for (const a of [569, 791])
        for (let n = 0; n < 3; n++) rect(a - 6 + n * 8, y - 12 - 4 * n, 27, 4, '#a9afa3');
    } else {
      librarySilhouette(244, y);
      belltower(598, y);
      brickHall(756, y, 200, 3, false);
      for (const a of [45, 433, 511, 855]) tree(a, y, 3);
      rect(344, y - 15, 45, 4, '#a2acae');
      rect(347, y - 11, 3, 10, '#9ba7a8');
      rect(383, y - 11, 3, 10, '#9ba7a8');
    }
    rect(0, y, historicalWidth, 3, pal[2]);
    rect(0, y + 3, historicalWidth, 1, pal[3]);
    c = mainCtx;
    return canvas;
  }
  function rabbit(x, y, t) {
    rect(x - 15, y - 10, 25, 8, ink);
    rect(x - 13, y - 12, 20, 11, ink);
    rect(x - 11, y - 10, 16, 7, white);
    rect(x + 2, y - 16, 12, 11, ink);
    rect(x + 4, y - 14, 8, 7, white);
    rect(x + 4, y - 27, 4, 12, ink);
    rect(x + 9, y - 24, 4, 10, ink);
    rect(x + 5, y - 26, 2, 7, white);
    rect(x + 10, y - 23, 2, 6, white);
    rect(x + 10, y - 13, 2, 2, ink);
    rect(x + 13, y - 10, 2, 2, ink);
    rect(x - 19, y - 10, 6, 6, ink);
    rect(x - 18, y - 9, 4, 4, white);
    const f = round(sin(t * 12) * 4);
    rect(x - 12 - f, y - 3, 8, 3, ink);
    rect(x + 6 + f, y - 3, 7, 3, ink);
  }
  const historyCache = new Map();
  function drawHistoryBackdrop(chapter, site, W, H, G, px, speed) {
    const pal = historicPalettes[chapter];
    rect(0, 0, W, H, pal[0]);
    const sunY = max(round(H * 0.25), G - 151),
      sunX = round(W * 0.77 - mod(now * 0.48, W * 0.14));
    // An aged-paper sun before the move to the present, always low-contrast.
    ring(sunX, sunY, 30, pal[1], chapter === 4 ? '#f2f4f4' : '#eeeae1', 1);
    for (let n = 0; n < 4; n++) {
      const x = mod(n * 217 - now * 3.4, W + 120) - 60;
      const y = max(H * 0.25, G - 193 + (n * 37 % 49));
      rect(x - 25, y, 81, 3, pal[1]);
      rect(x - 15, y - 4, 48, 4, pal[1]);
    }
    const key = chapter + ':' + (chapter === 2 ? site : 0);
    if (!historyCache.has(key)) historyCache.set(key, historyBackdrop(chapter, site));
    const offset = mod(now * 38 + 125, historicalWidth);
    c.globalAlpha = 0.86;
    for (let x = -round(offset); x < W; x += historicalWidth)
      c.drawImage(historyCache.get(key), x, G - 8 - 178, historicalWidth, 182);
    c.globalAlpha = 1;
    rect(0, G - 8, W, 8, pal[1]);
    rect(0, G, W, 2, ink);
    rect(0, G + 2, W, 2, pal[2]);
    const path = now * speed;
    for (let x = -round(mod(path, 48)); x < W; x += 48) {
      if (chapter === 0) {
        // Stone paving, irregular seams.
        line(x, G + 4, x + 14, G + 14, pal[2]);
        rect(x, G + 14, 11, 1, pal[2]);
      } else if (chapter === 1) {
        rect(x, G + 7, 36, 1, pal[2]);
        rect(x + 27, G + 8, 1, 5, pal[2]);
      } else if (chapter === 2) {
        rect(x + 4, G + 15, 24, 1, pal[3]);
        rect(x + 8, G + 8, 3, 1, pal[2]);
      } else if (chapter === 3) {
        rect(x + 11, G + 10, 4, 2, pal[2]);
        rect(x + 28, G + 15, 5, 1, pal[2]);
        rect(x + 2, G + 7, 2, 1, pal[3]);
      } else {
        rect(x + 1, G + 11, 25, 2, pal[1]);
        rect(x + 32, G + 6, 5, 1, pal[2]);
      }
    }
    // The actual finish line is only present in the final scene.
    if (chapter === chapters.length - 1) {
      const finish = round(px + (duration - now) * speed);
      if (finish < W + 12) {
        rect(finish - 1, G - 111, 3, 111, deep);
        rect(finish - 38, G - 139, 76, 31, ink);
        rect(finish - 36, G - 137, 72, 27, white);
        letters('无负今日', finish, G - 123, 13);
        for (let j = 0; j < 8; j++) for (let i = 0; i < 3; i++)
          rect(finish + 2 + i * 4, G - 107 + j * 4, 4, 4, (i + j) % 2 ? white : ink);
      }
    }
  }
  function historyLandscape(W, H, G, px, speed) {
    drawHistoryBackdrop(phase, venue, W, H, G, px, speed);
    const since = now - phase * span;
    const transition = phase > 0 && since < 1.25;
    if (transition && !motionReduced) {
      // A torn paper edge travels right-to-left, revealing the next era
      // underneath. This affects the scenery only; the runner remains visible.
      const f = clamp(since / 1.25, 0, 1);
      const edge = round(W * (1 - f));
      c.save();
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(edge, 0);
      for (let y = 0; y <= H + 12; y += 12) c.lineTo(edge + (y % 24 === 0 ? 4 : -5), y);
      c.lineTo(0, H);
      c.closePath();
      c.clip();
      drawHistoryBackdrop(phase - 1, 2, W, H, G, px, speed);
      c.restore();
      for (let y = 0; y < H; y += 12) {
        rect(edge + ((y % 24 === 0) ? 1 : -4), y, 7, 13, '#9da09a');
        rect(edge + ((y % 24 === 0) ? 4 : -1), y, 5, 13, '#fff');
      }
      // Fine ink fragments trail the page edge; no full-screen flashes.
      for (let n = 0; n < 18; n++) {
        const x = edge + 8 + n * 7,
          y = round(H * 0.25 + ((n * 41 + 9) % max(1, round(H * 0.67))));
        rect(x, y, 1 + n % 3 * 2, 1 + n % 2 * 2, '#c1c2bc');
      }
    }
  }
  function chapterCaption(W, H, G) {
    // The large era title appears only on entry. Keeping it above the high
    // jump zone ensures the high stamps remain legible.
    if (late) return;
    const since = now - phase * span;
    const label = eraInfo[phase];
    const emphasis = since < 2.0 && now < duration - 0.01;
    const a = min(W - 82, max(82, W * 0.5));
    const y = max(39, min(round(H * 0.17), G - 236));
    if (emphasis) {
      const f = motionReduced ? 1 : clamp((2.0 - since) * 4, 0, 1);
      c.save();
      c.globalAlpha = f;
      const date = chapters[phase];
      rect(a - 63, y - 19, 127, 38, '#fafafa');
      rect(a - 63, y - 19, 127, 1, '#555');
      rect(a - 63, y + 18, 127, 1, '#555');
      letters(date, a, y, 28, '#1f2420', 'serif');
      const w = min(W - 32, 245);
      rect(a - w / 2, y + 23, w, 43, '#fafafa');
      letters(label.title, a, y + 31, 14, '#252923', 'serif');
      letters(label.place, a, y + 45, 11, '#626760');
      letters(label.detail, a, y + 57, 9, '#626760');
      c.restore();
    } else {
      // A small steady location label remains visible after the portal.
      rect(W - 118, y - 5, 106, 21, '#fafafa');
      letters(phase === 2 ? ['第五教室', '风雨操场', '大操场'][venue] : chapters[phase] + ' · ' + label.place.split(' · ')[0], W - 65, y + 6, 10, '#6f746e');
    }
  }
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
      : ['入学告示', '讲堂开课', '演讲通知', '建设新校舍', '社团招新'][idx];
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
    else if (k === 'nameplate') {
      banner(x, y, false, e.extra);
      rect(x - 27, y - 94, 55, 38, ink);
      rect(x - 25, y - 92, 51, 34, white);
      letters('翻名牌', x, y - 81, 11);
      letters('出校', x, y - 66, 10);
      for (const d of [-1, 1]) line(x + d * 14, y - 55, x + d * 14, y - 49, ink, 2);
    }
    else {
      rect(x - 25, y - 1, 51, 2, fog);
      if (k === 'bike') bike(x, y);
      else if (k === 'crowd') {
        student(x - 9, y, !late && e.extra < 3, 1);
        student(x + 9, y, !late && e.extra < 3, -1);
      } else if (k === 'case' || k === 'foreign') {
        for (let i = 0; i < 3; i++) {
          const a = x - 20 + [0, 4, -1][i];
          rect(a, y - 9 - i * 9, 38, 9);
          rect(a + 2, y - 7 - i * 9, 32, 5, white);
          rect(a + 5, y - 5 - i * 9, 5, 1);
          rect(a + 21, y - 6 - i * 9, 8, 3, stone);
        }
        if (k === 'foreign') {
          rect(x - 24, y - 21, 49, 15, milk);
          letters('外文课本', x, y - 14, 10);
        }
      } else if (k === 'rabbit') {
        const a = y - abs(round(sin(now * 12) * 3));
        rabbit(x, a, now);
      } else if (k === 'sign') sign(x, y, ['风雨操场', '大操场', '开讲了！'][e.extra]);
      arrow(x, y - (k === 'crowd' ? 59 : 46));
    }
    c.restore();
  }
  function draw(ctx, W, H, G, px, player) {
    c = ctx;
    c.save();
    c.imageSmoothingEnabled = false;
    const speed = clamp((W - px) / 2.5, 168, 254);
    if (late) landscape(W, H, G, px, speed);
    else historyLandscape(W, H, G, px, speed);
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
    c.save();
    chapterCaption(W, H, G);
    c.restore();
  }
  return { step, draw, info };
}
export { createBonus };
