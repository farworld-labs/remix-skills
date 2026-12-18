# Does the skill help?

We compare the same request with and without the skill. A win means a better result on that task. It says nothing about how often people will return to a game. The three Remix workflow tests measure errors a creator could avoid. They make no claim about player enjoyment.

## Nine guides retested

Each cell shows **unaided → previous guide → revised guide**, followed by the number of possible passes across three runs. Compare within a cell. Different tasks use different numbers of checks. The last populated score in a row is the primary screen for the revision. The installation requirements below are unchanged.

On the first new brief for each guide, seven revisions outscored the previous text and two tied it. Against unaided code, six scored higher, two tied and one scored lower. None met every requirement for installation. Onboarding was the strongest candidate across both puzzles. We still need to watch new players attempt the second puzzle without prompting. Multiplayer testing was sensitive to the exact return contract. Throwing an exception on a faulty game fails a request for a boolean result.

| Topic | Original | New | Follow-up | Alternate | Transfer | Rescue | Format |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [multiplayer-testing](multiplayer-testing.json) | 0 → 8 → 24 / 24 | 8 → 1 → 25 / 27 | 2 → 0 → 27 / 27 | 1 → 0 → 11 / 27 | 7 → 0 → 27 / 27 | 18 → 15 → 19 / 27 | Guide |
| [game-onboarding](game-onboarding.json) | 20 → 23 → 31 / 33 | 14 → 19 → 30 / 33 | — | — | — | — | Guide |
| [game-playtesting](game-playtesting.json) | 15 → 12 → 22 / 24 | 34 → 12 → 36 / 36 | 33 → 33 → 33 / 33 | — | — | — | Guide |
| [core-game-loop](core-game-loop.json) | 12 → 16 → 20 / 24 | 23 → 14 → 22 / 27 | 12 → 13 → 14 / 27 | 11 → 17 → 9 / 27 | 19 → 20 → 22 / 27 | — | Guide |
| [game-art](game-art.json) | 10 → 12 → 10 / 18 | 6 → 5 → 11 / 18 | 12 → 10 → 10 / 18 | — | 8 → 12 → 10 / 18 | — | Guide |
| [game-feel](game-feel.json) | 60 → 63 → 63 / 63 | 33 → 34 → 36 / 36 | — | — | — | — | Guide |
| [difficulty-balancing](difficulty-balancing.json) | 159 → 157 → 159 / 159 | 36 → 37 → 38 / 39 | — | — | — | — | Guide |
| [game-performance](game-performance.json) | 24 → 24 → 24 / 24 | 36 → 36 → 36 / 36 | — | — | — | — | Guide |
| [multiplayer-rooms](multiplayer-rooms.json) | 30 → 30 → 30 / 30 | 39 → 39 → 39 / 39 | — | — | — | — | Guide |

- **Original** replays the 54 previously scored programs and adds three independent attempts per revised entry. We verified the original program hashes and individual failures against [the earlier records](https://github.com/farworld-labs/remix-skills/tree/6e3137fec8e1fa91995d3bd4c8f9e6680f1e577f/evaluations).
- **New** uses three fresh attempts per condition on each of nine different briefs. They cover [moving platforms, boosts, fast collisions, interrupted tutorials, room state, robot art, delivery decisions and two fault detection suites](probes/probes.js).
- **Further tasks** include [a mountain goat, a mining trip, curling and flag capture](probes/third.js), [a salvage dive and a lighthouse](probes/last-probes.js), [a bird courier, a zero-based trek and a relay](probes/blind.js), and [a cooperative rescue](probes/extra.js). These reuse some mechanics and checks. A new theme alone gives limited evidence of transfer.
- **Revisions** are exploratory. We compared each rewrite against the same controls on a given task. A is the first rewrite, B adds worked cases, C shortens the loop and room recipes, D revises pose, indexing and function guidance, E uses a short loop trace and F distinguishes a test entry point from its factory. The records keep all attempts in `runs`, including unsuccessful alternatives. The selected text is identified by `selectedRevision` and SHA-256. The full directory fingerprint covers examples as well.
- **Scoring** uses the code protocol below. Each task specifies the same output budget for all three conditions. A complete HTML response for art can run if it exposes the requested functions. We pause its animation loop and call the drawing functions at fixed times. Programs with syntax errors or missing entry points earn zero. Rejecting the clean game voids all fault detections. For testing guides we also check that the revised suites accept every clean fixture across briefs. A revision that falls behind the prior guide on either of the first two briefs stays a guide.
- **Limits** include one model, three attempts per condition and several iterations informed by earlier failures. These are descriptive results. There was no blinded player study. A disconnected limb can pass checks for stride, size and contrast. All game checks ran offline without player accounts or production games.

## Original screen before revisions

The table below preserves the earlier results and publication decisions. The links go to the latest records. See the [archived records](https://github.com/farworld-labs/remix-skills/tree/6e3137fec8e1fa91995d3bd4c8f9e6680f1e577f/evaluations) for the full original evidence.

| Comparison | Unaided | With skill | Wins | Format |
| --- | ---: | ---: | ---: | --- |
| [core-game-loop](core-game-loop.json) | 12/24 | 16/24 | 2/3 | Guide |
| [game-art](game-art.json) | 10/18 | 12/18 | 2/3 | Guide |
| [game-feel](game-feel.json) | 60/63 | 63/63 | 3/3 | Guide |
| [difficulty-balancing](difficulty-balancing.json) | 159/159 | 157/159 | 0/3 | Guide |
| [game-onboarding](game-onboarding.json) | 20/33 | 23/33 | 2/3 | Guide |
| [character-rigging](character-rigging.json) | 5,630 stretched | 962 stretched | 3/3 | Skill |
| [mobile-controls](mobile-controls.json) | 27/36 | 33/36 | 3/3 | Skill |
| [game-performance](game-performance.json) | 24/24 | 24/24 | 0/3 | Guide |
| [multiplayer-rooms](multiplayer-rooms.json) | 30/30 | 30/30 | 0/3 | Guide |
| [multiplayer-testing](multiplayer-testing.json) | 0/24 | 8/24 | 1/3 | Guide |
| [game-playtesting](game-playtesting.json) | 15/24 | 12/24 | 2/3 | Guide |
| [game-store-listing](game-store-listing.json) | 21/45 | 45/45 | 3/3 | Skill |
| [publish-to-remix](publish-to-remix.json) | 22/33 | 33/33 | 3/3 | Skill |
| [game-leaderboards](game-leaderboards.json) | 6/27 | 27/27 | 3/3 | Skill |

For code tasks, higher is better. Counts are passed checks summed over three pairs. The 3D row counts unique edges stretched beyond twice their original length across three meshes, so lower is better. Read the linked results before drawing conclusions. A guide can still be useful in a particular case.

## How we tested

- **Code.** Three pairs per brief on Claude Sonnet 4.6 through Anthropic via OpenRouter, temperature 0.7, reasoning off. Each request started fresh. Within a pair the only change was appending the complete skill entry point to the system message. The model had no tools or examples beyond the message. This measures instructions in context. It does not measure installation, automatic discovery or an agent reading bundled files.
- **Replay.** We stripped outer code fences, kept the first programs and ran each in an offline Chromium page. See [scenario checks](probes/scenarios.js) and [integration checks](probes/integration.js). A program that could not run received no passes. The testing tasks used a clean implementation and seven faulty variants each. Rejecting the clean version forfeited all credit. We used simulated events and SDK responses. No real account, publication, purchase or networked room was involved.
- **Revisions to the test.** The first code budget was 3,200 output tokens, or 7,200 for art. Where a pair ran out, the whole task was repeated at 8,000 or 16,000 for art. Early attempts remain under initial. We clarified the timing and fishing rules for both sides at 6,000 tokens. We excluded a malformed listing fixture that omitted trailer platform names and used the actual field names on both sides. Landing checks accept a boolean or a numeric crossing time. Rejecting an inconsistent seat claim and crediting the authenticated seat both protect the other player.
- **Gameplay follow-ups.** The mobile, runner and course tasks added a second brief at 5,200 tokens after the first screen. Those broader integrations are primary. The shorter tasks remain under secondary. The mobile replay dispatches pointer and touch events and allows a small steering dead zone. These were exploratory follow-ups. No physical device or player study was involved.
- **Fighters.** Three Tripo meshes share one pair of independent agent sessions. We separately ran the revised public fitter on the same raw files. The result records both the initial failures and the repair. The revised rerun is a regression check. For earlier comparisons see the [procedural fighter](character-rigging-procedural.json) and [segmented fighter](character-rigging-segmented.json).

The records identify extracted programs by SHA-256. The programs are not executed in CI. The score counts equally weighted probes, some highly correlated. Results from three pairs of one prompt are screening evidence, not statistical estimates. The repository check validates the records and installed files. Reviewers must inspect outputs and verify the claims.

## Publication rule

1. Define a player-visible improvement or a specific creator failure prevented. Choose a representative new task and decide the outcome, acceptable tradeoffs and critical failure cases before comparing. Keep the creator's engine, permissions, costs and intended scope intact.
2. Use independent runs with identical inputs, model, settings and budget. Give only one side the skill. Save raw outputs, attempts, checks and limitations. Use offline fixtures for sensitive workflows. Never duplicate a live action to run a comparison.
3. Record at least three pairs in `evaluations/<name>.json`. Use a unique trial ID, paired artifact hashes, failed check names and generation costs. See [mobile controls](mobile-controls.json). The skill has to win at least two thirds of pairs, gain at least ten percentage points overall, pass at least 90% of checks and fail no critical check. Listing, release and ranking operations require every check. Art, onboarding and replay value also need blinded player evidence. Numeric proxies alone cannot establish those claims.
4. For fighter mesh regressions, require at least 10% fewer severely stretched edges overall, under or equal to 1% affected, improvement on at least two thirds of models, preserved geometry, textures, inversion and recovery, and at most 1 mm of drift and floor penetration. We set these tolerances after the original trial to protect future work.
5. Keep unsuccessful evidence. Leave the entry as `GUIDE.md` until it earns installation. Revise based on a real failure and rerun on a fresh task before claiming the revision helped. Record a narrow benefit and the regression risk. Never claim human preference from a scripted test.
6. For installation rename the entry to `SKILL.md`, include the new comparison and update the catalog. The release check binds evidence to the whole skill directory. To compute its fingerprint, run the following from the repository root with the target path.

```sh
node --input-type=module -e "import { fingerprint } from './scripts/benefit.mjs'; console.log(fingerprint(process.argv[1]))" development/mobile-controls
node scripts/check.mjs
```
