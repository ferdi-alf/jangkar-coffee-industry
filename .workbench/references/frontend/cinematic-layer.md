---
name: cinematic-layer
type: reference
scope: global
version: 0.9.0
status: draft
description: The looks a landing page direction chooses from (Ferdi, 2026-11-09, narrowed 2026-11-15 by ADR-0054) - the cinematic layer (a scene of particles, aurora and light, a 3D element, holographic material, terrain, a treated photo or video, or product UI in glass, with section plays) and the equal family modern still (plate, subject, type, unify), each chosen independently from a layout family, a light or dark theme, a color strategy (neutral or field), and the motion plan; lit glass over a scene, section plays including forms that are not cards, display type, an intensity that follows the product, and the contract the layout check measures for the plan a page declares.
depends_on: [creative-visuals, design-intelligence, visual-patterns, motion, writing-and-visual-style, typography, polish-pass, asset-tools, scroll-journey]
stacks: []
verification: "Every landing page has a designed hero and a visual form per section; a direction that chooses the cinematic layer has a scene in its hero and a cinematic element in at least two other content sections, generated light in palette hues that sit together (visual 1), and a still and a compact version of every moving element; a modern still direction has a plate, a subject, and a unify step; the page passes the checks of check-layout.mjs for the motion plan and color strategy it declares"
---

# Cinematic layer

The cinematic layer is one look a landing page direction may choose (Ferdi, 2026-11-09; narrowed on 2026-11-15, ADR-0054). The page plays with a scene (particles, aurora and light, a 3D element, holographic material, terrain, a treated photo or video), glass over the scene, one-hue gradients, a designed background, and sections that move through layout and polish. Ferdi likes it, and it is never the default for every site: "cinematic scroll merupakan salah satu pendekatan motion design, bukan default untuk seluruh website", and "ada yang tetap terlihat modern tanpa embel embel cinematic scroll" (taste profile S-31, S-46).

Where the scene is made of particles, their role, anchor, motion layers, life cycle, and forms are in `references/frontend/particle-systems.md` (ADR-0056).

What every landing page gets without a word from Ferdi (must): it is designed. A designed hero, a visual form per section (S-32), and the taste entries, whether the request says "modern", "bagus", or nothing about design at all. What the direction chooses: the scene, the plays, and the sequence, through its motion plan (`motion.md`, Motion plan), and the family below. Modern does not mean dark; every scene has a light and a dark version.

The patterns come from the GetLayers study and the landing references in `reference-images/` (`getlayers-study.md`, the earbuds hero, the bill-splitting pair). Their prompts, code, and assets are never shipped; a commercial licence covers only paid plans.

Explicit words win over the default (`design-intelligence.md`, "Working with Ferdi"): "polos", "tanpa animasi", or a brand guide that forbids motion lowers the intensity or keeps only the still version. The still version is never a flat page: a designed static scene (a gradient light, a duotone photo, an SVG form) still carries the identity.

## The formula: family, layout, theme, color, motion

The family (a scene, or modern still) carries the identity, the layout carries the content, the theme follows the product, the color strategy sets the ground (Color, below), and the motion plan sets what moves where (`motion.md`, Motion plan). They are chosen independently: one scene works with many layouts, in light and in dark, with or without a sequence. In the Zwicky box of `skills/design-direction/SKILL.md` they are five of the parameters, and the directions of the gate differ in at least two art-direction dimensions (`skills/design-direction/SKILL.md`, step 4). Only for the model `sections`, and when Ferdi did not ask for a cinematic page, at least one direction has no cinematic sequence (ADR-0054, ADR-0063 K4).

### Modern still

An equal family beside the scene families, not a fallback (Ferdi, 2026-11-15: "tidak semua harus particles, cinematic atau yang beranimasi"; `reference-images/design-reference/IMG_4983.md`, taste profile L-12). The page is modern through its image and its type:

| Layer | What it is |
| --- | --- |
| Plate | The ground, finished on its own as an empty stage: a color field with a radial light and a thin grid, a sky photo, a fluid gradient |
| Subject | A cut-out photo subject, large and at an unusual angle, placed across the structure (grid lines, the headline, the wordmark) |
| Type | A sans headline at a reading-friendly display size, a lede, the actions; a colossal wordmark only when it is the brand itself |
| Unify | The subject tied to the plate: a rim light in the accent hue, a grade toward the ground's color, motion blur where the idea is speed; the accent on the action and one label; small glass cards and corner information |

Its motion plan is usually `none`: the hero enters in the order it was built (plate, subject, reading group, accent), and the other sections are still or regular. How to make it with the local tools: `asset-tools.md`, A layered hero from images.

### Scene families

| Family | What it is | Fits stories about | Cheapest technique that carries it (`creative-visuals.md`, ladder) | Still version |
| --- | --- | --- | --- | --- |
| Particle form | Fine points forming one shape from the product's story (a sphere, a hand, a helix, the product's silhouette), parting at the pointer | AI, data, science, health, audio | Canvas 2D up to a few thousand points; WebGL points above | A rendered frame |
| Light and aurora | Soft curtains or threads of light in tints of the hue, bending toward the pointer; or one stream of light running the length of the page | SaaS, AI, fintech, calm brands | CSS and SVG gradients with blur; a shader when it must react | The gradient frame |
| Holographic and fluid | A surface or orb whose sheen moves across the lightness steps of the hue with a white highlight; ink spreading in water | Beauty, studios, premium products | A shader, or a pre-rendered loop | A frame |
| 3D element | One object (the product, a glass form, an arch, a sculpture) lit in the hue, turning toward the pointer | Products, hardware, architecture, studios | `<model-viewer>` with a glTF, or three.js; the model from the client, FreeCAD, or "When there is no 3D model" | A render |
| Terrain and waves | Particle hills, a wireframe summit, waves rolling under a haze | Travel, outdoor, energy, growth | An SVG wave with a gradient; WebGL for a real terrain | A frame |
| Space | Star fields, clusters, funnels of points, in the palette hues | AI, research, ambitious launches | Canvas 2D or WebGL points | A frame |
| Photo or video | An art-directed photo or a short muted loop, in its own colors or as a duotone in the hue, with light or glass over it | Food, fashion, hospitality, events, any product with real photos | An image with CSS; a video loop | The poster frame |
| Product UI in glass | The product's real interface in a tilting glass window over a light scene, with floating proof cards that tell the outcome | SaaS, fintech, apps | DOM and CSS 3D transforms | The window without tilt |

A scene comes from the product's story (the fit test of the design reasoning chain, step 5): the helix of a clinic, the sound of an audio brand, the bill of a payment app. A scene picked because it looks impressive fails rubric item `one-idea`.

### Hero families

Four hero shapes carry most of the references. Contoh proportions, read from desktop frames of about 1160 by 830 (the earbuds hero, IMG_4983, the GetLayers study): the share the subject keeps and the width of the reading group matter more than the exact numbers. A family is not tied to a cinematic sequence; its usual motion plan is a default (`motion.md`, Motion plan). The reading group is one block anchored as a whole with its small gaps (`visual-composition.md`, Reading group); the shares below place the subject and the columns, never the text lines. The scene canvas fills the hero (the layout check measures the canvas, not the form inside it).

| Family | Subject and its share | Reading group | Ground and ink | Usual plan | Layers, in build order |
| --- | --- | --- | --- | --- | --- |
| Product or object on a color field (the earbuds hero, IMG_4983; Modern still) | The product or cut-out takes about 60% of the width on one side, the full height, and bleeds off the side and bottom edges; its own material (petals, leaves) may frame it and reach toward the text | One column of about 35 to 40% of the width, margin about 6%, anchored near the middle; a proof row of three facts as its own group at the lower left; edge captions at the opposite edge | A color field, or near-black with the photo as a duotone in the hue; white ink; one accent on the action and the rim light | `none` (the entrance follows the build order) | Plate, subject and its frame, reading group, proof row and edge captions, unify (rim light, grade), the accent last |
| Glowing form on a dark ground (particles, 3D, light: the New Era helix, Orb, the Relay stream) | One form as the stage. A column form (helix) is about 20% of the width, centered, full height, cropped by the top and bottom edges; a field form (terrain, stream) fills the hero, its brightest part at 35 to 45% of the width | No headline: one glass stat card of about 28% by 28% of the frame on an empty third (Glass and material). With a headline: the left 40% over the quiet side, the bright neck kept out from behind the lede | Near-black with a hint of the hue at most, white ink, the hue only in the light. **Light version:** a near-white ground (OKLCH lightness 0.96 or more), points and strokes in a deep step of the hue (lightness about 0.35 to 0.55) drawn with normal blending, since additive light vanishes on white; frosted white glass; the same form and layout | `opening`, `transform`, `mixed` (the form is the cast of a sequence) | Ground, scene (the still poster first), haze or glow, reading group and glass, edge captions, the accent on the live thing |
| Image plate (a sky or landscape photo, a muted loop; Bare, Spotlight, and Festival layouts; the Modern still plate) | The photo is the ground at 100% of the width; its own subject sits low (the lower 40 to 60%) and the calm area above it stays clear | The headline on the calm area, centered (Spotlight) or at the left; in a Festival band the text block takes the top 37% and the band the remaining 63% | The photo's colors or a duotone; ink white or near-black by the plate, measured on its busiest part; a scrim only when contrast fails | `none` or `opening`; the loop is the ambient loop | Plate (poster first), scrim if needed, headline and actions, corner captions |
| Light editorial hero (the Atelier layout, the portfolio template; with a notched or sculpted frame when the container's silhouette is the identity, `visual-patterns.md`, Cropping and clipping) | An image or portrait in a plain rectangle or a notched frame at one side, about 46% of the width and 60 to 65% of the height, margin about 3%; a halftone portrait is one option (`creative-visuals.md`, Halftone portrait) | The other 46%: a display headline of two or three lines (a serif with one italic word only for an editorial voice, taste profile S-34), a lede, two actions, then a hairline and a meta row of three short facts | Near-white ground, near-black ink, no accent beyond the action; the image monochrome or in its own colors | `none` or `late` | Ground, image (or the scene inside a mask), headline and lede, actions, hairline and meta row, the cropped wordmark only when it is the brand |

### Layout families

| Family | Shape |
| --- | --- |
| Spotlight | The headline centered over or under the subject, one or two pills, the scene full bleed |
| Split | A statement on one half, the scene on the other, with fine lines or captions drawn over the scene |
| Editorial | Light and quiet: the headline on the left, the scene inside a mask (circle, arch), an image card, a giant wordmark cropped along the bottom |
| Exhibit | The scene full bleed with small captions in the corners, like labels in a museum; very little text |
| Showcase | Giant spaced letters across the scene inside a framed inset, a bento of facts below |
| Bento windows | A headline row, then a bento whose cards are windows onto the same scene, between content cards |
| Product stage | The product or its UI at the center, flanked by tilted photo cards or floating proof cards |
| Festival | Navigation in stacked uppercase columns, a statement, rectangular buttons, a full-width video band |

Combine each with the Hero compositions and the Cropping and clipping patterns of `references/patterns/visual-patterns.md`.

#### Layout structures

Contoh proportions of a desktop frame of about 1160 by 830, from the GetLayers frames of Flow Wave, Aurum Peak, Glass Bust, and Pink Grass. The names of the library map to the table above: Atelier is the Editorial row, Split lab the Split row, Bento the Bento windows row. Text is anchored as one block (`visual-composition.md`, Reading group); the shares place the scene and the columns. Over the scene, text keeps 4.5:1 on the busiest part behind it.

| Layout | Structure | Scene share | Text over the scene |
| --- | --- | --- | --- |
| Bare | A minimal header (wordmark, a few links, one action) of about 5% of the height; nothing else in the first view | 100%, full bleed | None; the header floats, no border |
| Spotlight | The subject centered, about 60% of the width and 63% of the height, from 35% down; two pills at its lower third; a full-width header bar | 100%, full bleed | The headline centered, about 60% of the width, across the subject's middle: a sans line, then one display word about twice its size that crosses the subject (a script or italic word needs the reason of S-34; otherwise a heavier weight); a thin scrim under it when the subject is busy |
| Split lab (Split) | Two halves of about 50%: the statement at the left over a scene darkened one step (a scrim), the scene at the right full bleed to the frame edge; the navigation is a table row, 44 px tall, with 1 px dividers between cells (the wordmark, three links, then the last link alone at the far right) and a hairline under it | About 50%, and the scene may bleed under the left half as a dim ghost | An uppercase statement of three lines at about 40 px across 85% of its half, two or three words dimmed to about 55% opacity, a small four-point mark above it; a lede and two pills at the bottom. Over the scene half: three concentric thin rings centered on the half, the outer about 62% of the half's width, the others about 77% and 56% of it (the innermost dotted), with 6 px dots as nodes |
| Atelier (Editorial) | A near-white page. A header of a wordmark, three links at about 25%, 50%, and 75% of the width, and one underlined link at the right. Left column about 32% of the width: an eyebrow, a three-line headline of about 44 px, a proof line, two pills. The scene in a circle mask, about 27% of the width (38% of the height), centered on the page. An image card at the right, about 23% of the width, with a caption row under it. A giant wordmark along the bottom edge, letters spread across the full width, cropped so about 60 to 70% of each letter shows | About 10% of the area, in the circle; the scene also shows as a ghost at 10 to 20% across the ground | None over the circle; the wordmark is decoration (`aria-hidden`) |
| Showcase | A top row of three soft pill links, a centered label, and one pill action (about 4% of the height). The scene in a framed inset of about 97% of the width and 68% of the height (about 2:1), radius about 24 px, margin about 1.5%. Giant spaced letters across it (Type and text). Below, a bento of about 22% of the height: a lede with a solid and an outlined pill at the left third, then a stat card (about 15% of the width) and a tag card (about 31%) | About 65%, as an inset | The spaced wordmark, the only text on the scene |
| Bento (windows) | A headline of about 44 px at the left, then a lede and one outlined action at the right half, in the upper 20%. Below, from about 52% of the height, three columns of about 32% each with 1% gaps: column one a tall window card (about 50% of the height); column two a solid content card (about 21%) over a window card (about 29%); column three a window card (about 28%) over a solid card (about 20%). Each card has a small caps title row | About a third of the frame, in the window cards (`creative-visuals.md`, Window cards) | None over the scene; windows stay transparent so one continuous scene shows through them |
| Festival | A black ground. A header of a wordmark at the left, four links in two-line stacked uppercase columns (about 14 px bold) between about 29% and 65% of the width, one underlined link at the right. A statement block at about 24% to 45% of the height: a 40 px headline with a registered mark and a two-line lede at the left 45%, two square-cornered buttons (one filled, one outlined, 40 px tall) at the right. A full-width video band from 37% to 100% of the height, edge to edge with no radius | About 63%, a band | Three uppercase captions of 14 px bold along the bottom of the band (left, near the middle, right-aligned), at 4.5:1 on the band |
| Product stage | Centered. A headline of two lines across about 50% of the width, a lede, one action with its proof (a rating) on the same line. Below, the product: a phone mockup of about 21% of the width, centered, its top at about 60% of the height, bleeding off the bottom edge. Around it a fan of four photo cards: the outer two about 28% of the width each, tilted 6 to 10 degrees away from the phone, the inner two narrower and nearly upright behind the phone; each overlaps its neighbor by about 40% and the inner ones peek out from behind the phone by 8 to 10% of the width; the fan spans about 82% of the width and the bottom edge crops it | The product and its photos, the lower 40%; the scene is the plate (a faint grid, a top light) | None on the photos; they are duotones in the page hue. Floating proof cards overlap the phone's edges. Phone: two photos, one peeking on each side |

**One scene across layouts and themes.** In the Pink Grass frames the same video sits in Bare, Bento, Atelier, Showcase, and Festival, in dark and light, and the Flow Wave and Aurum Peak scenes do the same: the scene stays one component with one asset set, one timeline, one hue and one still frame per theme, and stays mounted when the layout or theme changes, so time does not restart. A layout changes only the frame around it (full bleed, an inset, a circle, a half, a band, windows), the text over it, and where the subject lands in the frame (re-anchored with `object-position` or a camera offset, so a mask never cuts the subject). A theme changes the ground, the ink, the glass, and the blending of points (dark: lit points drawn additively; light: points darker than the ground drawn normally); a photo or a video keeps its own colors in both themes and only the ground around it changes.

### Light stream, threads, and the product window

From the Relay and Cortex frames (`getlayers-study.md`; contoh proportions of a frame of about 1160 by 830). Motion lines are inferred defaults, since a still shows none. Builds: `creative-visuals.md`, Building the cinematic layer.

| Part | Structure |
| --- | --- |
| Stream of light | A bundle of hundreds of thin ribbons that travels as one. It enters at the top right, curves behind the content in a wide C, passes a bright neck at about 35 to 40% of the width and 55 to 65% of the height beside the main action, then fans to the lower right across about half of the frame, spreading and thinning. The body is light steps of the hue with a near-white bloom at the neck; only the outer strands go cooler (a neighbor hue). A deep tone of the hue forms the haze, inside the scene layer: the page ground stays neutral (Color). Soft and additive, streaked, with no visible particles. It runs behind the reading group and the window; keep the lede clear of the neck. Inferred: the ribbons flow slowly along their length |
| Threads of light | One vertical braid from the top edge to about 70% of the height, centered: about 28% of the width at the top, a waist of about 6% at 55 to 70% of the height, then a faint fan. A text column on each side (about 5 to 40% and 69 to 98% of the width) and the wordmark rising under it. One hue, with at most one warm and one cool neighbor as thin highlights, never a rainbow (visual 1). Inferred: strands bend toward the pointer within about 200 px by up to about 40 px, with a lerp of about 0.05, and pause off screen |
| Product window in the hero | The reading column takes the left 40% (margin about 5.5%), the window the right half: its near edge at about 53% of the width, from about 22% to 81% of the height, bleeding off the right edge so it reads larger than the screen. A slight perspective (rotateY about 8 to 10 degrees, rotateX about 3) so its edges are not parallel; glass only on the window and its node cards, a 1 px lighter border, radius about 16 px. The lede and the actions stay clear of its near edge: the reference runs the lede under it and a word loses contrast |
| Inside the window | A header strip: the flow's name and counts at the left, a status word in mono at the right in the one accent ("running"). A toolbar of three or four small square buttons at the left. A canvas of four or five node cards (a title of about 13 px and a mono sub-label of about 10 px at 55% ink), port dots on the card edges, curved connectors (the active path in the accent, the others at 25 to 35% ink), branch labels ("true", "else") on the connectors, one duration chip. Under it a "last runs" table in mono: a time, a name, a duration right-aligned, an accent dot on the live rows. A product that is not a flow shows its main screen instead: a table, a thread, an editor, with three to five believable rows |

Phone: the stream or threads stay behind the reading group at lower contrast and a narrower bundle; the window sits under the group at full width, untilted, and the lower edge crops it. Still: the gradient frame and the untilted window.

### Theme

Both themes are modern. The style words and the product choose:

| Leans light | Leans dark |
| --- | --- |
| Tenang, bersih, ramah, hangat, terpercaya; health, education, fintech, food, family | Futuristik, premium, bold; audio, night life, gaming, AI launches |

- Light: deeper tones of the hue in the scene (a lavender valley, a mint helix, a pale sky) over a near-white ground, particles darker than the ground, frosted white glass, soft shadows.
- Dark: luminous tints of the hue in the scene over a near-black ground. The ground carries a hint of the hue at most (Color, below); a page painted in a deep shade of the hue with tinted text is the forced dark theme Ferdi rejected (S-33). A saturated ground is a declared field, with neutral ink.
- The theme follows the brief. The gate has no rule that one direction must change theme (ADR-0063).

## Intensity follows the product

| Level | Scene | Sections | Motion | Starting words |
| --- | --- | --- | --- | --- |
| Tenang | A slow light wash, an aurora, or a soft particle field, low in contrast | Two quiet plays (content settling once, a duotone band) | Slow, few | tenang, terpercaya, bersih |
| Sedang (default) | A particle form, a 3D element, or product UI in glass | Three plays | Reacts to the pointer and the scroll | modern, elegan, premium, ramah |
| Lantang | A dense scene with 3D, scroll scenes, tint shifts per chapter | Most sections play | Expressive, scrubbed by the scroll | futuristik, energik, bold |

The level is written in the direction with its reason, for a direction that chooses the cinematic layer. The level and the motion plan are separate choices: "scroll scenes" at lantang means sequences where the plan puts them, and a lantang direction may still be `opening` or `episodes`. One or two sections stay quiet at every level, so the page keeps its rhythm.

## Color: two strategies, neutral ink in both

Ferdi (2026-11-14, taste profile S-33): "Saya tidak ingin sebuah desain terlihat seperti dark theme yang dipaksakan mengikuti satu warna utama", and white text "lebih nyaman dilihat daripada memaksakan treatment warna hijau pada seluruh elemen". The question is "bagaimana warna utama sebuah theme bisa tetap terasa tanpa harus selalu menggunakan warna tersebut secara dominan pada teks atau background". RP4 painted its ground, its surfaces, and its text in one green.

A direction declares one of two strategies, per page or per section (ADR-0055):

| Strategy | Ground | Ink | Hue | Evidence |
| --- | --- | --- | --- | --- |
| `neutral` | Near-white or near-black, with a hint of the hue at most; surfaces follow the ground | White or neutral | Light and atmosphere, particles, material, media, the main action | GetLayers Relay: a neutral black ground, a white headline, the brand hue only in a stream of light and the main action |
| `field` | A saturated or photographic color field (a deep red with a radial light, a sky photo, a cyan fluid gradient); surfaces are glass or neutral over it | White or neutral | One accent from another hue for the action and the rim light (yellow on red) | IMG_4983 (`reference-images/design-reference/IMG_4983.md`); Ferdi's taste as long as the ink stays neutral, assumed until he confirms it (ADR-0055) |

Take the principle of each, never its colors.

- **Ink is white or neutral** (must, S-33, both strategies): body text, headings, and the navigation links.
- **The ground is declared** (must): `neutral`, near-white or near-black with a hint of the hue at most, or `field`, marked `data-ground="field"` on the page root or the section (measured from 0.36.0). What remains rejected in both: tinted text, and a ground tinted halfway that is neither neutral nor a field (RP4's green-black).
- **Contrast holds on a field** (must): 4.5:1 for text and 3:1 for the main action against what is behind it, measured over the busiest part of a photographic field.
- **The hue lives in** light and atmosphere, particles, the subject's material and its reflections, photos and media, and the main action with its outcome. A word or a small label in the hue is an accent; it is never the color of the text.
- **Measurable default** (layout check row `neutral-text`): body and heading text has an OKLCH chroma of at most about 0.03, measured on the chroma that holds most of the text by length, so one accent word does not count; section grounds stay low in chroma: a ground of OKLCH lightness 0.3 and above at most about 0.04, and a darker ground at most about 0.10 of its own lightness, because a near-black ground has little chroma by geometry (a green-black such as `#020c07` has chroma 0.023 but 0.16 of its lightness 0.14, and fails; a deep neutral such as `#0b0c0e` measures 0.03 and passes). `data-accent` marks an accent word or a deliberately colored band the row ignores. From 0.36.0 the row skips the ground chroma limit inside `data-ground="field"` and keeps the ink limit there; a brand whose identity is a colored ground (a client's red page, a named brand guide) declares the field instead of departing from the row.
- **Reading S-03 and L-04 again:** "one hue" and "a tonal palette" describe the light and the accents, not a tinted page (`taste-profile.md`, the paragraph after the firm table).

- Generated light, glows, particles, aurora, liquid, holographic sheens, and gradients take their hues from the palette: one dominant hue and at most two more that sit with it (analogous, or a pair the palette plans), with tints, shades, and neutrals (`rules/global/writing-and-visual-style.md`, visual 1). Holographic means a sheen with a white highlight, never a rainbow.
- A scene from a reference is re-colored to the project palette. Its own colors are not taste: the GetLayers frames switch between purple and blue (Ferdi, 2026-11-10).
- The UI over the scene (buttons, chips, the navigation pill, cards) never mixes hues; where hues meet, the scene stays out from behind the text.
- Photos and videos keep their own colors, or become a duotone in the hue when the page needs one color story.
- The accent marks the main action and the outcome (the bill-splitting pair: a navy page, hot pink only on the action, the full ring, and "All paid!"). It is the hue's strongest step, or the palette's accent when the base is a deep neutral such as navy.
- No gradient text (visual 1). A display word changes face or sits on a marker bar instead.

## Section plays

In a direction that chooses the cinematic layer, at least two content sections besides the hero carry part of it (default; the motion plan names which). A modern still direction gives its sections visual forms without plays. A play comes from the direction's composition moves (`references/patterns/visual-patterns.md`, Composition moves) and has a purpose in its section; a gradient panel marked as a play is filler and does not count (the 0.33.0 test page passed the check that way, and Ferdi rejected the result). The scene does not have to be 3D: an image composed in layers, a photo with a depth map, a video loop, or light can carry it (`references/frontend/asset-tools.md`, Media first). Every play has a compact and a still version (`creative-visuals.md`, "Fallbacks per motion tier"):

| Play | What happens | Compact or still |
| --- | --- | --- |
| Window cards | Bento cards show the same scene through their shapes | One still image clipped per card |
| 3D or fan carousel | Cards on a reflective floor spun by a drag with inertia, or a wheel of cards fanning across a hidden circle, with a counter | A horizontal list with scroll snap |
| Scroll rail | A row of cards moves sideways while the page scrolls | A swipe list |
| Stacking blocks | Each block rides up over the previous one | Plain blocks with a soft shadow |
| Settling content | The heading, the form, and the cards arrive one by one, once | No motion |
| Colossal wordmark | A giant word rises from the fold, cropped by the edge | The static wordmark |
| Light stream | One line of light runs the length of the page and links the sections | A static line |
| Duotone or video band | A full-width band of the product's world | The poster |
| Proof cards | The product's own notifications float around its UI and tell the outcome | Static cards |
| Chapter tint | The scene changes to another step of the hue per chapter | One tint per section |
| Pointer trail | Photos trail behind the pointer in a showcase section, behind the content | None |

Plays that are not cards (Ferdi, 2026-11-14, taste profile S-32). The plays above lean on cards; these give a section a form from its content (`visual-composition.md`, A visual form per section):

| Play | What happens | Compact or still | Mark |
| --- | --- | --- | --- |
| Scroll stack with a rail | A timeline rail on the far left fills as the reader scrolls; the explanation sits beside it, and each step's card or component arrives on a sticky stack | Compact: the rail beside short stacked steps. Still: rail fully drawn, every step shown | `scroll-stack` |
| Graph hub | The product at the center, its parts as nodes; links draw on and nodes light up as the section enters or the pointer moves over them | Compact: a smaller hub, links recomputed. Still: the full graph | `graph` |
| Architecture sketch | A line drawing of the system draws on stroke by stroke with the scroll, labels arriving at their parts | Compact: the same sketch, fewer labels. Still: the finished sketch | `sketch` |
| Exploded object | The subject's parts separate along one axis as the reader scrolls, each with its label, then assemble again | Compact: fewer parts, a shorter range. Still: the exploded frame | `exploded` |
| Particle re-form | The stage's particles leave the previous form and gather into this section's subject | Compact: fewer particles. Still: the end form | `reform` |
| Pinned scrub scene | The section pins and one scene plays its states across the scroll (a frame sequence, a camera move, a morph) | Compact: a shorter pin or a short sequence. Still: the final frame | `scrub` |
| Annotated object | One object, large and posed, with labels fixed to its parts and lines to them | Compact: the same figure scaled as one, centered. Still: the figure with labels | `annotated` |

The plays are raw material, not a menu to tick: combine them, change them, or invent one and describe it in the section spec. Two card plays in neighbouring sections (window cards, a carousel, a rail, stacking blocks, proof cards) are the monotone Ferdi rejected ("terasa monoton dan terlalu template").

## Type and text

- A sans display headline with mixed weights (a heavy line and a light one, or one word in another weight or width), or one word on a marker bar. A serif italic line or word only when the brief or the brand asks for an editorial or luxury voice, with the reason in the direction (taste profile S-34, `typography.md`). At most two families (visual 8).
- Giant spaced letters or a colossal wordmark as decoration: `aria-hidden`, with the real text in the DOM.
- **Spaced wordmark across a scene** (the Showcase layout; contoh): one word of four to six letters in a sans at a light or regular weight, tracked about 1 em apart (the trailing space cancelled so it centers optically). Cap height about 19% of the inset's height, the word spanning about 80% of its width, centered on the scene. The fill is a solid neutral ink at 50 to 70% opacity (pale grey on a dark scene, near-black on a light one), never a gradient. It sits between the scene and the UI, so a bright part of the scene may pass over a letter (inferred). Phone: the same tracking in em, at a size that keeps the word on one line (about the inset's width divided by seven for four letters).
- **One word on a marker bar** (the Stackside frame; contoh): the word in italic or a heavier weight, and behind its lower part a solid bar of the accent, about half the font size tall, from just above the baseline to below the descenders, running about 0.15 em past the word at both ends, fully rounded, tilted 0 to 1.5 degrees. The word's ink stays neutral and passes 4.5:1 over the bar (choose the bar's lightness for it). The bar draws on from the left once, after the headline settles (inferred: 600 ms, ease-out); the still shows it drawn. One per page.
- Edge captions: short uppercase lines along the sides of the hero, inside it, never on the boundary with the next section (visual 12), at 4.5:1 on their real background.
- Small mono labels for a true status ("open beta").
- **Mono voice for what the machine says** (the Relay frame): status words, node sub-labels, log lines, and the promise line ("free for 14 days / no card") in a monospace at about 11 px and 55 to 70% ink; the brand voice stays in the sans. The mono family counts as the second family (visual 8), so a headline in a page with a mono voice changes weight or italic inside its sans and adds no serif (the reference uses three faces).
- **Initials tiles for integrations:** in place of third-party logos, a rounded-square tile of about 40 to 48 px (radius 10 to 12 px, a glass or tinted surface, a 1 px border) holding two letters in mono at 11 px, the lowercase name under it in mono at 55% ink, 16 to 24 px between tiles, under a mono row label ("connects").
- **Lagged ring cursor:** a ring of 20 to 28 px with a 1.5 px stroke in the one accent, easing toward the pointer by about 0.15 per frame, beside the system cursor and never replacing it, growing to about 40 px over links and buttons. Only under `(hover: hover) and (pointer: fine)`; `aria-hidden`, `pointer-events: none`, moved with `transform` in the page's one frame loop; absent under reduced motion.
- A proof row with thin dividers: three short facts, all true (`skills/build-landing-page/SKILL.md`, step 5).

## Glass and material

- Glass (the `glassmorphism` and `liquid-glass` recipes) floats over the scene: the navigation pill, a product window, proof cards. Never glass on glass. Text on glass keeps 4.5:1 over the busiest part of the scene behind it; raise the opacity until it does.
- **Lit glass on the controls over a scene** (taste profile S-38, firm). Ferdi (2026-11-14): "mengapa tidak memanfaatkan recipe Liquid Glass? ... pencahayaan warna pada sisi kiri atas dan kanan bawah". The navigation, a secondary button, and chips that sit over the scene take the liquid glass material in any base recipe: the `glass` class (`design-system/styles/liquid-glass.css`, it works in every style) gives the sheen along `--glass-angle` (135 degrees at rest: lit at the top left, shaded at the bottom right), the rim, the edge, and the backdrop blur; `<LiquidGlassSurface>` from `@workbench/ui-react/glass` adds the rim that follows the pointer and, in Chromium, refraction, for one or two prominent pieces. The alternative is a plain backdrop blur with a hairline, the GetLayers way. The main action stays solid in the brand hue (Color, above).
- One material for the surfaces of the page (glass, clay, or flat), from the direction; the lit glass of the controls over the scene is not a second surface material.
- **Glass stat card over a scene** (the New Era frame; contoh sizes). One card of about 28% of the frame width and 28% of its height, radius about 14 px, padding about 32 px, a 1 px low-contrast border, the `glass` class. Three lines with a gap of about one figure height between them: an eyebrow (uppercase, letter-spaced, about 11 px, 60% ink), a figure (about 48 px, regular weight, tabular figures, about four times the eyebrow), and a caption of two lines (about 13 px, 65% ink). The figure is solid, in the neutral ink or in the one accent when it is the outcome; the reference fills it with a gradient, which visual 1 forbids. The card sits on an empty third of the frame and the subject passes behind at most its outer 15%, never behind the caption (the reference lets a strand cross the caption and the words lose contrast); where it must, move the card or raise its opacity until 4.5:1 holds. One card per hero, with a true figure. Phone: full width less the gutters, under the subject. Reduced motion: it appears without a move.

## Motion

- The scene may move slowly and continuously: it is the page's subject, so its motion is the signature motion. It reacts to the pointer or the scroll, pauses off screen and in hidden tabs, drops to the compact version on phones and slow devices, and shows its still frame under reduced motion, within the budgets of `creative-visuals.md`. It is the page's main ambient loop (`references/frontend/motion.md`, Ambient loops): marked `data-cinematic="scene"`, started before it scrolls into view, resumed where it stopped. Other ambient loops on the page (a drifting tint, a marquee of logos) follow the same rules and stay quieter than the scene: one dominant loop per screen.
- Every play and every other motion runs once per trigger: entry, hover, a drag, the scroll.
- A 3D object is presented in a composed pose (taste profile S-26), moves on a trigger, and between triggers may float slowly (`motion.md`, Hero motion language); a model turning 360 degrees on its own is not a play (taste profile S-22).
- Text never moves while it is read.

## Sequences

The scene does not have to stay in the hero. When the direction's motion plan puts a cinematic sequence at some boundaries (`motion.md`, Motion plan: `opening`, `transform`, `mixed`, `late`, `episodes`, `full`), a stage carries the cast across those sections, the boundaries inside the sequence are handoffs, and the subject may change into another (taste profile S-31, S-45). A plan of `none` has no sequence, and its boundaries are designed cuts. The direction names its plan, and for each sequence its cast, start, end, and segments; the motion spec holds the page score and the segmented timeline. How to design and build one, the segments, the scroll lock, the handoff catalog, the tiers, and the `data-journey` and `data-segment` marks: `references/frontend/scroll-journey.md`.

## Where it enters the reasoning chain

The chain of `references/frontend/design-intelligence.md` places it:

- step 1, style words: the theme and the intensity;
- step 3, main block in layers: the layout family is the composition (layer 1), the scene is the stage (layer 3);
- step 5, signature touch: the scene's motion and one section play, with the fit test;
- step 6, self-critique: the layout check measures the contract below, and the rubric scores it (item 3, Page signature).

## Contract the layout check measures

Marks: `data-page="landing"` on `body` or the page root; `data-cinematic="scene"` on the scene layer inside the hero; `data-cinematic="<play>"` on the element of each section play (`window`, `carousel`, `rail`, `stack`, `settle`, `wordmark`, `stream`, `band`, `proof`, `tint`, `trail`, and the plays that are not cards: `scroll-stack`, `graph`, `sketch`, `exploded`, `reform`, `scrub`, `annotated`).

From 0.36.0 these rows follow the plan the page declares (`data-motion-plan` on the page root, `data-motion-mode` per section): they measure a page or a section that chooses the cinematic layer, and a modern still page is measured by its hero, its visual forms, and its color strategy instead. On a page that chooses the layer, `skills/visual-qa/scripts/check-layout.mjs` fails it when:
- the hero has no scene;
- the scene covers less than 30% of the hero;
- the scene holds no canvas, video, image, SVG, or background image (a mark on an empty box);
- the scene's canvas draws nothing over its still frame (`cinematic-scene-drawn`): a model clipped by the camera, framed out, or never loaded;
- the scene's loop keeps running off screen, is seen starting, or moves under reduced motion (`motion.md`, Ambient loops);
- a section of mode `sequence` holds no cinematic element, `data-journey-step`, or `data-segment`; a page that declares no motion plan fails instead when fewer than two content sections besides the hero hold a cinematic element.

The results cap rubric item `signature` (`references/frontend/quality-rubric.md`).

## Assets

The scene's assets follow `references/frontend/asset-tools.md`: code first (CSS, SVG, canvas, shaders), a FreeCAD model for a hard-surface 3D element, a locally generated image for photos and textures, a cloud generator when local generation cannot make it, and an asset request to Ferdi last.

## Not here

- App screens, dashboards, forms, and documentation hold ambient loops only outside the work area: the opening banner, an empty state, the login page (`motion.md`, Ambient loops). A dashboard follows `references/frontend/dashboard-signature.md`; its opening banner may borrow the light of the brand's scene, nothing more.

## Common mistakes

- A plain hero on a flat background because the brief had no design words. A modern still hero is not plain: it has a finished plate, a subject, and a unify step.
- For the model `sections`, every direction at the gate cinematic when Ferdi did not ask for a cinematic page (ADR-0054, ADR-0063 K4).
- A sequence on every page because the motion stack is installed (S-50).
- Dark by default: "modern" can be light.
- A rainbow scene copied from a reference.
- A dark page forced into one hue: the ground, the cards, and the text all tinted green (RP4, S-33).
- A scene that competes with the headline: busy and high in contrast right behind the text.
- Every section loud, with no quiet section in between.
- A canvas as the LCP element, or a scene with no still frame.
- A scene that keeps running off screen or in a hidden tab.
- Invented figures in the proof row.
