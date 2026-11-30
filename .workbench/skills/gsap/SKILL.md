---
name: gsap
type: skill
scope: global
version: 0.2.0
status: draft
description: Use when a direction's motion plan has a cinematic sequence (a segmented timeline whose segments are scrubbed, played with the scroll locked, held, or snapped; a stage that lives across sections, handoffs, pinned chapters, a page score) or any section whose visual form plays on a timeline - GSAP with ScrollTrigger scrub and pin, timelines, easing, stagger, SplitText and Flip, React with useGSAP, matchMedia for reduced motion, and performance; GSAP is part of the approved motion stack (ADR-0053).
depends_on: [motion, creative-visuals, ui-resources]
stacks: []
verification: "Every GSAP animation built with this skill is created in a scoped context, cleaned up on unmount, respects reduced motion through gsap.matchMedia, and animates transforms and opacity only"
source: { url: "https://github.com/greensock/gsap-skills", license: MIT, commit: "aed9cfd", retrieved: "2026-11-06" }
---

# Gsap

The official GSAP skills from GreenSock. Imported from https://github.com/greensock/gsap-skills under the MIT license (`NOTICE.md`); the texts in `references/` are the source's, with its frontmatter removed and em dashes replaced.

## Paths

Inside a synced project the workbench files are under `.workbench/`; inside the workbench they are at the root; from the `workbench` plugin at `${CLAUDE_PLUGIN_ROOT}/`. The texts in this skill's `references/` are read from this skill's folder.

## When to use

- The page's motion plan has a cinematic sequence (`references/frontend/scroll-journey.md`): a segmented timeline, a stage across chapters, handoffs scrubbed by scroll, pins; GSAP is part of the approved motion stack (ADR-0053). Build the segments (scrub, play with the scroll lock and its safeguards, hold, snap) with `references/gsap-segmented-timeline.md`, the workbench's own recipe, added in 0.36.0.
- The motion spec needs sequencing, scroll-linked motion, text splitting, or layout transitions that CSS cannot carry cleanly.
- Not for a single hover or entrance that a CSS transition or keyframe already handles (`references/frontend/motion.md`).

## Inputs

- The direction, section specs, and motion spec in `docs/design/` (`skills/design-direction/SKILL.md`, `skills/creative-mode/SKILL.md`).
- The stack profile of the project (`.workbench.json`).

## Steps

1. Read the row of the table below that matches the task, and only that file first.

   | Task | Read |
   | --- | --- |
   | Core API, easing, stagger, matchMedia | `references/gsap-core.md` |
   | Timelines and sequencing | `references/gsap-timeline.md` |
   | Scroll-linked motion, pinning | `references/gsap-scrolltrigger.md` |
   | A segmented timeline: scrub, play with the scroll lock, hold, snap (the workbench's recipe, added in 0.36.0) | `references/gsap-segmented-timeline.md` |
   | Plugins (SplitText, Flip, Draggable, ...) | `references/gsap-plugins.md` |
   | React and Next.js (useGSAP) | `references/gsap-react.md` |
   | Vue, Svelte, other frameworks | `references/gsap-frameworks.md` |
   | Utilities (clamp, mapRange, ...) | `references/gsap-utils.md` |
   | Performance | `references/gsap-performance.md` |
2. In React or Next.js, also read `references/gsap-react.md`; every tween lives in `useGSAP` or `gsap.context` and is reverted on unmount. GSAP is approved for the workbench's projects (ADR-0053, Ferdi 2026-11-15); record the license terms of the installed version, and reread them when the project is a visual animation builder, which the license forbids.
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

- Animating layout properties (top, width) instead of transforms.
- Scroll scrub on text that is being read.
- Following an imported text where it contradicts a workbench rule.
