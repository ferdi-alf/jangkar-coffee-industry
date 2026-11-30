---
name: start-project
type: skill
scope: global
version: 0.13.0
status: draft
description: Use when the working folder is empty (or holds only notes) and Ferdi describes something to build, or when a project synced from the workbench should continue its pipeline; saves the input, settles the stack, syncs the workbench into the project, then runs the eight pipeline stages one gate at a time.
depends_on: [project-kickoff, domain-discovery, write-prd, system-design, feature-gap-analysis, tdd-workflow, verification-loop, production-audit, security-audit, e2e-testing, build-landing-page, definition-of-done, feature-spec, security-checklist, performance, writing-and-visual-style, ui-behavior, navigation-and-loading, motion, composition, design-composition, ui-resources, gate-log]
stacks: []
verification: "From an empty folder and one project description, an agent writes input.md, asks only for missing kickoff inputs, syncs the workbench, produces the kickoff brief and questions, and stops at the kickoff gate; in a synced project it names the current stage before doing anything"
---

# Start project

Entry point of the workbench pipeline. It routes; the stage skills do the work. It never decides class B questions, features, or business rules on its own.

## Paths

- `input.md`, `docs/...`, `.workbench.json`, and `.workbench/...` belong to the project you are working in.
- **Workbench root**: the folder named in your global instructions (for example `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, `~/.gemini/GEMINI.md`). When this skill was read from `<root>/skills/start-project/SKILL.md`, the root is two folders up. When this skill runs from the `workbench` plugin, it is `${CLAUDE_PLUGIN_ROOT}`. If you cannot find it, ask Ferdi for the path; never guess.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Before the first sync, read them from the workbench root. After it, read them under `.workbench/...`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- The folder is empty, or holds only notes (`input.md`, a brief from the client, sketches), and Ferdi describes something to build: "mau buat ...", "bikin aplikasi ...", "kickoff".
- The folder has `.workbench.json` and Ferdi says "lanjut", "tahap berikutnya", or asks where the project stands.

Do not use it in an existing codebase without `.workbench.json` unless Ferdi asks to bring the workbench in. Then run only the sync (step N5), show the result, and ask which stage applies.

## Inputs

- Ferdi's message: the project description, in any length or language.
- Optional files already in the folder (client notes, screenshots, spreadsheets).

## Steps

### New project (no `.workbench.json`)

N1. **Save the input.** Write Ferdi's message verbatim to `input.md`. If `input.md` already exists, append the message under a dated heading; never rewrite what is there. List other files in the folder and mention them in `input.md` under "Lampiran".

N2. **Check the four kickoff inputs** (`skills/project-kickoff/SKILL.md`, section Inputs): title, description and goal, scope (main web, landing page, admin dashboard, API, mobile, interactive experience or showcase (one object or one place as the page)), stack. Design direction is optional. Ask for what is missing in one message, with a proposed answer for each so Ferdi can reply "ya".

N3. **Settle the stack (Must, ADR-0059).** In this order:

  1. Ferdi named a language or framework: use it as named, even when the workbench has no profile for it. Never map it onto the nearest profile (RP5 synced `nextjs-express` for "next js saja tanpa express").
  2. The folder already holds a codebase (`package.json`, `composer.json`, `go.mod`, `pubspec.yaml`, `Cargo.toml`, `pyproject.toml` or `requirements.txt`, `Gemfile`): read its stack and keep it unless Ferdi asks to change it.
  3. Neither: ask Ferdi in one message before anything else that depends on the stack. Offer two or three options, each with one reason tied to the input (hosting, realtime needs, team skills, an existing backend). The workbench profiles (`references/architecture/`, with `references/choosing-a-stack.md` in this skill's folder) are suggestions among them, and "lainnya" stays open. Never choose for him.

  The stack name passed to sync is lowercase kebab-case (`nextjs`, `sveltekit`, `django`). A stack without a workbench profile syncs the stack-agnostic assets only, and stage 6 starts from the framework's own setup instead of a workbench starter.

N4. **Ask about git.** If the folder is not a git repository, ask whether to run `git init`. Do not create remotes or push.

N5. **Sync the workbench** into the project:

    node <workbench-root>/scripts/sync-to-project.mjs --project . --stack <stack>

  This writes `.workbench/` (rules, skills, templates, references, recipes), the managed blocks in `AGENTS.md` and `CLAUDE.md`, and `.workbench.json`. From now on read workbench files from `.workbench/`. Show Ferdi the summary line the script prints. Add `--agent-tier strong` or `--agent-tier guided` when Ferdi named the model that will build the project; otherwise each session names its model and tier when a stage starts.

N6. **Run stage 1.** Follow `.workbench/skills/project-kickoff/SKILL.md` exactly, including its gate.

N7. **Stop.** Report the kickoff gate items and the next stage. Tell Ferdi that the next session in this folder continues with "lanjut".

### Continue (`.workbench.json` exists)

C0. Check the working folder. The session must run in the project folder (the one with `.workbench.json`): only there do the project's `AGENTS.md`, `CLAUDE.md`, and `.claude/agents/` load. When the session was opened elsewhere, for example in the workbench folder with the project reached through absolute paths, stop before any stage from 6 on and ask Ferdi to open a new session in the project folder. Real Project #1 was built that way and skipped most frontend references.

C1. Read `AGENTS.md`, `.workbench.json`, `docs/gate-log.md` when it exists, and the files in `docs/`. Name your model and tier (`agent_tier` in `.workbench.json` when set): a strong model designs with its own judgment and takes the workbench defaults as advice; a guided model follows the stage skills step by step.

C2. Find the current stage with the table below: the first stage whose output is missing or whose gate is not passed. A gate is passed when `docs/gate-log.md` has a row with Ferdi's approval, or the document records it (client answers ticked, ADRs accepted or assumed). An approval Ferdi gave in chat before the gate log existed counts when he confirms it; then write its row. When unsure, ask.

C3. Tell Ferdi in two or three lines: the stage just finished, its open items, and the stage you propose next. Wait for "lanjut" before starting it.

C4. Run that stage only, through its skill or `references/stages.md`, then stop at its gate. One stage per session.

## Stage map

| # | Stage | How | Output | Gate |
| --- | --- | --- | --- | --- |
| 1 | Kickoff | `skills/project-kickoff/SKILL.md` | `input.md`, `docs/00-brief.md`, `docs/questions-for-client.md` | Client answers the blocking questions, or Ferdi says to use the proposed defaults |
| 2 | Domain discovery (when the brief says "ya") | `skills/domain-discovery/SKILL.md` | `docs/domain/glossary.md`, `rules.md`, `lifecycle.md` | Rules confirmed by the client |
| 3 | PRD | `skills/write-prd/SKILL.md` | `docs/01-prd.md` | Ferdi approves the PRD |
| 4 | System design | `skills/system-design/SKILL.md` | `docs/02-system-design.md`, `docs/decisions/*` | Ferdi approves the design and the ADRs |
| 5 | Design direction | `skills/design-direction/SKILL.md` | Running slices of two directions in the real stack (`/arah/a`, `/arah/b`), `docs/design/asset-tools.json`, the independent reviewer rubric, then `docs/design/` (direction, reference analysis, tokens, component mapping, asset manifest) after the choice, recipe and UI MCP servers recorded in `.workbench.json` | Ferdi chooses the design direction on localhost and approves the navigation map |
| 6 | Foundation | `references/stages.md`, stage 6 | Apply the chosen direction to the whole app, shell and sidebar from the navigation map, local env and database, login | App runs and every quality check is green |
| 7 | Feature loop, per feature | `skills/feature-gap-analysis/SKILL.md`, then the vertical slice in `references/stages.md`, stage 7 (`skills/tdd-workflow/SKILL.md`, `skills/verification-loop/SKILL.md`, `skills/visual-qa/SKILL.md` for main pages, `skills/security-audit/SKILL.md` in guidance mode for sensitive features) | `docs/features/<feature>.md`, code, tests | Ferdi approves the gap proposal; the feature meets the Definition of Done, including Ferdi's visual approval of its main pages |
| 8 | Verification and release | `references/stages.md`, stage 8 (`skills/verification-loop/SKILL.md`, `skills/security-audit/SKILL.md` when Ferdi approves a full run, `skills/production-audit/SKILL.md`) | `docs/release-checklist.md` | Ferdi approves the release |

A landing page (scope "Landing page: ya") is built with `skills/build-landing-page/SKILL.md` after stage 5, as its own item in the feature loop.

## Output

All text follows `rules/global/writing-and-visual-style.md`: no em dash, plain sentences, no emoji.

- New project: `input.md`, `.workbench/`, `.workbench.json`, the managed blocks in `AGENTS.md` and `CLAUDE.md`, then the kickoff outputs.
- Continue: the outputs of the one stage that ran.
- Both: a new row in `docs/gate-log.md` for every gate decision.

## Gate

Every stage ends at its gate in the stage map. Report what was written, what is open, and what Ferdi must decide; then stop. Never chain two stages in one session, even when the next one looks small.

When Ferdi decides at a gate (approves, rejects, or asks for changes), write one row in `docs/gate-log.md` right away, from `templates/gate-log.md` when the file does not exist yet:
- the date, the stage or feature, and the gate;
- his decision in his own words;
- the model and effort of this session, or "effort tidak diketahui";
- notes, such as the items he dropped.

Never write the row before he answers, and never edit an old row. `/wb-status` and the next session read this log instead of guessing from the documents.

## Verification

- `input.md` holds Ferdi's words verbatim.
- The stack in `.workbench.json` is the one Ferdi named or approved.
- No document contains a class B decision that did not come from the client or from an `assumed` ADR approved by Ferdi.
- In a continued project, the report names the current stage before any file is written.

## Common mistakes

- Writing code, a data model, or pages in the first session. The first session ends at the kickoff gate. Stage 5 is the first stage that writes code: the two direction slices, with the starter scaffold (ADR-0063).
- Choosing the stack because it is the default. Ask, explain the options, and let Ferdi choose.
- Mapping a named stack onto the nearest workbench profile.
- Reading assets from the workbench root after the sync. The project is pinned to `.workbench/`; the workbench may have moved on.
- Editing files inside the workbench from a project session. Changes to the workbench go through the learning loop (`docs/learning-loop.md` in the workbench).
- Running project stages from a session opened in the workbench folder. The project's instructions and agents do not load, and the work drifts to memory instead of the pinned `.workbench/` copies.
- Reading a skill or reference only up to a heading (for example `sed` from `## Steps` to `## Output`). Gates and stop points sit at the end; read the whole file.
- Running a stage whose gate before it is still open, because the documents "look complete".
