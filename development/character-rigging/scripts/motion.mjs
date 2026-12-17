export function characterMotion(THREE, gltf, { idle = 'Idle_Loop', moves, fade = 0.09 }) {
  const clip = (name) => {
    const matches = gltf.animations.filter((c) => c.name === name)
    if (matches.length !== 1 || !(matches[0].duration > 0))
      throw Error('Expected one playable clip named ' + name)
    return matches[0]
  }
  if (!Number.isFinite(fade) || fade < 0) throw Error('Invalid fade duration')
  const mixer = new THREE.AnimationMixer(gltf.scene)
  const base = mixer.clipAction(clip(idle)).play()
  const actions = new Map()
  for (const [key, spec] of Object.entries(moves)) {
    if (!spec.name || spec.name === idle) throw Error('Choose a separate action clip for ' + key)
    const moveClip = clip(spec.name)
    const duration = spec.duration ?? moveClip.duration
    const keys = [[0, 0], ...(spec.keys ?? []), [duration, moveClip.duration]]
    for (let i = 1; i < keys.length; i++) {
      for (const col of [0, 1]) {
        if (!Number.isFinite(keys[i][col]) || keys[i][col] <= keys[i - 1][col])
          throw Error('Expected increasing seconds for ' + key)
      }
    }
    const action = mixer.clipAction(moveClip).setLoop(THREE.LoopOnce, 1)
    action.clampWhenFinished = true
    actions.set(key, { key, action, duration, keys })
  }
  let current = null,
    age = 0,
    disposed = false
  function sample() {
    const { action, keys, duration } = current
    let i = 1
    while (age > keys[i][0]) i++
    const [t0, s0] = keys[i - 1],
      [t1, s1] = keys[i]
    action.time = s0 + ((s1 - s0) * (age - t0)) / (t1 - t0)
    const x = fade === 0 ? 1 : Math.min(1, Math.max(0, Math.min(age, duration - age) / fade))
    const weight = x * x * (3 - 2 * x)
    base.setEffectiveWeight(1 - weight)
    action.setEffectiveWeight(weight)
  }
  function evaluate() {
    mixer.update(0)
    gltf.scene.updateWorldMatrix(true, true)
  }
  function cancel() {
    if (disposed) return
    current?.action.stop()
    current = null
    age = 0
    base.setEffectiveWeight(1)
    evaluate()
  }
  evaluate()
  return {
    get active() {
      return current?.key ?? null
    },
    get elapsed() {
      return age
    },
    play(key) {
      if (disposed) throw Error('Controller disposed')
      const next = actions.get(key)
      if (!next) throw Error('Unknown move ' + key)
      if (current) return false
      current = next
      age = 0
      current.action.reset().play()
      sample()
      evaluate()
      return true
    },
    update(seconds) {
      if (!Number.isFinite(seconds) || seconds < 0) throw Error('Expected elapsed seconds')
      if (disposed) return
      base.time = (base.time + seconds) % base.getClip().duration
      if (current) {
        age += seconds
        if (age + 1e-8 >= current.duration) return cancel()
        sample()
      }
      evaluate()
    },
    cancel,
    dispose() {
      if (disposed) return
      mixer.stopAllAction()
      mixer.uncacheRoot(gltf.scene)
      current = null
      disposed = true
    },
  }
}
