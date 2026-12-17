import assert from 'node:assert/strict'
import test from 'node:test'
import { checkCatalog } from './catalog.mjs'

const categoryBySkill = new Map([
  ['jump', 'game-design'],
  ['dash', 'game-design'],
  ['sound', 'audio'],
])

function catalog() {
  return {
    paths: ['./audio', './game-design'],
    groupings: [
      { title: 'Game Design', skills: ['dash', 'jump'] },
      { title: 'Audio', skills: ['sound'] },
      { title: 'Retired names', skills: ['old-skill'] },
    ],
  }
}

test('matches folders by name and permits removal of the retired group', () => {
  const config = catalog()
  checkCatalog(config, categoryBySkill)
  config.groupings.pop()
  checkCatalog(config, categoryBySkill)
})

test('a new category needs both a discovery path and a listing', () => {
  const expanded = new Map(categoryBySkill).set('replay', 'testing')
  const config = catalog()
  assert.throws(() => checkCatalog(config, expanded), /Missing .*\.\/testing/)
  config.paths.push('./testing')
  assert.throws(() => checkCatalog(config, expanded), /Missing .*replay/)
  config.groupings.push({ title: 'Testing', skills: ['replay'] })
  checkCatalog(config, expanded)
})

test('rejects swapped categories even when the set of names is unchanged', () => {
  const config = catalog()
  config.groupings[0].skills = ['dash', 'sound']
  config.groupings[1].skills = ['jump']
  assert.throws(() => checkCatalog(config, categoryBySkill), /sound .*Game Design.*audio/)
})

for (const [skills, error] of [
  [['dash', 'jump', 'jump'], /Duplicate .*jump/],
  [['dash', 'typo'], /Unknown .*typo/],
  [['dash'], /Missing .*jump/],
]) {
  test('rejects incorrect Game Design entries ' + skills.join(', '), () => {
    const config = catalog()
    config.groupings[0].skills = skills
    assert.throws(() => checkCatalog(config, categoryBySkill), error)
  })
}

test('retired names cannot stand in for an active listing', () => {
  const config = catalog()
  config.groupings[0].skills.pop()
  config.groupings[2].skills.push('jump')
  assert.throws(() => checkCatalog(config, categoryBySkill), /retired.*jump/)
})
