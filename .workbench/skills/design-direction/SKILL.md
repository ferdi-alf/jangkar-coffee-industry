---
name: design-direction
type: skill
scope: global
version: 1.0.1
status: draft
description: Use for stage 5 of a project (Design direction) and whenever Ferdi asks how a product should look - write the purpose first and fix the archetype from the brief's words, detect the local asset tools, build two directions (three only when Ferdi asks) as running slices in the project's real stack with real assets and fonts, have an independent reviewer score them, let Ferdi choose on localhost, then complete docs/design/ for the chosen direction only.
depends_on: [taste-profile, design-intelligence, composition, visual-patterns, asset-tools, typography, copywriting, visual-assets, responsive-art-direction, ui-resources, external-resources, writing-and-visual-style, asset-manifest, component-mapping, design-direction-record, thinking-tools, reference-analysis, visual-qa, quality-rubric]
stacks: []
verification: "For a short brief, the gate message holds the navigation outline, the archetype line, two running slices (/arah/a and /arah/b) that differ in at least two art-direction dimensions, docs/design/asset-tools.json, a real-visual pass, a layout JSON without a fail, a reviewer rubric that is not pending, one desktop and one phone screenshot per direction, and the headline options; after Ferdi's choice the output has the CTA inventory, the source sweep, the full docs/design/, and his choice recorded in direction.md"
---

# Design direction

Stage 5 of `skills/start-project/SKILL.md` (ADR-0063). The gate is a real slice, not a mock: each direction is a hero plus at most one signature section (a stage with its HUD, or one app screen), built in the project's real stack and run on localhost. The AI builds directions from an analysis of the product and its references; Ferdi picks, combines, or changes them (ADR-0034). The knowledge lives in `references/frontend/design-intelligence.md`; this skill is the decision step.

## Paths

Inside a synced project the workbench files are under `.workbench/`; inside the workbench they are at the root; from the `workbench` plugin at `${CLAUDE_PLUGIN_ROOT}/`.

## When to use

- Stage 5 of a new project, after the system design is approved.
- A later request to change how the product looks ("ganti gayanya", "buat lebih hidup").

A landing page in creative mode keeps one direction gate: its directions follow the slice rules of this skill, and `skills/creative-mode/SKILL.md` adds the creative brief and scene choices. Steps 14 and 15 still write the outputs.

## Inputs

- `docs/00-brief.md`, `docs/01-prd.md`, `docs/02-system-design.md` (navigation map per role).
- Reference images or links from Ferdi, and the reference library index of the workbench (step 3).
- `docs/design/asset-tools.json`, written in step 6.
- `design-system/compatibility.md` and `design-system/palettes/`.

## By model strength

The catalogs this skill points to are defaults, not a form to fill (`AGENTS.md`, ADR-0049).
- **Strong model:** design from the brief, the purpose lines, and Ferdi's taste profile with your own judgment first, then take what serves the idea from the catalogs. Write the reason when you depart from a default. The musts still hold: the firm taste entries, accessibility, licenses, the gate, the tools rule (step 6), the archetype rule (step 2), no placeholders, independent scoring (step 8), the CTA inventory and the source sweep (steps 11 and 12), and objective check failures.
- **Guided model:** follow the steps in order, pick from the catalogs, fill every table, run every check, and ask Ferdi when a step is unclear.

## Reading budget (Default, D7)

Read these sections before step 2, not the whole files:
- `references/frontend/taste-profile.md`: "Firm: in his own words".
- `references/frontend/design-intelligence.md`: "Purpose first" and "From a short request to a spec: the design reasoning chain".
- `references/frontend/composition.md`: "Page models".
- `references/patterns/visual-patterns.md`: the archetype's pattern (for a `stage`, "Instrument stage").
- `references/frontend/asset-tools.md`: "Which tool for which asset".
- `references/frontend/typography.md`: all of it (it is short).

Everything else is read only when a step needs it, and only the section it names. Screenshot budget before the gate: one desktop (1440) and one phone (390) per direction.

## Before the gate

1. **Navigation first.** Show the navigation map per role as a sidebar outline (groups, items, icons in words) and ask whether it is right, before any visual question.
2. **Purpose, archetype, and what Ferdi fixed.**
   - Write the three purpose lines of `design-intelligence.md` ("Purpose first"): what the visitor must understand, the one action, the one visual idea from the product. Then a short analysis: audience and setting, platform, complexity, density, brand personality, main journeys, technical limits.
   - **Archetype (Must, ADR-0063 K3).** The words "real-time", "interactive 3D", "configurator" or "konfigurator", "simulator", and "visualiser", "visualizer", or "visualisasi interaktif" in the brief fix the model `stage` for every direction: one persistent canvas, one object assembled and exploded from its assembled position, visual modes, camera presets, and a HUD. Write the archetype among what Ferdi fixed; a direction never reopens it, and directions differ only in art direction inside it. "Showcase" alone is not a trigger.
   - Without a trigger word (Default): when the brief centers on one object or an experience, at least one direction uses a model other than `sections`, or `direction.md` says in one line why none fits. The page root carries `data-page-model`.
   - Note what Ferdi fixed in his own words (a named style, colors, shapes, aspects he named from a reference); those are not reopened. A reference without named aspects fixes nothing by itself (`design-intelligence.md`, "Distance from a reference").
   - Never ask Ferdi to pick a preset style, colors, shapes, or what "bagus" means. A short request with style words is enough, and so is a brief with only purpose and functions: derive the style words from the product (chain step 0).
3. **Nearest references.** Query 2 or 3 records: `npm run reference:index -- query --platform <web|mobile> --page-model <model> --text "<words>"` in the workbench. Sync does not copy the library, so a synced project reads it in place, read only: `node <workbench-root>/scripts/reference-index.mjs query --root <workbench-root> ...` (`<workbench-root>` as in `skills/start-project/SKILL.md`, Paths). Add Ferdi's own images. Read only the analyses (`skills/reference-analysis/SKILL.md`, findings marked observed, inferred, or unknown). In `direction.md`, note per direction what each reference gives. The full `reference-analysis.md` comes after the choice.
4. **Two directions** (three only when Ferdi asks). Use the design reasoning chain and record the trace in `direction.md` ("Jejak keputusan"). Each direction has:
   - one paragraph on the idea and why it serves the purpose lines;
   - **its thesis and three to five signature moves:** one sentence on how the site should feel and why, then moves from `visual-patterns.md` ("Composition moves: desktop and phone") or your own that every section repeats with variation. Effects and 3D serve the moves; effects without moves are not a direction (S-20);
   - **its environment:** how the thesis lives in the ground, light, and space (`visual-patterns.md`, "Background and stage patterns", "Section transitions"), and how sections hand over (S-55);
   - **its palette** with a declared color strategy (S-33, ADR-0055, `cinematic-layer.md`, Color): `neutral` (near-neutral ground, the hue in light, material, media, and the main action) or `field` (a saturated or photographic ground with `data-ground="field"` and one accent from another hue). White or neutral ink for running text (OKLCH chroma at most about 0.03), never a ground tinted halfway. The client's branding or a preset from `design-system/palettes/`; never invent a brand color;
   - **typography** as real font families the stack will load (`typography.md`);
   - **its motion character** (`motion.md`; for a landing page the motion plan; particles only as a stated choice, S-51);
   - its distance from each reference, what it takes and leaves, stated without a quota, and the copy check result;
   - the risk or cost.

   **Diversity rule (Default, D6).** The directions differ in at least two art-direction dimensions: ground and light, material and color strategy, typography, HUD or instrument style, motion character. Composition differs only when no archetype is fixed. The theme follows the brief. "At least one direction without a cinematic sequence" holds only for the model `sections` when Ferdi did not ask for a cinematic page. For a dashboard every direction carries the dashboard signature (`dashboard-signature.md`). When Ferdi named a style, it is the base of every direction. Recommend one in a short paragraph, the strongest fit to the product and not the most decorative.
5. **Slice foundation (D1, D2).**
   - Run steps 1 to 4 of stage 6 here, first, from the project folder. The scripts live in the workbench, not in `.workbench/` (`<workbench-root>` as in `skills/start-project/SKILL.md`, Paths):

         node <workbench-root>/scripts/scaffold-starter.mjs --project .
         node <workbench-root>/scripts/sync-to-project.mjs --project . --packages
         node <workbench-root>/scripts/check-deps.mjs --project .

     then upgrade each `upgrade` row and rename what still carries starter names (`skills/start-project/references/stages.md`, stage 6, steps 3 and 4).
   - A stack without a starter (for example `nextjs` alone): create the framework app with its official command (`npx create-next-app@latest .` in the project folder, TypeScript and the app router), then vendor the packages, run the dependency check, and rename the same way. Note in the gate report that no starter was used.
   - Both directions live in one app as `/arah/a` and `/arah/b`, with one install and shared assets.
   - Fonts load through the stack (`next/font`, Fontsource, or the stack's equivalent).
   - Data is fictional and lives in code: no `.env`, database, migrations, or login. Laravel with Inertia runs with `php artisan serve` and Vite, session driver `file`.
6. **Tools and assets (Must, K2).**
   - Detect first: `node .workbench/skills/creative-mode/scripts/asset-tools-status.mjs --smoke --json docs/design/asset-tools.json`. When `usable` is empty, or the tool a direction needs fails, stop and ask Ferdi before going further. Never fall back to a placeholder.
   - Make each asset once with the tool from "Which tool for which asset" (`asset-tools.md`) and use it in both directions. Only what no tool can make becomes an image prompt for Ferdi (`templates/asset-request.md`).
   - Record provenance in `docs/design/asset-manifest.md` and mark each hero or stage subject with `data-asset="<root-relative path>"`.
   - The UI never carries a placeholder, a "pengganti" label, or a note for Ferdi. Notes go into the gate report.
7. **Slice per direction (K1).**
   - Per model: landing or `journey`, the hero and at most one signature section; `stage`, the stage with its HUD and one mode switch; app, one main screen.
   - Marks: `data-page`, `data-page-model`, `data-slice` on the root, and the `data-check` marks of `skills/visual-qa/SKILL.md`, step 2.
   - The phone version is the same design, adapted (`responsive-art-direction.md`, ADR-0052): the core kept, every other piece given its placement (`fit`, `overlap`, `over`, `background`, `stack`, `condense` or `merge`, `hide` last with a reason), never the desktop stacked in order.
   - Draft copy and three headline options come from `skills/copywriting/SKILL.md`.
8. **Measure and review (Must, K7).**
   - Per route, with the flags exactly as the script headers give them, then fix every fail. `with-server` first warms each target URL once (up to 300 s, `--warm <seconds>`, `--warm 0` to skip), so the first dev compile cannot eat the check's budget:

         node .workbench/skills/visual-qa/scripts/with-server.mjs --cmd "npm run dev" --url http://localhost:3000/arah/a -- \
           node .workbench/skills/visual-qa/scripts/check-layout.mjs --url http://localhost:3000/arah/a --slice \
           --tools docs/design/asset-tools.json --manifest docs/design/asset-manifest.md --widths 1440,390 \
           --json docs/design/slices/arah-a-layout.json

   - Then the `visual-reviewer` subagent (`agents/visual-reviewer.md`, "Stage 5 slice review") scores in a fresh context. It gets only the brief, the slice URLs, and the 2 or 3 reference records, never the builder's notes or scores. It writes `docs/design/slices/arah-<a|b>-rubric.json` with `"stage": "slice"` and a `"role": "reviewer"` scorer, and saves `arah-<a|b>-1440.png` and `arah-<a|b>-390.png`.
   - The builder may add scores as `"role": "builder"`; they do not count. Run `node .workbench/skills/visual-qa/scripts/rubric.mjs docs/design/slices/arah-a-rubric.json`. Exit 3 (pending) means the gate is not ready. At most three fix rounds; what stays under 4 is named in the gate message.
9. **Gate message.** For someone who is not a designer, Minto order: the recommendation first, then the reasons, then details.
   - `docs/design/direction.md` before the gate holds only, per direction: the thesis and signature moves, the palette with its color strategy, the real fonts, and the 2 or 3 nearest references with what each gives (ADR-0063 K5). The rest of the file (the full sections of `templates/design-direction.md`, CTA inventory, contrast table, "Catatan selera") is written after Ferdi picks, for the chosen direction only (steps 10 to 14).
   - The command Ferdi runs (`npm run dev`) and the two URLs.
   - Per direction: how it looks and feels and why it fits the product; how the hero's pieces sit on the phone, in plain words with the standard terms; what each object of its visual means, one line each (`asset-tools.md`, "Meaning before material"); its thesis and moves in plain words.
   - No color codes, font names, or technical terms; they stay in `direction.md`.
   - The assets made with their tools, and the two weakest reviewer items per direction. Provenance and limits go here, never in the UI.
   - A gate without these is not ready: the navigation outline, the archetype line, two directions with thesis, moves, palette, and fonts, `asset-tools.json`, a `real-visual` pass, a layout JSON without a fail per direction, a reviewer rubric that is not pending, the two screenshots per direction, and the headline options.

## Gate (Must)

Ferdi chooses on localhost, picks, combines, or changes, and approves the navigation map. The AI never chooses silently. His pick, what he rejected, and his words go into "Catatan selera" in `direction.md`, for the learning loop. His judgment overrides every score.

## After the choice

For the chosen direction only.

10. **Fold the slice into the app.** Remove the losing route and its files, move the chosen one to `/`, keep the assets. It is the foundation of stage 6.
11. **CTA inventory (Must, ADR-0057), contrast, and decisions.** Fill "Inventaris CTA" of `templates/design-direction.md`: every link and button of the header, hero, and each section, with label, place, kind, destination, and function. No two header controls share a destination (the logo going home excepted), every repeat outside the header has its reason, and every label matches where it lands (`skills/build-landing-page/SKILL.md`, step 2). Fill the full contrast table. Record the Zwicky box and decision matrix in "Jejak keputusan" (`references/method/thinking-tools.md`); the box includes the hero's mix of sources (`asset-tools.md`, Combine) and the navigation pair for desktop and phone (`visual-patterns.md`, "Navigation patterns"; read "Navigation used so far" first, S-39).
12. **Source sweep (Must, ADR-0060).** For every decorative or animated piece beyond the slice, one slot each (hero background, hero subject, text effect, section background, card, marquee, CTA):

        node .workbench/skills/design-direction/scripts/ui-sources.mjs search "<what the slot needs>" --slot <slot> --log docs/design/source-sweep.json

    `direction.md` names two or three candidates per slot with demo links; the chosen one goes into `component-mapping.md` with its slot and source, after `view` and the license check (`ui-resources.md`). Writing a piece yourself needs a reason about fit; a dependency of the approved motion stack (ADR-0053) is not one. Then:

        node .workbench/skills/design-direction/scripts/ui-sources.mjs check docs/design/component-mapping.md

    It fails a piece without a sweep, a slot searched in fewer than three libraries, a piece without a decided source, and a hand-written piece whose only reason is a motion-stack dependency (`write-own-reason`). Show its `adoption` count as a question, never a quota.
13. **Asset plan for the remaining pages, and the storyboard.** For each place that still needs an image (banners, empty states, login, cards, accents) the client's own assets come first; the rest gets its tool from `asset-tools.md`. Count what Ferdi has to provide; more than about five for one page needs his OK (`visual-assets.md`). Capture the chosen slice at both widths:

        node .workbench/skills/visual-qa/scripts/storyboard.mjs --url http://localhost:3000/ --width 1440 --height 900 --out docs/design/slices/storyboard-1440
        node .workbench/skills/visual-qa/scripts/storyboard.mjs --url http://localhost:3000/ --width 390 --height 844 --out docs/design/slices/storyboard-390

14. **Write `docs/design/`:** `direction.md` from `templates/design-direction.md`; `reference-analysis.md`; `tokens.json` (`{ "recipe", "treatments", "palette", "colors": { "brand", "brandSecondary", "brandAccent" } (oklch, light and dark, project palette only), "font", "radius", "darkMode" }`); `component-mapping.md` from `templates/component-mapping.md`; `asset-manifest.md` from `templates/asset-manifest.md`.
15. **Sync.** Sync again with the chosen recipe, then restart the session so the MCP servers load: `node <workbench-root>/scripts/sync-to-project.mjs --project . --style <recipe>`. Add `--mcp <list>` only to change the default servers, `--mcp none` to remove them, `--mobile flutter` or `--mobile react-native` when a mobile app is in scope.

## Output

- Before the gate: the slices at `/arah/a` and `/arah/b`, `docs/design/asset-tools.json`, `asset-manifest.md`, and `docs/design/slices/` (layout JSON, reviewer rubric, and the two screenshots per direction).
- After the choice: `docs/design/direction.md`, `reference-analysis.md`, `tokens.json`, `component-mapping.md`, `source-sweep.json`, the storyboard, and the recipe recorded in `.workbench.json`.
- `docs/design/previews/arah-*.html` is no longer written (a project that passed stage 5 before 0.40.0 keeps its previews).

Every later UI task reads `docs/design/` and invents no design decisions. A visually heavy page gets a spec from `templates/section-spec.md` first. A project started before this skill keeps `docs/03-design.md` in the role of `direction.md`. Report the files written and what is open (assets Ferdi must provide).

## Common mistakes

- Offering the six recipes as a menu, or directions that differ only in color.
- A placeholder or "pengganti" label in the UI, or a fake asset after the tools check failed instead of stopping to ask.
- A direction outside the fixed archetype.
- The builder scoring its own slice, or reading the reviewer's rubric first.
- Reading whole references "to be safe". Three directions without Ferdi asking.
- Fonts by `<link>` or a system fallback instead of the stack's loader.
- Choosing for Ferdi because the recommendation looks obvious, or a gate message full of color codes and font names.
- Copying a reference instead of naming the patterns taken from it.
- A header action that repeats a header link, or a label that does not match where it leads (RP5).
- One plain ground under every section (RP5).
