// Times in seconds. The hand movement starts before the first breath and
// the frog relaxes only after the last chuckle finishes.
export const voiceDelay = .24
export const voiceDuration = 10.1
export const laughDuration = voiceDelay + voiceDuration + .60

// Peaks in the smoothed 10 ms RMS envelope of the uninterrupted stereo take.
// Attenuate the shoulder response to breaths and the quieter staccato tail.
const peaks = [
  [.205,.31],[.335,.41],[.515,.67],[.645,.87],[.825,.83],[1.005,.91],
  [1.175,.93],[1.375,.90],[1.585,.90],[1.775,.84],[1.955,.66],[2.175,.89],
  [2.395,.75],[2.625,.65],[2.845,.70],[3.065,.43],[3.255,.55],[3.475,.42],
  [3.685,.60],[3.915,.62],
  [4.225,.25],[4.425,.84],[4.665,.78],[4.835,.84],[5.055,.81],[5.265,.88],
  [5.485,.89],[5.675,.80],[5.885,.86],[6.075,.94],[6.275,.76],[6.485,.92],
  [6.675,.86],[6.875,.79],[7.085,.89],[7.295,.87],[7.495,.85],[7.695,.79],
  [7.985,.29],[8.115,.87],[8.365,.95],[8.575,.98],[8.755,.95],[8.925,.99],
  [9.125,.83],[9.315,.90],[9.515,1],[9.705,.90],[9.895,.81]
]

export function voicePulse(seconds) {
  let strength=0
  for(const [peak,amplitude] of peaks) {
    const delta=seconds-peak
    if(delta<-.082) break
    if(delta>.127) continue
    const phase=delta/(delta<0?.082:.127)
    strength=Math.max(strength,amplitude*(.5+.5*Math.cos(Math.PI*phase)))
  }
  return strength
}
