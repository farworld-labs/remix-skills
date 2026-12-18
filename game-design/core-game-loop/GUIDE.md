---
name: core-game-loop
description: Prototype or repair the repeated decisions and consequences that make a game worth playing. Use for unclear goals, repetitive actions, dominant strategies and prototypes that feel like a tech demo.
---

# Find the next meaningful decision

Play one round or trace it through the actual code. Describe what the player can see, what they choose, what changes immediately and how that changes the next choice. If two available actions lead to the same outcome, identify which rule could make their consequences distinct. Preserve the requested genre, controls and tone.

## Build the smallest playable experiment

Use the existing movement or interaction. Give it a goal the player can recognize and a consequence they can predict. Include the return to play. If the game is open-ended, choose a repeated milestone such as finishing a room or fulfilling an order.

For example, a courier can collect parcels indefinitely. More parcels per second might leave the same route optimal. Instead, try a depot that banks the current load. An upcoming shortcut offers a faster delivery but crossing its gate at the wrong time spills carried parcels. Show carried and banked quantities separately. Mark the gate's next opening in the scene.

Compare three policies on the same layouts.

| Policy | What to look for |
| --- | --- |
| Bank after every pickup | Can a careful player make progress? |
| Always rush the shortcut | Does ignoring the gate have a visible cost? |
| Bank or take risks based on load and gate phase | Can reading the scene change the best move? |

If rushing wins in every situation, vary the gate cost or depot placement one at a time. If careful play always wins, improve the shortcut's time advantage. For a relaxation game, use tradeoffs such as route length and collection variety instead of introducing loss.

## Trace a short round on paper

Use the game's own field names and starting IDs. The first round is already playable when the game opens. Verify it accepts the very first legal move with no setup or restart. Try this sequence on a fresh game and again after restarting.

| Input | What should be observable |
| --- | --- |
| A safe pickup | Carried value increases immediately |
| The same input delivered twice | Only one pickup |
| Bank the load | All carried value becomes safe and the load is empty |
| Risk a second load and lose it | The first deposit stays safe |
| Make the final move | Its consequence appears before the end screen |
| Replay, then deliver a delayed input from the finished game | A fresh game, ready for the first move, with no stray rewards |

For a first prototype try one fixed gain on safe ground and a loss of exposed cargo on risky ground. Keep the delivery rule simple. Compare the three policies over whole rounds including the last decision. Change a single payoff if reading the scene has no advantage. Preserve any rules the creator already specified.

## Check the whole cycle

- Replay a success, an intentional mistake and a recovery. Name the exact moment each outcome becomes legible. The next choice should be possible without reading debug output.
- Verify the same pickup cannot pay twice and a late callback from a previous round cannot change the new round. Restart twice. Check carried state, timers, score, input and listeners.
- Compare runs with equal time and the same starting conditions. Record route, choices and outcome. A deterministic simulation can reveal a dominant route. Only describe a playtester finding if someone actually played.

In a scored Remix game, keep the host's results and replay flow. Report the final score once per finished run and reset on `play_again`. Preserve other lifecycle modes when the game uses them.
