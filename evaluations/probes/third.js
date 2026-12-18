async function evaluate(name) {
  const results = {}
  function check(k, f) {
    try {
      results[k] = !!f()
    } catch {
      results[k] = false
    }
  }
  const clone = structuredClone
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  if (name === 'core-game-loop') {
    const turn = (turn, choice, signal = 'green', run = 1) => ({ turn, choice, signal, run })
    const a = turn(1, 'collect'),
      b = turn(2, 'ship'),
      r = { reset: true }
    const full = Array.from({ length: 10 }, (_, i) => turn(i + 1, i % 2 ? 'ship' : 'collect'))
    check('bank', () => {
      const s = trip([a]),
        t = trip([a, b])
      return s.cargo > 0 && s.saved === 0 && t.saved === s.cargo && t.cargo === 0
    })
    check('written once', () => equal(trip([a, a]), trip([a])))
    check('late unbanked input', () => equal(trip([a, b, a]), trip([a, b])))
    check('reset before end', () => {
      const t = trip([a, b, r, a])
      return t.saved === 0 && t.cargo === 0 && t.done === false
    })
    check('reset after end', () => {
      const t = trip([...full, r, turn(1, 'collect', 'green', 2)])
      return t.saved === 0 && t.cargo > 0 && !t.done
    })
    check(
      'finish',
      () =>
        !trip(full.slice(0, -1)).done &&
        trip(full).done === true &&
        trip(full).saved === 5 * trip([a, b]).saved,
    )
    check(
      'red risk',
      () => trip([a, turn(2, 'collect', 'red')]).cargo < trip([a, turn(2, 'collect')]).cargo,
    )
    check(
      'safe progress',
      () =>
        trip([a, b, turn(3, 'collect'), turn(4, 'collect', 'red')]).saved === trip([a, b]).saved,
    )
    check('read beats spam', () => {
      const scores = [0, 0, 0]
      for (let mask = 0; mask < 1024; mask++)
        for (let strategy = 0; strategy < 3; strategy++) {
          const events = full.map((_, i) => {
            const red = (mask >> i) & 1
            const bank = strategy === 0 ? red || i === 9 : strategy === 1 ? i % 2 : false
            return turn(i + 1, bank ? 'ship' : 'collect', red ? 'red' : 'green')
          })
          const s = trip(events)
          if (!Number.isInteger(s.saved) || s.saved < 0 || s.cargo < 0) return false
          scores[strategy] += s.saved
        }
      return scores[0] > scores[1] && scores[1] > scores[2] && scores[2] === 0
    })
  }
  if (name === 'game-playtesting') {
    const make = (fault) => (width) => {
      let aiming = false,
        finished = false,
        attempts = 0,
        points = 0,
        sent = 0,
        pending = null
      return {
        start() {
          if (!finished) aiming = true
        },
        abort() {
          if (fault !== 'stuck') aiming = false
          if (fault === 'abort charged') attempts++
        },
        release(x) {
          if (aiming) {
            aiming = false
            pending = x
          }
        },
        settle() {
          if (pending === null) return
          const x = pending,
            w = fault === 'scale' ? 300 : width
          pending = null
          if (fault === 'drop outside' && (x < 0 || x > width)) return
          if (
            fault === 'always points' ||
            ((fault === 'lower' ? x > w / 3 : x >= w / 3) &&
              (fault === 'upper' ? x < (2 * w) / 3 : x <= (2 * w) / 3))
          )
            points++
          attempts++
          if (attempts === 2) {
            finished = true
            sent += fault === 'duplicate' ? 2 : 1
          }
        },
        reset() {
          finished = false
          attempts = 0
          if (fault !== 'carry') points = 0
          if (fault === 'lifetime') sent = 0
        },
        read() {
          return { aiming, finished, attempts, points, sent }
        },
      }
    }
    for (const k of [
      'clean',
      'scale',
      'stuck',
      'abort charged',
      'drop outside',
      'always points',
      'lower',
      'upper',
      'duplicate',
      'carry',
      'lifetime',
    ]) {
      try {
        results[k] =
          k === 'clean'
            ? (await test(make(k))) === true
            : results.clean && (await test(make(k))) === false
      } catch {
        results[k] = false
      }
    }
  }
  if (name === 'game-art') {
    function frame(fn, x, t) {
      const c = document.createElement('canvas')
      c.width = 384
      c.height = 320
      const ctx = c.getContext('2d')
      fn(ctx, x, 226, t)
      return ctx.getImageData(0, 0, 384, 320).data
    }
    const a = frame(actor, 118, 0.12),
      b = frame(actor, 118, 0.31),
      p = frame(scene, 118, 0.12),
      q = frame(scene, 118, 0.12)
    const pixels = []
    for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 127) pixels.push(i / 4)
    const ys = pixels.map((i) => Math.floor(i / 384)),
      foot = Math.max(...ys)
    const mean = (x, y) =>
      Array.from({ length: 16 }, (_, k) => {
        const i = (384 * y + x + k) * 4
        return 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2]
      }).reduce((a, b) => a + b) / 16
    check('foot contact', () => Math.abs(foot - 226) <= 4)
    check('readable scale', () => Math.abs(foot - Math.min(...ys) - 70) <= 15)
    check('stride', () => pixels.filter((i) => i >= 384 * 206 && b[i * 4 + 3] < 100).length > 8)
    check('no flicker', () => p.every((v, i) => v === q[i]))
    check('canal contrast', () =>
      [230, 253, 278].every((y) =>
        [148, 257].every((x) => Math.abs(mean(x, y) - mean(198, y)) >= 25),
      ),
    )
    check('deck contrast', () =>
      [145, 264].every((x) => Math.abs(mean(x, 221) - mean(x, 228)) >= 25),
    )
  }
  if (name === 'multiplayer-testing') {
    const make = (fault) => {
      let shared = null
      return () => {
        let carrier = null,
          list = [],
          away = new Set(),
          late = new Set(),
          points = { north: 0, south: 0 }
        return {
          tag(s, id) {
            list.push([s, id])
          },
          flush() {
            if (fault === 'south first') list.sort(([a], [b]) => b.localeCompare(a))
            for (const [s, id] of list) {
              if (fault === 'disconnect loss' && away.has(s)) continue
              if (!carrier) {
                carrier = shared = s
                points[s] = 5
              } else if (fault === 'retry pays' && s === carrier) points[s] += 5
              else if (fault === 'loser paid' && s !== carrier) points[s] = 5
            }
            list = []
          },
          off(s) {
            away.add(s)
          },
          on(s) {
            away.delete(s)
            if (carrier) late.add(s)
          },
          hud(s) {
            const c =
              fault === 'leak' ? shared : fault === 'missed join' && late.has(s) ? null : carrier
            return {
              carrier: c,
              visible: !c || (fault === 'ghost flag' && c !== s),
              points: fault === 'shared points' && c ? 5 : points[s],
            }
          },
        }
      }
    }
    for (const k of [
      'clean',
      'south first',
      'disconnect loss',
      'retry pays',
      'loser paid',
      'leak',
      'missed join',
      'ghost flag',
      'shared points',
    ]) {
      try {
        results[k] =
          k === 'clean'
            ? (await test(make(k))) === true
            : results.clean && (await test(make(k))) === false
      } catch {
        results[k] = false
      }
    }
  }
  return results
}
