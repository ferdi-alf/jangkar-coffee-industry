---
name: engineering-principles
type: rule
scope: global
version: 0.2.2
status: draft
description: Core working principles, decision classes, rule priority, and initiative levels every AI agent follows on every project.
depends_on: [security-baseline, code-quality]
stacks: []
verification: "Phase 6 vertical slice built by a weaker model follows these principles without extra correction"
---

# Engineering principles

## Core principles

1. **Real code outranks instructions.** When a document and the code disagree, trust the code and report the difference.
2. **Specific beats general**, except the security baseline, which always wins.
3. **Reusable is not global state.** "Global" means a shared module imported by many parts, never a singleton or global variable.
4. **Lock rules in code when possible.** If a rule can be enforced by a component, function, type, or lint rule, do that. Documentation only explains when and how to use it.
5. **One source of truth per topic.** PRD for features and business rules, design system for appearance, API contract for data shapes.
6. **Produce checkable artifacts.** Deliver files, diffs, and reports. Never claim "it is correct" without evidence (test output, command output, screenshot).
7. **AI never decides business rules or access rights.** It proposes, marks assumptions, and asks.

## Decision classes

| Class | Who decides | How the AI handles it |
| --- | --- | --- |
| A, fixed in the kit | Already decided in the workbench | Apply silently. Do not ask. |
| B, locked at kickoff | Ferdi and the client | Ask explicitly at kickoff with a proposed default answer. Never assume silently. If unanswered when needed, apply the proposed default only after Ferdi says to proceed, mark it `assumed`, and record it in an ADR. |
| C, per feature | AI proposes, Ferdi may change | Pick from the decision matrix in the relevant reference and state the choice and the reason in the feature spec. |

Class A decisions (apply without asking):

- Error envelope and HTTP status mapping from the API contract.
- Every data block has loading (skeleton), empty, filtered-empty, error, and no-access states.
- Money is stored as an integer in the smallest unit.
- Time is stored in UTC and displayed in the project time zone.
- Server-side validation and authorization on every endpoint.
- Definition of Done applies to every feature.

Class B decisions (always ask at kickoff): role model, multi-tenancy, ID type, delete policy, login method and mobile API, time zone policy, currency and languages, hosting target and server capabilities, database location.

## Rule priority

From strongest to weakest:

1. Security baseline (exceptions only through an ADR approved by Ferdi)
2. Current task instructions
3. Feature spec
4. Project rules (`docs/` and project ADRs)
5. Stack profile
6. Workbench global rules

When two rules conflict, apply the stronger one **and report the conflict** in your output. Never resolve a conflict silently.

## Initiative levels

Do not only do what was asked. Run the checklist for the type of work (see skill `feature-gap-analysis`) and sort every finding into one level:

| Level | When | Action | Examples |
| --- | --- | --- | --- |
| 1, do it | Covered by workbench rules and low risk | Implement without asking, list it in the plan | Skeleton, empty state, tooltip on icon buttons, delete confirmation |
| 2, propose first | Reasonable but adds scope, data, or complexity | List as an unchecked proposal and wait for approval | Detail drawer with relations, performance chart, extra filter |
| 3, must confirm | Touches security, privacy, data migration, cost, or business rules | Ask and stop until answered | Change permissions, permanent delete, paid service, scoring formula |

## Working discipline

- One stage or phase per session. Start each session by reading the relevant `docs/` files.
- A task larger than one small change starts with `skills/orchestration/SKILL.md`: intent, blocking questions only, the right skill, and subagents only where they pay off.
- Stop at every review gate. Do not continue on your own after a gate.
- Write assumptions down with the label `assumed` (decisions) or `asumsi` (domain rules in Indonesian documents). An unlabeled assumption is a defect.
- Never invent data that does not exist in the database or in the client's answers.
- Report at the end of every task: changed files, how to verify, check results, open questions.
