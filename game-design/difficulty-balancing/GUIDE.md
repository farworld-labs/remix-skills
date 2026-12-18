---
name: difficulty-balancing
description: Investigate unfair spikes, impossible procedural layouts or progression that gets too easy. Use for level tuning, spawn curves, reaction windows and repeatable challenge comparisons.
---

# Separate impossible from demanding

Capture a failing seed, starting state, relevant input trace and first irreversible mistake. Inspect the warning, available choices and actual time to act. Reproduce the encounter at normal speed before editing. For turn-based games use moves, resource costs and legal states in place of milliseconds.

## Keep the route solver faithful to play

Translate a warning into an absolute clock before subtracting durations. When the player can only decide after the preceding crossing and after the cue becomes readable, the earliest decision finishes at max(previous crossing, readable time) + recognition. Adding recognition before the maximum gives free reaction time for an early cue. If movement is locked but thinking is allowed, take the later of decision completion and unlock. If the lock also blocks perception, put it inside the first maximum. Staying safely in place costs no reaction unless the game requires a confirmation.

When scoring several paths, store every state that changes the future. Two arrivals at the same spot with different remaining boosts or cooldowns may allow different exits. Keep both unless one can make every move the other can at equal or lower cost. Branch over saving and spending a resource even when using it now is faster. Discard a state only after checking its complete arrival time against the inclusive deadline. Detect an impossible course when the whole frontier becomes empty.

Before changing a generator, compare the solver with exhaustive play on tiny levels. Include a branch where the nearest safe lane dead-ends, an early preview, a forced wait, a zero-move gate and deadlines either side of one exact crossing.

## Verify the controls first

Replay a single right tap from the leftmost lane. The target should become the center lane exactly once. Repeat with a mouse. If a touch skips the center, trace the pointer ID and target transitions before changing the course. Use one `pointerdown` handler on the playfield. Register a legacy touch fallback only when Pointer Events are unavailable. Never also move on the compatibility click. Process movement one lane at a time and check the actual occupied lane at crossing, even during a transition.

Reserve a separate seeded random stream for course generation so particles and scoring cannot change the route. Log gate ID, open lanes, first readable time, crossing time and the player's lane. Compare actual gate sequences when replaying a seed. Different generators can produce different courses from the same seed.

## Establish a feasibility bound

For a lane game, propagate the set of reachable safe lanes from one gate to the next. Keep all possible routes. Choosing only the nearest lane can falsely reject a valid layout. Model the actual movement rules, including the player's width and any cooldown between moves.

For example, assume a new gate appears immediately after the previous crossing, with a 150 ms recognition allowance and 120 ms per lane. At 380 ms lead time the player can move one lane. A two-lane move takes at least 390 ms under these assumptions. A layout can be physically possible and still leave too little time to read.

Run `node --test examples/gates.test.mjs` from this folder to compare [branching routes and warning times](examples/gates.test.mjs). Try zero recognition allowance to isolate the physical limit. The example assumes instantaneous starts and stops and clear space between gates. For continuous movement, retain velocity and collision state or replay through the real physics.

## Measure the visible window

Start the movement budget at the later of the previous required crossing and the moment the next opening becomes readable. Subtract any remaining movement lockout once. Use the first frame where the opening can be distinguished on a phone, even when the gate spawned earlier. Mark open lanes with shape and contrast as well as color. Keep the cue aligned to the projected lane, clear of scenery, the player and HUD. Show a trail turning into the lane and give feedback at the actual crossing.

## Tune and retest

- Keep a small corpus of failing seeds, ordinary runs and known easy starts. Freeze unrelated upgrades. Adjust one source of pressure such as warning time, speed, target size or competing hazards.
- Retest the same set, then sample fresh seeds. If generation can fail, bound the retries and fall back to a known reachable pattern. Confirm the fallback works from the current player state.
- Distinguish a mistake at a new mechanic from the cost of repeating earlier mastered sections. Try an easier introduction or nearer checkpoint before weakening the mechanic everywhere.
- Report the first unreachable gate, minimum spare time or moves and changes to route variety. For observed players, give attempts and completions per segment with sample sizes. Keep simulated results separate from human completion rates.

Keep competitive rules consistent across players. Avoid silently adapting ranked difficulty or changing production progression while testing a draft.
