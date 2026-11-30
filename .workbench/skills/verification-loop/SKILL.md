---
name: verification-loop
type: skill
scope: global
version: 0.1.0
status: draft
description: Use after a feature slice, a bug fix, a dependency upgrade, or before a release; runs the app's full quality gate in order (build, types, lint, tests, dependency and vulnerability checks, secret scan, diff review, migration preview) and reports pass or fail per phase with the real output.
depends_on: [definition-of-done, code-quality, security-baseline, dependency-currency, security-checklist]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "A verification report for a starter lists every phase with the command run and its result, stops at the first failing build or type phase, and marks the work not ready while any phase fails"
source:
  url: https://github.com/affaan-m/ECC/tree/main/skills/verification-loop
  license: MIT
  commit: 90606c8315ee09cafc303515c5f33024db6b9882
  retrieved: "2026-10-26"
---

# Verification loop

One ordered pass over everything that must be green before work is called done. It does not replace the tests written during the feature (`skills/tdd-workflow/SKILL.md`); it proves the whole app still holds together, with the output to show for it.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- A feature slice is finished, before ticking its Definition of Done.
- After a bug fix, a refactor, or a dependency upgrade.
- Pipeline stage 6 (foundation gate) and stage 8 (before release).
- Ferdi asks "sudah aman?", "cek semuanya", or "siap di-merge?".

## Inputs

- The project's apps and their "Quality gate" section in the README (copied from the starter).
- The diff since the last verified commit (`git diff --stat <base>...HEAD`).

## Steps

Run the phases in order, per app. Show the real command and its result; never write PASS for a phase that did not run. Stop at the first failing phase of 1 to 3, fix it, and start again from phase 1.

1. **Build.**
   - Starter A: `npm run build` (Vite+).
   - Starter B and C web: `npm run build`. Starter B API: `go build ./...`. Starter C API: `npm run build`.
2. **Types.**
   - `npm run types:check` in every Node app.
   - Starter A also runs `composer types:check` (PHPStan). Starter B API runs `go vet ./...`.
3. **Lint and format.**
   - Starter A: `npm run check` (vp format and lint) and `composer lint:check` (Pint).
   - B and C web, C API: `npm run lint`. B API: `gofmt -l .` must print nothing, then `staticcheck ./...` (version pinned in the README).
4. **Tests.**
   - Starter A: `php artisan test` and `npm test`.
   - Starter B: `go test ./...` and `npm test`. Starter C: `npm test` in both apps.

   Report total, passed, failed, and skipped. A skipped test needs a reason in the report.
5. **Dependencies and vulnerabilities.**
   - `node <workbench-root>/scripts/check-deps.mjs --project .` (`rules/global/dependency-currency.md`).
   - `npm audit`, `composer audit`, `govulncheck ./...` as the stacks need.

   An open vulnerability blocks; an `upgrade` row is reported and planned.
6. **Secrets and leftovers.** Search the diff, not the whole history:
   - keys, tokens, passwords, or private URLs in code, tests, seeders, or fixtures;
   - `.env` files staged by mistake;
   - debug output left behind (`dd(`, `dump(`, `console.log(`, `fmt.Println(` outside `cmd/`), commented-out code;
   - `VITE_*` or `NEXT_PUBLIC_*` variables that hold something secret.
7. **Database.**
   - New migrations run on a fresh local database and roll back (starter A: `php artisan migrate:fresh --seed`, then `php artisan migrate:rollback --step=1` and `php artisan migrate`; B: `go run ./cmd/api migrate` and `rollback`; C: `npx prisma migrate reset` on the local database only).
   - Before a release, list what will run in production (`php artisan migrate --pretend`, `prisma migrate status`, goose status) and check it against `references/backend/database-conventions.md`, section "Migrations on a live database".

   Never point these commands at a shared or production database.
8. **Diff review.** Read every changed file once more for:
   - unintended edits;
   - missing error handling and the error states of the UI;
   - edge cases from the spec;
   - text that breaks `rules/global/writing-and-visual-style.md`.

## Output

A report in the chat (and in the feature spec or `docs/release-checklist.md` when the stage asks for it):

```
Verifikasi: <app> pada <commit>

Build       LULUS   npm run build
Tipe        LULUS   npm run types:check, composer types:check
Lint        LULUS   npm run check, composer lint:check
Tes         LULUS   php artisan test (101 lulus), npm test (18 lulus)
Dependensi  CATATAN check-deps: larastan 3.13.2 tunggu sampai 2026-10-30
Rahasia     LULUS   tidak ada temuan di diff
Database    LULUS   migrate:fresh --seed, rollback 1 langkah
Diff        LULUS   12 file dibaca

Status: SIAP / BELUM SIAP
Yang harus diperbaiki:
1. ...
```

## Gate

Work is ready only when every phase passes, or a failing phase is accepted by Ferdi in writing (for example, a held major version recorded in an ADR). The Definition of Done and stage 8 quote this report.

## Verification

- Each line of the report names the command that produced it.
- Rerunning the listed commands on the same commit gives the same results.
- No phase was skipped without a reason in the report.

## Common mistakes

- Running only the tests and calling the app verified.
- Hiding failures by piping output to `tail` without checking the exit code.
- Searching the whole repository for secrets and drowning the report in vendor files; scan the diff and the files it touches.
- Running migration checks against a shared database.
- Treating a green CI run as production readiness; stage 8 adds `skills/production-audit/SKILL.md`.
