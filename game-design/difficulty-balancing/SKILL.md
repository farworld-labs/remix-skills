---
name: difficulty-balancing
description: Investigate unfair spikes, impossible procedural layouts or progression that gets too easy. Use for level tuning, spawn curves, reaction windows and repeatable challenge comparisons.
---

# Separate impossible from demanding

Capture a failing seed, starting state, relevant input trace and first irreversible mistake. Inspect the warning, available choices and actual time to act. Reproduce the encounter at normal speed before editing. For turn-based games use moves, resource costs and legal states in place of milliseconds.

## Establish a feasibility bound

For a lane game, propagate the set of reachable safe lanes from one gate to the next. Keep all possible routes. Choosing only the nearest lane can falsely reject a valid layout. Model the actual movement rules, including the player's width and any cooldown between moves.

For example, assume a new gate appears immediately after the previous crossing, with a 150 ms recognition allowance and 120 ms per lane. At 380 ms lead time the player can move one lane. A two-lane move takes at least 390 ms under these assumptions. A layout can be physically possible and still leave too little time to read.

Run `node --test examples/gates.test.mjs` from this folder to compare [branching routes and warning times](examples/gates.test.mjs). Try zero recognition allowance to isolate the physical limit. The example assumes instantaneous starts and stops and clear space between gates. For continuous movement, retain velocity and collision state or replay through the real physics.

## Tune and retest

- Keep a small corpus of failing seeds, ordinary runs and known easy starts. Freeze unrelated upgrades. Adjust one source of pressure such as warning time, speed, target size or competing hazards.
- Retest the same set, then sample fresh seeds. If generation can fail, bound the retries and fall back to a known reachable pattern. Confirm the fallback works from the current player state.
- Distinguish a mistake at a new mechanic from the cost of repeating earlier mastered sections. Try an easier introduction or nearer checkpoint before weakening the mechanic everywhere.
- Report the first unreachable gate, minimum spare time or moves and changes to route variety. For observed players, give attempts and completions per segment with sample sizes. Keep simulated results separate from human completion rates.

Keep competitive rules consistent across players. Avoid silently adapting ranked difficulty or changing production progression while testing a draft.
