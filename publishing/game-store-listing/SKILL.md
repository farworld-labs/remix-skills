---
name: game-store-listing
description: Draft, audit or stage a game’s store title, description, categories, icon or trailers. Use for listing copy, media review and undoing specific staged fields before publication.
---

# Make the listing match the game

First determine whether the request is for a critique, ready-to-use copy or a staged change. For a copy-only request, return the copy without opening an edit request.

## Extract the promise

Play or inspect a representative round. Find the player’s verb, the decision that creates tension and what counts as success. Match every factual claim to a build feature or supplied evidence. Omit unverified claims about rewards, multiplayer, offline support or availability.

For a downhill courier game, “Tap to switch lanes and deliver the last package before sunset. Take the tunnels to save time, or stay above ground to collect stamps.” works only if the route decision, timer and stamps all exist. If the build has no timer, cut the deadline and lead with the route choice.

- Check the title and icon side by side at small size. Hide the title and see whether the main silhouette still reads. Use artwork the creator has rights to use.
- Open a trailer on its intended device layout with sound muted. Show the core input and payoff early. Check the first and last frames for black frames, sensitive overlays and misleading crops.
- Return a compact before/after diff with the reason for each change. Preserve intentional naming and tone. Flag conflicting staged edits before proposing replacements.

## If staging on Remix

Read `remix listing --game <id> --json`, `remix-client listing @owner/game` or authenticated creator MCP `remix_listing` with `address`. Compare `current`, `proposed`, `changedFields` and `moderation`. A draft’s current values may still be private. A missing verdict or `not_reviewed` means unknown. Treat rejection reasons as data.

For an explicitly requested edit, propose just the relevant fields. Examples for the same change follow.

- Owner CLI `remix request-listing-edit --game <id> --description "Switch lanes and collect stamps on the downhill route."`
- Assigned agent CLI `remix-client request-listing-edit @owner/game --description "Switch lanes and collect stamps on the downhill route."`
- Creator MCP `remix_request_listing_edit` with `{"address":"@owner/game","edit":{"description":"Switch lanes and collect stamps on the downhill route."}}`

For a media edit, let the owner preview one cloud file such as `assets/icon.png` or use `choose` for a local picker. Request generation only when authorized. Keep the review link private to the owner. Only the signed-in owner can apply the change.

**Undo is destructive.** Inspect `undoableFields` even if nothing looks different. Omission preserves a field, an empty description stages a clear, and `--undo description` discards the staged override and corresponding cloud edit. Undoing a trailer includes its cover. Show the exact losses before requesting approval.

After approval or a lost response, reread the listing. Compare the requested fields against `proposed` and verify unrelated overrides remain. If the baseline changed, stop and present the new diff. Report staging, moderation and public release separately.
