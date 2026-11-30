---
name: security-audit
type: skill
scope: global
version: 0.2.0
status: draft
description: Use for security questions, a focused vulnerability review of a feature diff, or, only when Ferdi asks for it, a full source audit of a project; reports a finding only when a real trust boundary fails with a concrete result, separates confirmed, needs-validation, and rejected records, keeps the verifier independent from the finder, and never probes live systems.
depends_on: [security-baseline, security-checklist, external-resources, dependency-currency]
stacks: []
verification: "Every reported finding names the lower-trust principal, the crossed boundary, the affected resource, and an observed or owner-observable result; needs_validation records carry no severity; a full audit's findings.json and coverage-ledger.json pass scripts/validate-audit.mjs; nothing was sent to a deployed system"
source:
  url: https://github.com/cloudflare/security-audit-skill/tree/main/skills/security-audit
  license: MIT
  commit: c1c8a8c1471069fb0e188eeaff69b8e8db6564a8
  retrieved: "2026-10-27"
---

# Security audit

Find vulnerabilities that violate a real trust boundary, then give the owner the source evidence, a safe reproduction, a priority, and the smallest effective fix. This is a defensive, source-first workflow. A candidate without a concrete affected principal, resource, or security outcome is not a confirmed finding.

Adapted from Cloudflare's `security-audit` skill (MIT, `LICENSE` in this folder). The references keep Cloudflare's attack classes and phase instructions nearly verbatim; this file adds how the workbench uses them.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` and `scripts/...` paths that exist inside this skill's folder are read from there first.

## When to use

The skill has two modes. Loading it does not authorize the full workflow or creating files.

- **Guidance mode** (default). Security questions, a focused review, triage of a reported issue, or checking one feature. In the pipeline: stage 7, for every feature that touches authentication, authorization, uploads, payments, webhooks, outbound URLs, exports, or AI features, review the feature diff with the relevant attack classes. Use only the parts that apply; do not run the six phases or write audit files. Focused helper agents may be used and report back to the current task.
- **Full audit mode**. Only when Ferdi explicitly asks to audit or pen-test a codebase, asks for a full or end-to-end security review, or asks for report files. In stage 8, recommend a `quick` or `standard` run for an app that holds personal data, payments, or several tenants; Ferdi decides.

If the request could mean either mode, ask one focused question before creating files.

Not for: release readiness in general (`skills/production-audit/SKILL.md`), the per-feature build checklist (`references/backend/security-checklist.md`), or probing a deployed system (never).

## Scope

Imported companions, in `references/`, chosen in reconnaissance by the boundaries actually found:

| File | Use when the target has |
| --- | --- |
| `attack-classes.md` | Every target: injection, access control, files, crypto and secrets, business logic, feature abuse, chained trust, wildcard, and the "obvious things" sweep |
| `web-protocol-and-auth.md` | HTTP apps and APIs, proxies and caches, sessions and CSRF, JWT, OAuth/OIDC, MFA, passkeys, account recovery, API keys |
| `client-side.md` | SPAs, DOM rendering, `postMessage`, WebSockets, CORS, service workers, browser storage |
| `supply-chain-and-release.md` | Dependencies, CI workflows, build and release, plugins |
| `cloud-and-deployment.md` | Docker, compose, ingress, managed storage, environment overlays, edge or serverless |
| `protocols-rpc-and-messaging.md` | Webhooks, queues and jobs, brokers, realtime channels |
| `resource-exhaustion-and-availability.md` | Uploads, search, exports, imports, queues, paid API calls |
| `data-isolation-and-lifecycle.md` | Owner or tenant data, caches, search, exports, soft delete, restore, migrations |
| `ai-and-llm.md` | Chat, RAG, agent tools, MCP, model output that reaches a sink |

Cloudflare's native and mobile companions (memory safety, binaries, desktop and mobile IPC) are not imported: they are outside the workbench stacks. Record such a surface as `out_of_scope` and tell Ferdi.

## Inputs

- The target: the project repository root, or the feature diff (`git diff <base>...HEAD`) in guidance mode.
- `docs/02-system-design.md` (auth, tenancy, hosting from class B questions 7a and 7b), `docs/external-services.md`, and the feature spec when there is one.
- Full audit only: the profile (`quick`, `standard`, `deep`), the scope, and an agent budget, agreed with Ferdi before the first agent starts; prior runs under the output directory.

## Steps

### Both modes

1. **Apply the execution safety rules.** Source inspection is read-only. Target-controlled builds, tests, processes, browsers, and fixtures run only inside an OS-enforced sandbox with all of these controls:
   - no external network (an isolated loopback namespace only when the check needs local client and server traffic);
   - an empty environment populated from an explicit allowlist with safe values, with scratch-local `HOME`, temporary directories, and caches;
   - a read-only target and toolchain, writes only inside the assigned `scratch/` directory;
   - explicit low CPU, memory, process, file-size, disk, and wall-clock limits.

   Do not install dependencies or let builds fetch them; use what is already in `vendor/` and `node_modules/`. Use dummy principals, fixtures, and secrets. Never probe deployed endpoints, staging, external services, shared infrastructure, production identities, or other users' data; never spend paid API quota or test availability. If a control cannot be enforced, do not execute target code: keep the lead as `needs_validation` with the missing capability as its blocker.

   **Projects built through the workbench pipeline** are Ferdi's own code, and their test suite already runs at every stage (`skills/verification-loop/SKILL.md`). The audit itself stays source-only. A `needs_validation` lead that local behavior can settle becomes a failing regression test in the fix flow (`skills/tdd-workflow/SKILL.md`): the record turns `confirmed` once that test fails for the stated reason on dummy data, and is closed when it passes after the fix. No Docker is needed for this.

   **Code from outside the pipeline** (a client's existing repository, a third-party package, a contributor's branch) gets the full sandbox rule. On Ferdi's Windows machine there is no OS sandbox by default, so such audits are source-only and execution-dependent leads stay `needs_validation`. When Docker is available and Ferdi approves it for that audit, one container satisfies the controls: `docker run --rm --network none --read-only -v <target>:/src:ro -v <scratch>:/scratch --tmpfs /tmp --memory 1g --cpus 1 --pids-limit 128 --env-file <allowlist> <local image already present>`. Never pull an image or package for the audit without Ferdi's approval (`rules/global/external-resources.md`).

2. **Require a boundary and a result.** For every candidate name the lower-trust principal, the accepted input or action, the intended control, the crossed boundary, the affected principal or resource, and a concrete observed or owner-observable result. A missing best practice, guessed deployment behavior, a generic crash, or self-impact is not a finding.

3. **Use bounded local evidence.** Static analysis establishes the source path. Inside the sandbox, settle behavior with the narrowest check: an existing feature test, a minimal harness, a small fixture, a dummy-tenant request in a local test. Stop at the minimum effect (a wrong return value, an unauthorized dummy record, a policy difference).

4. **Respect source visibility.** Proxy, CDN, hosting panel, provider, browser, identity, and broker settings are real controls. When one is decisive and not in the repository, do not assume either way: record `needs_validation` with the exact missing fact and a safe check Ferdi or the host owner can observe.

5. **Separate priority from certainty.** Only `confirmed` records get severity; overall severity never exceeds the demonstrated impact. `needs_validation` is a specific blocked hypothesis, never a parking place for a hunch, and has no severity. Anchors:

   | Severity | Anchor |
   | --- | --- |
   | `critical` | An unauthenticated actor gains code execution, full data-store access, or takeover of arbitrary accounts |
   | `high` | An actor fully defeats an explicit control with real consequences: authentication bypass, cross-tenant read or write, stored script execution affecting other users, authenticated code execution, an unauthenticated remote stop of a shared service |
   | `medium` | A real boundary violation with limited blast radius, uncommon preconditions, or a narrow resource set |
   | `low` | Disclosure of non-secret internals, or an effect that needs sustained effort for minimal gain |
   | `informational` | A confirmed minimal-impact observation, useful mainly as a step inside a larger finding |

   The high and medium discriminator: does the result fully defeat an explicit control for an action with real consequences, or only weaken it? If you cannot state the concrete damage, the severity is lower than it feels.

6. **Keep baseline deviations separate.** A gap against `rules/global/security-baseline.md` with no reachable boundary result (a missing header, a cookie flag, a rate limit with no shared impact) is not a vulnerability under this skill, and it is not dropped either: list it under "Penyimpangan baseline" (baseline deviations). It still blocks the Definition of Done and is fixed like any other open checklist item.

7. **Recommend the smallest effective source fix.** Name the invariant and the narrowest change at the last trusted decision point, with a regression test. The audit describes fixes; it never edits the target. Fixes go through the normal feature flow (`skills/tdd-workflow/SKILL.md`).

### Guidance mode

8. Pick the companions from the Scope table that match the boundaries in the diff, and work through their core discipline, the relevant classes, and their validation rules. Answer Ferdi in Indonesian with the result per candidate: `terkonfirmasi` (confirmed), `perlu validasi` (needs_validation), or `ditolak` (rejected), plus baseline deviations. Write nothing unless Ferdi asks.

### Full audit mode

9. Agree on profile, scope, and budget with Ferdi, then follow `references/full-audit.md` (setup, write isolation, prior runs, profiles, budget) and the six phases:
   1. Reconnaissance: `references/reconnaissance.md`.
   2. Coverage-led hunting waves: `references/hunting.md` with `references/attack-classes.md` and the selected companions.
   3. Candidate validation by a fresh verifier: `references/validation-and-reporting.md`.
   4. `findings.json`, validated with the schema and both validators.
   5. Independent record verification by fresh agents.
   6. Reports derived from the verified records.

   Platform terms: the "Task tool" is Claude Code's Agent tool; a `research` agent is an `Explore` agent (read-only); a `general` agent is a `general-purpose` agent. The parent (this session) is the only writer of shared run files.

### Validators

10. Validate with the wrapper, which runs Cloudflare's validators on every OS (`scripts/validate-audit.mjs`; on Windows it replaces their POSIX-only safe open with an lstat check and calls the same validation code):

    ```bash
    node <skill-dir>/scripts/validate-audit.mjs ledger <output-dir>/coverage-ledger.json
    node <skill-dir>/scripts/validate-audit.mjs findings <output-dir>/findings.json
    ```

    The validators only read the given file. Fix every error before continuing; a pass proves format and ledger consistency, not the findings.

## Output

- **Guidance mode:** an Indonesian answer in the conversation; nothing written.
- **Full audit mode:** a run folder outside the project repository, `~/security-audit/<repo-name>/run-<N>` by default, because vulnerability details must never be committed. A folder inside the project is allowed only when Ferdi chooses it and git ignores the whole folder.
  - `run-metadata.json`, `architecture.md`, `coverage-ledger.json`, `findings.json`: English, for the validators and later runs.
  - `REPORT.md`, `FINDINGS-DETAIL.md`, `NEEDS-VALIDATION.md`: Indonesian, for Ferdi (ADR-0004). Severity values stay as the English words with the meaning in Indonesian, and the report adds a "Penyimpangan baseline" section after the hardening notes.
  - A short summary for Ferdi: confirmed findings by severity, needs-validation leads with the fact Ferdi must check, baseline deviations, coverage limits, and one next step. The project repository gets only the follow-up tasks (feature specs or backlog items), without exploit detail.

## Gate

- Ferdi starts a full audit and approves its profile and budget. Running outside code in Docker needs Ferdi's approval per audit; the regression tests of a pipeline project run in the normal fix flow.
- Ferdi decides which findings are fixed before release; `critical` and `high` block a release unless Ferdi records an accepted risk in an ADR.
- Nothing in this skill deploys, probes, or publishes.

## Verification

- Each confirmed finding names principal, boundary, affected resource, source trace, local reproduction, and observed result; each needs-validation lead names its exact blocker and a safe check; none of them carries severity.
- The verifier of every candidate is not the agent that found it.
- Both validators pass on the final files (full audit).
- The run folder is outside the repository or ignored by git.

## Common mistakes

1. Checklist deviations presented as vulnerabilities, or dropped instead of listed as baseline deviations.
2. Defense-in-depth advice with no reachable boundary violation.
3. Testing against staging or production where bounded local evidence is not enough.
4. Guessing provider, proxy, browser, identity, or hosting behavior that is not in the source.
5. Treating intended same-principal authority or self-impact as a cross-boundary result.
6. Reporting a stronger effect than the one observed.
7. Prose-only hunter results that cannot be deduplicated or verified.
8. Re-reporting unchanged prior confirmed records, or letting them anchor the hunt.
9. Giving severity to `needs_validation` records.
10. Writing the report before independent verification, or letting the prose and the JSON disagree.
11. Running Cloudflare's `.cjs` validators directly on Windows (they refuse to run there); use the wrapper.
