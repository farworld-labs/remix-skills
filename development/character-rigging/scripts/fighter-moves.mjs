import * as T from 'three'

const V = (...a) => new T.Vector3(...a)
const Q = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
const rel = (a, b) => a.clone().invert().multiply(b)
const arc = (a, b) => Q().setFromUnitVectors(a.clone().normalize(), b.clone().normalize())

const tau = 2 * Math.PI
function solveKnee(u, v, distance, axis) {
  const d = T.MathUtils.clamp(
    distance.length(),
    Math.abs(u.length() - v.length()) + 0.00001,
    u.length() + v.length() - 0.00001,
  )
  const dir = distance.normalize(),
    along = (u.lengthSq() - v.lengthSq() + d * d) / (2 * d)
  const across = dir.clone().cross(axis).normalize()
  const first = dir
    .clone()
    .multiplyScalar(along)
    .addScaledVector(across, Math.sqrt(Math.max(0, u.lengthSq() - along * along)))
  const second = dir.multiplyScalar(d).sub(first)
  const lateral = across.clone().cross(dir).normalize()
  function align(rest, target) {
    const up = target.clone().normalize().negate()
    const basis = new T.Matrix4().makeBasis(lateral, up, lateral.clone().cross(up))
    return Q()
      .setFromRotationMatrix(basis)
      .multiply(arc(rest, V(0, -1, 0)))
  }
  const femur = align(u, first)
  const shin = align(v, second)
  return [femur, shin]
}
function swingArms(
  out,
  side,
  diff,
  { breathe, prep, chamber, strike, backswing, sweep, tuck, landing },
) {
  const lead = side === 'L',
    s = lead ? 1 : -1
  const shoulder = 'shoulder' + side,
    elbow = 'elbow' + side,
    wrist = 'wrist' + side
  const upper = V(s * (lead ? 0.3 : 0.18), lead ? 1.06 : 0.99, 0)
  const lower = V(-s * (lead ? 0.16 : 0.41), 2.55 + 0.042 * breathe, 0)
  function arms(a, b, k) {
    upper.lerp(V(s * a[0], a[1], 0), k)
    lower.lerp(V(s * b[0], b[1], 0), k)
  }
  arms([0.4, 0.59], [-0.36, 2.28], prep)
  if (!lead) {
    arms([0.67, 0.79], [-0.39, 2.45], chamber)
    arms([0.56, 0.91], [-0.34, 2.41], strike)
  } else {
    arms([0.68, -0.53], [0.32, 0.8], chamber)
    arms([0.45, -1.04], [0.19, -0.29], strike)
  }
  arms([0.66, -1.01], [0.21, 0.14], backswing)
  arms([0.34, 1.77], [0.18, 2.41], sweep)
  arms([0.66, 0.84], [lead ? 0.34 : 0.16, 1.23], tuck)
  arms([0.8, -0.88], [0.34, 0.84], landing)
  lower.x += s * Math.sin(backswing * Math.PI) * 0.49 + s * Math.sin(landing * Math.PI) * 0.18
  const orient = (v, rest) => Q(-v.y, 0, Math.asin(v.x)).multiply(arc(rest, V(0, -1, 0)))
  const a = orient(upper, diff(elbow, shoulder))
  const b = orient(lower, diff(wrist, elbow))
  out[shoulder] = a
  out[elbow] = rel(a, b)
  out[wrist] = Q(-0.045, 0.07 * s, 0)
}
function pose(kind, t, at, scale, soles) {
  const diff = (a, b) => at[a].clone().sub(at[b]).divideScalar(scale)
  const smooth = (a, b) => T.MathUtils.smoothstep(t, a, b)
  const beat = (a, b, c, d) => smooth(a, b) * (1 - smooth(c, d))
  const kick = kind === 'Kick',
    flip = kind === 'BackFlip'
  const breathe = !kick && !flip ? Math.sin(t * tau) : 0
  const prep = kick ? beat(0, 0.125, 0.125, 0.255) : 0
  const chamber = kick ? beat(0.09, 0.3, 0.635, 0.92) : 0
  const weight = kick ? beat(0.01, 0.27, 0.64, 0.96) : 0
  const strike = kick ? beat(0.245, 0.376, 0.477, 0.668) : 0
  const wind = flip ? beat(0, 0.133, 0.133, 0.245) : 0
  const landing = flip ? beat(0.739, 0.85, 0.85, 1) : 0
  const thrust = flip ? beat(0.115, 0.219, 0.726, 0.809) : 0
  const backswing = flip ? beat(0, 0.142, 0.142, 0.345) : 0
  const sweep = flip ? beat(0.133, 0.32, 0.32, 0.434) : 0
  const tuck = flip ? beat(0.254, 0.45, 0.535, 0.732) : 0
  const flight = flip ? T.MathUtils.clamp((t - 0.202) / 0.557, 0, 1) : 0
  const elevation = 4 * 0.818 * flight * (1 - flight)
  const spin = -tau * (flight - (0.57 * Math.sin(flight * tau)) / tau)
  const squat = wind + landing
  const ankleHeight = at.ankleL.y / scale
  const y =
    ankleHeight +
    0.75 -
    Math.max(soles.L, soles.R) / scale +
    0.013 * breathe -
    0.068 * prep +
    0.064 * weight -
    0.2 * squat +
    0.062 * thrust +
    elevation
  const center = V(
    0.133 * weight - 0.015 * prep + 0.015 * breathe,
    y,
    0.111 * weight - 0.107 * squat - 0.031 * thrust,
  )
  const hips = Q(
    0.08 * squat - 0.12 * strike,
    -0.29 + 0.81 * chamber + 0.118 * strike + 0.025 * breathe + 0.27 * thrust,
    0.18 * chamber,
  )
  const chest = Q(
    0.123 + 0.52 * squat - 0.42 * chamber - 0.248 * strike + 0.44 * tuck - 0.337 * sweep,
    -0.37 - 0.22 * prep + 0.49 * chamber + 0.035 * breathe + 0.3 * thrust,
    0.245 * chamber - 0.12 * prep,
  )
  const head = Q(
    0.064 + 0.34 * squat + 0.25 * tuck - 0.36 * sweep + 0.014 * breathe,
    -0.035 + 0.105 * chamber,
    0.09 * chamber,
  )
  if (kick) {
    const support = diff('thighL', 'hips').applyQuaternion(hips).add(center)
    const dx = support.x - 0.224,
      dz = support.z - 0.182
    const reach = diff('kneeL', 'thighL').length() + diff('ankleL', 'kneeL').length()
    const maxRise = Math.sqrt(Math.max(0, (reach - 0.001) ** 2 - dx ** 2 - dz ** 2))
    center.y -= Math.max(0, support.y - ankleHeight + soles.L / scale - maxRise)
  }
  const out = {
    rise: center.clone().multiplyScalar(scale),
    hips: Q(spin).multiply(hips),
    chest: rel(hips, chest),
    head: rel(chest, head),
  }
  for (const s of [1, -1]) {
    const side = s > 0 ? 'L' : 'R',
      lead = s > 0
    swingArms(out, side, diff, { breathe, prep, chamber, strike, backswing, sweep, tuck, landing })
    const thigh = 'thigh' + side,
      knee = 'knee' + side,
      ankle = 'ankle' + side
    const root = diff(thigh, 'hips').applyQuaternion(hips).add(center)
    const dest = V(0.224 * s, ankleHeight - soles[side] / scale + elevation, 0.182 * s)
    const axis = V(1, 0, -0.41 * s)
    let toe = 0.0
    if (!lead) {
      dest
        .lerp(V(-0.138, ankleHeight + 0.505, 0.312), chamber)
        .lerp(V(-0.052, ankleHeight + 1.416, 0.765), strike)
      toe = 0.62 * chamber - 2.48 * strike
      axis.lerp(V(1, 0, 0.16), chamber)
    }
    if (flip) {
      const fold = beat(
        lead ? 0.198 : 0.237,
        lead ? 0.39 : 0.465,
        lead ? 0.537 : 0.496,
        lead ? 0.737 : 0.69,
      )
      dest.lerp(V(0.178 * s, center.y - (lead ? 0.36 : 0.515), lead ? 0.307 : 0.129), fold)
      toe = 0.74 * fold
      axis.lerp(V(1, 0, -0.12 * s), fold)
    }
    const u = diff(knee, thigh),
      v = diff(ankle, knee),
      distance = dest.sub(root)
    const [femur, shin] = solveKnee(u, v, distance, axis)
    out[thigh] = rel(hips, femur)
    out[knee] = rel(femur, shin)
    out[ankle] = rel(
      shin,
      Q(toe, 0.23 * s + (lead ? 0.26 * weight : 0.18 * chamber), lead ? 0 : -0.16 * strike),
    )
  }
  return out
}
export function bakeMoves(doc, ac, nodes, at, soles = { L: 0, R: 0 }) {
  if (!Number.isFinite(soles.L + soles.R)) throw Error('Missing sole on one side')
  const leg = at.thighL.distanceTo(at.kneeL) + at.kneeL.distanceTo(at.ankleL)
  const referenceLegLength = 0.855
  const scale = leg / referenceLegLength
  for (const [name, duration] of [
    ['Idle_Loop', 1.8],
    ['Kick', 0.96],
    ['BackFlip', 1.13],
  ]) {
    const clip = doc.createAnimation(name),
      frames = Array.from({ length: 101 }, (_, i) => i / 100)
    const times = ac('SCALAR', new Float32Array(frames.map((t) => t * duration))),
      tracks = frames.map((t) => pose(name, t, at, scale, soles))
    for (const key of Object.keys(tracks[0])) {
      const offset = key === 'rise'
      let last
      const values = tracks.flatMap((row) => {
        const q = row[key]
        if (!offset && last && last.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w)
        last = q
        return q.toArray()
      })
      const sampler = doc
        .createAnimationSampler()
        .setInput(times)
        .setOutput(ac(offset ? 'VEC3' : 'VEC4', new Float32Array(values)))
      clip.addSampler(sampler).addChannel(
        doc
          .createAnimationChannel()
          .setSampler(sampler)
          .setTargetNode(nodes.get(offset ? 'hips' : key))
          .setTargetPath(offset ? 'translation' : 'rotation'),
      )
    }
  }
}
