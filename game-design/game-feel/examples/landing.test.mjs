import assert from 'node:assert/strict'
import test from 'node:test'

function lands(from, to, roof) {
  if (to.y <= from.y || from.y > roof.top || to.y < roof.top) return false
  const crossing = (roof.top - from.y) / (to.y - from.y)
  const x = from.x + crossing * (to.x - from.x)
  return x >= roof.left && x < roof.right
}

const roof = { left: 100, right: 200, top: 300 }

test('entering the wall below the edge cannot pull the runner up', () => {
  assert.equal(lands({ x: 96, y: 400 }, { x: 102, y: 418 }, roof), false)
  assert.equal(lands({ x: 90, y: 299 }, { x: 110, y: 310 }, roof), false)
})

test('crossing the top inside the roof counts even on a long frame', () => {
  assert.equal(lands({ x: 130, y: 280 }, { x: 210, y: 320 }, roof), true)
  assert.equal(lands({ x: 100, y: 288 }, { x: 100, y: 300 }, roof), true)
})

test('rising through a one-way surface never lands', () => {
  assert.equal(lands({ x: 115, y: 308 }, { x: 118, y: 295 }, roof), false)
})
