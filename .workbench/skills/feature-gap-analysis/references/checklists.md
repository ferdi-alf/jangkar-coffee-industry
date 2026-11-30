# Gap analysis checklists

Answer every item for the matching work type. Write the answer, the level (1/2/3), or "tidak relevan" with a reason.

## List page

- [ ] Search: which fields, server-side, debounced
- [ ] Filters: which, and whether each needs an index
- [ ] Sort: default order and sortable columns
- [ ] Volume class of the entity (from the system design): ordinary list, or an entity that keeps growing
- [ ] Display form from the matrix in `references/frontend/data-display.md` (table, list with avatars, card grid, feed, calendar, kanban), written with its reason in "Bentuk tampilan"; people and other entities show their visual identity
- [ ] Pagination type from the pagination matrix, with the reason; a growing entity opens on a default view (filter and newest first, 25 per page) with the filter visible and changeable
- [ ] Filters and sort fields from an allowlist (`tableFilters`), with the composite index that serves the default view
- [ ] States: loading skeleton, empty ("Belum ada {entitas}" + create button only if `can.create`), filtered-empty with reset, error per block with retry, no access
- [ ] Create button visibility from `can.create`
- [ ] Row actions: which, more than 3 → "⋯" menu, actions column sticky on the right
- [ ] Delete confirmation naming the item, destructive style, focus on "Batal"
- [ ] Row click opens the detail (drawer or page)
- [ ] Mobile view (horizontal scroll with sticky first and action columns for admin; cards for public pages)
- [ ] Actions (drawer, dialog, delete, edit) keep the page, filters, and search; mutations invalidate the query
- [ ] List state (page, per page, search, sort, filters) in component state, not in the URL (ADR-0027); `persist: 'url'` only when the spec needs shareable or refresh-proof lists, never for search by name or id
- [ ] Dates and money through `formatDate` / `formatMoney`
- [ ] Query: eager loading to avoid N+1, selected columns only, index for filter and sort
- [ ] Records that may never be edited or deleted (ledger rows, posted transactions, approved documents): no edit or delete action at all; corrections happen through a new record (reversal or correction entry) that links the original, and the list shows both. Which records, and who may create the correction, come from a domain rule (R-xxx) → level 3 if missing

## Detail view with relations

Run `relation-scan.md` first; these items check its result.

- [ ] Relation scan two levels deep: every relation line of the entity in the erDiagram has a row in "Peta relasi" with a decision, and the blocks are in the "Pohon UI" before any UI is built
- [ ] Container from the table in `ui-behavior.md` (full SideDrawer for many relations, SidePanel for data read top to bottom, page for a workspace), and the block order (identity, stats, panels, member table)
- [ ] Every block has a data source that exists, or is a level 2 proposal naming the new endpoint, query, or column
- [ ] "Blok detail per role" table filled: what each role sees and the scope as a query condition
- [ ] Who sees which block is decided by the PRD or system design, otherwise level 3
- [ ] Blocks a role may not see are absent from the payload, not hidden in the UI
- [ ] Aggregates, counts, and "latest five" lists use the same scope as the rows
- [ ] Thresholds, formulas, and definitions (badge colors, averages, "belum dikerjakan") come from a rule (R-xxx), otherwise level 3
- [ ] File downloads in a block go through the checked endpoint
- [ ] Each block loads, fails, and shows empty on its own; large relations paginate inside the block
- [ ] Side-by-side groups are equal-height panels; an empty side shows `EmptyState` inside its panel
- [ ] Layout checked as the role that sees the fewest blocks
- [ ] Per-role tests listed: hidden keys absent, scoped aggregates, direct URLs and file links outside scope refused

## Page composition and components (every page)

Run on every page and drawer. Each item names the ui-react component that enforces the rule; a hand-written grid, panel, or select is a defect unless the spec gives the reason.

- [ ] The page's route names the resource, the same for every role: no role segment (`/admin/...`) and nothing below `/dashboard/` (`references/frontend/navigation-and-loading.md`, Page URLs)
- [ ] Every horizontal group of items is a `SectionRow` (equal heights; `SectionStack` for a stacked column)
- [ ] Every panel whose data can grow while the page is open, or can be empty, is a `DataPanel` (fixed height, inner scroll, built-in loading, empty, and error)
- [ ] Media beside fields is a `MediaFieldGroup` with square media and 2 or 3 fields; a free-ratio image takes a full-width dropzone above the fields
- [ ] Every select of people passes `entity="user"` (avatar, full name, email or role in the rows and the picked value)
- [ ] Every single-line input has a leading icon from the map in `references/frontend/form-layout.md`
- [ ] The container comes from the table in `references/frontend/ui-behavior.md` (full SideDrawer, SidePanel, BottomSheet, Dialog); a drawer that works like a page shows a breadcrumb
- [ ] No z-index numbers on anything that floats; layers come from the `--z-*` tokens and the overlay stack
- [ ] A dashboard has a map per role (data, question, component, group) and a chosen opening (`DashboardHero`, stat cards, or both); a role with wide access has at least four horizontal groups and three charts (`references/frontend/dashboard-composition.md`)

## Form

- [ ] Fields, types, and which input component each uses (money → MoneyInput, phone → PhoneInput, large lists → SearchSelect)
- [ ] Container: modal (short form), side drawer (long form or detail), page
- [ ] Field layout pairs allowed for that container (for example 50/50 only in drawer and page)
- [ ] Server validation for every field; client validation only for comfort
- [ ] Business-rule errors (422 with code) shown as a banner or at the field
- [ ] Uploads: async per file, `upload_ids`, submit disabled while uploading, collection limits
- [ ] Unsaved-changes warning on close
- [ ] Double-submit prevention (disabled + spinner, width unchanged)
- [ ] Scroll and focus to the first error, open the tab or accordion that holds it
- [ ] After success: toast, then close or redirect, and refresh the list with `refetch()` (no remount)
- [ ] Authorization of the submit on the server (policy), owner scope for edits
- [ ] Bulk rows: transaction (all or nothing), per-group errors

## Form that creates a financial or stock record

Use together with "Form" when the form records money in or out, a balance change, or goods in or out.

- [ ] Backdating: is a past date allowed, how far back, and who may do it (domain rule; level 3 if missing)
- [ ] Typo threshold: an amount or quantity far above the usual range asks for confirmation before saving (the threshold is a domain rule or a proposed default, never silent)
- [ ] Cancellation window: can the record be cancelled, until when, by whom, and what a cancellation creates (reversal record, never a delete)
- [ ] Proof: receipt, photo, or document attached; required or optional; printable or shareable receipt for the other party
- [ ] Idempotent submit: a double click or a retried request creates one record (idempotency key or unique constraint), not two
- [ ] The person recording and the person the record belongs to: may they be the same person (dual-role rule from the domain)?

## Feature request (new behavior)

- [ ] Permission or consent needed (browser location, notifications, personal data)
- [ ] Fallback when permission is denied or the service fails
- [ ] Indicator in the UI (badge, label "perkiraan", loading)
- [ ] Empty and error states
- [ ] Impact on queries and indexes; expected volume
- [ ] Impact on existing rules, roles, or data (level 3 if any)
- [ ] Cost (paid API, storage, messaging) → level 3

## Money and balances (when the feature moves value)

- [ ] Integer amounts in the smallest unit end to end
- [ ] Every balance change is a ledger row; the balance is derived or reconciled, never edited directly
- [ ] Concurrency: lock or transaction around balance updates
- [ ] Audit log for manual corrections
- [ ] Rounding rule comes from a domain rule (R-xxx), never chosen by the AI

## Mobile screen or flow

Run this for every screen or flow of a mobile app, together with the list, detail, or form checklist that matches its content. Behavior comes from `references/mobile/navigation-and-back.md` and `references/mobile/state-continuity.md`.

- [ ] Entry points: tab, push from which screen, deep link, notification, share
- [ ] Back policy per entry: where back goes, and the fallback for a deep link or notification (no invented history)
- [ ] Overlays (sheet, dialog, menu) close on back before the screen does
- [ ] A finished or reset flow (checkout, logout, onboarding) clears the stack it leaves
- [ ] Unsaved input: draft kept or confirmation before leaving
- [ ] State kept on return: search, filters, scroll, selected tab, viewer index; identifiers only, data comes back from the repository
- [ ] State that is deliberately not kept, with the reason
- [ ] Edits made deeper in the stack update the screens below in place (no reload, no lost position)
- [ ] Offline, slow, and failed requests: what the screen shows and how the user retries
- [ ] Permissions (camera, location, notifications): when they are asked, and the screen when they are refused
- [ ] Deep link parameters validated in the app and checked again by the API
- [ ] Phone and tablet layout, safe areas, keyboard, large text
- [ ] Complex flow (three or more levels, viewers, cross-tab jumps): `templates/navigation-contract.md` filled and approved
- [ ] Flow tests listed: back from each entry, state on return, deep link fallback, overlay first, discard confirmation
