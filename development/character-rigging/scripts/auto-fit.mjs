import { getBounds } from '@gltf-transform/functions'
import { MathUtils } from 'three'

const mean = (a, b) => (a + b) / 2
function requireFit(ok, reason) {
  if (!ok)
    throw Error('Automatic fit: ' + reason + '. Inspect the prepared model or use a manual fit.')
}
function describe(node, height) {
  const { min, max } = getBounds(node)
  const [l, bottom, back] = min.map((v) => v / height)
  const [r, top, front] = max.map((v) => v / height)
  const x = mean(l, r),
    y = mean(bottom, top)
  requireFit([l, bottom, back, r, top, front].every(Number.isFinite), 'invalid bounds')
  const side = x > 0 ? 'L' : 'R'
  const lateral = Math.abs(x)
  let region
  if (y > 0.825 && top > 0.89) region = 'head'
  else if (lateral < 0.028) region = 'body'
  else if (bottom < 0.04 && top < 0.27) region = 'shoe'
  else if ((y < 0.4 || (lateral < 0.135 && y < 0.475)) && top < 0.66) region = 'leg'
  else if (lateral > 0.085 && y > 0.39 && y < 0.82) region = 'arm'
  else requireFit(false, 'ambiguous part ' + node.getName())
  return {
    node,
    region,
    side,
    x: lateral,
    y,
    bottom,
    top,
    z: mean(back, front),
    front,
    width: r - l,
    length: top - bottom,
    area: (r - l) * (top - bottom),
  }
}
function extremes(parts, key) {
  const sorted = parts.slice().sort((a, b) => a[key] - b[key])
  return [sorted[0], sorted.at(-1)]
}
function limb(parts, side) {
  const group = (r) => parts.filter((p) => p.side === side && p.region === r)
  const arms = group('arm'),
    legs = group('leg'),
    shoes = group('shoe')
  requireFit(
    arms.length >= 2 && legs.length && shoes.length,
    'need separate arm, hand, leg and shoe on ' + side,
  )
  const [, upper] = extremes(arms, 'top')
  const outer = arms.filter((p) => p.x > upper.x + 0.04)
  requireFit(outer.length, 'no outward hand on ' + side)
  const [tip] = extremes(outer, 'bottom')
  const [, hand] = extremes(
    outer.filter((p) => p.bottom <= tip.bottom + 0.026 && p.top < upper.top - 0.17),
    'area',
  )
  const [, thigh] = extremes(legs, 'top')
  const [shin] = extremes(legs, 'bottom')
  const [, shoe] = extremes(shoes, 'front')
  requireFit(
    hand && upper.top > 0.68 && upper.top < 0.91,
    'expected a separated A-pose hand on ' + side,
  )
  requireFit(
    shoe.bottom < 0.015 &&
      thigh.top > 0.45 &&
      shin.bottom < shoe.top + 0.03 &&
      thigh.bottom < shin.top + 0.03,
    'disconnected leg on ' + side,
  )
  const hipY = thigh.top - Math.min(0.066, thigh.width * 0.42)
  const ankleY = MathUtils.clamp(shoe.top * 0.64, 0.065, 0.105)
  const kneeY = thigh === shin ? ankleY + 0.59 * (hipY - ankleY) : mean(thigh.bottom, shin.top)
  const upperX = upper.x - 0.25 * upper.width
  const shoulderY = upper.top - Math.min(0.042, upper.width * 0.28)
  const wristY = hand.top - Math.min(0.025, hand.length * 0.085)
  const wristX = hand.x - 0.07 * hand.width
  const elbowY = mean(shoulderY, wristY)
  const thighX = Math.max(thigh.x - 0.15 * thigh.width, 0.04)
  requireFit(
    hipY > kneeY && kneeY > ankleY && elbowY > wristY + 0.055 && shoe.front > thigh.z + 0.025,
    'check body proportions and facing on ' + side,
  )
  return {
    shoulder: [upperX, shoulderY, upper.z],
    elbow: [mean(upperX, wristX), elbowY, upper.z],
    wrist: [wristX, wristY, hand.z],
    thigh: [thighX, hipY, thigh.z],
    knee: [mean(thighX, shoe.x), kneeY, thigh.z + 0.006],
    ankle: [shoe.x, ankleY, shin.z],
    toe: [shoe.x, 0.2 * ankleY, shoe.front - 0.012],
  }
}
function rule(p, j) {
  const s = p.side
  function bend(a, b, y, r) {
    if (p.bottom >= y - r * 0.35) return a
    if (p.top <= y + r * 0.35) return b
    return [a, b, y + r, y - r]
  }
  switch (p.region) {
    case 'head':
      return 'head'
    case 'body':
      return bend('chest', 'hips', mean(j.hips[1], j.chest[1]), 0.042)
    case 'leg':
      return bend('thigh' + s, 'knee' + s, j.knee[1], 0.05)
    case 'shoe':
      return bend('knee' + s, 'ankle' + s, j.ankle[1] + 0.032, 0.03)
    case 'arm':
      if (p.y <= j.wrist[1] + 0.019 && p.top < j.elbow[1] - 0.02) return 'wrist' + s
      if (p.y < j.elbow[1] && p.top < j.elbow[1] + 0.024) return 'elbow' + s
      return bend('shoulder' + s, 'elbow' + s, j.elbow[1], 0.032)
  }
}

export function labelSegments(meshes) {
  const used = new Set(meshes.map(([node]) => node.getName()))
  const assigned = new Set()
  let index = 0
  for (const [node] of meshes) {
    const name = node.getName()
    if (!name || assigned.has(name)) {
      while (used.has('segment_' + index)) index++
      node.setName('segment_' + index++)
    }
    assigned.add(name)
  }
}

export function inferFit(scene, meshes) {
  const { min, max } = getBounds(scene)
  const height = max[1] - min[1]
  requireFit(
    height > 0 && Math.abs(min[1]) < height * 0.001 && Math.abs(max[0] + min[0]) < 0.01 * height,
    'ground and center the model first',
  )
  const parts = meshes.map(([node]) => describe(node, height))
  const [, head] = extremes(
    parts.filter((p) => p.region === 'head' && p.x < 0.035),
    'length',
  )
  const [, body] = extremes(
    parts.filter((p) => p.region === 'body'),
    'length',
  )
  requireFit(
    head && body && body.top > 0.67 && body.bottom > 0.28,
    'expected a separate head and torso',
  )
  const left = limb(parts, 'L'),
    right = limb(parts, 'R'),
    joints = {}
  for (const [name, pos] of Object.entries(left)) {
    requireFit(
      pos.every((v, i) => Math.abs(v - right[name][i]) < 0.04),
      'asymmetric ' + name,
    )
    joints[name] = pos.map((v, i) => mean(v, right[name][i]))
  }
  joints.hips = [0, joints.thigh[1], body.z]
  joints.head = [0, head.bottom + 0.008, body.z]
  joints.chest = [0, mean(joints.hips[1], joints.shoulder[1]), body.z]
  const rules = Object.create(null)
  for (const p of parts) {
    const binding = rule(p, joints)
    rules[p.node.getName()] =
      typeof binding === 'string'
        ? binding
        : binding.map((v) => (typeof v === 'number' ? v * height : v))
  }
  for (const pos of Object.values(joints)) pos.forEach((v, i) => (pos[i] = v * height))
  return { labelSegments: true, joints, parts: rules }
}
