---
name: mobile-controls
description: Implement or debug touch controls for games, including virtual sticks, drag aiming, simultaneous actions, safe areas, rotated layouts, missed taps and stuck inputs.
---

# Make touch match the playfield

Identify whether an action needs a press, hold, release, drag or continuous direction. Prefer direct manipulation for objects the player can touch. If the player's finger obscures a precision target, try an offset reticle or use relative motion from the initial contact. Keep keyboard and controller bindings intact.

## Check the first frame

Launch the exact shipped page with its normal animation loop before enabling any test driver. Confirm that the canvas draws, time advances and no startup exception fires. When exposing a manual clock, keep the simulation in a private function such as `simulate(dt)` and call it from both clocks. A global `function step(dt)` in a classic script can be overwritten by `window.step`, causing the wrapper to call itself forever. Run one clock per session and retest both modes without changing script type.

## Route each press once

Use a single Pointer Events path for mouse, pen and touch. Register a legacy touch fallback only when Pointer Events are unavailable. Wiring the same action to `pointerdown`, `touchstart` and `click` can count one tap multiple times. Track pressed actions by pointer ID. A held stick must allow a second pointer to fire even if that pointer is non-primary. Trigger a single shot on the press edge for tap weapons, including a press and release between frames.

## Map input once

Use one coordinate system for hit testing. In a browser, pair `clientX` and `clientY` with the displayed content rectangle from the same viewport. This example maps a borderless, axis-aligned game surface with a centered, aspect-preserving fit.

```js
function toGamePoint(event, rect, width, height) {
  const scale = Math.min(rect.width / width, rect.height / height)
  if (!(scale > 0)) return null
  const x = (event.clientX - rect.left - rect.width / 2) / scale + width / 2
  const y = (event.clientY - rect.top - rect.height / 2) / scale + height / 2
  return x >= 0 && y >= 0 && x < width && y < height ? { x, y } : null
}
```

A 320 × 180 game centered in a 400 × 300 surface starts 37.5 CSS pixels below the top. The surface center maps to (160, 90) at any pixel density. Reject new presses in the margins. For an active drag that leaves the playfield, clamp or cancel explicitly and still handle release. For a cropped, rotated or zoomed view, invert the actual render transform. Apply the camera transform only for world interactions.

## Give each pointer a job

Bind each accepted pointer ID to one control on contact. Capture the pointer on the surface where supported. Keep its role until release, even if it crosses another control. Release that ID on up, cancel or lost capture. On blur, suspension or a layout change that invalidates the geometry, clear all contacts. A cancellation must never fire a charged shot.

For a virtual stick, divide displacement by the stick radius. Let `r` be that vector's length and `d` a dead zone in [0, 1). Return zero inside the dead zone. Otherwise multiply the unit direction by `min(1, (r - d) / (1 - d))`. This preserves analog speed without faster diagonals.

Restrict gesture suppression to the actual play surface. Keep site navigation and accessible controls usable. Reflow against system insets and host overlays. In Remix games exposing `remix.contentLayout`, check control bounds with `remix.isUiRectSafe(rect)` and update them on `remix.onContentLayout`.

## Make the response legible

Show the stick knob at the actual thumb position, light the active button and draw the shot emerging from the muzzle on the same input. Leave enough clear space around the hero for a held turn. Keep the wake or trail behind the craft, aligned with velocity, and use a separate impact flash for confirmed hits. Check a phone-sized frame with both thumbs covering their controls.

## Verify with two contacts

Hold movement, press fire, drag across the stick, release fire and continue moving. Repeat with the release order reversed. Check that only the intended control stops. Interrupt mid-charge, rotate, resume and verify zero held actions. Test all corners at two pixel densities. Distinguish browser emulation from physical tests of reach, occlusion and edge gestures.

Run `node --test examples/controls.test.mjs` for [input and clock examples](examples/controls.test.mjs). The examples exercise routing in isolation. Repeat the sequence in a browser with real input events before reporting a pass.
