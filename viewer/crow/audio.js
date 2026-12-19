// Synthesised on-device. A band-limited noise bed follows airspeed.
export function audio() {
  let ctx,
    noise,
    wind,
    master,
    next = 0
  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume()
      return
    }
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.46
    master.connect(ctx.destination)
    noise = ctx.createBuffer(1, 2 * ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource(),
      low = ctx.createBiquadFilter()
    source.buffer = noise
    source.loop = true
    low.type = 'lowpass'
    low.frequency.value = 470
    wind = ctx.createGain()
    wind.gain.value = 0.02
    source.connect(low).connect(wind).connect(master)
    source.start()
  }
  function tone(f, to, d, v, wave = 'sine', delay = 0) {
    const t = ctx.currentTime + delay,
      o = ctx.createOscillator(),
      gain = ctx.createGain()
    o.type = wave
    o.frequency.setValueAtTime(f, t)
    o.frequency.exponentialRampToValueAtTime(to, t + d)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(v, t + 0.014)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d)
    o.connect(gain).connect(master)
    o.start(t)
    o.stop(t + d)
  }
  function rush(freq, v, d, delay = 0) {
    const t = ctx.currentTime + delay,
      o = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain()
    o.buffer = noise
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(freq, t)
    filter.frequency.linearRampToValueAtTime(freq * 0.47, t + d)
    gain.gain.setValueAtTime(0.001, t)
    gain.gain.linearRampToValueAtTime(v, t + d * 0.26)
    gain.gain.exponentialRampToValueAtTime(0.001, t + d)
    o.connect(filter).connect(gain).connect(master)
    o.start(t)
    o.stop(t + d)
  }
  function sound(id, n = 0) {
    if (!ctx) return
    switch (id) {
      case 'caw':
        for (const delay of [0, 0.37]) {
          rush(1640, 0.31, 0.33, delay)
          for (let i = 0; i < 12; i++)
            tone(535 - i * 15, 420 - i * 17, 0.082, 0.089, 'sawtooth', delay + i * 0.018)
        }
        break
      case 'yelp':
        tone(350 + n * 9, 970, 0.23, 0.24, 'triangle')
        tone(832, 530, 0.35, 0.21, 'triangle', 0.125)
        break
      case 'score':
        for (let i = 0; i < 3; i++)
          tone(460 * 1.26 ** i + n * 30, 480 * 1.26 ** i + n * 30, 0.26, 0.22, 'sine', 0.067 * i)
        break
      case 'drop':
        tone(650, 105, 0.38, 0.17)
        break
      case 'splat':
        rush(860, 0.78, 0.22)
        tone(184, 43, 0.23, 0.52)
        break
      case 'clank':
        rush(3880, 0.42, 0.27)
        tone(1540, 1220, 0.24, 0.14, 'triangle')
        break
      case 'take':
        tone(360, 810, 0.14, 0.26)
        break
      case 'throw':
        rush(960, 0.46, 0.2)
        break
      case 'eat':
        for (let i = 0; i < 3; i++) rush(2410, 0.58, 0.105, 0.09 * i)
        break
      case 'thud':
        tone(154, 63, 0.17, 0.3)
    }
  }
  function tick(b, paused, menu = false) {
    if (!ctx) return
    master.gain.setTargetAtTime(paused ? 0 : 0.46 * volume, ctx.currentTime, 0.06)
    if (menu) {
      wind.gain.setTargetAtTime(0.017, ctx.currentTime, 0.25)
      return
    }
    wind.gain.setTargetAtTime(0.04 + b.v.length() * 0.012, ctx.currentTime, 0.2)
    if (ctx.currentTime > next) {
      if (b.air && b.power) rush(490, 0.22, 0.19)
      if (!b.air && b.v.length() > 0.5) rush(1220, 0.103, 0.086)
      if (Math.random() < 0.022) {
        tone(2300, 3100, 0.21, 0.043)
        tone(2770, 2100, 0.21, 0.03, 'sine', 0.19)
      }
      next = ctx.currentTime + 0.246
    }
  }
  let volume = 1
  return {
    unlock,
    tick,
    sound,
    setVolume(value) {
      volume = value
    },
  }
}
