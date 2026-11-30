---
name: design-composition
type: skill
scope: global
version: 0.7.1
status: draft
description: Use for sections that carry the impression of a product - hero and signature landing or portfolio sections, a dashboard home, prominent empty states and onboarding, or any "make it creative" request; derives two or three directions from the relationships in the real content, picks one with reasons, writes a blueprint with the phone placement of every piece, sources UI and assets, builds it, and reviews the rendered screenshots before stopping.
depends_on: [visual-composition, visual-assets, ui-resources, asset-request, composition, motion, agent-tool-safety, ux-laws, polish-pass, responsive-art-direction, mobile-patterns]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "Given two sections whose content has different relationships, a weaker model produces different directions for each, justifies every decorative element by a relationship in the content, shows how the layout changes at 360 px, and reports screenshot review results instead of claiming the design works"
---

# Design composition

Turns "make this section good" into a designed section with one clear idea. The idea comes from the content in front of you, never from a stored shape. The worked examples in `references/worked-examples.md` show how to reason; their forms are not answers to reuse.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- A hero or a signature section of a landing page or portfolio (`skills/build-landing-page/SKILL.md` sends them here).
- A dashboard home, a prominent empty state, an onboarding screen, or an app page whose spec has a visual brief (`skills/feature-gap-analysis/SKILL.md`).
- A request such as "buat lebih kreatif", "jangan monoton", "seperti website modern", or a section the review called generic.

Not for ordinary tables, forms, settings, or detail drawers: those follow `references/frontend/ui-behavior.md` and the ui-react components.

## Inputs

- The real content of the section (from the client, the database, or the brief). Placeholder content is marked "Contoh".
- `docs/design/direction.md` with `component-mapping.md` and `asset-manifest.md` (`docs/03-design.md` in older projects): recipe, treatments, palette, font, radius, dark mode, UI sources, and whether Claude Design is used.
- The recipe in `design-system/styles/` and `design-system/compatibility.md`.
- `references/frontend/visual-composition.md`, `visual-assets.md`, `ui-resources.md`, `composition.md`, `motion.md`.
- The sections around this one (for rhythm) and the existing components.

## By model strength

The catalogs this skill points to (composition moves, hero compositions, motion recipes, calibrations) are defaults, not a form to fill (`AGENTS.md`, Using this workbench by model strength).
- **Strong model:** design from the brief, the purpose lines, and Ferdi's taste profile with your own judgment first, then take what serves the idea from the catalogs, or invent a move and describe it. When you depart from a default, write the reason in the direction or the spec. The musts still hold: the firm taste entries, accessibility, licenses, the gate, and objective check failures.
- **Guided model:** follow the steps in order, pick from the catalogs, fill every table of the templates, and run every check.

## Steps

1. **Section brief.** Write in a few lines:
   - who sees it and what they should take away (one sentence);
   - the content inventory: every item that will appear, with its source;
   - the relationships inside the content (sequence, center and members, pairs, process, comparison, one key number, groups, hierarchy, or none).

   A relationship that is not in the content is not added for the sake of a form.

2. **Candidate forms.** Map each relationship to candidate forms with the table in `visual-composition.md`, "From content to form". Note which primitives each form needs (focal anchor, connective motif, sculptural surface, background field, color break, layering).

3. **Directions.** Write two or three directions that differ in idea, not only in color: different topology, different motif, or different focus. For each, one paragraph and a rough ASCII sketch. Compare them in a table:

   | Criterion | Question |
   | --- | --- |
   | Meaning | Does every visual element show something true about the content? |
   | Clarity | Is the focus obvious and the text readable at a glance? |
   | Fit | Does it stay inside the recipe, treatments, and tokens? |
   | Mobile | Is there a sensible 360 px form that adapts every piece before removing any (ADR-0052): the arrangement kept where it carries the style, overlaps kept, connectors recomputed, never a shrunken drawing or a plain stack by default? |
   | Cost | Implementation effort and new dependencies |
   | Performance | Blur, WebGL, large images, and animation cost |
   | Variety | Does it differ from the neighboring sections and from what the worked examples show? |

   Pick one and write the reason. Show the directions to Ferdi before building only when they differ a lot and are costly to reverse (the hero, the identity section of a portfolio, the dashboard home). Otherwise decide, build, and report the choice; this is a class C decision.

4. **Blueprint.** For the chosen direction:
   - elements and their role (anchor, member, connector, field, emphasis);
   - relationships each connector or grouping expresses;
   - layers (background, content, foreground), at most three;
   - layout at 360, 768, and 1440 px, with the phone placement of every piece and its reason (`references/frontend/responsive-art-direction.md`, Placement decisions: `fit`, `overlap`, `over`, `background`, `stack`, `condense` or `merge`, and `hide` last with a reason; the core never hidden);
   - motion per tier (full, compact, still) from `motion.md`; the still tier shows the final state;
   - assets: code, generated image, public asset, or hybrid (`visual-assets.md`);
   - UI sources per element (`ui-resources.md`), with a candidate record for anything from outside the project.

5. **Sources.** Reuse project components and ui-react first. Take outside code only after reading it under `rules/global/agent-tool-safety.md`; adapt colors to tokens and add reduced motion.

6. **Assets.** Make each image the blueprint needs with the tools of `references/frontend/asset-tools.md` first: local image generation, a cut-out and a depth map for 2.5D, Blender, FreeCAD. Only what they cannot make becomes `docs/asset-requests/NN-<name>.md` from `templates/asset-request.md`, with the slot built at its final size and a visible "aset menyusul" marker. A set of icons is one request with one shared style block.

7. **Claude Design (optional).** When the design direction says Claude Design is used for this section, write the brief block of the asset request from the blueprint, stop, and let Ferdi run it. Treat what comes back as a reference: rebuild it with the project's tokens and components, and check it against the meaning test. Never paste its CSS colors or fonts over the recipe.

8. **Build.** Implement with the recipe's surfaces and tokens (no hard-coded colors), semantic HTML, keyboard access for anything interactive, and `aria-hidden` on decorative layers.

9. **Render and review.** Start the app and capture the section at 360, 768, and 1440 px:

       npx playwright screenshot --viewport-size "360,800" --full-page <url> .screenshots/<section>-360.png

   (repeat for `768,1024` and `1440,900`; add `.screenshots/` to `.gitignore` if it is not there). Playwright comes from the project's dev dependencies (`references/frontend/e2e-testing.md`); adding it is a level 2 change. A browser automation tool may be used instead when one is available. Review the images with `references/visual-review.md`, or hand them to the `visual-reviewer` agent. Fix what fails and capture again: at most two rounds, then report what still fails and why.

   A screen of a mobile app is composed the same way, with phone (360 by 800 dp) and tablet (768 by 1024 dp) instead of the three web widths, the touch targets and safe areas of `references/mobile/design-recipes.md`, and screenshots from an emulator (`adb exec-out screencap -p > .screenshots/<screen>-phone.png`) or a golden test. A device that cannot be run here (iOS without a Mac) is reported, not assumed. The sizes and forms of a personal home, a detail screen, a floating pill navigation, and image masks are in `references/patterns/mobile-patterns.md`.

10. Stop at the gate.

## Agents

- `composition-designer` (read-only) can do steps 1 to 4 when the content and context are large; give it the handoff contract from `skills/orchestration/references/handoff-contract.md`. This session still chooses and builds.
- `visual-reviewer` does step 9's review from screenshots without editing code.

## Output

All text follows `rules/global/writing-and-visual-style.md`.

- In the feature spec (or `docs/features/NN-landing.md`), a section "Komposisi" with: the brief, the directions table, the choice and reason, the blueprint, candidate records, and the review results with screenshot paths.
- The built section.
- `docs/asset-requests/*.md` for every image still needed.

## Gate

Stop and show Ferdi:
- the chosen direction, the reason, and the alternatives in one line each;
- screenshots at 360, 768, and 1440 px;
- the review checklist results, including anything that still fails;
- open asset requests and what Ferdi must generate or provide;
- new dependencies, with size and license.

## Verification

- Every decorative element passes the meaning test with a written one-line reason.
- The directions differ in idea (topology, motif, or focus), not only in color.
- The 360 px layout was designed, captured, and reviewed.
- No hard-coded colors; the section works under the project's recipe and in dark mode when the project has it.
- Reduced motion shows a complete, still final state.
- No unmarked placeholder or random stock image.

## Common mistakes

- Starting from an effect ("let's add an animated beam") instead of from the content's relationships.
- Reusing the form of a worked example because it looked good there.
- Three directions that are the same layout in three colors.
- Shrinking a desktop network to 360 px until labels are unreadable.
- A beam or orbit between items that have no relationship.
- Claiming the section looks good without screenshots.
- Installing two animation libraries for two effects that one library or plain CSS can do.
