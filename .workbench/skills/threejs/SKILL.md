---
name: threejs
type: skill
scope: global
version: 0.5.0
status: draft
description: Use when the direction or a section form asks for a real object or a real space in 3D - a stage that the camera moves through on scroll, a subject that turns, assembles, or explodes, thousands of particles that re-form, light, depth, and shaders - in three.js or React Three Fiber with drei - scene setup, geometry, materials, lighting, textures, loaders, the glTF asset pipeline, interaction, a scroll camera rig, shaders, post-processing, animation, and performance; part of the approved motion stack (ADR-0053), never a last resort when the form asks for 3D.
depends_on: [creative-visuals, motion, creative-mode]
stacks: []
verification: "A three.js scene built with this skill has a still poster, a compact tier, a capped pixel ratio, pauses off screen, and meets the budgets of creative-visuals.md"
source: { url: "https://github.com/cloudai-x/threejs-skills", license: MIT, commit: "0e18186", retrieved: "2026-11-06" }
---

# Threejs

Practical three.js knowledge for creative mode. Imported from https://github.com/cloudai-x/threejs-skills under the MIT license (`NOTICE.md`); the texts in `references/` are the source's, with its frontmatter removed and em dashes replaced.

## Paths

Inside a synced project the workbench files are under `.workbench/`; inside the workbench they are at the root; from the `workbench` plugin at `${CLAUDE_PLUGIN_ROOT}/`. The texts in this skill's `references/` are read from this skill's folder.

## When to use

- A cinematic sequence of the motion plan or a section form asks for a real object or space in 3D: a stage the camera moves through on scroll (`references/frontend/scroll-journey.md`, A React Three Fiber camera rig), a subject that turns, assembles, or explodes, particles that re-form, light and depth (`references/frontend/creative-visuals.md`, Technique ladder: fit first, then cost; ADR-0053).
- Particles: the design side (role, anchor, motion layers, life cycle, forms, light and color, morph) is `references/frontend/particle-systems.md`; particles are a direction's choice, not a default (S-51). The build side is `references/particle-forms.md` and the kit `scripts/particle-forms.mjs`: `node .workbench/skills/threejs/scripts/particle-forms.mjs <form> ... --count <n> --out public/particles` writes point buffers for a preset (sphere, ring, helix, funnel, hourglass, torus-knot, tree, hills, membrane, web, summit, valley) or a shape sampled with `--from-image`, `--from-svg`, or `--from-glb`.
- Not for a form that does not need depth: a logo that only rotates, or what CSS, SVG, a video loop, canvas 2D, or `<model-viewer>` carries just as well.

## Inputs

- The direction, section specs, and motion spec in `docs/design/` (`skills/design-direction/SKILL.md`, `skills/creative-mode/SKILL.md`).
- The stack profile of the project (`.workbench.json`).

## Steps

1. Read the row of the table below that matches the task, and only that file first.

   | Task | Read |
   | --- | --- |
   | Scene, camera, renderer, loop, cleanup | `references/threejs-fundamentals.md` |
   | React and Next.js (R3F, drei) | `references/threejs-react-three-fiber.md` |
   | Shapes, points, instancing | `references/threejs-geometry.md` |
   | Materials | `references/threejs-materials.md` |
   | Lights and shadows | `references/threejs-lighting.md` |
   | Textures | `references/threejs-textures.md` |
   | Loading glTF and textures | `references/threejs-loaders.md` |
   | Shrinking models (gltf-transform) | `references/threejs-asset-pipeline.md` |
   | Pointer, picking, controls | `references/threejs-interaction.md` |
   | Custom shaders | `references/threejs-shaders.md` |
   | Bloom and other passes | `references/threejs-postprocessing.md` |
   | Animation and morph targets | `references/threejs-animation.md` |
   | Frame rate and memory | `references/threejs-performance.md` |
   | Particle systems: the kit's buffers, the shader, idle life, morph, pointer, quality, poster (the workbench's recipe) | `references/particle-forms.md` |
   | A studio floor for an object stage: void, reflector, pool of light, contact shadows, camera limits, object box (the workbench's recipe) | `references/studio-floor.md` |
2. Read `references/threejs-performance.md` before shipping any scene.
3. Apply the workbench rules, which win over the imported texts:
   - the render loop is an ambient loop (`references/frontend/motion.md`, Ambient loops): run it with `useAmbientFrames` or `ambientFrames` from `@workbench/ui-react/motion`, not with an unconditional `renderer.setAnimationLoop`, so it starts before the canvas shows, stops off screen and in hidden tabs, resumes without a jump, and draws one still frame under reduced motion;
   - a compressed model loads with the decoder its compression needs (`references/frontend/asset-tools.md`, From model to page), and its still frame shows until the first live frame is drawn;
   - creative visuals keep the technique ladder, budgets, and still and compact tiers (`references/frontend/creative-visuals.md`);
   - colors, fonts, and copy follow `rules/global/writing-and-visual-style.md` and the project's `docs/design/`;
   - every library is checked against `references/frontend/ui-resources.md` and its license recorded before it is installed.
4. Record every animated or 3D element in `docs/design/component-mapping.md` (reason, cost, fallback) and run `skills/visual-qa/SKILL.md`, including its layout check script.

## Output

The built section or effect, its rows in `docs/design/component-mapping.md`, and the visual QA report.

## Gate

The section follows the gate of the skill that asked for it (creative mode or build-landing-page): Ferdi approves it after the guided approval of visual QA.

## Verification

- The effect has a reduced-motion state, and its loop passes `loops-marked`, `loops-pause`, `loops-prestart`, and `loops-reduced` of the layout check.
- The page passes `page-errors` (the model and every script it needs loaded) and `cinematic-scene-drawn` (the canvas draws the model, not only its clear color).
- The layout check of `skills/visual-qa/SKILL.md` reports no failure.

## Common mistakes

- A full WebGL scene for something a poster or a video loop could carry.
- Shipping without `threejs-performance.md`: no pixel-ratio cap, no pause off screen, a fixed particle count.
- `renderer.setAnimationLoop(tick)` started once and never stopped, or a `THREE.Clock` delta after a pause that makes the model jump.
- A camera with `near: 1` on a FreeCAD model, which is in meters: the model is clipped away and the canvas stays empty (`references/frontend/asset-tools.md`, From model to page).
- Following an imported text where it contradicts a workbench rule.
