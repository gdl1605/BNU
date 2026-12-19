import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { Room, roomId, normalizeCode, isCode, newCode } from './room.js'

test('room codes keep leading zeroes and reject malformed input', () => {
  assert.equal(
    newCode({
      getRandomValues: (a) => {
        a[0] = 28
      },
    }),
    '000028',
  )
  assert.equal(normalizeCode(' ００１ ２３４ '), '001234')
  assert.ok(isCode('000000'))
  for (const wrong of [123456, '12345', '1234567', 'abcdef', '12x345', '']) assert.ok(!isCode(wrong))
  assert.equal(roomId('001234'), 'bnu-campus-dice-001234')
})
test('registration collisions retry, and stale callbacks stop at cancellation', async () => {
  const peers = []
  class Peer extends EventEmitter {
    constructor(id) {
      super()
      peers.push(this)
      this.id = id
    }
    destroy() {
      this.dead = true
    }
  }
  const room = new Room(
    () => {},
    () => {},
  )
  const ready = room.open('', Peer)
  peers[0].emit('error', { type: 'unavailable-id' })
  assert.equal(peers.length, 2)
  assert.ok(peers[0].dead)
  peers[0].emit('open')
  assert.equal(room.ready, false)
  peers[1].emit('open')
  await ready
  assert.equal(peers[1].id, roomId(room.code))
  assert.ok(isCode(room.code))
  room.destroy()
  assert.ok(peers[1].dead)
})
test('an unknown code can be retried without keeping the old session', async () => {
  let peer
  class Peer extends EventEmitter {
    constructor() {
      super()
      peer = this
    }
    destroy() {
      this.dead = true
    }
  }
  const room = new Room(
    () => {},
    () => {},
  )
  const ready = room.open('010203', Peer)
  peer.emit('error', { type: 'peer-unavailable' })
  await assert.rejects(ready, /没有找到房间/)
  room.destroy()
  assert.equal(peer.dead, true)
})
