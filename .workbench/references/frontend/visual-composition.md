---
name: visual-composition
type: reference
scope: global
version: 0.6.0
status: draft
description: How to design a section that has its own idea instead of a stack of cards - the four design layers, mapping the relationships in real content to candidate forms, a vocabulary of visual forms per section with its data-form mark and the card grid limit (one content section in three, never two neighbours), scale contrast with proportion and density (three levels per screen, density by the section role, nothing oversized or empty by default), composition primitives (focal anchor, connective motif, sculptural surface, background field, color break, layering, rhythm) with how to build each in code, the meaning test, layout patterns per page type, and anti-patterns.
depends_on: [composition, motion, writing-and-visual-style, scroll-journey]
stacks: []
verification: "For two sections whose content has different relationships, a weaker model proposes different forms, justifies every decorative element by a relationship in the content, and adapts the topology at 360 px instead of shrinking it"
---

# Visual composition

`composition.md` decides where blocks go. This reference decides what idea a section expresses and which visual elements carry it. It is a method, not a catalog: nothing here is a shape to copy. The examples in `skills/design-composition/references/worked-examples.md` show the reasoning, never the answer.

## Four layers

| Layer | Question | Source |
| --- | --- | --- |
| Style | What material, light, shadow, and texture? | The recipe in `design-system/styles/` and its treatments |
| Layout | Where do content and navigation go? | `composition.md`, layout patterns below |
| Composition | How do objects, background, space, lines, and layers work together toward one focus? | This reference |
| Art direction | Which visual idea fits this content and this product's identity? | The design-composition skill, from the content |

Each layer works inside the one above it. A composition never breaks the recipe (no glass in a minimalism project because a beam "looks cool"), and the recipe never decides the idea.

## From content to form

Start from the real content of the section and the relationships inside it. The form follows the relationship; the relationship is never invented to justify a form.

| Relationship in the content | Candidate forms |
| --- | --- |
| Sequence over time (career, history, milestones) | Path or timeline with stations; a progressing line; chapters along a scroll |
| One center with many members (a person and their skills, a product and its integrations) | Radial or network with a central anchor; orbit; hub with spokes |
| Pairs (language and its framework, problem and solution, before and after) | Two columns joined by bridges; mirrored halves; flip or toggle |
| Process or flow (how it works, onboarding, order status) | Steps joined by connectors; a single flowing line through stages; a rail of short labels joined by a line, without big sequence numbers |
| Comparison (plans, options, old and new) | Split view; aligned columns with one highlighted; slider |
| One number that matters (total saved, students active) | A dominant stat with supporting small stats; a gauge only if there is a real target |
| Groups (categories, departments, features by area) | Clusters with labels; tabs; a bento where group size sets tile size |
| Hierarchy (organization, menu, nested data) | Tree; indented list; nested surfaces |
| Places | Map or a stylized area diagram, never a fake map |
| Nothing structural (a short statement, a contact block) | Typography, space, and one strong surface; no connectors |

When several relationships exist, pick the one that carries the section's message and let the others be secondary. When there is none, the honest answer is a clean section with strong typography.

### A visual form per section

Ferdi (2026-11-14, taste profile S-32): "Mengapa setiap section harus selalu diisi dengan grid card?" and "Saya ingin setiap section memiliki pendekatan visual yang sesuai dengan kontennya." In RP4, six of the sections after the hero were cards. Each section of a landing page takes its visual form from the shape of its content. The vocabulary below is a default and raw material: a strong model may invent a form and describe it; a guided model picks the row that matches the content.

| Shape of the content | Visual form | `data-form` |
| --- | --- | --- |
| Relations between parts (components, integrations, people and skills) | A graph hub: nodes and the links between them, the center being the product | `graph` |
| A sequence (steps, a pipeline, a history) | A cinematic sequence, when the motion plan has one: the stage hands off through the steps (`scroll-journey.md`) | `journey` |
| | A scroll stack with a rail: a timeline on the far left, the explanation beside it, the card or component of each step arriving on the stack | `scroll-stack` |
| | A pinned scrub: the section holds while one scene plays the steps | `scrub` |
| A structure (an architecture, layers, how a system is built) | An architecture sketch that draws on as the reader scrolls | `sketch` |
| | An exploded view of the parts that assembles or separates | `exploded` |
| An object (the product, a device, a material) | A 3D or 2.5D stage with the object posed and lit | `stage` |
| | An annotated object: labels fixed to its parts (`responsive-art-direction.md`, Annotated object) | `annotated` |
| Evidence (it works, it is real) | The real output: a screenshot, a generated file, a terminal run, a before and after | `output` |
| | A live demo the reader can touch | `demo` |
| A comparison (old and new, with and without) | A split view, or a morph from one state into the other | `split`, `morph` |
| One claim | A statement at display size over atmosphere, the one dominant thing of its screen, with its supporting line and action at reading size | `statement` |
| A collection of unlike items (features of different weight) | A bento whose tile sizes follow the weight of each item | `bento` |
| A list of like items that are read side by side | A card grid (one surface system, varied anatomy) | `cards` |

**The card grid limit** (default, ADR-0051): the card grid is the form of at most one content section in three, and never of two neighbouring sections. A bento whose tiles all share one size is a card grid and is marked `cards`. Departing from the limit needs the reason in the section spec (`templates/section-spec.md`, Bentuk visual). Two card sections in a row are the monotone Ferdi rejected: "terasa monoton dan terlalu template".

**A section may hold little content** when its visual carries it (S-32: "Konten setiap section juga tidak harus selalu banyak"). A statement over a full-screen scene, or one annotated object with three labels, is a full section. It still follows S-19: the empty area has a role. Sparse is a choice for a statement, not the default of a modern page: a page of two or three elements per screen is not automatically good (S-48, Proportion and density, below).

**Marks.** The section's root carries `data-form="<form>"` from the table (or an invented name written in the spec). The layout check row `section-forms` measures it: every content section declares `data-form`, and `cards` holds at most one content section in three (rounded up) and never two neighbours, unless the section carries `data-form-reason`. A page with no `data-form` at all, built before 0.36.0, gets a warning. In a `scroll-stack`, the element that carries the rail takes `data-journey-rail`: the `no-empty-columns` row counts it as content, so a narrow text column beside the full-height rail is not read as empty.

## Primitives

Building blocks to combine. None is required; the content decides.

### Focal anchor

The one place the eye lands first: a logo, a large number, an illustration, a product shot, a headline.
- Earns its place when the section has a clear subject. One per section.
- Build: size and contrast first (scale 2x to 4x the surrounding items, the highest contrast in the section), then position (center for hubs, optical left third for editorial).
- Mobile: stays first in reading order; never shrinks below its role (a hub anchor becomes the header of a stacked list).
- Fails when two anchors compete, or when the anchor is decoration and the real subject is elsewhere.

### Connective motif

Lines, beams, circuits, paths, orbits, or edges that show a relationship between elements.
- Earns its place only when the connected things are related in the content (paired, sequential, member of). Count the edges: every one must name a relationship.
- Build: an absolutely positioned `svg` layer (`aria-hidden`, `pointer-events: none`) under the elements. Measure endpoints with `getBoundingClientRect` relative to the container, recompute in a `ResizeObserver` (debounced to one frame), and skip the update when the computed paths did not change. Measure before entrance animations apply transforms, or the endpoints shift by the animation offset.
- Endpoints: start at the edge of the source shape (offset along the curve's direction by its radius), end under the anchor (a higher `z-index` on the anchor makes the line read as entering it).
- Layers that work well: a neutral wire (always visible), a one-shot highlight on entrance, and an optional ambient pulse. Run the ambient pulse with SVG `<animate>` or CSS, not per-frame JavaScript, and pause it off screen (`svg.pauseAnimations()` with an intersection observer).
- Mobile: change the topology. A left and right network becomes a vertical list with a short connector per row, or a single spine; do not shrink the desktop drawing.
- Still tier: show the connected final state, without movement.
- Fails when lines connect unrelated items, cross text, or carry the only information (a relationship shown only by a line also needs text or grouping).

### Sculptural surface

A large illustration or 3D object that becomes part of the surface (bleeding off an edge, behind text, cut by the container) instead of a small picture in a card.
- Earns its place to give a hero or a banner identity, or to break a monotonous dashboard (a tinted banner with an object, a promo tile).
- Build: usually an image asset (`references/frontend/visual-assets.md`); position with `object-position` and negative margins or `overflow: hidden` on the container; text keeps a solid or scrimmed area for contrast.
- Mobile: crop or move the object behind the text at lower opacity; never let it push the call to action below the fold.
- Fails when it is a stock 3D blob unrelated to the product, or when text over it loses contrast.

### Background field

A pattern behind the content: dot or line grid, noise, a soft wash, a faint diagram.
- Earns its place to set a mood (technical, calm, playful) or to tie sections together.
- Build: CSS (`radial-gradient` dots, two `linear-gradient` lines, `mask-image` to fade edges) or the `grain` treatment. Fade with `mask-image` or a gradient overlay measured in pixels on mobile, not in percent of a tall stacked section.
- Choose it from the background and stage patterns of `references/patterns/visual-patterns.md` (carved stage, split tone, grids, spotlight, arch, podium, and more); a dot grid is one option among many.
- Fails when it competes with content, or when every section has a different field.

### Color break and emphasis tile

One block with a different tint, inverted surface, or brand wash among neutral blocks.
- Earns its place to mark the most important block on a screen (the call to action, the main metric, the promo) and to keep a dashboard from reading as a wall of identical cards.
- Build: the recipe's emphasis surface or one tone of the brand palette (`--brand` at low chroma for the fill, full chroma only for the accent inside it). One per screen region.
- Fails when several blocks are colored for variety; then none stands out.

### Layering and depth

Overlap, offset, and planes at different distances: a card overlapping the edge of a banner, an object in front of and behind a surface.
- Build: `z-index` planes, negative margins, transforms, and the recipe's shadows. Keep three planes at most: background, content, and one foreground element.
- Fails when overlap hides content or breaks the reading order.

### Rhythm and variety

Alternation between sections: alignment (left, center, split), density (dense grid, open statement), and surface (plain, tinted, inverted).
- Build: plan the section sequence as a whole before building one section; note each section's alignment, density, and surface and avoid three identical in a row. Card sections vary their anatomy with their content (`references/patterns/visual-patterns.md`, Block patterns and Product card anatomies) while the card surface stays one system.
- Fails when every section is a centered header plus a three-card grid, when two neighbouring sections are card grids, or when every card on the page has the same anatomy.

## Space with a role

Not dense is fine; empty without a reason is not (Ferdi, 2026-11-10, taste profile S-19). Empty space is never the default either: "Jangan menjadikan oversized typography, objek raksasa, atau ruang kosong sebagai pola default" (2026-11-15, S-48). Every large empty area of a section has one role:

| Role | What it does | Example |
| --- | --- | --- |
| Breath | Room around the headline group, so the headline reads as the largest thing; never a gap inside the group (Reading group, below) | The calm sky above a house, the dark around a centered headline |
| Stage | Holds the subject and its shadow, so the subject reads as placed | The floor under a product, the panel a moped rises out of |
| Atmosphere | Carries light, texture, or the scene: sky, glow, grain, light bands, a grid with annotations | Beams across a dark hero, sky and water around a card |
| Pause | Separates two dense sections in the rhythm of the page | A short quiet band before a bento |

An area that has none of these roles is dead space: give it a move from `references/patterns/visual-patterns.md` (Composition moves) or make it smaller. Filling it with random shapes is not a role. The section spec names the role of every large empty area (`templates/section-spec.md`, Komposisi).

## Reading group

What is read in one go stays together (taste profile S-28, the Gestalt law of proximity). In Entri 2e the headline, the lede, a line of facts, and two buttons were pinned at 19%, 56%, 72%, and 91% of the hero height. The gaps grew with the screen, to 154, 120, and 139 px at 1920 px wide, and read as forced. Ferdi: "jarak kosong yang dibuat terlalu jauh dan seperti dipaksakan".
- **One group.** The eyebrow, the headline, its lede, a line of facts, and the actions form one block. Gaps inside it come from the spacing scale and stay small next to the type: about 12 to 24 px from an eyebrow to the headline, 16 to 32 px from the headline to the lede, and 24 to 40 px from the lede to the actions. The gap between two groups is larger than any gap inside one.
- **Space with a role sits around the group,** never inside it: breath surrounds the headline group, and a stage or an atmosphere surrounds the subject.
- **At most one split, on purpose.** A statement group (the headline) and a detail group (the lede and the actions) may sit apart when each half reads alone, as in an editorial hero. Mark the hero `data-composition="split"` and name the split in the section spec.
- **Pieces in the corners stand alone.** Annotations, specs, a price, and proof cards may go to the corners or a horizon line (`references/patterns/visual-patterns.md`, Corner and horizon information); a piece of the reading sequence never does.
- **Position text with the layout, not with the image.** The group is one flex or grid block with spacing tokens, anchored as a whole (bottom left, centered, beside the subject). Only the subject and its shadow follow the coordinates of an image stage: percentages of an image's height scatter the text when the screen grows.
- **Measured.** The layout check warns when a gap in the reading column passes the largest of 40 px, three times the smaller font size, and half the larger one (`hero-text-group`). A gap the subject fills does not count, such as a subject layered between the headline and the lede on a phone.

## Text over imagery

Text is the figure and the image is the ground (taste profile S-29). In Entri 2e every line of text was a tint of the violet of the image behind it, and a light shaft crossed the lede, so the text merged with the background. Ferdi: "text pun menyatu dengan background".
- **Measured against the pixels behind it.** Contrast is taken between the fill of the letters and the image right behind them, on the worst tenth of those pixels: at least 4.5:1 for body and small text, 3:1 for display text (24 px or more, or 19 px bold). The layout check fails a hero text block under that (`hero-text-contrast`). It compares two captures of the hero, with the text and with its fill transparent, and leaves out pixels of a moving scene.
- **Choose a separation in the composition,** not as a patch:
  - a calm area made in the image itself where the text sits: prompt the generator for it, or crop for it;
  - a scrim measured in px, a gradient from the edge the text sits on, or a local darkening or lightening behind the group;
  - a soft shadow or glow behind the letters (low opacity, wide blur), never a hard outline;
  - a panel: solid, or glass whose text keeps 4.5:1 over the busiest part behind it;
  - a text color outside the image's hue: paper or ink rather than a tint of the same hue.
- **Reading text never sits** on a busy area, a light shaft, or where two hues meet.

## Scale contrast

Monotone pages use medium sizes everywhere. Set the sizes from the composition instead:
- **Landing hero:** the display type is at least about 4 times the body size (measured 2026-11-10: Jangkar about 6x, the house reference about 10x, the 0.33.0 test page 2.9x, which read as flat). The layout check warns under 4x (`hero-scale-contrast`). Go higher when the headline is the dominant thing of the hero, and stay near the floor when the subject is: IMG_4983's headlines sit at a reading-friendly display size, and only a wordmark that is the brand itself turns colossal.
- **Small text stays small:** annotations, corner information, and labels at 11 to 14 px are what makes the large type feel large; do not raise them to body size.
- **The subject is sized against the headline,** not against its column: a subject that breaks its container is a move for the one dominant thing, a subject that fits its column neatly is a template.
- **App screens are calmer:** a page heading about 2 to 3 times the body, with the contrast carried by figures and color instead.

## Proportion and density

Ferdi (2026-11-15, taste profile S-48): "bukan berarti semua elemen harus dipaksakan menjadi besar", and "Desain yang memiliki banyak whitespace dan komponen berukuran besar bukan berarti harus memiliki dua atau tiga elemen saja". Scale contrast above is about the one dominant thing; it is never a call to raise everything to display size. The levels and the density are defaults; "nothing oversized or empty by default" is firm.

- **Three levels per screen.** One dominant thing (the headline, the subject, or one figure), a few secondary pieces (a lede, a card, the actions, a sub-heading), and the rest at reading size (body, labels, corner information). Two dominant things on one screen compete; a screen with no dominant thing reads as flat.
- **Large is a tool for the dominant thing,** not the default of a modern page. A section heading is secondary in a section whose visual form is the dominant thing (a graph, an annotated object), and stays near the reading sizes there. A rail, a runner, or a progress mark is a secondary piece, sized to be seen, not to be looked at.
- **Rich and calm can be one hero.** IMG_4983's Mindly holds a headline, a lede, two actions, a glass card, and a strip of four features with a progress line, and it does not crowd, because each sits at its level and the groups are clear (`reference-images/design-reference/IMG_4983.md`).
- **Density follows the section's role:**

  | Role | Density | Contoh |
  | --- | --- | --- |
  | Statement | Sparse: one claim, its line, its action | A promise over the scene |
  | Explanation | Medium: a visual form with its labels and a short text group | How it works, an architecture sketch |
  | Catalog | Dense: many like items read side by side, ordered and aligned | Products, plans, a portfolio |

  A page of statements only is the "two or three elements per screen" Ferdi rejected; a page of catalogs only is crowded (S-17). Plan the density per section with its role, and keep a dense section tidy: one grid, one gutter, one alignment.
- **The same on tablet and phone.** The levels survive the breakpoint: the dominant thing stays dominant, the secondary pieces stay secondary (`responsive-art-direction.md`), and a phone screen of one huge word and nothing else is as empty as its desktop version.
- **Measured from 0.36.0:** the storyboard (`skills/visual-qa/scripts/storyboard.mjs`) reports how much of each frame holds content, so a frame that is mostly empty space, such as a transition screen between two chapters, shows in the sheet and in `storyboard.json`.

## The meaning test

Before keeping any decorative element, answer in one line: what relationship or hierarchy from the content does it show, or which purpose of the section does it serve (identity of a hero or banner, focus on the main block, separation between sections)? Write the answer in `docs/design/component-mapping.md` (section, component, reason, performance cost). If the answer is "it looks modern" or "it fills space", remove it or replace it with something that has an answer.

## Variety across projects

The same kind of content in two projects does not get the same form by default. Vary at least one of: topology (radial, linear, grid, clustered), motif (lines, surfaces, typography, motion), or material (the recipe). Reuse a form only when the content has the same relationships, and then change the details to the project's identity.

## Layout patterns

| Pattern | Use for | Style notes |
| --- | --- | --- |
| Sidebar app shell | Dashboards and admin apps with more than a few pages | Every recipe; glass and liquid-glass only on the sidebar or header, not on dense tables |
| Dashboard grid | Home of an app: summary, one emphasis block, activity | Soft-bento and minimalism read best; claymorphism for playful products |
| Bento | Feature overviews, profile pages, portfolios with mixed content sizes | Tile size follows content weight; one emphasis tile per group |
| Split screen | Auth pages, product plus explanation, comparison | Any recipe; the media side carries the visual idea |
| Asymmetric editorial | Landing sections with a strong statement and media | Minimalism and liquid-glass; the empty column is intentional |
| Masonry | Galleries, testimonials, notes with uneven heights | Any recipe; never for content that must be compared in rows |
| Stacked narrative | Long scroll stories (about, case study, journey) | Use the motion tiers; each section changes rhythm |

## Anti-patterns

- Skill or technology percentage bars. Skill has no honest percentage; show relationships, experience, or what was built with it instead.
- A grid of identical cards with no hierarchy, used for every section.
- Sequence numbers ("01", "02") on cards as decoration.
- A label, ribbon, or marquee on the edge between the hero and the next section.
- Lines, beams, or orbits that connect things with no relationship.
- A gradient or glow behind every section (`rules/global/writing-and-visual-style.md`).
- The same treatment, alignment, and density in every section.
- An illustration that could belong to any product.
- Motion that never stops, runs off screen, or ignores reduced motion (`motion.md`).
