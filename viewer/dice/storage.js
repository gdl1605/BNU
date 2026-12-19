import { validState, periods, version, sites } from './game.js'

// Sharing the snapulse.cn origin with other projects makes the namespace important.
// Only local tables are saved. No connection descriptions, rejoin links or credentials.
const prefix = 'bnu.campus-dice.v2.'
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(prefix + key))
  } catch {
    return null
  }
}
function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(prefix + key)
    else localStorage.setItem(prefix + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function loadSettings() {
  const p = read('settings') || {}
  return {
    name: typeof p.name === 'string' ? p.name.slice(0, 9) : '',
    skin: [0, 1, 2, 3].includes(p.skin) ? p.skin : 0,
    rounds: periods.includes(p.rounds) ? p.rounds : 12,
    count: [2, 3, 4].includes(p.count) ? p.count : 2,
    sound: p.sound !== false,
    reduced: p.reduced === true,
  }
}
export const saveSettings = (profile) => write('settings', profile)

export function getSave() {
  const s = read('table')
  if (
    !s ||
    !s.g ||
    !['solo', 'local'].includes(s.mode) ||
    s.g.phase === 'end' ||
    !Number.isFinite(s.time)
  )
    return null
  // Upgrade only a copy on read. Keep a pending question and all prior awards.
  if ([2, 3, 4].includes(s.g.version) && Array.isArray(s.g.players)) {
    const old = s.g
    const original = old.version === 2
    const pos = old.players[old.turn]?.pos
    s.g = {
      ...old,
      version,
      ...(original ? { work: null, booked: [] } : {}),
      ...(['lesson', 'report'].includes(old.phase) && sites[pos]?.id === 'landmark-010'
        ? { legacyDice: true }
        : {}),
      players: old.players.map((p) => ({ ...p, ...(original ? { nights: 0 } : {}), spent: [] })),
    }
  }
  const snapshot = { g: s.g, roster: s.g.players, my: 0, rounds: s.g.limit }
  if (!validState(snapshot)) return null
  if (s.g.players.some((p, i) => p.bot !== (i > 0 && s.mode === 'solo'))) return null
  s.marks = s.g.players.map((p, i) => {
    const dest = s.marks?.[i]
    return Number.isInteger(dest) && dest >= 0 && dest < sites.length && dest !== p.pos ? dest : -1
  })
  return s
}
export function saveTable(mode, g, marks = []) {
  if (!g || !['solo', 'local'].includes(mode)) return false
  if (g.phase === 'end') {
    const saved = getSave()
    if (saved?.g.match === g.match) return write('table', null)
    return true
  }
  return write('table', { mode, g, marks, time: Date.now() })
}
export const forgetTable = () => write('table', null)
