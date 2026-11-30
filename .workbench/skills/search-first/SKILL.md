---
name: search-first
type: skill
scope: global
version: 0.1.1
status: draft
description: Use before writing a helper, adding a library, or building an integration; searches the project, ui-react, the workbench, and package registries for something that already solves it, scores the candidates on fit, license, maintenance, size, and currency, and proposes adopt, extend, or build.
depends_on: [dependency-currency, engineering-principles, security-baseline, external-resources]
stacks: []
verification: "A search note lists the channels checked (and the ones that were not available), at least the project and ui-react, the candidates with their scores, and one decision with its reason; a new dependency appears as a level 2 finding in the feature spec"
source:
  url: https://github.com/affaan-m/ECC/tree/main/skills/search-first
  license: MIT
  commit: 90606c8315ee09cafc303515c5f33024db6b9882
  retrieved: "2026-10-26"
---

# Search first

Most utilities already exist: in the project, in `@workbench/ui-react`, in the workbench references, or as a maintained package. Searching first avoids a second copy of something the project has and a fragile copy of something a library does well. Adding a package is still a decision with a cost, so the search ends in a proposal, not an install.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- About to write a helper, hook, parser, formatter, or wrapper that is not specific to the domain.
- A feature needs a capability the project does not have yet (PDF export, charts, rich text, payments, maps, QR codes, queues).
- `feature-gap-analysis` found a need that a dependency might cover.

Skip it for code that only expresses the project's own business rules; no package knows them.

## Inputs

- The need in one sentence, with the constraints: stack, runtime (server, browser, both), size budget for browser code, license, and data that must not leave the system.

## Steps

1. **Check what is available to search.** Repository search is always available. Note when the package registry, GitHub, or the web cannot be reached, and say so in the result instead of reporting "nothing found".
2. **Search inside first, in this order:**
   1. the project (`rg` for the concept, not only the name; look at `lib/`, `components/`, `app/Support/`, `internal/shared/`);
   2. `@workbench/ui-react` modules (`packages/ui-react/README.md` or `.workbench/packages/ui-react`);
   3. workbench references and starters (upload, caching, realtime, API contract, formatting);
   4. what the framework already ships (Laravel helpers and first-party packages, Next.js built-ins, the Go standard library).
3. **Search outside** only when step 2 found nothing that fits: the package registry of the stack (npm, Packagist, Go modules) and the official ecosystem lists. Read the package page, the repository, and the changelog; never install to try it.
4. **Score each candidate** from 0 to 2 per line:

   | Criterion | What to check |
   | --- | --- |
   | Fit | Covers the need without heavy wrapping |
   | License | MIT, Apache-2.0, BSD, ISC, or another license Ferdi approved; GPL family and unknown licenses score 0 |
   | Maintenance | Release in the last year, issues answered, more than one maintainer for core pieces |
   | Currency | Latest stable at least seven days old works with the project's runtime and framework majors (`rules/global/dependency-currency.md`) |
   | Security | No open advisory, no install scripts that download binaries from unknown hosts, no telemetry by default |
   | Weight | Bundle size for browser code, transitive dependencies, native builds |
   | Overlap | Does not duplicate a library the project already has |

5. **Decide one of four:**

   | Signal | Decision |
   | --- | --- |
   | The project or ui-react already has it | **Reuse**: no new dependency |
   | A candidate scores well on every line | **Adopt** as is |
   | A good base needs project-specific glue | **Extend**: the package plus a thin wrapper in `lib/` |
   | Nothing fits or the need is small | **Build**: a small, tested function informed by what the search showed |

6. **Hosted services** (payment, messaging, maps, storage, managed databases) follow `rules/global/external-resources.md` as well: Ferdi creates accounts and provides keys, and the comparison table there adds cost driver, region, and lock-in.
7. **Hand the decision to the gap analysis.** A new dependency is a level 2 finding ("Usulan tambahan") with the package, version, license, size, and reason. Install it only after Ferdi ticks it, then follow the currency rule: latest stable, lockfile committed.

## Output

A short note in the feature spec under "Gap analysis" (or in the chat for a small helper):

```
Kebutuhan: ekspor tabel ke Excel di sisi server (Laravel)
Dicek: proyek, ui-react, referensi workbench, Packagist (npm tidak relevan)
Kandidat: openspout/openspout 5.x (MIT, 11/14), maatwebsite/excel 4.x (MIT, 9/14: berat untuk kebutuhan ini)
Keputusan: Adopt openspout/openspout, menunggu persetujuan (level 2)
```

## Gate

No package is installed before Ferdi approves the level 2 finding. Reuse and Build decisions need no approval beyond the feature spec.

## Verification

- The note names the channels checked and those that were unavailable.
- The project and ui-react were searched before any registry.
- Every adopted package passes `node <workbench-root>/scripts/check-deps.mjs --project .` after installation.

## Common mistakes

- Writing a date, money, or phone formatter when the project's `lib/format` or ui-react already has one.
- Installing a large library for one function.
- Picking the most popular package without reading its license and last release.
- Reporting "no library exists" after a search that could not reach the registry.
- Adding a second library for something the project already does with another (two date libraries, two HTTP clients, two icon sets).
