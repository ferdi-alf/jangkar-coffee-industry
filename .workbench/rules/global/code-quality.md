---
name: code-quality
type: rule
scope: global
version: 0.2.1
status: draft
description: Stack-agnostic code quality rules for naming, structure, data formatting, testing, and commits.
depends_on: []
stacks: []
verification: "Lint, typecheck, and tests are green in the starter and the Phase 6 vertical slice"
---

# Code quality

Stack-specific details live in `rules/stack/` and the architecture profiles. When this rule conflicts with a stack rule, the stack rule wins (it is more specific) and the conflict is reported.

## Naming and files

- File names, code, and identifiers are English.
- Follow the naming convention of the stack profile and never mix two conventions in one project.
- The case of a path in an import must match the file on disk exactly. Linux servers are case-sensitive (`@/Layouts/AdminLayout` must not point to `Adminlayout.tsx`).
- Name things after what they are in the domain glossary, not after the UI widget.

## Structure

- Feature code lives in its feature folder. A feature never imports from another feature; shared code moves to a shared module (`components/`, `lib/`, `hooks/`).
- Pages or route files compose layout and data only. Logic lives in hooks, services, or feature components.
- Do not duplicate behavior that a shared component already owns (for example, row-click propagation handling belongs inside DataTable, not in every button).

## Data formatting

- Dates and money in the UI always go through the shared helpers (`formatDate`, `formatMoney`). Never render raw `created_at` or raw integers as money.
- Money is an integer in the smallest unit in storage, transport, and calculation. Convert only for display.
- Time is UTC in storage and transport; convert to the project time zone only for display.
- The backend sends complete URLs for files (`avatar_url`). The client never builds storage paths.

## State and data fetching

- Refresh data with `refetch()` or query invalidation, never by remounting with a changing `key` (it destroys page, search, and filter state).
- List state (page, per page, search, sort, filters) and the open drawer live in component state, not in the address bar (ADR-0026, ADR-0027). The URL carries them only when the feature spec asks for shareable or refresh-proof links. Overlays and mutations never reset a table: mutate through the JSON API and invalidate the query (`references/frontend/navigation-and-loading.md`, rule 8).
- Every data block handles loading, empty, error, and no-access on its own. One failing block never takes down the page.

## Quality gates

- Lint, typecheck, and tests are green before a task is reported done.
- Every feature has a test for the main path and at least one failure path.
- No commented-out code, no `console.log` or `dd()` left behind, no unused exports.
- Comments explain *why*, not *what*, and only where the reason is not obvious.

## Commits

- One commit per task, Conventional Commits format (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`).
- Never commit secrets, `.env`, generated build output, or real user data.
