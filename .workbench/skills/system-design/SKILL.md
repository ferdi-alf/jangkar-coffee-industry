---
name: system-design
type: skill
scope: global
version: 0.6.0
status: draft
description: Use after the PRD passes its gate; produces docs/02-system-design.md with class B decisions, data model, migrations, transaction and concurrency rules, authentication, permissions with conditions, navigation, API contract with business error codes, uploads, realtime, and cache, plus ADRs.
depends_on: [system-design-doc, adr, engineering-principles, security-baseline, api-contract, writing-and-visual-style, hosting-capabilities, external-resources, external-services, problem-mapping]
stacks: []
verification: "Dry run system design is complete enough to start migrations and routes, and every class B decision cites a client answer or an assumed ADR"
---

# System design

Pipeline stage 4 of 8. Turns the PRD and domain rules into a buildable design: data, permissions, navigation, and contracts.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- The PRD passed its gate.
- Ferdi asks for the ERD, permission matrix, API contract, or navigation map of a project.

## Inputs

- `docs/01-prd.md`, `docs/domain/*`, `docs/questions-for-client.md`, `docs/00-brief.md`
- The architecture profile of the chosen stack in `references/architecture/` (when available)

## Steps

1. Copy `templates/system-design.md` to `docs/02-system-design.md`.
2. **Class B decisions.** Fill one row per decision.
   - Answered by the client: cite Q-xxx.
   - Not answered: ask Ferdi whether to apply the proposed default answer. Only after Ferdi agrees, apply it, set the question status to `assumed`, and write an ADR with status `assumed` from `templates/adr.md` in `docs/decisions/`.
   - Never fill a class B decision silently.
3. **Data model.** One table per glossary entity that needs storage, using the glossary code names. Apply class A defaults without asking: money as integer in the smallest unit, timestamps in UTC, foreign keys with constraints, indexes on foreign keys and on real filter/sort columns. Every status column uses the state codes from `docs/domain/lifecycle.md`. Draw the ERD in Mermaid with one relation line per foreign key between the two tables, using the table code names (`kelas ||--o{ siswa : memiliki`). `check-feature-spec` reads these lines to check that a detail view decides every relation (`references/architecture/problem-mapping.md`, section 3).
4. **Migration plan.** Ordered so foreign keys resolve.
5. **Transactions and concurrency.** For every value that several requests can change (balance, stock, quota): name the single service that writes it, the lock, the checks inside the transaction (limits, held amounts from the domain rules), and the reconciliation. Write "Tidak dibutuhkan: {reason}" only when no such value exists.
6. **Authentication.** One row per login type: identifier, route, password recovery (paid channels need a client answer and an ADR), rate limit, and what blocks login. Security-related level 1 initiatives (for example forcing a temporary password to change) are written here so Ferdi sees them at review.
7. **Permission matrix.** One permission key per action (`resource.action`), mapped to roles and to PRD features. The role model tier comes from the class B answer. Put data-dependent conditions in "Syarat" with their rule ID: own record, owner's role, record status, active account. Every "not on own records" rule from the PRD role-interaction check must appear here.
8. **Navigation map per role.** Label, lucide icon name, route, permission key. More than 7 items for a role → group items; 7 or fewer → flat list with category labels. Every role reaches a page by the same route: routes name resources, never roles, and nothing lives below `/dashboard/` (`references/frontend/navigation-and-loading.md`, Page URLs). A separate product surface (`/app`, `/console`, a tenant segment) is a class B decision with an ADR.
9. **API contract.** Follow `references/backend/api-contract.md`. One row per route/endpoint used by a PRD page. Choose pagination from `references/decision-matrices.md`. For Laravel + Inertia: route, method, controller action, props, flash, validation. For JSON stacks: method, path, request, response envelope, error codes.
10. **Business error codes.** One stable code per business-rule failure, with status (422 or 409), the rule it enforces, and where the UI shows it.
11. **Uploads, realtime, cache.** Fill from PRD needs and the hosting answer using `references/decision-matrices.md` and `references/architecture/hosting-capabilities.md`: every choice must run on the answered server capabilities and database location. Write "Tidak dibutuhkan: {reason}" when a section does not apply.
12. **External services and secrets.** Copy `templates/external-services.md` to `docs/external-services.md`. One row per outside service, API, or dataset the design needs, following `rules/global/external-resources.md`: take public free resources directly; for anything needing an account, key, payment, terms, or user data, give two to four options with one recommendation and mark the row `menunggu Ferdi`. List the env key names per app; never write values.
13. **Risks and open questions.** Add new questions to `docs/questions-for-client.md` (topic, blocking flag, proposed default). If an answer at this stage changes the PRD or the domain documents, update them and list the changes in the gate report.
14. Stop at the gate.

## Output

All text follows `rules/global/writing-and-visual-style.md`: no em dash, plain sentences, no emoji.

- `docs/02-system-design.md`
- `docs/decisions/NNNN-*.md` for each significant or assumed decision
- Updated `docs/questions-for-client.md`, and `docs/01-prd.md` / `docs/domain/*` when answers changed them

## Gate

Stop and report: class B decisions and their sources, ADRs written, tables count, open risks, and any changes made to earlier documents. Feature work (stage 7) starts only after Ferdi approves. Design direction (stage 5) and foundation (stage 6) come first when the project is real; a dry run may skip them.

## Verification

- Every class B decision cites Q-xxx (dijawab) or an ADR with status `assumed` that Ferdi agreed to.
- Every PRD page has at least one route, and every route serves a PRD page.
- Every permission maps to a feature; every navigation item has a permission; every data-dependent rule appears in "Syarat".
- Every value changed by several requests has a row in "Aturan transaksi dan konkurensi".
- Every business rule that can reject a request has an error code.
- Every status column matches a lifecycle; every money column is an integer.
- No business rule is introduced here that is not in `docs/domain/rules.md`.

## Common mistakes

- Assuming class B answers silently to keep moving.
- Designing for features that are not in the PRD.
- Storing money as decimal or float, or local time instead of UTC.
- Using role names in permission checks instead of permission keys.
- Checking a balance outside the transaction that changes it.
