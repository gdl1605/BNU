// A 3 × 3 tile puzzle. Bit masks use north, east, south, west in that order.
// A job stores only the tile presses. Peers rebuild the same puzzle from the match.
export const maxTaps = 7
const routes = [
  [0, 1, 4, 7, 8],
  [3, 0, 1, 2, 5],
  [0, 3, 4, 5, 8],
  [6, 7, 4, 1, 2],
  [3, 6, 7, 8, 5],
  [6, 3, 4, 1, 2, 5, 8],
  [0, 1, 2, 5, 4, 7, 8],
  [3, 0, 1, 4, 7, 8],
  [6, 7, 4, 3, 0, 1, 2],
]
const turns = [-3, 1, 3, -1]
const port = (i, j) => 1 << turns.indexOf(j - i)
const rotate = (v) => ((v << 1) & 15) | (v >> 3)
function layout(seed) {
  let word = (seed % 2147483646) + 1
  function random(n) {
    word = (word * 48271) % 2147483647
    return word % n
  }
  const route = routes[seed % routes.length]
  const cells = Array.from({ length: 9 }, () => [3, 6, 12, 9, 5, 10][random(6)])
  for (const [k, i] of route.entries())
    cells[i] = (k ? port(i, route[k - 1]) : 8) | (k + 1 < route.length ? port(i, route[k + 1]) : 2)
  // Rotate 3–5 tiles, including the input, in at most seven turns. Break
  // the input tile, so even a board with an alternate path starts unlit.
  const start = route[0],
    goal = route.at(-1)
  const broken = [start],
    pool = route.slice(1)
  const count = 3 + random(3)
  while (broken.length < count) broken.push(pool.splice(random(pool.length), 1)[0])
  for (const i of broken) cells[i] = rotate(rotate(rotate(cells[i])))
  if (cells[start] & 8) cells[start] = rotate(rotate(cells[start]))
  return { cells, start, goal }
}
export function circuit(g) {
  const { i, taps } = g.work
  const { cells, start, goal } = layout(g.match + g.round * 23 + i * 67)
  for (const k of taps) cells[k] = rotate(cells[k])
  const live = new Set()
  if (cells[start] & 8) live.add(start)
  for (const k of live) {
    for (const [d, step] of turns.entries()) {
      const next = k + step
      if ((d === 1 && k % 3 === 2) || (d === 3 && k % 3 === 0)) continue
      if (cells[k] & (1 << d) && cells[next] & (1 << (d + 2) % 4)) live.add(next)
    }
  }
  const lit = live.has(goal) && !!(cells[goal] & 2)
  return { cells, start, goal, live, lit, left: maxTaps - taps.length }
}
