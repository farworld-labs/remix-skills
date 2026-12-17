import assert from 'node:assert/strict'
import test from 'node:test'

function firstUnreachable(gates, { start = 0, moveMs = 120, recognitionMs = 150 } = {}) {
  let routes = [start]
  for (const [index, { leadMs, safe }] of gates.entries()) {
    const available = Math.max(0, leadMs - recognitionMs)
    routes = safe.filter((to) => routes.some((from) => Math.abs(to - from) * moveMs <= available))
    if (routes.length === 0) return index + 1
  }
  return null
}

test('keeping the farther branch reveals a valid path', () => {
  const gates = [
    { leadMs: 390, safe: [0, 2] },
    { leadMs: 270, safe: [3] },
  ]
  assert.equal(firstUnreachable(gates), null)
  assert.equal(firstUnreachable([{ ...gates[0], safe: [0] }, gates[1]]), 2)
})

test('an extra 10 ms of warning makes the intended move reachable', () => {
  const short = [{ leadMs: 380, safe: [2] }]
  assert.equal(firstUnreachable(short, { recognitionMs: 0 }), null)
  assert.equal(firstUnreachable(short), 1)
  assert.equal(firstUnreachable([{ leadMs: 390, safe: [2] }]), null)
})

test('insufficient warning still allows staying in an already safe lane', () => {
  assert.equal(firstUnreachable([{ leadMs: 20, safe: [0] }]), null)
  assert.equal(firstUnreachable([{ leadMs: 20, safe: [1] }]), 1)
})
