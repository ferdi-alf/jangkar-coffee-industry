---
name: import-skill
type: skill
scope: global
version: 0.1.0
status: draft
description: Use when Ferdi brings a skill from outside (a GitHub repository or folder with SKILL.md, references, scripts, or assets) to add to the workbench; reads every file first, reviews scripts for safety, maps the files to the workbench layout, rewrites the text to workbench rules, records the source and license, and validates.
depends_on: [writing-and-visual-style, engineering-principles, security-baseline]
stacks: []
verification: "An imported skill passes npm run validate (frontmatter, folder name, no em dash), lists its source and license in frontmatter, has the eight standard sections, and contains no script that was not read and approved"
---

# Import skill

Brings an outside skill into the workbench so it works like the others: same layout, same frontmatter, same rules. The workbench keeps the pattern, never a blind copy.

## Paths

- `skills/...`, `rules/...`, `references/...`, `templates/...`, `docs/...`, and `CHANGELOG.md` are workbench files. This skill runs inside the workbench repository only; never import into the workbench from another project's session.
- The downloaded source lives in a temporary folder outside the repository (the session scratchpad), never inside `skills/`.

## When to use

- Ferdi gives a GitHub URL, a zip, or a folder and says to add the skill ("tambahkan skill ini", "pakai skill dari repo ini").
- Ferdi asks to update a skill that was imported earlier (its frontmatter has `source`).

## Inputs

- The source: repository URL (with branch or commit when given), archive, or local path.
- Which part to take when the source holds several skills.

## Steps

1. **Fetch into a temporary folder.** Clone or download into a new, empty folder outside the repository. Note the commit hash. Ask Ferdi before downloading when the request did not name the source exactly.
2. **Read every file before using any of it.** SKILL.md, references, templates, scripts, assets, and the license. List them for Ferdi with sizes. Never run a script from the source while reading.
3. **Check the license.** Record it. If there is no license or it forbids reuse, stop and tell Ferdi; take only the idea in your own words, with no copied text.
4. **Review scripts.** For each script: what it reads, writes, and sends over the network, and which dependencies it installs. Keep only deterministic helpers that touch the project's own files. Drop anything that installs global packages, calls unknown hosts, reads secrets, or edits files outside the project. Report what was dropped and why.
5. **Map to the workbench layout.**

   | Source | Workbench |
   | --- | --- |
   | `SKILL.md` | `skills/<name>/SKILL.md` (name in kebab-case, equal to the folder) |
   | Long docs, examples | `skills/<name>/references/` |
   | Document or code skeletons | `skills/<name>/templates/` |
   | Deterministic scripts | `skills/<name>/scripts/` (Node.js ESM when possible, ADR-0002) |
   | Images, fonts actually used | `skills/<name>/assets/` |
   | Knowledge useful beyond this skill | a workbench `references/` or `rules/` asset instead, linked through `depends_on` |

   Drop folders the skill does not use. When an existing workbench skill already covers the job, propose merging into it instead of adding a near duplicate.
6. **Write the frontmatter** per `docs/frontmatter.md`: `name`, `type: skill`, `scope`, `version: 0.1.0`, `status: draft`, `description` (when to use it, in one sentence), `depends_on` (workbench assets it needs, including `writing-and-visual-style` when it writes text or UI), `stacks`, `verification`, and `source: { url, license, commit, retrieved }`. Fields the schema does not know (`allowed-tools`, `license`, `metadata`) are removed; their meaning moves into the body.
7. **Rewrite the body** in English (ADR-0004) with the eight sections: Paths (the standard text), When to use, Inputs, Steps, Output, Gate, Verification, Common mistakes. Apply the workbench rules while rewriting:
   - `rules/global/writing-and-visual-style.md`: no em dash, plain sentences, no emoji, one-hue gradients, illustrated empty states;
   - `rules/global/security-baseline.md` and the rule priority in `AGENTS.md`: the skill never overrides them;
   - class B decisions stay with Ferdi and the client; the skill proposes, never decides them;
   - examples use fictional names and data, never a real client.
8. **Resolve conflicts.** When the source contradicts a workbench rule, the workbench rule wins; list each conflict for Ferdi with the choice made.
9. **Validate and register.** Run `npm run validate`, `npm run build:manifest`, `npm run build:catalog-graph`, and `npm test`. Add the skill to `skills/README.md` when it is an entry point, add a `CHANGELOG.md` entry, and bump the workbench version with the next release.
10. **Clean up.** Delete the temporary folder. Commit as `feat(skills): import <name> from <source>`.

## Output

- `skills/<name>/` in the workbench layout, with `source` in the frontmatter.
- A short report for Ferdi: files taken, files dropped (and why), scripts kept, conflicts with workbench rules, license.

## Gate

Ferdi approves the report before the skill is committed. A skill with scripts stays `status: draft` until a project used it once (learning loop).

## Verification

- `npm run validate` is green, including the em dash check.
- Every kept script was read, and its effect is described in the skill.
- The catalog lists the skill and its dependencies.

## Common mistakes

- Copying the folder as is: unknown frontmatter fields, an em dash style, emoji headings, and rules that contradict the security baseline.
- Running the source's install script "to see what it does".
- Keeping two skills that do the same job under different names.
- Losing the source: without `source.commit` the next update cannot show what changed.
