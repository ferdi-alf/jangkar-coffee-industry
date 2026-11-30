---
name: mobile-state-continuity
type: reference
scope: global
version: 0.1.0
status: draft
description: Which state a mobile screen keeps when the user leaves and comes back - four kinds of state (navigation, transient UI, screen data, durable user data), three levels of restoration (still in the stack, recreated, process killed), saving identifiers instead of objects, refreshing stale data, and what is fine to lose.
depends_on: []
stacks: []
verification: "For a list, a story viewer, and a long form, a weaker model states per state item whether it survives back, recreation, and process death, and stores ids and positions rather than API responses"
---

# State continuity

Not every screen keeps everything. Keep what the user needs to continue their task; drop what is cheap to rebuild or would be wrong to restore.

## Four kinds of state

| Kind | Examples | Keep |
| --- | --- | --- |
| Navigation | Current route, ids of the open items, where the flow started | As long as the flow needs it, so back and restoration land correctly |
| Transient UI | Scroll offset, selected tab, expanded section, story segment, video position | When coming back is part of the UX (lists, viewers); not after the user finishes the flow |
| Screen data | Query results, item detail, images | Reuse the cache while it is fresh; refetch when stale or after a mutation; never treat it as the source of truth |
| Durable user data | Drafts, a long form, offline records waiting to sync | Persist locally so a crash or process death does not lose work |

## Three levels of restoration

1. **Still in the stack.** The user pushed a screen and came back. State lives in the screen's state holder (ViewModel) or the router keeps the screen alive; nothing is persisted. This is the common case and must always work.
2. **Recreated.** Rotation, theme or locale change, window resize, or the OS recreating the activity. Use the platform's restoration (Flutter restoration ids, Android saved state, SwiftUI scene storage) for navigation and small UI values.
3. **Process killed.** The OS ended the app in the background. Restore navigation and durable user data from storage; refetch screen data. Never assume memory survived.

Do not add persistence to hide a state holder that is recreated too often; fix the ownership instead.

## Rules

- **Identifiers and positions, not payloads.** Save `itemId`, `filter`, `page`, `scrollOffset`; load data again through the repository.
- **Filters and sort survive actions.** Opening a detail, a sheet, or a dialog, and creating, editing, or deleting an item, never reset a list (the same rule as the web workbench, `references/frontend/navigation-and-loading.md`, rule 8). After a delete, the list refreshes in place.
- **Stale is a decision.** Each cached screen states when data is stale (time, a mutation, pull to refresh, coming back to the foreground) and refreshes without blanking what is shown.
- **What may be lost.** Animation progress, hover-like highlights, temporary toasts, and data the user cannot act on again. Losing them is fine; restoring a half-played animation is worse.
- **Sensitive state is not persisted** in plain storage: tokens go to secure storage, and personal data in drafts follows the project's privacy rules.
- **Logout clears** caches, drafts tied to the account, and restored navigation.

## Writing it down

For a screen with non-trivial state, the feature spec lists each state item with its kind and the levels it survives:

| State | Kind | Back | Recreated | Process killed |
| --- | --- | --- | --- | --- |
| Filter and page | Transient UI | Kept | Kept | Reset to default |
| Draft message | Durable | Kept | Kept | Kept (local storage) |
| Item detail | Screen data | Cached | Refetched if stale | Refetched |
