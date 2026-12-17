import assert from 'node:assert/strict'
import test from 'node:test'

function follow(x, target, halfLife, dt) {
  return x + (target - x) * (1 - 2 ** (-dt / halfLife))
}

const target = 320
const halfLife = 0.125
const elapsed = 0.5

for (const hz of [30, 60, 120]) {
  test(`four half-lives leave one sixteenth of the original distance at ${hz} Hz`, () => {
    let x = 0
    for (let i = 0; i < elapsed * hz; i++) x = follow(x, target, halfLife, 1 / hz)
    assert.ok(Math.abs(target - x - 20) < 1e-8, `Camera ended at ${x}`)
  })
}

test('uneven rendering and a zero-length tick give the same result', () => {
  const intervals = [0.05, 0.2, 0, 0.08, 0.17]
  const x = intervals.reduce((previous, dt) => follow(previous, target, halfLife, dt), 0)
  assert.ok(Math.abs(x - follow(0, target, halfLife, elapsed)) < 1e-8)
})
