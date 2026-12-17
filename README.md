# Game development skills by Remix

Teach your coding agent how to make a jump feel fair, reproduce a multiplayer bug or check which version players can actually play.

Each folder is a standalone agent skill. Most work with your existing engine and require no account. Skills that use Remix label those steps explicitly. Connecting an account, inviting players, spending credits and publishing each require the creator’s permission.

## Install

From your game project, browse all 12 skills and choose which to install.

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

If you use [Remix](https://remix.gg), the testing, multiplayer and publishing skills include commands for the creator CLI and authenticated creator MCP. The public game discovery tools cannot edit or publish games.

## Choose a skill

| When you notice | Try |
| --- | --- |
| The prototype runs but players have no reason to replay | [Core game loop](game-design/core-game-loop/SKILL.md) |
| The camera drifts or jumps feel late | [Game feel](game-design/game-feel/SKILL.md) |
| A procedural level sometimes has no solution | [Difficulty balancing](game-design/difficulty-balancing/SKILL.md) |
| Players leave before discovering the main mechanic | [Onboarding](game-design/game-onboarding/SKILL.md) |
| A second finger interrupts movement | [Mobile controls](development/mobile-controls/SKILL.md) |
| The frame rate looks fine on average but play stutters | [Performance](development/game-performance/SKILL.md) |
| Friends need a shared match with reconnects | [Multiplayer rooms](multiplayer/multiplayer-rooms/SKILL.md) |
| Two players see different outcomes | [Multiplayer testing](multiplayer/multiplayer-testing/SKILL.md) |
| A fix needs a reproducible playthrough | [Game playtesting](publishing/game-playtesting/SKILL.md) |
| A faster lap gets a worse rank | [Leaderboards](growth/game-leaderboards/SKILL.md) |
| Your store page doesn't show what makes a round fun | [Store listing](publishing/game-store-listing/SKILL.md) |
| You want to release an existing draft or verify a launch | [Publish to Remix](publishing/publish-to-remix/SKILL.md) |

## Run the examples

With Node.js 22 or newer, run `node scripts/check.mjs` from this folder. The checks exercise camera timing, obstacle reachability, reconnects and competing pickups offline. They also verify links and references to creator tools against the bundled snapshot.

## Contributing

Pick a concrete player symptom. Include a minimal reproduction, a measurable outcome and one tricky failure case. Keep optional services clearly labeled. Avoid machine paths, real player data and credentials. Run the checks before submitting.

Remix maintains these skills. To refresh creator tool references, maintainers can supply a reviewed contract export to `node scripts/check.mjs --compare /path/to/creator-tools.json`. Review changed commands, authorization and inputs before passing `--update` in place of `--compare`. The snapshot includes the relevant workflows, authorization modes, command names and tool fingerprints.

## License

[MIT](LICENSE)
