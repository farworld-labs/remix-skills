import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { checkComparison } from './comparison.mjs'

const example = JSON.parse(
  readFileSync(new URL('../evaluations/character-rigging.json', import.meta.url)),
)
test('zero, failed trials and losses are valid evidence', () => {
  const measures = [
    { metric: 'wins', without: 1, with: 0 },
    { metric: 'elapsed', without: 54, with: 'timeout' },
  ]
  checkComparison({ ...example, verdict: 'regressed', measures })
})
test('an unpaired measure or repeated metric cannot stand in for a comparison', () => {
  for (const side of ['with', 'without']) {
    const record = structuredClone(example)
    delete record.measures[0][side]
    assert.throws(() => checkComparison(record), /Missing/)
  }
  assert.throws(
    () => checkComparison({ ...example, measures: Array(2).fill(example.measures[0]) }),
    /Repeated/,
  )
})
