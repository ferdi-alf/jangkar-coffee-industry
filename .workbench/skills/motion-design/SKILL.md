---
name: motion-design
type: skill
scope: global
version: 0.2.0
status: draft
description: Use when planning how things move before building - the motion plan of a direction (a page pattern and a motion mode per section), the page score and the segmented timeline of a cinematic sequence (what the stage does per chapter, the handoff at every boundary, a driver per segment), the motion phrase with its lead-in, the motion of each section form, purpose, timing and easing, personality, choreography of several elements, micro-interactions, loading and feedback states, and brand motion.
depends_on: [motion, design-intelligence]
stacks: []
verification: "A motion spec written with this skill names, for every moving element, its purpose, trigger, duration, easing, and reduced-motion state"
source: { url: "https://github.com/lottiefiles/motion-design-skill", license: MIT, commit: "f9a8a04", retrieved: "2026-11-06" }
---

# Motion design

Motion design principles from LottieFiles, for the motion language of a direction and for `docs/design/motion-spec.md`. Imported from https://github.com/lottiefiles/motion-design-skill under the MIT license (`NOTICE.md`); the texts in `references/` are the source's, with its frontmatter removed and em dashes replaced.

## Paths

Inside a synced project the workbench files are under `.workbench/`; inside the workbench they are at the root; from the `workbench` plugin at `${CLAUDE_PLUGIN_ROOT}/`. The texts in this skill's `references/` are read from this skill's folder.

## When to use

- Writing the motion language of a design direction or the motion spec of creative mode.
- Reviewing why an animation feels wrong (timing, easing, choreography).

## Inputs

- The direction, section specs, and motion spec in `docs/design/` (`skills/design-direction/SKILL.md`, `skills/creative-mode/SKILL.md`).
- The stack profile of the project (`.workbench.json`).

## Steps

1. Read the row of the table below that matches the task, and only that file first.

   | Task | Read |
   | --- | --- |
   | Principles, decision tree, timing | `references/motion-design.md` |
   | Directing a sequence | `references/motion-design/director/` |
   | Patterns per UI element | `references/motion-design/patterns/` |
   | Reference tables | `references/motion-design/reference/` |
2. Write the result into `docs/design/motion-spec.md` (`templates/motion-spec.md`). When the motion plan has a cinematic sequence, write its segments in the Timeline bersegmen table: a driver per segment (scrub, play, hold, snap), and for each play segment its duration and the release of its scroll lock (`references/frontend/scroll-journey.md`, The segmented timeline and The scroll lock principle). The lead-in of a move, and whether a bounce or an overshoot fits, come from the brand's motion personality (`references/motion-design.md`, Motion Personality).
3. Apply the workbench rules, which win over the imported texts:
   - motion runs once per trigger, loops pause off screen, and every animation has a reduced-motion state (`references/frontend/motion.md`);
   - creative visuals keep the technique ladder, budgets, and still and compact tiers (`references/frontend/creative-visuals.md`);
   - colors, fonts, and copy follow `rules/global/writing-and-visual-style.md` and the project's `docs/design/`;
   - every library is checked against `references/frontend/ui-resources.md` and its license recorded before it is installed.
4. Record every animated or 3D element in `docs/design/component-mapping.md` (reason, cost, fallback) and run `skills/visual-qa/SKILL.md`, including its layout check script.

## Output

The built section or effect, its rows in `docs/design/component-mapping.md`, and the visual QA report.

## Gate

The section follows the gate of the skill that asked for it (creative mode or build-landing-page): Ferdi approves it after the guided approval of visual QA.

## Verification

- The effect has a reduced-motion state and, when it loops, pauses off screen and in hidden tabs.
- The layout check of `skills/visual-qa/SKILL.md` reports no failure.

## Common mistakes

- Motion chosen because it looks nice, with no purpose or trigger.
- Durations from the source used without the workbench tokens (`--ease-out-soft`, `--ease-ui`).
- Following an imported text where it contradicts a workbench rule.
