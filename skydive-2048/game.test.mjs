import { test } from 'node:test'
import assert from 'node:assert/strict'
import { move, newBoard } from './game.mjs'

test('同一行按移动方向成对合并，本步生成的数字只计一次', () => {
  const board = newBoard(10)
  board.cells = [2,2,2,2, 2,2,4,0, 4,4,4,0, 2,4,8,16]
  move(board,'right')
  assert.equal(board.score,20)
  board.cells[board.last] = 0
  assert.deepEqual(board.cells, [0,0,4,4, 0,0,4,4, 0,0,4,8, 2,4,8,16])
})

test('无效按键保持原局面和随机序列', () => {
  const a = newBoard(888), b = newBoard(888)
  for (const board of [a,b]) {
    board.cells.fill(0)
    board.cells[0] = board.cells[1] = 2
  }
  assert.equal(move(a,'up'),false)
  move(a,'down')
  move(b,'down')
  assert.deepEqual(a,b)
})

test('最后一格填满且相邻数字均相异时锁定', () => {
  const board = newBoard(13)
  board.cells = [8,16,8,16, 16,8,16,8, 8,16,8,16, 16,8,16,16]
  move(board,'left')
  assert.equal(board.over,true)
  assert.equal(board.score,32)
})
