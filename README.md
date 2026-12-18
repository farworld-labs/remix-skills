# Game development skills by Remix

Each installable skill has a specific result we could reproduce. The [comparison report](evaluations/README.md) includes failed attempts, tradeoffs and tasks where an unaided agent did just as well.

| Installable skill | What we tested | Evidence |
| --- | --- | --- |
| [character-rigging](development/character-rigging/SKILL.md) | Reduce severe stretching while preserving a planted high kick and a recovering flip. | [Results](evaluations/character-rigging.json) |
| [mobile-controls](development/mobile-controls/SKILL.md) | Keep taps outside a letterboxed playfield from triggering a shot. | [Results](evaluations/mobile-controls.json) |
| [game-store-listing](publishing/game-store-listing/SKILL.md) | Show which staged fields and covers a creator would lose before undo. | [Results](evaluations/game-store-listing.json) |
| [publish-to-remix](publishing/publish-to-remix/SKILL.md) | Identify the exact uploaded version and avoid replacing it with a new build. | [Results](evaluations/publish-to-remix.json) |
| [game-leaderboards](growth/game-leaderboards/SKILL.md) | Preserve lap times and prevent a retry from recording a second result. | [Results](evaluations/game-leaderboards.json) |

## Install

Use the skill that matches your task. List the available skills or install one from your game project.

```sh
npx skills add farworld-labs/remix-skills --list
npx skills add farworld-labs/remix-skills --skill character-rigging
```

> Use $character-rigging to fit my standing character. Preserve the original mesh. Show the guard, high kick and backflip in the game. Check both wrists and the supporting foot.

The [3D walkthrough](development/character-rigging/references/workflow.md) covers preparation and testing. [Automatic fitting](development/character-rigging/references/fighter.md) works best with visible gaps between limbs in a symmetric A pose.

Connecting to Remix, inviting players, spending credits and publishing each require permission. Public game discovery tools cannot edit or publish games.

## Reference guides

These topics are still available to read. Their comparisons were inconclusive, showed drawbacks or need player review. The folders retain their examples. They no longer appear in a fresh install. Existing local copies stay in place.

- [core-game-loop](game-design/core-game-loop/GUIDE.md) — A short trace improved the fishing task after longer recipes repeatedly failed to start the first round. The courier task still trailed unaided code, and one salvage program had invalid syntax. Scripted policies cannot establish replay value.
- [game-art](game-design/game-art/GUIDE.md) — The robot task gained five checks over unaided code. The rooftop task lost ground against the previous guide. Two later rooftop programs failed to render. Manual inspection also caught a robot with detached legs and a bird with a detached head. Contrast and pose checks cannot establish visual appeal.
- [game-feel](game-design/game-feel/GUIDE.md) — All three revised runs of the moving-platform game passed every check. The unaided agent already passed 33 of 36, leaving a gain below ten percentage points.
- [difficulty-balancing](game-design/difficulty-balancing/GUIDE.md) — Tracking resources fixed some routing mistakes. One run still misjudged a warning that appeared early. The gain was small and these checks cannot measure perceived difficulty.
- [game-onboarding](game-design/game-onboarding/GUIDE.md) — Separating durable progress from active gestures helped on both puzzles. Some runs still missed a cue or spoiled a second exercise. We need blinded observation of new players.
- [game-performance](development/game-performance/GUIDE.md) — All three conditions passed both workloads. Counting collision checks gives no evidence of smoother frames on a device.
- [multiplayer-rooms](multiplayer/multiplayer-rooms/GUIDE.md) — All three conditions passed both room simulations. No advantage was measured. A live server and unreliable network may expose different failures.
- [multiplayer-testing](multiplayer/multiplayer-testing/GUIDE.md) — The suite checks both arrival orders, resolves a pending action during a disconnect and checks both scores before a retry. Two lighthouse suites and one rescue suite threw errors instead of returning the requested boolean. These runs received no credit for detecting the faults. These are in-memory matches. Network timing remains untested.
- [game-playtesting](publishing/game-playtesting/GUIDE.md) — Separating a committed attempt from a reward helped on flick and rhythm games. Two flick tests still missed stuck input after cancellation. Everyone passed the new curling task.

<details>
<summary>Coming from an older listing?</summary>

The 22 names below no longer install from this repository. Use `npx skills add farworld-labs/remix-skills --list` to check the current catalog. Choose by task before replacing an older skill. Keep any local edits and review existing agent instructions for references to the old name.

| Older names | Where to start today |
| --- | --- |
| `remix-agent-publish`, `remix-upload-game`, `remix-submission-rules` | [Publish to Remix](publishing/publish-to-remix/SKILL.md) covers cloud builds and owner-approved releases. Check the [store listing](publishing/game-store-listing/SKILL.md) separately. |
| `remix-multiplayer` | For realtime games, start with [rooms](multiplayer/multiplayer-rooms/GUIDE.md) and [two-player tests](multiplayer/multiplayer-testing/GUIDE.md). For turn-based games, check the current SDK documentation first. |
| `remix-game-best-practices`, `phaser-2d-arcade`, `threejs-lite` | Use [game feel](game-design/game-feel/GUIDE.md), [mobile controls](development/mobile-controls/SKILL.md) and [performance](development/game-performance/GUIDE.md) with your existing engine. The collection has no engine starter templates. |
| `remix-open-game`, `remix-game-creation` | [Playtesting](publishing/game-playtesting/GUIDE.md) covers verification. For project setup, check the installed creator CLI with `remix --help`. |
| `remix-cli`, `remix-api-auth`, `remix-api-key-auth`, `remix-mcp-quickstart` | Use `remix --help` for the owner CLI or `remix-client --help` for assigned agents. Keep owner credentials private. |
| `remix-api-reference`, `remix-rest-snippets`, `remix-glossary`, `remix-game-sdk`, `remix-save-game` | Start with `remix-client docs` for current SDK guidance. The collection has no REST reference or authentication scripts. |
| `remix-add-image`, `remix-add-sprite`, `remix-upload-asset`, `remix-shop-items` | Check `remix asset-status --help` for generated assets and `remix shop --help` for the catalog. [Store listing](publishing/game-store-listing/SKILL.md) covers the public page only. |

</details>

## Run the examples

With Node.js 22 or newer, run `node scripts/check.mjs` from this folder. The checks compare the skills.sh categories and discovery paths with the skill folders. They exercise touch routing, clock selection, rooftop collisions, camera timing, obstacle reachability, reconnects and competing pickups offline. They also verify links and references to creator tools against the bundled snapshot.

## Contributing

Start with a concrete player problem or creator error. Add a guide first. Follow the [comparison protocol](evaluations/README.md) before making it installable. Add each installable name once to [skills.sh.json](skills.sh.json) under the matching category and include its folder in paths. Run `node scripts/check.mjs` before sharing a change.

Remix maintains these skills. To refresh creator tool references, maintainers can supply a reviewed contract export to `node scripts/check.mjs --compare /path/to/creator-tools.json`. Review changed commands, authorization and inputs before passing `--update` in place of `--compare`. The snapshot includes the relevant workflows, authorization modes, command names and tool fingerprints.

## License

[MIT](LICENSE)
