---
name: feature-gap-analysis
type: skill
scope: global
version: 0.15.0
status: draft
description: Use before building any feature; writes the feature spec as a blueprint (relation map of every detail view, data projections, endpoints, UI tree, task plan with waves and executors, tests), runs the supporting-needs checklist, sorts findings into do-now, propose, and must-confirm levels, checks the spec with check-feature-spec, then stops for approval.
depends_on: [feature-spec, definition-of-done, engineering-principles, security-baseline, dependency-currency, external-resources, search-first, writing-and-visual-style, ui-behavior, navigation-and-loading, role-scoped-data, detail-composition, problem-mapping]
components: [data-table, form-layout, input, states, dialog, upload]
stacks: []
verification: "Dry run feature spec lists checklist findings in three levels and nothing level 2 or 3 is built before approval"
---

# Feature gap analysis

Pipeline stage 7, first step of every feature loop. Finds what the feature needs beyond the literal request, and makes sure nothing that adds scope or touches business rules is built without approval.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- Before building any feature, page, or form.
- Ferdi gives a short request such as "buat halaman nasabah" or "tambah filter lokasi".

## Inputs

- The request.
- `docs/01-prd.md` (feature F-xx), `docs/02-system-design.md`, `docs/domain/*`.
- In an existing codebase: the migrations and models of the entities involved.

## Steps

1. Copy `templates/feature-spec.md` to `docs/features/NN-<feature>.md`. Link the PRD feature (F-xx).
2. Write acceptance criteria as Given / When / Then in the K table, with at least one failure path (Jalur `gagal`).
3. List the rules (R-xxx) the feature applies and how (validation, calculation, permission). A rule with status `asumsi` that the feature depends on goes to "Butuh konfirmasi".
4. Run "Page composition and components" in `references/checklists.md` for every page, then every other checklist there that matches the work (list page, form, form that creates a financial or stock record, feature request, money, mobile screen or flow). Write one row per item in the "Hasil checklist" table of the feature spec: the answer and its level (1/2/3), or "tidak relevan" with a reason. Do not skip items and do not summarize instead of listing them.
5. For a detail view, run `references/relation-scan.md` and the "Detail view with relations" checklist. The "Peta relasi" table lists every relation of the entity in the erDiagram of the system design, plus the level 2 relations that carry numbers, status, or people, each with a decision (shown in a U, not shown and why, or later in another feature). Never plan a detail from the relations that come to mind. Blocks per role follow `references/backend/role-scoped-data.md` and their layout `references/frontend/detail-composition.md`. List the security-sensitive surfaces the feature adds (authentication, authorization, uploads, payments, webhooks, outbound URLs, exports, AI features) in the spec; stage 7 reviews them with `skills/security-audit/SKILL.md` in guidance mode.
6. Choose class C options (pagination, form pattern, and the display form of every list or block from the matrix in `references/frontend/data-display.md`) and give the reason. A page with a visual brief (dashboard home, onboarding, a prominent empty state) also goes through `skills/design-composition/SKILL.md`; ordinary tables, forms, and drawers do not.
7. **Blueprint.** Write "Proyeksi data" (D), "Endpoint" (A), and "Pohon UI" (U). Every leaf of the tree shows data from a D row or says "tanpa data"; every D comes from an A row or the page props; every leaf is a registry component or "baru" with its props. Go as deep as `references/architecture/problem-mapping.md`, section 6 asks, and stop there: a list page usually stops at the row, a detail with many relations goes down to the blocks inside each tab.
8. Sort every finding:

   | Level | Rule | Where it goes |
   | --- | --- | --- |
   | 1 | Covered by workbench rules, low risk | "Rencana" (will be built) |
   | 2 | Adds scope, data, or complexity | "Usulan tambahan" as an unchecked box, with what it needs |
   | 3 | Security, privacy, data migration, cost, or business rules | "Butuh konfirmasi"; blocks the affected part |

9. Before proposing a helper, library, service, or Docker image, run `skills/search-first/SKILL.md`: reuse what the project and ui-react have, otherwise name the latest stable version that is at least seven days old and read its current documentation (`rules/global/dependency-currency.md`). A new dependency is a level 2 finding. An outside service that needs an account, key, payment, or user data follows `rules/global/external-resources.md`: options with one recommendation, a row in `docs/external-services.md`, and a level 3 finding until Ferdi provides access.
10. **Task plan.** Write "Rencana tugas": the vertical slice as T rows in its default order (migration → model and policy → endpoint → UI → state → test), each with the tasks it depends on, the files it writes, its executor, and its proof. Then the "Test" table, whose V rows cover every K. The executor is `builder` (agent `feature-builder`) only for a task whose row names its files, its U, D, or A ids, and its V, and that needs no design choice and no class B or C decision. Everything else is `utama`: decisions, the composition of main pages, and shared files.
11. **Check the spec:**

        node .workbench/skills/feature-gap-analysis/scripts/check-feature-spec.mjs docs/features/NN-<feature>.md

    It reads `docs/02-system-design.md` and prints one row per check and the task waves. Inside the workbench the script is at `skills/feature-gap-analysis/scripts/`; from the plugin at `${CLAUDE_PLUGIN_ROOT}/skills/feature-gap-analysis/scripts/`. Fix every `gagal` row before the gate. A `peringatan` may stay only with its reason written in the spec.
12. Copy the Definition of Done unchanged.
13. If an answer or a finding at this stage changes an earlier document (PRD, domain documents, system design), update that document and keep a list of the changes for the gate report. Never let the feature spec silently disagree with them.
14. Stop at the gate.

## Output

All text follows `rules/global/writing-and-visual-style.md`: no em dash, plain sentences, no emoji.

- `docs/features/NN-<feature>.md`
- New questions in `docs/questions-for-client.md` for level 3 items that need the client
- Updated `docs/01-prd.md`, `docs/domain/*`, or `docs/02-system-design.md` when answers changed them

## Gate

Stop and show Ferdi:
- the three lists (Rencana, Usulan tambahan, Butuh konfirmasi);
- the result table of `check-feature-spec` and the task waves, with the builder tasks marked;
- every change made to an earlier document.

Build only after Ferdi ticks the level 2 items and answers the level 3 items. Record his decision as a row in `docs/gate-log.md` (`skills/start-project/SKILL.md`, section Gate); `/wb-build` checks for it. In a dry run, stop here; no code is written.

## Verification

- The "Hasil checklist" table has one row per item of every matching checklist, each with an answer and a level or "tidak relevan" with a reason.
- No level 2 item appears in "Rencana".
- Every level 3 item names who must answer it (Ferdi or the client).
- No data is invented: every field shown in the UI exists in the system design or is marked as needing a new column or endpoint.
- `check-feature-spec` exits 0 on the spec, and the gate report shows its table.

## Common mistakes

- Building proposals because they "obviously help".
- Inventing relations or statistics that the database cannot provide.
- A detail planned from two relations that came to mind instead of the erDiagram (`relations-complete` fails).
- Marking a task `builder` when it still needs a design choice or a class B or C decision.
- Decomposing below registry components, or stopping above them while the builder would still have to guess.
- A route per role (`/admin/users`, `/teacher/students`) or below `/dashboard/`: one route per resource for every role (`urls-no-role`).
- Forgetting the filtered-empty and no-access states.
- Putting a business decision (formula, threshold, permission) in level 1.
