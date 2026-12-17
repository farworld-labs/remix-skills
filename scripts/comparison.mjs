import assert from 'node:assert/strict'

export function checkComparison(record) {
  for (const key of ['task', 'input', 'setup', 'method', 'evidence', 'limits'])
    assert(typeof record[key] === 'string' && record[key].trim(), 'Missing comparison field ' + key)
  assert(['helped', 'mixed', 'unchanged', 'regressed'].includes(record.verdict), 'Missing verdict')
  assert(
    Array.isArray(record.measures) && record.measures.length >= 2,
    'Compare quality and cost or failure',
  )
  const metrics = new Set()
  for (const row of record.measures) {
    assert(typeof row.metric === 'string' && row.metric.trim(), 'Name each metric')
    assert(!metrics.has(row.metric), 'Repeated metric ' + row.metric)
    metrics.add(row.metric)
    for (const side of ['without', 'with']) {
      const value = row[side]
      assert(
        Number.isFinite(value) || (typeof value === 'string' && value.trim()),
        'Missing ' + side + ' result for ' + row.metric,
      )
    }
  }
}
