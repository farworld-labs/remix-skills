import { checkMotion, poseReader } from './poses.mjs'

export function checkFighter(T, { scene, animations }, { soles = [] } = {}) {
  const read = poseReader(T, scene)
  const bones = []
  scene.traverse((o) => {
    if (o.isBone) bones.push(o)
  })
  const pos = (name) => {
    const bone = scene.getObjectByName(name)
    if (!bone?.isBone) throw Error('Missing fighter bone ' + name)
    return bone.getWorldPosition(new T.Vector3())
  }
  const dist = (a, b) => pos(a).distanceTo(pos(b))
  const leg = dist('thighL', 'kneeL') + dist('kneeL', 'ankleL')
  if (!(leg > 0)) throw Error('Expected a fitted fighter in its rest pose')
  const shoes = soles.map((name) => {
    const mesh = scene.getObjectByName(name)
    if (!mesh?.isSkinnedMesh) throw Error('Missing skinned shoe ' + name)
    return mesh
  })
  const mixer = new T.AnimationMixer(scene)
  const report = {}
  let stance
  for (const name of ['Idle_Loop', 'Kick', 'BackFlip']) {
    const clips = animations.filter((c) => c.name === name)
    if (clips.length !== 1 || !(clips[0].duration > 0)) throw Error('Expected one playable ' + name)
    const clip = clips[0],
      frames = [],
      prior = new Map()
    const action = mixer.clipAction(clip).setLoop(T.LoopOnce, 1)
    action.clampWhenFinished = true
    action.play()
    let support,
      maxTurn = 0,
      maxDrift = 0,
      extension = 0,
      sweep = 0
    try {
      for (let i = 0; i <= 100; i++) {
        mixer.setTime((clip.duration * i) / 100)
        scene.updateMatrixWorld(true)
        frames.push(read())
        function requirePose(ok, message) {
          if (!ok) throw Error(name + ' at ' + i + '%: ' + message)
        }
        if (name === 'BackFlip' && (i <= 26 || i >= 70)) {
          for (const shoe of shoes) {
            shoe.computeBoundingBox()
            const box = shoe.boundingBox.clone().applyMatrix4(shoe.matrixWorld)
            requirePose(box.min.y >= -0.005 * leg, 'shoe below ground ' + shoe.name)
          }
        }
        for (const bone of bones) {
          const q = bone.getWorldQuaternion(new T.Quaternion())
          if (i) {
            const turn = T.MathUtils.radToDeg(q.angleTo(prior.get(bone)))
            requirePose(
              turn < (/wrist|elbow|shoulder/.test(bone.name) ? 25 : 29),
              'abrupt rotation of ' + bone.name,
            )
            maxTurn = Math.max(maxTurn, turn)
          }
          prior.set(bone, q)
        }
        for (const side of ['L', 'R']) {
          const wrist = 'wrist' + side,
            elbow = 'elbow' + side
          requirePose(dist(elbow, 'knee' + side) > 0.17 * leg, 'elbow too close to knee ' + side)
          requirePose(dist(wrist, 'head') > 0.24 * leg, 'wrist too close to head ' + side)
          if (name === 'Idle_Loop' || i === 0 || i === 100) {
            requirePose(
              pos(wrist).y - pos(elbow).y > 0.145 * leg &&
                pos('head').y - pos(wrist).y < 0.33 * leg,
              'lost guard ' + side,
            )
          }
          if (name === 'BackFlip' && i === 50)
            requirePose(dist('thigh' + side, 'ankle' + side) < 0.75 * leg, 'missing tuck ' + side)
        }
        requirePose(dist('wristL', 'wristR') > 0.31 * leg, 'wrists too close')
        if (name !== 'BackFlip') {
          support ??= pos('ankleL')
          maxDrift = Math.max(maxDrift, support.distanceTo(pos('ankleL')) / leg)
          requirePose(maxDrift < 0.005, 'support ankle slides')
        }
        if (name === 'Kick' && i >= 35 && i <= 50) {
          extension = Math.max(extension, dist('thighR', 'ankleR') / leg)
          sweep = Math.max(sweep, (pos('wristR').y - pos('wristL').y) / leg)
        }
      }
      if (name === 'Idle_Loop') stance = frames[0]
      else checkMotion(name === 'Kick' ? 'kick' : 'flip', stance, frames)
      if (name === 'Kick' && (extension < 0.94 || sweep < 0.4))
        throw Error('Incomplete kick or missing counterbalance')
      report[name] = {
        maxTurnDegrees: maxTurn,
        ...(name === 'BackFlip' ? {} : { maxDriftInLegLengths: maxDrift }),
      }
    } finally {
      mixer.stopAllAction()
      mixer.uncacheRoot(scene)
      scene.updateMatrixWorld(true)
    }
  }
  return report
}
