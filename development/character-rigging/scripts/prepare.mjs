import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dequantize, getBounds } from '@gltf-transform/functions'
import draco from 'draco3dgltf'
import { MeshoptDecoder } from 'meshoptimizer'

function standingYaw(scene, bounds) {
  const height = bounds.max[1] - bounds.min[1]
  const band = () => ({ low: [Infinity, Infinity], high: [-Infinity, -Infinity] })
  const feet = band(),
    shins = band()
  scene.traverse((node) => {
    const m = node.getWorldMatrix()
    for (const prim of node.getMesh()?.listPrimitives() ?? []) {
      const pos = prim.getAttribute('POSITION')
      for (let i = 0; i < pos.getCount(); i++) {
        const [x, y, z] = pos.getElement(i, [])
        const level = (m[1] * x + m[5] * y + m[9] * z + m[13] - bounds.min[1]) / height
        const slice = level <= 0.075 ? feet : level >= 0.115 && level <= 0.18 ? shins : null
        if (!slice) continue
        for (const axis of [0, 1]) {
          const j = axis * 2
          const value = m[j] * x + m[j + 4] * y + m[j + 8] * z + m[j + 12]
          slice.low[axis] = Math.min(slice.low[axis], value)
          slice.high[axis] = Math.max(slice.high[axis], value)
        }
      }
    }
  })
  const width = (i) => shins.high[i] - shins.low[i]
  const paired = Math.max(width(0), width(1)) > 0.12 * height
  const side = paired
    ? width(1) > width(0)
    : bounds.max[2] - bounds.min[2] > bounds.max[0] - bounds.min[0]
  const d = side ? 0 : 1
  const reference = paired ? shins.low[d] + shins.high[d] : bounds.min[d * 2] + bounds.max[d * 2]
  const offset = (feet.low[d] + feet.high[d] - reference) / (2 * height)
  const ambiguous = !Number.isFinite(offset) || Math.abs(offset) < 0.009
  const reverse = !ambiguous && (side ? offset > 0 : offset < 0)
  return { yaw: (side ? 90 : 0) - (reverse ? 180 : 0), ambiguous }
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
  const facing = angle === 'auto' ? standingYaw(scene, { min, max }) : { yaw: angle }
  const { yaw } = facing
  rigSpace.setRotation([0, Math.sin((yaw * Math.PI) / 360), 0, Math.cos((yaw * Math.PI) / 360)])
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
      review: facing.ambiguous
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
