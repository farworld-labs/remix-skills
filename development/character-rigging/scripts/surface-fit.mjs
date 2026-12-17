import { getBounds } from '@gltf-transform/functions'
import { Matrix4, Vector3, MathUtils } from 'three'

const resolution = 160
const mid = (a, b) => (a + b) / 2
const center = (r) => mid(r.lo, r.hi)
const depth = (r) => mid(r.back, r.front)
function requireFit(ok, reason) {
  if (!ok)
    throw Error(
      'Automatic fit: ' +
        reason +
        '. Use a centered, grounded A pose with visible gaps between limbs.',
    )
}

function sections(node, height) {
  const rows = Array.from({ length: resolution }, (_, i) => ({
    y: (i + 0.5) / resolution,
    spans: [],
  }))
  const world = new Matrix4().fromArray(node.getWorldMatrix())
  for (const prim of node.getMesh().listPrimitives()) {
    const pos = prim.getAttribute('POSITION'),
      indices = prim.getIndices()
    const count = indices?.getCount() ?? pos?.getCount()
    requireFit(prim.getMode() === 4 && pos && count > 0 && count % 3 === 0, 'expected triangles')
    const points = Array.from({ length: pos.getCount() }, (_, i) =>
      new Vector3().fromArray(pos.getElement(i, [])).applyMatrix4(world).divideScalar(height),
    )
    for (let i = 0; i < count; i += 3) {
      const tri = [0, 1, 2].map((k) => points[indices ? indices.getScalar(i + k) : i + k])
      requireFit(
        tri.every((p) => p && Number.isFinite(p.x + p.y + p.z)),
        'invalid triangle',
      )
      const ys = tri.map((p) => p.y)
      const end = Math.min(resolution, Math.ceil(Math.max(...ys) * resolution - 0.5))
      for (let j = Math.max(0, Math.ceil(Math.min(...ys) * resolution - 0.5)); j < end; j++) {
        const { y, spans } = rows[j]
        const span = { lo: Infinity, hi: -Infinity, back: Infinity, front: -Infinity }
        for (let k = 0; k < 3; k++) {
          const a = tri[k],
            b = tri[(k + 1) % 3]
          if (a.y > y === b.y > y) continue
          const t = (y - a.y) / (b.y - a.y)
          const x = a.x + t * (b.x - a.x),
            z = a.z + t * (b.z - a.z)
          span.lo = Math.min(span.lo, x)
          span.hi = Math.max(span.hi, x)
          span.front = Math.max(span.front, z)
          span.back = Math.min(span.back, z)
        }
        if (span.lo <= span.hi) spans.push(span)
      }
    }
  }
  for (const row of rows) {
    const runs = []
    for (const span of row.spans.sort((a, b) => a.lo - b.lo)) {
      const r = runs.at(-1)
      if (!r || span.lo > r.hi + 0.001) runs.push(span)
      else {
        r.hi = Math.max(r.hi, span.hi)
        r.back = Math.min(r.back, span.back)
        r.front = Math.max(r.front, span.front)
      }
    }
    row.spans = runs
  }
  return rows
}

function pair(row, outer = false) {
  const a = outer ? row.spans[0] : row.spans.findLast((s) => s.hi < 0)
  const b = outer ? row.spans.at(-1) : row.spans.find((s) => s.lo > 0)
  requireFit(
    a &&
      b &&
      a.hi < 0 &&
      b.lo > 0 &&
      Math.abs(a.lo + b.hi) < 0.035 &&
      Math.abs(a.hi + b.lo) < 0.035 &&
      Math.abs(depth(a) - depth(b)) < 0.035,
    'missing or asymmetric limb',
  )
  return {
    lo: mid(-a.hi, b.lo),
    hi: mid(-a.lo, b.hi),
    front: mid(a.front, b.front),
    back: mid(a.back, b.back),
  }
}
export function inferSurface(node) {
  const { min, max } = getBounds(node),
    h = max[1] - min[1]
  requireFit(
    h > 0 && Math.abs(min[1]) < 0.001 * h && Math.abs(min[0] + max[0]) < 0.01 * h,
    'check model origin',
  )
  const rows = sections(node, h)
  const row = (y) => rows[Math.floor(y * resolution)]
  const body = (r) => r.spans.find((s) => s.lo <= 0 && s.hi >= 0)
  const crotch = rows.find(body)?.y
  requireFit(crotch > 0.34 && crotch < 0.54, 'expected two separated legs')
  const arms = rows.filter((r) => r.y > 0.3 && r.y < 0.78 && r.spans.length === (body(r) ? 3 : 4))
  const bottom = arms[0]?.y,
    pit = arms.at(-1)?.y
  requireFit(
    bottom > 0.31 &&
      bottom < 0.58 &&
      pit > 0.58 &&
      pit < 0.77 &&
      pit - bottom > 0.15 &&
      arms.length === Math.round((pit - bottom) * resolution) + 1,
    'expected two separated arms',
  )
  const gaps = arms.map((r) => {
    const arm = pair(r, true),
      torso = body(r) ?? pair(r)
    const inner = body(r) ? mid(-torso.lo, torso.hi) : torso.hi
    requireFit(inner < arm.lo && center(arm) > 0.095, 'check arm gaps')
    return mid(inner, arm.lo)
  })
  const hip = crotch + 0.055,
    shoulder = pit + 0.073,
    wrist = bottom + 0.09,
    elbow = mid(shoulder, wrist)
  const foot = pair(row(0.04)),
    shin = pair(row(0.14))
  const ankle = 0.082,
    knee = ankle + 0.55 * (hip - ankle)
  const thigh = pair(row(crotch - 0.02)),
    bend = pair(row(knee))
  const hand = pair(row(wrist), true),
    upper = pair(row(pit - 0.02), true),
    forearm = pair(row(elbow), true)
  const narrow = rows
    .filter((r) => r.y > shoulder + 0.016 && r.y < Math.min(0.89, shoulder + 0.105) && body(r))
    .sort((a, b) => body(a).hi - body(b).hi)[0]
  const chest = mid(hip, shoulder),
    torso = body(row(chest))
  requireFit(
    narrow &&
      torso &&
      hip + 0.09 < shoulder &&
      center(hand) > center(upper) + 0.025 &&
      foot.front > shin.front + 0.015 &&
      foot.front - depth(shin) > depth(shin) - foot.back,
    'check proportions, head and +Z facing',
  )
  const sx = Math.max(
    0.07,
    center(upper) -
      ((center(hand) - center(upper)) * (shoulder - pit + 0.02)) / (pit - 0.02 - wrist),
  )
  const joints = {
    hips: [0, hip, depth(torso)],
    chest: [0, chest, depth(torso)],
    head: [0, narrow.y, depth(body(narrow))],
    shoulder: [sx, shoulder, depth(upper)],
    elbow: [center(forearm), elbow, depth(forearm)],
    wrist: [center(hand), wrist, depth(hand)],
    thigh: [center(thigh), hip, depth(thigh)],
    knee: [center(bend), knee, depth(bend)],
    ankle: [center(foot), ankle, depth(shin)],
    toe: [center(foot), 0.017, foot.front - 0.012],
  }
  for (const pos of Object.values(joints)) pos.forEach((v, i) => (pos[i] = v * h))
  return { labelSegments: true, surface: true, height: h, bottom, gaps, joints }
}

export function bindSurface(prim, { height: h, bottom, gaps, joints: j }, names, attr) {
  requireFit(
    Number.isFinite(h) &&
      h > 0 &&
      Number.isFinite(bottom) &&
      Array.isArray(gaps) &&
      gaps.length >= 2 &&
      gaps.every(Number.isFinite),
    'invalid arm profile',
  )
  const pos = prim.getAttribute('POSITION'),
    ids = new Uint16Array(pos.getCount() * 4),
    weights = new Float32Array(ids.length)
  const pit = bottom + (gaps.length - 1) / resolution
  const step = (v, c, r) => MathUtils.smoothstep(v, c - r, c + r)
  const axis = (x, y, a, b) =>
    ((x - b[0]) * (a[0] - b[0]) + (y - b[1]) * (a[1] - b[1])) /
    Math.hypot(a[0] - b[0], a[1] - b[1]) /
    h
  for (let i = 0; i < pos.getCount(); i++) {
    const [px, py] = pos.getElement(i, []),
      ax = Math.abs(px),
      x = ax / h,
      y = py / h,
      s = px >= 0 ? 'L' : 'R'
    const k = MathUtils.clamp((y - bottom) * resolution, 0, gaps.length - 1)
    const gap = MathUtils.lerp(gaps[Math.floor(k)], gaps[Math.ceil(k)], k % 1)
    const join = step(y, pit + 0.002, 0.058)
    const edge = MathUtils.lerp(gap, (j.shoulder[0] / h) * 0.82, join)
    const arm =
      step(x, edge, 0.02 + 0.055 * join) *
      step(y, bottom - 1 / resolution - 0.018, 0.018) *
      (1 - step(y, j.shoulder[1] / h + 0.036, 0.035))
    const leg = (1 - arm) * (1 - step(y, j.thigh[1] / h - 0.019, 0.09))
    const trunk = Math.max(0, 1 - arm - leg)
    const pairs = []
    function add(bone, value) {
      if (value > 0) pairs.push([names.indexOf(bone), value])
    }
    const head = step(y, j.head[1] / h, 0.033)
    const chest = step(y, mid(j.chest[1], j.hips[1]) / h, 0.056)
    add('head', trunk * head)
    add('chest', trunk * (1 - head) * chest)
    add('hips', trunk * (1 - head) * (1 - chest))
    const shoulder = step(axis(ax, py, j.shoulder, j.elbow), 0, 0.048)
    const hand = 1 - step(axis(ax, py, j.elbow, j.wrist), 0, 0.028)
    add('shoulder' + s, arm * shoulder)
    add('elbow' + s, arm * (1 - shoulder) * (1 - hand))
    add('wrist' + s, arm * (1 - shoulder) * hand)
    const thigh = step(y, j.knee[1] / h, 0.065)
    const foot = 1 - step(y, j.ankle[1] / h + 0.006, 0.035)
    const split = step(px / h, 0, 0.043)
    add('thighL', leg * thigh * split)
    add('thighR', leg * thigh * (1 - split))
    add('knee' + s, leg * (1 - thigh) * (1 - foot))
    add('ankle' + s, leg * (1 - thigh) * foot)
    const top = pairs.sort((a, b) => b[1] - a[1]).slice(0, 4)
    const sum = top.reduce((a, p) => a + p[1], 0)
    requireFit(sum > 0, 'invalid weights')
    top.forEach(([id, w], k) => {
      ids[i * 4 + k] = id
      weights[i * 4 + k] = w / sum
    })
  }
  prim.setAttribute('JOINTS_0', attr('VEC4', ids)).setAttribute('WEIGHTS_0', attr('VEC4', weights))
}
