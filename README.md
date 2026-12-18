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

- [core-game-loop](game-design/core-game-loop/GUIDE.md) — Restart and duplicate handling remain unreliable. A scripted policy cannot establish replay value.
- [game-art](game-design/game-art/GUIDE.md) — Pixel checks cover foot position, contrast and temporal stability. They cannot tell us which world players prefer. No blinded playtest.
- [game-feel](game-design/game-feel/GUIDE.md) — All three complete runner tests fixed one missed-edge case. The overall gain was small. The earlier full-game demo also found a late jump benefit on one build.
- [difficulty-balancing](game-design/difficulty-balancing/GUIDE.md) — The four-lane task exposed an extra argument in the unaided code. On a fresh five-track game the advantage disappeared and one assisted run misread two early cues.
- [game-onboarding](game-design/game-onboarding/GUIDE.md) — Mixed tutorial and recovery behavior. We have no evidence of player comprehension.
- [game-performance](development/game-performance/GUIDE.md) — Both sides passed every check. Property reads are a work proxy. No measured speedup on a device.
- [multiplayer-rooms](multiplayer/multiplayer-rooms/GUIDE.md) — Both sides passed the same simulated transport cases. No demonstrated improvement in a hosted match.
- [multiplayer-testing](multiplayer/multiplayer-testing/GUIDE.md) — Scored against an in-memory room. A false alarm on the reference game voids all fault detections. No hosted network test.
- [game-playtesting](publishing/game-playtesting/GUIDE.md) — The reference is a deterministic flick-game simulation. A false alarm voids all fault detections. No physical phone test.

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
