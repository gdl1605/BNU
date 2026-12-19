// Short, cached mono cues. Creating and resuming the audio context requires a user gesture.
const sfx = (() => {
  let ctx,
    enabled = true;
  const cache = new Map(),
    voices = new Set();
  const tau = Math.PI * 2,
    sin = Math.sin;
  const todo = [
    'start',
    'jump',
    'flap',
    'click',
    'caw',
    'splat',
    'break',
    'pause',
    'shield',
    'lost',
    'milestone',
  ];
  let queued = false;
  let standalone = typeof window !== 'undefined' && typeof window.AudioBuffer === 'function';
  function schedule() {
    if (queued || !enabled || !todo.length || (!standalone && !ctx)) return;
    queued = true;
    if (window.requestIdleCallback) window.requestIdleCallback(prepare, { timeout: 600 });
    else setTimeout(prepare, 22);
  }
  // Render at most one cue per idle slot. Never synthesize on the input path.
  function prepare(deadline) {
    queued = false;
    if (!enabled) return;
    if (deadline && !deadline.didTimeout && deadline.timeRemaining() < 3) return schedule();
    try {
      const name = todo[0];
      cache.set(name, render(name));
      todo.shift();
    } catch (_) {
      // Older WebKit needs createBuffer() from a gesture-unlocked context.
      if (!standalone) return;
      standalone = false;
    }
    schedule();
  }
  function unlock() {
    if (!enabled) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!ctx || ctx.state === 'closed') {
        try {
          ctx = new Audio({ latencyHint: 'interactive' });
        } catch (_) {
          ctx = new Audio();
        }
        schedule();
        const silent = ctx.createBufferSource();
        silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
        silent.connect(ctx.destination);
        silent.start();
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch (_) {}
  }
  function setEnabled(value) {
    enabled = !!value;
    if (enabled) schedule();
    if (!enabled) {
      for (const voice of voices) {
        try {
          voice.stop();
        } catch (_) {}
      }
      voices.clear();
    }
  }
  function render(name) {
    const rate = 24000,
      length = rate * 0.6;
    const buf = standalone
      ? new window.AudioBuffer({ numberOfChannels: 1, length, sampleRate: rate })
      : ctx.createBuffer(1, length, rate);
    const samples = buf.getChannelData(0);
    let end = 0;
    function layer(delay, length, sound) {
      const start = Math.round(delay * rate),
        size = Math.round(length * rate);
      for (let i = 0; i < size; ++i) {
        const t = i / rate;
        const env = Math.min(1, t * 340, ((size - i) * 80) / rate);
        samples[start + i] += env * sound(t, i / size);
      }
      end = Math.max(end, start + size);
    }
    // A triangle core and two odd harmonics give the notes a soft, chippy edge.
    function tone(at, dur, a, b = a, vol = 0.105) {
      layer(at, dur, (t, u) => {
        const p = tau * t * (a + (b - a) * u * 0.5);
        const wave = 1 - 4 * Math.abs(Math.round(p / tau) - p / tau);
        return vol * (0.8 * wave + 0.26 * sin(3 * p) + 0.12 * sin(5 * p)) * (1 - 0.65 * u);
      });
    }
    function notes(step, ...hz) {
      hz.forEach((f, i) => tone(i * step, step * (i === hz.length - 1 ? 1.6 : 0.94), f));
    }
    function caw(at, dur, base) {
      let phase = 0,
        grit = 0;
      layer(at, dur, (t, u) => {
        // Noisy attack, an upward scoop, then a ragged downward pitch bend.
        grit += 0.38 * (Math.random() * 2 - 1 - grit);
        const rough = sin(tau * 36 * t + sin(82 * t));
        const pitch = base * (1 + 0.34 * Math.min(1, 9 * u) - 0.46 * u * u + 0.06 * rough + 0.09 * grit);
        phase += (tau * pitch) / rate;
        const rasp =
          0.34 * sin(phase) + 0.56 * sin(2 * phase) + 0.28 * sin(3 * phase) + 0.18 * sin(5 * phase);
        const voice = rasp * (0.79 + 0.21 * rough) + grit * (0.32 + 1.45 * Math.exp(-t * 65));
        return 0.115 * voice * Math.min(1, 4 * (1 - u));
      });
    }
    switch (name) {
      case 'start':
        notes(0.073, 392, 523, 659, 784);
        break;
      case 'jump':
        tone(0, 0.115, 330, 880);
        tone(0.112, 0.052, 880, 988, 0.046);
        break;
      case 'flap':
        tone(0, 0.075, 690, 1240, 0.075);
        tone(0.067, 0.069, 1040, 1570, 0.065);
        break;
      case 'caw':
        caw(0, 0.23, 378);
        caw(0.298, 0.172, 331);
        break;
      case 'splat':
        layer(0, 0.092, (t, u) => 0.1 * (Math.random() * 2 - 1) * (1 - u) ** 2);
        tone(0, 0.115, 224, 58, 0.125);
        tone(0.046, 0.048, 370, 198, 0.065);
        tone(0.098, 0.07, 460, 150, 0.05);
        break;
      case 'shield':
        notes(0.052, 659, 988, 1319, 1568);
        break;
      case 'break':
        [1180, 784, 494, 277].forEach((f, i) => tone(0.048 * i, 0.083, f, f * 0.58, 0.08));
        break;
      case 'milestone':
        notes(0.082, 784, 1047, 1319);
        break;
      case 'lost':
        notes(0.12, 392, 330, 262);
        tone(0.364, 0.221, 196, 88);
        break;
      case 'pause':
        notes(0.063, 659, 494);
        break;
      case 'click':
        tone(0, 0.049, 770, 655, 0.068);
        break;
      default:
        return;
    }
    return { buf, duration: end / rate };
  }
  function play(name) {
    if (!enabled || !ctx || ctx.state === 'closed') return;
    try {
      const cue = cache.get(name);
      if (!cue) {
        const i = todo.indexOf(name);
        if (i > 0) todo.unshift(todo.splice(i, 1)[0]);
        return;
      }
      if (voices.size >= 4) {
        const oldest = voices.values().next().value;
        oldest.stop();
        voices.delete(oldest);
      }
      const voice = ctx.createBufferSource();
      voice.buffer = cue.buf;
      voice.connect(ctx.destination);
      voice.onended = () => voices.delete(voice);
      voices.add(voice);
      voice.start(0, 0, cue.duration);
    } catch (_) {}
  }
  schedule();
  return { unlock, setEnabled, play };
})();

export { sfx };
