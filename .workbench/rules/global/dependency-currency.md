---
name: dependency-currency
type: rule
scope: global
version: 0.1.1
status: draft
description: Every project runs on the latest LTS runtime and the latest stable languages, frameworks, libraries, Docker images, and tools, at least seven days old, checked against official documentation because syntax and security change over time.
depends_on: [security-baseline]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "npm run deps:check in the project reports no outdated or vulnerable dependency, or each one held back is recorded in a project ADR with its reason and next check date"
---

# Dependency currency

Code in the workbench (references, starters, skills) shows patterns. It does not decide versions. Languages, frameworks, and libraries change their syntax and APIs, and new vulnerabilities appear after any example was written. Every project therefore runs on current, supported, secure versions, and the AI keeps it that way.

## Versions

1. **Runtimes use the latest LTS**: Node.js Active LTS. Where a runtime has no LTS line (Go, PHP), use the latest stable release that is still supported.
2. **Everything else uses the latest stable release**: languages, frameworks (Laravel, Next.js, React, Fiber, Express), libraries, Docker base images, databases, and tools (TypeScript, ESLint, test runners, linters).
3. **No pre-releases** in a project: no alpha, beta, RC, canary, nightly, or `next` tags.
4. **Seven-day wait.** Use a release only once it is at least seven days old; a new release can be pulled or compromised in its first days. Exception: a security patch for a vulnerability the project is exposed to, applied after reading its changelog.
5. **Pin what you ship.** Commit lockfiles (`package-lock.json`, `composer.lock`, `go.sum`). Write explicit Docker image tags (`node:24-alpine`, `postgres:18-alpine`), never `latest`. Declare the toolchain (`engines.node`, `toolchain` in `go.mod`, `php` in `composer.json`).

## Before writing code

- Read the official documentation of the version in use before writing code that depends on an API, a configuration file, or a CLI. The workbench examples may show older syntax.
- Never use a deprecated API, option, or package when a supported replacement exists. If the docs mark something deprecated, use the replacement and note it in the report.
- When an example in `.workbench/references/` disagrees with the current docs, follow the docs and propose an update to the workbench (learning loop).

## When to check

| Moment | Action |
| --- | --- |
| Pipeline stage 6 (foundation), after the starter is copied | `node <workbench-root>/scripts/check-deps.mjs --project .`, upgrade everything to the current versions, fix breaking changes, quality gate green |
| Start of every feature (stage 7) | Check again; upgrade patch and minor versions; plan majors as their own task |
| Before a release (stage 8) | Check again, including `npm audit`, `composer audit`, `govulncheck`, and the Docker image tags |
| Workbench maintenance | `npm run deps:check` in the workbench; starters and packages stay current, because projects copy them |

## Tools

| Stack | Outdated | Vulnerabilities |
| --- | --- | --- |
| npm | `npm outdated` | `npm audit` |
| Composer | `composer outdated --direct` | `composer audit` |
| Go | `go list -m -u all` | `govulncheck ./...` |
| Docker | Image tags in `Dockerfile` and compose files, checked against the registry | Scanner of the registry or CI |

Neither Composer nor npm enforces the seven-day rule on its own. Update named packages (`composer update vendor/package`, `npm install package@version`), use `composer update --lock` when only a constraint changed, and add `--before=<date seven days ago>` to `npm install` or `npm update` when many packages move at once. A bare `composer update` or `npm update` pulls releases from today.

`node <workbench-root>/scripts/check-deps.mjs --project <dir>` (`npm run deps:check` inside the workbench) runs these checks in one pass and prints what to upgrade, what must wait for the seven-day rule, pre-releases, untagged Docker images, runtimes behind the latest LTS or stable, and vulnerability counts. It is read-only. `--strict` exits with 1 when something needs action; `--offline` reads declared versions and Docker tags only.

## When a version cannot move

A major upgrade may be blocked (a plugin or a peer dependency does not support it yet). Keep the previous major, and record it in a project ADR: the package, the version held, the reason, and the date to check again. Never hold a version that has a known vulnerability the project is exposed to; find another fix or escalate to Ferdi.

## Limits

- Installing or upgrading a runtime globally on Ferdi's machine (PHP, Go, Node.js) needs Ferdi's permission. In the project, declare the version and use Docker or the toolchain mechanism of the language.
- Upgrades follow the quality gate: lint, typecheck, tests, build, and the security checks stay green.
