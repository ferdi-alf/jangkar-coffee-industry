---
name: mobile-navigation
type: reference
scope: global
version: 0.1.1
status: draft
description: Back behavior in mobile apps decided per kind of flow - nested push, overlays, tabs with their own stacks, deep links and notifications with a defined fallback, finished or reset flows, unsaved input - plus swipe viewers that keep an index instead of routes, system back gestures, and when a flow needs a written navigation contract.
depends_on: [mobile-state-continuity, navigation-contract]
stacks: []
verification: "For a nested flow (feed, story, reposted post, reels), a weaker model writes a contract where back returns to the exact story the user came from, swiping reels adds no routes, a deep link has a fallback, and a finished checkout cannot be reached with back"
---

# Navigation and back

On mobile, back is a promise: it returns the user to where they were, as they left it. What "where they were" means depends on how the current screen was entered, so the back policy is chosen per kind of flow, never one rule for the whole app.

## Kinds of flow

| Flow | Example | Back does |
| --- | --- | --- |
| Nested push | Feed, then a story, then a reposted post, then reels | Pops the top screen; the screen below continues from its saved context (`mobile-state-continuity`) |
| Overlay | Bottom sheet, dialog, menu, date picker, filter sheet | Closes the overlay first; the screen under it keeps its data and input |
| Tabs | Home, Search, Profile in a bottom bar | Each tab keeps its own stack; back pops inside the current tab; at a tab root, back goes to the start tab, then leaves the app (Android) |
| Deep link or notification | A push notification opens an order detail | The origin is not in the stack. Back goes to the fallback the contract names (the order list, or home), never to an invented history |
| Finished or reset | Checkout done, logout, onboarding finished | The finished steps are removed from the stack; back cannot return into a completed process |
| Unsaved input | A half-filled form | Saves a draft or asks before leaving (the policy is in the feature spec) |

## Rules

- **Overlays before screens.** The system back gesture closes the top-most sheet, dialog, keyboard, or menu before it pops a screen. The web workbench follows the same rule (ADR-0026).
- **Viewers keep an index, not routes.** Swiping through reels, a photo gallery, or story segments changes state inside one viewer. Back leaves the viewer to its origin; it never walks back through every item seen.
- **Pass identifiers, not objects.** A route carries ids and the context needed to continue (`storyId`, `sourceStoryId`, `initialReelId`); the screen loads its data through the repository.
- **Tabs remember.** Switching tabs keeps each tab's stack and scroll; tapping the active tab again returns it to its root (and to the top of the list) as users expect.
- **Deep links are validated.** The app checks the link shape and the id, loads through the normal authorized API, and shows "not found" or "no access" states instead of crashing (`rules/global/security-baseline.md`, Mobile apps).
- **System gestures work.** Android predictive back and the iOS edge swipe trigger the same policy as the on-screen back button. Blocking them is only for unsaved input, with a confirmation.
- **Logout and account switch clear the stack** and any cached user data.

## Example of the reasoning: story to reels

The user opens a story from the feed, sees a repost, opens the post, then the reel inside it, swipes through a few reels, and presses back.

```
Feed (scroll offset kept)
  -> StoryViewer(ownerId, storyId, segmentIndex, progress)
       -> PostDetail(postId, sourceStoryId)
            -> ReelsViewer(initialReelId, source: post)   swipe: index changes, no new routes
            back -> PostDetail
       back -> StoryViewer at the same story and segment (progress resumes or restarts per policy)
  back -> Feed at the same scroll offset
```

If the app opens reels directly from the story without a post screen, the contract says so and back returns from reels to the story. Copy the reasoning, not the screens.

## When to write a contract

Write `templates/navigation-contract.md` for flows that are nested more than two levels, mix tabs and modals, can be entered from deep links or notifications, contain media viewers, or protect user input (checkout, authentication, long forms). Simple list and detail screens follow the project's navigation standard without a contract.

## Tests

Back behavior is tested, not assumed:
- each nested level returns to the right screen with its context;
- swiping in a viewer and pressing back leaves the viewer once;
- each tab keeps its stack after switching;
- a deep link entry backs out to the fallback;
- a finished flow cannot be re-entered with back;
- unsaved input asks or saves.

Platform specifics: the `mobile-flutter` or `mobile-react-native` reference, whichever the project's platform is.
