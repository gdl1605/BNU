// All players draw the same pair of random values for their nth legal move.
export function newBoard(seed) {
  const board = { cells: Array(16).fill(0), seed, score: 0, moves: 0, over: false }
  spawn(board)
  spawn(board)
  return board
}

function draw(board) {
  board.seed = (Math.imul(board.seed, 1664525) + 1013904223) >>> 0
  return board.seed / 2 ** 32
}

function spawn(board) {
  const spaces = board.cells.flatMap((v, i) => v ? [] : [i])
  board.last = spaces[Math.floor(draw(board) * spaces.length)]
  board.cells[board.last] = draw(board) < 0.9 ? 2 : 4
}

const index = {
  left: (r, c) => r * 4 + c,
  right: (r, c) => r * 4 + 3 - c,
  up: (r, c) => c * 4 + r,
  down: (r, c) => (3 - c) * 4 + r,
}

export function move(board, direction) {
  if (board.over || !Object.hasOwn(index, direction)) return false
  const next = Array(16).fill(0)
  const at = index[direction]
  let gain = 0
  for (let r = 0; r < 4; r++) {
    const line = [0, 1, 2, 3].map(c => board.cells[at(r, c)]).filter(Boolean)
    let column = 0
    for (let i = 0; i < line.length; i++) {
      let tile = line[i]
      if (tile === line[i+1]) {
        tile *= 2
        gain += tile
        i++
      }
      next[at(r, column++)] = tile
    }
  }
  if (next.every((n, i) => n === board.cells[i])) return false
  board.cells = next
  board.score += gain
  board.moves++
  spawn(board)
  board.over = next.every((n, i) => n && n !== next[i+4] && (i % 4 === 3 || n !== next[i+1]))
  return true
}
