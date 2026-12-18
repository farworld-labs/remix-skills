import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export function fingerprint(dir) {
  const entries = []
  function walk(folder) {
    for (const d of readdirSync(join(dir, folder), { withFileTypes: true })) {
      if (d.name === 'node_modules' || d.name === '.DS_Store') continue
      const file = folder + d.name
      if (d.isDirectory()) walk(file + '/')
      else {
        assert(d.isFile(), 'Use regular files inside the skill')
        const name = file === 'GUIDE.md' ? 'SKILL.md' : file
        entries.push([
          name,
          createHash('sha256')
            .update(readFileSync(join(dir, file)))
            .digest('hex'),
        ])
      }
    }
  }
  walk('')
  return createHash('sha256')
    .update(JSON.stringify(entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))))
    .digest('hex')
}

const digest = /^[a-f0-9]{64}$/
const nonempty = (s) => typeof s === 'string' && s.trim().length > 0
const strict = new Set(['publish-to-remix', 'game-leaderboards', 'game-store-listing'])
const needsPlayers = new Set(['core-game-loop', 'game-art', 'game-onboarding'])

export function screen(name, record) {
  const { evaluation } = record
  assert.equal(evaluation.name, name, 'Evidence belongs to a different skill')
  assert.match(evaluation.fingerprint, digest)
  const { pairs, checks, critical, kind } = evaluation
  assert(['behavior', 'player', 'mesh'].includes(kind))
  assert(Array.isArray(pairs) && pairs.length >= 3, 'Require at least three pairs')
  assert(nonempty(evaluation.outcome), 'Describe the concrete player or creator benefit')
  assert(nonempty(evaluation.review), 'Explain the result and tradeoffs')
  const mesh = kind === 'mesh'
  if (mesh) assert.equal(name, 'character-rigging')
  if (!mesh) {
    assert(
      Array.isArray(checks) &&
        checks.length >= 2 &&
        checks.every(nonempty) &&
        new Set(checks).size === checks.length,
      'Name distinct checks',
    )
    assert(
      Array.isArray(critical) && critical.every((c) => checks.includes(c)),
      'Unknown safety check',
    )
    if (strict.has(name))
      assert(
        checks.every((c) => critical.includes(c)),
        'Protect every operation check',
      )
  }
  if (kind === 'player')
    assert(nonempty(evaluation.blindReview), 'Include blinded playtest evidence')
  let before = 0,
    after = 0,
    total = 0,
    wins = 0,
    safe = true
  const runs = new Set()
  const outputs = new Set()
  for (const p of pairs) {
    assert(nonempty(p.id) && !runs.has(p.id), 'Duplicate or missing trial ID')
    runs.add(p.id)
    const output = p.without.artifact + '-' + p.with.artifact
    assert(!outputs.has(output), 'Repeated pair of artifacts')
    outputs.add(output)
    for (const result of [p.without, p.with]) {
      assert.match(result.artifact, digest)
      if (mesh) {
        assert(
          Number.isSafeInteger(result.stretched) &&
            result.stretched >= 0 &&
            result.stretched <= p.edges,
        )
        assert(Number.isFinite(result.driftMm) && result.driftMm >= 0)
        assert(Number.isFinite(result.floorMm) && result.floorMm >= 0)
        assert.equal(typeof result.intact, 'boolean')
      } else {
        assert(
          Array.isArray(result.failed) &&
            result.failed.every((c) => checks.includes(c)) &&
            new Set(result.failed).size === result.failed.length,
          'Unknown or repeated failed check',
        )
        assert(Number.isFinite(result.costUSD) && result.costUSD >= 0, 'Record the cost')
      }
    }
    const a = p.without,
      b = p.with
    if (a.artifact === b.artifact) {
      if (mesh) assert.deepEqual(a, b, 'Identical meshes must have identical scores')
      else
        assert.deepEqual(
          [...a.failed].sort(),
          [...b.failed].sort(),
          'Identical programs must have identical scores',
        )
    }
    if (mesh) {
      assert(Number.isSafeInteger(p.edges) && p.edges > 0)
      before += a.stretched
      after += b.stretched
      total += p.edges
      if (b.stretched < a.stretched) wins++
      safe &&= b.intact && b.driftMm <= 1 && b.floorMm <= 1
    } else {
      total += checks.length
      before += checks.length - a.failed.length
      after += checks.length - b.failed.length
      if (b.failed.length < a.failed.length) wins++
      safe &&= !b.failed.some((c) => critical.includes(c))
    }
  }
  const gain = mesh ? before > 0 && 10 * after <= 9 * before : 10 * (after - before) >= total
  const reliable = mesh ? 100 * after <= total : 10 * after >= 9 * total
  const repeated = wins * 3 >= pairs.length * 2
  const human = !needsPlayers.has(name) || kind === 'player'
  const passed = !!(gain && reliable && repeated && safe && human)
  return { passed, wins, total, before, after, safe, repeated, gain, reliable, human }
}

export function checkRelease(name, record, hash) {
  const result = screen(name, record)
  assert.equal(
    record.evaluation.fingerprint,
    hash,
    'Skill changed. Repeat the comparison for ' + name,
  )
  assert(result.passed, 'Insufficient player benefit for ' + name)
  assert(
    record.measures.some((row) => row.without === result.before && row.with === result.after),
    'Report the actual primary totals',
  )

  assert(['helped', 'mixed'].includes(record.verdict), 'No positive verdict for ' + name)
  return result
}
