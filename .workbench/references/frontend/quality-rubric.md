---
name: quality-rubric
type: reference
scope: global
version: 0.9.0
status: draft
description: The quality rubric v2 that defines "bagus" - fifteen items in four groups (idea, craft, experience, trust), a 1 to 5 scale with anchors at 1, 3, and 5 taken from real evaluations (the phone item scoring the placement decision of every piece), scoring rules (evidence, the lower score when unsure, both widths, who scores (the builder never decides), at most three rounds), caps from the layout check, and the rubric.json that rubric.mjs gates on.
depends_on: [polish-pass, ux-laws, writing-and-visual-style, typography, motion, responsive-art-direction]
stacks: []
verification: "A page reaches Ferdi only when skills/visual-qa/scripts/rubric.mjs exits 0 on its rubric.json and layout-check.json: every item at 4 or more after the caps, each score with evidence at 1440 and 390 px, the scorers' model and effort recorded"
---

# Quality rubric

"Bagus" is measured, not felt. The rubric scores a rendered page from 1 to 5 on fifteen items, with evidence, and a script refuses the gate while any item is under 4 (`skills/visual-qa/scripts/rubric.mjs`). Before the direction gate the same rubric judges the two slices of stage 5 (`stage: "slice"`, ADR-0063), on the items marked "preview" plus `motion`. A project that passed stage 5 before 0.40.0 keeps the `preview` stage.

## Items

| # | Id | Item | Group | Preview |
| --- | --- | --- | --- | --- |
| 1 | `purpose` | Purpose | Ide | yes |
| 2 | `one-idea` | One idea | Ide | yes |
| 3 | `signature` | Page signature | Ide | yes |
| 4 | `hierarchy` | Hierarchy | Garapan | yes |
| 5 | `main-action` | Main action | Garapan | yes |
| 6 | `color` | Color | Garapan | yes |
| 7 | `typography` | Typography | Garapan | yes |
| 8 | `space` | Space and restraint | Garapan | |
| 9 | `rhythm` | Rhythm | Garapan | |
| 10 | `polish` | Polish | Garapan | |
| 11 | `copy` | Copy | Pengalaman | yes |
| 12 | `phone` | Phone | Pengalaman | yes |
| 13 | `motion` | Motion | Pengalaman | |
| 14 | `truth` | Distance, assets, and truth | Kepercayaan | yes |
| 15 | `requests` | Explicit requests | Kepercayaan | yes |

The groups: **Ide**, does the page have one idea from the product and the signature of its page type; **Garapan**, is it crafted; **Pengalaman**, does it work for a person on a phone, in motion, in words; **Kepercayaan**, is it true and did it do what Ferdi asked.

## Scale

| Score | Means |
| --- | --- |
| 5 | Matches the 5 anchor; a senior designer would change nothing important |
| 4 | Good; one small flaw a visitor would not notice |
| 3 | Works but generic, or one flaw a visitor notices |
| 2 | A clear defect, or a score given without evidence |
| 1 | Missing or broken |

## Anchors

Each anchor comes from a real evaluation, so a weaker model compares against the same examples a strong one would.

**1. Purpose.** 1: the visitor cannot tell what is offered, or the page lost what it was for (catalog direction C, first version: the graph could no longer be clicked). 3: the offer becomes clear only after reading the body text. 5: a stranger says within 5 seconds what it is, for whom, and what to do, and the main interaction still works.

**2. One idea.** 1: effects borrowed from a reference with no tie to the product (RP2: the fruit around a soda can became buttons and needles around a jacket). 3: an idea from the product exists, but the hero does not carry it. 5: one visual idea from the product, named in a sentence and carried by the hero (Auralis: particles forming the hand).

**3. Page signature.** The default of the page type: on a landing page the look its direction chose, the cinematic layer or modern still (`references/frontend/cinematic-layer.md`; ADR-0054), the dashboard signature on a dashboard (`references/frontend/dashboard-signature.md`), the direction's signature touch on other pages. 1: a flat hero with no scene; a dashboard whose opening repeats its figures in a row of identical stat cards (GPT-6 Luna's sandbox dashboard). 3: a scene in the hero but plain sections; a varied bento where one anatomy dominates. 5: scene, glass, palette light, the subject in a composed pose rather than an upright catalog shot (Dynamic pose), and two or more section plays at the intensity the product asks for (the GetLayers study); for modern still, a finished plate, a cut-out subject across the structure, the unify step, and a visual form per section (IMG_4983), anchored the same way (1: a flat hero with no plate and no subject; 3: a plate and a pasted cut-out without the unify step); an opening without repeated figures, varied sizes and anatomies, and one dark emphasis tile (`dashboard`, `IMG_4634`). A 3D object that reads as a primitive (one flat color, no reflections, no contact shadow, no label where the real object has one) holds the item at 3 at most, whatever the scene around it: the evidence is its contact sheet and the result of `check-glb` (`references/frontend/asset-tools.md`, Visual inspection).

**4. Hierarchy.** 1: several elements compete for the first look (RP3: the shirt too big and covering the headline). 3: the focal point is clear, the next step is weak. 5: the eye goes headline, subject, action, with one focal point.

**5. Main action.** 1: the main button blends in, is covered, or carries a "segera hadir" badge (RP3). 3: visible, but a second action competes with it. 5: the most visible control, at least 3:1 against what is behind it, its text at least 4.5:1, in the one accent.

**6. Color.** 1: invented colors or several accents (catalog direction C: invented series colors). 3: palette colors, but the accent is spread over decoration, two hues fight, or text merges with the image behind it (Entri 2e). 5: palette colors, one accent, a stated harmony, generated light in palette hues that sit together, no UI element that mixes hues, and text that stands apart from every image behind it (`hero-text-contrast`).

**7. Typography.** 1: extreme display type, tiring body text, or three families. 3: readable but flat: no contrast between display and body. 5: within `references/frontend/typography.md`, a comfortable display with one expressive word, at most two families.

**8. Space and restraint.** 1: every corner filled, objects compete with the subject (RP3: the particles too thick around the shirt); or large empty areas with no role (the 0.33.0 test page: a can beside a short headline in a pale field). 3: calm overall, with one crowded or one dead area, or a reading group scattered across the hero (Entri 2e, `hero-text-group`). 5: every large empty area has a role named in the section spec (breath, stage, atmosphere, pause; `visual-composition.md`, Space with a role), the page is not dense yet nothing is empty without meaning (Ferdi's references: the house page, the moped on its carved stage, Lumen's sky and water), and the hero holds the subject, the headline, one line, the action, and at most two kinds of supporting elements.

**9. Rhythm.** 1: one block repeated down the page, or fewer than four content sections (RP2: two sections and a header with two links; a ribbon on the hero edge); or filler panels standing in for section plays. 3: enough sections, but alike, with one card anatomy everywhere, or a style that changes from section to section with no thesis. 5: the direction's three to five signature moves recur with variation in every main section, sections alternate alignment, density, and surface, card anatomies follow the content, and loud and quiet sections alternate.

**10. Polish.** 1: the property "before": no visible selected state, mixed control styles, a promo glued to the screen edges. 3: most operations of `references/frontend/polish-pass.md` done, one or two symptoms left. 5: every applicable operation done (the property "after").

**11. Copy.** 1: meta-copy or UI instructions as headlines (RP2: "bahan yang tadi melayang"). 3: clear but generic, about the company instead of the visitor. 5: passes the tests of `skills/copywriting/SKILL.md`, about the product and the buyer.

**12. Phone.** 1: the composition breaks at 390 px: horizontal scroll, the desktop stacked in order (text, button, image, cards), a menu as a plain box of links (RP3: the crop became a plain box, the navbar stiff). 3: works, but loses the idea or the details of desktop, or hides the core to make room. 5: the same design, adapted (`references/frontend/responsive-art-direction.md`, ADR-0052): every piece in the placement its phone map names, with its reason (Ferdi's About Me: the arrangement kept, chip, traces, and cards re-fitted, never removed), the subject centered and dominant with the text over or beside it as decided, desktop overlaps and connections kept, secondary pieces condensed or merged and hidden only with a written reason (the Lumen and Engineering Intelligence pairs), a designed menu (`references/patterns/visual-patterns.md`, Navigation patterns), touch targets of 44 px. The scorer holds the item at 3 at most when a layered or connected desktop arrives as a plain stack, when a core piece is hidden, or when a piece is hidden without a reason, whatever else the phone does; the layout check rows `mobile-plan-*` cap it as well (table below).

**13. Motion.** 1: motion without a reason, a loop on a control or on content being worked on, a loop that runs off screen or is seen starting as it scrolls in (catalog direction C: breathing nodes in the graph people work with). 3: correct but flat: only the headline enters and the rest stands still (Entri 2e), or entrances only with no signature motion where the style words ask for one. 5: a hero motion language per layer (atmosphere, subject, headline, supporting text, actions, secondary pieces; `motion.md`, Hero motion language) with at least two techniques and entrances ordered by the reading path, life in the scene, responses to hover and tap, one signature motion from the scene or the signature touch, with compact and still versions; ambient loops that start before they show, pause off screen, and resume where they stopped.

**14. Distance, assets, and truth.** 1: a copy of the reference, a number that does not match its source, or counts of the demo data (catalog direction C: "163 aset" for 163 nodes of three kinds; the Luna dashboard: "Ringkasan relasi data"). 3: original, with one borrowed detail or one unchecked number. 5: passes the copy check of `design-intelligence.md`, few supporting assets from the product's story, every number checked against its source with what it counts named.

**15. Explicit requests.** 1: a request from Ferdi dropped silently (RP3: the animated background inside the crop). 3: every request built, one weaker than asked and not named. 5: every request listed in the trace ("Jejak keputusan") with where it was built; one not built is named in the gate with its reason.

## Motion signature

When the style words ask for motion (futuristik, energik, playful, beranimasi, hidup) and on every landing page, item 13 needs a signature motion to score above 3: on a landing page the scene's motion, a sequence of its motion plan, or, for modern still, the hero's layered entrance (plate, subject, reading group, accent); the signature touch's motion elsewhere. Other pages score item 13 on restraint: one entrance, responses, and ambient loops only outside the work area.

## Scoring rules

1. **Evidence.** Every score names its evidence: a row id of the layout check, a screenshot area ("390, hero bawah"), or a file and line. A score without evidence counts as 2.
2. **Unsure, take the lower.** Between two scores, write the lower one.
3. **Both widths.** Score at 1440 and at 390 px; the item gets the lower of the two. A missing width counts as 2.
4. **Who scores (Must, ADR-0063 D8).** Each scorer has a `role`: `builder`, `reviewer`, or `ferdi`. The builder never decides pass or fail: its scores are shown in their own column and do not count. The reviewer is a fresh-context subagent (`visual-reviewer`) that has not seen the builder's scores or notes. The final score of an item is the lower score of the non-builder scorers; Ferdi's judgment at the gate overrides the reviewer. With no reviewer or ferdi scorer the result is pending (`rubric.mjs` exits 3), neither a pass nor a fail. A scorer without a role counts as builder, with a warning; an unknown role makes the file invalid.
5. **Caps.** A failed or warned row of the layout check caps its items (table below), whatever the scorers wrote.
6. **The gate.** Every item at 4 or more. `rubric.mjs` exits 1 otherwise, and also when the layout check result is missing: the check is never skipped.
7. **At most three rounds.** Fix and score again up to three times. After the third round, the items still under 4 go to Ferdi in the guided approval of `skills/visual-qa/SKILL.md` with their evidence and the decision the fix needs.
8. **Model and effort.** Every scorer records its model and effort; the before-after record and `docs/evaluations/progress.md` record them too, so results can be compared across models.

## Caps from the layout check

| Row id | Caps when `gagal` | Caps when `peringatan` |
| --- | --- | --- |
| `page-errors` | polish 2 | |
| `no-horizontal-scroll` | phone 2, polish 2 | |
| `one-h1` | hierarchy 3 | |
| `sections-min` | rhythm 2 | |
| `sections-target` | | rhythm 4 |
| `hero-marked` | hierarchy 2, signature 2 | |
| `subject-size` | hierarchy 3, space 3 | |
| `subject-position` | hierarchy 3 | |
| `type-behind` | one-idea 3 | |
| `phone-hero-layered` | phone 2 | |
| `phone-crop` | phone 2 | |
| `crop-below-nav` | | phone 4 |
| `no-leaks` | polish 2 | |
| `no-empty-columns` | | space 3 |
| `action-marked` | main-action 2 | |
| `action-not-covered` | main-action 1 | |
| `action-contrast` | main-action 2 | |
| `no-soon-badge` | main-action 2 | |
| `loops-marked` | motion 2 | |
| `loops-pause` | motion 2 | |
| `loops-prestart` | motion 3 | |
| `loops-reduced` | motion 2 | |
| `lang-flag` | requests 3, polish 3 | |
| `mobile-plan-layer` | phone 2 | |
| `mobile-plan-hide` | phone 3 | |
| `mobile-plan-phone-only` | phone 3 | |
| `mobile-plan-fit` | phone 2 | |
| `mobile-plan-overlap` | phone 3 | |
| `mobile-plan-over` | phone 3 | |
| `mobile-plan-background` | phone 3 | |
| `mobile-plan-hide-reason` | phone 2 | phone 4 |
| `subject-centered-phone` | phone 3 | |
| `hero-fits-viewport` | space 3, main-action 3 | |
| `section-forms` | rhythm 3 | rhythm 4 |
| `neutral-text` | color 3 | |
| `hero-scale-contrast` | | hierarchy 3 |
| `media-resolution` | polish 3, signature 3 | polish 4 |
| `hero-text-group` | | space 3, hierarchy 3 |
| `hero-text-contrast` | hierarchy 3, color 3 | |
| `hero-entrance` | | motion 3 |
| `hero-entrance-reduced` | motion 2 | |
| `selected-states` | polish 2 | polish 3 |
| `floating-actions` | | polish 3 |
| `row-styles` | | polish 3 |
| `promo-inset` | | phone 3 |
| `menu-opens` | phone 2 | |
| `menu-pattern` | phone 3 | phone 4 |
| `menu-icons` | phone 3 | |
| `menu-lang-flag` | phone 3 | |
| `cinematic-off` | | signature 4 |
| `cinematic-scene` | signature 1 | |
| `cinematic-scene-size` | signature 2 | |
| `cinematic-scene-content` | signature 1 | |
| `cinematic-scene-drawn` | signature 1 | |
| `cinematic-sections` | signature 3 | |
| `journey-stage` | signature 3, motion 3 | signature 4 |
| `motion-modes` | motion 3, signature 4 | motion 4 |
| `content-width` | space 3, rhythm 4 | space 4 |
| `fast-scroll-settles` | motion 2 | motion 4 |
| `dashboard-opening` | | signature 3 |
| `dashboard-repeated-figures` | truth 2, signature 2 | |
| `dashboard-opening-figures` | signature 3 | |
| `dashboard-card-sizes` | signature 3, rhythm 3 | |
| `dashboard-anatomies` | signature 3 | |
| `dashboard-dark-tiles` | | color 3 |

A page that declares its motion plan (`data-motion-plan` on the page root, `data-motion-mode` on each section) is measured against that plan, not against the cinematic layer: `motion-modes` fails when a section states no mode or a mode outside `still`, `regular`, `interactive`, `sequence`, or when plan `none` carries a `sequence` section, and warns when a named plan has no `sequence` section. A page with plan `none` (a modern still or regular page) gets no `cinematic-off`, `cinematic-scene`, `cinematic-sections`, or `journey-stage` row and is not capped for having no film; a hero in `sequence` mode needs its scene, and `cinematic-sections` and `journey-stage` apply only to what the plan declares as a sequence. `content-width` is measured at 1920 x 1080 on every landing page: it fails a section that is not `data-width="text"` and uses less than about two thirds of the width, and warns when the left edges of sections of one width mode disagree. `fast-scroll-settles` runs at every width on a landing page that has a sequence: it scrolls a fresh page to the end and back with real wheel input and fails (motion 2) when the end is not reached in 5 s plus 9 s per play segment, a segment that reports `data-segment-state` is not at `end`, or a section keeps more than 20% of its text unseen on the way back; on a page that declares no plan the same failure is a warning (motion 4), and a built page is judged by it, a preview is not.

`cinematic-off` and the `data-journey="light"` warning remain only for pages that do not declare a plan (built before 0.36.0): `cinematic-off` appears when Ferdi or the client turned the layer off (`data-cinematic-off="<reason>"` on `body`), and the cap keeps that choice visible without failing the page. The same holds for the warnings of the 0.36.0 rows on a page built before that release (no `data-form`, `data-journey`, `data-width`, or `data-nav-pattern` anywhere): `section-forms`, `journey-stage` (also a light journey, `data-journey="light"`, at intensity tenang), `content-width`, `menu-pattern`, and `mobile-plan-hide-reason` warn there and cap at 4.

## rubric.json

The scorers write `docs/design/rubric.json` (one per main page: `docs/design/rubric-<page>.json`):

```json
{
  "page": "landing",
  "url": "http://localhost:3000",
  "round": 1,
  "layout": "docs/design/layout-check.json",
  "scorers": [
    {
      "role": "builder",
      "model": "claude-opus-5-5",
      "effort": "max",
      "scores": {
        "purpose": { "1440": 5, "390": 4, "evidence": "1440 hero: headline names the product and the buyer; 390 hero: action below the fold" }
      }
    },
    { "role": "reviewer", "model": "claude-sonnet-5", "effort": "xhigh", "scores": {} }
  ]
}
```

Every item id of the table appears in every scorer's `scores`. A direction slice adds `"stage": "slice"` and is written at `docs/design/slices/arah-<a|b>-rubric.json` (and its layout JSON beside it, made with `check-layout --slice`): the items marked "preview" plus `motion` are graded, because the slice runs live. Every layout cap applies, except the rows that `--slice` marks `skipped: true` (rows that judge a whole page, such as `sections-min`, `ground-variety`, and `section-forms`); a skipped row never caps. The reviewer is the scorer that counts, and the builder's scores are shown only (scoring rule 4). A legacy direction preview (before 0.40.0) adds `"stage": "preview"` and is written at `docs/design/previews/arah-<a|b|c>-rubric.json`: only the items marked "preview" are graded. A preview covers the whole page at storyboard fidelity, so the section counts and `cinematic-sections` cap it like a built page; only `journey-stage`, which needs the live scroll of the built page, does not cap it. Run:

    node <workbench>/skills/visual-qa/scripts/rubric.mjs docs/design/rubric.json [--out docs/design/rubric.md]

It prints the final score per item with the scorer scores, the caps that applied, and the two weakest items, and exits 0 only when the gate passes (1 when it fails, 2 when the file is invalid, 3 when no reviewer or ferdi has scored yet).
