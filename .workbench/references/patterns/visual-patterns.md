---
name: visual-patterns
type: reference
scope: global
version: 0.11.2
status: draft
description: Visual pattern library - reusable design patterns at page, section, and block level (composition, structure, type, color behavior, components, fits, avoid), hero compositions, background and stage patterns, cropping and clipping, navigation patterns for desktop and phone (the open menu with its data-nav-pattern mark, the closed bar with its data-nav-bar mark, and the record of the navigation each project used), and product card anatomies, separate from the component library, each traced to the reference library or to an evaluation.
depends_on: [design-intelligence, data-display, dashboard-composition, writing-and-visual-style, polish-pass]
stacks: []
verification: "A design direction names the pattern of each main page or block, the hero composition, and the background or stage pattern from this library (or proposes a new one with its references), and the built page matches the pattern's structure"
components: [card-grid, dashboard-hero, avatar, activity-feed, section-row, entity-list, stepper, decoration]
---

# Visual patterns

A visual pattern is a proven way to arrange one page, section, or block: its composition, its parts, how type and color behave in it, and which components build it. It is not code (that is the component library) and not a style (that is a recipe): the same pattern works on several recipes. One project uses several patterns, often a different one per page. Every pattern below is traced to an analysis in `reference-images/` (see its README); the references are evidence, never templates.

When a design direction or a reference analysis finds a pattern that is not here, describe it in the project's `docs/design/reference-analysis.md`; the learning loop lifts it into this file.

## Page and section patterns

**Soft information cards** (doctor appointment, parcel delivery)
- Structure: a single column of cards; each card splits dense information into clear rows (title with icon tile, time pill, people, availability, action).
- Type and color: white and light tinted surfaces, one primary hue; one highlight card per screen in the primary (see "Highlight card").
- Components: `MediaCard` (stacked), `AvatarStack`, pills, round arrow buttons, `SectionRow` on wide screens.
- Fits: health, bookings, schedules, service apps. Avoid: a highlight on every card.

**Editorial product showcase** (dark watch landing)
- Structure: asymmetric split; the product is the focal point in a custom-shaped panel, the information panel on one side, the selector on the other; minimal navigation.
- Type and color: heavy display type, outline words and a giant vertical word as decoration, near-black ground, almost no accent.
- Components: product image cut-out, price block (price, struck-through price, rating, quantity, two actions), vertical thumbnail selector.
- Fits: one hero product, a launch, a premium detail page. Avoid: catalogs with many products.

**Editorial split layout**
- Structure: one side image (or product), the other side information, with negative space between; on phones the image comes first, then the information.
- Fits: product details, article openings, profiles. Avoid: forms.

**Data-focused dashboard** (`references/frontend/dashboard-composition.md`)
- Structure: an opening (`DashboardHero`, stat cards, or both), then at least four `SectionRow` groups with three or four charts for a role with wide access; live data in `DataPanel`.
- Fits: admin and operations dashboards. Avoid: one layout for every role.

**Personal mobile home** (parcel delivery, nature travel, doctor, property after)
- Structure: greeting with the user's avatar and a notification button, search (with the filter or scan action set apart), quick actions as icon tiles or chips, the active item as the focal card, a promo card, a floating pill navigation with the active item labeled.
- Fits: consumer apps on phones. Avoid: more than one focal card.
- Sizes, spacing, the share of the screen per zone, the floating pill navigation, and image masks: `references/patterns/mobile-patterns.md`.

**Tonal one-hue dashboard** (game dashboard)
- Structure: icon rail, a hero card whose illustration breaks out above its edge, carousels with section headers ("See more"), a statistic card with an organic shape, a people column with status dots.
- Type and color: every surface in tonal steps of one hue; depth without borders.
- Fits: entertainment, communities, young learners. Avoid: dense business data.

**Headline-led content home** (nature travel)
- Structure: an eyebrow and an oversized headline, category chips with icons, a hero image in an organic mask with text and icon meta on it.
- Fits: travel, events, courses with strong photos. Avoid: pushing the first action below the fold on small phones.

**Three-pane tool page** (the Particle Forms tool; contoh proportions of a 1920 px wide desktop)
- Structure: a header (the logo, a centered pill navigation, the account), then three panes, each a rounded card with a faint border on the ground, with gaps of about 2%: a list of presets at the left (about 22% of the width), the stage in the middle (about 52%), and a parameter panel at the right (about 21%). The subject sits centered on the stage at about 80% of its width and 90% of its height, with a small pill toolbar (minus, reset, plus) at the bottom center.
- Left pane: a back link, the title (about 26 px semibold), a two-state switch ("All", "Favourites"), then a two-column grid of preset tiles of about 165 by 100 px. A tile's thumbnail is the preset in miniature, its name centered under it at about 13 px; the selected tile has a white outline, a mono "VARIATION 1" label at its top left, and a "New variation" pill.
- Right pane: a full-width outlined "Randomize" button, then control groups in cards. Each row is a label (about 100 px), a thick rounded slider track (about 28 px) with a pill thumb, and its value in a small inset box (about 62 px) so it can be read and typed; colors are a swatch and a hex value; auto-rotate is a toggle. A sticky footer holds two half-width buttons (save, copy link) and one wide primary action (copy), the only primary on the page.
- State in the link: the scene is the preset, the seed, and the parameters, encoded in the query string as a short key-value list with a version (`?v=1&p=coral&s=48213`). On load, parse it and clamp every value; update it with `history.replaceState`, debounced by about 300 ms, so "copy link" copies the address. Randomize draws a new seed within the same family; "New variation" steps the variation number, which derives the seed. The link holds no personal data.
- Phone: the stage on top (about 50% of the height), the presets as a horizontal strip under it, the parameters in a bottom sheet or accordions with the sticky footer. Sliders are `input type="range"` and the value box a number input.
- Fits: a generator, a configurator, an editor, an internal tool. Avoid: a landing page (a tool page is the product, not a pitch).

**Instrument stage** (an interactive engine simulator; frames from a video Ferdi shared on 2026-11-23; page model `stage`; the proportions below were read by eye from three frames, a Default starting point rather than a measurement)
- Structure: the object fills the center of one full-viewport stage, about 45% of the width and 60% of the height at rest, in a three-quarter view. The interface lives only along the edges as instrument clusters: identity and one spec line in the top left corner; a mode panel at the left edge (verbs such as assembled, exploded, running; visualisations such as x-ray, cutaway, wireframe; camera presets, each with its keyboard key shown as a chip); a readout cluster at the right edge (a gauge and three or four numbers with units, bound to the object's state); a control dock at the bottom center (part or system filters as chips, the one main action, a slider, a time scale, pause, and sound); a one-line hint in the bottom left corner (drag to orbit, scroll to zoom, click a part). Nothing covers the middle half of the screen.
- Composition changes through the camera and the object's state, not through layout: a camera preset dollies in until the object fills about 70% and is cropped at one edge; an exploded mode separates the parts along one axis, so a horizontal mass becomes a vertical tower; modes combine (exploded while running).
- Information is telemetry: a state change shows in the object itself (a part glows with heat as the load rises, and the glow lights the parts around it) and in the readouts at the same moment, with real units and tabular numbers. Labels are small uppercase with wide tracking; panels are dark glass with a hairline edge (taste profile S-38).
- Environment: a studio stage, not a background: a near-black void, a floor with a soft reflection and a pool of light under the object, a contact shadow for each part (separated parts cast their own), and a gentle vignette. The plainness is deliberate: the object's materials (carbon, crackle paint, brushed metal, heat glow) carry the richness. Build recipe and running example: `skills/threejs/references/studio-floor.md`.
- Color: one hue, present only as the object's material, the main action, the active state, the gauge's red zone, and the live cells of a readout; everything else neutral.
- Build: three.js or React Three Fiber with drei (`skills/threejs/SKILL.md`); parts as separate meshes with an explode vector each; camera presets as tweened positions; readouts from the same state store the scene reads; keyboard shortcuts with visible key chips; reduced motion keeps the modes but cuts the camera tweens.
- Phone (recipe; the component is `packages/ui-react/src/instrument-stage/`, checked by the check-layout rows `stage-controls-rows` and `stage-center-clear`): the stage comes first and takes at least 60svh. Under it sits one balanced dock row of equal cells: the main action, at most three controls the page names as primary, and a "controls" button that opens a bottom sheet with tabs (modes, data, systems). The sheet holds everything else: the mode panel, the readouts, the system filters, and any extra dock control. One status chip (for example the speed) stays over the stage at an edge, and the identity condenses to the name on one line in the opposite corner. The hint becomes a coach mark shown once at the bottom edge, dismissible and remembered. Nothing wraps onto the stage as a second or third row of chips, and nothing sits in the middle half of the stage. A control that does not fit is hidden only by moving it into the sheet, never dropped: the phone keeps every function of the desktop (Ferdi, FB-0029: keep the desktop arrangement, adapted, with the buttons either hidden or balanced).
- Fits: one object the visitor wants to inspect or operate (engines, machines, devices, watches, buildings, artifacts); briefs that ask for a premium configurator and an engineering visualiser at once. Avoid: products without parts or states worth showing; panels that grow into a sidebar of text; readouts with invented numbers (bind them to the model, or label them as an illustration).

**Journey with title beats** (a third-party barbershop site whose film plays with the scroll, kept by Ferdi as a pattern reference, not as a quality target; frames Ferdi shared on 2026-11-23; page model `journey`)
- Structure: a scroll-driven film opens the page: a first-person camera moves into the place (the door, the room, the chair, the craft in close-up), played as a frame sequence or a video whose time follows the scroll (`references/frontend/scroll-journey.md`, A frame sequence on a canvas). Chapter beats appear as title cards of two or three words in heavy condensed uppercase, each at a different place: centered at the top for the arrival, a small label at the left edge for "inside", the right third with a small eyebrow for the craft. One beat is on screen at a time.
- The landing moment comes at the end of the film, not at its start: the promise in the largest type of the page, one line under it, and two actions with different functions (book, and explore).
- The hand-over to the content is two marquee ribbons crossing at slight opposite angles, listing the real services and opening hours with a small separator glyph: content as texture, not decoration. They sit in their own band after the landing moment, never on the hero's edge (`rules/global/writing-and-visual-style.md`, visual 12).
- A hairline frame with corner ticks around the film, like a viewfinder, holds the composition.
- Environment: the footage's own low light; near-white text; one warm accent on the separators.
- Build: a frame sequence on a canvas scrubbed by GSAP ScrollTrigger (`skills/gsap/SKILL.md`); the beats as DOM layers with their own scroll ranges; the footage from the client or a generated video, listed in the asset plan with its source and license; one poster frame per beat for the still tier.
- Phone: the same beats over a portrait crop of the footage, a shorter scroll range, the beats centered; the ribbons stay, slower.
- Fits: venues, crafts, hospitality, places worth arriving at; a story told in order. Avoid: a film without footage worth watching; more than five beats; an action hidden until the end with no way to skip (a "skip to booking" link in the bar).

## Hero compositions

Pick the hero's composition from the purpose lines (`references/frontend/design-intelligence.md`, "Purpose first"), then a background or stage pattern from the next section. Each direction names one; two directions of the same proposal never share one.

- **Split text and product:** the headline, one line, and the action in one column; the product or a photo in the other, larger. Fits: most products, a clear first read. Avoid: two halves of equal weight.
- **Product on a center stage:** the product alone in the middle on a stage (podium, carved panel, spotlight), the headline above or below it, the action under it. Fits: one hero product, a launch. Avoid: text around the product on every side.
- **Type behind the product:** a giant word or the brand name behind the product, the product overlapping it, a short line and the action in a corner. Fits: fashion, sneakers, bold brands. Avoid: long words that break on phones; more than one per page.
- **Asymmetric editorial:** a large image off-center, a narrow column of text, and deliberate empty space. Fits: premium, calm, lifestyle. Avoid: dense information.
- **Full-bleed photo with a text panel:** a lifestyle photo fills the hero; the text sits on a solid or scrimmed panel in one corner. Fits: products in use, travel, food. Avoid: text straight on a busy photo.
- **Bento hero:** one large tile with the promise and the product, smaller tiles for categories, a promo, or a proof point. Fits: stores with several categories, products with several strengths. Avoid: more than five tiles.
- **Product rail:** a short promise on top and a rail of three to five products with prices inside the hero. Fits: stores whose products sell themselves. Avoid: a rail that reads as a banner ad.
- **Collage (2.5D):** cut-out photos and shapes layered at different depths with a slight parallax. Fits: playful, young brands. Avoid: more than three layers, text inside the collage.
- **Sculpted editorial hero:** a full-bleed or oversized photo in a container with its own silhouette (a carved corner, a bottom tab holding the action), the subject in front of a giant headline, information cards on the photo; see Cropping and clipping. Fits: real estate, travel, premium products with strong photos. Avoid: weak photos without a calm area for the headline.
- **Centered statement:** a large centered headline, one line, the action, and a product image or screen below. Fits: SaaS and apps whose screen is the product. Avoid: choosing it because it is the default.
- **Single metaphor in particles or 3D** (creative mode): one meaningful shape as the only focal point; see Creative patterns.

## Background and stage patterns

What sits behind and under the main content. Each pattern is one option among many: use one main field per page with quieter variations of it in other sections, and never the same field in every section. Build with CSS and SVG first (`references/frontend/visual-composition.md`, Background field); faded edges, low opacity, and text contrast still apply (`rules/global/writing-and-visual-style.md`, visual 9).

- **Carved stage** (watch landing): the product stands in a lighter panel whose sides curve inward, cut out of a darker ground between two rounded side panels. Build: two absolutely positioned rounded panels over the ground, or one SVG path. Fits: one product, premium. Avoid: busy content inside the carved area.
- **Split-tone ground:** the ground in two tones split vertically, horizontally, or diagonally, with the product crossing the split. Build: a `linear-gradient` with a hard stop. Fits: launches, before and after. Avoid: two hues that fight; use two tones of one hue, a neutral and one hue, or two palette hues that sit together.
- **Line grid:** thin lines on a 32 to 64 px grid, faded at the edges. Fits: precise, technical, or minimal brands. Avoid: lines crossing text at high contrast.
- **Dot grid:** small dots on a regular grid, faded at the edges. Fits: soft minimal and playful products. Avoid: dense dots under small text.
- **Perspective floor:** a grid receding toward a horizon under the product. Build: the grid in a container with `perspective` and `rotateX`. Fits: products that should stand on something, tech launches. Avoid: a steep angle on phones.
- **Spotlight wash:** a soft one-hue radial glow behind the product, darker toward the edges. Fits: dark or premium pages. Avoid: glows of mixed hues.
- **Arch or window frame:** the product inside a tall arch or a rounded window, the ground around it plain. Fits: fashion, beauty, home goods. Avoid: more than one frame per screen.
- **Podium:** the product on a plain plinth or disc with a soft contact shadow. Fits: one hero product, cosmetics, shoes. Avoid: a podium under a person or a screen.
- **Orbit rings:** thin concentric circles around the product. Fits: products with options or parts around a center. Avoid: rings that suggest a relationship that does not exist.
- **Giant type behind:** a large word in a low-contrast tone behind the product (see Typography as decoration). Fits: fashion, sports. Avoid: competing with the headline.
- **Offset color block:** one solid block of the brand tone behind part of the subject, shifted off-center. Fits: editorial, calm stores. Avoid: a block in every section.
- **Organic shape:** one soft blob or wave behind the subject. Fits: friendly, natural products. Avoid: a generic blob unrelated to the product.
- **Horizon band:** a band of tone across the lower part of the hero where the product stands, continued by the next section. Fits: a product standing on a floor. Avoid: putting a label or a strip on it (`rules/global/writing-and-visual-style.md`, visual 12).
- **Framed inset:** the hero in a large rounded container inset from the page edges, with the page ground around it. Fits: soft minimal, app-like brands. Avoid: insetting every section the same way.
- **Grain or halftone:** a faint texture on a plain ground. Build: the `grain` treatment. Fits: warm, crafted, print-like brands. Avoid: texture under small text.
- **Product silhouette pattern:** the outline of the product repeated as a faint pattern. Fits: a strong product shape (a bottle, a shirt). Avoid: a pattern that reads as wallpaper.
- **Curved or diagonal edge:** the hero ground ends in a curve, a step, or a diagonal into the next section, with no label on the edge (the main action may sit in a tab of it; see Cropping and clipping). Fits: energetic brands. Avoid: the same edge on every section.
- **Shadow play:** a soft shaped shadow (window light, leaves, fabric folds) across the ground. Build: an SVG or an image overlay at low opacity. Fits: lifestyle, home, fashion. Avoid: shadows over text.

- **Gallery light pool:** a warm pool of light falls from above onto the subject or its plinth: a radial gradient on the wall, brightest just above the subject, and a soft ellipse on the floor under it, with the contact shadow inside the ellipse. Build: two radial gradients on the section's ground (wall and floor) in a warm near-white, no hue. Fits: light exhibition, museum, craft, and product pages. Avoid: a pool in every section; a pool with no subject under it.
- **Wall and floor:** the ground splits into a wall and a slightly darker floor at a horizon at about 60 to 70% of the section's height, so the subject stands in a room; the horizon may continue as the top edge of the next section. Build: a `linear-gradient` with a soft stop and a faint floor reflection. Fits: subjects that stand (statues, buildings, products). Avoid: a horizon crossing text.
- **Daylight wash:** a broad soft light enters from one side like a window, warmer on the lit side and cooler in the shade, with a faint shadow pattern (see Shadow play). Build: a large angled linear gradient and one shadow overlay at low opacity. Fits: calm editorial, home, and culture pages. Avoid: two light directions on one page.
- **Layered paper or plaster:** two or three near-white tones stacked as large planes with soft shadows between them, giving depth without color. Build: absolutely positioned planes with a 1 to 2% tone difference and a long soft shadow. Fits: museum, print, archive, and editorial pages. Avoid: planes that read as cards holding content.
- **Night gallery:** one section turns dark (a warm near-black) inside a light page, so a glowing element (a hologram, a light trace, a screen) reads at full strength; the page returns to light after it. Build: the section's own ground with a light pool; hand over with a gradient edge or a horizon (Section transitions). Fits: one dramatic moment in a calm page. Avoid: more than one night section; switching back and forth.

These are a few of many. A new one found in a reference or a direction is described the same way in the project's `docs/design/reference-analysis.md`, and the learning loop lifts it into this list.

## Section transitions

**Default, ADR-0058.** How one section hands over to the next, so a long page reads as a sequence of rooms instead of one sheet. Each direction names its transitions with its environment (`skills/design-direction/SKILL.md`, step 4).

- **Continuing horizon:** the floor line of one section becomes the top edge of the next.
- **Ground step:** the next section starts on the next tone of the ground map (wall, floor, night) with a soft 80 to 160 px gradient edge, never a hard line under text.
- **Overlap bridge:** a subject or image of the next section rises into the end of the previous one (`data-overlap`).
- **Shared line:** a leader line, a rail, or a light trace runs from one section into the next and lands on its first element.
- **Pause:** a deliberate empty band with a role (`data-rest`), at most once or twice per page.

Avoid: the same generous padding between every section on one ground. It reads as empty, not as calm (RP5: about 224 px between sections on one stone ground).

## Cropping and clipping

How the image, its container, and the page shape each other in a hero. Studied from IMG_4787 to IMG_4790 and Ferdi's discussion of them (2026-11-03). Describe a hero with these terms, never only as "a modern hero with a rounded image": that wording produces a photo in a box.

- **Intentional cropping (oversized image)** (IMG_4790, IMG_4788): the image is larger than its frame, the focal point sits off-center, and the frame cuts the subject on purpose at one edge (the nose and a wing of a plane). It gives scale and movement. Ordinary cropping only fits the image to the box with the subject safely in the middle. Build: the image at 110 to 120% of the frame, `object-fit: cover`, a custom `object-position`; keep what makes the subject recognizable.
- **Object breaks the container** (IMG_4789, IMG_4788): the subject stays whole (a transparent cut-out, `object-fit: contain`) and rises past the edge of its panel, or runs off the page edge in a split section. Build: the cut-out on its own layer above the panel, placed with negative offsets; the panel keeps `overflow: visible`.
- **Organic or stepped stage** (IMG_4789): the panel behind the subject has an asymmetric outline (a step on one side, a carved corner where text sits) instead of a rectangle. Build: an SVG path or `clip-path: path()`, or a few joined rounded boxes; a simpler shape on phones.
- **Carved corner (inverted corner)** (IMG_4790): one corner of the image container is cut inward and a card sits in the cut-out, so image and card read as one shape. Build: two small pseudo-elements with a `radial-gradient` that draw the concave fillets beside the card, or an SVG mask on the image.
- **Sculpted hero silhouette** (IMG_4787, IMG_4788): the hero container ends in a tab or notch with concave and convex curves, and the tab can hold the main action. The shape alone identifies the page. Build: an SVG mask or `clip-path` on the hero plus fillets; the action centered in the tab.
- **Layered composition** (IMG_4788): background photo, giant headline, the subject in front of the headline, floating stat or info cards, and the action on distinct depth planes. Build: the subject as a separate cut-out above the type; three planes at most (`references/frontend/visual-composition.md`, Layering and depth).
- **Full-bleed photo with a sculpted transition** (IMG_4788): the photo fills the hero, the headline sits on its calm area (the sky), information sits on the photo, and the bottom edge leads into the next section with a curve or a step instead of a straight line.
- **Bento with cut inner corners** (IMG_4787, IMG_4788): where four cards meet, their inner corners are cut away so the page ground forms a small star between them.
- **Mixed-weight heading** (IMG_4788): one heading combines a regular line with a lighter phrase; italic serif only when the brand asks for an editorial voice (taste profile S-34).

Rules:
- Pick one or two of these per hero, from the direction; never all at once, and never the same treatment on every section.
- Text keeps a calm area and its contrast; a crop never cuts text or the focal point.
- Phones get their own composition (`references/frontend/responsive-art-direction.md`): re-anchor the crop (`object-position` per breakpoint, or another image through `<picture>`), simplify masks and steps, and decide every piece. Corner cards merge into one column over the image or condense; they go only with a written reason, and they do not simply drop below it (ADR-0052).
- `cover` for photos that fill a frame; `contain` with a transparent cut-out for a product that must be seen whole.
- No label on the edge of the hero (`rules/global/writing-and-visual-style.md`, visual 12); a sculpted edge and an action in its tab are allowed.

## Navigation patterns

Ferdi (2026-11-14 and 2026-11-15, taste profile S-39): "Navbar versi mobile yang dibuat oleh agent cenderung menggunakan pola yang sama ... Jangan sampai setiap project menggunakan pola hamburger menu yang sama", and the phone navbar is "selalu template dan sama dari RP 1-4". What the projects shipped (read on 2026-11-15, table "Navigation used so far" below): the three landing pages, RP2 to RP4, all had the same phone navigation, a logo at the left and a round hamburger at the right that opens a sheet under the header with the links; RP3 and RP4 put that bar in a floating pill, and RP4 used the same pill and sheet in all three directions. The icon per link appeared only in RP4, after the RP3 feedback (RP3-09) became a rule. RP1, a signed-in app, used its sidebar as a drawer from the left. The navigation is designed per project like any other piece of the direction: the closed bar as much as the open menu.

Since 2026-11-23 (S-39 rewritten after RP5): the menu control stays visible and predictable on every screen; a pattern is chosen for the product, never for novelty.

**The direction names its navigation** for desktop and for phone, as one parameter of its Zwicky box (`skills/design-direction/SKILL.md`, step 4), with the reason from the product and the composition. On a phone it names the pair: the closed bar and the open menu ("closed bar `float-button`, menu `bottom-sheet`"). Before choosing, read the table "Navigation used so far": two successive projects do not reuse one phone pattern, or one closed bar, without a reason written in `direction.md`. The patterns and bar forms below are defaults a strong model may replace with its own, described the same way.

Desktop, contoh: a floating glass pill over the scene; a split bar (logo, links, action); links anchored in a corner of the hero; a vertical index of chapters along one edge that follows the scroll journey; a minimal bar with a menu button that opens the same overlay as the phone.

**The header action (Must, taste profile S-54, ADR-0057):** Every control in the header has its own destination or function; the logo going home is the only exception. The header action never repeats a header link (RP5: "Jelajah" and "Mulai menjelajah" to the same page): it does something the links do not (book, start a trial, contact, resume where the visitor left off), or the header has no action and the main link carries the emphasis. The hero may repeat the header action when the visitor's flow needs it, with the reason in the CTA inventory (`skills/build-landing-page/SKILL.md`, step 2).

Phone:

| Pattern | `data-nav-pattern` | Signature | Fits | Watch |
| --- | --- | --- | --- | --- |
| Sheet under the header | `sheet` | The header grows downward into a panel of links, often with an icon per link and the action at the bottom | Many links, a product site with a strong header | The RP2 to RP4 default; choose it on purpose, not by habit |
| Full-screen overlay | `overlay` | The menu covers the screen with links in large display type, the scene dimmed or blurred behind | Editorial and brand pages with few links, a colossal type direction | Focus trap, a visible close, links at least 44 px tall |
| Bottom sheet | `bottom-sheet` | A panel rises from the bottom edge with a handle, within thumb reach | One-handed use, a page whose action matters most | Drag to close and a close button; never covers the action it opened from |
| Bottom dock | `dock` | A small floating bar of three to five destinations stays at the bottom, the active one labelled | App-like products, short one-page sites with few sections | Stays clear of the page's own bottom actions and the safe area |
| Side drawer over the scene | `drawer` | A narrow glass panel slides in from one edge while the scene stays visible beside it | Pages whose scene is the identity, lit glass directions (S-38) | Glass contrast at 4.5:1 over the busiest part of the scene |
| Expanding pill | `pill` | The floating pill of the header grows in place into a rounded panel with the links | Directions with a floating glass pill on desktop | Animate `transform` and `opacity`, not the pill's width (`motion.md`, rule 6) |
| Segmented index | `index` | A horizontal strip of the sections under the header, swipeable, the active chapter highlighted as the reader scrolls | One-page journeys with short chapter names | Names stay short; the strip scrolls, it never wraps into two rows |

Every pattern keeps the musts of `skills/build-landing-page/SKILL.md`, step 2: the same links as desktop, the active link following the scroll on a one-page site, the language switch with flags, and the overlays' keyboard, Escape, and back behavior (`navigation-and-loading.md`, rule 9). An icon per link belongs to the sheet pattern only; in the other patterns the type, the order, or the position carries the links.

Phone, the closed bar. What the visitor sees on every screen before opening anything. RP1 to RP4 never varied it (a logo and a hamburger at opposite ends of a bar or a pill), so it is chosen as deliberately as the menu:

| Form | `data-nav-bar` | Signature | Fits | Watch |
| --- | --- | --- | --- | --- |
| Pill with an icon | `pill` | A floating pill, the logo at the left and a round menu icon at the right | Directions with a floating glass pill on desktop | The RP2 to RP4 habit (RP2 without the pill behind it); choose it on purpose, not by habit |
| Pill with a word | `pill-text` | The same pill, the control is a word ("Menu", then "Tutup") instead of an icon | Type-led and editorial directions | Still the logo-left, control-right shape: a small change, not a new form |
| Logo and a floating button | `float-button` | Only the logo at the top, scrolling away with the page; a separate round menu button floats at the bottom right, in thumb reach | Scene-first pages whose top should stay clear, one-handed use | Clear of the main action, the text, and the safe area (`floating-actions` row). RP5 built it and Ferdi replaced it with a sticky bar holding the control; use it only when the button stays visible while scrolling. |
| Bar that steps aside | `autohide` | The bar slides away while the visitor scrolls down and returns on the first scroll up | Long journeys where the scene needs the whole screen | Back at the top of the page, on keyboard focus, and while the menu is open; moved with `transform` only |
| Bottom bar | `bottom` | The bar with the logo mark, the menu control, and the action sits on the bottom edge | App-like pages, thumb reach, a page whose top belongs to the hero | The safe area inset; it pairs with `bottom-sheet` or `dock` and never hides the page's own bottom actions |
| Bar that carries the journey | `progress` | The bar shows where the reader is: the current chapter's name, or a thin line that fills with the scroll | Scroll journeys with named chapters (`references/frontend/scroll-journey.md`) | The name changes without moving the layout; the line reads the journey's CSS variable, never React state |
| Corners | `corners` | No bar: the logo in the top left corner, the menu control and the action in the bottom right corner, over the scene | Brand and portfolio pages whose scene is the identity | Both corners keep 4.5:1 over the busiest part of the scene, with lit glass (S-38) |
| App bar | `bar` | A full-width bar fixed at the top: the menu control, a title or breadcrumb, the account tools | Signed-in apps (RP1) | A landing page rarely needs it |

The musts of every closed bar, whatever its form: the logo or the name returns to the top of the page; the menu control is at least 44 by 44 px, has an accessible name (visible text or `aria-label`), and carries `aria-expanded`; the main action stays reachable from the closed bar or from the open menu; the bar never covers the hero's headline at load. Any bar form goes with any menu pattern when the pair serves the direction; the direction writes the reason for the pair.

**Marks** (layout check row `menu-pattern`): the phone menu's root carries `data-nav-pattern="<pattern>"`, one of the menu patterns above, and the closed bar's root (the header) carries `data-nav-bar="<form>"`, one of the bar forms. The `menu-icons` row expects an icon per link only when the pattern is `sheet` or undeclared; a page built before 0.36.0 without the pattern mark gets a warning from `menu-pattern`. The row reports the bar form when it is declared and never fails on it in this release.

### Navigation used so far

The record that makes "two successive projects do not reuse one phone pattern" checkable. The direction step reads it before choosing (`skills/design-direction/SKILL.md`, step 4); after the direction gate the learning loop adds the project's row here, in the workbench (`docs/learning-loop.md`), never from the project's own session. Newest last.

| Project | Date | Desktop | Phone closed bar | Phone menu | Evidence |
| --- | --- | --- | --- | --- | --- |
| RP1, school LMS (signed-in app) | 2026-11-02 (evaluated) | A collapsible sidebar with an icon per item, and a top bar with breadcrumb, notifications, theme, and account | `bar`: a full-width top bar, hamburger at the left, breadcrumb, notifications, theme, and avatar at the right | `drawer`: the sidebar slides in from the left over a dimmed page, an icon per item, the account at the bottom; no main action, no language switch | `apps/web/src/components/app-shell.tsx`; no phone screenshot saved |
| RP2, Loomi landing | 2026-11-03 | The wordmark, a glass pill of two links with a sliding indicator, a dark contact button | The wordmark at the left and a separate round glass hamburger at the right, with no bar behind them (`pill` without the pill) | `sheet`: a glass panel under the header, three text links (the contact as a link), no icons, no language switch, no separate action | The project folder no longer exists; `header.tsx` and `header.module.css` as written in its Claude Code session log on 2026-11-03; no phone screenshot |
| RP3, loome landing | 2026-11-04 | The logo, a pill of five links, the language switch; a sticky pill after the hero | `pill`: the logo and a round hamburger at the top of the hero's rounded panel, then a floating pill after the hero | `sheet`: a rounded panel under the header, five text links without icons, an ID and EN switch without flags, the action with a "Segera hadir" badge | `apps/web/src/components/landing/header.tsx`, `.screenshots/menu-390.png`, `sticky-menu-390.png` |
| RP4, Engineering Workbench landing (A, B, C) | 2026-11-11 | A floating pill: logo, five links, the action | `pill`: the logo mark and name at the left, a round hamburger at the right, the same in all three directions | `sheet`: a separate panel under the pill, an icon per link, a count beside two links, the full-width action at the bottom; no language switch (one language, the project's ADR-0005) | `apps/web/components/site/site-nav.tsx`, `docs/design/previews/shots/arah-*-390-menu.jpg` |
| journey-proof (workbench sandbox, 0.36.0) | 2026-11-15 | A lit glass pill: logo, three links, a glass action | `pill-text`: the same pill, the word "Menu" | `overlay`: full screen, numbered display links at the top, the assembled instrument dimmed as the stage between them and the action at the bottom | `sandbox/journey-proof/components/SiteNav.tsx`, `shots/menu-390.jpg` |
| RP5, Relik Pancasila (direction A) | 2026-11-17 (gate), 2026-11-18 (Ferdi's change) | A split bar: logo, four links (Beranda, Jelajah, Kelompok, Tentang), and a red action "Mulai menjelajah" that repeats the Jelajah link | Built as `float-button` (the name at the top scrolling away, a round "Menu" button at the bottom right that tucked away on scroll down); Ferdi replaced it with a sticky bar: the name at the left and a "Menu" button inside the bar | `bottom-sheet`: a panel from the bottom with a handle, four links, and the action at full width | `uas-pancasila` commit e0145d7 (`components/header-nav.tsx`), `docs/design/direction.md` |

Reading of the table: every closed bar so far is a logo at one end and a control at the other (`bar`, `pill`, `pill-text`), and every landing menu but the proof page is a `sheet`. RP5 starts from a different closed bar and a different menu unless its direction writes the reason. RP5 tried `float-button` and Ferdi returned to a sticky bar with the control inside it: a visible, predictable control matters more than a new form.

## Composition moves: desktop and phone

The moves that turn a page from a template into a composition, with what each one does on desktop and on a phone. An art direction takes three to five of them and repeats them with variation across its sections (`skills/design-direction/SKILL.md`, step 4). They are techniques, so any direction may use them, whichever reference showed them first (`references/frontend/design-intelligence.md`, Distance from a reference). Phones follow `references/frontend/responsive-art-direction.md`.

| Move | Desktop | Phone | Space it gives a role | Seen in |
| --- | --- | --- | --- | --- |
| Colossal display type | The headline is the largest thing on the page, 5 to 10 times the body size, tight leading | Still the largest thing on screen (`clamp()` with `vw`), never shrunk to body proportions | Breath around the headline | Jangkar, IMG_4788, Engineering Intelligence |
| Type behind the subject | A giant word or headline, the subject in front of part of it | The subject overlaps the headline's last line | Stage for the subject | IMG_4788, Lumen (phone) |
| Subject breaks the stage | A cut-out larger than its panel, rising past its edge | The panel simplifies to one rounded block; the subject still rises past its top | Stage | IMG_4789 |
| Diagonal split headline | One half top left, the other bottom right, balancing the subject between them; the lede and the actions stay with one half (`references/frontend/visual-composition.md`, Reading group) | Joined into one block (merge); the second half never just dropped | Every quadrant carries something | Lumen, Engineering Intelligence |
| Corner and horizon information | Small blocks that stand alone (specs, annotations, a price) in the corners, or flanking the subject on a horizon line; never a piece of the reading group (the lede, the facts, the actions) | Merged into one compact column over the lower part of the subject | Corners stop being dead space | IMG_4789, Lumen |
| Floating proof cards | Glass or solid cards with a figure, over the edge of the image | One card stays over the image edge; the rest condense into a row | Edge of the image | IMG_4788 |
| Bleed off the edge | The subject leaves the section at one side or corner | It moves behind the text as a faded or blurred layer, or peeks in from a corner | Atmosphere | IMG_4788, Jangkar, Ferdi's portfolio (globe) |
| Chips over a card edge | Small labels overlap the subject's border on both sides | Same; one may be cut by the screen edge on purpose | Edge of the subject | Ferdi's portfolio |
| Connective motif | Lines or traces link the pieces of a section (chip to cards, steps of a process) | Recomputed from the stacked positions, never hidden | Gaps between cards | Ferdi's portfolio (About Me) |
| Annotations as texture | Tiny labels on a grid or around the subject make the empty field read as an instrument | Condensed into a short list of two or three lines; the grid goes | Atmosphere | Engineering Intelligence |
| Atmosphere field | Light bands, sky, grain, a glow, or a horizon fill the empty ground | Kept, sized in px on tall stacks | Atmosphere | Ferdi's portfolio (Beams), Lumen |
| A story told by the product's objects | The product's own parts move through the section (berry, bean, cup) | The same story; when the visual sits behind the text, the text leaves first | Stage | Jangkar |
| Blur-to-sharp entrance | Display letters enter from blur to sharp, once | Same, with shorter distances | Breath | Jangkar |
| Mixed-weight heading | One heading in two weights of a sans; a light italic phrase only for an editorial or luxury voice with its reason (taste profile S-34) | Same; the lighter line may wrap differently | Breath | IMG_4788, Lumen |
| Dynamic pose | The subject a little larger than a catalog shot and tilted 12 to 30 degrees along the diagonal of the composition, turned toward the headline, often in a three-quarter view that shows its top; objects from its story sit on the same diagonal at different depths, sharp near and blurred far | The same pose; the subject overlaps the headline, and a corner may leave the screen on purpose | Stage and atmosphere along the diagonal | GetLayers Soda (`getlayers-soda-tilt.md`, Ferdi 2026-11-10) |

A section with a large empty area names its role in the section spec (`templates/section-spec.md`): breath, stage, atmosphere, or pause. An area without a role gets a move or shrinks.

**A pose is a decision** (taste profile S-26). The main object of a hero is posed, never forced upright: a tilt along the diagonal gives the still frame movement before anything moves. In Entri 2f the upright can on a plinth read as rigid. Upright is one pose among others, chosen when the thesis asks for stillness (a monument, an architectural calm) and named with its reason in the section spec. Make the pose where the light is made: render it in Blender (`TILT` and `LEAN`, `references/frontend/asset-tools.md`) or prompt the generator for it. A flat cut-out turned more than about 10 degrees shows its light and its label from the wrong side.

## Block patterns

**Highlight card among neutral cards** (IMG_4763, doctor): one card in the primary hue carries the item that needs action; the others share its structure in neutral. One per screen.

**Cover card** (IMG_4764, IMG_4767, game dashboard): the image fills the card under a dark gradient rising from the bottom; status chips on the top corners; eyebrow, title, and icon meta at the bottom. Build: `MediaCard variant="cover"`.

**Row card with a logo tile** (IMG_4765): a photo as the full background, a frosted logo tile on the left, text on the right. Build: `MediaCard variant="row"` with the image as background, or a cover card in a wide grid cell.

**Side image fade** (IMG_4682 row 2, IMG_4766): an image on one side (30 to 35%) dissolving into the card through a linear mask; text on the other side; a result column on the right for history rows.

**Partial overlay card** (IMG_4682 row 1): a full-bleed image with a primary-tinted panel over part of it, cut by a curved edge, text on the panel.

**Staged status** (parcel delivery, IMG_4764, doctor): the same stages as a horizontal stepper on a primary card, as a segmented progress bar with "x/y selesai", or as a vertical timeline inside a nested card; a timeline between two times with a marker for "now". Build: `Stepper` for horizontal steps, `ActivityFeed` for a vertical timeline.

Anatomy (Default: a strong model may depart with the reason in the spec; numbers are CSS px measured from the references, evidence `design-reference/IMG_4691` (REF-0001) and `card-reference/IMG_4764` (REF-0002)):

- Horizontal stepper (on the primary card): node about 16 px, nodes evenly spaced across the content width. Done is a solid circle with a check; current is a 2 px ring with a filled centre dot of about 6 px; upcoming is a hollow ring at about 50% opacity. The 2 px line between node centres is solid up to the current node and about 40% opacity after it. One 11 to 12 px label sits under each node, with upcoming labels muted.
- Vertical timeline (in a nested card): the done rows and the current row; the upcoming rows are left out. Nodes are in the primary, a primary line joins them, each row has a label over a muted date and place, and the current row carries an ETA chip at its right.
- Segmented bar: one equal segment per stage across the full content width, 4 to 6 px thick, fully rounded ends, gap about 6 px (about one-twelfth of a segment, far smaller than a segment). Filled segments are a neutral at full strength, unfilled segments the same neutral at 25 to 30% opacity; the accent is never used on the bar. A label row sits above: a small tracked uppercase label on the left, the count ("3/4 selesai") on the right.

**Route row** (parcel delivery): origin and destination at both ends, a dashed line, an icon in the middle.

**Stat triplet and result column** (IMG_4764, IMG_4766): big monospace numbers over small uppercase labels, separated by space; or one big number with a muted delta, right-aligned.

**Colored container with nested cards** (doctor visit types, parcel variant 2): a tinted or primary container holding white or lighter cards for choices or details. Build: `TintedPanel`.

**Icon grid** (doctor "What to Expect"): four to six line icons in tiles with a two-line label, for supporting information.

**People in a block** (game, nature, doctor): stacked avatars with "+N" and a count text, or a column of avatars with status dots. Build: `AvatarStack`, `EntityList`.

**Faded pattern background and watermark** (IMG_4682, IMG_4764): dots, grid, stars, or lines, or a large brand mark at low opacity, clear in one area and gone at the edges. Build: `PatternBackground`.

**Shaped card silhouette** (IMG_4683; sizes are a guess at a 700 px wide image): a small featured set of three cards, text in the lower left over a dark gradient, one silhouette per set (two at most when one is the featured card): a chamfered card, a beveled card, and a rounded card whose image is cut by a wave.
- Chamfer: a polygon `clip-path` with the cut `--c` about 8 to 10% of the short side (at most 12 px on a phone). Bevel: the same polygon with larger cuts, about 14% of the width, on two opposite corners.
- Edge glow that follows the cut: `clip-path` also clips a `box-shadow` and a border, so the glow goes on an unclipped wrapper with `filter: drop-shadow()`, and the stroke is the wrapper's own background (a gradient of one hue family) clipped to the same polygon, with the card inside inset by the stroke width and its cut reduced by about 0.6 px per px of stroke, so the stroke stays even on the diagonals. The focus ring goes on the wrapper, outside the clip. One hue per card.
- Wave cut: an SVG clip in bounding-box units on the image layer, for example `<clipPath id="wave" clipPathUnits="objectBoundingBox"><path d="M0 .45 C.3 .45 .5 .1 1 .15 V1 H0 Z"/></clipPath>`, applied with `clip-path: url(#wave)`; the card keeps its radius with `overflow: hidden`, and the flat area above the wave carries the text. Keep text at least 1.5 times the cut away from every cut corner.

```css
.chamfer { --c: 20px; clip-path: polygon(var(--c) 0, calc(100% - var(--c)) 0, 100% var(--c), 100% calc(100% - var(--c)), calc(100% - var(--c)) 100%, var(--c) 100%, 0 calc(100% - var(--c)), 0 var(--c)); }
.glow-wrap { filter: drop-shadow(0 0 12px color-mix(in oklch, var(--glow) 55%, transparent)); }
```

**Typography as decoration** (watch; contoh sizes of a frame of about 984 by 700): one per page, `aria-hidden` when it carries nothing, the real text in the DOM.
- Outline words over a solid word: a small outline line (about a third of the solid word's size, `-webkit-text-stroke` of 1.5 px on a transparent fill) sits directly above a solid heavy word of about 100 px that spans about 60% of the information panel; the solid word overlaps the outline's feet by about 10%. An outline that carries a claim ("waterproof") takes a stroke of at least 2 px at full ink.
- Giant vertical word: one word of five to eight letters with `writing-mode: vertical-rl` (Latin letters turn 90 degrees clockwise and read top to bottom), a solid mid grey at about 55% ink with no outline, a cap height of about 6.5% of the frame width, running about 60% of the frame height between the product and the side panel. The product is in front and covers the nearest letters by 10 to 15% of their height. Phone: the word stays at the edge at 12% of the width at most, or turns horizontal behind the product.

**Vertical thumbnail selector** (watch): a column at the right edge (about 88% of the frame width) of three to five thumbnails, each about 70 by 78 px (7% of the frame width, radius about 12 px, a 1 px outline at 40% ink), on a pitch of about 1.6 times their height, with a chevron of 20 px above and below that steps the window when there are more. The selected one has a 1.5 px full-ink outline; the group is a `radiogroup` of variant names (`aria-checked`), the arrow keys move it, and the product image swaps with a short crossfade (about 200 ms, inferred). Phone: a horizontal strip under the product, thumbnails of about 56 px, swiped, no chevrons.

**Price block** (watch): inside a translucent information card (white at about 12% over the ground, 4.5:1 for its text): the price at 18 to 20 px bold in the ink, the old price struck through at about 85% of that size in a muted red (a meaning: the discount), 16 px apart; a small rating line at the card's lower right and a gallery position at its lower left (one long pill and three short ones). Under the card: a quantity stepper (square minus and plus buttons of 44 px with the number between) and two actions side by side, the primary and the secondary, 44 px tall. The reference sets the description justified at about 7 px; use left-aligned text of 14 px or more. Phone: the card stacks under the product and the actions go full width.

**Product card anatomies** (e-commerce). One card surface per page (radius, border, shadow); the anatomy changes with what a section shows. Never number cards ("01", "02"); when order matters, the layout shows it (`rules/global/writing-and-visual-style.md`, visual 13).
- **Image first:** the product photo takes about 70% of the card at 4:5 or 3:4, then name, price, and color swatches. Build: `MediaCard variant="stacked"`.
- **Tinted stage:** the cut-out product on a soft ground in its own color, name and price under it.
- **Hover swap:** a second photo (on a model, or the back) replaces the first on hover; on touch, two dots show that there is a second image.
- **Lookbook cover:** a styled photo fills the card, the text on a scrim at the bottom, with an action such as "Lihat tampilan". Build: `MediaCard variant="cover"`.
- **Editorial mix:** one large featured card beside two or four small ones in one grid.
- **Row card:** image on one side, details and the action on the other, for lists, carts, and comparisons. Build: `MediaCard variant="row"`.
- **Category tile:** a photo with the category name on it, for "belanja per kategori".

**Card sets** (three or more cards in a row; evidence: gate 5 of the tea page, ADR-0063 K6)
- **Rule (Default):** in a set of three or more cards, a decoration sits where the content's meaning puts it; the same corner on every card reads as a template, and `check-layout` warns with `card-deco-repeat`.
- **`figure`:** fits short numeric facts where the number is the story; does not fit when the facts are not numbers.
- **`anchored`:** fits facts of different kinds (time, heat, count); does not fit when every fact is the same kind, so use `figure` there.
- **`lead`:** fits when one fact matters more than the others; does not fit for equal peers.
- **Build:** `FactCards treatment="figure|anchored|lead"` (`packages/ui-react/src/fact-cards`, preview `packages/ui-react/src/fact-cards/fact-cards.preview.tsx`).

## Creative patterns

For creative mode only (`skills/creative-mode/SKILL.md`); each needs a still poster and a compact version. Two of the sources are GetLayers templates in the workbench reference library (not synced to projects): **Auralis**, particles that form a hand and later flow into other shapes, and **Soda**, a 3D soda can that follows the pointer while fruit floats around it.

**Single metaphor particle hero** (Auralis): one meaningful shape made of particles as the only focal point, thin uppercase lines framing it at opposite corners, volumetric light from one side, a stats row with thin separators under a short statement.

**Morphing particle states** (Auralis): one particle system moves between shapes (hand, trace, field) as the story moves from chapter to chapter, with a tint shift per chapter.

**3D product hero with floating ingredients** (Soda): the product as a 3D focal point, large and tilted on the diagonal (Dynamic pose), that tilts further toward the pointer; ingredient models in three parallax layers (front above the text, back behind the product, far and small) that the pointer pushes away; giant display headlines in opposite corners overlapping the product.

**Choreographed variant switch** (Soda): picking a variant morphs the background color, spins the product with a motion blur that hides the texture swap at its peak, and implodes the ingredients to the center, swaps them, and explodes them to new places.

## Method pattern

**Polish pass** (property before and after, also `property-app-before` and `property-app-after`): greet the user, isolate the main tool as the accent, show selection states, soften promotional blocks, group options in a segmented control, remove elements that compete. The full list of fifteen operations, each with its symptom, UX law, and check, is `references/frontend/polish-pass.md`; run it at design time and again in `skills/visual-qa/SKILL.md`, step 4.
