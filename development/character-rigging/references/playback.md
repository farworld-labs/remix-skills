# Three.js playback

For a single character, pass the existing Three.js namespace, a loaded GLTFLoader result and the exact names returned by inspection. This example assumes idle loops and a one-shot that can be interrupted. It leaves the scene transform and gameplay state with the caller.

```js
function characterMotion(THREE, gltf, idleName, moveName) {
  const clip = name => {
    const value = THREE.AnimationClip.findByName(gltf.animations, name)
    if (!value) throw new Error('Missing animation ' + name)
    return value
  }
  const mixer = new THREE.AnimationMixer(gltf.scene)
  const idle = mixer.clipAction(clip(idleName))
  const move = mixer.clipAction(clip(moveName))
  move.setLoop(THREE.LoopOnce, 1)
  move.clampWhenFinished = true
  idle.play()
  const recover = () => {
    move.stop()
    idle.reset().play()
  }
  const finish = event => {
    if (event.action === move) recover()
  }
  mixer.addEventListener('finished', finish)
  return {
    play() {
      if (move.isRunning()) return
      idle.stop()
      move.reset().play()
    },
    cancel: recover,
    update(seconds) {
      mixer.update(seconds)
    },
    dispose() {
      mixer.removeEventListener('finished', finish)
      mixer.stopAllAction()
      mixer.uncacheRoot(gltf.scene)
    },
  }
}
```

Call update once per simulation step with delta seconds. Trigger play on the input edge. If the last pose differs sharply from idle, blend into recovery and check both the visual transition and the movement lockout. For multiple actors, give each a separate skeleton and mixer. A plain shallow copy can leave bones shared across characters.
