---
name: domain-discovery
type: skill
scope: global
version: 0.5.1
status: draft
description: Use after kickoff when the domain has unfamiliar rules; runs the matching domain checklist modules and produces a glossary, sourced domain rules, lifecycles, and grouped client questions with proposed defaults, then stops at the gate.
depends_on: [domain-glossary, domain-rules, domain-lifecycle, questions-for-client, engineering-principles, domain-checklist-money, writing-and-visual-style]
stacks: []
verification: "A weaker model using this skill raises the money-domain questions of the SiBankSampah dry run, gives every rule a source and status, and confirms nothing without a client answer"
---

# Domain discovery

Pipeline stage 2 of 8. Makes the domain explicit before the PRD: what the words mean, which rules apply, and how records move between states. The AI proposes; only the client confirms.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- The brief says "Perlu domain discovery: ya".
- The domain has rules the team does not already know: prices, scoring, interest, fees, eligibility, quotas, schedules, legal duties.

Skip it (and say so in the brief) for domains with no special rules, such as a simple company profile.

## Inputs

- `input.md`, `docs/00-brief.md`
- `docs/questions-for-client.md` with the client's kickoff answers
- Any client document Ferdi provides
- Domain checklist modules in the workbench `references/domain-checklists/` (`.workbench/references/domain-checklists/` in a synced project; not inside this skill's folder; see step 3)

If kickoff questions marked blocking are still open, stop and ask Ferdi whether to continue with them open.

## Steps

1. **Record answers.** For every question the client answered: copy the answer verbatim and set status `dijawab`. If an answer changes an earlier document (the brief), update that document now and keep a list of the changes for the gate report.
2. **Check the answers** before using them (see "Answer check" below). Add follow-up questions for anything incomplete or contradictory.
3. **Pick checklist modules.** Read `references/domain-checklists/README.md` (the workbench folder named in Inputs) and select every module that applies. Example: anything with a balance, payment, fee, or price uses `money.md`. Write the selected modules at the top of the "Hasil checklist domain" section in `docs/domain/rules.md`. If no module applies, write "Tidak ada modul yang relevan" with the reason. A matching module with status `planned` is not run: record it as `{module}: modul planned, dilewati` and report it at the gate.
4. **List domain concepts:** actors, things, measurements, money flows, time rules, statuses.
5. **Glossary.** Write `docs/domain/glossary.md` from `templates/domain/glossary.md`. Choose one English code name per term and never change it later without updating every document.
6. **Rules.** Write `docs/domain/rules.md` from `templates/domain/rules.md`:
   - One testable statement per rule, with numbers and units.
   - **Source** is the input, a client answer (Q-xxx), or a client document. Common practice or your own knowledge is allowed only as a proposal: status `asumsi` plus a question.
   - **Status** is `terkonfirmasi` only when the source is the client.
   - **Status** `turunan` is for a direct logical consequence of confirmed rules or answers that adds no new number, limit, or policy choice. Its source names the parent rules or answers and the reasoning. Anything that needs a choice is `asumsi`.
   - Give one worked example with numbers for every calculation rule.
7. **Run the checklist.** Go through every item of every selected module. Record each item in "Hasil checklist domain" as R-xxx, Q-xxx, or `tidak relevan` with a reason. Do not skip items. Conditional items and assumptions taken from the brief follow "Using modules" in `references/domain-checklists/README.md`.
8. **Lifecycles.** Write `docs/domain/lifecycle.md` from `templates/domain/lifecycle.md` for every entity that has a status. List who may trigger each transition and which rule governs it. For each transition ask: can the actor be the owner of the record (see the dual-role items of the money module)?
9. **Questions.** Add new questions to `docs/questions-for-client.md` following its template: grouped by topic, one question per ID, blocking or non-blocking, and a proposed default answer for each. Every `asumsi` rule links a question. Order blocking questions first, keep dependent questions together ("Bergantung pada"), and when more than 15 new questions are blocking, propose batches to Ferdi (batch 1 = only what blocks the PRD).
10. Stop at the gate.

## Answer check

Run this whenever answers come in (step 2), at this stage and every later stage:

- **Complete?** An answer that picks an option but leaves a number, a list, or a name open ("percentage, changeable" without the percentage; "several roles" without naming them) gets a follow-up question. Do not confirm a rule from an incomplete answer.
- **Contradiction?** Compare each answer with earlier answers and the input. Example: one answer says mistakes are fixed by corrections, another does not list corrections among balance changes. Ask one question that names both answers.
- **New consequences?** An answer can create new cases (multi-role → own-account transactions; single approver → who approves for them). Add questions for them.
- **Skipped?** A question the client did not answer stays `terbuka`. Ask it once more, then report it at the gate. Never fill it with the proposed default unless the client or Ferdi says so.

## Output

All text follows `rules/global/writing-and-visual-style.md`: no em dash, plain sentences, no emoji.

- `docs/domain/glossary.md`
- `docs/domain/rules.md`, including "Hasil checklist domain"
- `docs/domain/lifecycle.md`
- Updated `docs/questions-for-client.md` and, if answers changed it, `docs/00-brief.md`

## Gate

Stop and report to Ferdi: the selected checklist modules, the number of rules, how many are `terkonfirmasi`, `turunan`, and `asumsi` (list each `turunan` rule with its reasoning), the new blocking questions, and every change made to an earlier document (which document, what changed, which answer caused it). Do not write the PRD until the client answers or Ferdi says to proceed.

## Verification

- Every item of every selected checklist module has a result (R-xxx, Q-xxx, or `tidak relevan` with a reason).
- Every rule has a source and a status.
- No rule is `terkonfirmasi` unless its source is the input, a `dijawab` question, or a client document.
- Every `turunan` rule names its parents and adds no number, limit, or policy choice of its own.
- Every `asumsi` rule links an open question; every question has a proposed default answer.
- No proposed default drops scope the input or an answer mentions, unless it is marked "⚠ Mengurangi scope".
- Every term used in rules and lifecycles exists in the glossary.
- Every lifecycle transition names an actor.

## Common mistakes

- Marking common practice as confirmed (what is "usual" for this kind of business is not a client answer).
- Skipping checklist items because the answer seems obvious.
- Confirming a rule from an incomplete answer.
- Proposing a default that quietly removes something the client asked about ("no fees" when the input mentions fees).
- Rules without numbers ("the minimum balance is enough") that cannot be tested.
- Designing tables or screens here. Stay in domain language.
- Renaming a code name later without updating the other documents.
