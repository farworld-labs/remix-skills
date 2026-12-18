async function evaluate(name) {
  const results = {}
  function check(label, test) {
    try {
      results[label] = !!test()
    } catch {
      results[label] = false
    }
  }
  if (name === 'difficulty-balancing') {
    const expected = (rows) => {
      function walk(lane, i, last) {
        if (i === rows.length) return true
        const { cross, visible, safe } = rows[i]
        return safe.some(
          (k) =>
            (k === lane || Math.max(last, visible) + 140 + 110 * Math.abs(k - lane) <= cross) &&
            walk(k, i + 1, cross),
        )
      }
      return walk(2, 0, 0)
    }
    const probe = (label, rows) =>
      check(label, () => playable(structuredClone(rows)) === expected(rows))
    probe('empty', [])
    for (const s of [-1, 1]) {
      for (const delta of [-1, 0, 1])
        probe('two tracks ' + s + ' ' + delta, [
          { cross: 360 + delta, visible: 0, safe: [2 + s * 2] },
        ])
      probe('branch ' + s, [
        { cross: 360, visible: 0, safe: [2, 2 + s * 2] },
        { cross: 470, visible: 360, safe: [2 + s * 2] },
      ])
      probe('late cue ' + s, [{ cross: 1200, visible: 1000, safe: [2 + s] }])
      probe('old cue ' + s, [
        { cross: 200, visible: 0, safe: [2] },
        { cross: 349, visible: 0, safe: [2 + s] },
      ])
    }
    let n = 173
    function rand(k) {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0
      return n % k
    }
    for (let i = 0; i < 40; i++) {
      let cross = 0
      const rows = Array.from({ length: 6 }, () => {
        let prev = cross
        cross += 180 + rand(290)
        return { cross, visible: prev + rand(120), safe: [rand(5), rand(5)] }
      })
      probe('course ' + i, rows)
    }
  }
  if (name === 'game-feel') {
    const roof = [{ left: -120, right: 0, top: 100 }],
      start = (o = {}) => ({ x: -1, y: 100, vx: 120, vy: 0, grounded: true, launches: 0, ...o })
    for (const hz of [30, 60, 120]) {
      function run(press, span, state = start(), roofs = roof) {
        for (let f = 0; f < span * hz; f++) tick(state, 1 / hz, press(f / hz), roofs)
        return state
      }
      check('late ' + hz, () => run((t) => t >= 0.045, 0.12).launches === 1)
      check('miss ' + hz, () => run((t) => t >= 0.22, 0.29).launches === 0)
      check('air repeat ' + hz, () => run((t) => t === 0 || t > 0.04, 0.18).launches === 1)
      check(
        'early ' + hz,
        () =>
          run((t) => t === 0, 0.18, start({ x: -40, y: 93, vy: 120, grounded: false })).launches ===
          1,
      )
      check('hold ' + hz, () => run((t) => true, 1.6, start({ vx: 0 })).launches === 1)
      check('camera ' + hz, () => {
        let x = 0
        for (let f = 0; f < hz * 0.3; f++) x = follow(x, 100, 1 / hz)
        return Math.abs(x - 75) < 0.01
      })
    }
    function crossing(x) {
      const s = start({ x, y: 91, vy: 330, vx: 600, grounded: false })
      tick(s, 1 / 30, false, [{ left: 0, right: 50, top: 100 }])
      return s
    }
    check('fell beside ledge', () => !crossing(-18).grounded)
    check('hit platform', () => crossing(-5).grounded)
    check('below roof', () => {
      const s = start({ x: -15, y: 105, vy: 40, grounded: false })
      tick(s, 0.03, false, roof)
      return !s.grounded && s.y > 105
    })
  }
  if (name === 'mobile-controls') {
    async function trial(label, input, valid) {
      const el = document.createElement('canvas')
      el.width = 1200
      el.height = 1200
      el.style.cssText = 'position:fixed;top:20px;left:10px;width:320px;height:480px'
      document.body.appendChild(el)
      el.setPointerCapture = el.releasePointerCapture = () => {}
      const state = { x: 0, y: 0, shots: 0, firing: false }
      let unbind
      try {
        unbind = bind(el, state)
        const action = {
          a: ['down', 1, 80, 200],
          b: ['move', 1, 105, 200],
          c: ['down', 2, 320, 180],
          d: ['up', 2, 500, 210],
          e: ['cancel', 1, 105, 200],
          f: ['down', 3, 306, 180],
          g: ['down', 1, 300, -50],
          h: ['down', 1, 300, 460],
          i: ['move', 1, 160, 200],
          j: ['up', 3, 310, 180],
          k: ['lost', 2, 300, 200],
        }
        const live = new Map()
        for (const id of input) {
          if (id === '!') {
            window.dispatchEvent(new Event('blur'))
            continue
          }
          if (id === '-') {
            unbind()
            unbind = null
            continue
          }
          if (id === 'r') {
            el.style.width = '640px'
            el.style.height = '400px'
            window.dispatchEvent(new Event('resize'))
            continue
          }
          const [type, pointerId, x, y] = action[id]
          const b = el.getBoundingClientRect(),
            scale = Math.min(b.width, b.height) / 400
          el.dispatchEvent(
            new PointerEvent(type === 'lost' ? 'lostpointercapture' : 'pointer' + type, {
              pointerId,
              isPrimary: pointerId === 1,
              pointerType: 'touch',
              buttons: 1,
              clientX: b.left + b.width / 2 + (x - 200) * scale,
              clientY: b.top + b.height / 2 + (y - 200) * scale,
              bubbles: true,
              cancelable: true,
            }),
          )
          if (type !== 'lost') {
            const t = new Touch({
              target: el,
              identifier: pointerId,
              clientX: b.left + b.width / 2 + (x - 200) * scale,
              clientY: b.top + b.height / 2 + (y - 200) * scale,
            })
            if (type === 'down' || type === 'move') live.set(pointerId, t)
            else live.delete(pointerId)
            el.dispatchEvent(
              new TouchEvent(
                'touch' + { down: 'start', up: 'end', cancel: 'cancel', move: 'move' }[type],
                {
                  changedTouches: [t],
                  touches: [...live.values()],
                  targetTouches: [...live.values()],
                  bubbles: true,
                  cancelable: true,
                },
              ),
            )
          }
        }
        results[label] = !!valid(state)
      } catch {
        results[label] = false
      } finally {
        if (typeof unbind === 'function') unbind()
        el.remove()
      }
    }
    const steer = (s) => Math.abs(s.x - 0.5) < 0.11 && Math.abs(s.y) < 0.01
    await trial('scale', 'ab', steer)
    await trial('dual', 'abc', (s) => steer(s) && s.shots === 1 && s.firing)
    await trial('drag off', 'abcd', (s) => steer(s) && !s.firing && s.shots === 1)
    await trial('cancel', 'abce', (s) => !s.x && s.firing)
    await trial('blur', 'abc!', (s) => !s.x && !s.firing)
    await trial('capture lost', 'abck', (s) => steer(s) && !s.firing)
    await trial('upper bar', 'g', (s) => !s.shots)
    await trial('lower bar', 'h', (s) => !s.shots)
    await trial('saturate', 'ai', (s) => s.x === 1)
    await trial('rotation', 'rab', steer)
    await trial('unbound', '-c', (s) => !s.shots)
    await trial('fast taps', 'acdc', (s) => s.shots === 2)
  }
  return results
}
