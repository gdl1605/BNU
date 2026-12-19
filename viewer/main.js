import { sfx } from './crow-dash/sound.js';
import {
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
} from './crow-dash/art.js';
const { abs, floor, round, min, max, cos, sin, PI } = Math;

let mode = 'ready',
  overlay = null,
  clock = 0,
  runTime = 0,
  travel = 0,
  speed = 0,
  score = 0,
  best = 0,
  lastScore = 0;
let health = 3,
  guard = false,
  duck = false,
  alt = 0,
  velocity = 0,
  buffer = 0,
  hitTime = 0,
  notice = '',
  noticeTime = 0,
  zone = 0,
  shaking = 0,
  reason = '',
  isRecord = false;
let obstacles = [],
  effects = [],
  horizon = 0,
  pattern = 0,
  prevKind = '',
  nextBell = 5;
const readVal = (k, v) => {
  try {
    return localStorage.getItem('bnu-crow-dash-' + k) ?? v;
  } catch {
    return v;
  }
};
function saveVal(k, v) {
  try {
    localStorage.setItem('bnu-crow-dash-' + k, String(v));
  } catch {}
}
let enabled = readVal('sound', '1') === '1';
best = max(0, Number(readVal('best', '0')) || 0);
function audioIcon() {
  sfx.setEnabled(enabled);
  icon('mute', enabled ? 'on' : 'off');
  $('mute').title = (enabled ? '关闭' : '开启') + '声音 (M)';
  $('mute').ariaLabel = enabled ? '关闭声音' : '开启声音';
}
function toggleSound() {
  enabled = !enabled;
  saveVal('sound', enabled ? 1 : 0);
  audioIcon();
  if (enabled) {
    sfx.unlock();
    sfx.play('click');
  }
}
function layout() {
  const oldW = blockWidth;
  resizeWorld();
  if (oldW) travel *= blockWidth / oldW;
  speed = currentSpeed();
  effects = [];
  paint();
}
function currentSpeed() {
  let p = min(1, runTime / 105);
  return min(185 + 158 * p, (W - px) * (0.639 + 0.288 * p));
}
function inform(text) {
  $('say').textContent = text;
}
function switchMode(value) {
  mode = value;
  $('game').dataset.phase = value;
  let isRun = value === 'run';
  icon('more', isRun ? 'pause' : 'help');
  $('more').ariaLabel = isRun ? '暂停游戏' : '玩法说明';
  $('more').title = isRun ? '暂停游戏 (P)' : '玩法说明';
  $('pauseWord').textContent = '暂停';
  $('pauseKey').ariaLabel = '暂停';
  $('pauseKey').querySelector('kbd').textContent = 'P';
}
function clearInput() {
  duck = false;
  buffer = 0;
  downHolds.clear();
  $('jumpKey').classList.remove('pressed');
  $('duckKey').classList.remove('pressed');
}
function closeModal() {
  if (!overlay) return;
  $('curtain').hidden = true;
  overlay = null;
  $('curtain')
    .querySelectorAll('button')
    .forEach((b) => b.blur());
  for (let el of document.querySelectorAll('header,footer,#intro')) el.inert = false;
  clearInput();
  lastTime = performance.now();
}
function dialog(kind) {
  clearInput();
  overlay = kind;
  const over = kind === 'lost',
    help = kind === 'help';
  $('manual').hidden = over;
  $('result').hidden = !over;
  $('close').hidden = over;
  $('home').hidden = help;
  $('modalTitle').textContent = over ? reason : help ? '玩法说明' : '游戏暂停';
  $('actionWord').textContent = over ? '再跑一次' : help ? '开始游戏' : '继续游戏';
  $('hint1').textContent = '按 ↑、空格或 W，越过落点。';
  $('hint2').textContent = '按住 ↓ 或 S，空中按可快速落地。';
  if (over) {
    $('distance').textContent = score + ' 米';
    $('summary').textContent = (isRecord ? '新纪录！　' : '') + '最远 ' + best + ' 米　·　' + stops[zone];
    inform(reason + ' 跑了 ' + score + ' 米');
  }
  for (let el of document.querySelectorAll('header,footer,#intro')) el.inert = true;
  $('curtain').hidden = false;
  $('paper').scrollTop = 0;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
function pause(silent = false) {
  if (mode === 'run' && !overlay) {
    dialog('pause');
    if (!silent) sfx.play('pause');
  }
}
function resume() {
  if (overlay === 'pause') {
    closeModal();
    paint();
    sfx.unlock();
    sfx.play('click');
  }
}
function togglePause() {
  if (overlay === 'pause') resume();
  else if (overlay === 'help') closeModal();
  else if (mode === 'run') pause();
  else if (mode === 'ready') dialog('help');
}
function reset() {
  closeModal();
  clearInput();
  runTime = 0;
  travel = 0;
  alt = 0;
  velocity = 0;
  health = 3;
  score = 0;
  lastScore = 0;
  zone = 0;
  hitTime = 0;
  guard = false;
  effects = [];
  obstacles = [];
  shaking = 0;
  noticeTime = 0;
  pattern = 0;
  prevKind = '';
  nextBell = 5;
  speed = currentSpeed();
  lives(3, false);
  paintScore(0);
  paintHi(best);
}
function home() {
  reset();
  inform('');
  switchMode('ready');
  paint();
}
function end(why) {
  reason = why;
  isRecord = score > best;
  if (isRecord) {
    best = score;
    paintHi(best);
    saveVal('best', best);
  }
  switchMode('over');
  sfx.play('lost');
  dialog('lost');
}
function mainAction() {
  if (overlay === 'pause') resume();
  else start();
}
// Apply the first pose synchronously. In-flight key presses are only buffered
// within the last 85 ms before landing, so an early tap never jumps much later.
function start(leap = false) {
  reset();
  switchMode('run');
  horizon = max(1.48, min(2.35, (W * 0.735 - px) / speed));
  schedule();
  inform('开始跑步，按上方向键跳跃');
  if (leap === true) jump(false);
  paint();
  lastTime = performance.now();
  sfx.unlock();
  sfx.play(leap === true ? 'jump' : 'start');
}
function jump(withSound = true) {
  if (mode !== 'run' || overlay) return;
  if (alt > 0.1) {
    if (velocity < 0 && alt <= -velocity * 0.085 + 600 * 0.085 ** 2) buffer = 0.085;
    return;
  }
  alt = 4;
  velocity = 430;
  buffer = 0;
  duck = false;
  dust(px - 8, G - 2, 6);
  if (withSound) {
    paint();
    sfx.play('jump');
  }
}
function leapPress() {
  if (overlay === 'pause') {
    resume();
    return;
  }
  if (mode === 'ready' || overlay === 'lost' || overlay === 'help') {
    start(true);
    return;
  }
  jump();
}
function crouch() {
  if (mode === 'ready') start(false);
  if (mode === 'run' && !overlay) {
    if (alt > 0) velocity = min(velocity, -550);
    duck = true;
    buffer = 0;
    paint();
  }
}
function banner(s) {
  notice = s;
  noticeTime = 1.35;
  inform(s);
}
function dust(x, y, n, flash = false) {
  for (let i = 0; i < n; i++) {
    effects.push({
      x: x + Math.random() * 6,
      y: y - Math.random() * 3,
      vx: (Math.random() - 0.75) * (flash ? 111 : 57),
      vy: -Math.random() * (flash ? 84 : 49),
      life: 0.16 + Math.random() * 0.24,
      flash,
    });
  }
}
function schedule() {
  const list = ['cone', 'poop', 'rail', 'low', 'cone', 'bell', 'poop', 'low', 'rail'];
  while (horizon < 5.6) {
    let kind;
    if (pattern < list.length) kind = list[pattern];
    else if (pattern >= nextBell) {
      kind = 'bell';
    } else {
      let available = ['cone', 'rail', 'low', 'poop', 'poop'];
      if (prevKind === 'low') available = ['cone', 'poop', 'rail'];
      if (prevKind === 'poop') available = ['cone', 'rail', 'low', 'poop'];
      kind = available[floor(Math.random() * available.length)];
    }
    if (kind === 'bell') nextBell = pattern + 6 + floor(Math.random() * 4);
    let gap = pattern < 5 ? 2.15 : 1.63 + 0.65 * Math.random() - 0.52 * min(1, runTime / 100);
    if (kind === 'poop') gap = max(1.54, gap);
    if (kind === 'bell' || kind === 'low') gap = max(gap, 1.38);
    obstacles.push({
      kind,
      t: horizon,
      step: pattern++,
      warned: false,
      landed: false,
      used: false,
      called: false,
    });
    prevKind = kind;
    horizon += gap;
  }
}
function hurt(e) {
  if (hitTime > 0 || e.used) return;
  e.used = true;
  hitTime = 1.28;
  shaking = 0.18;
  dust(px, G - alt - 22, 10, true);
  if (guard) {
    guard = false;
    banner('木铎挡了一击！');
    sfx.play('break');
  } else {
    health--;
    sfx.play('break');
    let ends = {
      cone: '撞上路锥啦！',
      rail: '被路障绊倒了！',
      low: '乌鸦撞了个满怀！',
      poop: '被乌鸦盖章了！',
    };
    if (health === 0) end(ends[e.kind]);
    else
      banner(
        e.kind === 'poop' ? '被乌鸦盖章了！' : e.kind === 'low' ? '按住下蹲，躲乌鸦！' : '小心路障！',
      );
  }
  lives(health, guard);
}
function update(dt) {
  runTime += dt;
  speed = currentSpeed();
  travel += speed * dt;
  horizon -= dt;
  score = floor(10 * runTime + min(110, runTime) ** 2 * 0.024 + max(0, runTime - 110) * 5.28);
  const nowZone = floor((travel * 0.228) / blockWidth) % 4;
  if (zone !== nowZone) {
    zone = nowZone;
    banner('抵达' + stops[zone]);
  }
  if (score !== lastScore) {
    paintScore(score);
    lastScore = score;
    if (score % 100 === 0) {
      sfx.play('milestone');
      if (noticeTime <= 0) banner(score + ' 米！');
    }
  }
  buffer = max(0, buffer - dt);
  hitTime = max(0, hitTime - dt);
  noticeTime = max(0, noticeTime - dt);
  shaking = max(0, shaking - dt);
  if (alt > 0 || velocity > 0) {
    alt += velocity * dt - 600 * dt * dt;
    velocity -= 1200 * dt;
    if (alt <= 0) {
      velocity = 0;
      alt = 0;
      dust(px, G - 2, 4);
      if (buffer > 0) {
        jump(false);
        sfx.play('jump');
      } else duck = downHolds.size > 0;
    }
  }
  if (!alt && Math.random() < dt * 7) dust(px - 12, G - 1, 1);
  for (let b of effects) {
    b.x += (b.vx - speed * 0.21) * dt;
    b.y += b.vy * dt;
    b.vy += 235 * dt;
    b.life -= dt;
  }
  effects = effects.filter((b) => b.life > 0);
  for (let e of obstacles) {
    e.t -= dt;
    let dx = e.t * speed;
    if (e.used) continue;
    if (e.kind === 'poop' && e.t <= 1.52 && !e.warned) {
      sfx.play('caw');
      e.warned = true;
    }
    if (e.kind === 'poop' && e.t <= 0.65 && !e.landed) {
      e.landed = true;
      sfx.play('splat');
      dust(px + dx, G - 4, 10);
    }
    if (e.kind === 'low' && e.t <= 1.23 && !e.called) {
      e.called = true;
      sfx.play('caw');
    }
    if (abs(dx) > 30) continue;
    if (e.kind === 'bell') {
      if (abs(dx) < 19 && alt > 28) {
        e.used = true;
        dust(px, G - alt - 15, 14, true);
        if (guard && health < 3) {
          health++;
          banner('恢复一颗心！');
        } else {
          banner(guard ? '木铎在手！' : '木铎护身！');
          guard = true;
        }
        lives(health, guard);
        sfx.play('shield');
      }
    } else if (e.kind === 'low') {
      if (abs(dx) < 19 && !duck && alt < 49) hurt(e);
    } else if (e.kind === 'poop') {
      if (e.landed && abs(dx) < 21 && alt < 10) hurt(e);
    } else if (e.kind === 'rail') {
      if (abs(dx) < 24 && alt < 24) hurt(e);
    } else if (abs(dx) < 15 && alt < 21) hurt(e);
    if (mode !== 'run') return;
  }
  obstacles = obstacles.filter((e) => e.t > -(px + 70) / speed);
  schedule();
}

function fxMark(x, y) {
  box(x - 3, y - 6, 7, 14, paper);
  box(x - 2, y - 7, 5, 16, paper);
  box(x - 1, y - 5, 3, 7);
  box(x - 1, y + 4, 3, 3);
}
function projectile(x, t, tm) {
  const top = G - 114;
  let bx = x + min(0.9, t - 1.18) * 42;
  if (t > 0.55) crowAt(bx - 7, top, tm);
  else if (t > -0.4) crowAt(bx - 7, top - max(0, round((0.55 - t) * 55)), tm);
  if (t < 1.52 && t > 0.65) {
    if (t > 1.18) fxMark(x - 30, top - 6);
    let span = t < 1.18 ? 14 : 17;
    box(x - span, G - 4, span * 2, 2, grey);
    for (let off of [-1, 1]) {
      box(x + off * span - 1, G - 6, 3, 6);
      box(x + off * span - 3, G - 1, 7, 1);
    }
    if (floor(t * 12) % 2 === 0) fxMark(x, G - 17);
  }
  if (t <= 1.18 && t > 0.65) {
    const k = (1.18 - t) / 0.53,
      dy = top + 13 + (G - top - 22) * k * k;
    place(bomb, x - 8, dy - 10);
    if (k > 0.35) {
      box(x - 4, dy - 21, 1, 7, grey);
      box(x + 3, dy - 18, 1, 5, dark);
    }
  }
  if (t <= 0.65) {
    place(mess, x - 17, G - 15);
    if (t > 0.37) inkBurst(x, G - 5, (0.65 - t) / 0.28);
  }
}
function obstacle(e, tm) {
  const { kind, t } = e,
    x = round(px + t * speed);
  if (x < -73 || x > W + 90 || (e.used && kind === 'bell')) return;
  if (kind === 'cone') {
    oval(x, G, 14, 1, mid);
    place(cone, x - 12, G - 26);
  }
  if (kind === 'rail') {
    oval(x, G, 21, 1, mid);
    place(rail, x - 19, G - 27);
  }
  if (kind === 'poop') projectile(x, t, tm);
  if (kind === 'low') {
    oval(x, G - 1, 12, 1, mid);
    crowAt(x, G - 41, tm);
    if (t > 0.2 && t < 1.7) {
      let y = G - 74 + round(sin(10 * tm) * 1.5);
      box(x - 7, y - 3, 15, 16, paper);
      box(x - 1, y - 1, 3, 9);
      line(x - 5, y + 4, x - 1, y + 8, ink, 2);
      line(x + 4, y + 4, x, y + 8, ink, 2);
    }
  }
  if (kind === 'bell' && !e.used) {
    let y = G - 77 + round(3 * sin(tm * 4));
    place(gift, x - 10, y - 11);
    cross(x - 16, y - 5, (floor(tm * 4) % 2) + 2);
    cross(x + 15, y + 4, 2);
    cross(x + 10, y - 11, 1);
  }
}
function player(idle, tm) {
  let x = px,
    y = G - alt;
  oval(x, G, round(17 - alt * 0.07), 1, '#a7a9a2');
  let frame = idle
    ? tm % 3.2 > 0.0 && tm % 3.2 < 0.135
      ? 11
      : 10
    : hitTime > 1.14 && !duck && !alt
      ? 12
      : duck
        ? 8 + (floor(tm * 8) % 2)
        : alt > 0
          ? velocity > 0
            ? 6
            : 7
          : floor(travel / 14) % 6;
  if (hitTime > 0 && hitTime < 1.02 && floor(hitTime * 11) % 2) pen.globalAlpha = 0.6;
  if (guard) {
    for (let i = 0; i < 4; i++) {
      let a = tm * 3 + i * PI * 0.5;
      cross(x + 24 * cos(a), y - 23 + 21 * sin(a), i % 2 ? 2 : 3);
    }
  }
  if (idle && sin(tm * 3) > 0) {
    const sprite = boys[frame];
    pen.drawImage(sprite, 0, 0, 48, 34, x - 22, y - 45, 48, 34);
    pen.drawImage(sprite, 0, 34, 48, 14, x - 22, y - 12, 48, 14);
  } else place(boys[frame], x - 22, y - 46);
  pen.globalAlpha = 1;
}
function inkBurst(x, y, t) {
  for (let i = 0; i < 12; i++) {
    const d = (i % 2 ? 1 : -1) * (4 + i * 2);
    const r = round(t * 1.5 + i) % 3;
    const a = x + (d + d * t) * 0.77,
      b = y - (3 + ((i * 13) % 21)) * sin(PI * t);
    if (r === 1) box(a, b, 2, 2);
    else if (r === 2) dot(a, b);
    else line(a, b, a + d * 0.12, b - 2);
  }
}
function titleScene(t) {
  const p = round(W * 0.46);
  let life = mod(t + 1.35, 3.8);
  let bx = p + round(sin(t * 1.52) * 6),
    by = G - round(min(H * 0.23, 118)) + round(cos(t * 2.3) * 3);
  crowAt(bx, by, t);
  if (life < 0.65) {
    fxMark(bx - 29, by - 5);
  } else if (life < 1.56) {
    const k = (life - 0.65) / 0.91;
    place(bomb, p - 4, by + 8 + (G - by - 26) * k * k);
    if (k > 0.35) {
      box(p + 1, by + 1 + (G - by - 26) * k * k, 1, 6, grey);
      box(p + 7, by + 6 + (G - by - 26) * k * k, 1, 4, grey);
    }
  } else if (life < 3.41) {
    place(mess, p - 13, G - 15);
    let u = (life - 1.56) * 2.8;
    if (u < 1) {
      inkBurst(p + 3, G - 7, u);
      for (let i of [-1, 1]) {
        box(p + 4 + i * (13 + u * 14), G - 14 - 15 * sin(u * PI), 3, 3);
        box(p + 4 + i * (8 + u * 9), G - 9 - 9 * sin(u * PI), 2, 2);
      }
    }
  }
  const x = round(W * 0.755);
  oval(x, G, 14, 1, mid);
  place(cone, x - 12, G - 26);
  player(true, t);
}
function route() {
  const s = 11;
  const span = 62,
    midX = round(W / 2),
    y = round(H * 0.15);
  let progress = mod((travel * 0.228) / blockWidth, 1);
  const from = stops[zone],
    to = stops[(zone + 1) % 4];
  type(from, midX - span - (from.length * s) / 2 - 9, y, s, dark);
  type(to, midX + span + (to.length * s) / 2 + 9, y, s, grey);
  for (let a = midX - span; a <= midX + span; a += 4) box(a, y, 2, 1, mid);
  box(midX - span - 1, y - 1, 3, 3, dark);
  box(midX + span - 1, y - 1, 3, 3, grey);
  const mark = round(midX - span + progress * 2 * span);
  box(midX - span, y, mark - midX + span, 1, dark);
  box(mark - 2, y - 11, 5, 8);
  box(mark - 3, y - 10, 7, 5);
  box(mark - 1, y - 4, 3, 2);
  dot(mark, y - 1);
  box(mark - 1, y - 9, 3, 3, paper);
}
function playScene(t) {
  route();
  for (let e of obstacles) obstacle(e, t);
  for (let b of effects) {
    if (b.flash) cross(b.x, b.y, b.life > 0.18 ? 3 : 1, ink);
    else box(b.x, b.y, b.life > 0.16 ? 3 : 2, b.life > 0.16 ? 2 : 1, b.life > 0.12 ? grey : mid);
  }
  if (!alt) {
    for (let i = 0; i < 3; i++) {
      const b = mod(floor(travel / 2) + i * 7, 22);
      box(px - 16 - b, G - (duck ? 6 : 11) - i * 4, 3 + floor(b / 3), 1, i === 1 ? dark : grey);
    }
  }
  player(false, t);
  if (noticeTime > 0) {
    pen.globalAlpha = clamp(noticeTime * 4, 0, 1);
    const s = 13;
    type(notice, W / 2, round(H * 0.236) - min(5, round((1.35 - noticeTime) * 5)), s, ink);
    pen.globalAlpha = 1;
  }
}
function paint() {
  if (!W || !H || !Number.isFinite(H)) return;
  pen.save();
  const idle = mode === 'ready',
    tm = idle ? clock : runTime;
  if (shaking > 0 && mode === 'run' && !reducedMotion.matches)
    pen.translate(round(1.5 * sin(tm * 163)), round(sin(tm * 141)));
  scenery(travel, tm, idle);
  if (idle) titleScene(tm);
  else playScene(tm);
  pen.restore();
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const downHolds = new Set();
let lastTime = 0,
  drawnAt = 0;
function loop(now) {
  let dt = min(0.075, max(0, (now - lastTime) / 1000));
  lastTime = now;
  if (!overlay) {
    if (mode === 'run') {
      while (dt > 0 && mode === 'run') {
        let step = min(0.008333, dt);
        update(step);
        dt -= step;
      }
      paint();
    } else if (mode === 'ready') {
      clock += dt;
      if (now - drawnAt > 33) {
        paint();
        drawnAt = now;
      }
    }
  }
  requestAnimationFrame(loop);
}
function tap(id, func) {
  $(id).addEventListener('click', (ev) => {
    ev.currentTarget.blur();
    func();
  });
}
tap('play', () => start());
tap('mute', toggleSound);
tap('more', togglePause);
tap('pauseKey', () => {
  if (mode === 'ready') start();
  togglePause();
});
tap('home', home);
tap('close', togglePause);
tap('mainAction', mainAction);
$('curtain').addEventListener('click', (ev) => {
  if (ev.target === $('curtain') && overlay !== 'lost') togglePause();
});
function holdDown(key) {
  crouch();
  downHolds.add(key);
  $('duckKey').classList.add('pressed');
}
function upDown(key) {
  downHolds.delete(key);
  if (!downHolds.size) {
    duck = false;
    $('duckKey').classList.remove('pressed');
    if (mode === 'run' && !overlay) paint();
  }
}
function showJump() {
  $('jumpKey').classList.add('pressed');
}
function hideJump() {
  $('jumpKey').classList.remove('pressed');
}
function bindInput(el, low) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || overlay) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    if (low) holdDown(e.pointerId);
    else {
      leapPress();
      showJump();
    }
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    el.addEventListener(ev, (e) => (low ? upDown(e.pointerId) : hideJump()));
  el.addEventListener('click', (e) => {
    if (!e.detail && e.target !== screen) {
      if (low) {
        holdDown('key');
        setTimeout(() => upDown('key'), 480);
      } else leapPress();
    }
  });
}
bindInput(screen, false);
bindInput($('jumpKey'), false);
bindInput($('duckKey'), true);
const leapKeys = ['Space', 'ArrowUp', 'KeyW'],
  lowKeys = ['KeyS', 'ArrowDown'];
window.addEventListener(
  'keydown',
  (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    let key = e.code;
    if (
      ['Space', 'Enter'].includes(key) &&
      document.activeElement?.tagName === 'BUTTON' &&
      document.activeElement.matches(':focus-visible')
    )
      return;
    if (![...leapKeys, ...lowKeys, 'KeyP', 'Escape', 'KeyM', 'Enter', 'Slash'].includes(key)) return;
    e.preventDefault();
    if (e.repeat) return;
    if (key === 'KeyM') {
      toggleSound();
      return;
    }
    if (['KeyP', 'Escape', 'Slash'].includes(key)) {
      if (overlay === 'lost') {
        if (key === 'Escape') home();
      } else {
        if (!overlay && key === 'KeyP' && mode === 'ready') start();
        togglePause();
      }
      return;
    }
    if (overlay) {
      if (key === 'Enter') mainAction();
      else if (leapKeys.includes(key)) leapPress();
      return;
    }
    if (key === 'Enter' && mode === 'ready') {
      start();
      return;
    }
    if (leapKeys.includes(key) || key === 'Enter') {
      leapPress();
      showJump();
    }
    if (lowKeys.includes(key)) holdDown(key);
  },
  { capture: true, passive: false },
);
window.addEventListener('keyup', (e) => {
  if (lowKeys.includes(e.code)) upDown(e.code);
  if (leapKeys.includes(e.code) || e.code === 'Enter') hideJump();
});
window.addEventListener('blur', () => {
  clearInput();
  pause(true);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearInput();
    pause(true);
  }
  lastTime = performance.now();
});
let resized;
window.addEventListener('resize', () => {
  cancelAnimationFrame(resized);
  resized = requestAnimationFrame(layout);
});
screen.addEventListener('contextmenu', (e) => e.preventDefault());
audioIcon();
icon('close', 'x');
logo();
samples();
home();
layout();
requestAnimationFrame(loop);
