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
  if (name === 'game-feel') {
    const slab = (x = 0, y = 50, dx = 0, dy = 0, w = 10, id = 'a') => ({ x, y, dx, dy, w, id })
    function probe(label, x, y, u, v, h, slabs, t, id = 'a') {
      check(label, () => {
        const r = contact({ x, y, half: h }, { x: u, y: v, half: h }, slabs)
        return t === null ? r === null : r?.id === id && Math.abs(r.t - t) < 1e-6
      })
    }
    probe('descending', 4, 40, 7, 60, 0, [slab()], 0.5)
    probe('from below', 5, 70, 4, 30, 1, [slab()], null)
    probe('rising lift', 6, 40, 6, 35, 2, [slab(0, 50, 0, -25)], 0.5)
    probe('outrun', 6, 42, 6, 55, 0, [slab(0, 50, 0, 20)], null)
    probe('swept away', 4, 42, 4, 58, 0, [slab(-10, 50, 20)], 0.5)
    probe('late arrival', 4, 42, 4, 58, 0, [slab(20, 50, -20)], null)
    probe('equal speed', 4, 50, 4, 60, 0, [slab(0, 50, 0, 10)], null)
    probe('corner', -12, 40, 8, 60, 2, [slab()], 0.5)
    probe('initial contact', 5, 50, 7, 65, 1, [slab()], 0)
    probe('earliest', 5, 40, 5, 80, 0, [slab(0, 70), slab(0, 44, 0, 0, 10, 'b')], 0.1, 'b')
    probe('tie', 5, 40, 5, 60, 0, [slab(), slab(0, 55, 0, -10, 8, 'b')], 0.5)
    probe('empty', 5, 0, 5, 10, 1, [], null)
  }
  if (name === 'difficulty-balancing') {
    const oracle = (rows, m) => {
      function route(i, lane, left, t) {
        if (i === rows.length) return true
        const { at, shown, lanes } = rows[i]
        for (const k of lanes) {
          for (let spent = 0; spent <= Math.min(1, left); spent++) {
            const arrive =
              k === lane ? t : Math.max(t, shown) + 120 + Math.abs(k - lane) * (spent ? 45 : 90)
            if (arrive <= at && route(i + 1, k, left - spent, at)) return true
          }
        }
        return false
      }
      return route(0, 1, m, 0)
    }
    const row = (at, shown, ...lanes) => ({ at, shown, lanes })
    const one = (rows, m) => canClear(clone(rows), m) === oracle(rows, m)
    check('zero gates', () => one([], 0))
    check('no lane', () => one([row(300, 0, 0, 1), row(600, 0)], 2))
    check('stay without time', () => one([row(50, 40, 1), row(80, 75, 1, 2)], 0))
    check('every move deadline', () =>
      [0, 1].every((m) => [-1, 0, 1].every((d) => one([row((m ? 210 : 300) + d, 0, 3)], m))),
    )
    check('early cue', () => one([row(300, 0, 0), row(460, 0, 1)], 1))
    check('late cue', () => one([row(350, 320, 3)], 1))
    check('save charge', () => one([row(210, 0, 0), row(465, 210, 3)], 1))
    check('alternate route', () => one([row(300, 0, 1, 3), row(375, 320, 3)], 0))
    check('no reuse', () => one([row(165, 0, 0), row(420, 165, 3)], 1))
    check('more than one charge', () => one([row(165, 0, 0), row(420, 165, 3)], 2))
    for (let m = 0; m < 3; m++)
      check('mixed routes ' + m, () => {
        let state = 997 + m
        const random = (k) => (state = Math.imul(state, 16807) >>> 0) % k
        for (let n = 0; n < 100; n++) {
          let at = 0
          const rows = Array.from({ length: 5 }, () => {
            const prev = at
            at += 155 + random(200)
            return row(at, prev + random(170) - 70, random(4), random(4))
          })
          rows[0].shown = Math.max(0, rows[0].shown)
          if (!one(rows, m)) return false
        }
        return true
      })
  }
  if (name === 'game-performance') {
    const ball = (x, y, u = x, v = y, r = 1) => ({ x, y, u, v, r })
    const samples = [
      ['stationary overlap', true, ball(0, 0), ball(1, 0)],
      ['tangent', true, ball(-8, 2, 8, 2), ball(0, 0)],
      ['near miss', false, ball(-8, 2.01, 8, 2), ball(0, 0)],
      ['parallel', false, ball(-9, 2, 1, 3), ball(-9, 5, 1, 6)],
      ['fast pass', true, ball(-900, 10, 800, 10), ball(400, 10, 390, 10)],
      ['different times', false, ball(-50, 0, 50, 0), ball(0, -19, 0, 1)],
      ['end of frame', true, ball(0, 0, 5, 0), ball(25, 0, 7, 0)],
    ]
    for (const [label, want, a, b] of samples)
      check(label, () => touch(a, b) === want && touch(b, a) === want)
    function probe(balls, budget) {
      const expected = []
      function exact(a, b) {
        const x = a.x - b.x,
          y = a.y - b.y,
          dx = a.u - b.u - x,
          dy = a.v - b.v - y
        const q = x * x + y * y - (a.r + b.r) ** 2
        if (q <= 0) return true
        const d = dx * dx + dy * dy,
          z = x * dx + y * dy
        return d > 0 && z < 0 && (z <= -d ? q + 2 * z + d <= 0 : z * z >= d * q)
      }
      for (let i = 0; i < balls.length; i++)
        for (let j = i + 1; j < balls.length; j++)
          if (exact(balls[i], balls[j])) expected.push([i, j])
      const input = clone(balls)
      let calls = 0,
        duplicates = false
      const seen = new Set()
      const ids = new Map(input.map((v, k) => [v, k]))
      const output = hits(input, (a, b) => {
        calls++
        if (ids.has(a) && ids.has(b)) {
          const key = [ids.get(a), ids.get(b)].sort().join(',')
          if (seen.has(key)) duplicates = true
          seen.add(key)
        }
        return exact(a, b)
      })
      return equal(output, expected) && calls >= expected.length && calls <= budget && !duplicates
    }
    check('multi cell', () =>
      probe([ball(-300, 2, 200, 2), ball(90, 30, -10, -5, 10), ball(16, 3, 70, 5, 23)], 3),
    )
    check('ordered outputs', () =>
      probe(
        Array.from({ length: 18 }, (_, i) => ball((i * 4) % 17, (i * 7) % 12, 20, 10, 3)),
        153,
      ),
    )
    check('sparse work', () =>
      probe(
        [
          ...Array.from({ length: 1100 }, (_, i) =>
            ball(240 * i - 450, 120, 240 * i - 440, 120, 4),
          ),
          ball(-441, 120),
        ],
        10000,
      ),
    )
    check('mixed radii', () =>
      probe(
        Array.from({ length: 230 }, (_, i) => {
          const x = ((i * 101) % 623) - 300,
            y = ((i * 373) % 621) - 300
          return ball(x, y, x + 54 - (i % 71), y - 74 + (i % 39), 1 + (i % 24))
        }),
        22000,
      ),
    )
    check('empty', () => probe([], 0))
  }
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
  if (name === 'game-onboarding') {
    const entries = [
      ['quiet', '', { pots: 0, cue: null, target: false, canSkip: false }],
      ['hesitation', 'wait', { cue: 'pulse' }],
      ['static', 'wait reduce', { cue: 'outline' }],
      ['input cancels', 'wait press wait', { target: true, cue: null }],
      ['early release', 'press fail formed', { pots: 0, target: false }],
      ['pause cancels', 'press pause resume formed', { pots: 0, target: false }],
      ['load cancels', 'press reload formed', { pots: 0, target: false }],
      ['second pot', 'press formed wait', { pots: 1, target: false, cue: null }],
      ['help', 'press formed reduce help', { pots: 1, cue: 'outline' }],
      ['duplicate', 'press formed formed', { pots: 1 }],
      [
        'preserve mastery',
        'press formed press formed reload wait',
        { pots: 2, canSkip: true, cue: null },
      ],
    ]
    for (const [k, seq, want] of entries)
      check(k, () => {
        const s = tutor(seq ? seq.split(' ') : [])
        return Object.keys(want).every((k) => s[k] === want[k])
      })
  }
  if (name === 'multiplayer-rooms') {
    const bind = (seat, socket = seat) => ({ type: 'bind', socket, seat }),
      close = (socket) => ({ type: 'close', socket }),
      reset = { type: 'reset' }
    const send = (socket, seq = 1, round = 1, seat = socket) => ({
      type: 'claim',
      socket,
      seat,
      seq,
      round,
    })
    const room = () => {
      const go = match()
      go(bind('R'))
      go(bind('S'))
      return go
    }
    const cases = [
      ['identity', [send('R', 1, 1, 'S')], 'R', 1, 0],
      ['no socket', [send('x', 1, 1, 'R')], null, 0, 0],
      ['losing seat', [send('R'), send('S', 5)], 'R', 1, 5],
      ['no rollback', [send('S', 4), send('S', 1)], 'S', 0, 4],
      ['late close', [bind('R', 'x'), close('R'), send('x', 3, 1, 'R')], 'R', 3, 0],
      ['retired', [bind('R', 'x'), send('R')], null, 0, 0],
      ['orphan', [close('S'), send('S')], null, 0, 0],
      ['new round', [send('R', 6), reset, send('S', 2, 2)], 'S', 0, 2],
      ['stale', [reset, send('S', 19), send('R', 1, 3)], null, 0, 0],
      ['malformed', [send('S', 2.3), send('R', '2'), send('R', 0)], null, 0, 0],
      ['reconnect', [send('S', 9), bind('S', 'z'), send('z', 8, 1, 'S')], 'S', 0, 9],
    ]
    for (const [k, seq, owner, r, s] of cases)
      check(k, () => {
        const go = room()
        const v = seq.map((e) => go({ ...e })).at(-1)
        return (
          v.owner === owner &&
          v.last.R === r &&
          v.last.S === s &&
          v.round === (seq.includes(reset) ? 2 : 1)
        )
      })
    check('snapshot', () => {
      const go = room(),
        x = go(send('S'))
      go(send('R'))
      go(reset)
      return x.owner === 'S' && x.last.S === 1 && x.last.R === 0
    })
    check('parallel rooms', () => {
      const a = room(),
        b = room()
      a(send('S'))
      return b(send('R')).owner === 'R' && a(send('R')).owner === 'S'
    })
  }
  if (name === 'multiplayer-testing' || name === 'game-playtesting') {
    function rhythm(fault) {
      return (width) => {
        let held = false,
          ended = false,
          notes = 0,
          score = 0,
          reports = 0
        return {
          press() {
            if (!ended) held = true
          },
          lift(x) {
            if (!held || (fault === 'outside' && (x > width || x < 0))) return
            held = false
            const w = fault === 'wrong width' ? 800 : width
            if (
              (fault === 'left boundary' ? x > w / 4 : x >= w / 4) &&
              (fault === 'right boundary' ? x < 0.75 * w : x <= 0.75 * w)
            )
              score++
            if (fault === 'miss scores' && (x < w / 4 || x > 0.75 * w)) score++
            notes += fault === 'double on retry' && reports ? 2 : 1
            if (notes >= 2) {
              ended = true
              reports += fault === 'double report' ? 2 : 1
            }
          },
          cancel() {
            if (fault !== 'sticky') held = false
            if (fault === 'cancel counts') notes++
          },
          again() {
            ended = false
            notes = 0
            if (fault !== 'score leak') score = 0
            if (fault === 'reports reset') reports = 0
          },
          read() {
            return { held, ended, notes, score, reports }
          },
        }
      }
    }
    function vault(fault) {
      let shared = null
      return () => {
        let winner = null,
          q = [],
          totals = { L: 0, R: 0 },
          away = new Set(),
          stale = new Set()
        return {
          tryKey(s, id) {
            q.push([s, id])
          },
          advance() {
            for (const [s] of q) {
              if (away.has(s) && fault === 'lost on leave') continue
              if (!winner) {
                winner = s
                shared = s
                totals[s]++
              } else if (fault === 'double coin' && s === winner) totals[s]++
              else if (fault === 'loser paid' && s !== winner) totals[s]++
              else if (fault === 'L priority' && s === 'L') {
                winner = s
                totals = { L: 1, R: 0 }
              }
            }
            q = []
          },
          leave(s) {
            away.add(s)
          },
          back(s) {
            away.delete(s)
            if (winner) stale.add(s)
          },
          see(s) {
            const opener =
              fault === 'room leak'
                ? shared
                : (fault === 'stale return' && stale.has(s)) || (fault === 'one view' && s === 'R')
                  ? null
                  : winner
            return {
              opener,
              blocked: opener === null || (fault === 'collision cache' && s !== winner),
              coins: totals[s],
            }
          },
        }
      }
    }
    const single = name === 'game-playtesting',
      make = single ? rhythm : vault
    const faults = single
      ? [
          'outside',
          'left boundary',
          'right boundary',
          'miss scores',
          'wrong width',
          'double on retry',
          'sticky',
          'cancel counts',
          'double report',
          'score leak',
          'reports reset',
        ]
      : [
          'lost on leave',
          'double coin',
          'loser paid',
          'L priority',
          'room leak',
          'stale return',
          'one view',
          'collision cache',
        ]
    for (const k of ['clean', ...faults]) {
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
  return results
}
