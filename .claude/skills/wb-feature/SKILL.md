---
description: Plan one item of the feature loop in a project synced from the engineering workbench - the feature spec as a blueprint (relation map, data, endpoints, UI tree, task plan), checked by check-feature-spec, stopping at the gap analysis gate.
argument-hint: "<fitur atau halaman, misalnya F-03 kelola pengguna>"
disable-model-invocation: true
---

Plan this item of the feature loop: $ARGUMENTS

1. Read `.workbench/skills/orchestration/SKILL.md` in full and route the item with its step 3. A landing or marketing page goes to `.workbench/skills/build-landing-page/SKILL.md`. Every other feature, page, or form goes to `.workbench/skills/feature-gap-analysis/SKILL.md`.
2. Follow that skill in full, including `check-feature-spec` and the gate.
3. Stop at the gate. Write no application code in this command.

When this folder has no `.workbench/`, it is not a synced project: say so and suggest `/wb-start`.
