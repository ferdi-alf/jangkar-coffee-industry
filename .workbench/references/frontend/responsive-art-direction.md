---
name: responsive-art-direction
type: reference
scope: global
version: 0.3.0
status: draft
description: The phone is the same design, adapted (ADR-0052) - name the core, then decide every other piece with an ordered ladder (fit, overlap, over, background, stack, condense or merge, swap, crop, and hide last with a written reason; the core is never hidden), answered by questions about the content, the arrangement, the subject, and the text; relations survive the breakpoint, layered subjects stay readable, motion follows the layers, connectors are recomputed, annotated objects stay centered, the hero fits a laptop, and the data-mobile marks the layout check verifies; with evidence from Ferdi's portfolio, Jangkar Coffee, and the desktop and phone reference pairs.
depends_on: [visual-composition, visual-patterns, taste-profile, motion, writing-and-visual-style]
stacks: []
verification: "Every main section has a phone map in its section spec with the core marked and a placement with its reason per piece, no core piece is hidden, every hide has a data-mobile-reason, the built page carries the data-mobile marks of that map, and the layout check rows mobile-plan-layer, mobile-plan-hide, and mobile-plan-phone-only pass at 390 px"
---

# Responsive art direction

Desktop and phone are two compositions of the same design. A phone that shows every desktop piece in order, one under the other, has lost the design (Ferdi, 2026-11-10: "jangan memaksakan semua content yang tampil di desktop itu berurutan"), and so has a phone that drops the pieces that do not fit (2026-11-14: "alih alih menghapus suatu bagian saya prefer ke memperbarui atau juga menyesuaikan"). This reference is how the phone version is designed. The evidence is in `reference-images/projects/` (Ferdi's portfolio and Jangkar Coffee), `reference-images/design-reference/` (the Lumen and Engineering Intelligence pairs), and the references named per outcome below.

## The principle

Ferdi (2026-11-14, ADR-0052, taste profile S-41): "ini bukan hanya soal kosa kata tetapi juga prinsip di engineering workbench." The agent decides, per piece, whether it becomes "vertical biasa, atau sedikit tumpang tindih, atau tumpang tindih full atau dijadikan background".

1. **The phone is the same design, adapted.** It is neither a reduced design nor a stack.
2. **Adapt before removing.** Every desktop piece arrives on the phone in an adapted form. Hide is the last choice, with a written reason, and the core is never hidden.
3. **Vertical is a decision, not the fallback.** `stack` is chosen when the order is the content.
4. **Every piece gets its own decision:** `fit`, `overlap`, `over`, `background`, `stack`, `condense` or `merge`, `hide`.
5. **Relations survive.** What is connected on desktop stays connected (connectors are recomputed), and what overlaps on desktop stays overlapping on the phone.
6. **The decision is written** in the phone map of the section spec (`templates/section-spec.md`, Responsif) **and measured** through the marks below.

Force (`AGENTS.md`, Using this workbench by model strength): the principle and "hide last, with a reason" are must for every model (`rules/global/writing-and-visual-style.md`, visual 15). Which placement a piece gets is a judgment: a strong model decides and writes the reason; a guided model answers the questions of section 2 in order and takes the first outcome that fits.

## 1. Name the core first

The core is what carries the style: the pieces that, if lost, make the section a different design. It stays on every width, with its look intact; only its arrangement adapts. It is never hidden.

- Ferdi's About Me: the chip, its circuit traces, and the four cards are the core. On a phone the card row becomes a column below `lg` and the traces are recomputed from the measured boxes (`sections/About.tsx`, `components/About/CircuitOverlay.tsx` with a `ResizeObserver`); nothing of the circuit is removed. The other sections of the portfolio keep their desktop arrangement almost unchanged.
- Lumen: the scene, the card, the first headline, and the actions are the core. The second headline is not; it merges into the first.
- Engineering Intelligence: the particle bust and the headline are the core; the grid and its annotations are not.

Write the core in the phone map of the section spec and mark the core pieces with `data-core` in the build. Everything that is not core gets a placement too.

## 2. Placement decisions

| Outcome | Mark | Istilah (Indonesian docs) | What happens on the phone | Example |
| --- | --- | --- | --- | --- |
| fit | `fit` | Muat | The desktop arrangement is kept; sizes, gaps, column counts, and connectors are re-fitted | Ferdi's About: the card grid changes a little and the beams to the chip are recomputed |
| overlap | `overlap` | Tumpang sebagian | Vertical order, but edges meet: the subject crosses the headline or the next block | The house of IMG_4788 ("Every Home Begins") |
| over | `over` | Tumpang penuh | Text and actions sit on the subject | The glass bust; the GetLayers soda can |
| background | `background` | Jadi latar | The subject fills the field behind all the content, faded or under a scrim | The Dantora helix; a particle field |
| stack | `stack` | Susun | One under the other without overlap, for content whose order is the content | Steps, a timeline, a form, long reading |
| condense or merge | `condense`, `merge` | Ringkas atau gabung | A shorter form of the same content, or two pieces joined | Four proof cards become one card and a row; a diagonal split headline joins into one block |
| hide | `hide` | Hapus | Last choice, with the reason written; never the core | A fine grid that becomes noise at this size |

Two modifiers apply on top of any outcome: **swap** (another version exists only on the phone: a greeting line, a shorter headline, a portrait crop) and **crop** (the same image re-anchored with `object-position`, or another file through `<picture>`).

The old terms map onto these: tetap and pindah are `fit`; lapis is `overlap` or `over`; gabung and ringkas are `merge` and `condense`; tumpuk is `stack`; sembunyi is `hide`; ganti is swap.

### Deciding, piece by piece

Answer in order; the first answer that fits decides.

1. **Is the order the content?** Steps, a form, a timeline, long reading: `stack`.
2. **Is it already overlapping on desktop?** Keep the overlap (`overlap` or `over`); never unstack it into a plain column. This comes before the subject question, because a subject that overlaps its text on desktop would otherwise reach `stack` through long text.
3. **Does the arrangement carry the style or the relations?** A grid with connectors, a diagram, a graph hub, a bento, an annotated object: `fit`. Keep the arrangement and re-fit the scale, the column count, the gaps, and the connectors.
4. **Is it a subject or a visual that accompanies text?** Decide by the subject and the text:
   - a large subject with a quiet area and short text: `over`;
   - a subject that is atmosphere or a field (particles, a helix, a scene), or text that needs a scrim: `background`;
   - a subject whose detail must stay visible, with medium text: `overlap`;
   - long text, or a subject that must be read in full (a product UI, a chart): `stack`.
5. **Too many or too small to read at 390 px?** `condense` or `merge`. **Only noise at this size?** `hide`, with the reason in the spec and in `data-mobile-reason`.

A section usually mixes outcomes: a hero may put its headline `over` the subject, `merge` its corner information into one caption, and `fit` its chips on the subject's edge. `over` and `background` still obey the contrast rules and keep the reading group together (S-28, S-29, `visual-composition.md`, Reading group and Text over imagery).

The questions a strong model weighs beyond the ladder: does the arrangement itself carry the style; how large and how calm is the subject; where is the quiet area for text; is the piece already overlapping on desktop. Desktop compositions may overlap already (the glass bust, Dantora, the soda can): the phone keeps that relation.

## 3. Rules that keep a layered phone readable

- **The subject stays dominant and centered** (S-36). On the phone it is usually larger relative to the screen than on desktop (Ferdi's profile card, Lumen's card, the particle bust).
- **Text over a subject needs a calm area or help:** a fade, a blur of the layer behind (Jangkar's branch), a scrim, or text placed on the subject's quiet part. Contrast rules still hold (`rules/global/writing-and-visual-style.md`).
- **Small information stays small.** A merged column of two or three short lines over the subject's lower part (Lumen) reads as a caption, not as a second paragraph.
- **Actions sit in thumb reach:** at the bottom of the hero as a pair, or as the one button in the header.
- **Atmosphere is kept, noise is condensed or goes last.** A sky, a glow, light bands, or a ring survive the breakpoint. A fine grid or tiny annotations condense first (two or three lines); they are hidden only when even that is noise, with the reason.
- **Intentional off-canvas.** A chip or a subject may be cut by the screen edge on purpose (Ferdi's portfolio); text never is.

## 4. Motion follows the layers

- When the visual sits behind the text on the phone, the text moves first and the visual after (Jangkar's beat map per breakpoint). Moving the visual first means moving it behind something that covers it.
- Distances shrink with the screen; the order and the story stay.
- A scroll journey keeps its beats on the phone, with ranges that fit the shorter scroll (`scroll-journey.md`, The phone cut).

## 5. Geometry, not copies

- **Connectors are recomputed** from the measured positions at every breakpoint, with their own delays, instead of drawn twice or hidden (Ferdi's portfolio, `lib/geometry.ts` and the `ResizeObserver` of `CircuitOverlay`).
- **Atmosphere is sized in px on tall stacks.** A fade set in percent of a panel swallows hundreds of pixels when the stacked phone panel is several times taller (the About panel fades over 380 px on a phone).
- **Crops are per breakpoint.** A portrait image for the phone hero is its own file when the subject would otherwise be cut badly.
- **Swap the file with `<picture>`, never with CSS.** `<source media="(max-width: 767px)" srcset="...">` makes the browser load only the file that fits, at the size its `srcset` offers. Two `<img>` toggled by `display: none` load both, and one more specific rule shows the wrong one: in Entri 2e the phone background (864 px) covered the desktop hero at 0.6x and read as low quality, which only `media-resolution` caught.

## 6. Annotated object

Ferdi (2026-11-14, taste profile S-36): on a phone "gambar tetap berada di tengah, sementara label layer mempertahankan posisi relatif seperti pada versi desktop." In RP4 the labels of a layered object were placed in page coordinates, so on a phone they fell into a list under a shifted image.

- **Labels live in the figure's own coordinate box** (default). One wrapper holds the object and its labels; each label is positioned in percent of that wrapper (or in an SVG `viewBox` with the label in a `foreignObject` or an HTML layer over it), and the leader lines are drawn in the same box. The figure scales as one: object, labels, and lines together. Its placement is `fit`.
- **The figure stays centered on a phone** (must, S-36). It is sized to the phone width (`width: min(100%, ...)` with an `aspect-ratio`), centered, and labels keep their side and height relative to the part they name. When a label would leave the screen, it shortens, its type steps down to the caption size (at least 12 px), or it moves to the other side of the same part, in that order; it never drops into a list below the figure.
- **Lines are recomputed** from the measured positions at every breakpoint (Geometry, above).
- Mark: the wrapper carries `data-form="annotated"` (`visual-composition.md`, A visual form per section). The layout check row `subject-centered-phone` measures it at 390 px, with the hero subject: the horizontal center of the visible box stays within 8% of the viewport center, unless the element declares `data-subject-offset` (an intentional off-canvas).

## 7. Hero height on laptops

Ferdi (2026-11-14, taste profile S-37): the hero "sedikit melewati tinggi window ... saya ingin ukurannya sedikit lebih ketat." The layout check measured 1440 px and 390 px only, never a laptop height.

- **Budget** (must for a hero that is not declared tall): the hero with its headline, lede, and main action fits inside 1366 x 768 and 1536 x 864, below the header, without scrolling.
- **How to fit it,** in this order: shrink the display type with `clamp()` using a `vh` or `svh` term as well as `vw` (for example `clamp(2.75rem, min(6vw, 9svh), 6rem)`), tighten the gaps of the reading group by one step, scale the showcase (the subject, the product window) by height (`max-height: 60svh` or so), and only then trim a line of copy. Never let the action fall below the fold.
- **An intentionally tall hero** (a pinned opening, a full-bleed stage that is the first chapter of a journey) declares it: `data-hero="tall"` on the hero and the reason in its section spec. The headline and the main action still show in the first laptop screen.
- The layout check row `hero-fits-viewport` measures it at both sizes and at 1440 x 900: it fails when the hero ends more than 4% of the viewport height below the fold, or when the main action is below the fold. `data-hero="tall"` keeps only the second condition.

## 8. Marks the layout check verifies

The phone map becomes marks in the built page, so any model's result is measured the same way.

| Mark | Means | Layout check row |
| --- | --- | --- |
| `data-mobile="layer"` | On the phone this element overlaps the text of its section | `mobile-plan-layer` fails when it does not overlap any text at 390 px |
| `data-mobile="hide"` | This element leaves on the phone | `mobile-plan-hide` fails when it is still shown at 390 px |
| `data-mobile="phone-only"` | This element exists only on the phone | `mobile-plan-phone-only` fails when it is missing at 390 px or shown at 1440 px |
| `data-mobile="fit"` | The desktop arrangement is kept and fits 390 px | `mobile-plan-fit` fails when it is not shown, runs past the screen, or became one column when it had two or more at 1440 px (`data-mobile-cols="1"` when one column is the fitted form) |
| `data-mobile="overlap"` | Vertical, with a measured partial overlap between the subject and text | `mobile-plan-overlap` fails when its box covers no text of its section, or covers 60% or more of the smaller box |
| `data-mobile="over"` | Text and actions sit on the subject | `mobile-plan-over` fails when less than 60% of the text area of its section lies on its box |
| `data-mobile="background"` | The subject covers the field behind the section's content | `mobile-plan-background` fails when it covers less than 80% of its section, or sits above the text |
| `data-mobile="stack"` | Plain vertical, chosen because the order is the content | none; the spec carries the reason |
| `data-mobile-reason="<reason>"` | Required on every `data-mobile="hide"` | `mobile-plan-hide-reason` fails a hide without it, and any hide on a `data-core` element (a page built before 0.36.0 gets a warning for a missing reason) |
| `data-core` | A core piece of the section | read by `mobile-plan-hide-reason` |

`layer` stays valid, so existing pages keep passing: it reads as `overlap` or `over`, and new pages use the precise mark. A merge or a condense is a `hide` on the desktop form (its reason names the phone form, "merged into the caption") and a `phone-only` on the phone form (a split headline and its joined version, annotations and their short list).

## Common mistakes

- The desktop stacked in order: headline, paragraph, image, cards, each one full width.
- Dropping the pieces that do not fit ("di bawah 1280 px: kutipan dibuang", RP4) instead of condensing, merging, or layering them.
- Unstacking a desktop overlap into a plain column.
- The subject pushed under the text, small, after the action, or off center with its labels in a list below it.
- Hiding the core to make room (the connectors, the signature shape) instead of rearranging it.
- Shrinking the display type to body proportions on the phone; it stays the largest thing on screen.
- Text over a busy part of the subject without a fade, a blur, or a scrim.
