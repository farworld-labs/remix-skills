import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkRelease, fingerprint } from './benefit.mjs'

const hash = 'd'.repeat(64)
const sample = (name = 'jump') => ({
  verdict: 'helped',
  measures: [{ metric: 'Checks passed', without: 3, with: 6 }],
  evaluation: {
    name,
    fingerprint: hash,
    outcome: 'Keep late jumps playable.',
    review: 'Fewer misses at each frame rate.',
    kind: 'behavior',
    checks: ['jump', 'no repeat'],
    critical: ['no repeat'],
    pairs: ['30', '60', '120'].map((id, i) => ({
      id,
      without: { artifact: String(i).repeat(64), failed: ['jump'], costUSD: 0 },
      with: { artifact: String(i + 3).repeat(64), failed: [], costUSD: 0.1 },
    })),
  },
})
const testRelease = (r) => checkRelease(r.evaluation.name, r, hash)
test('repeated wins and disclosed tradeoffs can qualify', () => {
  const r = sample()
  r.verdict = 'mixed'
  assert.equal(testRelease(r).wins, 3)
})
test('a tie, a single win, a regression and stale evidence cannot ship', () => {
  for (const edit of [
    (r) => r.evaluation.pairs.forEach((p) => (p.without.failed = [])),
    (r) => r.evaluation.pairs.slice(1).forEach((p) => (p.without.failed = [])),
    (r) => r.evaluation.pairs[0].with.failed.push('no repeat'),
    (r) => r.evaluation.pairs.pop(),
    (r) => (r.evaluation.pairs[1].id = '30'),
    (r) => (r.evaluation.fingerprint = 'a'.repeat(64)),
    (r) => (r.verdict = 'unchanged'),
    (r) => (r.evaluation.pairs[0].with.failed = ['unrelated']),
    (r) => r.evaluation.checks.push(...Array.from({ length: 15 }, (_, i) => String(i))),
  ]) {
    const r = sample()
    edit(r)
    assert.throws(() => testRelease(r))
  }
})
test('safety failures cannot be averaged away and proxy metrics cannot prove enjoyment', () => {
  const r = sample('publish-to-remix')
  assert.throws(() => testRelease(r))
  r.evaluation.critical = r.evaluation.checks
  r.evaluation.checks = [...r.evaluation.checks, 'extra', 'fourth']
  r.evaluation.critical = r.evaluation.checks
  r.evaluation.pairs[0].with.failed.push('no repeat')
  assert.throws(() => testRelease(r))
  assert.throws(() => testRelease(sample('game-art')))
  assert.throws(() => checkRelease('another-name', sample(), hash))
})
test('bundle changes invalidate a comparison even when the instructions stay the same', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'skill-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(join(dir, 'SKILL.md'), 'Read helper')
  writeFileSync(join(dir, 'helper.mjs'), 'v1')
  const value = fingerprint(dir)
  writeFileSync(join(dir, 'helper.mjs'), 'v2')
  assert.notEqual(fingerprint(dir), value)
})
test('copied artifacts or a contradictory summary cannot manufacture a benefit', () => {
  const r = sample()
  r.measures[0].without = 0
  assert.throws(() => testRelease(r), /totals/)
  const u = sample()
  u.evaluation.pairs[1] = { ...u.evaluation.pairs[0], id: 'new' }
  assert.throws(() => testRelease(u), /Repeated pair/)
})
test('a large stretch reduction cannot mask a sliding foot or lost geometry', () => {
  const r = JSON.parse(
    readFileSync(new URL('../evaluations/character-rigging.json', import.meta.url)),
  )
  const check = () => checkRelease('character-rigging', r, r.evaluation.fingerprint)
  assert.equal(check().wins, 3)
  const output = r.evaluation.pairs[0].with
  output.driftMm = 2
  assert.throws(check, /Insufficient/)
  output.driftMm = 0
  output.intact = false
  assert.throws(check, /Insufficient/)
})
