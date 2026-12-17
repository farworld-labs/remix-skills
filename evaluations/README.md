# Test each new skill against an unaided run

Before launch, add `evaluations/<skill-name>.json`. See the [single-mesh](character-rigging.json) and [segmented](character-rigging-segmented.json) fighter comparisons. Record mixed results and losses. A failed baseline is never a requirement.

1. Pick a representative creator request and an input the skill has not been tuned on. Decide what counts as useful before running. Choose at least one quality or correctness measure and one cost or failure measure. Use offline fixtures for sensitive workflows. Never spend twice, publish, contact players or change live data for a comparison.
2. Give two fresh sessions the same task, input bytes, model, settings, available dependencies and time limit. Keep the runs in separate folders. The control must have no access to the skill, its helpers, its examples or the other output. Give only the treatment the candidate skill. Let both sessions work and verify independently. Keep all attempts, including timeouts and repairs.
3. Use the same evaluator on both final outputs. For visual comparisons match camera, inputs and playback speed or disclose any timing normalization. Compare without labels when using human ratings. Keep source and results together. Use safe input identifiers or hashes and remove personal details, credentials and machine paths.
4. Report the shared prompt, setup, evidence, observed measures, regressions and limitations. Give an honest verdict. If it did not help, revise it and rerun on fresh input before claiming improvement. Separate debugging runs from held-out trials. Repeat across varied cases and seeds before making broad claims.

Run `node scripts/check.mjs`. It checks that the comparison is recorded and has both sides for every measure. It cannot verify the truth of reported results. The pre-existing skills without comparisons are listed in [the backlog](backlog.json). Remove entries as evidence lands. Do not add new exclusions.
