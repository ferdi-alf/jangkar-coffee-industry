---
name: mobile-platform-concerns
type: reference
scope: global
version: 0.1.0
status: draft
description: What a mobile feature must handle beyond its screens - app lifecycle and process death, networking on bad connections, offline, security on the device, permissions and native features, adaptive UI and accessibility, performance and media, and release engineering (flavors, signing, CI, crash reporting, rollback). Load only the sections the project's mobile profile needs.
depends_on: [security-baseline, mobile-state-continuity]
stacks: []
verification: "For a feature using the camera on a bad connection, a weaker model plans the permission flow, a cancelled upload, a retry limit, and a test on a slow network, without loading unrelated sections"
---

# Mobile platform concerns

The kickoff mobile profile (`skills/project-kickoff/references/class-b-questions.md`, group 8) says which of these apply. An inventory app offline in the field needs sync; a catalog app does not.

## Lifecycle

- Foreground, background, interrupted (call, other app), recreated, killed. Pause media and timers in the background; refresh stale data when the app returns to the foreground.
- Never rely on memory after the app was in the background for long (`mobile-state-continuity`, level 3).

## Networking

- Every request has a timeout; retries are limited and only for safe or idempotent requests; user-initiated requests can be cancelled when the screen closes.
- Show loading, empty, error with retry, and no-access states per block, the same as the web (`references/frontend/ui-behavior.md`).
- Mobile networks drop: keep what is on screen while refetching; never blank a list on a failed refresh.
- Use the shared API contract (`references/backend/api-contract.md`): envelope, error codes, pagination meta.

## Offline (when the profile asks for it)

- Decide per feature: read-only offline (cache), or offline writes (a local queue). Offline writes need a conflict policy (last write wins, server wins, or ask the user) written in the feature spec.
- Show the sync state (pending, failed) and let the user retry.

## Security on the device

- Access and refresh tokens in secure storage (Keychain or Keystore through the platform plugin), never in plain preferences or logs.
- No private API keys, signing secrets, or service credentials in the app: everything in the binary is public. Paid or private APIs are called through the backend.
- Deep links and push payloads are untrusted input: validate the shape, then load through the authorized API.
- Release builds disable debug logging; logs never contain tokens or personal data.
- The server decides permissions; the app only hides what the server says is not allowed.

## Permissions and native features

- Ask for a permission at the moment the feature needs it, with a sentence about why, and handle "denied" and "denied forever" with a path to settings.
- Camera, gallery, files: compress and resize before upload; uploads use the same `upload_ids` flow as the web (`references/backend/upload.md`).
- Location: only the precision and frequency the feature needs; background location needs a strong reason and store review text.
- Push notifications: token registered with the backend per device, removed on logout; a tap opens through the deep link rules.

## Adaptive UI and accessibility

- Safe areas, notches, and the keyboard never cover inputs or actions.
- Text scales with the system setting without clipping; touch targets at least 48 x 48 dp.
- Screen reader labels on icon buttons and images; reading order follows the visual order.
- Phones, tablets, foldables, and landscape: layouts adapt (list and detail side by side on wide screens).
- Respect reduced motion.

## Performance and media

- Lists are lazy and virtualized; images are cached and decoded at display size.
- Video and audio pause when off screen or in the background and release their players.
- Measure startup time and frame drops on a mid-range Android device, not only on an emulator.

## Release engineering

- Flavors or build variants for dev, staging, and production, each with its own API base URL through build-time defines; no URL hard-coded.
- Signing keys never in the repository; CI holds them as secrets. Version code increases on every store build.
- Crash reporting in staging and production (Ferdi chooses the service: `rules/global/external-resources.md`).
- Staged rollout in the stores; a server-side minimum supported version can force an update when the API changes incompatibly.
- iOS builds need macOS with Xcode; plan a CI runner or a Mac when iOS is in scope.
