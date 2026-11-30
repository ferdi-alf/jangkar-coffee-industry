---
name: typography
type: reference
scope: global
version: 0.2.0
status: draft
description: Comfortable type for pages and apps - choosing a display and a body face (a sans display in mixed weights by default, serif italic only for a written editorial or luxury reason), limits that keep display type readable, body size and rhythm, Indonesian text, loading fonts, and checking type on a phone screenshot.
depends_on: [writing-and-visual-style, taste-profile]
stacks: []
verification: "A display headline built with this reference uses at most one extreme (condensed or extended width, very heavy weight, tight tracking, tight leading, or a forced case), body text is 16 to 18 px with a line height of 1.5 to 1.7, and the phone screenshot reads without effort"
---

# Typography

Type is the first thing a visitor reads and the easiest place to tire them. Character comes from one strong decision, never from stacking every extreme on one headline. Evaluasi Real Project #2 (RP2-06) shows the failure: a condensed, extra bold, all lowercase display with a line height of 0.85 and negative tracking, which Ferdi found uncomfortable to read.

## Choosing faces

- At most two families per product (`rules/global/writing-and-visual-style.md`, visual 8): one for display, one for body and UI. One family in several weights is often enough.
- The body face is plain and proven for long reading and UI: the recipe default (Geist Sans, Roboto), Inter, or the client's face. The display face carries the character.
- Pair by contrast in one direction: an expressive sans display with a neutral sans body, one family at clearly different weights, or (for the case below) a serif display with a sans body. Two expressive faces fight.
- **Sans display by default, with mixed weights** (taste profile S-34, firm). Ferdi (2026-11-14): "Saya kurang menyukai font serif dengan gaya italic ... sebaiknya digunakan untuk case tertentu saja." A headline gets its character from scale, a contrast of weights inside one sans family (a heavy line and a light one), width, or the subject in front of it. A serif italic line or word is used only when the brief or the brand asks for an editorial or luxury voice (a fashion house, a magazine, a wine estate), and the direction writes that reason. The italic serif second line of many GetLayers headlines is their habit, not a default here.
- The display face is for headings only, never for navigation, buttons, labels, or prices.
- Check that the face has every weight you use and the characters the content needs.

## Display limits

Pick at most one extreme per headline:

| Property | Comfortable | Extreme (one at most) |
| --- | --- | --- |
| Width | Normal | Condensed or extended |
| Weight | 500 to 700 | 800 to 900 |
| Tracking | -0.02em to 0 at large sizes | Below -0.02em |
| Line height | 0.95 to 1.15 | Below 0.95 |
| Case | Sentence case | All uppercase for a short label; all lowercase only for a slogan of three words or fewer |

- A hero headline to be read usually sits between 3 and 6 rem on desktop, set with `clamp()` and a rem minimum. Giant type above about 8vw is decoration (`references/patterns/visual-patterns.md`, Typography as decoration), not a headline.
- Longer headlines (more than six words) step down in size and up in line height.
- Never set paragraphs in the display face, in all caps, or in italics for more than one line.

## Body and UI text

- Body 16 to 18 px (1 to 1.125 rem), line height 1.5 to 1.7, line length 45 to 75 characters.
- Secondary text at least 14 px. Captions and labels at least 12 px, and never for content that must be read.
- Contrast: body text at least 4.5:1 on its real background, large text at least 3:1 (`rules/global/writing-and-visual-style.md`).
- Hierarchy through size and weight steps (a ratio of about 1.25 to 1.333 between levels), not through many colors.
- Prices and numbers in tables use tabular figures when the face has them.

## Indonesian text

- Indonesian words are long ("pengembalian", "pembayaran"). Check every headline at 360 px; when a word would break badly, shorten the headline or reduce its size instead of letting it break.
- Sentence case reads naturally; Title Case For Every Word looks translated.

## Loading

- Load fonts through the framework's loader (`next/font`) or self-host WOFF2, at most three weights per family.
- Preload only the faces used above the fold, with `font-display: swap` and a fallback whose metrics are adjusted (`size-adjust`), so swapping does not shift the layout.

## Check

On the phone screenshot (390 px), read the hero and one section aloud. When a line takes effort or a word breaks badly, change one property at a time (width first, then tracking, then weight) and capture again.
