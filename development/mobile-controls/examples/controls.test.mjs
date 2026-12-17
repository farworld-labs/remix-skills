import assert from 'node:assert/strict'
import test from 'node:test'

function bind(surface, aim, shoot) {
  const active = new Map()
  surface.addEventListener('pointerdown', ({ pointerId, clientX }) => {
    if (active.has(pointerId)) return
    const action = clientX < 160 ? 'steer' : 'fire'
    active.set(pointerId, action)
    if (action === 'steer') aim(true)
    else shoot()
  })
  const release = ({ pointerId }) => {
    const action = active.get(pointerId)
    active.delete(pointerId)
    if (action === 'steer' && ![...active.values()].includes('steer')) aim(false)
  }
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture'])
    surface.addEventListener(end, release)
}

test('a second finger can shoot twice without interrupting the first', () => {
  const surface = new EventTarget()
  const actions = []
  bind(
    surface,
    (held) => actions.push(held),
    () => actions.push('shot'),
  )
  function send(type, pointerId, clientX) {
    surface.dispatchEvent(Object.assign(new Event(type), { pointerId, clientX }))
  }
  send('pointerdown', 1, 30)
  for (const end of ['pointerup', 'pointercancel']) {
    send('pointerdown', 2, 280)
    send('touchstart', 2, 280)
    send(end, 2, 30)
    send('lostpointercapture', 2, 30)
    if (end === 'pointerup') send('click', 2, 30)
  }
  assert.deepEqual(actions, [true, 'shot', 'shot'])
  send('pointercancel', 1, 280)
  assert.deepEqual(actions, [true, 'shot', 'shot', false])
})

function start(host, manual, simulate, draw) {
  function tick(dt) {
    simulate(dt)
    draw()
  }
  draw()
  if (manual) {
    host.step = () => tick(1 / 60)
    return
  }
  let previous
  function frame(now) {
    if (previous !== undefined) tick(Math.min(0.05, (now - previous) / 1000))
    previous = now
    host.requestAnimationFrame(frame)
  }
  host.requestAnimationFrame(frame)
}

test('normal and manual clocks each advance the game once per tick', () => {
  for (const manual of [true, false]) {
    const frames = []
    const host = { requestAnimationFrame: (fn) => frames.push(fn) }
    const steps = []
    const draws = []
    start(
      host,
      manual,
      (dt) => steps.push(dt),
      () => draws.push(steps.length),
    )
    if (manual) {
      host.step()
      host.step()
      assert.deepEqual(steps, [1 / 60, 1 / 60])
      assert.equal(frames.length, 0)
    } else {
      for (const now of [0, 10, 30]) frames.shift()(now)
      assert.deepEqual(steps, [0.01, 0.02])
      assert.equal(frames.length, 1)
    }
    assert.deepEqual(draws, [0, 1, 2])
  }
})
