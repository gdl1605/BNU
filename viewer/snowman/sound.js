// 《雪人不在家》 · 原创三拍子小曲和拟音，使用 Web Audio 实时演奏。
(() => {
  'use strict';
  let ctx, master, space, room, snow, score, timer;
  let active = false, silent = false, stage = 0, next = 0, tick = 0;
  let foot = 0;
  const last = new Map();
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const gain = (level, out) => {
    const g = ctx.createGain();
    g.gain.value = level;
    if (out) g.connect(out);
    return g;
  };
  const filter = (type, freq, q, out) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    f.connect(out);
    return f;
  };
  function envelope(when, duration, amplitude, attack, out) {
    const v = gain(0, out);
    v.gain.setValueAtTime(0, when);
    v.gain.linearRampToValueAtTime(amplitude, when + attack);
    v.gain.exponentialRampToValueAtTime(0.00001, when + duration);
    return v;
  }
  function tone(at, freq, length, volume, shape = 'sine', out = room, end = freq, attack = 0.008) {
    const s = ctx.createOscillator();
    s.type = shape;
    s.frequency.setValueAtTime(freq, at);
    if (end !== freq) s.frequency.exponentialRampToValueAtTime(end, at + length * 0.7);
    s.connect(envelope(at, length, volume, attack, out));
    s.start(at);
    s.stop(at + length + 0.01);
  }
  function fluff(at, freq, duration, vol, attack = 0.015, q = 0.78) {
    const src = ctx.createBufferSource();
    src.buffer = snow;
    src.connect(filter('bandpass', freq, q, envelope(at, duration, vol, attack, master)));
    src.start(at, Math.random() * 2);
    src.stop(at + duration + 0.01);
  }
  // Felt mallets with a quiet, quickly fading upper partial.
  function key(at, n, length, vol, out = room, glass = false) {
    const f = hz(n);
    tone(at, f, length, vol, 'sine', out, f, 0.012);
    tone(at, f * (glass ? 2.37 : 2.002), length * 0.41, vol * (glass ? 0.12 : 0.19), 'sine', out);
    tone(at, f * 0.999, length * 0.28, vol * 0.17, 'triangle', out, f, 0.005);
  }
  function cue(at, notes, gap, vol, len = 1) {
    notes.forEach((n, i) => key(at + gap * i, n, len, vol, room, true));
  }
  // The walking figure in the first eight bars becomes an answer in the next eight.
  // Each row holds a bass, two inner voices and two sparse sequences of eighth notes.
  const music = [
    [38, 57, 66, [74, 0, 0, 76, 78, 0], [0, 0, 69, 73, 74, 0]],
    [43, 59, 62, [71, 0, 0, 0, 69, 0], [76, 0, 0, 74, 71, 0]],
    [42, 57, 62, [66, 0, 69, 0, 74, 0], [69, 0, 66, 0, 0, 0]],
    [40, 55, 62, [0, 0, 0, 71, 69, 0], [0, 0, 67, 69, 71, 0]],
    [35, 54, 62, [66, 0, 0, 0, 69, 71], [74, 0, 73, 0, 69, 0]],
    [43, 57, 59, [74, 0, 0, 0, 76, 0], [71, 0, 0, 0, 67, 0]],
    [45, 55, 61, [73, 0, 69, 0, 0, 0], [69, 0, 0, 73, 76, 0]],
    [38, 54, 57, [62, 0, 0, 0, 0, 0], [74, 0, 0, 0, 0, 0]]
  ];
  function beat(i, at) {
    const bar = Math.floor(i / 6) % 16;
    const pos = i % 6;
    const [bass, v1, v2, a, b] = music[bar % 8];
    const note = (bar < 8 ? a : b)[pos];
    const root = [0, 3, -2][stage];
    const quiet = bar % 8 === 7;
    if (pos === 0) {
      tone(at, hz(bass + root), 2.05, 0.057, 'triangle', score, hz(bass + root), 0.065);
      if (stage === 2) {
        tone(at, hz(v1 + root), 2.85, 0.025, 'sine', score, hz(v1 + root + 0.03), 0.5);
        tone(at, hz(v2 + root), 2.55, 0.019, 'sine', score, hz(v2 + root - 0.03), 0.45);
      }
    }
    if (!quiet && (pos === 2 || pos === 4)) {
      key(at + 0.016, (pos === 2 ? v1 : v2) + root, stage === 1 ? 0.66 : 1.45, 0.024, score);
      if (stage === 1 && pos === 2) key(at + 0.065, v2 + root, 0.6, 0.016, score);
    }
    if (note) {
      const vol = [0.044, 0.034, 0.036][stage] * (pos === 0 ? 1 : 0.81);
      key(at, note + root, [1.55, 0.94, 2.05][stage], vol, score, bar >= 8 || stage === 2);
      if (stage === 1 && pos === 0) key(at + 0.11, note + root - 12, 0.45, vol * 0.5, score);
    }
  }
  function schedule() {
    if (!ctx || ctx.state !== 'running' || document.hidden || silent) return;
    const now = ctx.currentTime;
    if (next < now) next = now + 0.025;
    while (next < now + 0.18) {
      beat(tick, next);
      next += 30 / [84, 102, 77][stage] * (tick % 2 ? 0.96 : 1.04);
      tick++;
    }
  }
  function fade(g, value, speed) {
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setTargetAtTime(value, ctx.currentTime, speed);
  }
  function changeScore() {
    if (score) {
      const old = score;
      fade(old, 0, 0.12);
      setTimeout(() => old.disconnect(), 850);
    }
    score = gain(0, room);
    fade(score, 0.86, 0.28);
    tick = 0;
    next = ctx.currentTime + 0.28;
  }
  function setup() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = gain(0, ctx.destination);
    room = gain(1, master);
    space = ctx.createDelay(1);
    space.delayTime.value = 0.227;
    room.connect(space);
    const reflections = filter('lowpass', 1850, 0.6, gain(0.145, master));
    space.connect(reflections);
    reflections.connect(gain(0.19, space));
    snow = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
    const samples = snow.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const breeze = ctx.createBufferSource();
    breeze.buffer = snow;
    breeze.loop = true;
    const wind = gain(0.045, master);
    breeze.connect(filter('bandpass', 390, 0.85, wind));
    const sway = ctx.createOscillator();
    sway.frequency.value = 0.087;
    sway.connect(gain(0.017, wind.gain));
    sway.start();
    breeze.start();
    changeScore();
  }
  function update() {
    if (!ctx || !active) return;
    if (document.hidden || silent) {
      clearInterval(timer);
      timer = null;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(0, ctx.currentTime);
      if (ctx.state !== 'closed') ctx.suspend().catch(() => {});
      return;
    }
    fade(master, 0.83, 0.036);
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (timer == null) timer = setInterval(schedule, 85);
  }
  document.addEventListener('visibilitychange', update);
  function start() {
    if (active && (silent || (ctx && ctx.state === 'running'))) return;
    active = true;
    if (!ctx && !silent) {
      try { setup(); } catch { return; }
    }
    update();
  }
  function play(name) {
    if (!ctx || silent || document.hidden || !active) return;
    const at = ctx.currentTime + 0.009;
    const previous = last.get(name);
    if (previous !== undefined && at - previous < (name === 'step' ? 0.115 : 0.07)) return;
    last.set(name, at);
    switch (name) {
      case 'step':
        foot = 1 - foot;
        fluff(at, 810 + foot * 380, 0.19, 0.21);
        fluff(at + 0.025, 280 + foot * 65, 0.185, 0.23, 0.016);
        tone(at, 162 - foot * 13, 0.12, 0.052, 'sine', master, 78);
        break;
      case 'leaf':
        fluff(at, 2150, 0.23, 0.074);
        cue(at, [76, 83, 88], 0.075, 0.099, 0.98);
        break;
      case 'look':
        tone(at, 440, 0.17, 0.09, 'triangle', room, 578);
        tone(at + 0.126, 580, 0.31, 0.097, 'sine', room, 784);
        break;
      case 'freeze':
        fluff(at, 1750, 0.23, 0.16, 0.008);
        key(at + 0.012, 81, 0.48, 0.074, room, true);
        break;
      case 'caught':
        tone(at, 391, 0.42, 0.113, 'triangle', room, 196, 0.03);
        tone(at + 0.24, 207, 0.49, 0.096, 'triangle', room, 109);
        fluff(at + 0.36, 380, 0.48, 0.27);
        break;
      case 'win':
        cue(at, [66, 69, 74, 78, 81], 0.115, 0.104, 1.21);
        [50, 62, 69, 74, 86].forEach((n, i) => key(at + 0.79 + i * 0.03, n, 2.4, 0.074));
        break;
      case 'tap':
        tone(at, 645, 0.15, 0.084, 'sine', master, 470);
        break;
      case 'bell':
        [74, 81, 86].forEach((n, i) => key(at + i * 0.017, n, 2.35, 0.086 / (1 + i * 0.45), room, true));
        break;
      case 'friend':
        cue(at, [69, 76, 74], 0.14, 0.088, 1.1);
        cue(at + 0.54, [78, 81], 0.12, 0.068, 1.35);
        break;
      case 'start':
        cue(at, [62, 69, 74], 0.11, 0.085, 1.14);
        break;
      case 'slide':
        fluff(at, 1250, 0.74, 0.18, 0.15);
        fluff(at + 0.12, 570, 0.59, 0.14, 0.14);
        tone(at + 0.02, 478, 0.45, 0.038, 'sine', room, 224, 0.087);
        break;
    }
  }
  window.Foley = {
    start, play,
    mute(value) {
      silent = Boolean(value);
      if (active && !silent && !ctx) start();
      else update();
    },
    scene(index) {
      const nextStage = Math.max(0, Math.min(2, index | 0));
      if (nextStage === stage) return;
      stage = nextStage;
      if (ctx) changeScore();
    }
  };
})();
