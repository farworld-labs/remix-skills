# From a character idea to playable moves

## Choose the shot

Build for the camera the player will use. A side-view fighter needs a distinctive profile, a visible raised boot and clear space for the arc of a flip. Pick one shape that reads at phone size, two large contrasting colors and one material highlight. Keep armor seams at bending joints. Keep the silhouette asymmetric through paint or trim while the underlying pose stays balanced. Avoid straps that bridge the arms to the body, weapons, flowing tails between the legs or hidden feet.

For a requested new reference, generate one image. Here is an example image job for an original character. Adapt the subject and art direction to the creator.

```json
{"name":"cinder-art","prompt":"One original athletic humanoid lantern guardian. Ivory ceramic sun mask with two short swept gold fins, a dark lacquer visor and bright cyan eyes. Vermilion cropped jacket over fitted indigo trousers, broad gold wrist guards, ivory kick boots. Bold toy sculpture with bevels and matte painted surfaces, restrained seams. Full body centered, front orthographic view, level feet spaced apart, hands empty below the elbows, arms angled away from the torso in a symmetric A pose. Clear gaps between limbs. Soft neutral studio light, plain background. No props, scenery, cast shadow, text or other views.","aspectRatio":"2:3","background":"transparent"}
```

Check the resulting silhouette and face at play size before spending on a model. Stop if the anatomy is ambiguous. An existing suitable image saves this job.

## Connect to Remix

Use an assigned private draft. Check the authenticated creator connection with `node client.mjs me`. If necessary, get the public [client](https://remix.gg/api/agent/client.mjs) from Remix and review it before running. Store it outside the game. Follow the creator's invite instructions for login. Keep credentials and owner URLs out of source, screenshots and logs. Do not assume a global executable is current.

```sh
node client.mjs --help
node client.mjs clone @owner/game work
```

Confirm help lists generate-image, generate-3d, asset-status and model. For MCP use the same client with `mcp` and check tools/list. For each generation job use the following CLI flow or the equivalent MCP tool, never both for the same job. MCP takes the job fields plus `address` and `approval: true`. Put job files next to the client. Check the creator-approved draft and separate any work in progress before changing it.

```sh
node client.mjs generate-image @owner/game image.json --approval
node client.mjs asset-status @owner/game MESSAGE_ID
git -C work pull --ff-only
```

Give approvalUrl privately to the owner. Wait for approval, check the returned messageId while working and pull only after applied. Check the actual saved path. Stop on refusal or failure. On a timeout check the existing job before considering a paid retry. The same rules apply to the model.

For a supplied reference, first save that single asset to the authorized draft using its normal Git workflow. For a new model, put its exact in-game path in model.json. A character that needs editable intermediate stages can omit skeleton and use the free fitting actions later. For automatic fitting add `"skeleton":"humanoid"` and inspect the result before doing any more work.

```json
{"name":"cinder","referencePath":"assets/images/cinder-art.png","tier":"hero"}
```

```sh
node client.mjs generate-3d @owner/game model.json --approval
node client.mjs asset-status @owner/game MESSAGE_ID
git -C work pull --ff-only
```

## Prepare a still humanoid

Keep the original outside the game. Copy the installed skill's scripts folder to a separate tools directory with no existing files. Run these commands there with Node 22. Local preparation and playback also work without Remix.

```sh
npm ci --ignore-scripts
npm test
node prepare.mjs original.glb prepared.glb 1.9 auto
```

Use one self-contained, Y-up, standing humanoid GLB. The script rejects existing rigs and animations and refuses to overwrite output. It measures the spread of the shins and uses how far the toes project relative to them to estimate forward. Sparse meshes may need a manual yaw. Check the report and orbit the result. Shoes with long heels, wings or a wide stance can fool this estimate. If needed pass a numeric yaw in degrees instead of auto, relative to the input. Check that the face points toward +Z, the feet sit at zero and the limbs separate. For multiple scenes, unusual up axes or hands touching the torso, correct the source first. Do not use this heuristic on creatures.

For a single-mesh or segmented martial artist, the [local fighter preset](fighter.md) can infer a skin from geometry and bake moves offline. For a Remix fit, place the prepared model at a new assets path. Save only the intended file to the approved draft, then follow [model requests](remix.md). Use list, skeleton on the still copy, library, add for missing clips and list again. Pull after every mutation. Check fit warnings. If an upright model fails, inspect the shoulders, feet and facing. A measured small yaw correction on a fresh copy can help. Do not issue another generation to fix a fit.

## Put it in the game

Use [playback and verification](playback.md). Connect the actual game inputs, an objective, scoring, failure and retry. Use the same controller in the playable build and the offline test build. Verify real gameplay separately from a model viewer. Return the tested game, reference and model paths, actual actions, remaining limits and any costs. Share or publish only if explicitly requested.
