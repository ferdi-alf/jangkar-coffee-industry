# skills

AI workflows (kickoff, PRD, gap analysis, ...). One folder per skill, written in English. `import-skill` adopts a skill from GitHub into this layout. `start-project` is the entry point: it routes a new or synced project through the eight pipeline stages and holds the steps for the stages without their own skill (`docs/new-project.md`). `orchestration` runs before any other skill on a task larger than one small change: it reads the intent, routes to a skill, and decides whether to use the subagents in `agents/`.

```
skills/<skill-name>/
├── SKILL.md      # required, frontmatter type: skill, name = folder name
├── references/   # details read only when needed
├── templates/    # code or document skeletons
├── scripts/      # deterministic work only
└── assets/       # only when actually used
```

Every `SKILL.md` has these sections: Paths, When to use, Inputs, Steps, Output, Gate, Verification, Common mistakes. The Paths section is the same in every skill: it tells the AI where workbench files live in the workbench itself, in the `workbench` Claude Code plugin (`${CLAUDE_PLUGIN_ROOT}`), and in a project prepared with `sync-to-project` (`.workbench/`).

The skills are distributed as the `workbench` plugin (`.claude-plugin/` at the repository root, ADR-0021) and invoked as `/workbench:<skill-name>`.
