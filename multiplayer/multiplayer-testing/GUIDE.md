---
name: multiplayer-testing
description: Reproduce multiplayer bugs with two players or isolated rooms. Use to test synchronization, reconnects, competing actions, hosted builds and differences between what each player sees.
---

# Prove what the other player saw

Write a falsifiable expectation before testing. For example, “When A opens the gate, B can walk through, and a late join sees it open.” A log saying A sent the packet only proves the first step.

Record the client revision, server revision, map seed, target device and an anonymous label per player. Use test accounts and rooms. Keep invitations, session IDs, player identities and captures out of public reports.

## Build a minimal black-box suite

Distinguish the test from the game factory. For a request written as `check(build)`, the caller supplies `build`. Your entire answer begins with `function check(build) {` and creates a fresh game inside it by calling `build()`. Substitute both names from the actual brief. The name outside parentheses is always the function to implement. Never implement or rename the parameter. Keep all helpers inside the test. Return a boolean when requested, with no dependency on a test runner or log output. Never supply your own room implementation. Start with three short traces and a shared assertion helper. Each trace has a specific observable failure.

- **Contention.** In a fresh match queue both players before resolving. Repeat in reverse order in another fresh match. Derive the winner from the documented rule. For first arrival the expected winner is the first valid sender in the trace, never a value read from a screen. Assert the exact owner, the physical change and both personal payoffs from each connected view. Verify that a later attempt cannot displace the winner.
- **Lost response.** Start a fresh match with just one pending action. Disconnect its sender before resolving. Resolve while the sender is absent, reconnect that seat, and read the restored result immediately. Check that the original sender won even without a retry and that the peer agrees. Resend the original action with the same identity, resolve and check that the score and owner are unchanged.
- **Isolation.** Keep two rooms alive. Award the object in one and confirm the other is untouched. Reverse roles in the second and recheck the first. Use independent message IDs for independent actions.

The disconnection interval has a hard boundary. Between disconnecting a seat and rejoining it, only advance the authority or use another connected seat. Never read a missing seat, send through it or guess what the API returns for illegal calls. Omit extra cases that depend on unspecified rules. Use one failure path to return the requested verdict. Confirm that an unmodified correct room passes before counting any detected faults.

## Reproduce and isolate

| Probe | Look for |
| --- | --- |
| A acts while B stands still. Then switch roles. | B sees the same object change and the collision rule agrees. A one-way failure may indicate host-only code. |
| Both players claim the same object within one tick. | Exactly one award. Both views converge on the same winner. Reverse the input order. |
| Disconnect A after sending, before receiving the response. Rejoin. | A gets current state with one seat and one award. A repeated input cannot collect twice. |
| Start another room on the same map. Move a unique object in the first room. | The second room stays independent. Check scores and timers as well as positions. |

If the transport harness permits it, delay a snapshot until after the next one, then duplicate it. Compare authoritative revisions and the last acknowledged input. A client that moves backward on an old revision has an ordering problem. If revisions agree but a gate still looks closed, inspect rendering and collision caches.

Report observations from each seat and the smallest failing input sequence. State which cases were simulated and which used a hosted server.

## If using Remix

- For local testing, start `remix verify --game <id> --session duo --target mobile` or `remix-client verify @owner/game --session duo --target mobile`. Authenticated creator MCP uses `remix_verify` with `address`, `session` and `target`. Local duo uses two game pages and a local room.
- For hosted tests, check `remix playtest --game <id> --json`, `remix-client playtest @owner/game` or `remix_playtest` with `address`. If no server build is shared, give the private owner link only to the creator. Sharing an unpublished build can expose it to existing invitees. Only the owner chooses when to share. Check that the current clients use the shared server bundle.
- Start with `--session hosted-live` to keep two bots in an isolated test room. Use `hosted` for a single frame followed by disconnect. Two separate `hosted-live` calls can test room isolation. Check `session.joined` and `session.hosted` for hosted tests.

For a game where W and S control movement, resume an existing session with the same credential. Pass this input to `remix_verify`, replacing the example address and ID.

```json
{
  "address": "@owner/game",
  "session": "<session.id>",
  "player": 1,
  "script": [{"hold":["w"],"ms":400}],
  "peerScript": [{"hold":["s"],"ms":400}]
}
```

Check both `replay` and `peerReplay`. Read the other view with `remix-client verify @owner/game --session <session.id> --player 2`. Keep calls sequential. The hosted server advances between calls even while the pages pause. Compare event IDs or ticks instead of assuming simultaneous frames.

If a response is lost, inspect the next frame before repeating an action. End each bot session with `remix-client verify @owner/game --session <session.id> --end-session` or set `endSession` on the final MCP call. Check `session.closed`. A changed build or 60 seconds of inactivity can end it earlier. Leave the owner’s shared playtest running unless they choose to end it. Session frames cannot verify a release.
