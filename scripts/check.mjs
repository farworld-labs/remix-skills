import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkComparison } from './comparison.mjs'
import { checkRelease, fingerprint, screen } from './benefit.mjs'
import { checkCatalog } from './catalog.mjs'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const read = (file) => readFileSync(resolve(root, file), 'utf8')
const [mode, source] = process.argv.slice(2)
if (mode && (!['--compare', '--update'].includes(mode) || !source))
  throw Error('Choose --compare or --update with an export path')
const snapshot = 'scripts/creator-tools.json'
const api = mode ? JSON.parse(readFileSync(source, 'utf8')) : JSON.parse(read(snapshot))
const refs = { owner: new Set(), agent: new Set(), tools: new Set() }
const categoryBySkill = new Map()
const entries = new Map()
const index = read('README.md')
for (const file of readdirSync(root, { recursive: true })
  .map((path) => path.split(sep).join('/'))
  .sort()) {
  if (!/(^|\/)(?:SKILL|GUIDE)\.md$/i.test(file)) continue
  assert(/^[a-z-]+\/[a-z0-9-]+\/(?:SKILL|GUIDE)\.md$/.test(file), 'Unexpected skill path ' + file)
  const [category, name] = file.split('/')
  const body = read(file)
  const meta = body.match(/^---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n/)
  assert(meta && meta[1] === name && !entries.has(name), file + ' needs unique matching metadata')
  entries.set(name, file)
  if (file.endsWith('/SKILL.md')) categoryBySkill.set(name, category)
  assert(index.includes('](' + file + ')'), 'Missing index link to ' + file)
  for (const [, target] of body.matchAll(/\]\(([^)]+)\)/g)) {
    if (target.startsWith('https://')) continue
    const dir = resolve(root, dirname(file))
    const path = resolve(dir, target)
    assert(path.startsWith(dir + sep) && existsSync(path), 'Check ' + file + ' link ' + target)
  }
  for (const [, client, name] of body.matchAll(
    /(?:`|^)(remix-client|remix) ([a-z][a-z0-9-]*)\b/gm,
  )) {
    const key = client === 'remix' ? 'owner' : 'agent'
    assert(api[key].includes(name), file + ' uses unknown ' + client + ' command ' + name)
    refs[key].add(name)
  }
  for (const [name] of body.matchAll(/\bremix_[a-z0-9_]+\b/g)) {
    assert(Object.hasOwn(api.tools, name), file + ' uses unknown tool ' + name)
    refs.tools.add(name)
  }
}
assert(categoryBySkill.size > 0)
assert(!existsSync(resolve(root, 'evaluations/backlog.json')), 'No publication exemptions')
for (const [name, file] of entries) {
  const path = 'evaluations/' + name + '.json'
  assert(existsSync(resolve(root, path)), 'Compare with an unaided attempt and add ' + path)
  const record = JSON.parse(read(path))
  checkComparison(record)
  if (categoryBySkill.has(name)) {
    checkRelease(name, record, fingerprint(resolve(root, dirname(file))))
  } else {
    screen(name, record)
  }
}
checkCatalog(JSON.parse(read('skills.sh.json')), categoryBySkill)
for (const [, target] of index.matchAll(/\]\(([^)]+\/(?:SKILL|GUIDE)\.md)\)/g))
  assert(existsSync(resolve(root, target)), target)
const capabilities = api.capabilities.filter(
  (row) => refs.tools.has(row.tool) || refs.owner.has(row.owner) || refs.agent.has(row.agent),
)
const used = {
  capabilities,
  owner: [...refs.owner].sort(),
  agent: [...refs.agent].sort(),
  tools: Object.fromEntries([...refs.tools].sort().map((name) => [name, api.tools[name]])),
}
if (mode === '--update')
  writeFileSync(resolve(root, snapshot), JSON.stringify(used, null, 2) + '\n')
else
  assert.deepEqual(
    used,
    JSON.parse(read(snapshot)),
    'Review changed creator tool references or schemas',
  )
for (const file of [
  'scripts/catalog.test.mjs',
  'scripts/comparison.test.mjs',
  'scripts/benefit.test.mjs',
  'development/mobile-controls/examples/controls.test.mjs',
  'game-design/game-feel/examples/landing.test.mjs',
  'game-design/game-feel/examples/camera.test.mjs',
  'game-design/difficulty-balancing/examples/gates.test.mjs',
  'multiplayer/multiplayer-rooms/examples/gem-race.mjs',
]) {
  execFileSync(process.execPath, [file], { cwd: root, stdio: 'inherit' })
}
process.stdout.write(
  'Checked ' + categoryBySkill.size + ' skills and ' + refs.tools.size + ' creator tools.\n',
)
