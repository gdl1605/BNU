// Start, duration and effort. The face, belly and voice share this phrasing.
export const laughBeats = [
  [0.48, 0.238, 0.90], [0.72, 0.172, 1.00], [0.90, 0.153, 0.82], [1.07, 0.300, 0.73],
  [1.62, 0.234, 1.00], [1.86, 0.175, 0.88], [2.04, 0.156, 0.81], [2.20, 0.136, 0.69], [2.35, 0.250, 0.61],
  [2.93, 0.220, 0.72], [3.16, 0.161, 0.84], [3.33, 0.155, 0.56], [3.50, 0.300, 0.49]
]
const pitches = [416, 504, 443, 368, 512, 482, 418, 362, 321, 369, 420, 388, 337]
const rate = 24000
const step = 2 * Math.PI / rate

// Band-pass resonator. Move the vowel formants as the jaw opens.
function resonance(bandwidth) {
  const r = Math.exp(-Math.PI * bandwidth / rate)
  let y = 0, z = 0
  return (sample, hz) => {
    const v = sample + 2 * r * Math.cos(step * hz) * y - r * r * z
    const band = (v - z) * (1 - r)
    z = y
    y = v
    return band
  }
}

function synthesize(ctx) {
  const last = laughBeats[laughBeats.length - 1]
  const buffer = ctx.createBuffer(1, Math.ceil((last[0] + last[1]) * rate), rate)
  const pcm = buffer.getChannelData(0)
  const first = resonance(250), second = resonance(310), third = resonance(480)
  const noise = () => Math.random() * 2 - 1
  laughBeats.forEach(([start, duration, strength], k) => {
    const offset = Math.round(start * rate), length = Math.round(duration * rate)
    // A quick breath between bursts.
    const previous = laughBeats[k - 1]
    if (previous && start - previous[0] - previous[1] > 0.20) {
      const inhale = Math.round(0.19 * rate)
      for (let i = 0; i < inhale; i++) {
        const t = i / inhale, hiss = noise()
        pcm[offset - inhale + i] = 0.046 * Math.sin(Math.PI * t) * (
          first(hiss, 590 + t * 110) + 0.61 * second(hiss, 1780 + t * 236) + 0.29 * third(hiss, 3260))
      }
    }
    const fall = 0.32 - 0.2 * Math.sin(k * 2.7)
    let phase = 0, jitter = 0, peak = 0
    for (let i = 0; i < length; i++) {
      const u = i / length
      const jaw = Math.sin(Math.PI * u ** 0.685)
      const hz = pitches[k] * (0.91 + 0.22 * jaw - fall * u + 0.033 * Math.sin(1 + u * 8 + k) + jitter)
      phase += hz / rate
      if (phase >= 1) {
        phase--
        jitter = noise() * 0.024
      }
      // A soft opening and faster closing pulse, preceded by an airy /h/.
      const pulse = phase < 0.48 ? 0.52 * Math.sin(Math.PI * phase / 0.48)
        : phase < 0.71 ? -Math.sin(Math.PI * (phase - 0.48) / 0.46) : 0
      const voice = Math.min(1, Math.max(0, (u - 0.048) * 6.1)) * jaw ** 0.71
      const air = noise() * (0.091 + 0.66 * Math.exp(-110 * (u - 0.09) ** 2) + 0.075 * u * u)
      const x = pulse * voice + air
      const vowel = (0.225 * Math.sin(phase * Math.PI * 2) + 0.182 * pulse) * voice + first(x, 556 + 442 * jaw) +
        0.88 * second(x, 1400 + 240 * jaw + 72 * Math.sin(k)) + 0.38 * third(x, 3060 + 205 * jaw)
      const value = vowel * Math.min(1, jaw * 3.1) * (1.27 - 0.87 * u)
      pcm[offset + i] = value
      peak = Math.max(peak, Math.abs(value))
    }
    const gain = 0.22 * strength / Math.max(0.001, peak)
    for (let i = offset; i < offset + length; i++) pcm[i] *= gain
  })
  return buffer
}

let buffer
export function playGiggle(ctx, voices, start) {
  if (!buffer) buffer = synthesize(ctx)
  const voice = ctx.createBufferSource()
  voice.buffer = buffer
  voice.connect(ctx.destination)
  voices.add(voice)
  voice.onended = () => voices.delete(voice)
  // Schedule off the same clock as the chime, even on first synthesis.
  const delay = laughBeats[0][0]
  voice.start(start + delay, delay)
}
