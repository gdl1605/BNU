// 赶早八：里程驱动的两分钟冲刺。路线与碰撞只依赖物理坐标，不依赖窗口宽高。
export function createLate(seed) {
  const total = 1560;
  const section = total / 4;
  const chapters = ['宿舍区', '学五食堂', '教学区', '教室门口'];
  const late = true;
  const { abs, floor, min, max, round, sin, cos, PI } = Math;
  const mod = (v, step) => ((v % step) + step) % step;
  const clamp = (x, lo, hi) => min(hi, max(lo, x));
  let rng = (seed | 0) ^ 830;
  function random() {
    rng = (Math.imul(1664525, rng) + 1013904223) >>> 0;
    return rng / 4294967296;
  }
  // Include an early, safe opportunity to learn each optional mechanic.
  // The gaps are measured against the maximum possible riding speed, so a
  // ground crouch remains possible after an adjacent double jump even when riding.
  const itinerary = [];
  const patterns = [
    ['crowd', 'borrow', 'crowd', 'bar', 'clock', 'crossing', 'breakfast', 'clock', 'crowd'],
    ['crowd', 'breakfast', 'crossing', 'borrow', 'clock', 'bar', 'crowd', 'clock', 'crossing'],
    ['bar', 'crowd', 'borrow', 'crossing', 'clock', 'crowd', 'crossing', 'bar', 'clock'],
    ['crossing', 'crowd', 'clock', 'borrow', 'crowd', 'bar', 'clock', 'crossing', 'crowd'],
  ];
  for (let i = 0; i < 4; i++) {
    let line = [...patterns[i]];
    // Retain the same number of choices, vary hazards safely between runs.
    if (i > 0 && random() < 0.5) {
      [line[0], line[6]] = [line[6], line[0]];
    }
    for (let j = 0; j < line.length; j++) {
      itinerary.push({
        at: i * section + 34 + j * 41 + (random() - 0.5) * 2.5,
        kind: line[j],
        extra: i,
        style: floor(random() * 4),
      });
    }
  }

  let now = 0, pos = 0, index = 0, phase = 0,
    hits = 0, tokens = 0, streak = 0, high = 0, low = 0,
    bikes = 0, breakfast = 0, ride = 0, eating = 0, energy = 0,
    hurt = 0, picked = 0, pickupText = '', pickupY = 0,
    currentAlt = 0, currentDuck = false,
    finished = false, arrived = false, currentSpeed = 15.8;
  const once = new Set();
  const remaining = () => max(0, 120 - now - 4 * hits + 3 * tokens);
  function baseSpeed() {
    // A nervous sprint: accelerate as the teaching building draws near, with a
    // sharper final rush rather than instant jumps at the stage boundaries.
    return 15.8 + 2.5 * (pos / total) + 1.0 * clamp((pos - 1200) / 360, 0, 1);
  }
  function info() {
    return {
      metres: min(total, floor(pos + 1e-7)), remaining: remaining(), hits, tokens,
      high, low, streak, pairs: 0, phase: chapters[phase], total, finished,
      elapsed: now, arrived, bikes, breakfast, ride, eating, energy, speed: currentSpeed,
    };
  }
  function step(dt, input) {
    if (finished || dt <= 0) return [];
    const events = [];
    const sound = (key) => events.push({ type: 'sound', key });
    function story(id) {
      if (once.has(id)) return;
      once.add(id);
      events.push({ type: 'story', id });
    }
    function flash(text, y = 48) {
      picked = 0.95;
      pickupText = text;
      pickupY = y;
    }
    currentAlt = input.alt;
    currentDuck = input.duck;
    hurt = max(0, hurt - dt);
    picked = max(0, picked - dt);
    // Breakfast spends five seconds of the actual ticking clock with no
    // distance gained. A short dash after the meal offsets only part of the loss.
    const timeSpent = min(dt, remaining());
    now += timeSpent;
    if (eating > 0) {
      eating = max(0, eating - timeSpent);
      currentSpeed = 0;
      if (!eating) {
        energy = 4;
        flash('吃饱了，快跑！', 68);
        sound('start');
      }
    } else {
      ride = max(0, ride - timeSpent);
      energy = max(0, energy - timeSpent);
      const previous = pos;
      currentSpeed = (baseSpeed() + (ride > 0 ? 8 : energy > 0 ? 4 : 0)) * (hurt > 0 ? 0.73 : 1);
      pos = min(total, pos + currentSpeed * timeSpent);
      phase = min(3, floor(pos / section));
      const under = input.duck && input.alt <= 0.5;
      const over = input.alt >= 104;
      for (; index < itinerary.length; ) {
        const e = itinerary[index];
        // Wide foreground group, narrowly overlapping collectible. Rendered
        // widths use the same scale as these distance-space tolerances.
        const zone = e.kind === 'crowd' || e.kind === 'crossing' ? 2.35 : e.kind === 'bar' ? 1.55 : 1.9;
        if (pos < e.at - zone) break;
        if (!e.resolved && previous <= e.at + zone) {
          const optional = ['clock','borrow','breakfast'].includes(e.kind);
          if (optional) {
            const take = e.kind === 'clock' ? over : under;
            if (take) {
              e.resolved = e.taken = true;
              if (e.kind === 'clock') {
                tokens++;
                high++;
                flash('+3 秒', 149);
                sound('shield');
                story(16);
              } else if (e.kind === 'borrow') {
                if (!ride) {
                  bikes++;
                  ride = 6;
                  energy = 0;
                  flash('借车！6 秒冲刺', 82);
                  sound('shield');
                  story(27);
                }
              } else {
                breakfast++;
                eating = 5;
                ride = 0;
                energy = 0;
                pos = min(pos, e.at);
                currentSpeed = 0;
                flash('排队买早餐…', 76);
                story(28);
                sound('click');
              }
            }
          } else {
            const hit = e.kind === 'bar' ? !under && !over : input.alt < (e.kind === 'crowd' ? 47 : 33);
            if (hit) {
              e.resolved = e.foul = true;
              hits++;
              hurt = 0.72;
              ride = 0;
              energy = 0;
              streak = 0;
              sound('break');
            }
          }
        }
        if (pos <= e.at + zone) break;
        if (!e.foul && (!['clock','borrow','breakfast'].includes(e.kind) || e.taken)) streak++;
        index++;
      }
    }
    if (pos >= total - 1e-7 || remaining() <= 1e-7) {
      finished = true;
      arrived = pos >= total - 1e-7 && remaining() > 1e-7;
      currentSpeed = 0;
      if (arrived) {
        story(17);
        events.push({
          type: 'end',
          reason: breakfast && remaining() > 0 && remaining() < 12
            ? '早餐和签到，全保住了！'
            : remaining() >= 30 ? '老师还在路上！'
              : remaining() > 8 ? '赶上早八了！' : '踩着铃声滑进教室！',
        });
      } else events.push({
        type: 'end', reason: breakfast ? '早餐到了，早八没到。' : '上课铃响了！',
      });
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
    lectureHall(167, 150, chapter);
    if (chapter === 1) {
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
  function wheel(x, y) {
    ring(x, y, 10, ink, '#eee', 2);
    for (let i = 0; i < 6; i++) {
      const angle = now * 6.5 + (i * PI) / 3;
      line(x, y, x + 7 * cos(angle), y + 7 * sin(angle), pewter);
    }
    rect(x - 1, y - 1, 3, 3);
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

  const cache = [];
  function scenery(W, H, G, px, psm, project) {
    rect(0, 0, W, H, '#fafafa');
    const top = G - 8;
    const sunY = max(round(H * 0.32), G - 144 - round(pos * 0.014));
    const sunX = round(W * 0.78 - pos * 0.018);
    ring(sunX, sunY, 32, '#dedede', '#e9e9e9', 1);
    for (let i = 0; i < 5; i++) {
      const x = mod(i * 203 - pos * 0.28, W + 110) - 50;
      const y = max(H * 0.26, G - 177 + ((i * 37) % 63));
      rect(x - 24, y, 68, 3, stone);
      rect(x - 18, y - 4, 41, 4, pale);
      rect(x - 8, y - 7, 20, 4, pale);
      rect(x + 49, y + 1, 12, 2, stone);
    }
    for (let i = 0; i < 4; i++) {
      const x = W - mod(pos * 0.75 + i * 18 - 42, W + 95) + 35;
      const y = max(H * 0.28, G - 175) + sin(now * 0.65 + i) * 5 + abs(i - 2) * 5;
      const flap = round(sin(now * 8 - i) * 3);
      line(x - 4, y + flap, x, y, pewter);
      line(x, y, x + 4, y + flap, pewter);
    }
    const f = min(1, mod(pos, section) / 15);
    const layers = phase && f < 1 ? [phase - 1, phase] : [phase];
    const offset = mod(pos * psm * 0.15, 760);
    for (const ch of layers) {
      if (!cache[ch]) cache[ch] = backdrop(ch);
      c.globalAlpha = layers.length === 2 ? (ch === phase ? f : 1 - f) : 1;
      for (let a = -round(offset); a < W; a += 760)
        c.drawImage(cache[ch], a, top - 155, 760, 155);
    }
    c.globalAlpha = 1;
    // Parallel pavement behind the foreground lane: morning students really
    // walk in both directions, but only the dark near-lane groups are hazards.
    for (let i = 0; i < 9; i++) {
      const d = i % 2 ? 1 : -1, x = mod(i * 114 - pos * psm * 0.38 + now * 13 * d, W + 110) - 25;
      c.save();
      c.globalAlpha = 0.52;
      c.translate(round(x), G - 10);
      c.scale(d * 0.59, 0.59);
      student(0, 0, false, d);
      c.restore();
    }
    for (let x = 86 - round(mod(pos * psm * 0.36, 298)); x < W + 20; x += 298) {
      rect(x - 1, G - 80, 3, 71, '#979797');
      rect(x - 3, G - 21, 7, 12, '#999');
      rect(x - 6, G - 92, 13, 12, '#999');
      rect(x - 4, G - 90, 9, 8, milk);
      rect(x, G - 91, 1, 10, '#aaa');
      rect(x - 9, G - 94, 19, 3, pewter);
      rect(x - 5, G - 97, 11, 3, pewter);
    }
    rect(0, G - 8, W, 8, '#ebebeb');
    rect(0, G, W, 2, ink);
    rect(0, G + 2, W, 2, fog);
    // Near-field ground markers move at the actual speed rather than time.
    const path = pos * psm;
    for (let x = -round(mod(path, 94)); x < W; x += 94) {
      rect(x, G + 8, 13, 1, '#888');
      rect(x + 21, G + 10, 4, 1, '#aaa');
      rect(x + 32, G + 12, 3, 1, fog);
      rect(x + 62, G + 6, 5, 1, '#888');
      rect(x + 67, G + 14, 14, 1, '#ddd');
    }
    for (let x = -round(mod(path, 203)); x < W; x += 203) {
      rect(x, G + 21, 65, 2, '#c8c8c8');
      rect(x + 66, G + 20, 26, 1, '#d8d8d8');
    }
    const finish = round(px + project(total - pos));
    if (finish < W + 64) {
      rect(finish - 1, G - 111, 3, 111, deep);
      rect(finish - 38, G - 139, 76, 31, ink);
      rect(finish - 36, G - 137, 72, 27, white);
      letters('教室到了', finish, G - 123, 13);
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 3; i++)
          rect(finish + 2 + i * 4, G - 107 + j * 4, 4, 4, (i + j) % 2 ? white : ink);
    }
    if (ride || energy || remaining() < 18) {
      for (let i = 0; i < 9; i++) {
        const x = mod(i * 109 - path * 1.67, W + 160) - 60;
        const y = G + 13 + ((i * 17) % max(18, floor(H - G - 11)));
        rect(x, y, 15 + (i * 7 % 42), 1, i % 2 ? fog : '#999');
      }
    }
  }
  function tag(x, y, title, width = 65) {
    rect(x - width / 2 - 1, y - 11, width + 2, 22, ink);
    rect(x - width / 2, y - 10, width, 20, white);
    letters(title, x, y, 10);
  }
  function campusBike(x, y, mounted = false) {
    // Two wheels, a recognizable step-through frame, front basket and the
    // animated revolving pedals seen from the side.
    wheel(x - 17, y - 10);
    wheel(x + 17, y - 10);
    const frame = mounted ? 2 : 1;
    line(x - 17, y - 10, x - 9, y - 25, ink, frame + 1);
    line(x - 9, y - 25, x + 1, y - 10, ink, frame + 1);
    line(x - 17, y - 10, x + 1, y - 10, ink, frame + 1);
    line(x + 1, y - 10, x + 11, y - 23, ink, frame + 1);
    line(x + 11, y - 23, x + 17, y - 10, ink, 2);
    line(x + 11, y - 23, x + 9, y - 31, ink, 2);
    rect(x + 9, y - 32, 8, 2);
    rect(x - 14, y - 28, 11, 3);
    rect(x + 13, y - 27, 12, 8, ink);
    rect(x + 15, y - 26, 8, 5, white);
    for (let i = 0; i < 3; i++) rect(x + 15 + i * 3, y - 27, 1, 6, pewter);
    rect(x - 23, y - 23, 12, 3, deep);
    rect(x - 2, y - 13, 7, 6);
    const a = mounted ? now * 14 : 1.6;
    line(x + 1, y - 10, x + 1 + 4 * cos(a), y - 10 + 4 * sin(a), ink, 2);
    rect(x + 4 * cos(a) - 1, y - 10 + 4 * sin(a), 5, 2, ink);
  }
  function cyclist(x, y) {
    const offset = currentDuck ? 10 : 0;
    // Pedal positions are linked to wheel rotation; jumping hops the entire
    // bicycle, while ducking leans the cyclist over the handlebars.
    const pedal = now * 14;
    campusBike(x, y, true);
    for (const s of [0, 1]) {
      const theta = pedal + s * PI;
      const px = x + 1 + cos(theta) * 5, py = y - 10 + sin(theta) * 5;
      line(x - 7, y - 29, x + 6 - s * 5, y - 20 + 3 * cos(theta), s ? deep : ink, 4);
      line(x + 6 - s * 5, y - 20 + 3 * cos(theta), px, py - 1, ink, 3);
      rect(px - 2, py - 1, 7, 3, ink);
      rect(px, py, 4, 1, white);
    }
    const hipX = x - 8, hipY = y - 31;
    const headX = x + 1 + (offset ? 7 : 0), headY = y - 51 + offset;
    line(hipX, hipY, headX - 2, headY + 7, ink, 11);
    line(hipX + 1, hipY, headX - 1, headY + 8, white, 7);
    // Rucksack and strap, in the same palette as the running sprite.
    rect(headX - 18, headY + 8, 10, 13, ink);
    rect(headX - 16, headY + 10, 6, 8, deep);
    rect(headX - 15, headY + 10, 4, 1, white);
    line(headX - 7, headY + 8, hipX + 1, hipY, ink, 2);
    line(headX + 3, headY + 7, x + 12, y - 32, ink, 4);
    line(headX + 4, headY + 8, x + 12, y - 32, white, 2);
    rect(x + 10, y - 34, 5, 4, ink);
    // A square profile, cropped black hair, glasses and two-tone trainers.
    rect(headX - 8, headY - 5, 17, 13);
    rect(headX - 5, headY - 8, 12, 4);
    rect(headX - 6, headY - 3, 13, 9, white);
    rect(headX - 8, headY - 5, 17, 3);
    rect(headX - 6, headY - 3, 7, 3, ink);
    rect(headX + 4, headY - 1, 5, 4, ink);
    rect(headX + 5, headY, 3, 2, white);
    rect(headX + 2, headY + 4, 6, 2, ink);
    if (!currentDuck) {
      rect(headX - 26, headY + 7, 9, 1, pewter);
      rect(headX - 31, headY + 10, 13, 1, fog);
    }
  }
  function stall(x, y, variant) {
    // A miniature campus takeaway window: striped awning, soup steam,
    // stacked bamboo trays, price sign, and vendor.
    rect(x - 32, y - 58, 64, 55, stone);
    rect(x - 29, y - 56, 58, 53, white);
    rect(x - 29, y - 39, 58, 21, '#bfbfbf');
    rect(x - 26, y - 37, 52, 17, deep);
    rect(x - 21, y - 33, 13, 13, pale);
    rect(x - 19, y - 36, 9, 7, ink);
    rect(x - 17, y - 34, 5, 4, white);
    rect(x - 17, y - 16, 28, 16, deep);
    rect(x - 19, y - 19, 43, 3, ink);
    rect(x - 33, y - 61, 67, 5, ink);
    for (let i = 0; i < 10; i++) {
      const a = x - 35 + i * 7;
      rect(a, y - 56, 7, 9, i % 2 ? '#bcbcbc' : ink);
      rect(a + 1, y - 47, 5, 2, i % 2 ? '#bcbcbc' : ink);
    }
    rect(x - 22, y - 76, 44, 13, ink);
    letters(variant ? '热包子' : '小馄饨', x, y - 69, 10, white);
    for (let i = 0; i < 3; i++) {
      const a = x + 4 + i * 9;
      rect(a - 7, y - 26, 13, 3, white);
      ring(a, y - 25, 5, ink, pale, 1);
      rect(a - 6, y - 19, 12, 2, ink);
      for (let j = 0; j < 8; j++) {
        const h = mod(j + now * 10 + i * 3, 10);
        rect(a + sin(h * 0.6 + i) * 2, y - 31 - h, 1, 2, '#ddd');
      }
    }
  }
  function crowd(x, y, kind, variant, widthScale) {
    // A visibly packed stream: two people in the far plane and three nearest
    // figures with backpacks and animated strides. All dark front-lane figures
    // fit in the jumpable hit window.
    const scale = clamp(widthScale, 0.66, 1.15);
    c.save();
    c.translate(round(x), y);
    c.scale(scale, 1);
    c.save();
    c.globalAlpha = 0.5;
    for (const j of [-1, 0, 1]) {
      c.save();
      c.translate(j * 19 + 4, -4 - (j % 2) * 2);
      c.scale(0.8, 0.8);
      student(0, 0, variant % 2 === 1, j % 2 ? 1 : -1);
      c.restore();
    }
    c.restore();
    if (kind === 'crossing') {
      c.save();
      c.scale(1, 0.76);
      for (const j of [-1, 1]) student(j * 15, 0, false, j);
      c.restore();
      rect(-4, -25, 13, 19, ink);
      rect(-2, -23, 9, 12, white);
      rect(0, -20, 5, 1, pewter);
    } else {
      for (const j of [-1, 1, 0]) student(j * 18, 1, variant === 0 && j === -1, j ? j : 1);
    }
    rect(-32, -1, 64, 2, fog);
    c.restore();
  }
  function obstacle(e, x, y, pixelScale) {
    const k = e.kind;
    c.save();
    if (e.foul || e.taken) c.globalAlpha = 0.4;
    if (k === 'clock') {
      if (!e.taken) {
        const a = y - 132 + round(sin(now * 6) * 3);
        clock(x, a);
        tag(x + 25, a + 2, '+3秒', 28);
        arrow(x, a - 24, false, true);
      }
    } else if (k === 'borrow') {
      if (!e.taken) {
        campusBike(x - 1, y, false);
        c.save();
        c.globalAlpha = 0.45;
        campusBike(x + 10, y - 3, false);
        c.restore();
        tag(x, y - 52, '↓ 借车', 48);
      }
    } else if (k === 'breakfast') {
      stall(x, y, e.extra % 2);
      if (!e.taken) tag(x, y - 91, '↓ 早餐 · 5秒', 80);
      if (e.taken && eating) {
        tag(x + 5, y - 92, '取餐还需 ' + Math.ceil(eating) + ' 秒', 89);
        const width = 50 * (1 - eating / 5);
        rect(x - 25, y - 81, 50, 4, fog);
        rect(x - 25, y - 81, width, 4, ink);
      }
    } else if (k === 'bar') {
      banner(x, y, false, e.extra);
    } else {
      crowd(x, y, k, e.style, pixelScale / 17);
      arrow(x, y - (k === 'crowd' ? 56 : 47));
    }
    c.restore();
  }
  function draw(ctx, W, H, G, px, player) {
    c = ctx;
    c.save();
    c.imageSmoothingEnabled = false;
    // The near road travels 1.5× the old mode's pixel speed at the first
    // sprinting pace. Distant objects compress towards a 48 m look-ahead
    // smoothly, ensuring ~1.7 s warning even on a narrow screen when riding.
    // This changes visual perspective only; all physics still use distance.
    const pixelScale = clamp((W - px) / 2.5, 168, 254) * 1.5 / 15.8;
    const farScale = clamp((W - px - 45 - 9 * pixelScale) / 39, 2.5, pixelScale);
    const project = (d) => d <= 6
      ? d * pixelScale
      : 6 * pixelScale + (d - 6) * farScale
        + 3 * (pixelScale - farScale) * (1 - Math.exp(-(d - 6) / 3));
    scenery(W, H, G, px, pixelScale, project);
    for (let i = max(0, index - 3); i < itinerary.length; i++) {
      const e = itinerary[i], x = round(px + project(e.at - pos));
      if (x > W + 55) break;
      if (x > -55) obstacle(e, x, G, pixelScale);
    }
    c.save();
    if (hurt && floor(hurt * 14) % 2) c.globalAlpha = 0.5;
    if (ride > 0) {
      ring(px, G - 1, 2, '#999', '#999', 1);
      rect(px - 18, G + 1, 36, 2, fog);
      cyclist(px, G - currentAlt);
    } else player();
    c.restore();
    // Small state-specific guidance attaches to the runner, not the newspaper.
    if (ride > 0 || energy > 0 || eating > 0) {
      const txt = ride > 0 ? '骑行 ' + Math.ceil(ride) + 's' : eating > 0 ? '取餐中' : '吃饱冲刺';
      tag(px, G + 30, txt, 62);
      const life = ride > 0 ? ride / 6 : eating > 0 ? eating / 5 : energy / 4;
      rect(px - 30, G + 43, 60, 3, fog);
      rect(px - 30, G + 43, 60 * life, 3, ink);
    }
    if (hurt || picked) {
      const injury = hurt > 0, t = injury ? 0.72 - hurt : 0.95 - picked;
      const x = round(px - 10 - 4 * t), y = round(G - (injury ? currentAlt + 57 : pickupY) - 26 * t);
      const msg = injury ? '−4 秒' : pickupText;
      c.globalAlpha = clamp((injury ? hurt : picked) * 4, 0, 1);
      const w = max(46, msg.length * 11 + 12);
      rect(x - w / 2, y - 9, w, 19, ink);
      letters(msg, x, y, 11, white);
    }
    // Bell shakes visibly when less than 15 seconds remain; pure decoration.
    if (remaining() < 15 && !finished) {
      const r = remaining(), x = round(W * 0.5 + sin(now * 25) * (r < 8 ? 3 : 1));
      const y = round(H * 0.24);
      rect(x - 69, y - 10, 138, 21, ink);
      letters('离铃响还有 ' + Math.ceil(r) + ' 秒！', x, y, 11, white);
    }
    c.restore();
  }
  return { step, draw, info };
}
