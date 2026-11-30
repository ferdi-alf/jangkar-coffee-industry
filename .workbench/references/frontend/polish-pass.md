---
name: polish-pass
type: reference
scope: global
version: 0.1.0
status: draft
description: The polish pass as operations - from a screen that works (the before) to a screen that is designed (the after) - a personal anchor, the main tool first, grouping by proximity, one style per control type, visible selected states, tonal surfaces instead of outlines, one radius scale, a softened promo, no duplicated controls, labels that say what happens, one icon family, separated floating actions, readable chips on photos, lighter cards, images that show what the user gets; each with its symptom, UX law, and check, plus the before-after benchmark.
depends_on: [ux-laws, design-intelligence, visual-patterns, writing-and-visual-style]
stacks: []
verification: "A screen after the polish pass shows none of the symptoms in the operations table, or names the reason an operation was skipped; the layout check reports no failure on selected states, floating actions, control rows, and promos"
---

# Polish pass

The step that turns a screen that works into a screen that is designed. It comes from Ferdi's benchmark pair, a property app home before and after (`reference-images/design-reference/property-app-before.jpg` and `property-app-after.jpg`, the same pair as `WhatsApp Image 2026-11-02 at 11.10.41 (2)`). Ferdi's framing (2026-11-06): the before stands for what he may hand to the AI (an imprecise prompt, a rough reference, an old screen); the after stands for what the AI must deliver from it. The workbench exists so that the second follows from the first without Ferdi describing the after.

## When it runs

- **At design time**, step 4 of the design reasoning chain (`references/frontend/design-intelligence.md`): the directions and their previews already pass it.
- **After the build**, step 4 of `skills/visual-qa/SKILL.md`, on the rendered page, after the layout check.
- **On any input that is itself a draft** (an old screen, a quick mockup, a screenshot that is "kurang lebih seperti ini"): keep its content and functions, never its styling, and run this pass over it (`skills/reference-analysis/SKILL.md`, step 1).

## Operations

Run them in order; skip one only with a reason written in the trace ("Jejak keputusan").

| # | Symptom in the before | Operation | UX law (`ux-laws.md`) | Check |
| --- | --- | --- | --- | --- |
| 1 | The screen starts with a tool; nothing at the top says whose it is | Add an anchor: in an app, the user's avatar, a greeting in words (no emoji), and notifications with a count; on a landing page, the brand and the promise | Serial position, Jakob | Visual review |
| 2 | The main tool looks like everything else (an outlined search with extras such as a microphone) | Put the main tool first and make it the one accent of its region: a filled field, its key action (filter) as the only primary-colored button next to it; drop extras nobody asked for | Von Restorff, Hick | Visual review; one accent per screen |
| 3 | Controls of different kinds share one row (a rent or buy toggle, sort, filter) | Group by meaning and place each group next to what it acts on: filter beside search; the rent or sale choice and sort right above the list | Proximity, Hick | Layout check: control styles per row |
| 4 | One kind of control appears in several styles (filled, plain, outlined, tinted) | One style per kind: a segmented control for an exclusive choice, pills for actions, a text link for "see all" | Similarity | Layout check: control styles per row |
| 5 | The selected item is a faint tint that barely differs | The selected item is filled in the primary with white content; the others stay neutral | Von Restorff | Layout check: selected state at least 3:1 |
| 6 | Everything is outlined on white | A tonal page (a light grey) with white surfaces and no outlines; depth from tone and soft shadow, within the recipe | Common region | Visual review; recipe surfaces |
| 7 | Mixed radii: a square banner, rounded cards, odd buttons | One radius scale; inset blocks take the large radius | Similarity | Visual review |
| 8 | A saturated full-bleed promo that is louder than the content | Inset the promo with the large radius, a one-hue gradient, one clear action, and an illustration in the brand hue and style | Von Restorff (one emphasis per region) | Layout check: promo inset on phones (`data-check="promo"`) |
| 9 | Duplicated controls: a rent or sale toggle on every card and above the list; a "FREE" pill inside a button | One control per decision, at the level it applies to | Occam, Hick | Visual review |
| 10 | Labels that say too little ("Rent", "Lists", a round arrow button, "More") | Labels that say what happens ("For Rent", "Featured Listings", "See All", "Profile"); placeholders start with a verb ("Search ...") | Jakob | `skills/copywriting/SKILL.md`, step 5 |
| 11 | Icons from mixed families and weights; a decorative icon in a section title | One icon family and weight; the active tab filled; no icons as decoration in titles | Similarity | Visual review |
| 12 | A floating action that is outlined and rests on text | A filled floating action with clear separation, resting over imagery or empty space, above the tab bar | Fitts; figure and ground | Layout check: floating actions |
| 13 | White outlined circles for actions on photos | Dark translucent or glass chips with white icons, readable on any photo | Contrast | Text contrast check |
| 14 | A dense card: many small attributes, a watermark on the photo | The photo leads; two or three key facts with icons; the rest on the detail page; no watermark | Miller (chunking) | Rubric item 7 |
| 15 | Photos of the outside of a building, or stock with no warmth; an illustration in another style | Images that show what the user gets (an interior, the product in use); illustrations in one style and in the palette | Aesthetic-usability | Asset plan; rubric item 2 |

Phones are where the before usually ends up (Real Project #3, points 6 and 9): every operation applies at 390 px as much as at 1440 px.

## Benchmark

Given an input of the before quality (a functional brief, an imprecise prompt, or a rough screen), the output has every operation that applies done, without Ferdi naming any of them. This sits next to the composition benchmark of `design-intelligence.md` ("Evaluating the result"): that one asks for the right idea and layout, this one for the finish.

## Limits

- Polish is not decoration: an operation that adds an element still passes the meaning test (`references/frontend/visual-composition.md`).
- Some operations are app-specific (avatar, notifications, tab bar); a landing page uses their equivalents (brand and promise, the main action, the navbar).
- The rules of the workbench win over the benchmark: the after greets with an emoji, and the workbench does not (`rules/global/writing-and-visual-style.md`, writing 4).
