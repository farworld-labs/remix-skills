import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Document, NodeIO } from '@gltf-transform/core'
import { fitFighter } from './fighter.mjs'
import { inferSurface } from './surface-fit.mjs'
import { checkFighter } from './fighter-check.mjs'

const io = new NodeIO()
async function model({ scale = 1, backwards = false, closed = false, split = false } = {}) {
  const doc = new Document(),
    buffer = doc.createBuffer(),
    mesh = doc.createMesh()
  const half = [
    [0.14, 1.9],
    [0.14, 1.62],
    [0.065, 1.58],
    [0.065, 1.53],
    [0.24, 1.5],
    [0.55, 1.02],
    [0.55, 0.87],
    [0.42, 0.87],
    [0.42, 1.02],
    [0.22, 1.32],
    [0.17, 1.32],
    [0.16, 1.04],
    [0.23, 0.62],
    [0.3, 0.15],
    [0.31, 0],
    [0.16, 0],
    [0.16, 0.15],
    [0.085, 0.62],
    [0, 0.87],
  ]
  const points = [
    ...half,
    ...half
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ]
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  const g = new T.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false }).translate(
    0,
    0,
    -0.08,
  )
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < 0.01 && p.getZ(i) > 0) p.setZ(i, backwards ? -0.24 : 0.24)
    else if (backwards) p.setZ(i, -p.getZ(i))
    if (closed && p.getY(i) < 0.8 && Math.abs(p.getX(i)) < 0.18) p.setX(i, 0)
  }
  const attr = (type, array) => doc.createAccessor().setType(type).setBuffer(buffer).setArray(array)
  const step = split ? Math.floor(p.count / 6) * 3 : p.count
  for (let i = 0; i < p.count; i += step) {
    const xyz = p.array.slice(i * 3, (i + step) * 3)
    mesh.addPrimitive(
      doc
        .createPrimitive()
        .setAttribute('POSITION', attr('VEC3', xyz))
        .setAttribute(
          'TEXCOORD_0',
          attr('VEC2', g.attributes.uv.array.slice(i * 2, (i + step) * 2)),
        )
        .setAttribute(
          'COLOR_0',
          attr(
            'VEC3',
            xyz.map((v) => Math.abs(v) / 2),
          ),
        ),
    )
  }
  const node = doc.createNode().setMesh(mesh)
  doc.createScene().addChild(doc.createNode().setScale([scale, scale, scale]).addChild(node))
  return io.writeBinary(doc)
}

test('one connected mesh keeps triangle corners, UV seams and a replayable skin at world scale', async () => {
  for (const split of [false, true]) {
    const input = await model({ scale: 1.23, split })
    const original = await io.readBinary(input)
    const fit = inferSurface(
      original
        .getRoot()
        .listNodes()
        .find((n) => n.getMesh()),
    )
    const bytes = await fitFighter(input, 'auto')
    assert.deepEqual(await fitFighter(input, JSON.parse(JSON.stringify(fit))), bytes)
    const rig = await io.readBinary(bytes)
    const prims = (d) => d.getRoot().listMeshes()[0].listPrimitives()
    const seen = new Map()
    let duplicate = false
    for (const [i, p] of prims(rig).entries()) {
      const source = prims(original)[i]
      for (const key of ['TEXCOORD_0', 'COLOR_0'])
        assert.deepEqual(p.getAttribute(key).getArray(), source.getAttribute(key).getArray())
      const pos = p.getAttribute('POSITION')
      for (let n = 0; n < pos.getCount(); n++) {
        const key = pos.getElement(n, []).join(',')
        const inputPoint = source.getAttribute('POSITION').getElement(n, [])
        assert.ok(pos.getElement(n, []).every((v, i) => Math.abs(v - inputPoint[i] * 1.23) < 1e-6))
        const w = p.getAttribute('WEIGHTS_0').getElement(n, []),
          ids = p.getAttribute('JOINTS_0').getElement(n, [])
        assert.ok(w.every((v) => v >= 0) && Math.abs(w.reduce((a, b) => a + b) - 1) < 1e-6)
        assert.ok(ids.every((id) => id < 17))
        if (seen.has(key)) {
          assert.deepEqual(seen.get(key), [w, ids])
          duplicate = true
        }
        seen.set(key, [w, ids])
      }
    }
    assert.ok(duplicate)
    const a = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '')
    const meshes = a.scene.getObjectsByProperty('isSkinnedMesh', true)
    assert.equal(meshes.length, prims(original).length)
    checkFighter(T, a, { soles: meshes.map((m) => m.name) })
    await assert.rejects(fitFighter(bytes, 'auto'), /existing rig/)
  }
})
test('single mesh rejects blocked legs and reversed feet', async () => {
  await assert.rejects(fitFighter(await model({ closed: true }), 'auto'), /separated legs/)
  await assert.rejects(fitFighter(await model({ backwards: true }), 'auto'), /facing/)
})

test('a prepared indexed surface keeps original vertex IDs, index width and attributes', async () => {
  const doc = await io.readBinary(await model())
  const primitive = (d) => d.getRoot().listMeshes()[0].listPrimitives()[0]
  const source = primitive(doc)
  const indices = Uint32Array.from(
    { length: source.getAttribute('POSITION').getCount() },
    (_, i) => Math.floor(i / 3) * 3 + ((i + 1) % 3),
  )
  source.setIndices(
    doc
      .createAccessor()
      .setType('SCALAR')
      .setArray(indices)
      .setBuffer(doc.getRoot().listBuffers()[0]),
  )
  const result = primitive(await io.readBinary(await fitFighter(await io.writeBinary(doc), 'auto')))
  assert.deepEqual(result.getIndices().getArray(), indices)
  for (const key of source.listSemantics())
    assert.deepEqual(result.getAttribute(key).getArray(), source.getAttribute(key).getArray())
})

test('the lowest hand vertices in the partial slice below the first arm section follow the wrist', async () => {
  const doc = await io.readBinary(await model())
  const p = doc.getRoot().listMeshes()[0].listPrimitives()[0].getAttribute('POSITION')
  for (let i = 0; i < p.getCount(); i++)
    if (Math.abs(p.getElement(i, [])[0]) > 0.4 && p.getElement(i, [])[1] < 0.9)
      p.setElement(i, [p.getElement(i, [])[0], 0.862, p.getElement(i, [])[2]])
  const rig = await io.readBinary(await fitFighter(await io.writeBinary(doc), 'auto'))
  const prim = rig.getRoot().listMeshes()[0].listPrimitives()[0]
  const bones = rig.getRoot().listSkins()[0].listJoints()
  let tips = 0
  for (let i = 0; i < p.getCount(); i++) {
    const [x, y] = p.getElement(i, [])
    if (Math.abs(x) < 0.4 || y > 0.9) continue
    tips++
    const id = prim.getAttribute('JOINTS_0').getElement(i, [])[0]
    assert.equal(bones[id].getName(), x > 0 ? 'wristL' : 'wristR')
    assert.equal(prim.getAttribute('WEIGHTS_0').getElement(i, [])[0], 1)
  }
  assert.ok(tips > 0)
})
