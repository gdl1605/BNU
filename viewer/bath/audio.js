import frogLaugh from '../audio/frog-laugh.wav'
import { voiceDelay } from './laughTiming.js'

// Two stereo loops keep the shower independent of frame rate and pointer speed.
function waterLoop(ctx, splashes) {
  const rate = 24000
  const n = Math.round(rate * (splashes ? 3.79 : 2.91))
  const buffer = ctx.createBuffer(2, n, rate)
  const left = buffer.getChannelData(0)
  const right = buffer.getChannelData(1)
  const high = splashes ? 0.28 : 0.53
  const low = splashes ? 0.03 : 0.14

  // Filter a shared stream plus independent reflections in each ear.
  let fastL = 0, slowL = 0, fastR = 0, slowR = 0, swell = 0
  for (let i = 0; i < n; i++) {
    const shared = (Math.random() - 0.5) * 1.45
    const l = shared + (Math.random() - 0.5) * 0.55
    const r = shared + (Math.random() - 0.5) * 0.55
    fastL += high * (l - fastL)
    fastR += high * (r - fastR)
    slowL += low * (l - slowL)
    slowR += low * (r - slowR)
    swell += (Math.random() - 0.5) * 0.003 - swell * 0.001
    const volume = (splashes ? 0.13 : 0.18) + swell
    left[i] = (fastL - slowL) * volume
    right[i] = (fastR - slowR) * volume
  }

  if (splashes) {
    // Short resonances rise in pitch as water scatters. Wrap their tails.
    for (let d = 0; d < 380; d++) {
      const start = Math.floor(Math.random() * n)
      const step = (410 + Math.random() * 1360) * 2 * Math.PI / rate
      const pan = Math.random() * 0.7 + 0.15
      const decay = 1 - 1 / (70 + Math.random() * 185)
      let volume = 0.025 + 0.1 * Math.random() ** 2
      for (let i = 0; volume > 0.0001; i++, volume *= decay) {
        const k = (start + i) % n
        const v = volume * Math.sin(step * i * (1 + 0.00042 * i))
        left[k] += v * (1 - pan)
        right[k] += v * pan
      }
    }
  }
  return buffer
}

export function createAudio() {
  let ctx, stream, splash, friction
  let recording, generation = 0
  let enabled = true, spraying = false, impact = 0, lastPop = -1
  let rubbing = '', speed = -1, nextAccent = 0
  const voices = new Set()

  function loop(buffer) {
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const level = ctx.createGain()
    level.gain.value = 0
    source.connect(level).connect(ctx.destination)
    source.start()
    return { source, gain: level.gain }
  }

  function mix() {
    if (!stream || !splash) return
    const on = enabled && spraying
    stream.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.023)
    splash.gain.setTargetAtTime(on ? impact : 0, ctx.currentTime, 0.037)
  }

  function unlock() {
    if (!enabled) return
    try {
      if (!ctx) {
        const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
        if (!Audio) return
        // Match the soundtrack's native sample rate where the device permits.
        try { ctx = new Audio({sampleRate:44100}) }
        catch { ctx = new Audio() }
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
      if (!stream) {
        // The WAV is bundled with the game. Decode it once at the first
        // gesture, well before the last rinse. Decoding detaches its input.
        recording = ctx.decodeAudioData(frogLaugh.slice().buffer).catch(() => null)
        stream = loop(waterLoop(ctx, false))
        splash = loop(waterLoop(ctx, true))
        mix()
      }
    } catch {
      // Sound is optional in restricted webviews.
      ctx?.close?.().catch(() => {})
      ctx = stream = splash = friction = null
    }
  }

  function spray(on) {
    if (spraying === on) return
    spraying = on
    if (!on) impact = 0
    mix()
  }

  function hit(strength) {
    const next = spraying ? Math.round(Math.min(1, Math.max(0, strength || 0)) * 20) / 20 : 0
    if (impact === next) return
    impact = next
    mix()
  }

  function tone(start, hz, endHz, duration, volume, attack = 0.005) {
    const wave = ctx.createOscillator()
    const level = ctx.createGain()
    wave.frequency.setValueAtTime(hz, start)
    wave.frequency.exponentialRampToValueAtTime(endHz, start + duration * 0.36)
    level.gain.setValueAtTime(0, start)
    level.gain.linearRampToValueAtTime(volume, start + attack)
    level.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    wave.connect(level).connect(ctx.destination)
    voices.add(wave)
    wave.onended = () => voices.delete(wave)
    wave.start(start)
    wave.stop(start + duration)
  }

  function pop() {
    if (!enabled || !stream || ctx.currentTime - lastPop < 0.075) return
    lastPop = ctx.currentTime
    const hz = 390 + Math.random() * 190
    tone(lastPop, hz, hz * 2.25, 0.13, 0.115)
  }

  function scrub(tool, active, motion) {
    if (!stream) return
    const next = enabled && active && (tool === 'soap' || tool === 'gel') ? tool : ''
    const pressed = rubbing !== next
    const now = ctx.currentTime
    if (pressed) {
      if (rubbing === 'soap') friction.gain.setTargetAtTime(0, now, 0.014)
      rubbing = next
      speed = -1
      nextAccent = now
    }
    if (!next) return
    const v = Math.round(Math.min(1, Math.max(0, motion || 0)) * 16) / 16
    if (next === 'soap') {
      // Slow the shared noise sample down for a soft cloth-like texture.
      if (!friction) friction = loop(stream.source.buffer)
      if (speed !== v) {
        speed = v
        friction.source.playbackRate.setTargetAtTime(0.24 + 0.36 * v, now, 0.034)
        friction.gain.setTargetAtTime(0.72 * Math.sqrt(v), now, 0.031)
      }
      if (now < nextAccent || (!pressed && v < 0.12)) return
      const hz = 395 + 135 * v + Math.random() * 115
      const slide = Math.random() < 0.55 ? 1.44 : 0.78
      tone(now, hz, hz * slide, 0.185, 0.034 + v * 0.024, 0.027)
      tone(now, hz * 2.03, hz * slide * 2, 0.119, 0.009, 0.018)
      nextAccent = now + 0.47 - 0.27 * v + Math.random() * 0.12
    } else {
      // A short springy pump click on press, then pairs of liquid bubbles.
      if (now < nextAccent) return
      if (pressed) {
        tone(now, 275, 103, 0.105, 0.115, 0.002)
        tone(now + 0.031, 910, 465, 0.046, 0.042, 0.002)
      }
      const t = now + (pressed ? 0.063 : 0)
      const hz = 242 + Math.random() * 115
      tone(t, hz, hz * 2.36, 0.156, 0.09)
      tone(t + 0.096, hz * 1.43, hz * 2.85, 0.127, 0.062)
      nextAccent = t + 0.48 - v * 0.18 + Math.random() * 0.14
    }
  }

  function hush() {
    generation++
    scrub('water', false, 0)
    for (const voice of voices) voice.stop()
    voices.clear()
    lastPop = -1
  }

  function select(character) {
    if (!enabled) return
    unlock()
    if (!stream) return
    reset()
    const now = ctx.currentTime
    if (character === 'frog') {
      tone(now, 230, 419, 0.15, 0.105)
      tone(now + 0.098, 337, 659, 0.24, 0.10)
    } else if (character === 'mouse') {
      tone(now, 790, 1200, 0.092, 0.066, 0.011)
      tone(now + 0.076, 922, 1397, 0.102, 0.061, 0.012)
      tone(now + 0.158, 1175, 881, 0.156, 0.054, 0.015)
    } else if (character === 'dog') {
      for (const [offset, hz] of [[0, 392], [0.105, 523.25]]) {
        tone(now + offset, hz * 0.84, hz, 0.2, 0.099, 0.012)
        tone(now + offset, hz * 1.68, hz * 2, 0.107, 0.032)
      }
    } else if (character === 'pink') {
      for (const [offset, hz] of [[0, 659.25], [0.078, 783.99], [0.155, 1046.5]]) {
        tone(now + offset, hz * 1.02, hz, 0.385, 0.082)
        tone(now + offset, hz * 2.01, hz * 2, 0.19, 0.015)
      }
    }
  }

  function finish(quiet = false) {
    spray(false)
    if (!enabled || !stream) return
    hush()
    const now = ctx.currentTime
    const level = quiet ? 0.46 : 1
    const notes = [523.25, 659.25, 783.99, 1046.50]
    notes.forEach((hz, i) => {
      const start = now + i * 0.112
      // End the frog's chime before the recording starts.
      tone(start, hz, hz, i === 3 && !quiet ? 1 : 0.6, 0.125 * level)
      tone(start, hz * 2.01, hz * 2, 0.22, 0.021 * level)
    })
  }

  async function laugh() {
    if (!enabled || !stream) return
    const ticket = generation
    const start = ctx.currentTime + voiceDelay
    const buffer = await recording
    if (!buffer || ticket !== generation || !enabled) return
    const voice = ctx.createBufferSource()
    voice.buffer = buffer
    // A single uninterrupted take, at the original level and speed.
    voice.connect(ctx.destination)
    voices.add(voice)
    voice.onended = () => voices.delete(voice)
    voice.start(start)
  }

  function setEnabled(on) {
    if (enabled === on) return
    enabled = on
    if (on) unlock()
    else hush()
    mix()
  }

  function reset() {
    spray(false)
    hush()
  }

  return { unlock, setEnabled, spray, hit, scrub, select, pop, finish, laugh, reset }
}
