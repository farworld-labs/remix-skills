---
name: multiplayer-rooms
description: Add friend lobbies, shared matches or persistent worlds to a game. Use for room authority, joining from an invite, reconnects, late joins and keeping matches isolated.
---

# Give players a shared match

Start with the contested action. In a two-player treasure hunt, both players can touch the same gem in one tick. Decide who awards it, how ties resolve, and what the loser sees. That decision drives the network model.

## Pick an authority

Preserve an existing transport that meets the game’s requirements. For a new game, choose based on the consequences of losing the machine running the simulation.

| Situation | Design | Failure to handle |
| --- | --- | --- |
| Casual match among friends | One peer simulates shared rules. Others send inputs. | Suspend new decisions during authority transfer. Resume from an agreed snapshot or restart the round visibly. |
| Public match or contested rewards | A session server validates actions and resolves conflicts. | A player closing their app must leave other players able to finish. |
| World that survives an empty room | A server stores versioned checkpoints and resumes on wake. | Restore the last committed state before accepting input. Test upgrades against an older save. |

Use the connection’s authenticated seat for identity. Keep positions, inventory, cooldowns and round state in the room instance. Separate lobby privileges from simulation authority.

## Implement one vertical slice

1. Open the lobby from both the game menu and an accepted invite. Prevent two pending creates. Reuse a live room. Show the roster from membership events. A share sheet opening proves nothing about who joined.
2. Send a complete snapshot on join and reconnect. Include the round ID, state revision, player state and the last processed input sequence per seat. Reject commands from an earlier round or a retired connection.
3. For continuous motion, apply the local player’s input immediately. Reconcile from the last acknowledged state by replaying later inputs. Buffer remote motion between snapshots. For discrete actions such as gem claims, show tentative feedback until the authority resolves them.
4. Clean up per-room listeners and timers when leaving. Preserve a seat during transient disconnects according to the transport’s policy. Respect an intentional exit and expose a recoverable path when a room is full or expired.

Run `node examples/gem-race.mjs` from this skill directory for an [offline example](examples/gem-race.mjs) of a contested pickup. It assumes trusted movement and resolves valid claims in arrival order. For stricter fairness, resolve a tick’s claims together using a stated tie rule.

**Acceptance test.** In two independent rooms, collect the same gem. Each room must award exactly one point. Duplicate input, reconnect the winner and deliver a late command from a previous round. Both clients must agree on the score and remaining pickups.

## If the game uses Remix

Read `remix-client docs multiplayer/overview` or authenticated creator MCP `remix_docs` with section `multiplayer/overview`. Handle `sdk.realtime.onRoom` at startup so an invited player can arrive already seated. Reuse `sdk.realtime.room` before calling `sdk.realtime.createRoom()`. Call `room.invite()` only on a player’s request. Keep join codes private.

For public rooms or authoritative servers, read `remix-client docs multiplayer/game-servers`. Choose `session` for a match or `persistent` for a continuing world. Keep room state on the server instance. Module globals can leak across rooms. Size fan-out before increasing capacity. A 2 KB full snapshot sent 20 times per second to 16 players costs about 640 KB/s per room before overhead.
