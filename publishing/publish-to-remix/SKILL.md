---
name: publish-to-remix
description: Inspect what is live on Remix, prepare a cloud build, or request owner approval for a specific first launch or update. Use when Remix is the creator’s chosen publishing destination.
---

# Release the intended version on Remix

Identify the game and the exact requested outcome. A status question only needs a read. A private playtest or draft upload grants no permission to publish. Use an authenticated creator tool for a game the creator owns or has assigned. Public discovery tools cannot approve a launch.

## Read before writing

| Purpose | Owner CLI | Assigned agent CLI | Creator MCP with address |
| --- | --- | --- | --- |
| Live version and candidate | `remix release-status --game <id> --json` | `remix-client release-status @owner/game` | `remix_release_status` |
| Save, receipt and build review | `remix cloud-status --game <id> --json` | `remix-client cloud-status @owner/game` | `remix_cloud_status` |
| Listing and staged media | `remix listing --game <id> --json` | `remix-client listing @owner/game` | `remix_listing` |

Record `isLive`, `liveVersionId`, `draft.versionId`, `draft.revision` and the intended platforms. Stop if the requested version is already live. If the requested draft is missing or another draft replaced it, report the mismatch. A game that was previously live and is now offline cannot use this launch path. Never substitute the newest version silently.

**For an existing upload**, skip the upload step. Avoid `remix publish --launch` here because it builds and uploads a new version.

**Only for a requested upload or build review**, inspect cloud status for the next action. For an earlier save, include the full commit on both status and request, then confirm `selection.commit`. Use the cloud revision with `remix request-build --game <id> --revision <hash>` or `remix_request_build` with `address`, `revision` and any selected `commit`. Explain that uploading syncs leaderboards and achievements and can disable missing achievements. The owner reviews the upload and platforms. Recheck status, receipt, upload warnings and security review. Then read release status again.

## Request release only when asked

1. Require `draft.securityApproved` for the selected platforms and a current matching source. For a tree stamp check `draft.matchedCommit`. If a source commit is present it must agree. For the owner CLI, check a fresh unscripted game preview with `remix verify --game <id>`. Require the intended `verifiedCommit` and no build or console errors. A scripted or uploaded frame cannot establish that match. Stop for a missing match, failed verification or pending review.
2. Show the exact game, current and proposed version IDs, platforms, listing and pending shop items. Publishing activates **all** pending items. Include each price or tier. If `draft.firstLaunch` is true, make public visibility and possible follower notifications explicit.
3. Use `remix release --game <id> --version <versionId> --revision <revision>` with the release revision, or `remix-client request-release @owner/game <versionId>`. In creator MCP call `remix_request_release` with `address` and `versionId`. The agent path verifies the preview as part of the request. Share only the returned private approval link with the owner. The signed-in owner confirms the exact release and shop activation. Never request credentials or approve on their behalf.
4. If access is revoked, the target changes or review holds the release, stop. Explain the state. If the target changed, tell the owner to leave the old link unused. Never claim a pending request was cancelled without confirmation. A new target needs fresh authorization.

## Verify what players got

After confirmation or a lost response, read release status again before considering a retry. Report success only when `isLive` is true and `liveVersionId` equals the requested ID. For example, if 18 was requested and 17 is still live, say “17 is live. I couldn’t confirm 18.” Report a hold only if the service identifies one. Avoid duplicate requests.

Check pending items through `remix_shop` or `remix shop --game <id>` after release. Trailers may still be under review. Keep review links private and omit them from public release notes.
