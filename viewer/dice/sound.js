// Short synthesized cues, activated only inside a user gesture.
let ctx
const cues = {
  tap: [400],
  choose: [500, 660],
  lesson: [392, 494, 588],
  house: [392, 523],
  win: [523, 659, 784, 1046],
  miss: [420, 320],
  reward: [660, 880],
  dice: [323, 387, 430],
}
export function unlock() {
  try {
    if (!ctx && window.AudioContext) ctx = new AudioContext()
    if (ctx?.state === 'suspended') ctx.resume().catch(() => {})
  } catch {
    /* Sound is optional. */
  }
}
export function chime(cue, enabled = true) {
  if (!enabled || !ctx || ctx.state !== 'running') return
  const sounds = typeof cue === 'number' ? [cue] : cues[cue] || cues.tap
  sounds.forEach((hz, i) => {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      at = ctx.currentTime + i * 0.078
    osc.type = 'sine'
    osc.frequency.value = hz
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(0.055, at + 0.009)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.15)
    osc.connect(gain).connect(ctx.destination)
    osc.start(at)
    osc.stop(at + 0.16)
  })
}
