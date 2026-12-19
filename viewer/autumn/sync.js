/* 京师秋日 · 房主权威状态。同一房间内，所有设备和房主都调用相同逻辑。 */
(() => {
  'use strict';
  const clean = (s, n) => typeof s === 'string'
    ? Array.from(s.replace(/[\p{C}<>"'&`]/gu, '').trim()).slice(0, n).join('') : '';
  const num = (x, min, max, fallback) => Number.isFinite(x) && x >= min && x <= max ? x : fallback;
  const makeId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)),
    n => n.toString(16).padStart(2, '0')).join('');
  const clone = obj => JSON.parse(JSON.stringify(obj));

  function roomState() {
    const members = new Map(), players = new Map(), plots = new Map(), orders = new Map();
    const events = [];
    let seq = 0;
    function log(text) {
      events.push({id: ++seq, text});
      if (events.length > 8) events.shift();
    }
    function act({id, nick}, a) {
      const {target, type} = a;
      const own = plots.get(id), mine = orders.get(id);
      switch (type) {
        case 'plant': {
          if (own) return '你的花圃里已经种下了郁金香。';
          const color = a.color ?? 0;
          if (![0, 1, 2].includes(color)) return '请选择一种花色。';
          plots.set(id, {owner:id, nick, stage:1, color, watered:false, helpers:[]});
          log(nick + ' 种下了一株郁金香。');
          break;
        }
        case 'water': {
          const plant = plots.get(target);
          if (!plant || plant.stage === 3) return '这块地现在无需浇水。';
          if (!plant.watered) {
            plant.watered = true;
            if (target !== id) plant.helpers.push(id);
            log(nick + ' 给' + (target === id ? '自己' : plant.nick) + '的郁金香浇了水。');
          }
          break;
        }
        case 'next':
          if (own && own.watered && own.stage < 3) {
            own.stage++;
            own.watered = false;
            own.helpers = [];
            if (own.stage === 3) log(nick + ' 的郁金香开花了！');
          }
          break;
        case 'harvest':
          if (!own || own.stage < 3) return '等自己的郁金香开花后再来采摘吧。';
          plots.delete(id);
          log(nick + ' 收获了郁金香。');
          break;
        case 'request':
          if (mine) return '你还有一份带饭单。';
          orders.set(id, {id:makeId(), owner:id, nick, status:'open', helper:'', helperName:''});
          log(nick + ' 想请同学帮忙带饭。');
          break;
        case 'fulfill': {
          const order = [...orders.values()].find(item => item.id === target);
          if (!order || order.status !== 'open') return '这份带饭单已被接走或取消。';
          if (order.owner === id) return '等其他同学来接单吧。';
          Object.assign(order, {status:'done', helper:id, helperName:nick});
          log(nick + ' 给' + order.nick + '带了饭。');
          break;
        }
        case 'claim':
          if (!mine || mine.id !== target || mine.status !== 'done') return '请领取自己的已送达餐食。';
          orders.delete(id);
          log(nick + ' 收到了' + mine.helperName + '带的饭。');
          break;
        case 'cancel':
          if (!mine || mine.status !== 'open' || (target && mine.id !== target)) return '只可取消自己的待接单。';
          orders.delete(id);
          log(nick + ' 取消了带饭请求。');
          break;
        case 'say': {
          const msg = clean(a.text, 48);
          if (!msg) return '请说点什么吧。';
          log(nick + ' · ' + msg);
          break;
        }
        default: return '未知的联机操作。';
      }
      return '';
    }
    return (uid, data, now) => {
      for (const [key, entry] of players) {
        if (now - entry.last >= 8000) players.delete(key);
      }
      if (!players.has(uid) && players.size >= 8) return {error:'这个房间已满 8 人，换个房间码试试吧。'};
      if (!members.has(uid)) {
        if (members.size >= 256) return {error:'本房间的历史角色已达上限，请换个房间码。'};
        members.set(uid, {id:makeId(), used:new Map()});
      }
      const {id, used} = members.get(uid);
      const nick = clean(data.nick, 16) || '同学' + id.slice(0, 4);
      const at=data.indoor;
      const indoor=['class','food','garden','dorm','bath','lift'].includes(at?.name) ? {
        name:at.name,zone:clean(at.zone,24),x:num(at.x,0,368,184),y:num(at.y,0,240,120),
        dir:['up','down','left','right'].includes(at.dir)?at.dir:'down',
        frame:Math.trunc(num(at.frame,0,4,0))
      } : null;
      const player = {indoor,
        id, nick, style:Math.trunc(num(data.style, 0, 143, 0)),
        x:num(data.x, 0, 1920, 584), y:num(data.y, 0, 1992, 1717),
        dir:['left','right','up','down'].includes(data.dir) ? data.dir : 'down',
        ride:['walk','run','bike'].includes(data.ride) ? data.ride : 'walk',
        place:clean(data.place, 24), day:Math.trunc(num(data.day, 1, 100000, 1)),
        time:num(data.time, 0, 2000, 440)
      };
      if (!players.has(uid)) log(nick + ' 来到了校园。');
      players.set(uid, {player, last:now});
      const a = data.action;
      let error = '';
      if (a != null) {
        if (typeof a.nonce !== 'string' || !/^[A-Za-z0-9_:.\-]{1,80}$/.test(a.nonce)) {
          error = '操作编号无效。';
        } else {
          if (!used.has(a.nonce)) used.set(a.nonce, act(player, a));
          error = used.get(a.nonce);
        }
      }
      const state = {
        you:id, players:Array.from(players.values(), entry => entry.player),
        plots:[...plots.values()], orders:[...orders.values()], events
      };
      if (error) state.error = error;
      return clone(state);
    };
  }
  window.createRoom = (clock = Date.now) => {
    const rooms = new Map();
    return data => {
      if (typeof data?.room !== 'string' || !/^[0-9a-zA-Z]{4,12}$/.test(data.room))
        return {error:'房间码需要 4–12 位英文字母或数字。'};
      if (typeof data.uid !== 'string' || !/^[0-9a-fA-F]{32}$/.test(data.uid))
        return {error:'角色编号无效。'};
      const name = data.room.toUpperCase();
      if (!rooms.has(name)) {
        if (rooms.size >= 128) return {error:'房间数量已达上限，请加入已有房间。'};
        rooms.set(name, roomState());
      }
      return rooms.get(name)(data.uid.toLowerCase(), data, clock());
    };
  };
})();
