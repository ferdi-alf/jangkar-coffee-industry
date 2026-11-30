---
description: Verify finished work in a project synced from the engineering workbench - the verification loop, then visual QA with the layout check and the rubric gate for every main page - and report the evidence for Ferdi's approval.
argument-hint: "[feature spec atau halaman]"
disable-model-invocation: true
---

Verify this work: $ARGUMENTS (when empty, the feature or page changed last).

1. Run `.workbench/skills/verification-loop/SKILL.md` in full.
2. For every main page of the work (a dashboard per role, a main list, a main detail, a landing page), run `.workbench/skills/visual-qa/SKILL.md` in full, including the layout check and `rubric.mjs`.
3. Report the evidence and stop for Ferdi's approval. Once he gives it, write the row in `docs/gate-log.md`.

Never schedule a wakeup, a cron job, or a loop (`ScheduleWakeup`, `CronCreate`, `/loop`) while you wait for a reviewer agent or a background check, unless Ferdi asked for a loop in this session: their results arrive by themselves. Cancel any wakeup you scheduled before your turn ends.

When this folder has no `.workbench/`, it is not a synced project: say so and suggest `/wb-start`.
