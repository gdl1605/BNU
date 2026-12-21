// A room has its own score sheet. Only its six-digit code is shareable.
// Keep the seat in memory: an unrelated game hosted on this origin cannot read
// another game's sessionStorage to obtain a reusable room token.
import { request, normalizeNick } from './rank.js';
const $ = id => document.getElementById(id);
const errors = {
  invalid_code:'请输入六位数字房间码。', room_missing:'没找到这个房间，可能已过期。',
  room_started:'已经开跑，请等房主再开一局。', room_full:'六个座位都有人了，换个房间试试。',
  nick_in_use:'这个房间已经有同名同学，请换个鸦名。', nickname_unavailable:'这个名字暂不可用。',
  invalid_nickname:'鸦名请用 2–12 个字。', need_players:'等一位同学进来再出发。', host_only:'请等房主开跑。',
  room_denied:'席位已经失效，请重新加入。', try_later:'操作有点快，请稍后重试。',
  room_state:'房间已变化，正在刷新。', invalid_room_result:'本局数据未获确认，等本轮结束可再赛。',
};
const send = payload => request('/api/room', payload, 5500);
const seconds = ms => (ms / 1000).toFixed(2) + ' 秒';
const status = {waiting:'已到', racing:'在途', arrived:'已进教室', missed:'迟到', offline:'掉线', left:'退赛'};
const ordered = players => [...players].sort((a,b) =>
  (a.rank ?? 99) - (b.rank ?? 99) || b.metres - a.metres);
export function setupRace(game) {
  const dlg = $('flock'), note = $('flockStatus'), go = $('flockStart');
  let seat = null, room = null, epoch = 0, poll, pending = false, countdown, localStart = 0;
  let activeRound = 0, playing = false, report = null, lost = false, lastQuit = 0, quitTimer;
  const message = text => { note.textContent = text; };
  const self = () => room?.players.find(p => p.id === room.me);
  let queued = null;
  const seatPayload = action => ({...seat, action, round:room.round});
  function modal() {
    if (!dlg.open) dlg.showModal();
  }
  function raceUI(enabled) {
    playing = enabled;
    $('game').classList.toggle('racing', enabled);
    $('raceStrip').hidden = !enabled;
    if (enabled) dlg.close();
    else modal();
  }
  function showForm() {
    $('flockLobby').hidden = true;
    $('flockForm').hidden = false;
    $('flockTitle').textContent = '早八好友赛';
    $('flockClose').textContent = '返回';
    $('flockCreate').disabled = $('flockJoin').disabled = false;
    modal();
  }
  function open() {
    if (!game.available() || seat) return;
    $('flockNick').value = game.currentName();
    $('flockCode').value = '';
    showForm();
    message('仅房间内展示鸦名。离开页面将退出本局。');
    const id = ++epoch;
    request('/api/health', null, 3000).then(data => {
      if (!data.rooms) throw Error();
    }).catch(() => {
      if (epoch===id && !seat && !pending) message('联机服务暂未连接。可重试建房或返回单人跑。');
    });
  }
  function leave(error = '') {
    if (seat && !error) send(seatPayload('leave')).catch(()=>{});
    epoch++;
    clearTimeout(poll); clearInterval(countdown); clearTimeout(quitTimer);
    pending = playing = lost = false;
    queued = report = seat = room = null;
    activeRound = localStart = lastQuit = 0;
    $('raceQuit').textContent = '退赛';
    $('game').classList.remove('racing');
    $('raceStrip').hidden = true;
    dlg.close();
    game.home();
    if (error) { showForm(); message(error); }
    else $('flockOpen').focus({preventScroll:true});
  }
  function quit() {
    if (!playing) return;
    if (lastQuit > performance.now()) { leave(); return; }
    lastQuit = performance.now()+2600;
    $('raceQuit').textContent = '确认退赛';
    quitTimer = setTimeout(()=>{ $('raceQuit').textContent='退赛'; },2600);
  }
  function strip() {
    const runners = room.players.filter(p=>!['left','offline','missed'].includes(p.status));
    const others = ordered(runners).filter(p=>p.id!==room.me);
    const rival = others[Math.floor(performance.now()/3000) % Math.max(1,others.length)];
    // Compare the same set of snapshots instead of comparing a fresh local
    // position against the last known (older) positions on the other devices.
    const ahead = runners.filter(p=>p.id!==room.me && p.metres>self().metres).length;
    $('racePlace').textContent = lost ? '重连中' : '暂列第 ' + (ahead+1);
    $('racePeer').textContent = rival ? rival.nick + ' · ' + (rival.status==='arrived' ? '已到' : rival.metres+' m') : '同学已离开跑道';
  }
  function tick() {
    if (!room || room.stage!=='countdown' && room.stage!=='running') return;
    const left = localStart - performance.now();
    if (left > 0) {
      $('flockState').textContent = Math.ceil(left / 1000) + ' 秒后开跑';
      return;
    }
    if (activeRound===room.round || !['waiting','racing'].includes(self()?.status)) return;
    clearInterval(countdown);
    activeRound = room.round;
    raceUI(true);
    game.begin(room.seed);
    strip();
  }
  function render() {
    if (playing) { strip(); return; }
    modal();
    const host = room.me === room.hostId;
    const waiting = room.stage === 'lobby', ended = room.stage === 'finished';
    const ready = room.players.filter(p=>p.online).length;
    $('flockForm').hidden = true;
    $('flockLobby').hidden = false;
    $('flockClose').textContent = '离开房间';
    $('flockTitle').textContent = ended ? '早八点名册' : waiting ? '早八候车室' : report || self()?.elapsedMs ? '本局点名册' : '预备开跑';
    $('flockRound').textContent = '第 '+room.round+' 局 · 房间码';
    $('flockNumber').textContent = room.code;
    $('flockCopy').hidden = !waiting;
    $('flockTip').hidden = !waiting && room.stage!=='countdown';
    $('flockTableHead').textContent = waiting ? ready+' / 6 人已到' : '按进门余时排名 · 迟到不计名次';
    const rows = ordered(room.players).map(p=>{
      const row=document.createElement('li');
      row.className = p.id===room.me ? 'mine' : '';
      const value = p.status==='arrived' ? '余 '+seconds(p.remainingMs) :
        (p.status==='racing' ? p.metres+' m' : status[p.status]);
      for (const text of [p.rank ? '第 '+p.rank : p.id===room.hostId ? '房主' : '·',
          p.nick+(p.id===room.me ? '（我）' : ''), value]) {
        const span=document.createElement('span');
        span.textContent=text;
        row.append(span);
      }
      return row;
    });
    $('flockPlayers').replaceChildren(...rows);
    go.hidden = !host || !(waiting || ended);
    go.disabled = pending || (waiting && ready<2);
    go.textContent = ended ? '再来一局' : '一起开跑';
    $('flockState').textContent = ended ? (self()?.rank ? '你排第 '+self().rank+' 名' : '铃响了，下次早点出门！') :
      waiting ? (host ? ready<2 ? '把房间码发给同学' : '同学到齐就开跑' : '等房主开跑') :
      report ? '正在递交成绩…' : '等其他同学到达…';
  }
  function accept(data, transit) {
    if (!room || data.round !== room.round) {
      if (playing || activeRound) { raceUI(false); game.home(); }
      activeRound = localStart = 0;
      report = null;
    }
    room = data;
    if (room.token) {
      seat = {code:room.code, token:room.token};
      delete room.token;
    }
    if (room.stage==='finished' || self()?.elapsedMs) {
      report=null;
      if (playing) raceUI(false);
    }
    if (room.startAt && !localStart) {
      localStart = performance.now() + room.startAt - room.serverNow - Math.min(transit/2,1000);
    }
    if (lost) message('');
    lost=false;
    render();
    clearInterval(countdown);
    if ((room.stage==='countdown' || room.stage==='running') && !activeRound) {
      countdown=setInterval(tick,100);
      tick();
    }
  }
  async function perform(action) {
    if (pending && ['rematch','start'].includes(action)) queued = action;
    if (pending || (!seat && !['create','join'].includes(action))) return;
    let payload;
    const entering = !seat;
    if (entering) {
      const nick = normalizeNick($('flockNick').value);
      const code = $('flockCode').value.trim();
      if (!nick) return message('取一个 2–12 字的鸦名再出发。');
      if (action==='join' && !/^\d{6}$/.test(code)) return message(errors.invalid_code);
      payload = {action,nick,...(action==='join'?{code}:{})};
      game.unlock();
      $('flockCreate').disabled = $('flockJoin').disabled = true;
      message('正在联系点名处…');
    } else {
      payload = seatPayload(action);
      if (action==='finish') Object.assign(payload,report);
      if (action==='sync' && playing) payload.metres = game.metres();
    }
    const id = epoch, sent = performance.now();
    pending = true;
    if (action!=='sync') go.disabled = true;
    clearTimeout(poll);
    let delay = 2300;
    try {
      const data = await send(payload);
      if (epoch!==id) {
        if (data.token) send({action:'leave',token:data.token,code:data.code,round:data.round}).catch(()=>{});
        return;
      }
      if (action!=='sync') message('');
      pending=false;
      accept(data, performance.now()-sent);
      if (action==='sync' && report) delay=0;
    } catch(e) {
      if (epoch!==id) return;
      const why = errors[e.message];
      if (!entering && ['room_missing','room_denied'].includes(e.message)) return leave(why);
      if (action==='finish' && ['invalid_room_result','room_state'].includes(e.message)) report=null;
      if (!why) lost = true;
      message(why || (entering ? '联机服务暂未连接，稍后可重试。' : '鸦群暂时失联，正在重连…'));
      if (playing) strip();
      delay=3500;
    } finally {
      if (epoch===id) {
        pending=false;
        if (seat) {
          go.disabled = room.stage==='lobby' && room.players.filter(p=>p.online).length<2;
          const next = queued;
          queued = null;
          poll = setTimeout(()=>perform(next || (report ? 'finish':'sync')),next ? 0 : delay);
        } else $('flockCreate').disabled = $('flockJoin').disabled = false;
      }
    }
  }
  $('flockOpen').onclick = open;
  $('flockClose').onclick = () => leave();
  $('flockCreate').onclick = () => perform('create');
  $('flockJoin').onclick = () => perform('join');
  $('flockStart').onclick = () => perform(room.stage==='finished'?'rematch':'start');
  $('raceQuit').onclick = quit;
  $('flockCode').oninput = e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,6);};
  $('flockCode').onkeydown = e=>{ if (e.key==='Enter') perform('join'); };
  $('flockCopy').onclick = async () => {
    const code = room.code;
    try { await navigator.clipboard.writeText(code); message('已复制房间码。'); }
    catch { message('请手动复制房间码 '+code); }
  };
  dlg.oncancel = e=>{ e.preventDefault(); leave(); };
  $('flockBird').getContext('2d').drawImage($('birdmark'),0,0);
  return {
    get playing(){return playing;},
    get active(){return !!seat || dlg.open;},
    get dialogOpen(){return dlg.open;},
    quit,
    delta(runTime) {
      return Math.min(145, Math.max(0,(performance.now()-localStart)/1000 - runTime));
    },
    finish(info) {
      report = {
        metres:info.metres, elapsedMs:Math.round(info.elapsed*1000),
        hits:info.hits, tokens:info.tokens, remainingMs:Math.round(info.remaining*1000), arrived:info.arrived,
      };
      raceUI(false);
      render();
      perform('finish');
    }
  };
}
