import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Document, NodeIO } from '@gltf-transform/core'
import { KHRMeshQuantization } from '@gltf-transform/extensions'
import { prepare } from './prepare.mjs'
import { characterMotion } from './motion.mjs'
import { poseReader, checkMotion, checkCoverage } from './poses.mjs'

test('prepare expands bytes and keeps a fresh grounded copy', async () => {
  const doc = new Document()
  doc.createExtension(KHRMeshQuantization).setRequired(true)
  const buffer = doc.createBuffer()
  const attr = (type, data) => doc.createAccessor().setType(type).setArray(data).setBuffer(buffer)
  const pos = attr('VEC3', new Float32Array([0, -4, -1, 0, -4, 1, 0, 2, 0]))
  const tangents = attr(
    'VEC4',
    new Int8Array([127, 0, 0, 127, 127, 0, 0, 127, 127, 0, 0, -127]),
  ).setNormalized(true)
  const mesh = doc
    .createMesh()
    .addPrimitive(
      doc.createPrimitive().setAttribute('POSITION', pos).setAttribute('TANGENT', tangents),
    )
  doc.createScene().addChild(doc.createNode().setMesh(mesh).setTranslation([12, 4, 7]))
  const io = new NodeIO().registerExtensions([KHRMeshQuantization])
  const source = await io.writeBinary(doc)
  const { data, report } = await prepare(source, 2)
  assert.equal(Math.abs(report.yaw), 90)
  assert.ok(Math.abs(report.bounds.min[1]) < 1e-6)
  assert.ok(Math.abs(report.bounds.max[1] - 2) < 1e-6)
  const result = await io.readBinary(data)
  const arr = result
    .getRoot()
    .listMeshes()[0]
    .listPrimitives()[0]
    .getAttribute('TANGENT')
    .getArray()
  assert(arr instanceof Float32Array)
  assert.equal(arr[11], -1)
  assert.equal((await io.readBinary(source)).getRoot().listExtensionsRequired().length, 1)
  await assert.rejects(prepare(source, -1))
})
test('one action per input, time remap, interrupt and recovery', () => {
  const scene = new T.Group()
  for (const [id, y] of [
    ['head', 1.6],
    ['toeL', 0],
    ['toeR', 0],
  ]) {
    const node = new T.Bone()
    node.name = id
    node.position.y = y
    scene.add(node)
  }
  const read = poseReader(T, scene)
  const rest = read()
  const clip = (name, y) =>
    new T.AnimationClip(name, 1, [
      new T.NumberKeyframeTrack('toeR.position[y]', [0, 0.3, 0.7, 1], [0, y, y, 0]),
    ])
  const gltf = { scene, animations: [clip('Idle_Loop', 0), clip('Kick', 1.8)] }
  const moves = { kick: { name: 'Kick', duration: 0.9, keys: [[0.32, 0.4]] } }
  const motion = characterMotion(T, gltf, { moves })
  assert(motion.play('kick'))
  motion.update(0.2)
  assert(!motion.play('kick'))
  motion.cancel()
  assert.deepEqual(read(), rest)
  const frames = []
  motion.play('kick')
  for (let i = 0; i < 30; i++) {
    motion.update(1 / 30)
    frames.push(read())
  }
  assert(checkMotion('kick', rest, frames).consecutiveSamples > 5)
  assert.equal(motion.active, null)
  assert.throws(() => motion.play('unknown'))
  motion.dispose()
  assert.throws(() => motion.play('kick'))
  assert.throws(() =>
    characterMotion(T, gltf, { moves: { bad: { name: 'Kick', keys: [[2, 3]] } } }),
  )
})
test('pose checks reject idle, single-frame flashes and missing recoveries', () => {
  const stance = { low: 0, high: 0.03, head: 1.5 }
  const air = { low: 1.7, high: 2, head: 1.2 }
  assert.throws(() => checkMotion('flip', stance, [stance, air, stance, stance]))
  assert.throws(() => checkMotion('flip', stance, [stance, air, air, air]))
  assert.throws(() => checkMotion('kick', stance, [stance, stance, stance, stance]))
  assert.equal(checkMotion('flip', stance, [stance, air, air, stance]).consecutiveSamples, 2)
})

test('coverage catches a mirrored limb placed on top of its partner', () => {
  const root = new T.Group()
  const geometry = new T.BufferGeometry()
  const position = new T.Float32BufferAttribute([1, 0, 0, 1, 0, 0], 3)
  geometry.setAttribute('position', position)
  geometry.setAttribute('skinIndex', new T.Uint16BufferAttribute([0, 0, 0, 0, 1, 0, 0, 0], 4))
  geometry.setAttribute('skinWeight', new T.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0], 4))
  const mesh = new T.SkinnedMesh(geometry, new T.MeshBasicMaterial())
  root.add(mesh)
  const bones = ['left', 'right'].map((name, i) => {
    const bone = new T.Bone()
    bone.name = name
    bone.position.x = i ? 1 : -1
    mesh.add(bone)
    return bone
  })
  root.updateMatrixWorld(true)
  mesh.bind(new T.Skeleton(bones))
  const check = () => checkCoverage(T, root, ['left', 'right'], 0.1)
  assert.throws(check, /left/)
  position.setX(0, -1)
  check()
  mesh.visible = false
  assert.throws(check, /left, right/)
})

test('yaw follows paired shins and toes even with a deep tail and off-center boots', async () => {
  const doc = new Document()
  const mesh = doc.createMesh(),
    buffer = doc.createBuffer()
  const scene = doc.createScene(),
    node = doc.createNode().setMesh(mesh)
  scene.addChild(node)
  for (const x of [-0.21, 0.21]) {
    const points = new Float32Array([
      x,
      0,
      -0.09,
      x,
      0,
      0.28,
      x,
      0.25,
      0.02,
      x,
      0.25,
      -0.02,
      0,
      1,
      -0.83,
      0,
      2,
      0,
    ])
    mesh.addPrimitive(
      doc
        .createPrimitive()
        .setAttribute(
          'POSITION',
          doc.createAccessor().setType('VEC3').setBuffer(buffer).setArray(points),
        ),
    )
  }
  const io = new NodeIO()
  for (const degrees of [0, 90, 180, -90]) {
    node.setRotation(
      new T.Quaternion()
        .setFromAxisAngle(new T.Vector3(0, 1, 0), (degrees * Math.PI) / 180)
        .toArray(),
    )
    const bytes = await io.writeBinary(doc)
    const { report } = await prepare(bytes)
    assert.equal(report.yaw + degrees, 0)
    assert.equal((await prepare(bytes, 1.9, 15)).report.yaw, 15)
  }
})
