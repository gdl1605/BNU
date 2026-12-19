// 《雪人不在家》 · 原创三拍子小曲和拟音，使用 Web Audio 实时演奏。
(() => {
  'use strict';
  let ctx, master, space, room, snow, score, timer;
  let active = false, silent = false, paused = false, stage = 0, next = 0, tick = 0;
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
  const tempo = [84, 102, 77, 78, 69, 72, 112, 81, 104, 108, 90, 76, 67, 88, 82];
  // The same three-beat step underpins each chapter. Numbers are MIDI pitches.
  // The gaps leave space for footsteps, glances, and interactive bells.
  const courtyard = [
    [66,69,0, 0,62,0], [0,59,0, 62,64,0],
    [66,0,69, 0,66,0], [64,0,0, 0,62,0],
    [59,62,0, 0,66,0], [67,0,0, 71,69,0],
    [64,0,0, 61,0,0], [62,0,0, 0,0,0]
  ];
  const festival = [
    [74,0,78, 76,74,0], [71,0,69, 0,71,0],
    [74,76,78, 0,81,0], [76,0,74, 0,0,0],
    [71,0,74, 78,0,74], [76,74,0, 0,71,0],
    [69,0,71, 74,76,0], [74,0,0, 0,0,0]
  ];
  function chapterBeat(i, at) {
    const bar = Math.floor(i / 6) % 8, pos = i % 6;
    const [bass, v1, v2] = music[bar];
    const root = [3, -2, 0, 2, -3, 0][stage - 3];
    const ice = stage === 6, warm = stage === 8, busy = ice || warm;
    const soft = stage === 4 || stage === 5;
    const phrase = busy ? festival : courtyard;
    const note = phrase[bar][pos];
    const reply = (Math.floor(i / 48) % 2) !== 0;
    if (pos === 0) {
      const f = hz(bass + root);
      tone(at, f, busy ? 1.1 : 2.6, soft ? 0.029 : 0.05, 'triangle', score, f, 0.039);
      if (stage === 7 || stage === 4) {
        // A soft sustained chord behind the little camera waltz.
        const n = hz(v1 + root);
        tone(at, n, 2.45, 0.018, 'sine', score, n * 1.003, 0.44);
        tone(at, hz(v2 + root), 2.55, 0.015, 'sine', score, hz(v2 + root) * 0.999, 0.55);
      }
      if (warm && bar !== 7) {
        tone(at, 145, 0.25, 0.041, 'sine', score, 64, 0.006);
        key(at + 0.06, v1 + root, 0.38, 0.021, score);
      }
    }
    if (bar !== 7 && (pos === 2 || pos === 4) && (!soft || pos === 4)) {
      const n = (pos === 2 ? v1 : v2) + root;
      key(at + 0.024, n, busy ? 0.58 : 1.32, soft ? 0.013 : 0.022, score);
      if (ice && pos === 4) key(at + 0.1, n + 12, 0.41, 0.012, score, true);
    }
    if (!note || (soft && pos % 2 === 1)) return;
    if (stage === 5 && pos !== 0) return;
    const pitch = note + root + (stage === 4 || stage === 7 ? 12 : 0);
    const length = [1.11, 1.85, 2.6, 0.68, 2.25, 0.94][stage - 3];
    const offset = stage === 3 && pos % 2 === 1 ? 0.056 : 0;
    key(at + offset, pitch, length, soft ? 0.019 : busy ? 0.035 : 0.038, score, ice || stage === 7 || reply);
    if (warm && (pos === 0 || pos === 3)) {
      key(at + 0.032, pitch - 12, 0.68, 0.029, score);
      if (reply) key(at + 0.14, pitch, 0.64, 0.014, score, true);
    }
  }
  // The two new chapters share a rising three-note motif. On the lake the
  // reflection answers in contrary motion. The last scene recalls the opening.
  const fair = [
    [38,57,66, [62,64,66, 0,69,0]],
    [42,57,62, [74,0,69, 0,66,0]],
    [43,59,62, [67,0,71, 0,74,0]],
    [45,61,64, [76,0,73, 71,69,0]],
    [47,62,66, [71,0,69, 0,66,0]],
    [40,55,62, [64,66,67, 0,71,0]],
    [45,57,64, [69,0,64, 0,61,0]],
    [38,54,57, [62,0,0, 0,0,0]]
  ];
  const letters = [
    [35,54,62, [0,0,66, 0,69,0]],
    [43,55,62, [71,0,0, 0,67,0]],
    [38,57,66, [66,0,62, 0,0,64]],
    [45,57,61, [64,0,0, 0,69,0]],
    [47,54,62, [71,0,74, 0,78,0]],
    [43,59,62, [76,0,74, 0,71,0]],
    [45,57,64, [69,0,0, 73,0,0]],
    [38,54,57, [74,0,0, 0,0,0]]
  ];
  function winterBeat(i,at) {
    const bar = Math.floor(i/6)%8, pos = i%6, repeat = (i%96)>=48;
    const [bass,lo,hi,melody] = (stage<12 ? fair : stage===14 ? music : letters)[bar];
    const bowling=stage===9, print=stage===10, lake=stage===11;
    const star=stage===12, post=stage===13, lastScene=stage===14;
    const root=[0,5,-2,2,-2,0][stage-9];
    const eighth=30/tempo[stage];
    if(pos===0){
      const f=hz(bass+root);
      tone(at, f, bowling ? .75 : 2.4, bowling ? .046 : .035, 'triangle', score, f, .045);
      if(lake || star || lastScene) {
        for(const n of [lo,hi]) {
          const hz0=hz(n+root);
          tone(at,hz0,3.1,.017,'sine',score,hz0*1.004,.48);
        }
      }
    }
    if(bar!==7) {
      if(bowling && (pos===0 || pos===3)){
        tone(at,130,.15,.044,'sine',score,59,.005);
        key(at+.02,lo,.35,.022,score);
      }
      if(print && pos%2===0)key(at+.025,[lo,hi,lo][pos/2]+root,.52,.021,score);
      if(post && (pos===1 || pos===4))key(at,lo+root,.76,.021,score);
      if(lastScene && pos%2===0)key(at+.02,[lo,hi,lo+12][pos/2],1.7,.021,score,true);
    }
    if(lake){
      if(pos!==0) return;
      const n=melody[0]+root;
      key(at,n+12,2.1,.032,score,true);
      key(at+eighth*2,lo+root,1.3,.021,score);
      key(at+eighth*3,2*(67+root)-n,1.95,.028,score,true);
      return;
    }
    const note=lastScene && repeat ? letters[bar][3][pos] : melody[pos];
    if(!note || (star && pos%2===1))return;
    const pitch=note+root+(star || print || (bowling && repeat) ? 12 : 0);
    const length=bowling ? .54 : star ? 2.9 : print ? 1.18 : 1.64;
    key(at,pitch,length,star ? .026 : .036,score,star || post || lastScene);
    if(post)key(at+eighth*2,pitch-12,.91,.014,score);
    if(lastScene && (pos===0 || pos===4))key(at+.05,pitch-12,1.8,.021,score);
  }
  function beat(i, at) {
    if (stage >= 9) return winterBeat(i, at);
    if (stage >= 3) return chapterBeat(i, at);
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
    if (!ctx || ctx.state !== 'running' || document.hidden || silent || paused) return;
    const now = ctx.currentTime;
    if (next < now) next = now + 0.025;
    while (next < now + 0.18) {
      beat(tick, next);
      next += 30 / tempo[stage] * (tick % 2 ? 0.96 : 1.04);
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
    if (document.hidden || silent || paused) {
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
    if (!ctx || silent || paused || document.hidden || !active) return;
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
      case 'meow': {
        // A two-syllable upward scoop and a falling, closed mouth.
        const f = foot ? 467 : 425;
        const voice = filter('lowpass', 1950, 0.78, room);
        for (const [partial, vol] of [[1, 0.068], [2, 0.026], [3, 0.009]]) {
          const src = ctx.createOscillator();
          src.type = 'sine';
          src.frequency.setValueAtTime(f * 0.75 * partial, at);
          src.frequency.exponentialRampToValueAtTime(f * 1.37 * partial, at + 0.10);
          src.frequency.exponentialRampToValueAtTime(f * 1.23 * partial, at + 0.18);
          src.frequency.exponentialRampToValueAtTime(f * 0.72 * partial, at + 0.42);
          const v = gain(0, voice);
          v.gain.setValueAtTime(0, at);
          v.gain.linearRampToValueAtTime(vol, at + 0.08);
          v.gain.linearRampToValueAtTime(vol * 0.69, at + 0.21);
          v.gain.exponentialRampToValueAtTime(0.00001, at + 0.46);
          src.connect(v);
          src.start(at);
          src.stop(at + 0.47);
        }
        break;
      }
      case 'book':
        fluff(at, 980, 0.17, 0.12, 0.043);
        fluff(at + 0.066, 1830, 0.14, 0.073, 0.022);
        tone(at + 0.116, 258, 0.18, 0.066, 'triangle', master, 118);
        key(at + 0.16, 76, 0.67, 0.055, room);
        break;
      case 'shutter':
        for (const dt of [0, 0.114]) {
          fluff(at + dt, dt ? 1450 : 2460, 0.09, 0.26, 0.002);
          tone(at + dt, dt ? 320 : 555, 0.078, 0.085, 'triangle', master, 160, 0.002);
        }
        key(at + 0.208, 86, 1.4, 0.054, room, true);
        break;
      case 'lantern':
        fluff(at, 520, 0.36, 0.14, 0.075);
        cue(at + 0.025, [62, 69, 78, 81], 0.064, 0.074, 1.15);
        break;
      case 'chime0': case 'chime1': case 'chime2': case 'chime3': case 'chime4': {
        const pitch = [62, 64, 66, 69, 71][+name.slice(-1)];
        const f = hz(pitch);
        key(at, pitch, 2.83, 0.14, room, true);
        tone(at, f * 1.006, 1.92, 0.067);
        tone(at, f * 2.02, 1.32, 0.037);
        tone(at, f * 3.47, 0.49, 0.016);
        fluff(at, 1430, 0.088, 0.065, 0.003);
        break;
      }
      case 'score1': case 'score2': case 'score3': {
        const leaves = +name.slice(-1);
        cue(at, [74, 78, 81].slice(0, leaves), 0.186, 0.095, 1.47);
        if (leaves === 3) key(at + 0.432, 86, 1.88, 0.056, room, true);
        break;
      }
      case 'roll':
        // Snow crunches accelerate as the ball leaves the player.
        fluff(at,480,.88,.24,.17);
        for(const dt of [.0,.16,.30,.42,.52,.61]) {
          tone(at+dt,112+dt*35,.16,.035,'triangle',master,73,.017);
          fluff(at+dt,835+dt*390,.15,.10,.021);
        }
        break;
      case 'strike':
        for(const [dt,f] of [[0,225],[.038,374],[.095,268],[.19,513]]) {
          tone(at+dt,f,.19,.065,'triangle',master,f*.61,.002);
          fluff(at+dt,1660,.085,.09,.003);
        }
        cue(at+.12,[69,74,78],.063,.064,.83);
        break;
      case 'ink':
        fluff(at,928,.16,.117,.015);
        tone(at,291,.12,.04,'triangle',master,142,.009);
        key(at+.025,foot ? 76 : 71,.56,.043,room);
        break;
      case 'reflect':
        key(at,76,1.65,.078,room,true);
        key(at+.122,69,1.6,.071,room,true);
        key(at+.244,64,1.85,.053,room,true);
        break;
      case 'meteor':
        tone(at,1540,.25,.036,'sine',room,659,.025);
        cue(at+.082,[71,76,83],.048,.062,1.05);
        break;
      case 'post':
        fluff(at,1720,.21,.11,.013);
        fluff(at+.073,770,.17,.14,.035);
        tone(at+.112,244,.16,.067,'triangle',master,104,.002);
        cue(at+.175,[64,67,72],.12,.061,1.07);
        break;
      case 'bloom':
        fluff(at,1570,1.19,.085,.37);
        [50,57,62,66,69,74,78,81,86].forEach((n,j) => {
          key(at+.071*j,n,2.2,.06-j*.0027,room,j>4);
        });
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
    pause(value) {
      paused = Boolean(value);
      update();
    },
    scene(index) {
      const nextStage = Math.max(0, Math.min(tempo.length - 1, index | 0));
      if (nextStage === stage) return;
      stage = nextStage;
      if (ctx) changeScore();
    }
  };
})();
