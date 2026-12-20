// Native browser transport. The host and guest exchange compressed SDP once.
// The game owns message parsing, simulation, room UI and connection recovery.
class RaidPeer {
  constructor(receive, status) {
    this.receive = receive;
    this.status = status;
    this.pc = null;
    this.channel = null;
    this.state = 'closed';
    this.gatherStop = null;
    this.encoder = new TextEncoder();
  }

  _status(value) {
    if (this.state === value) return;
    this.state = value;
    this.status(value);
  }

  _dispose() {
    const channel = this.channel, pc = this.pc;
    this.channel = this.pc = null;
    this.gatherStop?.();
    if (channel) {
      channel.onopen = channel.onmessage = channel.onclose = channel.onerror = null;
      channel.close();
    }
    if (pc) {
      pc.ondatachannel = pc.onconnectionstatechange = null;
      pc.close();
    }
  }

  _failed(pc) {
    if (pc !== this.pc) return;
    this._dispose();
    this._status('failed');
  }

  _begin() {
    this._dispose();
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: ['stun:stun.miwifi.com:3478', 'stun:stun.l.google.com:19302'] }]
    });
    this.pc = pc;
    this._status('connecting');
    pc.ondatachannel = event => {
      if (pc !== this.pc) return;
      if (this.channel) { event.channel.close(); return; }
      this._bind(pc, event.channel);
    };
    pc.onconnectionstatechange = () => {
      if (pc !== this.pc) return;
      if (pc.connectionState === 'failed') this._failed(pc);
      else if (pc.connectionState === 'closed') this.close();
      else if (pc.connectionState === 'disconnected') this._status('connecting');
      else if (pc.connectionState === 'connected' && this.channel?.readyState === 'open') this._status('open');
    };
    return pc;
  }

  _bind(pc, channel) {
    this.channel = channel;
    channel.onopen = () => { if (pc === this.pc) this._status('open'); };
    channel.onmessage = event => {
      if (pc !== this.pc) return;
      if (typeof event.data !== 'string' || this.encoder.encode(event.data).byteLength > 65536) {
        this._failed(pc);
        return;
      }
      this.receive(event.data);
    };
    channel.onclose = () => { if (pc === this.pc) this.close(); };
    channel.onerror = () => this._failed(pc);
  }

  async _bytes(stream) {
    const reader = stream.getReader();
    const chunks = [];
    let size = 0;
    try {
      for (;;) {
        const {value, done} = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 65536) throw Error('连接信息超过 64 KB');
        chunks.push(value);
      }
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    } finally { reader.releaseLock(); }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return bytes;
  }

  async _pack(description) {
    const json = JSON.stringify({type:description.type, sdp:description.sdp});
    const input = this.encoder.encode(json);
    if (input.byteLength > 65536) throw Error('连接信息超过 64 KB');
    const stream = new Blob([input]).stream().pipeThrough(new CompressionStream('deflate'));
    const bytes = await this._bytes(stream);
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  }

  async _unpack(input, expected) {
    if (typeof input !== 'string') throw Error('请粘贴邀请链接或回执');
    let token = input.trim();
    const marker = token.indexOf('#join=');
    if (marker >= 0) token = token.slice(marker + 6);
    token = token.split('&')[0];
    if (!/^[A-Za-z0-9_-]+$/.test(token) || token.length > 87384) throw Error('连接信息格式有误');
    const binary = atob(token.replaceAll('-','+').replaceAll('_','/'));
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    const json = new TextDecoder('utf-8',{fatal:true}).decode(await this._bytes(stream));
    const description = JSON.parse(json);
    if (!description || description.type !== expected || typeof description.sdp !== 'string')
      throw Error(expected === 'offer' ? '这里需要房主的邀请' : '这里需要好友的回执');
    return {type:expected, sdp:description.sdp};
  }

  async _gather(pc, description) {
    await pc.setLocalDescription(description);
    if (pc !== this.pc) throw Error('连接已关闭');
    if (pc.iceGatheringState !== 'complete') {
      await new Promise((resolve, reject) => {
        const cancel = () => { clean(); reject(Error('连接已关闭')); };
        const clean = () => {
          if (this.gatherStop === cancel) this.gatherStop = null;
          pc.removeEventListener('icegatheringstatechange', check);
          pc.removeEventListener('connectionstatechange', check);
        };
        const check = () => {
          if (pc !== this.pc || ['closed','failed'].includes(pc.connectionState)) {
            clean(); reject(Error('连接已关闭'));
          } else if (pc.iceGatheringState === 'complete') { clean(); resolve(); }
        };
        this.gatherStop = cancel;
        pc.addEventListener('icegatheringstatechange', check);
        pc.addEventListener('connectionstatechange', check);
        check();
      });
    }
    if (pc !== this.pc) throw Error('连接已关闭');
    const token = await this._pack(pc.localDescription);
    if (pc !== this.pc) throw Error('连接已关闭');
    return token;
  }

  async offer() {
    const pc = this._begin();
    try {
      this._bind(pc, pc.createDataChannel('jingshi-raid',{ordered:true}));
      return await this._gather(pc, await pc.createOffer());
    } catch (error) { this._failed(pc); throw error; }
  }

  async answer(token) {
    const pc = this._begin();
    try {
      const description = await this._unpack(token,'offer');
      if (pc !== this.pc) throw Error('连接已关闭');
      await pc.setRemoteDescription(description);
      return await this._gather(pc, await pc.createAnswer());
    } catch (error) { this._failed(pc); throw error; }
  }

  async accept(token) {
    const pc = this.pc;
    if (!pc || pc.localDescription?.type !== 'offer') throw Error('请先创建本次邀请');
    try {
      const description = await this._unpack(token,'answer');
      if (pc !== this.pc) throw Error('连接已关闭');
      await pc.setRemoteDescription(description);
    } catch (error) { this._failed(pc); throw error; }
  }

  send(message) {
    if (typeof message !== 'string' || this.encoder.encode(message).byteLength > 65536 || this.channel?.readyState !== 'open') return false;
    try { this.channel.send(message); return true; }
    catch { return false; }
  }

  close() {
    this._dispose();
    this._status('closed');
  }
}

// The game owns connection state. This view forwards actions and renders only text.
// Append between the connected-room heading and its mode choices.
function roomLoadouts(parent, own, other, isHost) {
  const previous = parent.querySelector(':scope > .raid-room-loadouts');
  const node = (tag, name, text) => {
    const value = document.createElement(tag);
    value.className = 'raid-room-loadout-' + name;
    if (text !== undefined) value.textContent = text;
    return value;
  };
  const group = document.createElement('section');
  group.className = 'raid-room-loadouts';
  group.setAttribute('aria-label', '双方当前配装');
  group.append(node('p', 'heading', '当前配装'));
  const list = node('div', 'list');
  const member = (loadout, label) => {
    const row = node('div', 'member');
    const tint = String(loadout?.tint || '');
    row.style.setProperty('--raid-loadout-tint', /^#(?:[a-f\d]{3}|[a-f\d]{4}|[a-f\d]{6}|[a-f\d]{8})$/i.test(tint) ? tint : '#77dce0');
    const top = node('div', 'top');
    top.append(node('span', 'person', label), node('span', 'role', loadout?.role ? String(loadout.role) : '配装同步中'));
    row.append(top, node('p', 'gun', loadout?.gun ? String(loadout.gun) : '等待配装信息'));
    row.append(node('p', 'mod', loadout ? String(loadout.mod || '原厂') : '同步后显示改装'));
    return row;
  };
  list.append(member(own, isHost ? '你 · 房主' : '你'), member(other, isHost ? '好友' : '好友 · 房主'));
  const rules = node('div', 'rules');
  const team = node('p', 'rule');
  team.append(node('span', 'mode', '协作'), node('span', 'rule-copy', '双方各自使用当前角色、武器和改装。'));
  const versus = node('p', 'rule');
  versus.append(node('span', 'mode', '对抗'), node('span', 'rule-copy', '双方使用向导和房主选定的原厂武器。'));
  rules.append(team, versus);
  group.append(list, rules);
  if (previous) previous.replaceWith(group); else parent.append(group);
  return group;
}

function createRaidRoomUI(actions) {
  let kits=null;
  function setKits(value) {
    kits=value;
    if(state==='ready' || state==='paired')render();
  }
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = 'raid-room-' + className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const root = el('div', 'overlay');
  root.id = 'raid-room-overlay';
  root.hidden = true;
  const panel = el('section', 'panel');
  panel.id = 'raid-room-dialog';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'raid-room-title');
  panel.tabIndex = -1;
  const header = el('div', 'header');
  const label = el('span', 'eyebrow', '京师回收线');
  const close = el('button', 'close', '×');
  close.type = 'button';
  close.setAttribute('aria-label', '关闭好友联机');
  const title = el('h2', 'title', '好友联机 · 京师广场');
  title.id = 'raid-room-title';
  const rule = el('p', 'rule', '连接成功后，由房主选择一起撤离或互相对抗。');
  const content = el('div', 'content');
  const privacy = el('p', 'privacy', '邀请与回执含直连网络信息，请私发好友。');
  const notice = el('p', 'notice');
  notice.id = 'raid-room-notice';
  notice.setAttribute('role', 'status');
  notice.setAttribute('aria-live', 'polite');
  header.append(label, close);
  panel.append(header, title, rule, content, notice, privacy);
  root.append(panel);
  (document.getElementById('raid') || document.body).append(root);

  let state = '', token = '', output, copyButton, savedFocus, copyGeneration = 0;
  let inviteField, inviteSubmit, focusInvite = false;
  const drafts = { invite: '', receipt: '' };
  const announce = text => { notice.textContent = String(text || ''); notice.hidden = !text; };
  const call = (name, value) => {
    try {
      Promise.resolve(value === undefined ? actions[name]() : actions[name](value))
        .catch(error => show('error', '', error?.message || '连接过程已中断，请重试。'));
    } catch (error) {
      show('error', '', error?.message || '连接过程已中断，请重试。');
    }
  };
  const button = (text, action, primary = false) => {
    const node = el('button', primary ? 'button raid-room-primary' : 'button', text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  };
  const section = (number, heading, description) => {
    const wrap = el('section', 'step');
    const row = el('div', 'step-heading');
    row.append(el('span', 'step-number', number), el('h3', 'step-title', heading));
    wrap.append(row);
    if (description) wrap.append(el('p', 'description', description));
    content.append(wrap);
    return wrap;
  };
  const selectOutput = () => {
    if (!output) return;
    output.focus(); output.select(); output.setSelectionRange(0, output.value.length);
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
    announce('文本已选中，可按 ' + (mac ? '⌘C' : 'Ctrl+C') + ' 复制，或使用系统复制菜单。');
  };
  const copyOutput = async () => {
    const copied = token, generation = ++copyGeneration;
    if (!copied) return;
    try {
      await navigator.clipboard.writeText(copied);
      if (root.hidden || generation !== copyGeneration) return;
      copyButton.textContent = '已复制';
      announce(state === 'host' ? '邀请已复制，私发给好友后在这里接收回执。' : '回执已复制，请私发给房主并保持此页打开。');
    } catch {
      if (!root.hidden && generation === copyGeneration) selectOutput();
    }
  };
  const outputArea = (wrap, name, copyName) => {
    output = el('textarea', 'output');
    output.rows = 3; output.readOnly = true; output.value = token;
    output.setAttribute('aria-label', name);
    output.spellcheck = false;
    output.autocapitalize = 'off';
    output.addEventListener('click', () => output.select());
    const row = el('div', 'actions');
    copyButton = button(copyName, copyOutput, true);
    copyButton.disabled = !token;
    const select = button('选中文本', selectOutput);
    row.append(copyButton, select);
    wrap.append(output, row);
  };
  const inputArea = (wrap, key, placeholder, action, submitName) => {
    const field = el('textarea', 'input');
    field.rows = 3; field.value = drafts[key];
    field.placeholder = placeholder;
    field.setAttribute('aria-label', placeholder);
    field.spellcheck = false;
    field.autocapitalize = 'off';
    field.autocomplete = 'off';
    field.setAttribute('autocorrect', 'off');
    const row = el('div', 'actions');
    const submit = button(submitName, () => call(action, field.value.trim()), true);
    submit.disabled = !field.value.trim();
    if (key === 'invite') { inviteField = field; inviteSubmit = submit; }
    const refresh = () => { drafts[key] = field.value; submit.disabled = !field.value.trim(); };
    field.addEventListener('input', refresh);
    const paste = button('粘贴', async () => {
      try {
        const pasted = await navigator.clipboard.readText();
        if (!field.isConnected || root.hidden) return;
        if (pasted) { field.value = pasted; refresh(); announce('已粘贴，确认连接即可。'); }
        field.focus();
      } catch {
        if (!field.isConnected || root.hidden) return;
        field.focus(); announce('在输入框中粘贴好友发来的完整内容。');
      }
    });
    row.append(submit, paste); wrap.append(field, row);
  };
  const waiting = text => {
    const row = el('div', 'waiting');
    const pulse = el('span', 'pulse'); pulse.setAttribute('aria-hidden', 'true');
    row.append(pulse, el('span', 'waiting-text', text));
    content.append(row);
  };
  const back = () => {
    const row = el('div', 'footer-actions');
    row.append(button('返回', () => call('back'))); content.append(row);
  };
  function render() {
    content.replaceChildren(); output = null; copyButton = null; inviteField = null; inviteSubmit = null;
    if (state === 'choose') {
      const host = section('01', '发邀请给好友', '协作可携带自己的配装，战绩仅计入本房间。');
      host.append(button('创建邀请', () => call('create'), true));
      const join = section('02', '收到好友邀请', '粘贴邀请链接或完整邀请文本。');
      inputArea(join, 'invite', '在这里粘贴好友的邀请', 'join', '加入好友对局');
    } else if (state === 'host') {
      const invite = section('01', '发送邀请', '将完整邀请私发给一位好友。');
      outputArea(invite, '完整邀请链接', '复制邀请');
      const receipt = section('02', '接收好友回执', '好友加入后会生成回执，粘贴到这里建立直连。');
      inputArea(receipt, 'receipt', '在这里粘贴好友的完整回执', 'accept', '连接好友');
      back();
    } else if (state === 'guest') {
      const receipt = section('01', '回执发给房主', '把回执私发给房主，保持此页打开。');
      outputArea(receipt, '完整回执', '复制回执');
      waiting('等待房主确认连接'); back();
    } else if (state === 'waiting') {
      waiting('正在建立连接，请保持此页打开。');
      back();
    } else if (state === 'paired') {
      if(kits)roomLoadouts(content,kits.own,kits.other,kits.isHost);
      waiting('等待房主选择行动方式');back();
    } else if (state === 'ready') {
      if(kits)roomLoadouts(content,kits.own,kits.other,kits.isHost);
      const coop = section('01', '双人协作', '4 分钟内搜集物资，互相掩护，在同一地点撤离。');
      coop.append(button('一起撤离', () => call('start', 'team'), true));
      const versus = section('02', '好友对抗', '3 分钟内率先携物撤离或击倒对方即可获胜。');
      versus.append(button('对抗开局', () => call('start', 'duel')));
      back();
    } else {
      const error = section('!', '连接中断', '重新开始后，可以创建或加入好友的对局。');
      error.append(button('重试', () => call('back'), true));
    }
  }
  function show(nextState, nextToken = '', message = '') {
    const opening = root.hidden, changed = state !== nextState;
    if (opening) savedFocus = document.activeElement;
    if(nextState==='choose')kits=null;
    const connected=nextState==='ready'||nextState==='paired';
    title.textContent=nextState==='ready'?'选择行动':nextState==='paired'?'好友已连接':'好友联机 · 京师广场';
    rule.hidden=privacy.hidden=connected;
    if(changed)panel.scrollTop=0;
    token = String(nextToken || ''); copyGeneration++;
    if (changed || opening) { state = nextState; render(); }
    else {
      if (output) output.value = token;
      if (copyButton) { copyButton.disabled = !token; copyButton.textContent = state === 'host' ? '复制邀请' : '复制回执'; }
    }
    announce(message); root.hidden = false;
    panel.dataset.state = state;
    if (opening || changed) panel.focus({ preventScroll: true });
    if (state === 'choose' && focusInvite) focusJoin();
  }
  function focusJoin() {
    if (!inviteField || !inviteSubmit) return;
    (inviteSubmit.disabled ? inviteField : inviteSubmit).focus({ preventScroll: true });
    inviteSubmit.scrollIntoView({ block: 'nearest' });
    focusInvite = false;
  }
  function seedInvite(value) {
    drafts.invite = String(value || '');
    focusInvite = !!drafts.invite.trim();
    if (state === 'choose' && !root.hidden && inviteField) {
      inviteField.value = drafts.invite;
      inviteSubmit.disabled = !drafts.invite.trim();
      if (focusInvite) focusJoin();
    }
  }
  function hide() {
    root.hidden = true; copyGeneration++;
    if (savedFocus?.isConnected) savedFocus.focus({ preventScroll: true });
  }
  close.addEventListener('click', () => call('close'));
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); call('close'); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...panel.querySelectorAll('button:not(:disabled), textarea, [tabindex="0"]')];
    const first = focusable[0], last = focusable.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
      event.preventDefault(); last?.focus();
    } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === panel)) {
      event.preventDefault(); first?.focus();
    }
  });
  return { show, hide, seedInvite, setKits };
}

// Local UI events and remote game packets use disjoint prefixes. Unity drains
// this one queue through JingshiNext after installing its own input capture.
function installRaidSession(canvas) {
  const queue = [];
  let peer = null, role = '', opened = false, ready = false, showing = false;
  let generation = 0;
  const initialInvite = location.hash.startsWith('#join=') ? location.hash.slice(6) : '';
  const put = message => queue.push(message);

  function show(state, token = '', message = '') {
    if (!showing) { showing = true; put('@ui'); }
    ui.show(state, token, message);
  }
  function hide() { showing = false; ui.hide(); }
  function detach() {
    generation++;
    const previous = peer;
    peer = null;
    role = ''; opened = ready = false;
    previous?.close();
  }
  function reset(choose) {
    detach();
    queue.length = 0;
    put('@back');
    if (choose) {
      // Force another @ui after @back so Unity resets its previous room state
      // and then releases keyboard capture for the new invitation form.
      showing = false;
      show('choose');
    } else hide();
  }
  function connect(as) {
    reset(false);
    role = as;
    const current = generation;
    const link = new RaidPeer(message => {
      if (peer === link && current === generation) put('>' + message);
    }, state => {
      if (peer !== link || current !== generation) return;
      if (state === 'open') {
        if (!opened) {
          opened = true; put(role === 'host' ? '@host' : '@guest');
          show('waiting', '', '好友已连接，等待房主选择玩法。');
        }
      } else if (state === 'failed' || state === 'closed') {
        const wasOpen = opened;
        detach();
        // Retain queued game events in their arrival order, then notify Unity
        // that the already-connected peer has gone away.
        if (wasOpen) {
          put('@dropped');
          if (!showing) return;
        }
        show('error', '', wasOpen ? '好友已离开本次对局。' : '直连已中断，可重新建立邀请。');
      } else if (state === 'connecting' && !opened) show('waiting');
    });
    peer = link;
    show('waiting');
    return {link, current};
  }
  async function perform(as, token) {
    const {link, current} = connect(as);
    try {
      const description = as === 'host' ? await link.offer() : await link.answer(token);
      if (peer !== link || generation !== current) return;
      if (as === 'host') {
        const invite = new URL(location.href);
        invite.hash = 'join=' + description;
        show('host', invite.href);
      } else show('guest', description);
    } catch (error) {
      // A user choosing Back cancels the old request. Its rejection belongs to
      // that old connection and does not replace the newly selected screen.
      if (peer === link && generation === current) {
        detach();
        show('error', '', error?.message || '连接已中断，请重新建立邀请。');
      }
    }
  }
  const ui = createRaidRoomUI({
    create: () => perform('host'),
    join: token => perform('guest', token),
    accept: async token => {
      const link = peer, current = generation;
      if (!link || role !== 'host') return;
      ready = false;
      show('waiting');
      try { await link.accept(token); }
      catch (error) {
        if (link === peer && generation === current) {
          detach();
          show('error', '', error?.message || '回执连接已中断。');
        }
      }
    },
    start: mode => {
      if (!peer || !opened || role !== 'host' || !ready) return;
      ready = false;
      show('waiting', '', '正在进入战区。');
      put(mode==='team'?'@squad':'@start');
    },
    back: () => reset(true),
    close: () => reset(false)
  });
  const session = {
    room(command) {
      if(command.startsWith('kits ')) {
        const kits=JSON.parse(command.slice(5));
        ui.setKits(kits);
        if(!kits.isHost)show('paired');
      }
      else if (command === 'open') reset(true);
      else if (command === 'hide') hide();
      else if (command === 'close') { if (peer || showing) reset(false); }
      else if (command === 'ready') {
        ready = !!peer && opened && role === 'host';
        show(ready ? 'ready' : 'waiting');
      } else if (command === 'waiting') {
        ready = false;
        show('waiting');
      }
    },
    send(message) { return peer?.send(message) || false; },
    next() { return queue.length ? queue.shift() : null; },
    close() { if (peer || showing) reset(false); }
  };
  canvas.raidSession = session;
  if (initialInvite) {
    ui.seedInvite(initialInvite);
    history.replaceState(null, '', location.pathname+location.search);
    show('choose', '', '邀请已填好，点击加入好友对局即可生成回执。');
  }
  return session;
}

// The landing page embeds only the game URLs. The campus viewer and its full
// manifest are loaded exclusively by the campus routes.
const $ = id => document.getElementById(id);
const resources = JSON.parse($('raid-resources').textContent);
const params = new URLSearchParams(location.search);
const mode = params.get('mode');
const game = !params.has('shot') && !params.has('region') &&
  (mode === null || mode === 'unity' || mode === 'arena');

if (game) {
  document.body.classList.add('in-game');
  $('raid').hidden = false;
  play().catch(error => {
    console.error(error);
    $('load').querySelector('span').textContent = '载入中断';
    $('load').querySelector('small').textContent = error.message;
    $('deploy').hidden = false;
    $('deploy').onclick = () => location.reload();
  });
} else {
  await import(new URL(resources.gallery,document.baseURI));
}

async function readCover(field) {
  const response = await fetch(resources.cover,{priority:'high'});
  if (!response.ok) throw Error('封面 HTTP ' + response.status);
  field.coverBytes = new Uint8Array(await response.arrayBuffer());
  $('art').src = URL.createObjectURL(new Blob([field.coverBytes], {type:'image/jpeg'}));
}

async function play() {
  const arena = mode === 'arena';
  document.title = arena ? '木铎竞技场 · BNU' : '京师回收线 · Unity';
  const lobby = $('lobby'), field = $('field'), load = $('load');
  const phase = load.querySelector('span'), amount = load.querySelector('b');
  function progress(fraction) {
    load.style.setProperty('--loaded',fraction);
    amount.textContent = Math.floor(fraction*100) + '%';
  }
  if (arena) {
    lobby.querySelector('h1').textContent = '木铎竞技场';
    lobby.querySelector('.mission').textContent = '争夺核心，三局两胜。';
    lobby.querySelector('ol').hidden = true;
    load.querySelector('small').textContent = '蓝方 WASD + F / G　·　橙方方向键 + K / L';
  }

  field.fieldMenu = installFieldPanel(field);
  installRaidSession(field);
  const {loader,streams,bytes} = resources.player;
  let received = 0;
  const moduleAt = path => import(new URL(path,document.baseURI));
  // Keep the order of each Brotli stream while different streams download together.
  async function piece(path) {
    const {default:encoded} = await moduleAt(path);
    received += encoded.length;
    progress(.84*received/bytes);
    phase.textContent = '载入战区　' + (received/1e6).toFixed(1) + ' / ' + (bytes/1e6).toFixed(1) + ' MB';
    const binary = atob(encoded);
    const chunk = new Uint8Array(binary.length);
    for (let i=0;i<binary.length;i++) chunk[i] = binary.charCodeAt(i);
    return chunk;
  }
  const cover = readCover(field);
  const player = moduleAt(loader);
  const parts = Object.entries(streams).map(async ([key,paths]) => {
    const data = await Promise.all(paths.map(piece));
    return [key+'Url',URL.createObjectURL(new Blob(data,{type:'application/octet-stream'}))];
  });
  const [{createUnityInstance}, urls] = await Promise.all([player, Promise.all(parts), cover]);
  field.width = innerWidth;
  field.height = innerHeight;
  phase.textContent = '进入战区';
  await createUnityInstance(field,{
    ...Object.fromEntries(urls), companyName:'BNU Parallel',productName:'Jingshi',
    productVersion:'1.0',autoSyncPersistentDataPath:true,devicePixelRatio:Math.min(devicePixelRatio,1.5)
  }, fraction => progress(.84+.16*fraction));
  lobby.hidden = true;
  if ($('raid-room-overlay').hidden) field.focus();
  for (const [,url] of urls) URL.revokeObjectURL(url);
  URL.revokeObjectURL($('art').src);
}

function installFieldPanel(canvas) {
  const panel = $('field-panel'), proceed = $('fp-continue'), leave = $('fp-leave');
  const audio = $('fp-sound'), look = $('fp-look'), ads = $('fp-ads');
  const tabs = [...panel.querySelectorAll('[role=tab]')];
  const events = [];
  let pause = false;
  function page(active) {
    tabs.forEach(tab => {
      tab.setAttribute('aria-selected', String(tab === active));
      $(tab.getAttribute('aria-controls')).hidden = tab !== active;
    });
  }
  tabs.forEach((tab,index) => {
    tab.onclick = () => page(tab);
    tab.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const other = tabs[1-index];
      page(other);
      other.focus();
    };
  });
  function update(slider, value) {
    slider.value = value;
    const v = Number(slider.value), text = (v/100).toFixed(2)+'×';
    slider.style.setProperty('--at', (v-10)/2.9+'%');
    slider.closest('.fp-setting').querySelector('output').textContent = text;
    slider.setAttribute('aria-valuetext', text);
  }
  [look,ads].forEach((slider,i) => {
    const send = () => events.push((i+1)*1000 + Number(slider.value));
    slider.oninput = () => update(slider,slider.value);
    slider.onchange = send;
    for (const step of [-1,1]) {
      const button = step<0 ? slider.previousElementSibling : slider.nextElementSibling;
      button.onclick = () => {
        update(slider,Number(slider.value)+step*5);
        send();
      };
    }
  });
  $('fp-reset').onclick = () => {
    update(look,100);update(ads,100);
    events.push(4);
  };
  audio.onclick = () => {
    audio.setAttribute('aria-checked', String(audio.getAttribute('aria-checked')==='false'));
    events.push(3);
  };
  function resume() {
    canvas.focus({preventScroll:true});
    if(pause && !document.pointerLockElement) canvas.requestPointerLock?.()?.catch?.(()=>{});
    events.push(1);
  }
  proceed.onclick = resume;
  leave.onclick = () => events.push(2);
  document.addEventListener('keydown', e => {
    if(panel.hidden) return;
    if (e.key==='Escape' || e.code==='KeyP') {
      e.preventDefault();e.stopImmediatePropagation();
      if(!e.repeat) resume();
    }
    if (e.key==='Tab') {
      const controls = [...panel.querySelectorAll('button,input,a')].filter(el=>el.getClientRects().length);
      const i=controls.indexOf(document.activeElement);
      if (i<0 || (i===0 && e.shiftKey) || (i===controls.length-1 && !e.shiftKey)) {
        e.preventDefault();
        controls[e.shiftKey?controls.length-1:0].focus();
      }
    }
  },true);
  return {
    present(kind, normal, scope, muted, seconds, value, hp, items) {
      events.length = 0;
      panel.hidden = !kind;
      if (!kind) {
        canvas.focus({preventScroll:true});
        return;
      }
      pause = kind!==2;
      page(tabs[0]);
      $('fp-title').textContent = kind===4 ? '对局设置' : pause ? '行动暂停' : '游戏设置';
      $('fp-mode').textContent = kind===4 ? '好友联机 · 对局继续计时' : pause ? kind===3?'高危合约':'标准行动' : '行动大厅';
      $('fp-time').previousElementSibling.textContent = kind===4 ? '当前生命' : '剩余时间';
      $('fp-stats').hidden = leave.hidden = !pause;
      $('fp-credit').hidden = $('fp-mark').hidden = pause;
      $('fp-time').textContent = kind===4 ? String(hp) : String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
      $('fp-value').textContent = value.toLocaleString('zh-CN');
      proceed.querySelector('span').textContent = pause ? '继续行动' : '返回大厅';
      proceed.querySelector('path').setAttribute('d',pause?'M5 3.4 20 12 5 20.6Z':'M12 3 3 12l9 9 2-2-5.6-5.6H21v-2.8H8.4L14 5Z');
      update(look,normal);update(ads,scope);
      audio.setAttribute('aria-checked',String(!muted));
      panel.tabIndex=-1;
      panel.focus({preventScroll:true});
    },
    read() {return events.shift() || 0;}
  };
}
