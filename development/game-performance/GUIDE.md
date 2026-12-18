---
name: game-performance
description: Diagnose gameplay stutter, frame pacing, simulation slowdowns, rendering bottlenecks and memory growth in an existing game. Use when the player sees dropped frames, pauses or a slowdown over time.
---

# Find the slow frame

Choose a repeatable workload such as a crowded wave, first explosion, camera turn or tenth restart. Preserve the scene, seed, input trace, viewport, device and build mode between runs. Keep cold starts separate from warmed gameplay. Capture a before trace with the profiler and a second run without its overhead.

## Measure the right clock

At 60 Hz a frame spans about 16.7 ms. At 120 Hz it spans about 8.3 ms. Match the chosen target to the device and game. Record elapsed frame intervals as well as simulation and rendering work. A quick command submission can still leave the GPU busy.

For a browser game, collect successive animation callback timestamps while visible. Flag gaps longer than 1.5 target intervals as a diagnostic. Exclude deliberate pauses and reinitialize the previous timestamp on resume. Report sample count, median, 95th percentile and worst gap. Inspect the slowest moments individually because a rare hitch can disappear from a percentile.

## Reduce work without removing hits

When a trace implicates collision detection, keep the original exact test as an oracle on small scenes. Separate gathering likely pairs from deciding what hit. For fast objects, insert each object into every cell touched by the box covering both endpoints expanded by its radius. Use floor division for negative coordinates and include touching boundaries. Check each unordered pair once. A center-only grid can lose a grazing contact. If very long paths blow up the grid, route those few objects through a separate conservative scan. Measure how many exact tests run on sparse and crowded frames.

For two discs moving linearly through one tick, subtract their starts to get relative position p and subtract their displacements to get v. The closest approach is at clamp(−dot(p,v) / dot(v,v), 0, 1), or zero for identical velocities. Compare squared separation at that instant with the squared sum of radii. This answers whether contact occurred. For first impact time use the earliest valid root of the distance equation. Keep the game's existing event order, especially when one hit removes a projectile.

Compare identical replays with a stationary overlap, tangency, fast crossing, equal velocity and paths that intersect at different times. Check exact contact IDs, duplicates and resolution order alongside the time saved.

## Change one variable per run

| Experiment on the same replay | If frame pacing improves | Candidate change to confirm |
| --- | --- | --- |
| Reduce internal render dimensions by half on each axis, keeping the CSS size | Pixel cost may dominate | Reduce overdraw or full-screen effects before lowering image quality |
| Hide the world while retaining simulation | Rendering or scene traversal may dominate | Measure draw calls and visibility, batch compatible objects |
| Replay transforms with simulation disabled | Logic or physics may dominate | Count candidate collisions, avoid redundant path searches |
| Repeat a heavy effect after first use | Cold asset decode, shader compilation or setup may dominate | Prepare the specific effect before its first critical use |
| Restart repeatedly and compare retained objects at the same point | A growing count can expose leaked state | Release listeners, timers, textures and stale object references |

Treat these as hypotheses. Confirm the source in the trace before keeping a change. For example, a collision pass over 400 objects checks 79,800 unordered pairs. If the trace shows that pass dominates, test a spatial grid. Include objects spanning cell boundaries and deduplicate pairs. Compare contacts with the original implementation on identical frames.

## Protect gameplay

Keep movement, timers and scoring tied to elapsed simulation time. If fixed-step catch-up causes a spiral, profile the work per step and define a catch-up policy appropriate to the game's authority model. Avoid skipping authoritative multiplayer ticks to make rendering smoother.

Replay the original workload, then test low load and a long pause followed by resume. Compare frame intervals, peak work, memory after restarts and game-state outcomes. Include the cost of any quality reduction. Report hardware and measurement gaps. Never claim phone performance from a desktop viewport alone.
