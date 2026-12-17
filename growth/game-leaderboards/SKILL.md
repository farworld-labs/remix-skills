---
name: game-leaderboards
description: Design, implement or inspect game leaderboards, including timed records, retry-safe score submission, previous periods and owner-approved resets. Use for ranking rules or a standings mismatch.
---

# Make a score comparable

Write down what competes, the unit, direction, aggregation rule and ranking period. Decide which game modes are genuinely comparable. A shortcut added to a course may require a new board even when the displayed name stays the same.

For a fastest-lap board, use integer milliseconds, ascending order and personal best. Give the board a stable key such as `harbor-lap-v1`. Convert seconds to milliseconds once at the boundary. Round to the nearest millisecond at ingestion. Reduce precision further only for display.

| Test | Expected result |
| --- | --- |
| A finishes in 42,105 ms and B in 42,015 ms | B leads by 90 ms even if the display rounds both to 42 s. |
| A later records 43,000 ms | A’s personal best remains 42,105 ms. |
| The response to B’s write is lost | Retry the identical action using the same submission ID within the service’s retry window. |
| Two players tie | Display the backend’s ranks and documented tie policy. Avoid inventing a tie-break from client clocks. |
| A guest finishes offline | Show their result and allow replay. Never manufacture a rank or block the game waiting for standings. |

Issue one submission ID per completed scoring action. Keep the original payload for a bounded retry after a transient error. Stop on validation failure, conflicting reuse or expiry. Validate competitive results at a trusted boundary where possible. Read a rank from standings, since an accepted score may take time to appear.

## If using Remix

The main game score comes from `gameOver`. Named boards use separate records. An example entry in the `leaderboards` array of `remix.json` follows.

```json
{"key":"harbor-lap-v1","name":"Harbor Lap","sort":"asc","operator":"best","metadata":{"format":"time_ms"}}
```

Use `sdk.leaderboards.createSubmissionId()` and `sdk.leaderboards.writeRecord({leaderboard, score, submissionId})`. Preserve the returned best score and tolerate a null result. End the run once through the game’s normal `gameOver` flow. Read `sdk.leaderboards.listRecords` on opening the standings. A missing owner rank on the top page may mean the player is outside that page.

- Inspect rules with `remix declarations --game <id>` or authenticated creator MCP `remix_declarations` with `address`. Existing sort, operator and reset rules stay fixed. A changed rule needs a new key. Keep project declarations aligned with saved settings.
- When asked to apply board settings, use `remix request-declarations --game <id> --leaderboards remix.json` or `remix_request_declarations` with `address`, `kind` set to `leaderboards` and `entries`. Only the owner confirms. Settings apply immediately. Recheck the saved keys and warnings for skipped entries.
- Inspect `remix-client leaderboards @owner/game` or `remix_leaderboards` first. For the selected key, use `remix leaderboard-standings --game <id> --key harbor-lap-v1` or `remix_leaderboard_standings` with `address` and `key`. The full count can include hidden scores. For past results, copy the exact UTC `endedAt` from `remix_leaderboard_history` and pass it as `endedAt` or `--ended-at`.

**Reset only on explicit request.** Show the owner the game, key and affected count. A reset archives nonempty standings and immediately starts a new period for everyone. It cannot be undone. Request private owner review with `remix request-leaderboard-reset --game <id> --key harbor-lap-v1` or `remix_request_leaderboard_reset` with `address` and `key`. Recheck history and standings after confirmation or a lost response. An empty period creates no archive. New scores may already have arrived.
