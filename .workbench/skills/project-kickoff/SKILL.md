---
name: project-kickoff
type: skill
scope: global
version: 0.7.1
status: draft
description: Use when starting a new project from a title, goal, scope, and stack (design direction optional); produces docs/00-brief.md and the first client questions, then stops at the gate.
depends_on: [brief, questions-for-client, engineering-principles, writing-and-visual-style, hosting-capabilities, external-resources]
stacks: []
verification: "Dry run produces a brief and questions file with all 9 class B decisions, the volume and legacy-data questions, and stops at the gate"
---

# Project kickoff

Pipeline stage 1 of 8. Turns a short project input into a brief and a list of questions for the client. It decides nothing that belongs to the client.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- A new project starts, from an empty folder or a folder with only an input note.
- Ferdi says "kickoff", "mulai project", or gives a title + goal + scope + stack.

Do not use it to write features, pages, or a data model. Those are later stages.

## Inputs

Required (ask for anything missing before writing):

1. Title
2. Description and goal
3. Scope: main web, landing page, admin dashboard, API, mobile, interactive experience or showcase
4. Stack: the one Ferdi named or the one the existing codebase uses. When it is missing, ask; never pick one (`skills/start-project/SKILL.md`, N3, ADR-0059).

Optional: design direction. Do not block on it and ask no design questions; when missing, write "belum ada, diturunkan dari produk di stage 5" in the brief. Design direction is stage 5, where the style words come from the product (`references/frontend/design-intelligence.md`, design reasoning chain, step 0).

Save the input verbatim to `input.md` at the project root if it is not there yet.

## Steps

1. Read `input.md`. List every fact it states. Anything not stated is unknown.
2. Copy `templates/brief.md` to `docs/00-brief.md` and fill it with the stated facts only.
3. Copy `templates/questions-for-client.md` to `docs/questions-for-client.md`.
4. For each of the 9 class B decisions in `skills/project-kickoff/references/class-b-questions.md` (this skill's own folder, not the workbench `references/`; identity 3a and deletion 3b are separate, so are hosting 7a and database location 7b):
   - If the input already answers it, record the answer in the brief with the input as the source.
   - Otherwise add a question (Q-001, Q-002, ...) in client-friendly language under its topic, marked blocking, with the proposed default answer from the reference (complete, with numbers or names). Leave **Jawaban klien** unticked.
   - When a mobile app is in scope now, do the same for group 8 (mobile app). Record the answers so `start-project` passes `--mobile` to sync and scaffold.
5. Add scope questions. Always ask these two unless the input answers them:
   - **Volume:** how many users and how many records per month or year (sizes pagination, indexes, and hosting).
   - **Data lama:** is there existing data to bring in (Excel, an old system, paper), how much, and who cleans it.

   Then add questions for anything else ambiguous (who the users are, what "halaman X" means). Keep them few and concrete.
6. Fill "Asumsi" and "Risiko". Every assumption says what changes if it is wrong.
7. Decide "Perlu domain discovery?" with a reason. Answer "ya" when the domain has rules the team does not already know (pricing, scoring, interest, eligibility, scheduling, legal requirements).
8. Write "Langkah berikutnya": the blocking questions and what Ferdi must approve.
9. Stop at the gate.

## Output

All text follows `rules/global/writing-and-visual-style.md`: no em dash, plain sentences, no emoji.

- `input.md` (if it did not exist)
- `docs/00-brief.md`
- `docs/questions-for-client.md`

## Gate

Stop after writing the files. Report to Ferdi:

- The path of the questions file and the number of blocking questions.
- Whether domain discovery is needed and why.

Do not start domain discovery or the PRD until Ferdi returns the answers or says to proceed. If Ferdi says to use the proposed default for a question, set its status to `assumed` and record it in an ADR at the system design stage.

## Verification

- All 9 class B decisions appear in the brief, each either answered from the input or linked to a question.
- Volume and legacy data are answered by the input or asked.
- No question has a ticked or filled **Jawaban klien** that did not come from the client.
- Every question has one ID, one question, a topic, a blocking flag, and a complete proposed default answer.
- Every statement in the brief is either in `input.md` or listed under "Asumsi".
- No features, pages, tables, or endpoints appear in the brief.

## Common mistakes

- Ticking "Setuju" on the client's behalf. The proposed default is a suggestion, not an answer.
- Asking two things in one question; the client answers only one of them.
- Asking technical questions the client cannot answer ("UUID atau auto-increment?"). Ask about the consequence instead ("Apakah nomor data boleh terlihat berurutan di link?") and keep the technical term in "Kenapa ditanyakan".
- Writing a PRD inside the brief.
- Skipping a class B question because the answer "seems obvious".
