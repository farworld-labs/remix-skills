import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Document, NodeIO } from '@gltf-transform/core'
import { fitFighter } from './fighter.mjs'
import { checkFighter } from './fighter-check.mjs'

function mannequin({ scale = 1, skip = false, offset = 0 } = {}) {
  const doc = new Document(),
    buffer = doc.createBuffer(),
    scene = doc.createScene()
  const root = doc.createNode().setScale([scale, scale, scale])
  scene.addChild(root)
  const attr = (t, a) => doc.createAccessor().setBuffer(buffer).setType(t).setArray(a)
  function add(name, x, y, w, h) {
    const g = new T.BoxGeometry(w, h, 0.13, 2, 6, 2)
    const prim = doc
      .createPrimitive()
      .setAttribute('POSITION', attr('VEC3', g.attributes.position.array))
      .setIndices(attr('SCALAR', g.index.array))
    root.addChild(
      doc.createNode(name).setMesh(doc.createMesh().addPrimitive(prim)).setTranslation([x, y, 0]),
    )
  }
  add('segment_0', 0, 1.74, 0.33, 0.32)
  add('body', 0, 1.26, 0.32, 0.55)
  for (const sign of [1, -1]) {
    add('duplicate', sign * 0.245, 1.38, 0.2, 0.28)
    add('duplicate', sign * 0.388, 1.14, 0.18, 0.28)
    add('', sign * 0.475, 1.02 + (sign > 0 ? offset : 0), 0.16, 0.17)
    add('', sign * 0.49, 0.924, 0.036, 0.04)
    add('', sign * 0.15, 0.62, 0.19, 0.84)
    if (sign === 1 || !skip) add('', sign * 0.23, 0.11, 0.15, 0.22)
  }
  return new NodeIO().writeBinary(doc)
}

test('automatic fitting handles unnamed parts, duplicate labels and world scaling', async () => {
  for (const scale of [0.6, 1.3]) {
    const bytes = await fitFighter(await mannequin({ scale }), 'auto')
    const actor = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '')
    const parts = actor.scene.getObjectsByProperty('isSkinnedMesh', true)
    assert.equal(new Set(parts.map((p) => p.name)).size, 14)
    checkFighter(T, actor)
    const bone = actor.scene.getObjectByName('wristL')
    assert.ok(Math.abs(bone.getWorldPosition(new T.Vector3()).y / scale - 1.09) < 0.015)
    for (const index of [4, 5, 10, 11]) {
      const mesh = parts[index]
      const joint = mesh.geometry.attributes.skinIndex.getX(0)
      assert.equal(mesh.skeleton.bones[joint].name, index < 10 ? 'wristL' : 'wristR')
    }
  }
})
test('one missing shoe or unpaired hand fails before binding', async () => {
  await assert.rejects(fitFighter(await mannequin({ skip: true }), 'auto'), /shoe on R/)
  await assert.rejects(fitFighter(await mannequin({ offset: 0.16 }), 'auto'), /Automatic fit/)
})
test('the CLI emits an editable map that replays exactly and protects existing files', async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), 'auto-fit-'))
  t.after(() => rm(cwd, { recursive: true, force: true }))
  const source = await mannequin()
  await writeFile(join(cwd, 'source.glb'), source)
  const cli = fileURLToPath(new URL('fighter.mjs', import.meta.url))
  const run = (config, dest) =>
    execFileSync(process.execPath, [cli, 'source.glb', config, dest], { cwd, stdio: 'pipe' })
  const map = JSON.parse(run('--auto', 'a.glb'))
  assert.equal(map.parts.segment_0, 'head')
  await writeFile(join(cwd, 'map.json'), JSON.stringify(map))
  run('map.json', 'b.glb')
  assert.deepEqual(await readFile(join(cwd, 'a.glb')), await readFile(join(cwd, 'b.glb')))
  assert.throws(() => run('--auto', 'source.glb'), /EEXIST/)
  assert.deepEqual(await readFile(join(cwd, 'source.glb')), Buffer.from(source))
})
