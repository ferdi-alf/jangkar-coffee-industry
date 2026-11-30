---
name: tdd-workflow
type: skill
scope: global
version: 0.1.0
status: draft
description: Use while building a feature slice or fixing a bug in stage 7; turns each acceptance criterion, business rule, permission, and reported bug into a failing test first, proves the failure, makes the smallest change to pass, refactors, and records the evidence in the feature spec.
depends_on: [feature-spec, definition-of-done, engineering-principles, code-quality, feature-gap-analysis]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "For one feature, every acceptance criterion and rule R-xxx in the spec maps to a test that was run red before the code and green after, with the commands and results in the evidence table"
source:
  url: https://github.com/affaan-m/ECC/tree/main/skills/tdd-workflow
  license: MIT
  commit: 90606c8315ee09cafc303515c5f33024db6b9882
  retrieved: "2026-10-26"
---

# TDD workflow

Pipeline stage 7, inside the vertical slice that `feature-gap-analysis` planned. Behavior that can be wrong in a way the user cannot see (a rule, a calculation, an access check, a bug that came back) gets its test before its code, so the test proves something instead of describing what was written.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- Building a feature slice whose spec (`docs/features/NN-<feature>.md`) was approved.
- Fixing a bug: the first step is a test that reproduces it.
- Changing behavior that existing tests cover (refactor): the tests stay green the whole time.

Test first is required for: acceptance criteria, business rules (R-xxx), money and stock calculations, permissions and owner scope, validation rules, state transitions, and bug fixes. Layout, spacing, and copy changes are checked in the browser instead, not with a test written first.

## Inputs

- The approved feature spec: acceptance criteria (Given / When / Then), rules, test table, and slice plan.
- The project's test commands from the starter README, section "Quality gate":
  - starter A: `php artisan test`, `npm test` (Vitest through `vp test run`);
  - starter B: `go test ./...` in `services/api`, `npm test` in `apps/web`;
  - starter C: `npm test` in `services/api` and in `apps/web`.

## Steps

1. **Pick the next behavior** from the spec's test table, in slice order (migration and model, access, endpoint, UI state). One behavior at a time.
2. **Write the test at the right level.**

   | Behavior | Test |
   | --- | --- |
   | Rule, calculation, state transition | Unit test of the service or domain function |
   | Endpoint: contract, validation, permission, owner scope, conflict | Feature or integration test through HTTP (envelope and codes from `references/backend/api-contract.md`) |
   | Component state: empty, error, loading, disabled | Component test (Testing Library, query by role and label) |
   | A user journey across pages | E2E test (`references/frontend/e2e-testing.md`), only for flows the spec marks critical |

   Name the test after the guarantee ("rejects a transfer larger than the balance"), not after the method.
3. **Prove red.** Run the single test. It must run and fail because the behavior is missing or wrong. A failure caused by a typo, a missing import, a broken fixture, or a missing dependency does not count: fix the test setup and run again. Do not touch production code before a valid red.
4. **Make it green with the smallest change.** Write only what the test needs. Run the same test again, then the file or package it lives in.
5. **Refactor while green.** Remove duplication, improve names, move logic to where `rules/global/code-quality.md` wants it. Run the tests after each change.
6. **Repeat** until every row of the spec's test table is green. Then run the whole quality gate of the app once (`skills/verification-loop/SKILL.md`).
7. **Record the evidence** in the feature spec, table "Hasil tes" under the section "Test" (`templates/feature-spec.md`):

   | # | Jaminan | Tes | Jenis | Merah | Hijau |
   | --- | --- | --- | --- | --- | --- |
   | 1 | Transfer lebih besar dari saldo ditolak dengan 422 | `TransferTest::test_rejects_amount_above_balance` | feature | `php artisan test --filter=...` gagal: 201 | lulus |

   Quote the commands you actually ran. A row without a red result is marked "tanpa merah" with the reason (for example, the behavior already existed).
8. **Commit per task** as the project's commit rules say. When a bug fix is committed, the test and the fix may share a commit; the evidence row shows the red run.

## Output

- Tests next to the code they cover, following the starter's folders.
- The "Hasil tes" table in the feature spec.
- Production code that exists because a test asked for it.

## Gate

The feature's Definition of Done item for tests is ticked only when every acceptance criterion and rule of the spec has a row in "Hasil tes" with a green result, and the quality gate of the app is green.

## Verification

- Pick any row: running its command passes now, and the test fails when the guarded line is removed or inverted.
- No acceptance criterion, rule, or permission in the spec is missing from the table.
- No test was weakened (skipped, loosened assertion, removed case) to reach green; if one was changed, the spec says why.

## Common mistakes

- Writing the code first and the test after, then calling it TDD.
- Counting a test that never ran, or that failed for an unrelated reason, as red.
- A global coverage number as the goal. The goal is one test per guarantee in the spec; coverage only shows what was missed.
- Testing implementation details (private methods, CSS classes, call counts) instead of behavior the user or the API contract can observe.
- Mocking the database in Laravel feature tests or the Go integration tests: the starters run them against a real local database (SQLite or the embedded Postgres) on purpose.
- `waitForTimeout` or sleeps in tests; wait for the state instead.
