---
name: game-feel
description: Tune movement, camera response, forgiving inputs and impact feedback when a game feels floaty, sticky, weightless or unresponsive. Use for the response to an action once frame timing and touch routing are reliable.
---

# Tune one interaction

Reproduce the complaint with a short input sequence. Pick a reference moment such as reversing direction, jumping near an edge or landing a hit. Preserve the game's intended constraints. A heavy character can take time to turn while still acknowledging the press immediately.

Log the input edge, first simulation change, first visible response and end of recovery in the same time units. If the input never reaches the simulation, fix routing first. If frames stall, measure the stall before adjusting movement.

## Choose the smallest change that fits

- **Late jumps.** Record when a grounded character walks off a ledge. Permit a short grace interval. Clear it on a deliberate jump so a second press cannot trigger an extra jump.
- **Early jumps.** Keep the press pending until landing or expiry. As a starting experiment, try 90 ms of grace and a 100 ms buffer. Require both a valid jump and a pending press before consuming either. Capture the down edge once. Clear both timers on respawn and suspend.
- **Drifting camera.** For an exponentially smoothed camera, choose how long it should take to halve its distance to a stationary target. With seconds throughout, use `x += (target - x) * (1 - 2 ** (-dt / halfLife))` for positive half-life. Snap on teleport. Apply this to the camera separately from the collision body.
- **Weak hit.** Trigger a silhouette change or contact spark at the confirmed impact. Key it to the hit event so a sustained overlap does not fire every frame. Add sound or brief local recoil only if the hit remains hard to read. Respect mute and reduced motion. Keep network and input clocks running during visual freezes.

In a Remix project with `remix:feel`, use `damp(x, target, Math.LN2 / halfLife, dt)` for that camera and `createGraceWindow` and `createInputBuffer` for jumps. Their durations and updates use seconds.

## Prove the change

Run `node --test examples/camera.test.mjs` from this folder for a [frame-rate comparison](examples/camera.test.mjs). Adapt it to the actual game function. Test 30, 60 and 120 Hz with identical input times. A stationary target should have the same remaining camera error after equal elapsed time. Compare moving targets separately.

For a jump, replay presses one simulation tick inside and outside each window. Confirm exactly one launch inside, none outside and no automatic repeat on a held key. Report the chosen values and a before/after observation, including any deliberate change to reach or difficulty.
