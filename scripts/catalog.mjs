import assert from 'node:assert/strict'

export function checkCatalog({ paths, groupings }, categoryBySkill) {
  assert(Array.isArray(paths), 'skills.sh.json needs discovery paths')
  const missingPaths = new Set([...categoryBySkill.values()].map((category) => './' + category))
  for (const path of paths) {
    assert(missingPaths.delete(path), 'Unknown or duplicate skills.sh.json path ' + path)
  }
  assert(!missingPaths.size, 'Missing skills.sh.json paths: ' + [...missingPaths].join(', '))

  assert(Array.isArray(groupings) && groupings.length <= 50, 'Check skills.sh.json groupings')
  const groups = new Set()
  const listed = new Set()
  for (const { title, skills } of groupings) {
    assert(typeof title === 'string' && title.trim(), 'Missing skills.sh.json group title')
    const category = title.toLowerCase().replaceAll(' ', '-')
    assert(!groups.has(category), 'Duplicate skills.sh.json group ' + title)
    groups.add(category)
    assert(
      Array.isArray(skills) && skills.length && skills.length <= 500,
      'Check skills in ' + title,
    )
    for (const name of skills) {
      assert.match(name, /^[a-z0-9-]+$/, 'Use the exact skill slug in ' + title)
      assert(!listed.has(name), 'Duplicate skills.sh.json entry for ' + name)
      listed.add(name)
      if (title === 'Retired names') {
        assert(!categoryBySkill.has(name), 'Active skill listed as retired: ' + name)
        continue
      }
      const folder = categoryBySkill.get(name)
      assert(folder, 'Unknown skill in ' + title + ': ' + name)
      assert.equal(
        category,
        folder,
        name + ' is listed under ' + title + ' but lives in ./' + folder,
      )
    }
  }
  for (const name of categoryBySkill.keys()) {
    assert(listed.has(name), 'Missing skills.sh.json entry for ' + name)
  }
}
