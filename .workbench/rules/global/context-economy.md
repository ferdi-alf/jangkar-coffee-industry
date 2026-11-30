---
name: context-economy
type: rule
scope: global
version: 0.1.0
status: draft
description: How an agent spends its context on a project - state on disk instead of in the conversation, one stage per session, a command record the next session reuses, only the references the current step names, machine values up front, specs by a strong model and execution by a cheaper one, report and stop on a failure, and no fan-out of agents without Ferdi's request.
depends_on: [engineering-principles, writing-and-visual-style]
stacks: []
verification: "A stage that a fresh session resumes from docs/ alone, without the earlier conversation, finds its state, its open items, and the commands that worked in docs/commands.log, and no agent fan-out happened without Ferdi's request"
---

# Context economy

A session that carries everything in its conversation forgets it at the next reset and pays for it on every turn. This rule keeps the work on disk and the context small. The idea comes from the generic practices of NVIDIA's `tao-token-efficient-execution` skill (Apache-2.0); the wording here is the workbench's own.

Force per line (`AGENTS.md`, Using this workbench by model strength): **must** holds for every model; **default** may be departed from with the reason written in the stage report.

## Rules

1. **State lives on disk, not in the conversation** (must). Decisions, open items, and progress go into the project's documents as they happen: the feature spec, `docs/gate-log.md`, the task list, `docs/design/`. A fresh session must be able to resume from the files alone.
2. **One stage per session, and a fresh session per stage** (default). A pipeline stage (`.workbench/skills/start-project/SKILL.md`) starts in a new session that reads the stage's inputs from disk. A long stage ends its session at a natural break after writing its state.
3. **Keep a command record** (default). `docs/commands.log` in the project holds the commands that worked, one per line with a short comment (the build, the test run, the layout check with its flags, a Blender render with its variables). A later session reads it before it tries anything, and adds a line when a new command works. A command that failed does not go in; its lesson goes into the stage report.
4. **Load only what the current step names** (default). A skill's `depends_on` lists everything it may need; read the references the current step points to, by section when the step names one, and the rest only when a question needs them. Search with grep and read line ranges before whole files.
5. **Front-load machine values** (default). Paths, tool locations, ports, versions, and the agent tier sit at the top of the stage's instructions or in `.workbench.json`, so no session spends turns rediscovering them (`references/frontend/asset-tools.md`, Finding the tools).
6. **A strong model writes the spec, a cheaper one executes it** (default). Planning, decisions, composition, and review stay with the strongest model the session has; a written task with its files, rows, and tests (`skills/orchestration/SKILL.md`, step 4) can go to a cheaper model or agent.
7. **Report and stop instead of patching around a failure** (must). When a check, a command, or an assumption fails twice, stop and report what was tried, the real output, and what is needed (`skills/orchestration/SKILL.md`, step 7). Never weaken a check, skip a gate, or invent a workaround to keep going.
8. **No fan-out of agents without Ferdi's request** (must). One session does the work; subagents run only where a skill's delegation table or Ferdi asks for them, at most three at once (`skills/orchestration/SKILL.md`, step 4). The same holds for scheduled wakeups, cron jobs, and loops: none without his request in that session.

## Common mistakes

- Re-deriving the project's state from the conversation after a context reset instead of from `docs/`.
- Reading every reference a skill depends on before the first step.
- Searching again for a tool path or a working command that an earlier session already found.
- Spawning agents for a task one session with five targeted reads would finish.
- Patching a failing check with a quick exception so the stage looks done.
