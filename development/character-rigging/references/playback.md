# Three.js playback and verification

Copy [motion.mjs](../scripts/motion.mjs) and [poses.mjs](../scripts/poses.mjs) alongside your game module. Use the game's Three.js instance and loaded GLTFLoader result. Inspect the exact clip and bone names first. Use a separate SkeletonUtils clone and mixer per actor. Give travel and jump height to one system only.

```js
import { characterMotion } from './motion.mjs'
import { poseReader, checkCoverage } from './poses.mjs'

const motion = characterMotion(THREE, gltf, {
  idle: 'Idle_Loop',
  moves: {
    kick: { name: 'Kick' },
    flip: { name: 'BackFlip', duration: 1.1 }
  }
})
function attempt(key) {
  if (!motion.play(key)) return
  judgeAttempt(key)
}
function frame(seconds) {
  motion.update(seconds)
  renderer.render(scene, camera)
}
```

Use one input edge per press. Ignore key repeats and avoid registering both touch and synthetic click. Call frame once per simulation step with elapsed seconds. Move the controller's parent for game travel. Use motion.active and motion.elapsed to time events. Run motion.cancel() on restart and motion.dispose() on teardown. Keep scoring independent from the animation. Warm-up moves and mistimed attempts should still play when the design allows them. The controller prevents a new move during recovery. Match the input window to the move duration.

Check windup, impact and recovery. If a clip has a very short strike, add `keys: [[0.30, 0.35], [0.52, 0.48]]` to its move definition. Each pair maps elapsed gameplay seconds to source seconds. Measure these on the actual asset. Times on each axis must increase strictly between zero and the corresponding duration. The controller adds the endpoints and clamps blending at both ends. Keep the fade shorter than half the move.

## Check the actual game

For a high kick and backflip, use the [browser check](../scripts/verify.mjs) in the separate tools directory from the [walkthrough](workflow.md). Bundle the game and local assets as a single offline HTML test build. Expose these hooks only in that build. Set rigReady synchronously and resolve after rendering idle and binding inputs. Map joints to runtime names, which can differ from the GLB names.

```js
if (window.RIG_TEST) {
  window.rigReady = gameReady.then(() => {
    checkCoverage(THREE, gltf.scene, ['kneeL', 'kneeR', 'elbowL', 'elbowR'], 0.16)
    window.readPose = poseReader(THREE, gltf.scene, {
      head: 'head', feet: ['toeL', 'toeR']
    })
  })
}
```

Start in an idle playable round. The default adapter expects visible #kick and #flip controls and keys A and D. It drives real inputs, samples world-space joints every 40 milliseconds for 1.44 seconds and records screenshots at the strongest poses. Use an installed Playwright Chromium or set RIG_CHROMIUM to the absolute path of a trusted, compatible Chromium executable. Adjust the input adapter, setup, timing and pose checks for different games, moves, skeletons or moving ground. Leave the real input handlers, mixer and camera in place.

```sh
node verify.mjs game.html fresh-results
```

The optional coverage check looks for skinned vertices around named joints at rest. Choose names from your loaded actor and a world-space radius just larger than its limb thickness. Keep this smaller than the distance between the legs. Coarse meshes, rigid accessories and unusual proportions can require a different test. Inspect the rendered model as well.

A high kick must keep one foot near the floor and lift the other. Both feet must pass above the head during the flip. Both poses need consecutive samples and recovery to stance. Inspect screenshots for clipping, deformation and obscured contact. Also check interruption, misses, a second trigger and restart. A simulated touch viewport provides browser evidence only. Report any untested physical devices.
