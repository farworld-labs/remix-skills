# Remix model requests

Use the authenticated creator MCP or the Remix agent CLI with access to the intended game. A public discovery connection cannot make these edits. Replace the sample address and relative file path. Send one request at a time and inspect the result before choosing the next.

For MCP, send each JSON object below to `remix_model_actions`. For `remix-client model @owner/game action.json`, save the object without the address field as action.json. The command takes the address separately.

## Inspect

```json
{"address":"@owner/game","action":"list","path":"assets/models/ember.glb"}
```

```json
{"address":"@owner/game","action":"library"}
```

These reads are safe to repeat. The other model actions save changes in the game. Confirm edit scope, protect unsynced work and preserve a prior version first. Pull the resulting files after an edit before making nearby local changes. Check the game still loads the edited model.

## Prepare and fit a still character

If grounding or scale needs correction, choose only the relevant cleanup fields. This example assumes a target height of 1.9 meters.

```json
{"address":"@owner/game","action":"cleanup","path":"assets/models/ember.glb","cleanup":{"centerXZ":true,"groundY":true,"targetHeight":1.9}}
```

For an articulated humanoid, omit template.

```json
{"address":"@owner/game","action":"skeleton","path":"assets/models/ember.glb"}
```

For a four-legged creature, the alternative is a template.

```json
{"address":"@owner/game","action":"skeleton","path":"assets/models/marten.glb","template":"quadruped"}
```

Check doubts and inspect the saved skeleton before proceeding. Fitting can replace existing skinning and animations. Avoid applying it to a rigged asset just to add motion.

## Extend an existing rig

For a Remix humanoid, confirm these exact names appear in the library first.

```json
{"address":"@owner/game","action":"add","path":"assets/models/ember.glb","names":["BackFlip","Kick","Melee_Combo"]}
```

For a creature or custom move, ask for the current file's presets and pose handles with list. Use action `animate` with the exact preset ID. For an authored one-shot, use a new clipName and up to twelve poses. Each move maps a returned handle ID to a three-number offset in meters from rest. Positive Y is up, positive Z is forward and positive X is the model's left. Start and finish a one-shot with an empty move. Check planted feet before enabling a foot lock. Never delete existing actions to test a new one.

## When a new model was requested

A single-subject reference image must already exist inside the game. Send the following to `remix_generate_3d` only for an explicitly requested paid generation. Without the approval flag, an open Studio can start the job immediately.

```json
{"address":"@owner/game","name":"ember","referencePath":"assets/ember.png","tier":"hero","skeleton":"humanoid","approval":true}
```

Share approvalUrl privately with the owner. For `approval_required`, wait for confirmation. For `working`, check `remix_asset_status` later with the same address and messageId. For `applied`, pull the saved model and inspect it. On an unknown result, check the game for an existing output. Stop on refusal. A second request can spend credits again.
