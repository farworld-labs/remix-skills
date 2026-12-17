export function poseReader(THREE, root, { head = 'head', feet = ['toeL', 'toeR'] } = {}) {
  const joint = (name) => {
    const node = root.getObjectByName(name)
    if (!node?.isBone) throw Error('Map the missing joint ' + name + ' to the loaded skeleton')
    return node
  }
  const skull = joint(head)
  if (feet.length !== 2) throw Error('Choose two foot joints')
  const soles = feet.map(joint)
  const p = new THREE.Vector3()
  const y = (node) => node.getWorldPosition(p).y
  return () => {
    const heights = soles.map(y)
    return { head: y(skull), low: Math.min(...heights), high: Math.max(...heights) }
  }
}

export function checkMotion(kind, rest, frames) {
  if (!['kick', 'flip'].includes(kind)) throw Error('Choose kick or flip')
  const size = rest.head - rest.low
  if (!(size > 0) || frames.length < 4)
    throw Error('Record an upright idle pose and a complete action')
  let streak = 0,
    best = 0
  for (const { low, high, head } of frames) {
    if (![low, high, head].every(Number.isFinite)) throw Error('Invalid joint position')
    const good =
      kind === 'kick'
        ? high > rest.low + 0.8 * size && Math.abs(low - rest.low) < 0.12 * size
        : low > head + 0.05 * size && low > rest.low + 0.65 * size
    streak = good ? streak + 1 : 0
    best = Math.max(best, streak)
  }
  if (best < 2) throw Error(kind + ' never held the expected pose for two samples')
  const end = frames.at(-1)
  if (
    Math.abs(end.head - rest.head) > 0.16 * size ||
    Math.abs(end.high - rest.high) > 0.13 * size ||
    Math.abs(end.low - rest.low) > 0.13 * size
  )
    throw Error(kind + ' did not return to stance')
  return { kind, consecutiveSamples: best }
}

export function checkCoverage(THREE, root, names, radius) {
  if (!Number.isFinite(radius) || radius <= 0 || !names.length)
    throw Error('Specify joints and a positive search radius')
  root.updateMatrixWorld(true)
  const targets = names.map((name) => {
    const node = root.getObjectByName(name)
    if (!node?.isBone) throw Error('Missing joint ' + name)
    return { name, point: node.getWorldPosition(new THREE.Vector3()), found: false }
  })
  const vertex = new THREE.Vector3()
  root.traverseVisible((mesh) => {
    if (!mesh.isSkinnedMesh) return
    const count = mesh.geometry.getAttribute('position').count
    for (let i = 0; i < count; i++) {
      mesh.getVertexPosition(i, vertex).applyMatrix4(mesh.matrixWorld)
      for (const target of targets) {
        if (!target.found && vertex.distanceToSquared(target.point) <= radius * radius)
          target.found = true
      }
    }
  })
  const missing = targets.filter((t) => !t.found).map((t) => t.name)
  if (missing.length) throw Error('No nearby skinned vertices for ' + missing.join(', '))
}
