---
name: design-intelligence
type: reference
scope: global
version: 0.15.0
status: draft
description: How the AI decides a design for a product instead of applying a preset - the product's purpose first, references read as design DNA and used at a chosen distance, the decision dimensions, recipes as reusable knowledge, the defaults per page type (a designed landing page whose direction chooses the cinematic layer or modern still and a motion plan, the dashboard signature), patterns per page, a reason for every component and effect, platform conventions, how proposals reach Ferdi, and the rubric v2 that defines a good result.
depends_on: [visual-composition, visual-assets, ui-resources, motion, writing-and-visual-style, data-display, dashboard-composition, ux-laws, thinking-tools, polish-pass, quality-rubric, cinematic-layer, dashboard-signature]
stacks: []
verification: "Given a short request such as 'buat aplikasi appointment kesehatan yang modern', the AI writes the purpose lines, a product analysis, two directions (three only when Ferdi asks) that differ in art direction with reasons, and a component mapping with a reason for every component, before the full build; the built result scores at least 4 on every item of the quality rubric and approaches the quality of the reference it was benchmarked against"
---

# Design intelligence

| Level | Holds | Example |
| --- | --- | --- |
| Component library | Components | Card, sidebar, particle animation |
| Design system | Rules for putting components together consistently | Tokens, typography, layout, interaction |
| Design intelligence (the goal) | Choosing the design that fits a product, and explaining why | An answer to "why does this design fit this product?" |

A user does not need to know design terms, style names, or component names. "Aplikasi kesehatan yang bagus" or "dashboard sekolah yang bersih" is enough: the AI turns the request into a direction and an explicit spec. The AI has no taste of its own, so it works inside a system that directs, limits, and checks its choices. The long, specific prompt is the AI's work, not Ferdi's.

Keep four roles apart, each with its own place: knowledge (references, the pattern library `references/patterns/visual-patterns.md`, the component registry `design-system/registry.yaml`), decisions (`skills/design-direction/SKILL.md`), implementation (UI tasks that read `docs/design/`), and evaluation (`skills/visual-qa/SKILL.md` and the `visual-reviewer` agent). No single agent holds all the knowledge and takes every decision.

## Purpose first

Before opening any reference, write three lines from the brief:

1. What the visitor must understand: what the product is, for whom, and why it matters to them.
2. The one action the page or screen asks for.
3. The one visual idea, taken from the product and its use (the garment itself, the route of a parcel, the calm of a clinic), never from a reference.

To find the real purpose, ladder the request: ask "why" until the business goal appears, then "how" down to the sections (abstraction laddering, `references/method/thinking-tools.md`). Every later decision answers to these lines: a direction, a section, or an asset that serves none of them is dropped. "Setara referensi", "seperti template X", or "desain yang kuat" is never a purpose (Evaluasi Real Project #2, RP2-03 and RP2-04).

## Reading a design: design DNA

Ask "which design decisions make this interface look like this?", never only "which style is it?". A label such as "dark minimalism" loses what made the reference good. Analyze every reference on these dimensions:

1. Visual identity and personality.
2. Overall composition (asymmetric, split, centered focal point, layered, editorial, product-centered).
3. Layout architecture (sections, navigation, where information lives).
4. Information hierarchy.
5. Typography (families, sizes, weights, case, display versus body contrast).
6. Color distribution and contrast.
7. Surfaces and materials.
8. Component shapes and patterns.
9. Image direction and asset composition.
10. Interaction and motion.
11. Responsive adaptation.
12. Accessibility and usability.

Mark each finding as observed (visible in the image), inferred (likely, from conventions), or unknown. A static screenshot never proves an animation or an interaction. Separate the reusable patterns from the branding of the reference, and never copy unrelated elements: references are evidence, not templates. Several references can be combined by aspect (one for typography, one for card composition, one for navigation, one for the palette) into one coherent identity, not pasted together.

Contoh (a dark product showcase): composition, an asymmetric split with the product as the focal point, an information panel on the left, a product selector on the right, oversized vertical type behind; typography, heavy uppercase display against small supporting text; color, near-black background, white type, muted grey secondary, a restrained accent; behavior (inferred), the selector swaps the product image.

## Distance from a reference

A reference is evidence, not a target. Decide how much of it each direction takes:

| Distance | Takes from the reference | Builds itself |
| --- | --- | --- |
| Dekat | Its composition and at most one more aspect | Palette, typography, and decoration, from the product |
| Adaptasi | Two or three aspects (for example the mood, the type contrast, one technique) | Its own composition and layout |
| Lepas | Only the mood or one technique | Everything else, from the purpose lines and `references/patterns/visual-patterns.md` |

- Each direction states its distance from each reference, without a quota (`skills/design-direction/SKILL.md`, step 4). One reference never sets every direction.
- Each direction writes what it takes from each reference and what it does differently.
- Copy check: compare each direction with the reference on composition, layout, palette, typography, and surface. When more than two match, the direction is a copy; rework it before the gate.
- Mapping every element of a reference to an equivalent in the product is copying too, whatever the distance says: the fruit around a soda can does not become buttons and needles around a jacket. Supporting elements come from the product's own story, or are left out.
- Minor details of a reference (barely visible leaves, a badge in a corner) are not requirements.
- **Moves are techniques, not identity.** The composition moves of `references/patterns/visual-patterns.md` (type behind the subject, a subject breaking its stage, a diagonal split headline, corner information) may be used by any direction, whichever reference showed them first, and they do not count as the aspects a distance allows. Distance and the copy check are about identity: the reference's particular arrangement of all its parts, its palette, its type pairing, its subject and content, and its decoration. Ferdi, 2026-11-10: the references he collects are evidence of moves he wants to see used. And 2026-11-15: "referensi tersebut merupakan bahan pembelajaran, bukan template yang harus selalu digunakan" (taste profile S-50): a reference teaches a move, a technique, or a pipeline, and two projects must not come out the same because they learned from the same references, skills, and libraries.

## Deciding a design: dimensions

Composition, layout, and visual treatment are chosen independently, and one project may use different patterns per page (the library in `references/patterns/visual-patterns.md`) (a hero as an editorial product showcase, a listing as a structured grid, a detail page as a split layout, checkout as a minimal form).

| Dimension | Contoh values |
| --- | --- |
| Product archetype | Education, finance, events, health, e-commerce, company profile |
| Visual language | Minimal, editorial, playful, premium, brutalist, organic, Swiss, corporate, luxury |
| Composition | Asymmetric, split screen, centered focal point, layered, editorial, product-centered |
| Layout pattern | Sidebar dashboard, bento grid, magazine grid, product grid, feed, timeline, cards, bottom or tab navigation |
| Surface (visual treatment) | Solid, flat, soft, gradient, glass, clay, neumorphism, liquid glass, textured, high-contrast monochrome |
| Typography | Editorial, geometric, expressive, utilitarian |
| Decoration and background | Dots, grid, gradient mesh, noise, illustration, none |
| Image strategy | Photos, 3D illustration, flat illustration, product cut-outs, no images |
| Motion level | Static, subtle, expressive |

## Recipes are knowledge, not a catalog

A recipe in `design-system/styles/` fixes one surface and its tokens. It is reusable knowledge, not a list every project must pick from: a project may need a hybrid or a direction no recipe names yet. Never force a product into a preset.

| Recipe | Surface | Fits | Avoid |
| --- | --- | --- | --- |
| `minimalism` | Solid, flat | Dense data; minimal or editorial languages | Products that need warmth or play |
| `soft-bento` | Soft solid cards | Dashboards and apps with many blocks; bento or sidebar layouts | Long reading pages |
| `glassmorphism` | Frosted glass on a lit background | A hero, small surfaces over imagery | Dense tables and long forms |
| `liquid-glass` | Clear lens with a sheen and a lit rim | Headers, toolbars, highlight cards on separate regions | Glass on glass, tables, logs |
| `claymorphism` | Clay, rounded and puffy | Playful products, young learners, onboarding | Serious finance, dense admin data |
| `neumorphism` | Extruded soft surface | Small control panels with few elements | Contrast-critical text, many elements |

## From a short request to a spec: the design reasoning chain

A short request is enough, and so is a brief with only the product's purpose and functions and no design words at all, which is Ferdi's most common case. "Buatkan saya web landing modern futuristik dan elegan" carries three style words; "aplikasi janji temu klinik: pasien memesan jadwal, dokter melihat daftar pasien" carries none, and the chain still produces a direction with character. Never ask Ferdi to spell out colors, shapes, layout, or what "bagus" means. Ask only when a missing fact changes the product (what is sold, the one action).

Write the purpose lines and analyze the product (audience, platform and its conventions, functional complexity, information density, brand personality, main user journeys, references, technical limits).

Two defaults hold without a word from Ferdi: every landing page is designed (a designed hero, a visual form per section, the taste entries), and every dashboard carries the dashboard signature (`references/frontend/dashboard-signature.md`, 2026-11-09). On a landing page the chain decides the look for this product, the cinematic layer (`references/frontend/cinematic-layer.md`: a scene, glass, light, section plays, light or dark) or the equal family modern still, and the motion plan (`references/frontend/motion.md`, Motion plan): a cinematic sequence is a choice of a direction, never the default for every site (Ferdi, 2026-11-15; ADR-0054). Only Ferdi's or the client's explicit words turn the dashboard signature down.

When the page already exists (a redesign), take inventory before any direction: the colors of data series and categories, the fonts, the themes (light, dark, a toggle), the recipe and token system, every control of the shell (navigation items, selectors, toggles), and the main interaction of the page. Every direction keeps them unless Ferdi asks to change one; a direction that drops one names it as a change in the gate message. Evaluasi Real Project #2 found an AI that redesigned the catalog dashboard with invented series colors, other fonts, dark only, a shell without its selector and toggle, and a graph that could no longer be clicked.

Then every direction runs these steps in order:

0. **No style words? Derive them.** When the brief has no design words, or only vague ones ("bagus", "keren"), take three style words from the product analysis: the archetype, the audience, the purpose, and the setting of use. Start from "Starting words per archetype" below and adjust them to the product. Directions may use different word sets; that is one way they differ. At the gate the words appear in plain language ("tenang dan terpercaya"). "Netral dan aman" is never a style: a direction without one character that can be named fails rubric item `one-idea`. Serves rubric items `one-idea` and `signature`.
1. **Style words become decisions.** Translate each word with the table below, combine them, and write how conflicts were resolved ("futuristik" wants glow, "elegan" wants restraint: one soft glow behind the subject, nothing else). On a landing page the words also set the theme, the color strategy (neutral or field), the motion plan, and, for a cinematic direction, its intensity. Serves `color`, `typography`, `motion`.
2. **Structure.** On a landing page, the section list from the content and the navigation (`skills/build-landing-page/SKILL.md`, step 2). In an app, the navigation map per role and the main pages (`skills/design-direction/SKILL.md`, step 1). Serves `purpose` and `rhythm`.
3. **Main block in layers.** On a landing page this is the hero. In an app it is the main block of each main page: the opening and the bento of a dashboard (`references/frontend/dashboard-composition.md`, with the look of `dashboard-signature.md`), the list in its chosen display form (`references/frontend/data-display.md`), the main panel of a detail page (`references/frontend/detail-composition.md`). Each choice comes from the pattern library (`references/patterns/visual-patterns.md`):
   1. the composition (Hero compositions for a landing page, Page and section patterns for an app);
   2. the subject and its asset: what it shows, how large, cut-out or photo, how it is cropped, and the asset request when it must be made;
   3. the stage or background and its crop or clip treatment (Background and stage patterns, Cropping and clipping);
   4. typography and copy (`references/frontend/typography.md`, `skills/copywriting/SKILL.md`);
   5. the action and the supporting information.

   Serves `hierarchy`, `main-action`, `space`, `signature`, and `phone` (the phone version of every layer is designed here, not shrunk later).
4. **Polish.** The operations of `references/frontend/polish-pass.md`, applied at design time: anchor, main tool, grouping, one style per control, visible selected states, tonal surfaces, one radius scale, a softened promo, no duplicates, labels that say what happens, one icon family, separated floating actions, then background details, the main button, spacing, small cards, and corner information. Serves `polish` and `phone`.
5. **Signature touch.** Consider one technique from the Creative patterns of `visual-patterns.md` and `references/frontend/creative-visuals.md`, and test the fit:
   1. Does it come from the product's own story?
   2. Does it support the message instead of competing with the subject?
   3. Does it fit the style words?
   4. Does it fit the budgets, and does it have a still version?
   5. Does its motion run once per trigger (entry, hover, a change), or is it an ambient loop by `references/frontend/motion.md`, Ambient loops (marked, started before it shows, paused off screen, still under reduced motion, in the background)? A loop on a control or on content being read or worked on fails.

   In an app the touch is usually smaller: one illustration, one highlight card, one motion that explains a change. Any "no": drop it or change it until it passes. When it passes, make it belong: derive the effect from the subject itself (the same shape, the same palette, behind or around it, lower contrast, slower motion), so it reads as part of the composition and not as a layer stuck on top. A touch that adopts a creative technique brings that section under `skills/creative-mode/SKILL.md` (techniques, budgets, fallbacks).

   Motion signature: on every landing page, and wherever the style words ask for motion (futuristik, energik, playful, beranimasi, hidup), the direction names one signature motion (what moves, its trigger, its still version); without it rubric item `motion` stays at 3. Serves `one-idea`, `signature`, `motion`.
6. **Self-critique.** Run the layout check (`skills/visual-qa/scripts/check-layout.mjs`); list three ways the page fails a visitor (inversion) and look at it from the six perspectives of `references/method/thinking-tools.md`; check the UX laws that apply (`references/frontend/ux-laws.md`). Then score the result with the quality rubric of `references/frontend/quality-rubric.md` (evidence, both widths, the caps of the layout check) and fix what scores under 4 before the gate; `skills/visual-qa/scripts/rubric.mjs` refuses the gate otherwise. Serves every item, and `truth` and `requests` directly: check every number against its source, and every explicit request against the trace.

Write the trace in the direction record ("Jejak keputusan"): one line per step, including the touches that were rejected and why. Traces for practice are in `references/frontend/design-reasoning-examples.md`; their results are never reused. Heavy visual pages get `templates/section-spec.md` per section. Show the result to Ferdi at the level of initiative it needs (`PLAN.md`, "Prinsip inisiatif pintar"), then build.

### Style words

| Word | Typography | Color | Surface | Composition | Motion | Background |
| --- | --- | --- | --- | --- | --- | --- |
| Modern | Clean sans, strong size contrast, one display word in an italic or script cut | Light or dark: a neutral base with palette hues for light and gradients (one dominant), one accent | Glass over a scene, soft cards, large radii | Asymmetric, generous space, sections that play | Pointer and scroll reactions; on a landing page the cinematic layer at the sedang level | A scene (`references/frontend/cinematic-layer.md`), sculpted edges |
| Futuristik | Geometric or wide sans for display | Light or dark: a cool or luminous hue, one accent | Glass, lit edges, a holographic sheen | Layered depth, the subject floating | Expressive but slow (particles, light, 3D) | Particle or light scene, grid, perspective floor, spotlight |
| Elegan | Light or serif display, refined body | Few tones, low saturation | Quiet solid surfaces | Asymmetric editorial, a lot of empty space | Slow, few movements | Plain, offset color block, shadow play |
| Minimalis | One family, few weights | Monochrome or neutral with one accent | Flat | Few elements, one focal point | Static or subtle | None, or a faint grid |
| Premium, mewah | Serif or thin display, wide tracking on small labels | Near-black or warm neutral, a metallic or deep accent | Solid, fine borders | Product on a stage, centered or editorial | Slow reveals | Spotlight, carved stage, podium |
| Playful | Rounded or expressive display | Two or three bright tones from the palette | Clay or soft | Collage, tilted elements | Bouncy, short | Organic shapes, dot grid |
| Bold | Heavy display, very large | High contrast, one strong hue | Solid | Type behind the subject, oversized cropping | Confident, quick | Split tone, giant type |
| Hangat, natural | Humanist sans or soft serif | Earth tones | Textured (grain) | Photo-led, organic masks | Gentle | Grain, organic shape, shadow play |
| Teknis, bersih | Neutral sans, monospace for data | Cool neutral, one signal color | Flat, thin lines | Grid, aligned columns | Precise, small | Line grid, framed inset |
| Tenang, terpercaya | Calm sans, comfortable sizes | Soft cool or green tones, one confident primary | Soft solid cards | Clear hierarchy, one focus card per screen | Gentle, confirms actions | Plain, soft wash |
| Ramah, teratur | Rounded or humanist sans | Light base, one friendly primary | Soft, rounded | Grouped blocks, clear order | Short and helpful | Faint dot grid, tinted panels |
| Energik | Heavy or condensed display, used once | Strong hue with high contrast | Solid | Diagonals, oversized cropping | Quick, bold entrances | Split tone, diagonal cut |
| Kokoh, profesional | Sturdy sans, sentence case | Deep primary, neutral greys | Solid, crisp edges | Aligned grid, split rows | Minimal | Plain, framed inset |

Vague words carry no decision on their own; translate them like this:

| Word | Means |
| --- | --- |
| Bagus, keren | Passes the quality rubric; the style words come from the product (step 0); on a landing page, the cinematic layer at the level the product asks for |
| Eye catching, menarik | One strong focal point, a big contrast of scale, one signature touch, a background that is not flat |
| Beranimasi, hidup | A motion language per element (what moves, when, and why): one entrance as it appears, a response to hover and tap, and one signature motion from the signature touch; the full, compact, and still tiers of `references/frontend/motion.md`. Motion without a reason stays banned |
| Profesional | The words "kokoh, profesional" or "teknis, bersih", chosen by the product |

### Starting words per archetype

Starting points for step 0, never rules:

| Archetype | Starting words |
| --- | --- |
| Health, clinics | tenang, bersih, terpercaya |
| Finance | teknis, tenang, kokoh |
| Children's education | playful, hangat |
| Schools and LMS | bersih, ramah, teratur |
| Fashion | elegan, or bold |
| Events | bold, energik |
| B2B SaaS | bersih, teknis, modern |
| Service company profile | kokoh, profesional |
| Food and drink | hangat, natural |
| Property | premium, tenang |

The values are contoh starting points, never fixed sets; the purpose lines and the product win over the table.

## Every component has a reason

For every significant component decide its purpose, placement, relation to its neighbors, place in the hierarchy, information density, interaction, and responsive behavior. A component supports the purpose of its section; it is never chosen because it looks attractive. Decorative and animated components go into `docs/design/component-mapping.md` with the reason, the performance cost, and the fallback (`templates/component-mapping.md`). Components from React Bits, Magic UI, Aceternity, or Lightswind follow `references/frontend/ui-resources.md` (the sweep per slot, the license check, the review flags) and are adapted to the tokens, the recipe, and the ambient loop controller.

## Platforms

- Mobile app: platform conventions, touch targets of at least 44 pt (48 dp), bottom or tab navigation, safe areas, one hand reach (`references/mobile/`).
- Website: composition per viewport, responsive layout, content hierarchy, navigation, pointer and keyboard behavior.
- Never move a desktop web pattern onto a phone without checking that it fits.

## Working with Ferdi

- Creative direction is automatic: never ask Ferdi to pick a preset style when no preference was given.
- The AI still never chooses silently: it gives one main recommendation with one or two alternatives and their reasons, and a simple case needs only Ferdi's "oke". This gate stays even when the recommendation looks obvious (brief of Evaluasi Real Project #1).
- Ask only when missing information changes the product or the design materially.
- Ferdi's explicit words always win over the AI's proposal: a named style, a color, a shape, a layout he describes. A named style becomes the base and the AI fills the other dimensions.
- A reference image is evidence. It fixes only the aspects Ferdi names from it ("warnanya seperti ini", "layout-nya begini"). When he names none, each direction takes at most two or three aspects, at the distances above, and builds the rest from the purpose lines (Evaluasi Real Project #2, RP2-03).
- Proposals reach Ferdi in plain words with a running slice he can open on localhost (`skills/design-direction/SKILL.md`, steps 5 to 9). Color codes, font names, and technical terms stay in the files.

## Evaluating the result

A page is not done because it runs without errors; it must meet the intended visual and UX quality. Besides the checklist of `skills/visual-qa/SKILL.md`, judge the rendered page against its direction:

| Aspect | Question |
| --- | --- |
| Composition | Is the focal point where the direction put it, and is the page balanced? |
| Hierarchy | Does attention go to the main element first; is the type hierarchy clear? |
| Consistency | Are spacing and components consistent, and do all pages feel like one identity? |
| Readability | Is dense information still easy to read? |
| Motion and interaction | Does movement support the section; do controls behave as expected? |
| Performance | Do animations stay smooth on a phone? |
| Responsive | Does the composition hold on a small screen? |

### Hero calibration

Numbers the layout check uses (`skills/visual-qa/scripts/check-layout.mjs`), so a weaker model gets the same answer as a strong one:
- **Subject size:** 40 to 85% of the hero height. A subject that fills the hero, or is cut by its top edge, is too big or too high (RP3: the shirt). Within that range, size it to dominate: a little larger than a catalog shot (taste profile S-15 with S-26).
- **Subject pose:** posed, not forced upright: tilted along the diagonal of the composition, toward the headline, often in a three-quarter view (`references/patterns/visual-patterns.md`, Dynamic pose). Upright needs a reason in the section spec.
- **Subject position:** its vertical center between 35 and 72% of the hero height; a tilted product turns toward the headline, and moves toward the side opposite the text.
- **Reading group:** the headline, its lede, the facts, and the actions sit together as one block; a gap passes the check when it stays under the largest of 40 px, three times the smaller font, and half the larger one (`hero-text-group`, `references/frontend/visual-composition.md`, Reading group).
- **Headline and subject:** in a type-behind composition the headline runs long toward the subject and its end is covered by the subject; the overlap is real, and the subject is painted above the text.
- **A twin or particle effect** behind the subject is thinner than the subject at its edges (fewer, smaller points toward the outline), lower in contrast, and never busier than the subject.
- **The crop has its own field:** when the direction or Ferdi asks for an animated or textured background inside the crop, it is built (a soft particle field, a slow gradient light, a grid that reacts), with a still version. A crop that is only a flat color while the brief asked for more fails.
- **Phones keep the idea:** the crop stays sculpted with a margin from the screen edges and starts below the navbar, so the page ground shows around it; the subject sits behind or overlaps the text, with the details and polish of desktop, never a plain stack of text, button, then image.

### Explicit requests

List every explicit request from Ferdi's input in the trace ("Jejak keputusan") with where it was built. A request that was not built is named in the gate message with the reason. RP3 dropped the animated background Ferdi asked for inside the crop.

### Effects across containers

An effect that crosses the edge of its container does it on purpose: it is part of a designed overlap (`data-overlap`) and fades or is masked where it leaves, or it stays inside. An effect that leaks out with a hard edge fails, and so does moving it inside without its fade.

### No dead space

Every region carries something useful: a column next to a long FAQ holds a contact card, an illustration, or quick links; a short section gets a supporting image or detail. When the content is short, do not crowd it either: fewer elements that each have a purpose, sized by their role (one dominant thing per screen, the rest at reading size; `visual-composition.md`, Proportion and density).

### Quality rubric

"Bagus" is measured, not felt: the rubric v2 of `references/frontend/quality-rubric.md` scores fifteen items in four groups (Ide: purpose, one idea, page signature; Garapan: hierarchy, main action, color, typography, space, rhythm, polish; Pengalaman: copy, phone, motion; Kepercayaan: truth, explicit requests) from 1 to 5, against anchors taken from RP2, RP3, the catalog audit, the property pair, and the Luna dashboard. Every score has evidence and is given at 1440 and 390 px; a second scorer and the caps of the layout check can only lower it; `skills/visual-qa/scripts/rubric.mjs` refuses the gate while any item is under 4. Before the direction gate the same rubric judges the previews on the items marked "preview". The scorers record their model and effort.

A low score is fixed before asking Ferdi, unless the fix needs his decision (an asset he must make, missing content); then it is named in the guided approval of `skills/visual-qa/SKILL.md`, step 5 (Evaluasi Real Project #2, RP2-06). After three rounds the items still under 4 go to Ferdi with their evidence.

Benchmark for the design intelligence itself: a short request such as "Buat aplikasi appointment kesehatan yang modern" should produce composition, hierarchy, cards, typography, and navigation close to the quality of the healthcare reference in `reference-images/`, without Ferdi listing those details. Its partner is the before-after benchmark of `references/frontend/polish-pass.md`: from an input of the before quality (a functional brief, an imprecise prompt, a rough screen), the output has every applicable polish operation done, without Ferdi naming any.

## Creative mode

Every landing page follows `skills/creative-mode/SKILL.md`, because every landing page is designed; its direction chooses the cinematic layer or modern still (`references/frontend/cinematic-layer.md`) and a motion plan, and the path is the same either way. Creative mode decides the direction and the pattern of every section and page: a creative brief with two creative directions, three only when Ferdi asks (visual metaphor, mood, palette and color strategy, typography, hero concept, motion language and motion plan), built as running slices under the rules of `skills/design-direction/SKILL.md`, Ferdi's choice, technique research and component mapping, section and motion specs, implementation per section with fallbacks, then visual QA. Purpose first and the distance from a reference apply there as well. Techniques, budgets, and fallbacks are in `references/frontend/creative-visuals.md`.
