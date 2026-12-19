import { campus } from './scene.js';
import { field, badge } from './field.js';
import { types, fresh, place, upgrade, remove, ring, tick, total, waveTimes } from './battle.js';
const $ = (id) => document.getElementById(id);
let s = fresh(),
  selected = 0,
  hover = -1,
  focus = null,
  speed = 1,
  board,
  map,
  notice = '',
  until = 0,
  modal = '',
  sound,
  last = 0,
  frame = 0;
const cards = types.map((t, i) => {
  const b = document.createElement('button');
  b.style.setProperty('--tint', t.color);
  b.title = t.info;
  b.innerHTML = `${badge(i)}<span><b>◆ ${t.cost}</b>${t.name}<small>${t.role}</small></span>`;
  b.onclick = () => choose(i);
  $('cards').append(b);
  return b;
});
function tone(hz = 440, d = 0.1, amp = 0.033) {
  if (!window.AudioContext) return;
  sound ??= new AudioContext();
  const osc = sound.createOscillator(),
    gain = sound.createGain();
  osc.frequency.value = hz;
  osc.connect(gain).connect(sound.destination);
  gain.gain.value = amp;
  gain.gain.exponentialRampToValueAtTime(0.0001, sound.currentTime + d);
  osc.start();
  osc.stop(sound.currentTime + d);
}
function notify(t) {
  notice = t;
  until = performance.now() + 2850;
}
function clear() {
  focus = null;
  hover = -1;
  $('pop').hidden = true;
  notice = '';
}
function choose(i) {
  clear();
  selected = i;
  tone(380 + i * 90);
  if (selected !== null && s.points < types[i].cost) notify('行动点不足 · 可等待恢复或撤回单位');
}
function showUnit(u) {
  clear();
  focus = u;
  selected = null;
  const t = types[u.type];
  $('pop').innerHTML =
    `<button id="up" class="gold" ${u.level === 2 ? 'disabled' : ''}>${t.name} ${u.level === 2 ? '★ 已满级' : '升级 ◆' + t.cost}</button><button id="sell">撤回 +${Math.floor(u.spent * (s.mode === 'ready' ? 1 : 0.65))}</button><button id="close" aria-label="关闭">×</button>`;
  $('pop').hidden = false;
  positionPop();
  $('close').onclick = clear;
  $('up').onclick = () => {
    if (upgrade(s, u)) {
      clear();
      tone(740);
      notify('升级成功 · 伤害提升 80%');
    } else notify('行动点不足');
  };
  $('sell').onclick = () => {
    remove(s, u);
    clear();
    tone(290);
  };
}
function positionPop() {
  if (!focus) return;
  const [x, y] = map.point(focus.x, focus.y),
    p = $('pop'),
    half = p.offsetWidth / 2 + 6;
  p.style.left = Math.max(half, Math.min(innerWidth - half, x)) + 'px';
  p.style.top = Math.max(96, y - 31) + 'px';
}
function interact(i) {
  if (i < 0) {
    clear();
    return;
  }
  const u = s.units.find((v) => v.index === i);
  if (u) {
    showUnit(u);
    return;
  }
  clear();
  if (selected === null) {
    notify('请先选择下方角色');
    return;
  }
  if ((selected === 0) !== i < 4) {
    notify(selected === 0 ? '执盾部署在道路上的方形位' : '远程角色部署在道路旁的圆形位');
    return;
  }
  if (!place(s, i, selected)) {
    notify('行动点不足');
    return;
  }
  tone(570, 0.24);
  if (s.mode === 'ready' && s.units.length === 2) notify('准备完毕 · 点击「开始防守」迎敌');
}
function dialog(kind) {
  modal = kind;
  clear();
  const el = $('layer');
  el.hidden = !kind;
  if (!kind) return;
  const done = ['won', 'lost'].includes(kind),
    won = kind === 'won';
  const title = { won: '守住了前主楼', lost: '防线失守', help: '防守指南', pause: '战术暂停' }[kind];
  let text = '';
  if (done)
    text = `<p><b>${won ? '★'.repeat(s.life === 5 ? 3 : s.life >= 3 ? 2 : 1) : '第 ' + s.wave + ' 波'}</b>　歼灭 ${s.kills} / ${total}　·　耐久 ${s.life} / 5</p><p>${won ? '铃声落下，京师广场恢复了平静。' : '试试在两路各放一名执盾，再升级东路飞弦。巨型墨影接近时敲响木铎。'}</p>`;
  else if (kind === 'help')
    text = `<p>拦住从南侧进入的墨影。普通墨影抵达前主楼扣 1 点耐久，巨型墨影抵达直接失守。</p><p><b>先选角色，再点加号。</b>方形位放执盾，圆形位放飞弦或霜序。点已部署角色可查看射程、升级或撤回。开战前全额退还。</p><p>东路设障将后续墨影引向西路。第 49 秒下课，路障自动撤下 20 秒。击败墨影积攒共鸣，满值可定身全场 5 秒。</p><p>空格暂停，1–3 选角色，E 敲响木铎。</p><small>校园模型改编自 <a target="_blank" rel="noopener" href="https://github.com/Xiang-Sanshan/bnu-jingshi-blender">Xiang-Sanshan《风过木铎》v2</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>。简化木铎细节，调整灯光并增设战术道路和植被。</small>`;
  else text = `<p>第 ${s.wave} 波　·　已歼灭 ${s.kills}　·　耐久 ${s.life} / 5</p>`;
  el.innerHTML = `<section><small>木铎防线　 /　 京师广场</small><h1>${title}</h1>${text}${done ? '' : '<button class="gold" id="resume">返回战场</button>'}<button id="reset" ${done ? 'class="gold"' : ''}>${done ? '再守一次' : '重新布防'}</button></section>`;
  if (!done) $('resume').onclick = () => dialog('');
  $('reset').onclick = () => {
    s = fresh();
    selected = 0;
    speed = 1;
    dialog('');
  };
}
function toggle() {
  if (!modal) dialog('pause');
  else if (modal === 'pause' || modal === 'help') dialog('');
}
function go() {
  if (s.mode === 'ready') {
    clear();
    selected = 1;
    s.mode = 'run';
    tone(330, 0.5);
    notify('第一波 · 墨影从广场南侧来袭');
  } else toggle();
}
function resonate() {
  if (ring(s)) {
    [196, 294, 392, 587, 793].forEach((f, i) => tone(f, 3 - i * 0.25, 0.07 / (1 + i)));
    notify('木铎金声 · 全场定身 5 秒');
  } else notify(s.mode === 'ready' ? '开战后击败墨影可充能' : '共鸣尚未充满');
}
function ui(now) {
  const ready = s.mode === 'ready';
  const text = (id, value) => {
    if ($(id).textContent !== value) $(id).textContent = value;
  };
  text('life', s.life + ' / 5');
  text('wave', s.wave + ' / 4');
  text('count', s.kills + ' / ' + total);
  text('dp', String(Math.floor(s.points)));
  $('regen').style.width = (s.points % 1) * 100 + '%';
  cards.forEach((b, i) => {
    b.classList.toggle('selected', selected === i);
    b.setAttribute('aria-pressed', String(selected === i));
    b.style.opacity = types[i].cost <= s.points ? 1 : 0.55;
  });
  text('speed', speed + '×');
  text('go', ready ? '开始防守  ▶' : '战术暂停  Ⅱ');
  $('gate').disabled = s.students;
  $('gate').classList.toggle('on', s.gate);
  text('gate', s.students ? `让行 ${Math.ceil(69 - s.time)}s` : s.gate ? '撤除路障' : '东路设障');
  text('bell', s.charge >= 100 ? '敲响木铎 ✦' : `共鸣 ${s.charge}%`);
  $('bell').classList.toggle('on', s.charge >= 100);
  const next = waveTimes.find((v) => v > s.time);
  text(
    'clock',
    ready
      ? '战前部署'
      : s.time >= 42 && s.time < 49
        ? `下课 ${Math.ceil(49 - s.time)}s`
        : s.students
          ? '下课让行'
          : next
            ? `下一波 ${Math.ceil(next - s.time)}s`
            : '最终波',
  );
  text(
    'tip',
    focus
      ? types[focus.type].info
      : selected === null
        ? '选角色部署 · 点守卫升级'
        : (selected === 0
            ? '执盾放方形位，拦截墨影'
            : selected === 1
              ? '飞弦放圆形位，远程输出'
              : '霜序放圆形位，群体减速') + (innerWidth > 580 ? '　/　点守卫可升级或撤回' : ''),
  );
  text(
    'hint',
    now < until && notice
      ? notice
      : ready && !s.units.length && selected === 0
        ? '点击两条路上的方形 ＋ 部署执盾'
        : s.charge >= 100
          ? '木铎共鸣已满 · 可定身 5 秒'
          : !ready && s.points >= 12 && !s.units.some((u) => u.type === 1)
            ? '行动点充足 · 在圆形位部署飞弦'
            : '',
  );
}
function loop(now) {
  const delta = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (!modal) {
    let dt = delta * speed;
    while (dt > 0) {
      tick(s, Math.min(dt, 1 / 45), notify);
      dt -= 1 / 45;
    }
    if (s.mode === 'won' || s.mode === 'lost') {
      ui(now);
      board.draw(s, null, null, -1, now / 1000);
      dialog(s.mode);
      tone(s.mode === 'won' ? 660 : 165, 1);
    }
    if (now - frame > 1000 / 55) {
      frame = now;
      ui(now);
      board.draw(s, selected, focus, hover, now / 1000);
    }
  }
  requestAnimationFrame(loop);
}
async function init() {
  map = await campus($('scene'), JSON.parse($('models').textContent));
  board = field($('field'), map.point);
  function resize() {
    map.resize(
      innerWidth,
      innerHeight,
      document.querySelector('header').offsetHeight,
      innerHeight - document.querySelector('footer').getBoundingClientRect().top,
    );
    board.resize(innerWidth, innerHeight);
    positionPop();
    board.draw(s, selected, focus, hover, performance.now() / 1000);
  }
  ui(0);
  resize();
  window.addEventListener('resize', resize);
  $('field').onpointermove = (e) => {
    if (e.pointerType === 'mouse') hover = board.hit(e.clientX, e.clientY);
  };
  $('field').onpointerleave = () => (hover = -1);
  $('field').onclick = (e) => interact(board.hit(e.clientX, e.clientY));
  $('bell').onclick = resonate;
  $('speed').onclick = () => {
    speed = 3 - speed;
    tone(500);
  };
  $('help').onclick = () => dialog('help');
  $('pause').onclick = toggle;
  $('go').onclick = go;
  $('gate').onclick = () => {
    s.gate = !s.gate;
    tone(260);
    notify(s.gate ? '东路设障 · 新到路口的墨影转向西路' : '路障已撤 · 东路直行');
  };
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape' || e.key === ' ') {
      e.preventDefault();
      if (focus && e.key === 'Escape') clear();
      else toggle();
      return;
    }
    if (modal) return;
    if (['1', '2', '3'].includes(e.key)) choose(+e.key - 1);
    if (e.key.toLowerCase() === 'e') resonate();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !modal && s.mode === 'run') toggle();
  });
  $('layer').hidden = true;
  requestAnimationFrame(loop);
}
init().catch((err) => {
  console.error(err);
  $('layer').innerHTML =
    '<section><h1>场景载入失败</h1><p>请确认浏览器支持 WebGL 2，并重新载入本页。</p><button onclick="location.reload()">重新载入</button></section>';
});
