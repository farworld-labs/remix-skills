import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { transformMesh } from '@gltf-transform/functions'
import { Vector3, Matrix4, MathUtils } from 'three'
import { inferFit, labelSegments } from './auto-fit.mjs'
import { inferSurface, bindSurface } from './surface-fit.mjs'
import { bakeMoves } from './fighter-moves.mjs'

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
function skeleton(doc, scene, joints, attr) {
  const nodes = new Map(),
    at = {},
    inverse = []
  const skin = doc.createSkin()
  function add(key, parent, side = '') {
    const name = key + side
    const xyz = joints?.[key]
    if (
      !Array.isArray(xyz) ||
      xyz.length !== 3 ||
      !xyz.every(Number.isFinite) ||
      (side ? xyz[0] <= 0 : xyz[0] !== 0)
    )
      throw Error('Check joint coordinates for ' + key)
    const point = new Vector3(...xyz)
    if (side === 'R') point.x *= -1
    at[name] = point
    const delta = parent ? point.clone().sub(at[parent]) : point
    if (
      (['elbow', 'wrist', 'knee', 'ankle'].includes(key) && delta.y >= 0) ||
      (['chest', 'head'].includes(key) && delta.y <= 0) ||
      (key === 'toe' && delta.z <= 0)
    )
      throw Error('Check rest direction for ' + name)
    const node = doc.createNode(name).setTranslation(delta.toArray())
    nodes.set(name, node)
    if (parent) nodes.get(parent).addChild(node)
    else scene.addChild(node)
    skin.addJoint(node)
    inverse.push(...new Matrix4().makeTranslation(point).invert().toArray())
  }
  add('hips')
  add('chest', 'hips')
  add('head', 'chest')
  for (const s of ['L', 'R']) {
    add('shoulder', 'chest', s)
    add('elbow', 'shoulder' + s, s)
    add('wrist', 'elbow' + s, s)
    add('thigh', 'hips', s)
    add('knee', 'thigh' + s, s)
    add('ankle', 'knee' + s, s)
    add('toe', 'ankle' + s, s)
  }
  skin
    .setSkeleton(nodes.get('hips'))
    .setInverseBindMatrices(attr('MAT4', new Float32Array(inverse)))
  return { nodes, at, skin }
}

function bind(prim, rule, names, attr) {
  if (typeof rule !== 'string' && (!Array.isArray(rule) || rule.length !== 4))
    throw Error('Expected a rigid joint or four blend fields')
  const [upper, lower, top, bottom] = typeof rule === 'string' ? [rule, rule, 1, 0] : rule
  const a = names.indexOf(upper),
    b = names.indexOf(lower)
  if (a < 0 || b < 0 || !Number.isFinite(top) || !Number.isFinite(bottom) || top <= bottom)
    throw Error('Invalid joint or blend range ' + JSON.stringify(rule))
  const p = prim.getAttribute('POSITION'),
    j = [],
    w = []
  for (let i = 0; i < p.getCount(); i++) {
    const mix = a === b ? 0 : MathUtils.smoothstep(p.getElement(i, [])[1], bottom, top)
    j.push(mix === 1 ? 0 : b, mix === 0 ? 0 : a, 0, 0)
    w.push(1 - mix, mix, 0, 0)
  }
  prim.setAttribute('JOINTS_0', attr('VEC4', new Uint16Array(j)))
  prim.setAttribute('WEIGHTS_0', attr('VEC4', new Float32Array(w)))
}

async function build(bytes, config) {
  const doc = await io.readBinary(bytes),
    root = doc.getRoot()
  if (root.listSkins().length || root.listAnimations().length)
    throw Error('Preserve the existing rig and clips')
  const [scene] = root.listScenes()
  if (root.listScenes().length !== 1 || !root.listMeshes().length)
    throw Error('Expected one still character scene')
  const attr = (type, array) =>
    doc.createAccessor().setBuffer(root.listBuffers()[0]).setType(type).setArray(array)
  const meshes = []
  scene.traverse((node) => {
    if (node.getMesh()) meshes.push([node, node.getWorldMatrix()])
  })
  if (!meshes.length) throw Error('No visible parts')
  if (config === 'auto' || config?.labelSegments === true) labelSegments(meshes)
  const surface = config === 'auto' ? meshes.length === 1 : config?.surface === true
  if (surface && meshes.length !== 1) throw Error('Expected one surface')
  const fit =
    config !== 'auto' ? config : surface ? inferSurface(meshes[0][0]) : inferFit(scene, meshes)
  const { joints, parts } = fit
  const { nodes, at, skin } = skeleton(doc, scene, joints, attr)
  const names = [...nodes.keys()]
  const seen = new Set()
  const soles = surface ? { L: Infinity, R: Infinity } : undefined
  for (const [node, matrix] of meshes) {
    const mesh = node.getMesh(),
      name = node.getName()
    if (!surface && (!name || !parts || !Object.hasOwn(parts, name)))
      throw Error('Missing part mapping for ' + (name || 'unnamed node'))
    if (
      seen.has(mesh) ||
      node.listChildren().length ||
      mesh.listPrimitives().some((p) => p.listTargets().length)
    )
      throw Error('Use separate mesh leaves without instances or morphs for ' + name)
    seen.add(mesh)
    if (!surface || !new Matrix4().fromArray(matrix).equals(new Matrix4()))
      transformMesh(mesh, matrix)
    for (const prim of mesh.listPrimitives()) {
      if (surface) bindSurface(prim, fit, names, attr, soles)
      else bind(prim, parts[name], names, attr)
    }
    scene.addChild(
      node
        .setName('part_' + name)
        .setMatrix(new Matrix4().toArray())
        .setSkin(skin),
    )
  }
  bakeMoves(doc, attr, nodes, at, soles)
  return { bytes: await io.writeBinary(doc), fit }
}

export async function fitFighter(bytes, config) {
  return (await build(bytes, config)).bytes
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [input, config, output] = process.argv.slice(2)
  if (!output) throw Error('node fighter.mjs prepared.glb --auto|fit.json new.glb')
  const auto = config === '--auto'
  const { bytes, fit } = await build(
    await readFile(input),
    auto ? 'auto' : JSON.parse(await readFile(config, 'utf8')),
  )
  await writeFile(output, bytes, { flag: 'wx' })
  if (auto) process.stdout.write(JSON.stringify(fit, null, 2) + '\n')
}
