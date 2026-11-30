---
name: creative-mode
type: skill
scope: global
version: 0.13.0
status: draft
description: Use for every landing page, because every landing page is designed, and whenever a section asks for 3D, particles, WebGL, scroll scenes, or heavy motion (Ferdi's "mode kreatif") - it decides the design direction, the pattern of every section and page, and the motion plan (a page pattern and a still, regular, interactive, or sequence mode per section, ADR-0054); the cinematic layer and its sequences are a direction's choice beside the equal family modern still, never the default; the section list, navigation, and copy come from build-landing-page and the rules of design-direction hold; a staged flow with no app code at the start - creative brief, two directions (three only when Ferdi asks) as running slices in the project's real stack under the rules of design-direction, with real assets from the local tools, Ferdi's choice, technique research with asset economy, section and motion specs with the segmented timeline, implementation section by section with fallbacks, then visual QA with the rubric.
depends_on: [taste-profile, creative-visuals, gsap, threejs, motion-design, anatomy, cinematic-layer, scroll-journey, asset-tools, design-intelligence, design-direction, reference-analysis, visual-patterns, typography, copywriting, creative-brief, motion-spec, section-spec, component-mapping, motion, visual-qa, ui-resources, thinking-tools]
stacks: []
verification: "The full site is not built before Ferdi chooses one of two creative directions from their running slices (/arah/a and /arah/b, the rules of design-direction); the directions differ in art direction and pass the copy check; the palette comes from the client or design-system/palettes and has a contrast table; the section list and navigation follow build-landing-page and every section and page has a pattern from the chosen direction; every built section has a still poster and a compact version, meets the budgets of creative-visuals.md on a mid-range phone, scores at least 4 on every rubric item, and has Ferdi's visual approval"
---

# Creative mode

For every landing page: every landing page is designed (must): a designed hero, a visual form per section (taste profile S-32), and the taste entries, so a launch, a clinic, and a school all come here. What the page looks like and how it moves is the direction's choice (ADR-0054): the cinematic layer of `references/frontend/cinematic-layer.md` (a scene, plays, sequences, at the intensity the product asks for) or the equal family modern still, and a motion plan (`references/frontend/motion.md`, Motion plan) that may hold one sequence, several, or none. Ferdi: "cinematic scroll merupakan salah satu pendekatan motion design, bukan default untuk seluruh website". Creative mode decides the design direction of the whole site: the pattern of every section and every page, with the heavy techniques (3D, particles, scroll scenes) placed only where they carry the idea. Which sections exist, the navigation, and the copy come from `skills/build-landing-page/SKILL.md`: creative mode designs every one of them and never cuts the page down to the sections that carry an effect. The order below is fixed, and no app code is written before step 2's gate (Evaluasi Real Project #1, wave 4; Evaluasi Real Project #2).

## Paths

Inside a synced project the workbench files are under `.workbench/`; inside the workbench they are at the root; from the `workbench` plugin at `${CLAUDE_PLUGIN_ROOT}/`.

## Where it sits

- It also applies when the brief did not ask for it but the signature touch of the design reasoning chain (`references/frontend/design-intelligence.md`) adopted a creative technique. That choice is visible at the direction gate, so there is no second gate; steps 3 to 6 apply to the section that carries it.
- It runs inside `skills/build-landing-page/SKILL.md`, step 6. That skill fixes which sections exist (planned from the content, step 2), the navigation, and the copy; creative mode gives every section and page its pattern and decides where the heavy techniques go.
- For a creative landing page, steps 1 and 2 here replace steps 2 to 5 and 8 of `skills/design-direction/SKILL.md`, but not its rules:
  - the purpose lines;
  - the palette from the client or `design-system/palettes/`, never invented;
  - the contrast table: text at least 4.5:1, and the main button against the background behind it at least 3:1;
  - typography within `references/frontend/typography.md`;
  - the navigation outline;
  - the outputs `docs/design/direction.md` and `tokens.json`.

  Evaluasi Real Project #2 skipped all of these.

## By model strength

The catalogs this skill points to (composition moves, hero compositions, motion recipes, calibrations) are defaults, not a form to fill (`AGENTS.md`, Using this workbench by model strength).
- **Strong model:** design from the brief, the purpose lines, and Ferdi's taste profile with your own judgment first, then take what serves the idea from the catalogs, or invent a move and describe it. When you depart from a default, write the reason in the direction or the spec. The musts still hold: the firm taste entries, accessibility, licenses, the gate, and objective check failures.
- **Guided model:** follow the steps in order, pick from the catalogs, fill every table of the templates, and run every check.

## Steps

1. **Creative brief.** Write `docs/design/creative-brief.md` from `templates/creative-brief.md`:
   - the purpose lines from the business brief (`references/frontend/design-intelligence.md`, "Purpose first"); "setara referensi" is never the purpose;
   - audience and devices, the brand character, and constraints (performance budget, deadline, client assets);
   - the references, each read with `skills/reference-analysis/SKILL.md`, with the aspects taken and left out. A "recreate this site" prompt from a template marketplace counts as a reference (`creative-visuals.md`, section Template prompts): its techniques inform the directions, its code and assets are not shipped as they are.
2. **Two creative directions (three only when Ferdi asks).** Each is a running slice in the project's real stack under the rules of `skills/design-direction/SKILL.md` (steps 2 to 9, ADR-0063): the archetype fixed by the trigger words, the local tools detected first, no placeholders, an independent reviewer. Each one has:
   - a visual metaphor taken from the product (one strong idea the hero is built around);
   - a mood, a palette, and typography;
   - a hero composition and a background or stage pattern (`references/patterns/visual-patterns.md`);
   - the pattern of every other section and page, so the direction covers the whole site, not only the hero;
   - a hero concept (what the first screen does) and a motion language (how things move and why);
   - the supporting elements it needs, with one line per object on what its form, material, and count stand for in the content (`references/frontend/asset-tools.md`, Meaning before material; taste profile S-35), shown at the gate;
   - the performance cost and the fallback idea (`references/frontend/creative-visuals.md`).

   **Page model first.** The direction's page model (`references/frontend/composition.md`, Page models) decides the structure before any scene. A `stage` page is one full-viewport object with instruments along its edges (`references/patterns/visual-patterns.md`, Instrument stage); a `journey` page is a film crossed by chapter beats (Journey with title beats). Neither is bound to the section counts of `skills/build-landing-page/SKILL.md`, step 2.

   The directions differ in art direction, not only in idea or color (the diversity rule of design-direction, step 4); composition differs only when no archetype is fixed. Their distance from each reference is stated without a quota. Each passes the copy check of `design-intelligence.md`.

   Each direction follows `references/frontend/taste-profile.md` and names the entries it follows, and the directions use different mixes of sources for the hero (`references/frontend/asset-tools.md`, Combine). Each has an art direction thesis and three to five signature moves (`skills/design-direction/SKILL.md`, step 4), and the scene, the plays, and the library pieces serve those moves; a direction made of effects without moves is rejected before the gate.

   Each direction names its look and its motion (`references/frontend/cinematic-layer.md`, The formula):
   - the family (a scene family, or modern still), the layout family, the theme, and the color strategy (`neutral` or `field`; `cinematic-layer.md`, Color) with the palette hues of its light;
   - for a cinematic direction, the intensity with its reason and the section plays per section;
   - its motion plan (`references/frontend/motion.md`, Motion plan): the page pattern and the mode of every section. For each sequence, its cast, start, end, and segments in a few lines, including where a play segment locks the scroll (`references/frontend/scroll-journey.md`). A direction that uses particles also states, per system, its role, anchor, motion layers, and life cycle (`references/frontend/particle-systems.md`); particles are a choice, not a default (taste profile S-51, ADR-0056).

   The family, the layout, the theme, the color strategy, and the motion plan are parameters of the Zwicky box. The directions differ in at least two art-direction dimensions (design-direction, step 4). The cinematic rule applies only to the model `sections`: at least one direction without a cinematic sequence (`none`, or still and regular modes only) holds there when Ferdi did not ask for a cinematic page (ADR-0054, ADR-0063 K4). The theme follows the brief. References are learning material, never templates (taste profile S-50).

   Each is built as a slice at `/arah/a` or `/arah/b`: the hero and at most one signature section, the draft copy of `skills/copywriting/SKILL.md`, and the real visuals from the local tools, detected first with `skills/creative-mode/scripts/asset-tools-status.mjs`. A placeholder is never allowed, and the `check-layout` row `real-visual` enforces it. The slice is measured under `docs/design/slices/` and scored by an independent reviewer (design-direction, steps 5 to 8). The storyboard sheet, the Zwicky box, and the decision matrix (`references/method/thinking-tools.md`) come after Ferdi's choice, for the chosen direction (design-direction, steps 11 and 13).

   Each slice's phone version shows the placement of every piece (`references/frontend/responsive-art-direction.md`, ADR-0052): the same design adapted, the core kept, `hide` only with a reason.

   **Gate:** a plain-language message (design-direction, step 8). Per direction it gives two or three sentences, its motion plan in plain words ("film scroll di awal saja", "tanpa film scroll", "tiga sekuens terpisah"; `motion.md`, Motion plan, Contoh), its slice URL, the placement of the hero's pieces on the phone in the standard terms (Muat, Tumpang sebagian, Tumpang penuh, Jadi latar, Susun, Ringkas atau gabung, Hapus), and the images Ferdi would have to make, with their count. Ferdi picks, combines, or changes a direction. Nothing beyond the slices is built before that.
3. **Technique research, assets, and component mapping.**
   - For each moving or 3D element, name what the reader must feel (from the motion plan, a sequence, and the section's visual form), pick among the techniques that deliver it, then the cheapest of those (`creative-visuals.md`, Technique ladder: fit first, then cost). The approved motion stack (ADR-0053: `motion`, `gsap`, `lenis`, `three`, `@react-three/fiber`, `@react-three/drei`, the dotLottie player) is installed when the motion plan or a section names it; "the candidate needs a dependency" is no reason to write it by hand. Read the skill for the need before choosing:
     - a sequence with its segments, a pin, or a timeline: `skills/gsap/SKILL.md`;
     - real 3D, a camera rig on scroll, or thousands of particles: `skills/threejs/SKILL.md`;
     - a section that explains a mechanism as a crafted object: `skills/anatomy/SKILL.md`;
     - a photoreal object that turns, is pushed toward, or assembles with the scroll: a Blender frame sequence (`scripts/blender-model.mjs <template> --sequence <folder>`, packed by `scripts/image-tools.mjs frames`) drawn by `ScrollSequence` of `@workbench/ui-react/motion`, with `JourneyStage`, `JourneyStep`, and `useJourneyProgress` for the stage and the chapters (`references/frontend/scroll-journey.md`, Techniques).
   - When the main object has no 3D model, offer the steps of "When there is no 3D model" in `creative-visuals.md` before asking Ferdi to buy or generate one.
   - Asset economy (`creative-visuals.md`, Supporting objects): one main subject, and at most two kinds of supporting elements, each taken from the product's own story. Make the assets with the tools of `references/frontend/asset-tools.md` before asking Ferdi: `scripts/generate-image.mjs` (local first, the cloud only with his OK), `scripts/blender-model.mjs` (products, photoreal stills, video loops), `scripts/freecad-model.mjs` (exact forms), and `scripts/image-tools.mjs` (a cut-out and a depth map, for 2.5D from one image, and `grade` to tint, rim-light, or motion-blur a cut-out toward its plate) in this skill's folder. Choose the medium first (`asset-tools.md`, Media first): a photo or a generated image in layers often shows a product better than 3D, and a 3D model stays still until a trigger moves it. Every model and still passes the visual inspection of asset-tools and `scripts/check-glb.mjs` before it goes on a page. A page that needs more than about five assets from Ferdi asks him first.
   - Sweep the UI libraries for every moving or decorative piece before writing one (`skills/design-direction/SKILL.md`, step 6, Source sweep): `ui-sources.mjs search` per slot into `docs/design/source-sweep.json`, `view` and the license check for the chosen item, and the adaptation of `references/frontend/ui-resources.md` (tokens, the ambient loop controller, missing keyframes). Check the component registry (`design-system/registry.yaml`) too. External design MCP servers (for example GetLayers) may help explore; their output is a reference or a draft, reviewed before use.
   - `ui-sources.mjs check docs/design/component-mapping.md` passes before the first section is built.
   - Write a row per element in `docs/design/component-mapping.md` (reason, cost, fallback) and per asset in `docs/design/asset-manifest.md`.
4. **Section and motion specs.** Plan the choreography with `skills/motion-design/SKILL.md` (purpose, timing, easing, the order of several elements) before writing the score, and name in each row the skill and library that carry it (`gsap`, `threejs`, `anatomy`, CSS). One `templates/section-spec.md` per section, in page order: the heavy sections in full detail, the quieter ones shorter. Every spec fills the composition table (layers, sizes, the role of each large empty area) and the phone map with a placement and its reason for every piece (`references/frontend/responsive-art-direction.md`, ADR-0052). Each section spec names its motion mode (`templates/section-spec.md`, Mode gerak). One `docs/design/motion-spec.md` from `templates/motion-spec.md`: first the motion plan (Rencana gerak); for each sequence the page score (`scroll-journey.md`, The page score: a row per chapter with its scroll range, what the stage does, what the text does, and the handoff, with one owner per stage property across the page) and the segmented timeline (Timeline bersegmen: a driver per segment, and for each play segment its duration and the release of its scroll lock); then the initial state, trigger, timeline, end state, the full, compact, and still behavior, and the budget for every moving element.
5. **Implement section by section, hero first.** Every section ships in this order:
   1. the still version (poster or static SVG, the LCP element);
   2. the compact version;
   3. the full scene.

   Load the creative code after the first paint, cap the pixel ratio, scale particle counts to the device, and pause off screen and in hidden tabs. Measure LCP, frame rate on a mid-range phone, layout shift, and code size against the budgets before moving to the next section.
6. **Visual QA and iteration.** First the layout check of visual QA (step 2) with `--json`, the hero calibration of `design-intelligence.md`, and the cinematic contract; then run `skills/visual-qa/SKILL.md` per section, with screenshots of the full and the still tier, the budgets of `creative-visuals.md`, and the rubric v2 of `references/frontend/quality-rubric.md`. `rubric.mjs` passes, every item at 4 or more, before Ferdi sees the section. Then ask with the guided approval of visual-qa, step 5: the AI's own critique and two or three concrete options in plain words, never an open "ada yang ingin diubah?". Iterate until it is approved.

## Output

`docs/design/creative-brief.md` with the slices measured under `docs/design/slices/`, `direction.md` and `tokens.json`, `docs/design/motion-spec.md`, a section spec per section, rows in `component-mapping.md` and `asset-manifest.md`, and the sections built with their fallbacks.

## Gate

1. Ferdi chooses the creative direction from the slices (step 2).
2. Ferdi approves each section visually (step 6).

## Common mistakes

- Treating creative mode as optional on a landing page because the brief did not ask for effects. Every landing page is designed; the effects are what the direction may choose.
- Three cinematic directions at the gate, or one motion plan for all three (ADR-0054); a sequence because the stack is installed, not because the content asks for it.
- Three dark directions for a product whose words lean light, or a rainbow scene copied from a reference (`cinematic-layer.md`, Theme and Color).
- Coding the hero before a direction is chosen.
- Cutting the page down to the sections that carry an effect. The section list and the navigation come from build-landing-page, and every section gets a designed pattern (Evaluasi Real Project #2, RP2-07, and Ferdi's correction of 2026-11-03).
- Skipping the rules of design-direction: an invented accent color, no contrast check for the main button, no `tokens.json` (Evaluasi Real Project #2, RP2-06).
- Directions that differ only in color, a direction outside the fixed archetype, or a direction that copies the reference (RP2-03).
- Mapping the elements of a reference onto the product, then asking Ferdi for an image of each: the fruit around a soda can became buttons, needles, and tape around a jacket (RP2-05).
- WebGL for something CSS or a video loop could carry.
- A scene without a still poster, or a canvas as the LCP element.
- Motion with no meaning ("biar keren"), or text that moves while it is read.
- A fixed particle count that drops frames on phones.
- A decorative band (ribbon, marquee, label strip) on the edge of the hero (`rules/global/writing-and-visual-style.md`).
- Copy that describes the page's own effects ("bahan yang tadi melayang") instead of the product (`skills/copywriting/SKILL.md`).
