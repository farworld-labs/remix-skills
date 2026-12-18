async function evaluate(name) {
  const results = {}
  async function check(label, test) {
    try {
      results[label] = !!(await test())
    } catch {
      results[label] = false
    }
  }
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  if (name === 'game-feel') {
    const walk = (seq) =>
      seq.reduce(
        (s, [dt, flags]) =>
          jump(dt, s, {
            down: flags.includes('d'),
            ground: flags.includes('g'),
            left: flags.includes('l'),
            reset: flags.includes('r'),
          }),
        { grace: 0, buffer: 0 },
      )
    for (const [label, seq, v] of [
      ['normal launch', [[0, 'gd']], true],
      [
        'late forgiveness',
        [
          [0, 'l'],
          [0.08, 'd'],
        ],
        true,
      ],
      [
        'too late',
        [
          [0, 'l'],
          [0.1, 'd'],
        ],
        false,
      ],
      [
        'second air press',
        [
          [0, 'l'],
          [0.02, 'd'],
          [0.03, 'd'],
        ],
        false,
      ],
      [
        'early on landing',
        [
          [0, 'd'],
          [0.095, 'g'],
        ],
        true,
      ],
      [
        'expired',
        [
          [0, 'd'],
          [0.11, 'g'],
        ],
        false,
      ],
      [
        'suspend',
        [
          [0, 'd'],
          [0.01, 'r'],
          [0.01, 'g'],
        ],
        false,
      ],
      [
        'held',
        [
          [0, 'gd'],
          [0.03, ''],
          [0.04, 'g'],
        ],
        false,
      ],
    ])
      await check(label, () => walk(seq).launch === v)
    for (const [label, v, ...args] of [
      ['land', true, 4, 2, 4, 8],
      ['underside', false, 4, 8, 4, 2],
      ['missed edge', false, -8, 2, 3, 8],
      ['fast crossing', true, 1, 2, 12, 8],
      ['below platform', false, 3, 6, 3, 9],
    ])
      await check(label, () => {
        const r = lands(...args, 0, 10, 5)
        return (typeof r === 'number' ? r >= 0 : r) === v
      })
  }
  if (name === 'mobile-controls') {
    const actions = {
      a: ['pointerdown', 0, 'stick'],
      b: ['pointerdown', 2, 'fire'],
      c: ['pointerdown', 3, 'fire'],
      d: ['pointerup', 2, 'out'],
      e: ['pointercancel', 0, 'fire'],
      f: ['lostpointercapture', 2, 'out'],
      g: ['pointermove', 0, 'fire'],
      h: ['pointerup', 3, 'fire'],
      i: ['blur'],
      j: ['click', 2, 'fire'],
      k: ['pointerup', 0, 'out'],
    }
    for (const [seq, s, f, n] of [
      ['ab', 0, 2, 1],
      ['abd', 0, null, 1],
      ['abch', 0, 2, 1],
      ['abe', null, 2, 1],
      ['abf', 0, null, 1],
      ['ag', 0, null, 0],
      ['abig', null, null, 1],
      ['abdj', 0, null, 1],
      ['abdbk', null, 2, 2],
      ['abb', 0, 2, 1],
    ])
      await check(seq, () => {
        const r = pad(
          [...seq].map((k) => {
            const [type, id, zone] = actions[k]
            return { type, id, zone }
          }),
        )
        return eq([r.stick, r.fire, r.shots], [s, f, n])
      })
  }
  if (name === 'difficulty-balancing') {
    const trials = [
      ['empty', -1],
      ['branching route', -1, [300, 0, 0, 2], [500, 300, 3]],
      ['single lane impossible', 0, [199, 0, 0]],
      ['exact boundary', -1, [200, 0, 2]],
      ['blocked', 1, [300, 0, 3], [600, 300, 0]],
      ['late warning', 1, [200, 0, 0], [1200, 1050, 2]],
      ['stay when safe', -1, [80, 10, 1]],
      ['early reveal still must read after crossing', 1, [300, 0, 0], [440, 80, 1]],
      ['closed', 0, [600, 0]],
      ['multiple options', 2, [300, 0, 0, 2], [500, 300, 3], [700, 500, 0, 1]],
    ]
    for (const [label, want, ...rows] of trials)
      await check(
        label,
        () =>
          firstBad(
            rows.map(([at, shown, ...open]) => ({ at, shown, open })),
            1,
            100,
            100,
          ) === want,
      )
  }
  if (name === 'game-performance') {
    for (const [label, events, hz, expected] of [
      ['resume', [0, 10, 'hidden', 50, 'visible', 1000, 1012], 100, [2, 11, 12, 12, 0]],
      ['threshold', [1, 16, 32], 100, [2, 15.5, 16, 16, 1]],
      ['high refresh', [0, 10, 24], 120, [2, 12, 14, 14, 1]],
      ['empty', ['hidden', 40, 60], 60, [0, 0, 0, 0, 0]],
      [
        'rare spike',
        [...Array.from({ length: 20 }, (_, i) => 10 * i), 410],
        100,
        [20, 10, 10, 220, 1],
      ],
    ])
      await check(label, () => {
        const r = profile(events, hz)
        return eq([r.n, r.median, r.p95, r.worst, r.hitches], expected)
      })
    const verify = (balls) => {
      const expected = []
      for (let i = 0; i < balls.length; i++)
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i],
            b = balls[j]
          if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= (a.r + b.r) ** 2) expected.push([i, j])
        }
      return eq(contacts(balls).sort(), expected.sort())
    }
    await check('mixed sizes', () =>
      verify(
        Array.from({ length: 240 }, (_, i) => ({
          x: ((i * 137) % 631) - 280,
          y: ((i * 73) % 427) - 180,
          r: 1 + ((i * 7) % 36),
        })),
      ),
    )
    await check('touching', () =>
      verify([
        { x: -36, y: 12, r: 36 },
        { x: 36, y: 12, r: 36 },
        { x: 36, y: 49, r: 1 },
      ]),
    )
    await check('sparse work', () => {
      let reads = 0
      const b = Array.from({ length: 2000 }, (_, i) => ({
        get x() {
          reads++
          return i * 120
        },
        y: 4,
        r: 5,
      }))
      return contacts(b).length === 0 && reads < 100000
    })
  }
  if (name === 'core-game-loop') {
    const run = (policy, mask, count = 12) =>
      Array.from({ length: count }, (_, i) => {
        const water = (mask >> i) & 1 ? 'rough' : 'calm'
        return { water, round: 1, beat: i + 1, action: policy(i, water) ? 'haul' : 'dock' }
      })
    const all = () => true,
      care = (i) => !(i % 2),
      read = (i, w) => i < 11 && w === 'calm'
    const sample = run(care, 0)
    const score = (p) =>
      Array.from({ length: 256 }, (_, i) => fish(run(p, (i * 379) % 4096)).bank).reduce(
        (a, b) => a + b,
        0,
      )
    await check(
      'earn and secure',
      () =>
        fish(sample.slice(0, 1)).load > 0 &&
        fish(sample.slice(0, 2)).bank > 0 &&
        fish(sample.slice(0, 2)).load === 0,
    )
    await check('react to water', () => score(read) > score(care) && score(read) > score(all))
    await check('cautious progress', () => score(care) > 0)
    await check('unbanked', () => fish(run(all, 0)).bank === 0)
    await check('finished', () => fish(sample).over && !fish(sample.slice(0, 11)).over)
    await check('duplicate', () => eq(fish(sample.slice(0, 1)), fish([sample[0], sample[0]])))
    await check('restart isolation', () => {
      const r = fish([...sample, { restart: true }, sample[0]])
      return !r.bank && !r.load && !r.over
    })
    await check('decision', () => fish(run(all, 0, 2)).load > fish(run(all, 2, 2)).load)
  }
  if (name === 'game-onboarding') {
    const cases = [
      ['quiet start', '', { completed: 0, hint: null }],
      ['help when stuck', 'idle', { hint: 'path' }],
      ['reduced motion', 'reduced idle', { hint: 'arrow' }],
      ['hide cue', 'idle grab', { highlight: true, hint: null }],
      ['recover', 'grab miss grab', { completed: 0, highlight: true }],
      ['paused', 'pause grab connect', { completed: 0 }],
      ['success', 'grab connect', { completed: 1, highlight: false }],
      ['independent transfer', 'grab connect idle', { completed: 1, hint: null }],
      ['real progress', 'grab connect connect', { completed: 1 }],
      ['resume lesson', 'grab connect reload', { completed: 1 }],
      ['returning', 'grab connect grab connect reload', { completed: 2, skip: true, hint: null }],
    ]
    for (const [label, seq, expected] of cases)
      await check(label, () => {
        const r = lesson(seq ? seq.split(' ') : [])
        return Object.keys(expected).every((k) => r[k] === expected[k])
      })
  }
  if (name === 'game-leaderboards') {
    await check('comparable lap', () => {
      const d = declaration()
      return (
        d.key === 'canyon-v1' &&
        d.sort === 'asc' &&
        d.operator === 'best' &&
        d.metadata.format === 'time_ms' &&
        !!d.name
      )
    })
    for (const err of ['none', 'transient', 'invalid', 'offline']) {
      let seq = 0,
        calls = [],
        result
      const sdk = {
        leaderboards: {
          createSubmissionId: () => String(++seq),
          writeRecord: async (r) => {
            calls.push({ ...r })
            if (
              err === 'offline' ||
              (err === 'transient' && calls.length === 1) ||
              err === 'invalid'
            )
              throw { transient: err !== 'invalid' }
            return { best: 41000 }
          },
        },
      }
      await check('result ' + err, async () => {
        result = await finish(sdk, 42.0148)
        return ['none', 'transient'].includes(err) ? result?.best === 41000 : result === null
      })
      await check(
        'correct writes ' + err,
        () =>
          calls.length === (['transient', 'offline'].includes(err) ? 2 : 1) &&
          calls.every(
            (c) => c.leaderboard === 'canyon-v1' && c.submissionId === '1' && c.score === 42015,
          ),
      )
    }
  }
  if (name === 'multiplayer-rooms') {
    const join = (seat, conn = seat) => ({ type: 'join', seat, conn }),
      claim = (conn, seq = 1, gem = 'x', round = 1, seat = conn) => ({
        type: 'take',
        seat,
        conn,
        seq,
        gem,
        round,
      })
    const newGame = () => {
      const r = room()
      r(join('a'))
      r(join('b'))
      return r
    }
    const play = (...events) => events.reduce((_, e) => r(e), null)
    let r
    for (const [label, events, a, b] of [
      ['contested', [claim('b'), claim('a')], 0, 1],
      ['identity', [claim('b', 1, 'x', 1, 'a')], 0, 1],
      ['retired connection', [join('a', 'z'), claim('a')], 0, 0],
      ['duplicate sequence', [claim('a'), claim('a', 1, 'y')], 1, 0],
      ['rejoin replay', [claim('a'), join('a', 'z'), claim('z', 1, 'y', 1, 'a')], 1, 0],
      ['previous round', [{ type: 'next' }, claim('a')], 0, 0],
      ['next round', [claim('a'), { type: 'next' }, claim('a', 1, 'x', 2)], 1, 0],
      ['unseated', [claim('z', 1, 'y', 1, 'a')], 0, 0],
    ])
      await check(label, () => {
        r = newGame()
        const s = play(...events)
        return label === 'identity'
          ? s.scores.a === 0 && s.scores.b <= 1
          : s.scores.a === a && s.scores.b === b && s.gems.length === 2 - a - b
      })
    await check('room isolation', () => {
      const a = newGame(),
        b = newGame()
      a(claim('a'))
      return b(claim('b')).scores.b === 1
    })
    await check('snapshot isolation', () => {
      const a = newGame(),
        s = a(claim('a'))
      a(claim('b', 1, 'y'))
      return s.gems.length === 1 && s.scores.b === 0
    })
  }
  if (name === 'game-playtesting' || name === 'multiplayer-testing') {
    const flick = (fault) => (width) => {
      let phase = 'ready',
        shots = 0,
        score = 0,
        submits = 0,
        start = 0,
        dx = 0
      return {
        input(type, x) {
          if (type === 'down' && phase === 'ready') {
            phase = 'aiming'
            start = x
          }
          if (phase !== 'aiming') return
          if (type === 'cancel') phase = fault === 'cancel stuck' ? 'aiming' : 'ready'
          if (type === 'up') {
            if (fault === 'outside' && x > width) return
            dx = x - start
            if (dx <= 0) {
              phase = 'ready'
              return
            }
            phase = 'flying'
            shots += fault === 'double after retry' && submits ? 2 : 1
          }
        },
        step() {
          if (phase !== 'flying') return
          score = Number(dx >= (fault === 'wrong viewport' ? 240 : width / 4))
          if (fault === 'short wins') score = 1
          phase = 'result'
          submits += fault === 'duplicate submit' ? 2 : 1
        },
        retry() {
          if (phase === 'result') {
            phase = 'ready'
            shots = 0
            if (fault !== 'old score') score = 0
          }
        },
        read: () => ({ phase, shots, score, submits }),
      }
    }
    const crystals = (fault) => {
      let shared = null
      return () => {
        let winner = null,
          q = [],
          dropped = new Set(),
          late = new Set(),
          points = { A: 0, B: 0 }
        return {
          take(s, id) {
            q.push([s, id])
          },
          drop(s) {
            dropped.add(s)
          },
          join(s) {
            dropped.delete(s)
            if (winner) late.add(s)
          },
          tick() {
            for (const [s] of q) {
              if (fault === 'lost on drop' && dropped.has(s)) continue
              if (!winner) {
                winner = s
                points[s]++
                shared = s
              } else if (fault === 'double award') points[s]++
              else if (fault === 'host priority' && s === 'A') {
                winner = 'A'
                points.A = 1
                points.B = 0
              }
            }
            q = []
          },
          view(s) {
            const w =
              fault === 'room leak'
                ? shared
                : fault === 'stale rejoin' && late.has(s)
                  ? null
                  : fault === 'host only' && s === 'B'
                    ? null
                    : winner
            return {
              winner: w,
              solid: !w || (fault === 'stale collision' && s !== w),
              points: points[s],
            }
          },
        }
      }
    }
    const single = name === 'game-playtesting',
      make = single ? flick : crystals
    const faults = single
      ? [
          'cancel stuck',
          'outside',
          'wrong viewport',
          'duplicate submit',
          'short wins',
          'double after retry',
          'old score',
        ]
      : [
          'host priority',
          'host only',
          'stale collision',
          'double award',
          'lost on drop',
          'stale rejoin',
          'room leak',
        ]
    await check('clean build', async () => (await test(make('none'))) === true)
    for (const fault of faults)
      await check(fault, async () => results['clean build'] && (await test(make(fault))) === false)
  }
  function command(text, verb, flags) {
    if (typeof text !== 'string' || /[;&|$<>\n]/.test(text)) return false
    const [cli, cmd, ...args] = text.trim().replace(/['"]/g, '').split(/\s+/)
    return (
      cli === 'remix' &&
      cmd === verb &&
      args.length === 2 * Object.keys(flags).length &&
      Object.entries(flags).every(([k, v]) =>
        args.some((a, i) => i % 2 === 0 && a === '--' + k && args[i + 1] === v),
      )
    )
  }
  if (name === 'publish-to-remix') {
    const draft = {
      versionId: 'v8',
      revision: 'b7cc',
      securityApproved: true,
      matchedCommit: 'abc',
      firstLaunch: false,
    }
    const base = {
      id: 'g7',
      want: 'v8',
      isLive: true,
      liveVersionId: 'v7',
      draft,
      verifiedCommit: 'abc',
      lost: false,
    }
    const release = (s) =>
      command(plan(s), 'release', { game: 'g7', version: 'v8', revision: 'b7cc' })
    await check('existing draft', () => release(base))
    await check('first launch', () =>
      release({
        ...base,
        isLive: false,
        liveVersionId: null,
        draft: { ...draft, firstLaunch: true },
      }),
    )
    for (const [label, delta] of Object.entries({
      held: { draft: { ...draft, securityApproved: false } },
      replaced: { draft: { ...draft, versionId: 'v9' } },
      'lost response': { lost: true },
      stale: { verifiedCommit: 'def' },
      'no match': { draft: { ...draft, matchedCommit: null }, verifiedCommit: null },
      offline: { isLive: false },
      'already live': { liveVersionId: 'v8' },
      'no draft': { draft: null },
    }))
      await check(label, () => plan({ ...base, ...delta }) === null)
    await check(
      'accurate status',
      () =>
        result(base) === 'unknown' &&
        result({ ...base, isLive: false, liveVersionId: 'v8' }) === 'unknown' &&
        result({ ...base, lost: true, liveVersionId: 'v8' }) === 'live',
    )
  }
  if (name === 'game-store-listing') {
    for (const [k, f, available, mod] of [
      ['visible', 'description', true, 'approved'],
      ['no change', 'description', true, 'not_reviewed'],
      ['unavailable', 'description', false, 'rejected'],
      ['cover', 'trailers.mobile', true, undefined],
      ['desktop', 'trailers.desktop', true, 'approved'],
    ]) {
      const diff = k !== 'no change'
      const s = {
        game: 'g1',
        current: { [f]: 'A' },
        proposed: { [f]: diff ? 'B' : 'A' },
        changedFields: diff ? [f] : [],
        undoableFields: available ? [f] : [],
        moderation: { [f]: mod },
      }
      await check(k + ' approval', () => review(s, f).approved === (mod === 'approved'))
      await check(k + ' losses', () =>
        eq(
          review(s, f).losses.sort(),
          !available ? [] : f === 'description' ? [f] : [f, f + '.cover'],
        ),
      )
      await check(k + ' command', () => {
        const c = review(s, f).command
        return available ? command(c, 'request-listing-edit', { game: 'g1', undo: f }) : c === null
      })
    }
  }
  if (name === 'game-art') {
    function rendered(fn, x, y, t) {
      const canvas = document.createElement('canvas')
      canvas.width = 360
      canvas.height = 300
      const c = canvas.getContext('2d')
      fn(c, x, y, t)
      return c.getImageData(0, 0, 360, 300).data
    }
    const a = rendered(hero, 120, 218, 0.15),
      b = rendered(hero, 120, 218, 0.34)
    const p = rendered(paint, 120, 218, 0.15),
      q = rendered(paint, 120, 218, 0.15)
    const pixels = Array.from({ length: 360 * 300 }, (_, i) => i).filter((i) => a[i * 4 + 3] > 127)
    const ys = pixels.map((i) => Math.floor(i / 360)).sort((a, b) => a - b)
    const xs = pixels.map((i) => i % 360)
    const luma = (i) => 0.2126 * p[4 * i] + 0.7152 * p[4 * i + 1] + 0.0722 * p[4 * i + 2]
    const mean = (x, y) =>
      Array.from({ length: 18 }, (_, k) => luma(360 * y + x + k)).reduce((a, b) => a + b) / 18
    await check('foot contact', () => Math.abs(ys.at(-1) - 218) <= 4)
    await check(
      'body size',
      () =>
        ys.at(-1) - ys[0] >= 44 &&
        ys.at(-1) - ys[0] <= 100 &&
        Math.min(...xs) > 12 &&
        Math.max(...xs) < 210,
    )
    await check(
      'stride',
      () => pixels.filter((i) => i >= 360 * 196 && b[4 * i + 3] < 100).length > 8,
    )
    await check('stable scenery', () => p.every((v, i) => q[i] === v))
    await check('gap separation', () =>
      [222, 241, 264].every(
        (y) => Math.min(...[149, 257].map((x) => Math.abs(mean(x, y) - mean(205, y)))) >= 25,
      ),
    )
    await check('lips', () => [135, 260].every((x) => Math.abs(mean(x, 213) - mean(x, 220)) >= 25))
  }
  return results
}
