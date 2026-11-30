---
name: write-prd
type: skill
scope: global
version: 0.5.0
status: draft
description: Use after the brief and domain documents pass their gates; lists roles, features, and pages, runs the supporting-features and role-interaction checks, asks the resulting questions, then writes docs/01-prd.md.
depends_on: [prd, questions-for-client, domain-discovery, engineering-principles, writing-and-visual-style, problem-mapping]
stacks: []
verification: "A weaker model using this skill raises the account, report, notification, and dual-role questions of the SiBankSampah dry run and traces every feature to a role, a page, and domain rule IDs"
---

# Write PRD

Pipeline stage 3 of 8. Describes what the product does for each role. It does not describe how it is built.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- Kickoff (and domain discovery, if needed) passed its gate.
- Ferdi asks for the PRD or for the feature list of a project.

## Inputs

- `docs/00-brief.md`, `docs/questions-for-client.md`
- `docs/domain/*` (when domain discovery ran)

If a question that blocks this stage is still open, stop and ask Ferdi.

## Steps

Work in two passes: first find everything that is missing and ask, then write the final PRD. Asking after the PRD is written means rewriting it.

### Pass 1: draft and ask

1. Record any new client answers and run the **answer check** from `skills/domain-discovery/SKILL.md` (complete, contradictions, new consequences, skipped). If an answer changes an earlier document (brief, glossary, rules, lifecycles), update that document now and keep a list of the changes for the gate report.
2. **Roles:** take them from client answers. A role that was not confirmed is marked "(asumsi)" and gets a question.
3. **Draft features:** one line per behavior (F-01, F-02, ...) with the roles that use it and the rules (R-xxx) it applies. Use the glossary "Istilah" (the client's words) exactly, never the Model or table names. A feature row stays at the feature level: a page ("Dashboard"), a layout, or a visual word is not a feature (`references/architecture/problem-mapping.md`, sections 1 and 2).
4. **Draft pages:** every page per role with its pattern (daftar, form, detail, dashboard, halaman publik).
5. **Run `references/supporting-features-checklist.md`.** Every item gets F-xx, Q-xxx, or `tidak relevan` with a reason.
6. **Run `references/role-interaction-check.md`** when one person can hold several roles (tier 2 or 3) or when that is still unknown. Every item gets a result.
7. **Business rules:** if a feature needs a rule that is not in `docs/domain/rules.md`, add it there first as `asumsi` with a question; never define it only in the PRD.
8. Add all new questions to `docs/questions-for-client.md` (topic, one question per ID, blocking flag, proposed default answer, blocking first, dependent questions together). More than 15 new blocking questions → propose batches to Ferdi (batch 1 = only what blocks the PRD). Stop and ask them; continue to pass 2 when they are answered or Ferdi says to proceed.

### Pass 2: write the PRD

9. Copy `templates/prd.md` to `docs/01-prd.md` and write it from the answered draft: roles, features per role with priority (wajib / nanti), pages, flows (including failure: validation error, no access, empty data), rule references, non-functional needs, non-goals.
10. Fill "Hasil checklist PRD" with the results of steps 5 and 6.
11. Stop at the gate.

## Output

All text follows `rules/global/writing-and-visual-style.md`: no em dash, plain sentences, no emoji.

- `docs/01-prd.md`, including "Hasil checklist PRD"
- Updated `docs/questions-for-client.md` and `docs/domain/rules.md` when new rules or questions appear
- Updated `docs/00-brief.md` or `docs/domain/*` when answers changed them

## Gate

Stop and report: number of roles, features, and pages; rules still `asumsi` that features depend on; checklist items that produced questions; new blocking questions; and every change made to an earlier document (which document, what changed, which answer caused it). Do not start the system design until Ferdi approves.

## Verification

- Every item of the supporting-features checklist, and of the role-interaction check when it applies, has a result.
- Every feature has at least one role and one page; every page belongs to at least one feature.
- Every rule reference exists in `docs/domain/rules.md`.
- Every "not on own records" answer exists as a domain rule.
- No table, column, endpoint, or component name appears in the PRD.

## Common mistakes

- Turning pages into features ("Halaman daftar nasabah" is a page; "Mengelola data nasabah" is a feature).
- Defining a business rule inside the PRD instead of the domain documents.
- Forgetting account recovery, staff account management, reports, and notifications because the client did not mention them.
- Letting an approver approve their own request because the PRD lists features per role and never per person.
- Adding features the client did not ask for. Put ideas in questions with a proposed default instead.
- The opposite: a proposed default that drops a feature the input or an answer mentions without the "⚠ Mengurangi scope" marker.
