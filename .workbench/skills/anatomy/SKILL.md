---
name: anatomy
type: skill
scope: global
version: 0.2.0
status: draft
description: Use when a section takes the form of an annotated object or explains how something works (a mechanism, a pipeline, a system, a process) as a crafted isometric illustration of a real physical object (a rig, a gauge, a cabinet, a machine) in SVG, optionally live, scrubbed by scroll, or in 3D, built with the anatomy kit.
depends_on: [visual-composition, visual-assets, creative-visuals]
stacks: []
verification: "An anatomy figure built with this skill explains one idea with a real object, is readable at 360 px, has a still version, and records the kit in component-mapping.md"
source: { url: "https://github.com/wheresryan22/anatomy", license: MIT, commit: "1482e84", retrieved: "2026-11-06" }
---

# Anatomy

Isometric explanatory figures by Ryan, with the browser kit that draws them. Imported from https://github.com/wheresryan22/anatomy under the MIT license (`NOTICE.md`); the texts in `references/` are the source's, with its frontmatter removed and em dashes replaced.

## Paths

Inside a synced project the workbench files are under `.workbench/`; inside the workbench they are at the root; from the `workbench` plugin at `${CLAUDE_PLUGIN_ROOT}/`. The texts in this skill's `references/` are read from this skill's folder.

## When to use

- A section has a process or a mechanism that reads best as one physical object (`references/frontend/visual-composition.md`, From content to form).
- Not for decoration: the figure must explain something in the content.

## Inputs

- The direction, section specs, and motion spec in `docs/design/` (`skills/design-direction/SKILL.md`, `skills/creative-mode/SKILL.md`).
- The stack profile of the project (`.workbench.json`).

## Steps

1. Read the row of the table below that matches the task, and only that file first.

   | Task | Read |
   | --- | --- |
   | The whole method | `references/anatomy.md` |
   | Craft and detail | `references/craft.md` |
   | The kit API | `references/kit.md` |
   | Motion | `references/motion.md` |
   | 3D and WebGL | `references/3d.md` |
   | WebGL details | `references/webgl.md` |
   | React | `references/react.md` |
   | Verifying a figure | `references/verify.md` |
   | Print and PDF | `references/print.md` |
   | Publishing | `references/publish.md` |
   | Walkthrough | `references/walkthrough.md` |
2. The kit the texts call `kit/` is in this skill's `assets/kit/`; copy the files a figure needs into the project, never import them from `.workbench/`. The source's examples and evals were left out (25 MB).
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

- An isometric figure that explains nothing in the content.
- Importing the kit from `.workbench/` instead of copying it into the project.
- Following an imported text where it contradicts a workbench rule.
