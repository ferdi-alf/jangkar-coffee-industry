---
name: composition
type: reference
scope: global
version: 0.8.0
status: draft
description: Layout and content composition patterns for landing pages and app screens - page models (sections, stage, journey, tool, editorial, app), containers, a width mode per section (bleed, wide, content, text, split; never a squeezed center on a wide screen), section headers, asymmetric grids, recessed surfaces, rail plus detail panel, stat blocks, and restrained texture - taken as principles from Ferdi's portfolio and Vestigia projects.
depends_on: [motion, writing-and-visual-style]
stacks: []
verification: "A page built with these patterns keeps one accent per screen, a fixed left edge for text, and works at 360 px"
---

# Composition

How content is arranged so a page reads as designed, not assembled. What idea a section expresses, and which visual elements carry it, is in `visual-composition.md`; the process is `skills/design-composition/SKILL.md`. Principles from Ferdi's portfolio and Vestigia (ADR-0001); none of their branding, colors, or content.

## Page models

**Default, ADR-0058.** The page model is the first structural decision of a direction, made from the purpose lines before the hero (`skills/design-direction/SKILL.md`, step 4). It decides which structure rules apply. The page root carries `data-page-model`; the layout check reads it. Words in a brief such as showcase, interactive, simulator, configurator, visualiser, or experience are a cue to consider `stage` or `journey`, never an automatic pick. A page may combine, for example a stage followed by a short tail of sections: the model is the one that holds most of the visitor's time.

| Model | When | Structure | Where information lives | Navigation | Phone | Checks that apply |
| --- | --- | --- | --- | --- | --- | --- |
| `sections` (sectioned landing, the default when the mark is missing) | The visitor needs several answers in order (what, why, proof, how, act), as for a company, a school, or a SaaS product | Hero, four to six content sections, a closing, a footer (`skills/build-landing-page/SKILL.md`, step 2) | Section copy and the visual form of each section (`visual-composition.md`) | Page or section links and one main action | Every section adapted (`responsive-art-direction.md`) | Every landing row, including `sections-min` and `sections-target` |
| `stage` (the object is the interface) | The product is one object the visitor wants to inspect, operate, or configure (an engine, a machine, a watch, a building, an artifact) and seeing it change is the message | One full-viewport stage; the object holds the center; instruments sit along the edges; modes, camera presets, and controls change the object's state; an optional short tail (specs, credits, one action) | Readouts bound to the object's state (numbers with units, part names on hover or click), not paragraphs | Identity in a corner, page links in a small menu, the main action is the first control the visitor needs (start, explore, configure) | The stage first and at least 60% of the screen height, the instruments folded into a bottom sheet with tabs, one status chip over the stage | General, polish, page errors, and the scene canvas; not the section counts. Pattern: `references/patterns/visual-patterns.md`, Instrument stage |
| `journey` (cinematic journey) | The product is a place, a craft, or a process best felt in order, and the visitor should arrive before acting | A scroll-driven film or pinned stage crossed by chapter beats, then a landing moment with the action, then a short tail (services, proof, contact) | Chapter title cards of a few words; detail after the film | A quiet bar or corners; `progress` fits; a skip link to the action | The same chapters over a portrait crop, a shorter range, the compact tier (`scroll-journey.md`) | `motion-modes`, `journey-stage`, `fast-scroll-settles`; not the section counts. Pattern: Journey with title beats |
| `tool` (configurator or tool page) | The page is the product in use (a generator, a configurator, an editor, a calculator) and the result is the visitor's own work | Panes, the work area largest (Three-pane tool page) | Labels and values in the controls | An app-like bar | The work area first, the panes as tabs or a bottom sheet | General and polish (`data-page="app"`). Difference from `stage`: on a stage the controls serve looking at one object; in a tool the output belongs to the visitor |
| `editorial` (long read) | The content is an argument, a case study, a report, or a story in text and images | A reading column with full-bleed figures, pull quotes, and side notes; a table of contents for long pieces | Text first | A minimal bar and reading progress | One column, figures full width | General and typography; not the section counts |
| `app` (task screens) | Dashboards, lists, details, and forms (`dashboard-composition.md`, `data-display.md`) | Task screens | Data and controls | The app shell | Per the app's own rules | The dashboard or app rows of `data-page` |

The trigger words of `skills/design-direction/SKILL.md`, step 2 (real-time, interactive 3D, configurator, simulator, visualiser) fix `stage` for every direction of the gate; a direction never reopens it (ADR-0063 K3).

Choosing `stage` or `journey` does not lower any must: accessibility, the phone adaptation (ADR-0052), the quality tiers, and the honest data of readouts still hold.

## Containers

| Container | Width | Use |
| --- | --- | --- |
| `max-w-6xl 2xl:max-w-[84rem]` with a 1rem gutter | 72rem (1152 px), and 84rem (1344 px) from 1536 px wide | The `content` mode, the default of the landing `Section` |
| `shell-wide` | `min(100rem, 100% - 2 * clamp(1rem, 4vw, 4rem))` | The `wide` and `split` modes: bento grids, galleries, catalogs, dashboards |
| `shell-text` | `min(42rem, 100% - 2 * clamp(1rem, 4vw, 4rem))` | The `text` mode: long text |

`shell-wide` and `shell-text` ship in `design-system/styles/base.css` (from 0.36.0); the landing `Section` of `@workbench/ui-react` uses them through its `width` option (below). Ferdi's own projects used `shell` at `min(84rem, 92vw)` for page sections; the design system ships no `shell` utility, and a project that wants that container defines it.

## Width per section

Ferdi (2026-11-15, taste profile S-49): "jangan membuat margin kiri dan kanan terlalu besar hingga seluruh komponen terhimpit di tengah dan menyisakan ruang kosong berlebihan", and "Konsistensi tetap diperlukan, tetapi bukan berarti seluruh section harus menggunakan margin dan padding yang identik". A landing page whose every section sits in one 1152 px column leaves about 380 px of empty margin on each side of a 1920 px screen.

A section picks its width mode from its content (default; the floor on a wide screen below is firm):

| Mode | Width | For |
| --- | --- | --- |
| `bleed` | Edge to edge | A scene, a photo or video band, a field of color, a stage |
| `wide` | A fluid container that grows with the viewport, for example `width: min(100rem, 100% - 2 * clamp(1rem, 4vw, 4rem))`: up to about 100rem with a fluid gutter of `clamp(1rem, 4vw, 4rem)` | A graph, a bento, a gallery, a catalog, a hero composition |
| `content` | The standard container, the `Section` default: 72rem (1152 px) below 1536 px, 84rem (1344 px, 70% of a 1920 px screen) from 1536 px, so it holds the floor below (ADR-0055, assumed) | Sections of moderate content: a split, a short explanation |
| `text` | About 42rem | Long reading: an article, terms, a long FAQ answer |
| `split` | Two halves; one half may bleed to its edge while the other keeps the gutter | A statement beside a photo or a scene |

- **Consistent, not identical.** Sections of one mode share their edges, so the left edge of the text lines up from section to section within a mode; the modes differ where the content differs. Vertical padding follows the section's density (`visual-composition.md`, Proportion and density), not one value for every section.
- **No squeezed center** (firm, S-49). On a 1920 px screen a section that is not `text` uses at least about two thirds of the width (about 1280 px) for its content. A `text` section stays narrow for reading and sits on the same edge as the sections around it, or carries a visual in the remaining width.
- **Phones.** Below 640 px every mode except `bleed` keeps the 1rem gutter; `split` stacks or overlaps (`responsive-art-direction.md`).
- **Marks, measured from 0.36.0:** `data-width="bleed|wide|content|text|split"` on the section root, and the layout check row `content-width` at 1920 x 1080, which reports a section whose content is narrower than about two thirds of the viewport without `data-width="text"`.
- **The component.** The landing `Section` of `@workbench/ui-react` takes `width="bleed|wide|content|text|split"` (from 0.36.0), renders `data-width`, and keeps `content` as the default, so a page built before looks the same below 1536 px and grows to 84rem on a wider screen: `bleed` drops the container, `wide` and `text` use `shell-wide` and `shell-text`, and `split` puts its two children side by side in `shell-wide` from 1024 px (a half that bleeds to its edge is built with `bleed` and a grid of its own).

## Section header

Kicker, title, rule, lead, in that order:

| Part | Style |
| --- | --- |
| Kicker | 0.7 rem, uppercase, tracking 0.18em, `muted-foreground` |
| Title | `text-4xl sm:text-5xl`, `leading-[1.08]`, display weight |
| Rule | 1 px by 2.5 rem, `bg-primary` or `bg-border` |
| Lead | `text-base sm:text-lg`, `leading-relaxed`, `max-w-xl`, `muted-foreground` |

Keep `mt-6` between parts and `py-24 sm:py-28` between sections. Make it one shared component (`PageHeader`) so every page uses the same rhythm.

## Grids

- **Asymmetric split:** 12 columns, text in `lg:col-span-5`, media in `lg:col-span-6 lg:col-start-7`. The empty column is the breathing room.
- **Bento:** one large tile (2 x 2) and smaller tiles around it; one tile per group may be the dark emphasis tile (`bg-foreground text-background`).
- **Stat block:** the value big and heavy (`text-3xl sm:text-4xl font-semibold tabular-nums`), the unit small and uppercase next to it, one muted line below.

## Split rows (one block beside a stack)

Build every horizontal group with `SectionRow` from ui-react (`ratio` for uneven widths, `SectionStack` for a column of stacked items), never with a hand-written grid. The component stretches every item to the tallest one, and a browser test guards it. Panels whose content grows (live data, logs) use `DataPanel`.

A large block next to a vertical stack (a chart beside two smaller panels) is a good layout, but the row stretches every cell to the tallest one. A stretched panel with fixed-height content inside leaves an empty, inflated area. Equal heights are right; empty space is not.

1. **Content grows with the panel.** Panels are flex columns (`flex flex-col`); the main content is `flex-1 min-h-48` (a chart fills the height, a list shows more rows, a map grows). Never a fixed `h-44` inside a panel that may stretch.
2. **The stack fills too.** The stack is `flex flex-col gap-5`, and its last panel takes the remaining height (`flex-1`), with its content growing (an empty state or list that fills).
3. **Content that cannot grow** (a form, a short summary) does not stretch: use `items-start` on the row, or put the block in its own row.
4. **Balance the columns.** When the stack is much taller than the large block can sensibly be, move one stack panel below the row instead of stretching.
5. **Give the narrow column a minimum width** (`xl:grid-cols-[minmax(0,1.6fr)_minmax(20rem,1fr)]`) so its content (selects with avatars, numbers) never truncates.
6. **Check at `xl` and `2xl`.** Split rows collapse to one column below `xl`; the problem only shows on wide screens.

## Surfaces on a light page

- Prefer **recessed** panels over floating cards: one tone step from the page plus a 1 px border, no drop shadow. Chips use an inset bottom hairline.
- A glass or "rim" surface on white needs inverted polarity: a dark hairline, a white inner top highlight, a soft low-alpha shadow (design-system liquid-glass).
- One accent per screen. The palette's secondary and accent colors are for data and tags, not decoration.

## App screens

- **Rail plus detail panel:** a left rail with filter chips (counts in tabular figures) and a list that is the only scrolling part; a right panel with a `dl` two-column metadata grid between `border-y`, and an action bar pinned at the bottom (`shrink-0 border-t`). On mobile the rail becomes a horizontal snap strip.
- **Dialog:** native `<dialog>` or the ui-react Dialog: header row with an 8 x 8 close button, body `max-h-[70svh] overflow-y-auto`, backdrop click closes.
- **Every block has four states:** loading (skeleton or progress line), empty (illustration), error (message plus retry), and content. See `references/frontend/ui-behavior.md`.

## Texture and detail

- **Grain:** an SVG `feTurbulence` noise baked into the `body` background at 0.035 to 0.05 opacity, not an overlay (no extra stacking context). The `grain` treatment does this.
- **Grid ground:** two 1 px `color-mix` lines on a 64 px grid for technical pages.
- **Marquee:** only inside a section whose content it carries (real partner logos, real press quotes): content duplicated, moved by scroll (`scrub`), edges faded with `mask-image`, `aria-hidden` when it repeats text found elsewhere. Never a decorative strip, and never on the edge between the hero and the next section (`rules/global/writing-and-visual-style.md`, visual 12).
- **Pointer light:** a radial highlight that follows the pointer on a card, written through a CSS variable, off under reduced motion.

## Common mistakes

- Centering every section. Alternate alignment; keep long text left-aligned.
- Three different card surfaces on one page (radius, border, shadow, fill). Keep one surface system and vary the card anatomy with the content instead: cover, stacked, row, overlay (`references/patterns/visual-patterns.md`). One anatomy for every card section is a mistake too (Evaluasi Real Project #2, RP2-09).
- A gradient behind every section. Use tone steps; palette hues only, never mixed inside a UI element (`rules/global/writing-and-visual-style.md`, visual 1).
- Icons as decoration in every heading. Use icons where they help scanning (navigation, stats, actions).
