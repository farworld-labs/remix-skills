# Local fighter preset

Use this for an original, segmented humanoid that needs a boxing guard, right high kick and tucked backflip. The preset builds a 17-joint skin and bakes all three clips. It infers the fit from a still mesh. Mesh generation is separate. For an existing rig, preserve its weights and use [playback](playback.md). Use the [other fitting routes](remix.md) for fused characters, or separate the pieces in a modeling tool.

## Fit the still model

Start with the [prepared copy](workflow.md) in the same isolated tools directory. Use a symmetric standing A pose, +Y up, +Z forward, centered over the origin with soles at zero. Each moving part needs a separate mesh node, no children, instances or morphs. Separate left and right limbs. A mitten should look closed at rest. Separate a hard cuff from the glove so the wrist can turn. Give the upper and lower parts a little overlap inside each joint.

## Try automatic fitting first

Run the [fitter](../scripts/fighter.mjs) on the prepared copy from the tools directory. Use fresh paths and keep the JSON output. The shell guard protects an existing map from truncation. No labels or hand-entered joint positions are needed.

```sh
(set -C && node fighter.mjs prepared.glb --auto fighter.glb > inferred.json)
```

This preset assumes a centered and grounded human-shaped A pose with separate head, trunk, arms, hands, legs and shoes. It measures the world-space bounds of each segment, compares the two sides, estimates joint centers and blends across elbows, knees and ankles. It uses height and relative proportions. Remove scenery and detached props first. Unnamed or repeated parts get stable segment IDs in traversal order. Keep the same prepared input when replaying this map.

Check both wrists, the inside of each knee and the soles from two angles. A plausible symmetry check can still miss a wrong attachment. A wide stance, long coat, giant gloves, a fused mesh or unusual proportions may need a manual fit or a modeling pass. If the script rejects a fit, inspect the reason before changing the model. If one landmark or rule needs correction, edit a copy of inferred.json and run the command below with that file. Record any manual corrections when comparing approaches.

## Adjust or supply a fit

Make a fit.json using the **prepared** world coordinates. Measure joint centers under the surface from two views. X is zero on the midline. Supply positive X for the character's left side, mirrored automatically for the right. The head pivot is at the neck, the thigh pivot at the hip socket. Place the toe forward of the ankle near the sole. The other limb joints descend in order.

This example uses meters and illustrative node names. Replace every position and match the exact node names of your own mesh. Each part maps to a rigid bone or a smooth blend [upper bone, lower bone, upper Y, lower Y]. The blend operates on vertex height in the standing pose. The middle of the interval should lie inside the elbow, knee or ankle. Keep the glove rigid and the bend clear of the cuff. Use enough rings of vertices around the bend.

```json
{
  "joints": {
    "hips":[0,1,0], "chest":[0,1.2,0], "head":[0,1.57,0],
    "shoulder":[0.16,1.44,0], "elbow":[0.32,1.21,0], "wrist":[0.44,0.98,0],
    "thigh":[0.09,1,0], "knee":[0.17,0.64,0.01], "ankle":[0.27,0.17,0], "toe":[0.30,0.03,0.12]
  },
  "parts": {
    "helmet":"head", "jacket":"chest", "belt":"hips",
    "armL":["shoulderL","elbowL",1.28,1.14], "armR":["shoulderR","elbowR",1.28,1.14],
    "gloveL":"wristL", "gloveR":"wristR",
    "legL":["thighL","kneeL",0.73,0.55], "legR":["thighR","kneeR",0.73,0.55],
    "shoeL":"ankleL", "shoeR":"ankleR"
  }
}
```

```sh
node fighter.mjs prepared.glb fit.json fighter.glb
```

The output path must be fresh. The preset adds Idle_Loop (1.8 s), Kick (0.96 s) and BackFlip (1.13 s). The hips own vertical travel. Put the impact near 0.36 s and attach the kick trail to toeR. For another timing, use the controller's time map. The planted ankle can pivot while the sole turns.

## Inspect the actual export

Use the game's GLTFLoader result before attaching a mixer, moving the actor or applying a parent transform. In the offline test build import the [check](../scripts/fighter-check.mjs) alongside poses.mjs. A thrown error should fail rigReady. Then run the [input test](playback.md) too.

```js
import { checkFighter } from './fighter-check.mjs'
if (window.RIG_TEST) window.fighterReport = checkFighter(THREE, gltf, {
  soles: ['part_shoeL', 'part_shoeR']
})
```

Use the loaded skinned shoe names for soles. The exporter prefixes mesh nodes with part_. This optional check measures the lowest skinned vertex against ground at Y zero during takeoff and landing.

The check samples 101 poses per clip. It looks for guard height, both wrists' clearance, abrupt rotations, a moving support ankle, kick extension and counterbalance, tuck, inversion and recovery. Its thresholds are tuned to these three moves. They are screening tests for this preset. They cannot see gloves intersecting fur or a sleeve opening at the elbow.

Watch once at game speed and once at half speed. Compare front and three-quarter views at phone size with the trails and skeleton hidden. At idle, separate both fists in silhouette and leave the eyes visible. During the kick, look for a bent chamber, a planted lead foot and a free arm sweeping back as the other protects the face. During the flip, check crouch, arm drive, folded knees, extension and soft landing. Review several neighboring frames around each extreme.

Fix a gap in the mesh or a wrong bend with the part labels, landmarks and blend first. Fix an obscured strike by adjusting the view or effect. If the anatomy needs different motion, adapt the [move solver](../scripts/fighter-moves.mjs) on a copy and report that customization. Keep an unmodified preset run for comparison.
