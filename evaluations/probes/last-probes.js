async function evaluate(name) {
  const results = {}
  function check(k, f) {
    try {
      results[k] = !!f()
    } catch {
      results[k] = false
    }
  }
  if (name === 'core-game-loop') {
    const choice = (step, move = 'grab', light = 'clear', dive = 1) => ({ dive, step, light, move })
    const a = choice(1),
      b = choice(2, 'lift'),
      r = { again: true }
    const full = Array.from({ length: 6 }, (_, i) => choice(i + 1, i % 2 ? 'lift' : 'grab'))
    check(
      'secure',
      () =>
        stage([a]).held > 0 && stage([a, b]).total === stage([a]).held && stage([a, b]).held === 0,
    )
    check('alarm', () => stage([a, choice(2, 'grab', 'alarm')]).held < stage([a, choice(2)]).held)
    check(
      'carry',
      () => stage([a, b, choice(3), choice(4, 'grab', 'alarm')]).total === stage([a, b]).total,
    )
    check('duplicate', () => stage([a, a]).held === stage([a]).held)
    check('delayed', () => stage([a, b, a]).held === 0)
    check('reset', () => {
      const s = stage([a, b, r, a])
      return s.total === 0 && s.held === 0 && s.complete === false
    })
    check(
      'completion',
      () =>
        stage(full).complete === true &&
        stage(full.slice(0, 5)).complete === false &&
        stage(full).total === 3 * stage([a, b]).total,
    )
    check('next dive', () => {
      const s = stage([...full, r, choice(1, 'grab', 'clear', 2)])
      return s.total === 0 && s.held > 0 && !s.complete
    })
    check('decisions', () => {
      const sum = [0, 0, 0]
      for (let mask = 0; mask < 64; mask++)
        for (let k = 0; k < 3; k++) {
          const s = stage(
            full.map((e, i) => {
              const risk = (mask >> i) & 1
              const ship = k === 0 ? risk || i === 5 : k === 1 ? i % 2 : false
              return choice(i + 1, ship ? 'lift' : 'grab', risk ? 'alarm' : 'clear')
            }),
          )
          if (!Number.isInteger(s.total) || s.total < 0 || s.held < 0 || !s.complete) return false
          sum[k] += s.total
        }
      return sum[0] > sum[1] && sum[1] > sum[2] && sum[2] === 0
    })
  }
  if (name === 'multiplayer-testing') {
    const make = (fault) => {
      let shared = null
      return () => {
        let winner = null,
          actions = [],
          scores = [0, 0, 0],
          away = new Set(),
          late = new Set()
        return {
          light(p, id) {
            actions.push(p)
          },
          resolve() {
            if (fault === 'priority') actions.sort()
            for (const p of actions) {
              if (away.has(p) && fault === 'cut loss') continue
              if (!winner) {
                winner = shared = p
                scores[p] = 3
              } else if (p === winner && fault === 'retry') scores[p] += 3
              else if (p !== winner && fault === 'pays both') scores[p] = 3
            }
            actions = []
          },
          cut(p) {
            away.add(p)
          },
          resume(p) {
            away.delete(p)
            if (winner) late.add(p)
          },
          view(p) {
            const leader =
              fault === 'shared' ? shared : fault === 'stale' && late.has(p) ? null : winner
            return {
              leader,
              lit: !!leader && (fault !== 'dark' || p === winner),
              stars: fault === 'wrong reward' && leader === p ? 1 : scores[p],
            }
          },
        }
      }
    }
    for (const fault of [
      'clean',
      'priority',
      'cut loss',
      'retry',
      'pays both',
      'shared',
      'stale',
      'dark',
      'wrong reward',
    ]) {
      try {
        results[fault] =
          fault === 'clean'
            ? (await test(make(fault))) === true
            : results.clean && (await test(make(fault))) === false
      } catch {
        results[fault] = false
      }
    }
  }
  return results
}
