---
name: game-onboarding
description: Improve the first playable moments of a game, teach a mechanic through play or diagnose why new players get stuck before their first success. Use for in-game tutorials and first-run hints.
---

# Teach through the first real move

Start with a fresh local save or isolated test profile. Preserve existing player progress. Record what appears before the first usable input, the first action that changes the game and the first moment a player can tell they succeeded.

## Separate progress from the current gesture

Persist only the real milestone and the player's preferences. Model the current attempt separately. Start with a usable scene and no automatic demonstration covering the target. A hint is optional assistance. On input, cancel it immediately and highlight the relevant destination. While holding, ignore idle timers. A failed release clears the highlight and permits retry. Consume a success only for an active attempt, then clear that attempt before advancing. A duplicate completion should do nothing.

On pause or reload, discard in-flight gestures, highlights and pending hints. Ignore gameplay input during a pause. Rebuild from the saved milestone without replaying a reward. Derive skip availability from prior mastery. After the first real success, let the next example stand on its own, even after idle. Keep explicit help available. Use one hint selector for both automatic and requested cues so switching to reduced motion also replaces any active animation.

Check each intermediate HUD state with a short replay. Try hesitation → input → interruption → delayed success, then a valid retry and a reload. A completed count alone can hide a stuck highlight or a stale instruction.

## Diagnose the point of confusion

| Observation | Experiment | Evidence to look for |
| --- | --- | --- |
| Player waits | Make a single useful object stand out, with its target visible nearby | Player points to the intended object |
| Player taps a draggable item | Give the item a short path cue toward its destination | Player starts a drag and sees it follow |
| Player acts correctly but repeats the action | Tie feedback directly to the result | Player notices the changed state and moves on |
| Player follows a demo but freezes at the next obstacle | Repeat the mechanic with one spatial change and less guidance | Player solves the second example independently |

Use the active device's input language. A gamepad icon should change if the player switches to touch. Pair color with shape or motion, and replace motion cues with a static equivalent when needed.

## Example experiment

In a circuit puzzle, begin with one loose wire and one matching socket. Highlight the socket as soon as the player grabs the wire. A near miss should keep the wire available for another attempt. Show an example path only after inactivity or repeated misses. Cancel the hint when the player acts.

Advance the lesson on the actual connection event. The second puzzle moves the socket and removes the example path. A player who completes it demonstrates more than a player who taps through a tutorial. Keep both puzzles on the same input and validation path as later levels.

## Test fresh and returning play

- Complete the first move before any hint appears. Wait past the hint delay afterward. No stale cue should cover the next action.
- Release over an invalid target, switch input device, pause and retry. Confirm progress advances exactly once per success.
- Reload during the lesson and after completion. Check that returning players can skip instruction and still find help.
- In playtests, ask what the player expects before prompting. Report what they actually tried, time from playable to first success, and whether they solved the second example unassisted. Label automated checks separately. Do not infer comprehension from a scripted input sequence.
