import { COUNTDOWN, raceTime, course, newMatch, advanceRace, control, finished, restoreRace, winner } from './duel.mjs';
const $ = id => document.getElementById(id);
const keys = { ArrowLeft:'left', ArrowRight:'right', ArrowUp:'jump', ArrowDown:'slide',
  KeyA:'left', KeyD:'right', KeyW:'jump', KeyS:'slide', Space:'jump' };

const sides = ['橙队', '蓝队'];
const now = () => performance.now() / 1000;

const seatKey = 'bnu.morning-rush-pk.coins.seat';

async function request(op, data) {
  const response = await fetch('api/coins/'+op, {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data),
  });
  const value = await response.json();
  if (!response.ok) throw new Error(value.error);
  return value;
}

export function setupDuel({prepare, renderPair, leave, sound}) {
  let seat, feed, me = 0, local = false, playing = false, ended = false, round = 0;
  let match, start, speed = 1, selectedSpeed = 1;
  const panes = [];
  const info = message => { $('duel-status').textContent = message; };
  const elapsed = () => raceTime(now() - start, speed);

  const speedButtons = [...document.querySelectorAll('[data-speed]')];

  function setSpeed(value) {
    selectedSpeed = value;
    for (const b of speedButtons) {
      b.setAttribute('aria-pressed',String(Number(b.dataset.speed) === value));
      b.disabled = !!me;
    }
    $('duration').textContent = (me ? '房主选择 · ' : '') + Number((13.2*value).toFixed(1)) + ' m/s · 每 30 秒翻倍';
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
    restoreRace(data.match);
    if (data.round !== round || !playing) {
      round = data.round;
      begin(data.match, data.seconds, data.speed);
    } else {
      match = data.match;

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
    feed = new EventSource('api/coins/events?token='+encodeURIComponent(seat.token));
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
    if (local) begin(newMatch(selectedSpeed), -COUNTDOWN, selectedSpeed);
    else send('start',{speed:selectedSpeed});
  }
  $('local-duel').onclick = () => { local = true; launch(); };
  $('begin-duel').onclick = $('duel-rematch').onclick = launch;
  $('duel-exit').onclick = $('duel-home').onclick = $('leave-room').onclick = () => exit();

  function input(i, key) {
    if (!playing || ended || elapsed()<0) return;
    advanceRace(match,elapsed());
    const p=match.players[i];
    if (p.phase!=='running') return;
    control(p,key);
    if (!local) send('move',{round,key});
    if (key==='jump') sound(380,.11);
  }
  function begin(data, offset, multiplier) {
    playing = true;
    ended = false;
    match = data;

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
    [0, 1].forEach(i => {
      const pane = document.createElement('section');
      const mine = local || me === i;
      const hint = local ? (i ? '← ↑ ↓ →' : 'A W S D') : mine ? '你 · 方向键' : '对手 · LIVE';
      pane.className = 'race-side side-' + i;
      pane.innerHTML = `<div class="race-score"><strong>${sides[i]}<small>${hint}</small></strong>
        <span class="feedback"></span><b>0</b></div>
        <div class="run-cue"></div><div class="run-out"></div>
        <div class="race-keys"></div>`;
      if (mine) {
        for (const [key, text] of [['left','←'],['jump','↑ 跳'],['slide','↓ 滑'],['right','→']]) {
          const button = document.createElement('button');
          button.textContent = text;
          button.onpointerdown = event => {
            event.preventDefault();
            input(i,key);
          };
          button.onclick = event => { if(!event.detail)input(i,key); };
          pane.querySelector('.race-keys').append(button);
        }
      }
      if (mine) {
        let touch;
        pane.onpointerdown = e => {
          if (e.target.closest('button'))return;
          pane.setPointerCapture(e.pointerId);
          touch=[e.clientX,e.clientY];
        };
        pane.onpointerup = e => {
          if(!touch)return;
          const dx=e.clientX-touch[0],dy=e.clientY-touch[1];
          touch=null;
          input(i,Math.max(Math.abs(dx),Math.abs(dy))<18?'jump':
            Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'slide':'jump');
        };
        pane.onpointercancel=()=>{touch=null;};
      }
      $('race-panes').append(pane);
      panes.push({pane, score:pane.querySelector('.race-score b'), feedback:pane.querySelector('.feedback'),
        cue:pane.querySelector('.run-cue'),out:pane.querySelector('.run-out'),coins:0});
    });
    prepare(course);
    sound(620, .13);
  }
  function finish() {

    ended = true;
    const result=winner(match.players);
    $('duel-winner').textContent = (result===0 ? '平分秋色！' : sides[+(result>0)] + '胜出！');
    $('duel-scores').replaceChildren(...match.players.map((p,i) => {
      const line = document.createElement('div');
      for (const [tag, text] of [['strong',sides[i]],['span',`${p.phase==='won'?'到达':'出局'} · ${Math.round(p.distance)} m`],['b',`${p.coins} 枚`]]) {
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
    if(ended)return;
    const t=elapsed();
    advanceRace(match,t);
    if(local && finished(match)){ finish(); return; }
    $('duel-count').hidden=t>=0;
    $('duel-count').textContent=Math.ceil(-t);
    $('race-stage').textContent='金币赛';
    $('race-time').textContent=Math.max(0,t/speed).toFixed(1)+' s';
    const warnings=renderPair(match.players,dt*speed);
    for (const [i,p] of match.players.entries()) {
      const ui=panes[i],alive=p.phase==='running',w=warnings[i];
      ui.score.textContent=p.coins+' 枚';
      ui.feedback.textContent=alive ? `${(p.speed*speed).toFixed(1)} m/s · ${Math.round(p.distance)} m` : Math.round(p.distance)+' m';
      ui.out.textContent=alive?'':p.phase==='won'?'已到图书馆':'撞击出局 · GG';
      ui.pane.classList.toggle('crash',p.phase==='lost');
      const act=w && (w.d-p.distance)/p.speed<.49;
      ui.cue.classList.toggle('now',!!act);
      ui.cue.textContent=!alive?'':w ? w.type==='crow'?`${['左','中','右'][w.lane+1]}道乌鸦空投`:
        w.type==='bar'?(act?'↓ 现在滑铲':'↓ 准备滑铲'):(act?'↑ 现在跳':'↑ 准备跳跃'):
        p.boost>0?'咖啡加速':p.magnet>0?'磁铁吸币':'';
      if(p.coins>ui.coins && (local||i===me)) sound(660+(p.coins%8)*65,.045,.025);
      ui.coins=p.coins;
    }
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
