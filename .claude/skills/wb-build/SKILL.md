---
description: Build an approved feature spec of a project synced from the engineering workbench, wave by wave - builder tasks to the feature-builder agent, main tasks in this session, green tests before the next wave, then verification and an independent review.
argument-hint: "<feature spec, misalnya docs/features/03-users.md>"
disable-model-invocation: true
---

Build the approved feature spec: $ARGUMENTS

1. Check the gate first. Its level 2 items are ticked or dropped, its level 3 items are answered, and `docs/gate-log.md` records Ferdi's approval of its gap analysis. When the approval is missing, stop and ask for it.
2. Run `node .workbench/skills/feature-gap-analysis/scripts/check-feature-spec.mjs <spec>`. It must pass. Then print the waves with `--waves`.
3. Build with `.workbench/skills/start-project/references/stages.md`, stage 7, and `.workbench/skills/orchestration/SKILL.md`, step 4:
   - wave by wave;
   - `builder` tasks go to the `feature-builder` agent with a handoff contract filled from their rows;
   - `utama` tasks stay in this session;
   - at most three agents at once.
4. After the last wave, run `.workbench/skills/verification-loop/SKILL.md`, then an independent review with the `implementation-reviewer` agent.
5. Stop and report:
   - the tasks done;
   - the tests with their output;
   - the review findings;
   - what Ferdi must approve. `/wb-check` runs the visual gate of the main pages.

Never schedule a wakeup, a cron job, or a loop (`ScheduleWakeup`, `CronCreate`, `/loop`) while builder or reviewer agents run, unless Ferdi asked for a loop in this session: their results arrive by themselves. Cancel any wakeup you scheduled before your turn ends.

When this folder has no `.workbench/`, it is not a synced project: say so and suggest `/wb-start`.
