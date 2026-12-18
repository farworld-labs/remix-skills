---
name: character-rigging
description: Turn a character idea, reference image or GLB into a playable 3D character. Prepare compressed models, automatically fit a single-mesh or segmented humanoid, bake a fighter guard, kick and backflip, wire controls and test animation in play. Use for humanoids and creatures, including Remix model tools and Three.js playback.
---

# Character rigging

Start with the move the player needs. A high kick tests a planted foot and hip rotation. A backflip tests clearance, the root path and recovery. Keep the character's design, gameplay timing and collision rules intact unless the creator asks to change them.

## Pick the starting point

- Starting from an idea or image, use the [character brief and public workflow](references/workflow.md). On Remix, use `remix_generate_image` only for requested new art. A supplied reference can go straight to model creation. Keep each paid action under owner control.
- Starting from a still model, inspect it first. For compressed or sideways humanoids, [prepare a copy](references/workflow.md). The bundled [preparation script](scripts/prepare.mjs) decodes Draco, meshopt and quantized attributes and reports its scale and facing choice.
- Starting from a working rig, go directly to the missing actions. For Three.js, [connect moves and verify input](references/playback.md) with the [controller](scripts/motion.mjs) and [browser check](scripts/verify.mjs). They run locally without an account.
- For a single-mesh or segmented fighter in a symmetric A pose, use the [local fighter preset](references/fighter.md) with `--auto` to infer joints and skin weights from geometry and bake the moves. Keep the generated map for inspection. For generated meshes, inspect the arm gaps, trouser legs, rear projections and both soles. Record the untouched automatic result before any repair. Run the [arm and leg checks](scripts/fighter-check.mjs) on the exported rig before the browser test.

## Inspect before fitting

Locate the exact model the game loads. Keep a recoverable copy of the source and record the current version, scale, orientation, materials, skins, joints and clip names. Check for a second model or stale path in the mobile build. An existing skin with useful animations is a reason to preserve the rig. A missing action alone rarely calls for re-rigging.

Inspect the unanimated mesh from the front and side. Find the ground, the forward axis and the actual bending points under armor. Look for merged hands and hips, a coat bridging the legs, or a weapon fused to both hands. Separate held equipment and attach it to the hand after fitting. For a replacement mesh, preserve the bind pose and bone hierarchy or retarget explicitly. Matching bone names alone does not guarantee the same rest transforms.

For a fresh model, show one complete figure in a neutral stance with limbs separated and feet level. Keep a little space under the arms and between the legs. Spread wings symmetrically. Keep extra legs individually visible. Reserve dramatic poses and effects for the animated result.

## Choose the rig

Use the project's existing pipeline. On Remix, use the authenticated creator connection for the assigned game. For an existing GLB, start with `remix_model_actions` and action `list`. The equivalent agent command is `remix-client model @owner/game action.json`. See [Remix requests](references/remix.md) for exact inputs, in-place edits and creator approval. The model tools can work on an existing file without generating a replacement.

- For a human-shaped character with articulated shoulders, elbows, hips and knees, fit a humanoid skeleton. Check both sides of the body. Put the elbow inside the sleeve and keep the wrist near the opening of the glove.
- Choose a creature skeleton by anatomy. On Remix the templates are `quadruped`, `winged`, `walker` for six legs and `arachnid` for eight. Inspect the returned presets for that rig.
- For rigid toys, block figures, vehicles and props, use rigid parts and pivots or whole-object motion. Avoid bending a solid panel through a soft joint.

Inspect fit warnings before adding moves. If the arms drag the coat or the head pulls the shoulders, compare rest and posed meshes. Fix the source separation, joint placement or weights on a copy. Keep an intact fallback when the fit fails.

## Add one action and prove it

Choose an exact clip name from the available library or bake a pose sequence for the current skeleton. On Remix, humanoid library clips use `add`. For a creature, use `animate` with a compatible returned preset or handles. Inspect the saved file again. Do not assume a requested clip is present.

Load the updated model in the game's runtime. With Three.js, use an AnimationMixer bound to the loaded scene and play the embedded clip by name. See [playback and verification](references/playback.md) for a reusable controller and pose checks. Keep the movement controller on a parent transform. Decide whether the clip or the controller owns forward travel and jump height. Applying both causes drifting or a double jump.

Preview the rest pose, windup, full extension, contact and recovery with the same camera. Check a second angle and briefly overlay the actual joint positions. A correctly placed skeleton can still deform the geometry badly. Inspect the wrists, knees, face and accessories with the overlay off. Compare several frames at half speed. A foot can hit its target while an arm twists, freezes or disappears behind the torso.

## Verify the playable result

- Compare the supporting foot against a fixed ground marker during stance. If it skates, measure travel per cycle and adjust playback rate or controller speed. Check takeoff and landing separately.
- Trigger the move twice, interrupt it and return to idle. Make sure one input produces one action. Check hit timing against contact and keep visual trails attached to the moving joint. Inspect several consecutive frames of the actual game. A score change alone cannot prove a kick extended or a flip inverted. Keep a miss from replacing the requested motion unless the design calls for an interruption.
- Restart from a cold load and verify the game uses the new asset version. Check the result on the target device when available. Report the tested file, actual action names, visible issues and any device or live checks left undone.

## Optional paid model creation

Only when the creator explicitly asks for a new model, use one isolated image inside the game and request owner confirmation. On Remix, `remix_generate_3d` accepts `approval: true`. Check the returned message ID with `remix_asset_status`. Keep the approval link private. Generation, rigging an existing model and publishing a game are separate decisions.
