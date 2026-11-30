---
name: writing-and-visual-style
type: rule
scope: global
version: 0.11.0
status: draft
description: Plain writing and deliberate visuals for everything AI produces in a project - no em dashes, no filler, no meta-copy, no mixed-hue gradients, no emoji or icons as decoration, illustrations for empty states, one accent per screen, decoration only with a purpose and within limits, no label on the edge of the hero, no numbered cards, and a phone that adapts every piece before removing any.
depends_on: []
stacks: []
verification: "npm run validate reports no em dash in skills, rules, references, templates, or recipes; a review of new UI finds no mixed-hue gradient, gradient text, emoji, meta-copy, label on the edge between the hero and the next section, or numbered card"
---

# Writing and visual style

Ferdi's standing rule for every project and every asset (review of Phase 11). It covers text AI writes (UI copy, documents, comments, commit messages) and visual choices AI makes. A project may relax a point only through an ADR.

## Writing

1. **No em dash (U+2014, the long dash).** Use a colon, a comma, parentheses, or two sentences. Do not use an en dash (U+2013) as a sentence separator either; it stays only in number ranges ("2–3"). `npm run validate` rejects em dashes in skills, rules, references, templates, and recipes.
2. **Plain sentences.** Say the thing. No filler openers ("It's worth noting that", "In today's world"), no hype words ("seamless", "robust", "cutting-edge", "unlock", "elevate"), no rhetorical questions in UI.
3. **Short and specific.** Labels name the action ("Simpan pesanan", not "Submit"). Messages say what happened and what to do next.
4. **No emoji** in UI text, headings, buttons, or documents, unless the client's brand guide asks for them.
5. **One language per surface**, following the project's i18n decision (ADR-0004 for workbench assets).
6. **Empty values** show a hyphen ("-"), not an em dash.
7. **Placeholders** show a generic example (John Doe, john@example.com) or a short prompt ("Masukkan nama lengkap Anda"). Never an Indonesian or real person's name in a placeholder, and never a placeholder instead of a label.
8. **No meta-copy.** UI text talks about the product and the visitor, never about the page itself or its effects ("bahan yang tadi melayang di sekitar jaket", "gulir untuk melihat keajaiban"). Marketing copy (headlines, section text, calls to action) follows `skills/copywriting/SKILL.md` (Evaluasi Real Project #2, RP2-11).

## Visual

1. **Palette hues in the atmosphere, never mixed inside a UI element** (Ferdi, 2026-11-10, ADR-0050; this replaces the one-hue rule of 2026-11-09).
   - The atmosphere may carry up to three hues when they do not clash. The atmosphere is light, glows, particles, aurora, liquid, mesh gradients, and the scenes of `references/frontend/cinematic-layer.md`. The hues come from the project palette, with the colors Ferdi or the client gives first and never an invented hue. One hue dominates and the others are accents, and they are analogous (within about 60 degrees on the color wheel) or a pair the palette plans. No rainbow, no cycling through the spectrum; a holographic sheen stays a sheen across one hue with a white highlight. The same set of hues runs through every section.
   - A UI element never mixes hues. That covers buttons, links, chips, badges, toggles, inputs, sliders, progress bars, focus rings, icons, text and headings (no gradient text; taste profile O-01), card borders and strokes, navigation pills, tooltips, and table and chart cells outside the data colors. Each takes one palette color, or tints and shades of one hue.
   - Saturated areas where hues meet never sit behind text being read (`references/frontend/visual-composition.md`, Text over imagery).
   - The treatments `gradient` and `ambient-glow` stay one-hue presets. Photos and videos keep their own colors, or become a duotone in the palette. The colors of a reference are not taste: the scene is re-colored to the project palette.
2. **One accent per screen.** The palette's primary marks the main action and the key data; secondary and accent colors are for data series and tags, not decoration.
3. **Colors come from the project's palette** (`design-system/palettes/`), never from a recipe. When the project has not chosen, use the neutral palette.
4. **One color system, applied the same way on every screen.** This is strict, because mixed colors are the most common way AI makes a UI look unplanned:
   - Icon badges, stat cards, card headers, and decorative accents all use the primary tone (`tone="primary"`, the ui-react default). Never give neighboring cards different tones for variety; vary the form of the cards instead (image as background, chips on the image, stacked avatars, a stepper or timeline inside, nested cards), as in `references/frontend/data-display.md`.
   - Semantic tones (`success`, `warning`, `destructive`, `info`) appear only where they carry a meaning the text also states: a status, a threshold result, an error, a warning. A green icon on a card that is not "good", or a blue one that is not "information", is a defect.
   - When the project names its colors (brand palette in `docs/design/direction.md` or the older `docs/03-design.md`, client branding), those are the only hues. Nothing outside them is introduced, not even for one icon.
   - Charts use the palette's data colors in a fixed order across the product, so the same series has the same color on every page.
5. **Empty states use illustrations, not icons** (`StateIllustration` in ui-react). Icons belong to navigation, actions, and stats.
6. **No neon glows, heavy blur on text, or drop shadows on text.**
7. **Motion on content explains a change; background motion may loop.** Motion follows `references/frontend/motion.md`. On content and controls it explains a change and runs once per trigger; new rows of a live list that enter one by one explain a change (motion rule 11). Background and complementary motion (a drifting aurora, particles, a slow orbit, a logo marquee, the cinematic scene) may loop as an ambient loop (Ferdi, 2026-11-09; `motion.md`, Ambient loops): marked `data-motion="ambient"`, started a third of a viewport before it shows, paused off screen and in hidden tabs, resumed where it stopped, still under reduced motion, slow, one dominant loop per screen. It never runs on a control and never behind content being read or worked on (tables, forms, charts, long text); on app screens and dashboards that leaves the opening banner, an empty state, and the login page.
8. **Fonts:** the recipe's default (Geist Sans or Roboto) unless the project names one. At most two families per product. Display type stays within the comfort limits of `references/frontend/typography.md`.
9. **Decorative backgrounds** (dots, grid, lines, stars, noise, other patterns) are allowed when they serve the section: identity of a hero or banner, focus on the main block, or separation between sections. Limits: they fade toward the edges with a radial or linear mask (clear in one area, gone at the borders), stay at low opacity, never lower the contrast of the text on them, respect `prefers-reduced-motion`, and stay cheap to render. Each one is recorded with its reason and cost in `docs/design/component-mapping.md`.
10. **No colored border on one side of a card.**
11. **A design does not stop at color.** Every main page gets its asset plan, the decoration it needs, and a polish pass with screenshots before Ferdi's visual approval (`skills/visual-qa/SKILL.md`).
12. **No label on the edge between the hero and the next section.** No label, ribbon, marquee, badge strip, or decorative band sits on that boundary or overlaps it (Ferdi, Evaluasi Real Project #2, RP2-10). The edge itself may be sculpted (a curve, a step, a tab), and the page's main action may sit in a tab or notch designed for it (Ferdi, 2026-11-03; `references/patterns/visual-patterns.md`, Cropping and clipping).
13. **No sequence numbers on cards** ("01", "02", "03"). When order matters, as in the steps of a process, the layout shows it: a connecting line, an arrow, a stepper, or the reading order, and the title says what the step is (RP2-09).
14. **No dead space, no crowding.** Every region of a page carries something useful; short content gets fewer, larger elements with a purpose, never filler (Ferdi, RP3).
15. **The phone is the same design, adapted** (Ferdi, 2026-11-14, ADR-0052). Every desktop piece arrives on the phone in an adapted form, never a reduced design and never a plain stack by default. Each piece gets its own placement (`fit`, `overlap`, `over`, `background`, `stack`, `condense` or `merge`, `hide`), written in the phone map of its section spec. What is connected on desktop stays connected and what overlaps stays overlapping. Hide is the last choice, with a written reason, and the core is never hidden. How to decide: `references/frontend/responsive-art-direction.md`.

## How to apply

- Skills that write documents or UI depend on this rule (`depends_on`), and their output is checked against it before a gate.
- Assets adopted from outside (`skills/import-skill`) are rewritten to follow it.
- When a client's brand guide conflicts with a point here, the brand guide wins for that project; record it in a project ADR.
