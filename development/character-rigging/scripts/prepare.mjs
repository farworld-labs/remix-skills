import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dequantize, getBounds } from '@gltf-transform/functions'
import draco from 'draco3dgltf'
import { MeshoptDecoder } from 'meshoptimizer'

function footDirection(scene, bounds) {
  const height = bounds.max[1] - bounds.min[1]
  let front = -Infinity,
    back = Infinity
  scene.traverse((node) => {
    const m = node.getWorldMatrix()
    for (const prim of node.getMesh()?.listPrimitives() ?? []) {
      const pos = prim.getAttribute('POSITION')
      for (let i = 0; i < pos.getCount(); i++) {
        const [x, y, z] = pos.getElement(i, [])
        if (m[1] * x + m[5] * y + m[9] * z + m[13] > bounds.min[1] + 0.09 * height) continue
        const depth = m[2] * x + m[6] * y + m[10] * z + m[14]
        front = Math.max(front, depth)
        back = Math.min(back, depth)
      }
    }
  })
  const offset = (front + back - bounds.min[2] - bounds.max[2]) / (2 * height)
  if (!Number.isFinite(offset) || Math.abs(offset) < 0.009) return 0
  return Math.sign(offset)
}

export async function prepare(bytes, height = 1.9, angle = 'auto') {
  if (!Number.isFinite(height) || height <= 0 || !(angle === 'auto' || Number.isFinite(angle)))
    throw Error('Use a positive height and yaw in degrees or auto')
  await MeshoptDecoder.ready
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'draco3d.decoder': await draco.createDecoderModule(),
    'meshopt.decoder': MeshoptDecoder,
  })
  const doc = await io.readBinary(bytes)
  const root = doc.getRoot()
  if (root.listSkins().length || root.listAnimations().length)
    throw Error('Already rigged or animated. Inspect the original and add missing clips instead.')
  if (root.listScenes().length !== 1) throw Error('Export a single character scene')
  const scene = root.listScenes()[0]
  const extensions = root.listExtensionsUsed().map((e) => e.extensionName)
  for (const name of ['KHR_draco_mesh_compression', 'EXT_meshopt_compression'])
    doc.disposeExtension(name)
  await doc.transform(dequantize())
  const rigSpace = doc.createNode('Character placement')
  for (const child of scene.listChildren()) rigSpace.addChild(child)
  scene.addChild(rigSpace)
  const { min, max } = getBounds(scene)
  const size = max[1] - min[1]
  if (!Number.isFinite(size) || size <= 0) throw Error('Expected a standing Y-up mesh')
  const scale = height / size
  let yaw = angle === 'auto' ? (max[2] - min[2] > max[0] - min[0] ? 90 : 0) : angle
  const rotate = () =>
    rigSpace.setRotation([0, Math.sin((yaw * Math.PI) / 360), 0, Math.cos((yaw * Math.PI) / 360)])
  rotate()
  const facing = footDirection(scene, getBounds(scene))
  if (angle === 'auto' && facing < 0) {
    yaw -= 180
    rotate()
  }
  const b = getBounds(scene)
  rigSpace
    .setScale([scale, scale, scale])
    .setTranslation([
      (-(b.min[0] + b.max[0]) * scale) / 2,
      -b.min[1] * scale,
      (-(b.min[2] + b.max[2]) * scale) / 2,
    ])
  const bounds = getBounds(scene)
  if (![...bounds.min, ...bounds.max].every(Number.isFinite)) throw Error('Invalid mesh bounds')
  const data = await io.writeBinary(doc)
  return {
    data,
    report: {
      height,
      yaw,
      scale,
      bounds,
      extensions,
      review:
        angle === 'auto' && !facing
          ? 'Ambiguous feet. Check facing and pass a numeric yaw if needed.'
          : 'Inspect front and side before fitting.',
    },
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [input, output, height = '1.9', yaw = 'auto'] = process.argv.slice(2)
  if (!input || !output) throw Error('node prepare.mjs input.glb new.glb [meters] [auto|degrees]')
  const { data, report } = await prepare(
    await readFile(input),
    Number(height),
    yaw === 'auto' ? yaw : Number(yaw),
  )
  await writeFile(output, data, { flag: 'wx' })
  process.stdout.write(JSON.stringify(report, null, 2) + '\n')
}
