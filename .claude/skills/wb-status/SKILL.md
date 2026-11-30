---
description: Say where a project synced from the engineering workbench stands - the current stage, the last approved gate, open items, and the command to run next - without changing any file.
disable-model-invocation: true
effort: low
---

Report the state of this project without changing any file.

1. Read `.workbench.json`, `docs/gate-log.md` when it exists, and the file list of `docs/` and `docs/features/`.
2. Find the current stage with the stage map in `.workbench/skills/start-project/SKILL.md`: the first stage whose output is missing or whose gate has no row in the gate log.
3. Answer in Indonesian, in at most eight lines:
   - the current stage;
   - the last approved gate with its date;
   - the open items;
   - the next command: `/wb-start`, `/wb-feature <item>`, `/wb-build <spec>`, or `/wb-check`.

When this folder has no `.workbench/`, it is not a synced project: say so and suggest `/wb-start`.
