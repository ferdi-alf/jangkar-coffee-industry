---
name: orchestration
type: skill
scope: global
version: 0.8.0
status: draft
description: Use at the start of any task larger than one small change; turns the request into a short intent, sorts unknowns into blocking, non-blocking, and conflict, routes to the right workbench skill, decides whether to delegate to subagents with a handoff contract, and merges their results only on evidence.
depends_on: [engineering-principles, agent-tool-safety, verification-loop, search-first, problem-mapping, context-economy]
stacks: []
verification: "Given the scenarios in references/scenarios.md, a weaker model names the right skill, asks only the blocking questions, delegates only where the delegation table says so, and never reports a subagent claim without checking its evidence"
---

# Orchestration

The step before every other skill. It decides what the request really asks for, which workflow handles it, and whether the work is split. Most tasks need no split: one session that reads the right files and follows one skill is the cheapest and most reliable path. Subagents are a tool for breadth, independence, and fresh eyes, not a default.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- At the start of a task that touches more than one file, more than one concern (UI, data, performance, security), or an unfamiliar part of the codebase.
- When the request is vague, uses the wrong term, or mixes several jobs ("rapikan dashboard, buat lebih modern, optimalkan query").
- When a task seems to need research, several reviews, or parallel work.

Skip it for a single small change with a clear target (fix a typo, rename a prop, change one validation rule). Do the change and verify it.

## Inputs

- The request, in Ferdi's words.
- The project state: `docs/` (brief, PRD, system design, feature specs), `.workbench.json`, and the code.
- `rules/global/engineering-principles.md` (decision classes, initiative levels, rule priority) and `rules/global/agent-tool-safety.md`.

## By model strength

Name your model and tier first (`AGENTS.md`, Using this workbench by model strength; `agent_tier` in `.workbench.json` overrides). A strong model in a capable harness uses these steps as a checklist next to its own judgment: the gates, the handoff contract, and the musts still hold. A guided model follows each step as written, names the skill before it starts, and asks Ferdi when a step is unclear instead of improvising.

## Steps

1. **Intent.** Place the request at its level first (`references/architecture/problem-mapping.md`, section 1): what is being decided, and whether it depends on a higher level that is still open. Then restate it as a short intent before touching code:

   | Field | Content |
   | --- | --- |
   | Target | The page, feature, module, or document |
   | Goals | What the result must achieve for its users, in one to three lines |
   | Constraints | Approved decisions, design system, stack, hosting, rules that apply |
   | Unknowns | What is missing, each sorted in step 2 |
   | Agent decides | What the AI may choose on its own (visual details, layout, internal structure) |
   | Needs a source | Facts that must come from Ferdi, the client, or the database (content, numbers, business rules, relations) |

   Read vague words through the project, not literally. "Keren" or "modern" asks for a deliberate visual direction within the chosen style, not new dependencies. "Realisasikan halaman X" asks for the whole feature loop (`feature-gap-analysis`), not only a table. A wrong term ("modal" for a drawer, "API" for a page) is mapped to what the code and documents show; mention the mapping in the plan. Write the intent into the plan or feature spec for large tasks; keep it in mind for small ones.

2. **Unknowns.** Sort each unknown with the rules that already exist:

   | Class | Means | Action |
   | --- | --- | --- |
   | Blocking | Class B, or initiative level 3: changes architecture, security, data shape, cost, or business behavior | Ask with a proposed default and stop the affected part |
   | Non-blocking | Class C, or initiative level 1: inside the brief and the workbench rules | Decide, state the choice and the reason, continue |
   | Conflict | The request contradicts an approved decision, a project rule, or a technical constraint | Apply the stronger rule (rule priority) and report the conflict |

   Ask only blocking questions. Moving every small choice to Ferdi is a failure of this step, and so is deciding a business rule silently.

   A term that is not in `references/glossary/dev-terms.md`, the project glossary, or the code is always a question, asked once with your best guess ("drawer tidak full = `SidePanel`?"). Ferdi's own names map through that glossary without a question.

3. **Route.** Pick the workflow:

   | Request | Skill |
   | --- | --- |
   | New project, empty folder, or "lanjut" in a synced project | `skills/start-project/SKILL.md` |
   | Feature, page, form, or "realisasikan halaman X" | `skills/feature-gap-analysis/SKILL.md`, then `skills/tdd-workflow/SKILL.md` |
   | Landing, company profile, or marketing page | `skills/build-landing-page/SKILL.md` |
   | Headlines, section text, calls to action, product or promo copy, "copy-nya kaku" | `skills/copywriting/SKILL.md` |
   | Mobile screen or flow, back behavior, "state hilang setelah kembali" | `skills/feature-gap-analysis/SKILL.md` with the "Mobile screen or flow" checklist; `references/mobile/navigation-and-back.md` and `state-continuity.md`; a navigation contract for complex flows |
   | Hero, signature section, dashboard home, "buat lebih kreatif", "jangan monoton" | `skills/design-composition/SKILL.md` |
   | Library, helper, service, or Docker image | `skills/search-first/SKILL.md` |
   | Security question or review of a sensitive feature | `skills/security-audit/SKILL.md` (guidance mode) |
   | Release readiness | `skills/production-audit/SKILL.md` |
   | Check finished work | `skills/verification-loop/SKILL.md` |
   | Adopt a skill from GitHub | `skills/import-skill/SKILL.md` |

   A request that spans several rows is split into tasks in that order. When no row fits, follow `rules/` and `references/` directly and say so in the plan.

4. **Delegate or not.** Decide per task:

   | Situation | Action |
   | --- | --- |
   | Small change, clear scope | Do it in this session |
   | Many files must be read to understand one system (existing components, relations, where a pattern lives) | One read-only explorer (`codebase-explorer`) |
   | Reviews that do not depend on each other (security, UX states, performance) | Parallel read-only reviewers, one per concern |
   | Steps that need the previous result (design before code, schema before endpoint) | Run in order; never in parallel |
   | Several changes to the same files | One writer (this session), then an independent review (`implementation-reviewer`) |
   | High risk (auth, money, permissions, migrations, production) | Plan, approval at the gate, implementation, independent review |

   A feature with an approved spec is built in the task waves of its "Rencana tugas" (`node .workbench/skills/feature-gap-analysis/scripts/check-feature-spec.mjs docs/features/NN-x.md --waves`):
   - A `builder` task goes to the `feature-builder` agent with a handoff contract filled from its row. The objective is its Tugas cell, and the allowed changes are its File cell. The required context is only its U, D, and A rows, the rules it names, and the files it changes. The output is the changed files and the V tests it ran with their output.
   - A `utama` task stays in this session: decisions, the composition of main pages, and shared files.
   - Tasks of one wave run at the same time only when the check shows no shared file, and never more than three at once. The next wave starts after the tests of this one are green.
   - A builder that reports a missing fact gets the answer from this session or from Ferdi, never from its own guess.

   Limits:
   - At most three subagents at the same time.
   - No subagent when the work fits comfortably in this session; every subagent starts cold and costs a full re-read.
   - Decisions, questions to Ferdi, and gates are never delegated.
   - This session is the only writer of shared files (docs, specs, task lists). Subagents are read-only unless they implement a file list that no other agent touches.
   - A subagent never receives secrets or more context than its contract names (`rules/global/agent-tool-safety.md`).
   - **No self-scheduled wakeups** (must, every model). Never schedule a wakeup, a cron job, or a loop (for example Claude Code's `ScheduleWakeup`, `CronCreate`, or `/loop`) unless Ferdi asked for a loop in this session. A background agent or task reports by itself when it ends: wait for its notification, never schedule a fallback for it. A wakeup that was scheduled anyway is cancelled before the turn ends. In RP4 a fallback `ScheduleWakeup` fired after the session had ended its turn and showed Ferdi an unrequested "/loop wakeup" (ADR-0051).

5. **Handoff contract.** Every delegated task gets the contract in `references/handoff-contract.md`: objective, scope (allowed and excluded), required context files, permission, output fields, and completion criteria. A request like "check the design" without a contract is not delegated.

6. **Merge.** When results come back:
   - Check each claim against its evidence (open the `file:line`, rerun the command). A claim without evidence is dropped or marked unverified.
   - Resolve conflicts between results in this session and report them.
   - Only after merging, run `skills/verification-loop/SKILL.md` or the checks the skill in use requires.

7. **Retry budget and state.**
   - The same action failing twice means changing the approach (read the error, read the docs, try another path), not a third identical attempt.
   - When the second approach also fails, stop and report: what was tried, the real output, and what is needed to continue.
   - Keep the task list or feature spec current (done, in progress, blocked and why) so the work can resume after a break or a context reset.
   - Spend context with care (`rules/global/context-economy.md`): state on disk, one stage per session, the commands that worked in `docs/commands.log`, and only the references the current step names.

8. **Without subagents.** Codex, Gemini, or a session without an agent tool runs the same roles one after another in this session with the same contracts: explore, then implement, then review the diff with fresh questions from `references/handoff-contract.md`.

## Agents

Claude Code agents shipped with the workbench (`agents/` in the plugin, `.claude/agents/` in a synced project):

| Agent | Use for | Permission |
| --- | --- | --- |
| `codebase-explorer` | Finding existing components, helpers, relations, and patterns before planning or reusing | Read-only |
| `implementation-reviewer` | Independent review of a finished diff against the feature spec, Definition of Done, and rules | Read-only; runs tests and linters |
| `composition-designer` | Directions and a blueprint for a section from its real content (`design-composition` steps 1 to 4) | Read-only |
| `visual-reviewer` | Screenshots at 360, 768, and 1440 px and a review against the visual checklist | Read-only; captures screenshots |
| `feature-builder` | One `builder` task of an approved feature spec: its files, its U, D, and A rows, its V tests (step 4) | Writes only the files in its contract |

Model and effort are set in each agent's frontmatter, not in prompts. Search and building a task row run on `sonnet` at `medium` effort (`codebase-explorer`, `feature-builder`). Review and composition run on the main session's model (`inherit`), because they judge quality. Planning, decisions, and gates stay in the main session.

When the plugin provides them they carry the `workbench:` prefix (`workbench:codebase-explorer`). Without them, use the built-in `Explore` agent for exploration and a `general-purpose` agent with the reviewer contract for review.

## Output

- For a large task: the intent, the sorted unknowns, the chosen skill, and the delegation plan at the top of the plan or feature spec.
- Questions for blocking unknowns, in `docs/questions-for-client.md` when they need the client.
- For each delegated task: the contract given and the merged, verified result.

All text follows `rules/global/writing-and-visual-style.md`.

## Gate

This skill has no gate of its own. It hands over to the gate of the skill it routed to. Stop early only when a blocking unknown, a conflict, or a stop trigger from `rules/global/agent-tool-safety.md` prevents any progress.

## Verification

- The intent names a target, goals, and the facts that need a source.
- Every unknown has a class; only blocking ones became questions.
- Every subagent had a written contract and its claims were checked before use.
- No more than three subagents ran at once, and none of them wrote shared files.
- The retry budget held: no action was repeated a third time unchanged.
- No wakeup, cron job, or loop was scheduled without Ferdi's request in this session.

## Common mistakes

- Spawning agents because a task "looks big", when one session reading five files would do.
- Delegating the decision itself ("choose the pagination type") instead of the research behind it.
- Passing a subagent's summary to Ferdi as fact without opening the cited code.
- Asking Ferdi to choose between visual details the brief already allows the AI to decide.
- Starting a table when the request was "realisasikan halaman siswa": the feature loop decides the page, not the first component that comes to mind.
- Retrying the same failing command with small variations instead of reading the error.
- Scheduling a wakeup as a "fallback" while reviewer agents run; their results arrive by themselves.
