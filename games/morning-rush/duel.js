import {COUNTDOWN, FINISH, WINDUP, courseFor, newMatch, resolveGate, select, distanceAt} from './duel.mjs';

const $ = id => document.getElementById(id);
const lobby = $('duel-lobby');
const labels = {jump:'↑ 跳', slide:'↓ 滑', blocked:'封路'};
const keys = {ArrowLeft:'left', ArrowRight:'right', ArrowUp:'jump', ArrowDown:'slide',
  KeyA:'left', KeyD:'right', KeyW:'jump', KeyS:'slide', Space:'jump'};
const sides = ['橙队', '蓝队'];
const now = () => performance.now() / 1000;

// Exchange only the WebRTC session descriptions. The invite stays in the
// fragment and never becomes a request to the static site.
async function pack(sdp) {
  const bytes = await new Response(new Blob([sdp]).stream()
    .pipeThrough(new CompressionStream('deflate'))).arrayBuffer();
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
async function unpack(code) {
  const bytes = Uint8Array.from(atob(code.trim().replaceAll('-','+').replaceAll('_','/')), c => c.charCodeAt(0));
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).text();
}

export function setupDuel({prepare, renderPair, leave, sound}) {
  let peer, wire, local = false, me = 0, match, rows, start, playing = false, interval;
  let ended = false, views = [], round = 0;
  const panes = [];
  const info = message => { $('duel-status').textContent = message; };
  const send = obj => { if (wire?.readyState === 'open') wire.send(JSON.stringify(obj)); };
  const elapsed = () => now() - start;
  const finishAt = () => rows.at(-1).time + FINISH;

  function resetLink() {
    const old = peer;
    wire = peer = null;
    old?.close();
    $('duel-link').hidden = $('begin-duel').hidden = true;
    $('duel-options').hidden = false;
    $('duel-code').value = $('answer-code').value = '';
    $('duel-copy').textContent = '复制';
    $('connect-duel').disabled = false;
    info('');
  }
  function exit() {
    clearInterval(interval);
    playing = ended = local = false;
    me = 0;
    match = null;
    resetLink();
    lobby.close();
    $('duel-play').hidden = $('duel-end').hidden = true;
    document.body.classList.remove('dueling');
    if (location.hash.startsWith('#duel=') || location.hash === '#pk')
      history.replaceState(null, '', location.pathname + location.search);
    leave();
  }
  function disconnected() {
    resetLink();
    if (playing) {
      if (!ended) finish('对手已离线');
      $('duel-rematch').hidden = true;
    } else info('连接已断开。两台电脑可以接入同一 Wi-Fi 后重新邀请。');
  }
  function bind(channel, connection) {
    wire = channel;
    channel.onopen = () => {
      if (connection !== peer) return;
      $('duel-link').hidden = true;
      $('begin-duel').hidden = me !== 0;
      info(me ? '已连接 · 你是蓝队，等待橙队开赛。' : '已连接 · 你是橙队，双方都用方向键。');
    };
    channel.onclose = () => { if (connection === peer) disconnected(); };
    channel.onmessage = e => {
      if (connection !== peer) return;
      const data = JSON.parse(e.data);
      if (!me) {
        if (playing && !ended && data.round === round && data.gate === match.gate &&
            ['jump','slide','left','right'].includes(data.key)) input(1, data.key);
        return;
      }
      if (data.round !== round) {
        round = data.round;
        begin(data.match, data.elapsed);
      } else {
        match = data.match;
        start = now() - data.elapsed;
      }
      if (data.ended) finish();
    };
  }
  async function connect(offer) {
    resetLink();
    me = offer ? 1 : 0;
    local = false;
    $('duel-options').hidden = true;
    info('正在准备直连…');
    let connection;
    try {
      connection = peer = new RTCPeerConnection({
        iceServers: [{urls:'stun:stun.cloudflare.com:3478'}],
      });
      connection.onconnectionstatechange = () => {
        if (connection === peer && connection.connectionState === 'failed') disconnected();
      };
      if (offer) {
        connection.ondatachannel = e => { if (peer === connection) bind(e.channel, connection); };
        await connection.setRemoteDescription({type:'offer', sdp:await unpack(offer)});
      } else bind(connection.createDataChannel('morning-rush'), connection);
      const candidates = new Promise(resolve => {
        connection.onicecandidate = e => {
          if (!e.candidate || e.candidate.type === 'srflx') resolve();
        };
      });
      await connection.setLocalDescription(offer ? await connection.createAnswer() : await connection.createOffer());
      if (connection.iceGatheringState !== 'complete') await candidates;
      const code = await pack(connection.localDescription.sdp);
      if (connection !== peer || wire?.readyState === 'open') return;
      $('duel-code').value = offer ? code : location.href.split('#')[0] + '#duel=' + code;
      $('duel-link').hidden = false;
      $('duel-reply').hidden = !!offer;
      $('link-step').textContent = offer
        ? '复制回执码发回橙队，保持此页打开。'
        : '把邀请链接发给对方，再将对方发回的回执码粘贴到下方。';
      info('两台电脑推荐使用同一 Wi-Fi。');
    } catch {
      if (!connection || connection === peer) { resetLink(); info('请使用支持 WebRTC 的浏览器重新邀请。'); }
    }
  }
  $('connect-duel').onclick = async () => {
    const c = peer;
    $('connect-duel').disabled = true;
    try {
      await c.setRemoteDescription({type:'answer', sdp:await unpack($('answer-code').value)});
      if (c === peer && wire.readyState !== 'open') info('正在与蓝队连接…');
    } catch {
      $('connect-duel').disabled = false;
      info('请粘贴本次邀请对应的完整回执码。');
    }
  };
  $('duel-copy').onclick = async () => {
    const field = $('duel-code');
    field.select();
    try { await navigator.clipboard.writeText(field.value); $('duel-copy').textContent = '已复制'; }
    catch { info('已选中，按 ⌘C 或 Ctrl+C 复制。'); }
  };

  function publish() {
    if (!me && !local) send({round, match, elapsed:elapsed(), ended});
  }
  function tick() {
    if (!playing || ended || me) return;
    const t = elapsed();
    const previous = match.gate;
    while (rows[match.gate] && t >= rows[match.gate].time) resolveGate(match, rows[match.gate]);
    if (t >= finishAt()) finish();
    else if (match.gate !== previous) publish();
  }
  function input(i, key) {
    if (!playing || ended) return;
    const gate = match.gate;
    tick();
    if (!rows[gate] || gate !== match.gate || elapsed() < 0 || elapsed() >= rows[gate].time - WINDUP) return;
    if (me) send({round, gate, key});
    else { select(match, i, key); publish(); }
    sound(490, .045);
  }
  function launch() {
    round++;
    begin(newMatch(crypto.getRandomValues(new Uint32Array(1))[0]), -COUNTDOWN);
    publish();
  }
  function begin(data, offset) {
    clearInterval(interval);
    playing = true;
    ended = false;
    match = data;
    rows = courseFor(match.seed);
    start = now() - offset;
    lobby.close();
    document.activeElement?.blur();
    document.body.classList.add('dueling');
    $('duel-play').hidden = false;
    $('duel-end').hidden = true;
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
    if (!me) interval = setInterval(tick, 50);
    sound(620, .13);
  }
  function finish(message) {
    clearInterval(interval);
    ended = true;
    const [a,b] = match.players;
    $('duel-winner').textContent = message || (a.score === b.score ? '平分秋色！' : sides[+(b.score > a.score)] + '胜出！');
    $('duel-scores').replaceChildren(...match.players.map((p,i) => {
      const line = document.createElement('div');
      for (const [tag, text] of [['strong',sides[i]],['span',`通过 ${match.gate-p.misses} / ${match.gate} 关`],['b',`${p.score} 分`]]) {
        const part = document.createElement(tag);
        part.textContent = text;
        line.append(part);
      }
      return line;
    }));
    $('duel-rematch').hidden = !!message || !!me;
    if (me && !message) $('duel-scores').insertAdjacentHTML('beforeend','<p>等待橙队发起下一局</p>');
    $('duel-end').hidden = false;
    sound(780, .25);
    publish();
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
    $('race-time').textContent = !row ? '终点' : t < 0 ? '准备' : lock ? '锁定' : (left-WINDUP).toFixed(1)+' s';
    $('race-time').classList.toggle('urgent', left < 1.45);
    const distance = distanceAt(rows, t);
    for (const [i,p] of match.players.entries()) {
      const v = views[i], ui = panes[i];
      v.distance = distance;
      v.lane = p.lane;
      v.offset += (p.lane - 1 - v.offset) * (1 - Math.exp(-16 * dt));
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
    renderPair(views, dt);
  }
  $('duel-open').onclick = () => lobby.showModal();
  $('duel-close').onclick = $('duel-home').onclick = $('duel-exit').onclick = exit;
  lobby.oncancel = event => { event.preventDefault(); exit(); };
  $('host-duel').onclick = () => connect();
  $('local-duel').onclick = () => { local = true; me = 0; launch(); };
  $('begin-duel').onclick = $('duel-rematch').onclick = launch;
  if (location.hash === '#pk' || location.hash.startsWith('#duel=')) {
    lobby.showModal();
    if (location.hash.startsWith('#duel=')) connect(location.hash.slice(6));
  }
  return {
    get active() { return playing; },
    paint,
    key(event) {
      if (lobby.open) return true;
      if (!playing) return false;
      const key = keys[event.code];
      if (key && !ended) {
        event.preventDefault();
        if (!event.repeat) input(local ? +event.code.startsWith('Arrow') : me, key);
      }
      return true;
    },
  };
}
