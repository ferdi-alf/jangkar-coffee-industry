---
name: design-engineering
type: skill
scope: global
version: 0.1.0
status: draft
description: Use for UI polish and animation craft in the spirit of Emil Kowalski - whether and how to animate, choreography, animation vocabulary and performance, Apple-style fluid motion, native feel on phones, breaking UI with worst-case data, prototyping variants, picking a library, and reviewing or removing animations.
depends_on: [motion, visual-qa, ui-resources, writing-and-visual-style]
stacks: []
verification: "A polished section built or reviewed with this skill keeps only animations with a purpose, passes the review checklist, and survives the worst-case data of break-ui"
source: { url: "https://github.com/emilkowalski/skills", license: MIT, commit: "c8a7962", retrieved: "2026-11-06" }
---

# Design engineering

Design engineering skills by Emil Kowalski. Two source skills were left out: `write-swift` (no Swift stack in the workbench) and `ask-sonner` (toasts come from ui-react). Imported from https://github.com/emilkowalski/skills under the MIT license (`NOTICE.md`); the texts in `references/` are the source's, with its frontmatter removed and em dashes replaced.

## Paths

Inside a synced project the workbench files are under `.workbench/`; inside the workbench they are at the root; from the `workbench` plugin at `${CLAUDE_PLUGIN_ROOT}/`. The texts in this skill's `references/` are read from this skill's folder.

## When to use

- Polishing a built section, or deciding whether something should animate.
- Reviewing motion code before visual QA, or testing UI against long names and empty data.

## Inputs

- The direction, section specs, and motion spec in `docs/design/` (`skills/design-direction/SKILL.md`, `skills/creative-mode/SKILL.md`).
- The stack profile of the project (`.workbench.json`).

## Steps

1. Read the row of the table below that matches the task, and only that file first.

   | Task | Read |
   | --- | --- |
   | Philosophy of polish and motion | `references/emil-design-eng.md` |
   | Build one animation | `references/animate.md` |
   | React Native and Expo | `references/animate-expo.md` |
   | Several elements together | `references/choreograph.md` |
   | The right term for an effect | `references/animation-vocabulary.md` |
   | Frame budget | `references/animation-performance.md` |
   | Apple-style fluid motion | `references/apple-design.md` |
   | Native feel on phones | `references/mobile-native.md` |
   | Worst-case data | `references/break-ui.md` |
   | Several versions to compare | `references/prototype.md` |
   | Choosing a library | `references/pick-ui-library.md` |
   | Where motion is missing | `references/find-animation-opportunities.md` |
   | Audit of existing motion | `references/improve-animations.md` |
   | Review motion code | `references/review-animations.md` |
   | Remove motion that does not help | `references/remove-animations.md` |
   | Cheat sheets | `references/ui-cheatsheet.md` |
2. A library proposed by `pick-ui-library.md` still goes through `references/frontend/ui-resources.md` (source order, license) before it is installed.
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

- Prototyping variants instead of the direction gate: variants are previews, Ferdi still chooses (`skills/design-direction/SKILL.md`).
- Adding motion to keyboard actions or dense data surfaces.
- Following an imported text where it contradicts a workbench rule.
