export const rules = {
  capacity: 5,
  gravity: 9.81,
  inherit: 0.78,
  delay: 0.34,
  comboTime: 5,
  matchSeconds: 60,
  scores: { walk: 10, talk: 10, ride: 30, eat: 50, special: 80, umbrella: 100 },
  reach: 1.15,
  respawn: 24,
  flight: { walk: 2.35, run: 4, cruise: 9.5, boost: 18, climb: 7, dive: 14, glide: 0.42, ceiling: 100 },
  stamina: { max: 100, climb: 9, boost: 7, hover: 1.2, glide: 2.7, rest: 22 },
  spawn: [-3, 5.3, 8],
}
