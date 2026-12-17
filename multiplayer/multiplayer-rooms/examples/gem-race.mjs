import assert from 'node:assert/strict'

function room() {
  let round = 0
  let available = true
  const players = new Map()

  function join(seat) {
    const previous = players.get(seat)
    const connection = Symbol()
    players.set(seat, { connection, x: previous?.x ?? 0, points: previous?.points ?? 0, last: 0 })
    return { seat, connection }
  }

  function snapshot() {
    return {
      round,
      available,
      scores: Object.fromEntries([...players].map(([id, player]) => [id, player.points])),
    }
  }

  function claim({ seat, connection }, message) {
    const player = players.get(seat)
    if (!player || connection !== player.connection || message?.round !== round) return false
    const seq = message.seq
    if (!Number.isSafeInteger(seq) || seq <= player.last) return false
    player.last = seq
    if (!available || Math.abs(player.x) > 1) return false
    available = false
    player.points += 1
    return true
  }

  return {
    join,
    claim,
    snapshot,
    moveFromSimulation(seat, x) {
      assert.ok(Number.isFinite(x))
      players.get(seat).x = x
    },
    nextRound() {
      round += 1
      available = true
    },
  }
}

const a = room()
const b = room()
const ada = a.join('ada')
const bo = a.join('bo')
const first = { round: 0, seq: 1 }
a.moveFromSimulation('bo', 9)
assert.equal(a.claim(bo, first), false)
a.moveFromSimulation('bo', 0)
assert.equal(a.claim(bo, first), false)
assert.equal(a.claim(ada, first), true)
assert.equal(a.claim(ada, first), false)
assert.equal(a.claim(bo, { round: 0, seq: 2 }), false)
assert.deepEqual(a.snapshot(), { round: 0, available: false, scores: { ada: 1, bo: 0 } })

const other = b.join('bo')
assert.equal(b.claim(bo, first), false)
assert.equal(b.claim(other, first), true)
assert.deepEqual(b.snapshot().scores, { bo: 1 })

const resumed = a.join('ada')
assert.deepEqual(a.snapshot().scores, { ada: 1, bo: 0 })
a.nextRound()
assert.equal(a.claim(bo, { round: 0, seq: 3 }), false)
assert.equal(a.claim(ada, { round: 1, seq: 2 }), false)
assert.equal(a.claim(resumed, { round: 1, seq: 1 }), true)
assert.deepEqual(a.snapshot().scores, { ada: 2, bo: 0 })
assert.deepEqual(b.snapshot().scores, { bo: 1 })
process.stdout.write('Passed pickup, retry, room isolation, reconnect and round checks.\n')
