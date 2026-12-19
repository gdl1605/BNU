import { COUNTDOWN, FINISH, WINDUP, raceTime, courseFor, newMatch, advanceRace, select, distanceAt } from './duel.mjs';

const $ = id => document.getElementById(id);
const keys = { ArrowLeft:'left', ArrowRight:'right', ArrowUp:'jump', ArrowDown:'slide',
  KeyA:'left', KeyD:'right', KeyW:'jump', KeyS:'slide', Space:'jump' };
const labels = {jump:'↑ 跳', slide:'↓ 滑', blocked:'封路'};
const sides = ['橙队', '蓝队'];
const now = () => performance.now() / 1000;
const duration = courseFor(1).at(-1).time + FINISH;
const seatKey = 'bnu.morning-rush-pk.seat';

async function request(op, data) {
  const response = await fetch('api/'+op, {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data),
  });
  const value = await response.json();
  if (!response.ok) throw new Error(value.error);
  return value;
}

export function setupDuel({prepare, renderPair, leave, sound}) {
  let seat, feed, me = 0, local = false, playing = false, ended = false, round = 0;
  let match, rows, start, speed = 1, selectedSpeed = 1, views = [];
  const panes = [];
  const info = message => { $('duel-status').textContent = message; };
  const elapsed = () => raceTime(now() - start, speed);
  const finishAt = () => rows.at(-1).time + FINISH;
  const speedButtons = [...document.querySelectorAll('[data-speed]')];

  function setSpeed(value) {
    selectedSpeed = value;
    for (const b of speedButtons) {
      b.setAttribute('aria-pressed',String(Number(b.dataset.speed) === value));
      b.disabled = !!me;
    }
    $('duration').textContent = (me ? '房主选择 · ' : '') + Number((duration/value).toFixed(1)) + ' 秒';
  }

  function tab(join) {
    $('create-tab').setAttribute('aria-pressed',String(!join));
    $('join-tab').setAttribute('aria-pressed',String(join));
    $('create-options').hidden = $('speed-panel').hidden = join;
    $('join-form').hidden = !join;
    if (join) $('code').focus();
    info('');
  }

  function backToLobby() {
    playing = ended = false;
    $('duel-play').hidden = $('duel-end').hidden = true;
    $('lobby').insertBefore($('speed-panel'),$('create-options'));
    $('speed-panel').hidden = false;
    document.body.classList.remove('dueling');
    leave();
  }

  function exit(message = '') {
    if (seat && !message) request('leave',{token:seat.token}).catch(()=>{});
    feed?.close();
    feed = seat = null;
    sessionStorage.removeItem(seatKey);
    me = round = 0;
    local = false;
    backToLobby();
    $('entry').hidden = false;
    $('room').hidden = $('begin-duel').hidden = $('leave-room').hidden = true;
    $('code').value = '';
    setSpeed(selectedSpeed);
    tab(false);
    info(message);
  }

  function updateRoom(data) {
    setSpeed(data.speed);
    const ready = data.online.length === 2 && data.online.every(Boolean);
    const seats = $('seats').querySelectorAll('span');
    for (const [i, name] of sides.entries()) {
      seats[i].textContent = name + (i === me ? ' · 你' : data.online[i] ? ' · 就位' : ' · 等待中');
    }
    $('begin-duel').hidden = !!me;
    $('begin-duel').disabled = !ready;
    $('duel-rematch').disabled = !ready;
    if (data.phase === 'lobby') {
      const departed = playing;
      if (playing) backToLobby();
      info(departed ? '蓝队已离开，房间可重新加入。' :
        !ready ? '等待另一台电脑输入邀请码' : me ? '已入房，等待橙队开赛' : '两位选手已就位');
      return;
    }
    if (data.round !== round || !playing) {
      round = data.round;
      begin(data.match, data.seconds, data.speed);
    } else {
      match = data.match;
      start = now() - data.seconds;
    }
    $('race-link').textContent = ready ? '' : '对方重连中';
    if (data.phase === 'results' && !ended) finish();
  }

  function enter(value) {
    seat = value;
    me = seat.me;
    sessionStorage.setItem(seatKey,JSON.stringify(seat));
    $('entry').hidden = $('create-options').hidden = true;
    $('room').hidden = $('speed-panel').hidden = $('leave-room').hidden = false;
    $('room-number').textContent = seat.code;
    $('copy-code').textContent = '复制邀请码';
    $('begin-duel').hidden = true;
    info('连接房间中…');
    feed = new EventSource('api/events?token='+encodeURIComponent(seat.token));
    feed.onmessage = event => updateRoom(JSON.parse(event.data));
    feed.addEventListener('closed',()=>exit('房间已关闭，可重新建房。'));
    feed.addEventListener('replaced',()=>exit('当前席位已在另一页打开。'));
    feed.onerror = () => {
      info('正在重新连接房间…');
      $('race-link').textContent = '重新连接中';
    };
  }

  async function openRoom(join) {
    const buttons = $('lobby').querySelectorAll('button');
    buttons.forEach(b=>b.disabled=true);
    info('连接房间中…');
    try {
      const value = join ? await request('join',{code:$('code').value.trim()}) :
        await request('create',{speed:selectedSpeed});
      enter(value);
    } catch (e) {
      info(e.message);
    } finally {
      buttons.forEach(b=>b.disabled=false);
      setSpeed(selectedSpeed);
    }
  }

  const send = (op, data) => request(op, {...data, token:seat.token}).catch(e=>{
    if (playing) $('race-link').textContent = e.message;
    else info(e.message);
  });
  $('create-tab').onclick = () => tab(false);
  $('join-tab').onclick = () => tab(true);
  $('host-duel').onclick = () => openRoom(false);
  $('join-form').onsubmit = e => { e.preventDefault(); openRoom(true); };
  $('code').oninput = e => { e.target.value = e.target.value.replace(/\D/g,''); };
  $('copy-code').onclick = async () => {
    try {
      await navigator.clipboard.writeText(seat.code);
      $('copy-code').textContent = '已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('room-number'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      info('已选中邀请码，按 ⌘C 或 Ctrl+C 复制。');
    }
  };
  for (const b of speedButtons) b.onclick = () => {
    const value = Number(b.dataset.speed);
    if (seat) send('speed',{speed:value});
    setSpeed(value);
  };
  function launch() {
    if (local) begin(newMatch(crypto.getRandomValues(new Uint32Array(1))[0]), -COUNTDOWN, selectedSpeed);
    else send('start',{speed:selectedSpeed});
  }
  $('local-duel').onclick = () => { local = true; launch(); };
  $('begin-duel').onclick = $('duel-rematch').onclick = launch;
  $('duel-exit').onclick = $('duel-home').onclick = $('leave-room').onclick = () => exit();

  function tick() {
    if (!playing || ended || !local) return;
    const t = elapsed();
    advanceRace(match,rows,t);
    if (t >= finishAt()) finish();
  }
  function input(i, key) {
    if (!playing || ended) return;
    const gate = match.gate;
    tick();
    if (!rows[gate] || gate !== match.gate || elapsed() < 0 || elapsed() >= rows[gate].time - WINDUP) return;
    if (local) select(match,i,key);
    else send('move',{round,gate,key});
    sound(490,.045);
  }
  function begin(data, offset, multiplier) {
    playing = true;
    ended = false;
    match = data;
    rows = courseFor(match.seed);
    speed = multiplier;
    start = now() - offset;
    $('race-speed').textContent = speed + '×';
    $('race-link').textContent = '';
    $('guide').close();
    document.activeElement?.blur();
    document.body.classList.add('dueling');
    $('duel-play').hidden = false;
    $('duel-end').hidden = true;
    $('duel-rematch').disabled=false;
    $('race-panes').replaceChildren();
    panes.length = 0;
    views = [0, 1].map(i => {
      const pane = document.createElement('section');
      const mine = local || me === i;
      const hint = local ? (i ? '← ↑ ↓ →' : 'A W S D') : mine ? '你 · 方向键' : '对手 · LIVE';
      pane.className = 'race-side side-' + i;
      pane.innerHTML = `<div class="race-score"><strong>${sides[i]}<small>${hint}</small></strong>
        <span class="feedback"></span><b>0</b></div>
        <div class="race-road"><div class="next-row"></div><div class="gate-row"></div>
          <div class="plan"></div></div>
        <div class="race-keys"></div>`;
      if (mine) {
        for (const [key, text] of [['left','←'],['jump','↑ 跳'],['slide','↓ 滑'],['right','→']]) {
          const button = document.createElement('button');
          button.textContent = text;
          button.onclick = () => input(i, key);
          pane.querySelector('.race-keys').append(button);
        }
      }
      $('race-panes').append(pane);
      panes.push({pane, score:pane.querySelector('.race-score b'), feedback:pane.querySelector('.feedback'),
        row:pane.querySelector('.gate-row'), next:pane.querySelector('.next-row'), plan:pane.querySelector('.plan')});
      return {lane:1, offset:0, height:0, sliding:0, distance:0, hit:false};
    });
    prepare(rows);

    sound(620, .13);
  }
  function finish() {

    ended = true;
    const [a,b] = match.players;
    $('duel-winner').textContent = (a.score === b.score ? '平分秋色！' : sides[+(b.score > a.score)] + '胜出！');
    $('duel-scores').replaceChildren(...match.players.map((p,i) => {
      const line = document.createElement('div');
      for (const [tag, text] of [['strong',sides[i]],['span',`通过 ${match.gate-p.misses} / ${match.gate} 关`],['b',`${p.score} 分`]]) {
        const part = document.createElement(tag);
        part.textContent = text;
        line.append(part);
      }
      return line;
    }));
    $('duel-rematch').hidden = !!me;
    if (me) $('duel-scores').insertAdjacentHTML('beforeend','<p>等待橙队发起下一局</p>');
    $('result-kicker').textContent = '早八双人 PK　/　' + speed + '×';
    $('rematch-options').append($('speed-panel'));
    $('duel-end').hidden = false;
    sound(780, .25);

  }
  function paint(dt) {
    tick();
    const t = Math.min(elapsed(), finishAt());
    const row = rows[match.gate], next = rows[match.gate + 1], prev = rows[match.gate - 1];
    const left = row ? row.time - t : 0;
    const lock = left <= WINDUP;
    const passed = prev ? t - prev.time : Infinity;
    $('duel-count').hidden = t >= 0;
    $('duel-count').textContent = Math.ceil(-t);
    $('race-stage').textContent = row ? `第 ${match.gate+1} / ${rows.length} 关` : '图书馆 · 冲线';
    $('race-time').textContent = !row ? '终点' : t < 0 ? '准备' : lock ? '锁定' : ((left-WINDUP)/speed).toFixed(1)+' s';
    $('race-time').classList.toggle('urgent', left < WINDUP + speed);
    const distance = distanceAt(rows, t);
    for (const [i,p] of match.players.entries()) {
      const v = views[i], ui = panes[i];
      v.distance = distance;
      v.lane = p.lane;
      v.offset += (p.lane - 1 - v.offset) * (1 - Math.exp(-16 * dt * speed));
      const action = passed < .36 ? p.last : lock && row ? p.action : '';
      const age = passed < .36 ? passed : -left;
      v.height = action === 'jump' ? Math.max(0, 1.5 * (1-(age/.36)**2)) : 0;
      v.sliding = action === 'slide' && Math.abs(age) < .36 ? 1 : 0;
      v.hit = passed < .55 && !p.gain;
      ui.pane.classList.toggle('crash', v.hit);
      ui.score.textContent = p.score + ' 分';
      ui.feedback.textContent = prev ? (p.gain ? `${p.first ? '抢先 ' : ''}+${p.gain}　${p.combo} 连击` : '撞击 · 连击清零') : '学八 → 图书馆';
      const id = [match.gate, p.lane, p.action, lock].join('.');
      if (ui.id === id) continue;
      ui.id = id;
      const cells = (r, current) => r?.lanes.map((l,j) =>
        `<span class="${current && j === p.lane ? 'selected' : ''} ${l.value ? '' : 'closed'} ${current && Math.abs(j-p.from)>1 ? 'far' : ''}">${labels[l.action]}${l.value ? ' +'+l.value : ''}</span>`).join('') || '';
      ui.row.innerHTML = cells(row,true);
      ui.next.innerHTML = cells(next,false);
      ui.plan.textContent = row ? ['左','中','右'][p.lane] + '道 · ' +
        (p.action ? labels[p.action] + (lock ? ' 已锁定' : ' 已选') : '请选择 ↑ 跳 或 ↓ 滑') : '冲向图书馆！';
    }
    renderPair(views, dt * speed);
  }

  setSpeed(1);
  const previous = sessionStorage.getItem(seatKey);
  if (previous) enter(JSON.parse(previous));
  return {
    get active() { return playing; },
    paint,
    key(event) {
      if (!playing || ended) return;
      const key = keys[event.code];
      if (key) {
        event.preventDefault();
        if (!event.repeat) input(local ? +event.code.startsWith('Arrow') : me, key);
      }
    },
  };
}
