---
name: game-feel
description: Tune movement, camera response, forgiving inputs and impact feedback when a game feels floaty, sticky, weightless or unresponsive. Use for the response to an action once frame timing and touch routing are reliable.
---

# Tune one interaction

Reproduce the complaint with a short input sequence. Pick a reference moment such as reversing direction, jumping near an edge or landing a hit. Preserve the game's intended constraints. A heavy character can take time to turn while still acknowledging the press immediately.

Log the input edge, first simulation change, first visible response and end of recovery in the same time units. If the input never reaches the simulation, fix routing first. If frames stall, measure the stall before adjusting movement.

## Resolve one tick in time order

Separate a fresh button edge from a held button. Remember the previous state per actor. Expire old intent using elapsed simulation time before accepting fresh input. When a jump consumes the press, also consume the ground permission. Don't rearm it from a stale grounded flag or treat a deliberate takeoff as walking off the edge. On resume, synchronize held input before accepting another edge.

For moving one-way platforms, work in relative coordinates. Let d0 and d1 be feet Y minus surface Y at each end of the tick, with down positive. A crossing requires d0 ≤ 0, d1 ≥ 0 and d1 > d0. At fraction d0 / (d0 − d1), interpolate the character and both ends of the landing surface. Check the actual foot span there. Choose the earliest valid crossing over all surfaces, independent of list order. Resolve the remaining portion of the tick using the game's carry rules. For a character already riding a platform, account for support motion exactly once. Test a rising lift, a falling lift that outruns the feet and a narrow platform swept sideways underneath the player.

If a buffered press is still valid at contact, launch on that same update and clear its timers. Ensure a later falling update cannot consume it again. Keep the host's existing time units, integration order and edge inclusion rules.

## Choose the smallest change that fits

- **Late jumps.** Record when a grounded character walks off a ledge. Permit a short grace interval. Clear it on a deliberate jump so a second press cannot trigger an extra jump.
- **Early jumps.** Keep the press pending until landing or expiry. As a starting experiment, try 90 ms of grace and a 100 ms buffer. Require both a valid jump and a pending press before consuming either. Capture the down edge once. Clear both timers on respawn and suspend.
- **Drifting camera.** For an exponentially smoothed camera, choose how long it should take to halve its distance to a stationary target. With seconds throughout, use `x += (target - x) * (1 - 2 ** (-dt / halfLife))` for positive half-life. Snap on teleport. Apply this to the camera separately from the collision body.
- **Weak hit.** Trigger a silhouette change or contact spark at the confirmed impact. Key it to the hit event so a sustained overlap does not fire every frame. Add sound or brief local recoil only if the hit remains hard to read. Respect mute and reduced motion. Keep network and input clocks running during visual freezes.

In a Remix project with `remix:feel`, use `damp(x, target, Math.LN2 / halfLife, dt)` for that camera and `createGraceWindow` and `createInputBuffer` for jumps. Their durations and updates use seconds.

## Check contact before tuning forgiveness

On a one-way platform, land only when descending feet cross its top **from above** and overlap the platform horizontally at the crossing time. Interpolate the foot position between simulation ticks. Checking only the final X and whether the feet are below the top can pull a falling character up through a wall. A missed jump must remain a miss, even with a forgiving input window.

Align the contact shadow with the feet. Lift the silhouette on the launch tick, use a distinct airborne pose and emit dust only on real contact. Keep the camera independent of the hitbox. At phone size, check that the ledge is readable against the far scenery and the character stays in frame through the arc.

Run `node --test examples/landing.test.mjs` for [contact and missed-edge cases](examples/landing.test.mjs). Replay the first gap without touching anything, just before the edge, just after it and after the grace window expires. Count launches separately from successful landings.

## Prove the change

Run `node --test examples/camera.test.mjs` from this folder for a [frame-rate comparison](examples/camera.test.mjs). Adapt it to the actual game function. Test 30, 60 and 120 Hz with identical input times. A stationary target should have the same remaining camera error after equal elapsed time. Compare moving targets separately.

For a jump, replay presses one simulation tick inside and outside each window. Confirm exactly one launch inside, none outside and no automatic repeat on a held key. Report the chosen values and a before/after observation, including any deliberate change to reach or difficulty.
