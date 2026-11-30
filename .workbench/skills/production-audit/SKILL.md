---
name: production-audit
type: skill
scope: global
version: 0.2.0
status: draft
description: Use in pipeline stage 8 or when Ferdi asks whether an app is ready to ship; gathers local evidence (diff, quality gate, migrations, env documentation, health checks, rollback path), reviews five risk lenses, scores readiness with hard caps, and lists blockers, fixes, evidence checked, and evidence missing.
depends_on: [verification-loop, security-checklist, security-audit, db-conventions, performance, security-baseline, definition-of-done]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "An audit names every file and command it used as evidence, applies the score caps, lists blockers before anything else, and ends with one concrete next action; it never sends code or data to an outside service"
source:
  url: https://github.com/affaan-m/ECC/tree/main/skills/production-audit
  license: MIT
  commit: 90606c8315ee09cafc303515c5f33024db6b9882
  retrieved: "2026-10-26"
---

# Production audit

A readiness pass for a release. Green tests say the code does what the tests ask; this audit asks what breaks once real users, real data, and a real server are involved. It produces a decision for Ferdi, not a certificate.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- Pipeline stage 8, after `skills/verification-loop/SKILL.md` passed.
- Ferdi asks "siap rilis?", "apa yang bisa rusak di production?", or a demo for the client is close.

Not for line-level secure coding during a feature (that is `references/backend/security-checklist.md` in stage 7) and not a legal or compliance audit.

## Inputs

- The release branch or commit and the previous release tag.
- The latest verification report.
- `docs/02-system-design.md` (hosting, auth, tenancy, jobs), the stack profile section "Env and deploy" in `references/architecture/`.
- A deployed staging URL, when Ferdi names one.

## Steps

1. **Fix the scope.** What ships: apps, migrations, jobs, scheduled tasks, environment changes. `git log --oneline <last-tag>..HEAD` and `git diff --stat <last-tag>...HEAD`.
2. **Collect local evidence only.** Read the files and run read-only commands. Do not run remote scanners, `npx <tool>@latest`, or upload code, logs, or data to an outside service unless Ferdi approves that tool and that data flow.
3. **Review the five lenses.** Answer each question with evidence (file, command, URL) or "tidak ada bukti".

   **Security and access**
   - Public, member, and admin routes are separate, and authorization runs on the server for every sensitive action.
   - Secrets are absent from the client bundle, logs, examples, and git history.
   - Rate limits, CSRF, CORS allowlist, security headers, trusted proxies, and upload validation match `references/backend/security-checklist.md`.
   - For an app with personal data, payments, or several tenants: the summary of a `skills/security-audit/SKILL.md` full run (profile `quick` or `standard`) when Ferdi approved one; otherwise "audit keamanan penuh belum dijalankan" goes under evidence missing.

   Classify every security item the way `security-audit` does:
   - `terkonfirmasi` (confirmed): a source trace plus a reproduced or owner-observed result across a real boundary. Rate it with the severity anchors of that skill.
   - `perlu validasi` (needs validation): source-grounded, but a decisive fact is outside the repository (proxy or CDN rule, hosting panel setting, provider policy). Name the fact and who checks it. No severity.
   - Penyimpangan baseline (baseline deviation): a gap against `rules/global/security-baseline.md` with no reachable boundary result, such as a missing header. Not a vulnerability, still a release item.

   **Data integrity**
   - Migrations run forward on a copy of production data and have a recovery path (`references/backend/database-conventions.md`, "Migrations on a live database").
   - Destructive changes, backfills, and imports are staged.
   - Writes, jobs, and webhook handlers are safe to retry (idempotency keys, unique constraints, status checks).
   - Money and stock follow `references/domain-checklists/money.md`.

   **Payments and webhooks** (when the product has them)
   - Signatures are verified before the payload is trusted.
   - Duplicate and out-of-order deliveries are handled.
   - Test and live credentials are separate.

   **Operations**
   - The app starts from a clean checkout with the documented commands.
   - Required environment variables are listed (names only) and fail fast when missing.
   - A health check proves the database and other dependencies are reachable.
   - Logs carry `request_id` and no personal data or secrets.
   - Backups exist, a restore was tried, and the deploy and rollback steps name who does them.

   **User experience**
   - The critical journeys work on desktop and phone width.
   - Loading, empty, filtered-empty, error, and no-access states exist on every page in scope (`references/frontend/ui-behavior.md`).
   - A failed critical action tells the user what to do next.

4. **Score** from 0 to 100, then apply the caps:

   | Band | Score | Meaning |
   | --- | --- | --- |
   | Diblokir | 0 to 49 | Do not ship until the blockers are fixed |
   | Berisiko | 50 to 69 | Only for an internal trial or a small group |
   | Bisa rilis dengan catatan | 70 to 84 | Ship if Ferdi and the client accept the listed risks |
   | Kuat | 85 to 100 | No blocker found in the available evidence |

   Cap at 49 when a confirmed `critical` or `high` security finding is open (unless Ferdi recorded an accepted risk in an ADR). Cap at 69 when any of these is true: sensitive data without authorization, payment or fulfillment webhooks that are not idempotent, migrations that cannot run safely, a secret in the bundle, logs, or repository, no rollback path for a high-impact release. Cap at 84 when the quality gate is not green or a critical journey was not tested end to end.
5. **Write the result** in `docs/release-checklist.md` (stage 8) and summarize it for Ferdi.

## Output

Lead with one sentence, then the lists, in Indonesian for Ferdi:

```
Audit produksi: 76/100, bisa rilis dengan catatan; dua risiko utama: retry webhook pembayaran belum idempoten dan langkah rollback migrasi belum ditulis.

Pemblokir:
- ...
Perbaikan bernilai tinggi:
- ...
Bukti yang dicek:
- `routes/api.php`, `php artisan test` (101 lulus), `docs/02-system-design.md`
Bukti yang belum ada:
- uji restore backup
Langkah berikutnya: perbaiki idempotensi webhook `payment.succeeded`, lalu audit ulang.
```

## Gate

Ferdi decides the release. Deploying is done by Ferdi, or needs Ferdi's explicit permission for each deploy.

## Verification

- Every lens has answers with evidence or an explicit "tidak ada bukti".
- The caps were applied and the score band matches the blockers.
- Nothing left the machine without Ferdi's approval.

## Common mistakes

- A score without the evidence behind it.
- Treating green CI as readiness.
- Listing strengths at length; the useful part is the remaining risk and the next action.
- Ending with a vague offer instead of one concrete next step.
- Running a scanner from the internet "to be thorough".
- Calling a missing header or cookie flag a vulnerability, or giving severity to an item that still needs validation.
