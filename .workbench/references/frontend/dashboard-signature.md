---
name: dashboard-signature
type: reference
scope: global
version: 0.4.0
status: draft
description: The default character of every dashboard (Ferdi, 2026-11-09) - a shell with icon discs, an opening that greets and points to the next action without repeating figures, a bento of varied card sizes, mixed widget anatomies chosen per figure, one accent with black, one dark emphasis tile, large radii, any recipe, and an arrangement that follows the project's own data; with the contract the layout check measures.
depends_on: [dashboard-composition, data-display, design-intelligence, polish-pass, writing-and-visual-style]
components: [dashboard-hero, stat-card, section-row, data-panel, activity-feed, entity-list, stepper]
stacks: []
verification: "A dashboard built from a request with no design words has an opening without repeated figures, at least three card sizes and widget anatomies for at least half of its widgets (at least three) when it has six or more widgets, one accent with black, and passes the dashboard checks of check-layout.mjs with data-page=dashboard"
---

# Dashboard signature

The default character of every dashboard (Ferdi, 2026-11-09), from the references `dashboard` (finance, one coral accent with black), `IMG_4634` (collaboration, one lavender hue), and the music home `WhatsApp Image 2026-11-09 at 14.19.20` in `reference-images/design-reference/`. It fixes the character, not the arrangement: every project has different data, so which widgets exist and where they sit come from the data (`references/frontend/dashboard-composition.md`). Ferdi never has to describe it.

## The character

1. **Shell.** A header with round icon buttons (menu, add, notifications, search), the user's avatar with name and role, and a search field; or a two-tone shell (a dark sidebar beside a light panel). The page ground is a light tint of the hue or a neutral grey with white surfaces; in dark mode the same structure with deep surfaces. An option of the shell: the whole dashboard inside one rounded canvas ("Frames and zones", 1).
2. **Opening.** One block that greets the user and points to the next action: a date block, the main action, an assistant or search prompt, or a banner with an invitation and an illustration in the accent hue. It holds no figures, or one set of two to four key figures that never appear again below (see "Not everything merges").
3. **Bento of varied sizes.** Card sizes follow what each widget needs: a narrow action rail, wide cards with nested sections, tall cards, round tiles, stacked pairs. With six or more cards, at least three sizes. The outer edge of each group stays even: a tall card stands beside two stacked tiles, never beside a half-empty one.
4. **Mixed widget anatomies.** Every figure takes the form that fits its meaning (table below). Neighbors differ in anatomy or size.
5. **One accent and black.** The accent marks the main action, units and currency symbols, and the marks of charts; black (or the deepest neutral) marks selected states and one dark emphasis tile per region, on the figure that matters most or on what is happening now. More than two dark tiles on a light page and the emphasis is lost.
6. **Form.** Very large radii (cards about 28 to 32 px, pills and discs full), no borders except outlines that carry meaning, no heavy shadows. A recurring shape (the circle in `dashboard`) may tie a varied bento together.
7. **Illustration.** A 3D or soft illustration in the accent hue may sit in the opening banner and in one action or promo card (`references/frontend/asset-tools.md` for making it). Two options, both defaults: cropped by the card's edge, or breaking out of its top edge ("Frames and zones", 2); never more than one break-out per screen.

## Widget anatomies

| Anatomy (`data-widget`) | Fits | Contoh |
| --- | --- | --- |
| `stat-nested` | Two related figures; the second in a recessed section with its own link | Income, then paid, with "Lihat grafik" |
| `ring` | A share of a target | Growth rate, completion |
| `concentric` | Nested totals or a ranking of a few values | Profit per year in four circles |
| `dots` | Progress in countable units | Days left, seats taken |
| `sparkline` | A trend whose shape matters more than exact values, with a change pill | Stock value, weekly sign-ups |
| `segmented` | Parts of a whole with a legend of changes | Hours per activity |
| `pill-bars` | A comparison of few values without axes | Impact per channel |
| `waveform` | Activity over time, especially sound or traffic | Daily volume |
| `lollipop` | Two periods or two values side by side | This year against last year |
| `divider-stat` | Done over total | "47 / 77 tugas selesai" |
| `calendar` | The week or month with the selected day | Schedule strip |
| `avatars` | People in a group | Members, a team |
| `stepper` | A process with stages | Loan steps, admission stages |
| `activity` | Search, filter chips, and nested cards | Activity manager |
| `notifications` | Tabs and a list with action chips | Invitations, comments |
| `media` | A carousel of cards with a thumbnail and meta | Recent videos, lessons |
| `action` | One action with an illustration | Turn on 2-step verification |
| `rating` | A quick feedback question | How is it going? |
| `chart` | A line, area, or bar chart with axes, when exact values matter | Scores per class per month |
| `table` | Rows that must be compared (`references/frontend/data-display.md`) | The latest transactions |
| `list` | People or items with avatars (`EntityList`) | Students to follow up |

**waveform** as playback progress (Default; evidence: the music home, `design-reference/WhatsApp ... 14.19.20`, REF-0012): in the now-playing tile, elapsed time sits at the left and total time at the right (11 to 12 px, tabular numerals) with the waveform between them. Bars are about 2 px wide with 2 to 3 px gaps, heights vary between about 25% and 100% of the strip, centred on the midline. Played bars are at full contrast and unplayed bars at 40 to 50% opacity, with the split at elapsed / total. The same strip repeats small above the sidebar mini player. The activity-over-time use of the row above stays.

Widgets that ui-react does not have yet are built in the project from `DataPanel` and SVG or a chart library (`skills/design-engineering/references/pick-ui-library.md`), and proposed for the workbench backlog.

## Not everything merges

GPT-6 Luna built a school dashboard in the sandbox (`sandbox/workbench-dashboard-stress-test/`, 2026-11-09). The opening held a greeting, a sentence, an action, and four figures; four stat cards below repeated figures; the charts were flat; and a card titled "Ringkasan relasi data" counted the datasets of the demo. Merging the opening with figures is allowed, but not everything merges:

- The opening holds no figures, or one set of two to four key figures. The references hold none.
- A figure appears once on the screen. A total and its parts may both appear; the same value twice never does.
- Charts, lists, and tables live in their own cards, never squeezed into the opening.
- Counts of the demo data, tables, or relations ("12 tabel", "relasi data") are never content: a dashboard shows the user's world, not its own data model.

## Frames and zones

Defaults, not musts: each is an option a direction may take (`dashboard`, `IMG_4634`, the game dashboard, the music home). Measures are contoh, read off the references.

**1. The rounded canvas** (`dashboard`). One large rounded frame holds the whole dashboard on a quiet page ground.
- Structure: the page ground is a neutral grey; the frame is white at about 90% of the viewport width and 85% of its height (about 5% of margin at the sides, 7% above and below), a radius of about 5% of its width (about 100 px at 1990 px; the cards inside keep 28 to 32 px), no border, at most a soft shadow. Its top band (header and opening, about 30% of the frame height) is a grey one step off the white; the card area below is white; padding between frame, band, and cards about 1.7% of the frame width.
- Build: a page wrapper with about 5% of padding and a frame with `overflow-hidden` and the large radius around the body (with `AppSidebar` inside it, or replaced by the header buttons); the opening is a `DashboardHero` or the date block.
- Use for: a single-purpose product with one dashboard and a calm brand (finance, an assistant). Not for: a dense admin tool or a table-heavy app (the frame costs about 10% of the width). The plain shell of "The character" stays the default.
- Phone: the frame disappears: margin and radius go to zero, the header band keeps its place on top.

**2. The illustration and its frame.** Two options; pick one per screen and write the reason.
- Cropped by the edge (`IMG_4634`): the illustration sits at the right end of the banner, about 20% to 25% of its width; the card keeps `overflow-hidden` and the edge cuts about a quarter to a third of it. Calm, for work tools.
- Breaking out of the top edge (the game dashboard): a cut-out (transparent PNG or WebP) about 125% to 130% of the card height, about 20% of its height above the top edge, filling the right 55% to 60% of the card. The card is `overflow-visible` (`DashboardHero` takes it through `className`; pass its own `decoration`, since the default dot pattern and ring would spill), and about 20% of the card height above it is reserved in the layout, so the figure never touches the header or the row above. It never covers text or a control: the text group stays in the left 40%, chips and actions keep clear of the silhouette, and the figure has an empty `alt`. Lively, for entertainment and communities.
- Phone, both options: the figure is cropped by the card again, or shrinks inside it to about 40% of the card width with the text group above it; the reserved space goes away.

**3. The right rail** (`IMG_4634`, the game dashboard). A second zone for what is time-based or about people, beside the bento.
- Width: about 30% to 32% of the body, with a gap of about 2% to the bento; in a body with a sidebar and an avatar strip, the rail takes about 25% and the strip about 7%. Its sections sit on the page ground with a title of about 22 px and a small round action (add, arrows) at the right; only their items are cards.
- Holds: a month title with arrow discs and a week strip (the selected day a black rounded rectangle), a carousel of media cards (the next peeks about a third), notifications with tabs and rows, people with status dots (`EntityList`, `AvatarStack`), invitations. One dark tile at most.
- Collapse: under `@3xl` the `SectionRow` of the body stacks (`packages/ui-react/src/section-row`), so on a tablet the rail goes under the main zone as groups in the same order. On a phone each section is its own card in that order; or the rail shows a summary card (the next event, the unread count) whose full list opens in a `BottomSheet` (short, view only, `references/frontend/ui-behavior.md`), or in a `SideDrawer` when it is long. Never hidden without a way to reach it.

**4. The tonal one-hue dashboard on a saturated field** (the game dashboard, `IMG_4983`). This is the `field` strategy of ADR-0055 (`references/frontend/cinematic-layer.md`, Color; `design-system/palettes/README.md`) applied to a dashboard, and it does not conflict with the neutral-ink rule.
- Surfaces are tonal steps of one hue: the ground in the middle of the scale, cards one step lighter or darker (about 0.03 to 0.06 of OKLCH lightness per step, at most three levels), the sidebar and rail the darkest, a recessed section one step off its card. Depth comes from the steps, never from borders.
- The ground is declared `data-ground="field"` on the page root. The ink stays neutral (white or near-black) and holds 4.5:1 on every surface it touches, measured on the lightest and the darkest step; muted ink is a lower-opacity neutral, never a tint of the hue. A step where neutral ink fails 4.5:1 carries no text.
- One accent from another hue at most (the coral chip on the hero). Semantic state colors (an online dot, an error, a warning) stay semantic and are not the hue of the field.
- Use for: entertainment, communities, young learners. Not for: dense business data, or a brand that is not a field (it takes the neutral ground).

**5. Organic shape and circle motif** (the game dashboard, `dashboard`). A statistic card holds one lobed shape around its key figure: a blob of five or six soft lobes (radius varying about 15% around the circle) in two layers of the hue, a lighter and a darker step, about 70% of the card width, behind a dark inner circle of about 45% of the blob with a small label above the figure and the figure large. Build it as an inline SVG path or a `clip-path`; the figure stays real text. The circle motif (`dashboard`): round tiles, a ring, concentric circles, and a round lock tile repeat across a bento at two or three sizes to tie varied cards together. Take one repeated shape per dashboard, the circle or the blob, not both. Phone: the shape keeps its share of the card width and the card goes full width.

**6. Media cards with glass labels** (the music home). A row of near-square tiles (about 115 by 110 px in a 520 px row, radius about 16 px; four in a row on a desktop, a horizontal snap strip of about 140 px tiles on a phone). The photo fills the tile, tinted toward the hue as a duotone (`cinematic-layer.md`, Color) so photos of different subjects read as one family. At the bottom, inset about 6 px, sits a glass label of about 36% of the tile height (the `glass` class of `@workbench/ui-react/glass` or `data-chrome`, `design-system/styles/liquid-glass.md`, with a dark tint so white text holds 4.5:1) with the title, a small meta line, and a round play button at the right. Use the glass label only over a photo, never on a flat color. This is the form of the `media` anatomy.

## Recipes

The character works with every recipe; the recipe changes surface and depth, not the anatomy:

| Recipe | How the dashboard looks |
| --- | --- |
| `soft-bento` (default) | Soft white cards on a tinted ground, nested grey sections |
| `claymorphism` | Puffy cards with tinted inner and outer shadows; playful products, young learners |
| `liquid-glass` | Lens cards over a soft gradient ground, only for the opening and highlight cards; dense tables stay solid |
| `glassmorphism` | Frosted cards over a lit background, for small surfaces |
| `minimalism` | Flat cards with thin lines; dense data, technical tools |

## Arrangement from the data

The arrangement is never copied from a reference:

1. List the figures and objects per role from the dashboard map (`dashboard-composition.md`).
2. Rank them: what the role checks first, what it acts on, what it reads later.
3. Give each its anatomy from the table above.
4. Size each card by its anatomy and its rank.
5. Place them: the first-ranked right after the opening; the dark emphasis tile on the one figure that matters most or on what is happening now; time-based content (calendar, notifications, media) in a side column or a lower row.
6. Check neighbors: no two adjacent cards with the same anatomy and size.

## Contract the layout check measures

Marks: `data-page="dashboard"` on `body` or the page root; `data-check="opening"` on the opening; `data-check="widget"` with `data-widget="<anatomy>"` on every card. Dates belong in `<time>` elements, which the figure checks skip.

`skills/visual-qa/scripts/check-layout.mjs` fails the page when:
- a key figure (three digits or more, a percentage, or a figure with a separator or a currency) appears in two places: the opening and a widget, or two widgets;
- the opening holds more than four key figures;
- six or more widgets come in fewer than three sizes;
- six or more widgets use fewer distinct anatomies than half their number (at least three).

It warns when a light page has more than two dark tiles. The results cap rubric item `signature` (`references/frontend/quality-rubric.md`).

## Common mistakes

- An ambient loop behind cards, charts, or tables. Loops live in the opening banner or an empty state only (`references/frontend/motion.md`, Ambient loops).
- The greeting, a sentence, an action, four figures, and then the same figures again in stat cards.
- A wall of same-size cards with one anatomy (all stat cards, all line charts).
- Several accents, or the accent on every icon.
- Every tile dark, or none.
- Copying the arrangement of a reference instead of ranking the project's own data.
- Cards about the dashboard's own data model.
