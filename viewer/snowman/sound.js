// 《雪人不在家》 · 五章室内乐、尾声与雪地拟音。
(() => {
  'use strict';
  let ctx, master, space, room, snow;
  let active = false, silent = false, paused = false, stage = 0;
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
  // Every scene shares one continuous music and ambience clock.
  // Keep two decoded music tracks and crossfade only when the next is ready.
  let bus,strings,bed,chosen=-1,requested=-1,loading=false,danger=false;
  let musicSerial=0;
  const buffers=new Map(), pending=new Map();
  const preferences={music:.74,effects:.78};
  function fade(g, value, speed) {
    if(!g || !ctx)return;
    const p=g.gain, now=ctx.currentTime;
    if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now);
    else {
      const v=p.value;
      p.cancelScheduledValues(now);
      p.setValueAtTime(v,now)
    }
    p.setTargetAtTime(value,now,speed);
  }
  function mix(){
    fade(master,preferences.effects,.05);
    fade(strings,preferences.music*(danger ? .055 : .86),danger ? .043 : .24);
  }
  async function decode(name){
    if(buffers.has(name))return buffers.get(name);
    if(pending.has(name))return pending.get(name);
    const ready=(async()=>{
      let bytes;
      if(window.WinterSounds?.[name]){
        const bin=atob(window.WinterSounds[name]),arr=new Uint8Array(bin.length);
        for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
        bytes=arr.buffer;
      }else{
        const req=await fetch('./audio/'+name+'.mp3');
        if(!req.ok)throw Error('audio '+req.status);
        bytes=await req.arrayBuffer();
      }
      const decoded=await ctx.decodeAudioData(bytes);
      buffers.set(name,decoded);
      while(buffers.size>2)buffers.delete(buffers.keys().next().value);
      return decoded;
    })();
    pending.set(name,ready);
    try{return await ready}finally{pending.delete(name)}
  }
  function silenceTrack(track,seconds){
    if(!track || !ctx)return;
    fade(track.gain,0,seconds/5);
    try{track.node.stop(ctx.currentTime+seconds)}catch{}
  }
  function track(buffer,out,loop,attack,ch){
    const node=ctx.createBufferSource(), level=gain(0,out);
    node.buffer=buffer;node.loop=loop;node.connect(level);
    const next={node,gain:level,ch};
    node.onended=()=>{
      if(bed===next)bed=null;
      node.disconnect();level.disconnect()
    };
    const at=ctx.currentTime;
    level.gain.linearRampToValueAtTime(1,at+attack);
    node.start(at);
    return next
  }
  function theme(ch,restart=false){
    requested=ch;
    if(!restart&&chosen===ch&&(loading||bed||ch===5))return;
    chosen=ch;const token=++musicSerial;loading=false;
    if(!ctx||!active||silent||ch<0){
      // A new chapter selected during mute will resume with the right theme.
      if(bed&&(bed.ch!==ch||restart)){
        try{bed.node.stop()}catch{}
        bed=null
      }
      return;
    }
    loading=true;
    const name=ch===5?'coda':'ch'+(ch+1);
    decode(name).then(buf=>{
      if(musicSerial!==token)return;
      loading=false;
      if(silent)return;
      const previous=bed;
      bed=track(buf,strings,ch!==5,.58,ch);
      silenceTrack(previous,.82);
      // A chapter lasts several levels. Warm its successor while the player is
      // exploring, so a later story transition can begin without a fetch gap.
      if(ch<5)decode(ch===4?'coda':'ch'+(ch+2)).catch(()=>{});
    }).catch(()=>{if(musicSerial===token){chosen=-1;loading=false}});
  }
  function setup() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    bus=gain(0,ctx.destination);
    strings=gain(0,bus);master=gain(0,bus);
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
    mix();theme(requested>=0?requested:Math.floor(stage/3),true);
  }
  function update() {
    if (!ctx || !active) return;
    if (document.hidden || silent || paused) {
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setValueAtTime(0, ctx.currentTime);
      if (ctx.state !== 'closed') ctx.suspend().catch(() => {});
      return;
    }
    fade(bus, .85, .036);
    // Explicitly queue the newest request even if suspend has not committed yet.
    if (ctx.state !== 'closed') ctx.resume().catch(() => {});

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
      case 'page': fluff(at,1690,.25,.092,.046); fluff(at+.10,960,.29,.072,.075); break;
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
        const catFilter = filter('lowpass', 1950, 0.78, room);
        for (const [partial, vol] of [[1, 0.068], [2, 0.026], [3, 0.009]]) {
          const src = ctx.createOscillator();
          src.type = 'sine';
          src.frequency.setValueAtTime(f * 0.75 * partial, at);
          src.frequency.exponentialRampToValueAtTime(f * 1.37 * partial, at + 0.10);
          src.frequency.exponentialRampToValueAtTime(f * 1.23 * partial, at + 0.18);
          src.frequency.exponentialRampToValueAtTime(f * 0.72 * partial, at + 0.42);
          const v = gain(0, catFilter);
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
  window.Foley={
    start,play,theme,
    configure(opts){
      for(const k of ['music','effects'])if(Number.isFinite(opts[k]))preferences[k]=Math.min(1,Math.max(0,opts[k]));
      mix()
    },
    hush(value){if(danger!==value){danger=value;mix()}},
    mute(value){
      silent=!!value;
      if(active&&!silent&&!ctx)start();else update();
      if(!silent&&ctx&&!loading&&(!bed||bed.ch!==requested))
        theme(requested>=0?requested:Math.floor(stage/3),true);
    },
    pause(value){paused=!!value;update()},
    scene(index){
      stage=Math.max(0,Math.min(14,index|0));danger=false;mix();
      theme(Math.floor(stage/3));
    }
  };
})();
