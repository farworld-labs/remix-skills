# Game development skills by Remix

Teach your coding agent how to draw a memorable world, make a jump feel fair, reproduce a multiplayer bug or check which version players can actually play.

Each folder is a standalone agent skill. Most work with your existing engine and require no account. Skills that use Remix label those steps explicitly. Connecting an account, inviting players, spending credits and publishing each require the creator’s permission.

## Install

From your game project, browse the skills and choose which to install.

```sh
npx skills add farworld-labs/remix-skills
```

To start with just the game feel skill, run this instead.

```sh
npx skills add farworld-labs/remix-skills --skill game-feel
```

Use `--list` to preview the available skills without installing them. You can also clone this repository and point your agent directly at any SKILL.md. Keep the examples beside it.

## Try it

Start a new conversation with the game feel skill installed.

> Use $game-feel. Players miss jumps just after leaving a ledge. Trace the input and landing rules. Test the smallest change at 30, 60 and 120 Hz. Keep the current engine and show me how you ruled out double jumps.

For a visual pass, install `game-art` and try this request.

> Use $game-art to make my game feel like a miniature world built from painted tin. Keep the controls and physics unchanged. Show the same moment before and after at phone size.

For a 3D character, try `npx skills add farworld-labs/remix-skills --skill character-rigging`.

> Use $character-rigging. Turn my character reference into a playable 3D fighter. Ask before paid jobs. Check the model, add a kick and a backflip, then show the real game responding to touch and keyboard. Verify the kick extends, the flip goes upside down and the feet land.

The [3D walkthrough](development/character-rigging/references/workflow.md) includes model preparation, a Three.js controller and browser tests. For a single-mesh or segmented humanoid in a symmetric A pose, [automatic fitting](development/character-rigging/references/fighter.md) estimates joints and weights directly from the model. The controller and browser check also work with existing rigs.

If you use [Remix](https://remix.gg), the testing, multiplayer and publishing skills include commands for the creator CLI and authenticated creator MCP. The public game discovery tools cannot edit or publish games.

## Choose a skill

| When you notice | Try |
| --- | --- |
| The prototype runs but players have no reason to replay | [Core game loop](game-design/core-game-loop/SKILL.md) |
| The game plays well but still looks like a prototype | [Game art](game-design/game-art/SKILL.md) |
| The camera drifts or jumps feel late | [Game feel](game-design/game-feel/SKILL.md) |
| A procedural level sometimes has no solution | [Difficulty balancing](game-design/difficulty-balancing/SKILL.md) |
| Players leave before discovering the main mechanic | [Onboarding](game-design/game-onboarding/SKILL.md) |
| A 3D character needs a skeleton or new moves | [Character rigging](development/character-rigging/SKILL.md) |
| A second finger interrupts movement | [Mobile controls](development/mobile-controls/SKILL.md) |
| The frame rate looks fine on average but play stutters | [Performance](development/game-performance/SKILL.md) |
| Friends need a shared match with reconnects | [Multiplayer rooms](multiplayer/multiplayer-rooms/SKILL.md) |
| Two players see different outcomes | [Multiplayer testing](multiplayer/multiplayer-testing/SKILL.md) |
| A fix needs a reproducible playthrough | [Game playtesting](publishing/game-playtesting/SKILL.md) |
| A faster lap gets a worse rank | [Leaderboards](growth/game-leaderboards/SKILL.md) |
| Your store page doesn't show what makes a round fun | [Store listing](publishing/game-store-listing/SKILL.md) |
| You want to release an existing draft or verify a launch | [Publish to Remix](publishing/publish-to-remix/SKILL.md) |

<details>
<summary>Coming from an older listing?</summary>

The 22 names below no longer install from this repository. Use `npx skills add farworld-labs/remix-skills --list` to check the current catalog. Choose by task before replacing an older skill. Keep any local edits and review existing agent instructions for references to the old name.

| Older names | Where to start today |
| --- | --- |
| `remix-agent-publish`, `remix-upload-game`, `remix-submission-rules` | [Publish to Remix](publishing/publish-to-remix/SKILL.md) covers cloud builds and owner-approved releases. Check the [store listing](publishing/game-store-listing/SKILL.md) separately. |
| `remix-multiplayer` | For realtime games, start with [rooms](multiplayer/multiplayer-rooms/SKILL.md) and [two-player tests](multiplayer/multiplayer-testing/SKILL.md). For turn-based games, check the current SDK documentation first. |
| `remix-game-best-practices`, `phaser-2d-arcade`, `threejs-lite` | Use [game feel](game-design/game-feel/SKILL.md), [mobile controls](development/mobile-controls/SKILL.md) and [performance](development/game-performance/SKILL.md) with your existing engine. The collection has no engine starter templates. |
| `remix-open-game`, `remix-game-creation` | [Playtesting](publishing/game-playtesting/SKILL.md) covers verification. For project setup, check the installed creator CLI with `remix --help`. |
| `remix-cli`, `remix-api-auth`, `remix-api-key-auth`, `remix-mcp-quickstart` | Use `remix --help` for the owner CLI or `remix-client --help` for assigned agents. Keep owner credentials private. |
| `remix-api-reference`, `remix-rest-snippets`, `remix-glossary`, `remix-game-sdk`, `remix-save-game` | Start with `remix-client docs` for current SDK guidance. The collection has no REST reference or authentication scripts. |
| `remix-add-image`, `remix-add-sprite`, `remix-upload-asset`, `remix-shop-items` | Check `remix asset-status --help` for generated assets and `remix shop --help` for the catalog. [Store listing](publishing/game-store-listing/SKILL.md) covers the public page only. |

</details>

## Run the examples

With Node.js 22 or newer, run `node scripts/check.mjs` from this folder. The checks compare the skills.sh categories and discovery paths with the skill folders. They exercise touch routing, clock selection, rooftop collisions, camera timing, obstacle reachability, reconnects and competing pickups offline. They also verify links and references to creator tools against the bundled snapshot.

## Contributing

Pick a concrete player symptom. Include a minimal reproduction, a measurable outcome and one tricky failure case. Keep optional services clearly labeled. Avoid machine paths, real player data and credentials.

Before launching a new skill, [compare it with an unaided run](evaluations/README.md) on the same task and record both outcomes. The repository check requires paired evidence, including tradeoffs.

For each new skill, link its `SKILL.md` in the table above and list its name once in [skills.sh.json](skills.sh.json). Match the group title to the folder. For example, `game-design/game-feel/SKILL.md` belongs in **Game Design** and needs `./game-design` in `paths`. Reserve **Retired names** for listings without an installable skill. Run `node scripts/check.mjs` before submitting.

Remix maintains these skills. To refresh creator tool references, maintainers can supply a reviewed contract export to `node scripts/check.mjs --compare /path/to/creator-tools.json`. Review changed commands, authorization and inputs before passing `--update` in place of `--compare`. The snapshot includes the relevant workflows, authorization modes, command names and tool fingerprints.

## License

[MIT](LICENSE)
