import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Document, NodeIO } from '@gltf-transform/core'
import { fitFighter } from './fighter.mjs'
import { checkFighter } from './fighter-check.mjs'
const joints = {
  hips: [0, 1, 0],
  chest: [0, 1.2, 0],
  head: [0, 1.57, 0],
  shoulder: [0.16, 1.44, 0],
  elbow: [0.32, 1.21, 0],
  wrist: [0.44, 0.98, 0],
  thigh: [0.09, 1, 0],
  knee: [0.17, 0.64, 0.01],
  ankle: [0.27, 0.17, 0],
  toe: [0.3, 0.03, 0.12],
}
const parts = { sole: 'ankleL', mitten: 'wristL', sleeve: ['shoulderL', 'elbowL', 1.28, 1.14] }
async function mesh(scale) {
  const doc = new Document(),
    scene = doc.createScene(),
    buffer = doc.createBuffer()
  for (const [name, y] of [
    ['sole', 0.04],
    ['mitten', 0.98],
    ['sleeve', 1.21],
  ]) {
    const position = doc
      .createAccessor()
      .setBuffer(buffer)
      .setType('VEC3')
      .setArray(new Float32Array([0, 0, 0, 0.02, 0.04, 0, 0.02, -0.04, 0]))
    const mesh = doc
      .createMesh()
      .addPrimitive(doc.createPrimitive().setAttribute('POSITION', position))
    scene.addChild(
      doc
        .createNode(name)
        .setMesh(mesh)
        .setScale([scale, scale, scale])
        .setTranslation([0.3 * scale, y * scale, 0]),
    )
  }
  return new NodeIO().writeBinary(doc)
}
async function load(scale = 1) {
  const fit = Object.fromEntries(
    Object.entries(joints).map(([name, v]) => [name, v.map((x) => x * scale)]),
  )
  const result = await fitFighter(await mesh(scale), {
    joints: fit,
    parts: { ...parts, sleeve: ['shoulderL', 'elbowL', 1.28 * scale, 1.14 * scale] },
  })
  return new GLTFLoader().parseAsync(
    result.buffer.slice(result.byteOffset, result.byteOffset + result.byteLength),
    '',
  )
}
test('exported moves load, carry weighted vertices and return to bind pose at different scales', async () => {
  for (const scale of [0.5, 1, 2]) {
    const gltf = await load(scale)
    const sleeve = gltf.scene.getObjectByName('part_sleeve')
    gltf.scene.updateMatrixWorld(true)
    const vertex = () => sleeve.getVertexPosition(0, new T.Vector3())
    const rest = vertex()
    assert.ok(Math.abs(rest.y - 1.21 * scale) < 1e-5)
    assert.ok(Math.abs(sleeve.geometry.attributes.skinWeight.getX(0) - 0.5) < 1e-5)
    assert.ok(checkFighter(T, gltf).Kick.maxDriftInLegLengths < 0.005)
    assert.ok(vertex().distanceTo(rest) < 1e-5)
    const mixer = new T.AnimationMixer(gltf.scene)
    mixer.clipAction(gltf.animations.find((c) => c.name === 'Kick')).play()
    mixer.update(0.39)
    gltf.scene.updateMatrixWorld(true)
    assert.ok(vertex().distanceTo(rest) > 0.1 * scale)
  }
})
test('rejects a frozen lead arm and a one-sample wrist twist even when the feet still move', async () => {
  const gltf = await load()
  const kick = gltf.animations.find((c) => c.name === 'Kick')
  const tracks = kick.tracks.filter((t) => /elbowL|shoulderL/.test(t.name))
  const saved = tracks.map((t) => t.values.slice())
  for (const t of tracks) for (let i = 4; i < t.values.length; i += 4) t.values.copyWithin(i, 0, 4)
  assert.throws(() => checkFighter(T, gltf), /counterbalance/)
  tracks.forEach((t, i) => t.values.set(saved[i]))
  kick.tracks.find((t) => t.name === 'wristL.quaternion').values.set([1, 0, 0, 0], 4 * 31)
  assert.throws(() => checkFighter(T, gltf), /31%.*wristL/)
})
test('freezing both arms fails the elbow clearance or counterbalance check', async () => {
  const gltf = await load()
  const kick = gltf.animations.find((c) => c.name === 'Kick')
  for (const t of kick.tracks.filter((t) => /elbow|shoulder/.test(t.name))) {
    for (let i = 4; i < t.values.length; i += 4) t.values.copyWithin(i, 0, 4)
  }
  assert.throws(() => checkFighter(T, gltf), /elbow too close|counterbalance/)
})
test('fails closed on missing labels, invalid joints, and rigged inputs', async () => {
  const source = await mesh(1)
  await assert.rejects(fitFighter(source, { joints, parts: { sole: 'ankleL' } }), /mitten/)
  await assert.rejects(
    fitFighter(source, { joints: { ...joints, wrist: [0, 0, 0] }, parts }),
    /wrist/,
  )
  await assert.rejects(
    fitFighter(await fitFighter(source, { joints, parts }), { joints, parts }),
    /existing rig/,
  )
})

test('the skinned sole clears the ground during flip takeoff and landing', async () => {
  const gltf = await load()
  const options = { soles: ['part_sole'] }
  checkFighter(T, gltf, options)
  const track = gltf.animations
    .find((c) => c.name === 'BackFlip')
    .tracks.find((t) => t.name === 'hips.position')
  track.values[75 * 3 + 1] -= 0.075
  assert.throws(() => checkFighter(T, gltf, options), /75%.*below ground/)
})
