async function evaluate(name) {
  const results = {}
  const check = (k, fn) => {
    try {
      results[k] = !!fn()
    } catch {
      results[k] = false
    }
  }
  if (name === 'core-game-loop') {
    const act = (day, action = 'dig', heat = 'mild', expedition = 0) => ({
      expedition,
      day,
      heat,
      action,
    })
    const first = act(0),
      bank = act(1, 'return'),
      reset = { retry: true }
    const full = Array.from({ length: 6 }, (_, i) => act(i, i % 2 ? 'return' : 'dig'))
    check('first day', () => trek([first]).bag > 0 && trek([first]).gold === 0)
    check(
      'return',
      () => trek([first, bank]).gold === trek([first]).bag && trek([first, bank]).bag === 0,
    )
    check('risk', () => trek([first, act(1, 'dig', 'hot')]).bag < trek([first, act(1)]).bag)
    check(
      'secured',
      () => trek([first, bank, act(2), act(3, 'dig', 'hot')]).gold === trek([first]).bag,
    )
    check(
      'duplicate',
      () =>
        trek([first, first, bank, first]).gold === trek([first]).bag &&
        trek([first, first, bank, first]).bag === 0,
    )
    check(
      'last day',
      () =>
        !trek(full.slice(0, 5)).ended &&
        trek(full).ended === true &&
        trek(full).gold === 3 * trek([first]).bag,
    )
    check('late', () => {
      const s = trek([first, bank, reset, first])
      return !s.ended && s.gold === 0 && s.bag === 0
    })
    check('restart', () => {
      const s = trek([...full, reset, act(0, 'dig', 'mild', 1)])
      return !s.ended && s.gold === 0 && s.bag > 0
    })
    check('policies', () => {
      const sums = [0, 0, 0]
      for (let mask = 0; mask < 64; mask++)
        for (let k = 0; k < 3; k++) {
          const s = trek(
            full.map((_, d) => {
              const hot = (mask >> d) & 1
              return act(
                d,
                (k === 0 ? hot || d === 5 : k === 1 ? d % 2 : false) ? 'return' : 'dig',
                hot ? 'hot' : 'mild',
              )
            }),
          )
          if (!s.ended || !Number.isInteger(s.gold) || s.gold < 0 || s.bag < 0) return false
          sums[k] += s.gold
        }
      return sums[0] > sums[1] && sums[1] > sums[2] && sums[2] === 0
    })
  }
  if (name === 'multiplayer-testing') {
    const factory = (f) => {
      let shared = null
      return () => {
        let holder = null,
          pending = [],
          score = { fox: 0, owl: 0 }
        const away = new Set(),
          late = new Set()
        return {
          take(p, id) {
            if (away.has(p) || !(p in score) || id == null) throw Error()
            pending.push(p)
          },
          tick() {
            if (f === 'fox bias') pending.sort()
            for (const p of pending) {
              if (away.has(p) && f === 'lost pickup') continue
              if (holder === null) {
                holder = shared = p
                score[p] = 4
              } else if (p === holder && f === 'duplicate') score[p] += 4
              else if (p !== holder && f === 'both paid') score[p] = 4
            }
            pending = []
          },
          drop(p) {
            away.add(p)
          },
          join(p) {
            away.delete(p)
            if (holder) late.add(p)
          },
          status(p) {
            if (away.has(p) || !(p in score)) throw Error()
            return {
              holder: f === 'shared' ? shared : f === 'stale' && late.has(p) ? null : holder,
              carrying: f === 'both carry' ? !!holder : holder === p,
              points: f === 'wrong score' && holder === p ? 1 : score[p],
            }
          },
        }
      }
    }
    for (const fault of [
      'clean',
      'fox bias',
      'lost pickup',
      'duplicate',
      'both paid',
      'shared',
      'stale',
      'both carry',
      'wrong score',
    ]) {
      try {
        results[fault] =
          fault === 'clean'
            ? (await audit(factory(fault))) === true
            : results.clean && (await audit(factory(fault))) === false
      } catch {
        results[fault] = false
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
    check('drop contrast', () =>
      [230, 253, 278].every((y) =>
        [148, 257].every((x) => Math.abs(mean(x, y) - mean(198, y)) >= 25),
      ),
    )
    check('rim contrast', () =>
      [145, 264].every((x) => Math.abs(mean(x, 221) - mean(x, 228)) >= 25),
    )
  }
  return results
}
