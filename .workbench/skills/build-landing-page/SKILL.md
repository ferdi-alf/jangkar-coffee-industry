---
name: build-landing-page
type: skill
scope: global
version: 0.10.0
status: draft
description: Use when a project needs a landing or marketing page; turns the product, audience, and goal into a message, main sections planned from the content that can be shown (usually four to five or more), and a navigation that reaches each of them, picks a page pattern (company profile, SaaS, education, e-commerce), visual style, and treatments, designs every landing page through creative mode, whose direction chooses the look (the cinematic layer, or the equal family modern still) and a motion plan (a page pattern and a still, regular, interactive, or sequence mode per section; a cinematic sequence is a choice, never the default, ADR-0054), gives every section its own visual form from its content instead of a default card grid, takes pieces from the ui-react landing components, and checks responsiveness, accessibility, and performance before a guided review.
depends_on: [brief, questions-for-client, gsap, threejs, motion-design, anatomy, minimalism, glassmorphism, claymorphism, neumorphism, liquid-glass, soft-bento, writing-and-visual-style, motion, composition, design-composition, creative-mode, cinematic-layer, scroll-journey, visual-composition, visual-patterns, visual-qa, copywriting]
components: [landing]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "A weaker model using this skill produces a page whose section order follows the chosen pattern with main sections planned from the content, whose navigation reaches every main section (one page) or every page, with a designed hero, a visual form per section, and the motion plan of the chosen direction declared and built (checked by check-layout.mjs for the plan the page declares), no label on the edge between the hero and the next section, one h1 and no skipped heading levels, only treatments the recipe allows, and a passed quality checklist"
---

# Build landing page

Builds a public page whose job is one conversion: contact, sign-up, enrollment, or purchase. Structure follows the business goal, not a fixed template. Copy comes from the client or is marked as a draft.

## Paths

- `input.md` and `docs/...` belong to the project you are working in.
- `templates/...`, `rules/...`, `design-system/...`, and any `references/...` path not found in this skill's folder are workbench files. Find them in the workbench root when you work inside the workbench, at `${CLAUDE_PLUGIN_ROOT}/...` when this skill runs from the `workbench` plugin, or under `.workbench/...` in a project prepared with `sync-to-project`.
- `references/...` paths that exist inside this skill's folder are read from there first.

## When to use

- The brief scope includes "Landing page: ya", or Ferdi asks for a landing, company profile, product, or enrollment page.
- An existing landing page needs a redesign around a new goal.

Not for app screens behind login (use the feature loop) or for long-form content sites (blog, documentation).

## Inputs

- `docs/00-brief.md` (product, audience, goal, design direction) and `docs/questions-for-client.md`.
- The design direction decisions: style, treatments, primary color, radius, dark mode. If they are not decided, propose them in step 3 and ask.
- Real content from the client: services, prices, programs, testimonials, photos, contact details.
- `references/patterns/<type>.md` for the product type and `references/quality-checklist.md`.

## Steps

1. **Product, audience, goal.** Write one line each:
   - who visits;
   - what they need to believe;
   - the single primary action (WhatsApp consultation, free trial, enrollment).

   A page with two primary actions converts worse; secondary actions stay visually secondary.
2. **Message, section order, and navigation.** Pick the pattern from `references/patterns/` (company profile, SaaS, education, e-commerce). Start from its section order, then cut or reorder by the goal. Write the h1 (the promise in the visitor's words) and one line per section. Every section must answer a visitor question; drop sections that answer none.
   - On the `sections` page model (`references/frontend/composition.md`, Page models), a landing page has at least four, better five, content sections besides the hero, the navbar, and the footer (Ferdi, RP2 and RP3). A closing call-to-action or contact band and a decorative band never count; neither does a thin section (shorter than about half a screen). An FAQ counts when it is a large full-width section of this page, not when it lives on its own page. When the content is short, find more from the product (materials, sizes, how to order, reviews, lookbook) instead of shrinking the page; the layout check counts them (`skills/visual-qa/scripts/check-layout.mjs`). A `stage`, `journey`, or `editorial` page follows its model instead of these counts.
   - A section may hold little content when its visual carries it (taste profile S-32): a statement over a full-screen scene, or one annotated object with three labels, counts as a main section when it answers a visitor question and fills the screen. The half-screen minimum above still holds.
   - On a multi-page site the home page shows a short version of each important page, with a link to the full page: an about section with a few lines (the about page itself is long), three projects and a link to the portfolio. The home page stays complete without repeating the other pages.
   - When Ferdi asks for more, add sections that answer a visitor question from the content, never filler that repeats the hero's effect.
   - A decorative band (ribbon, marquee, label strip, divider) never counts as a section, and no label, ribbon, or marquee sits on the edge between the hero and the next section (`rules/global/writing-and-visual-style.md`, visual 12).
   - Navigation (Ferdi, Evaluasi Real Project #2):
     - **destinations (Must, taste profile S-54, ADR-0057):** every control in the header has its own destination or function; the logo going home is the only exception. The header action never repeats a header link: it does something the links do not (book, start a trial, contact, resume where the visitor left off), or the header has no action and the main link carries the emphasis. The hero may repeat the header action when the visitor's flow needs it, with the reason written in the CTA inventory. The same call to action is not repeated across sections without a reason from the flow. Every label matches where it lands: a link that promises a comparison opens the comparison (a deep link to its tab or anchor), not the top of a page. The direction records all of this in its CTA inventory (`templates/design-direction.md`);
     - one-page site: the header links every main section except the footer, in page order, and the logo goes back to the top;
     - multi-page site: the header links the pages, and each page reaches its own sections inside it;
     - the phone menu holds the same links, and on a one-page site the active link follows the scroll;
     - the phone menu is designed, never a plain box of text links and never the same pattern by habit (taste profile S-39): the direction names its pattern from `references/patterns/visual-patterns.md` (Navigation patterns: sheet, overlay, bottom sheet, dock, drawer, expanding pill, segmented index, or its own) together with the closed bar (pill, pill with a word, logo and a floating button, a bar that steps aside, bottom bar, a bar that carries the journey, corners, or its own), the menu root declares the pattern with `data-nav-pattern` and the header declares the bar with `data-nav-bar`, and the main action stays reachable from them. An icon per link belongs to the sheet pattern only;
     - a language switch shows a flag with each language code at every width (the `flag-emoji` class of the design system, `design-system/fonts/README.md`).
3. **Style and treatments.** Pick one recipe from `design-system/styles/` using the pattern's recommendation and the design direction. Pick at most two treatments the recipe lists in its `treatments` frontmatter (`design-system/compatibility.md`).
   - A style or treatment the client did not choose is a proposal: put it in the questions file with a default.
4. **Scope "hanya landing page".** When Ferdi says the work is only a landing page, ask nothing about how future features work (checkout, editors, accounts). Buttons keep their final labels ("Mulai desain"), with no "segera hadir" badge; where a button leads later is written as a gate note in `docs/questions-for-client.md` for the next stage, not asked now.
5. **Copy and content gaps.** Write the copy deck with `skills/copywriting/SKILL.md` before building: the message house, the voice, three hero headline options, and the copy of every section, tested for clarity. Then list what is missing (prices, real testimonials, photos, license numbers) and add each as a question with a proposed default. Never invent:
   - testimonials, client logos, statistics, or certifications;
   - in examples, mark placeholder content "Contoh".
6. **Design of the sections.** Every landing page is designed (must): a designed hero, a visual form per section, and Ferdi's taste entries, whether or not the brief has design words. So every landing page goes through `skills/creative-mode/SKILL.md` (creative mode), which decides the design direction and the pattern of every section and page. The direction chooses its look and its motion (ADR-0054): the cinematic layer (`references/frontend/cinematic-layer.md`: a scene, glass and light, section plays, at the intensity the style words set) or the equal family modern still (plate, subject, type, unify), and a motion plan (`references/frontend/motion.md`, Motion plan) with a page pattern and a mode per section. Ferdi: "cinematic scroll merupakan salah satu pendekatan motion design, bukan default untuk seluruh website". The section list of step 2, the navigation, and the copy stay as planned here.
   - When Ferdi or the client turns motion off ("polos", "tanpa animasi", a brand guide), the motion plan is `none` with still sections, and the hero and the one or two identity sections may go through `skills/design-composition/SKILL.md`; the hero still gets a designed still composition (a plate with a subject, a gradient light, a duotone photo, an SVG form).
   - Every section gets its own visual form from its content (`references/frontend/visual-composition.md`, A visual form per section; taste profile S-32), written with its `data-form` mark in the section spec. "The hero and two or three plays are loud, the rest calm" is no longer the page model (ADR-0051): rhythm stays, through density, alignment, surface, and a calmer chapter before a loud one, but no section is a default stack of cards. A card grid is the form of at most one content section in three and never of two neighbours, unless the spec gives the reason.
   - Every section spec names its motion mode (`still`, `regular`, `interactive`, `sequence`; `templates/section-spec.md`, Mode gerak). Where the motion plan puts a cinematic sequence, those sections are its chapters, joined by handoffs, with the page score and the segmented timeline in the motion spec (`references/frontend/scroll-journey.md`, S-31, S-43, S-44). The other sections are designed cuts.
   - Open the skill the need names, with the approved motion stack (ADR-0053; creative-mode, steps 3 and 4): a sequence with its segments or a timeline, `skills/gsap/SKILL.md`; real 3D or a camera rig, `skills/threejs/SKILL.md`; the choreography planned before building, `skills/motion-design/SKILL.md`; a section that explains a mechanism as a crafted object, `skills/anatomy/SKILL.md`. "It needs a dependency" is no reason to write an effect by hand.
   - Sections that show cards use different anatomies when their content differs (`references/patterns/visual-patterns.md`), and no card is numbered.
   - The phone is the same design, adapted (`rules/global/writing-and-visual-style.md`, visual 15; `references/frontend/responsive-art-direction.md`): every section's phone map gives each piece its placement with a reason, nothing is dropped to make room, and `hide` comes last with its `data-mobile-reason`.
7. **Components.** The ui-react `landing` components (`SiteHeader`, `Hero`, `FeatureGrid`, `Steps`, `Stats`, `LogoCloud`, `Testimonials`, `Pricing`, `Faq`, `CtaBanner`, `SiteFooter`, `Portfolio`, `Team`, `Contact`, `ProgramList`, `Schedule`) are a code source for the pieces of a section (a header, an FAQ list, a pricing table, a footer), not the layout of a section. The section's form comes from step 6 and its spec: a `FeatureGrid` where the spec says graph hub is the RP4 mistake. A section whose form no component has is built in the project with `Section` and the `surface` utilities, so it still follows the style. A reusable one is proposed for the workbench backlog.
8. **Implement.**
   - Wrap the page in the `page` utility; set `data-style` and `data-treatment` on the root.
   - The hero gets the only h1. Pass the LCP photo through `Hero image` (eager, `fetchpriority="high"`, explicit size).
   - Other images go through `LandingImg` (lazy, explicit size).
   - Profile A: an Inertia page with `<Head>` title and meta description.
   - Profiles B/C: a Next.js server component with `metadata`.
9. **Check** every item of `references/quality-checklist.md`, and run the layout check of `skills/visual-qa/SKILL.md` (step 2); mark the page with its `data-check` attributes, `data-page="landing"`, the motion plan (`data-motion-plan` on the page root and `data-motion-mode` per section, measured from 0.36.0; `motion.md`, Motion plan), and, where the direction chose them, the `data-cinematic` marks of the scene and the section plays (`cinematic-layer.md`, "Contract the layout check measures") and the `data-journey` and `data-segment` marks of a sequence (`scroll-journey.md`, Contract marks). Record both results.
10. Stop at the gate.

## Output

All text follows `rules/global/writing-and-visual-style.md`: no em dash, plain sentences, no emoji.

- The page in the project (`pages/` for profile A, `app/` for B/C) built from ui-react sections.
- `docs/features/NN-landing.md`, the feature spec of the page:
  - goal and primary action;
  - section order with the visitor question each answers;
  - recipe and treatments;
  - content sources, and the open questions about content;
  - the quality checklist results.
- `docs/design/copy.md`, the copy deck the page uses.
- `docs/design/before-after.md` (`templates/before-after.md`): what Ferdi gave, what the page became, and what the AI adjusted on its own.
- New questions in `docs/questions-for-client.md`.

## Gate

Stop and report to Ferdi with the guided approval of `skills/visual-qa/SKILL.md`, step 5 (screenshots, the AI's own critique, two or three options in plain words):
- the primary action;
- the section order;
- the style and treatments, with a reason;
- the composition direction of each signature section, its screenshots, and open asset requests;
- missing content and the questions asked;
- quality checklist results, with any item that failed and why.

Do not publish or connect forms to real recipients before Ferdi approves.

## Verification

- The section order matches the pattern or every change has a reason in the spec; the main sections come from the content (usually four or more), without counting the header, the footer, or any decorative band.
- The header links every main section (one page) or every page (multi-page), and the phone menu holds the same links.
- No label, ribbon, or marquee on the edge between the hero and the next section; no card carries a sequence number.
- Every piece of every main section has a phone placement with its reason, no core piece is hidden, and the build carries the `data-mobile` marks of the map.
- Every main section has a visual form with its `data-form` mark; a card grid holds at most one content section in three and never two neighbours, or the spec says why.
- The page declares the motion plan of the chosen direction, and the build follows it: a direction that chose the cinematic layer has a scene in the hero and a cinematic element in at least two other content sections, a sequence has its segmented timeline with every play segment's release, and a modern still page has its plate, subject, and unify step. The layout check passes the rows for the declared plan.
- One h1, no skipped heading levels, landmarks (`header`, `main`, `footer`), and every image with `alt`.
- Only treatments the recipe lists; at most two.
- No invented testimonials, logos, numbers, or certifications.
- Quality checklist complete.

## Common mistakes

- A plain hero on a flat background because the brief had no design words: every landing page is designed, cinematic or modern still (`references/frontend/cinematic-layer.md`).
- A cinematic sequence on every page, or one object carried from the first screen to the last, because the stack and the skills are there (taste profile S-45, S-46, S-50).
- Starting from a template and filling every section, instead of starting from the visitor's questions.
- Several equal CTAs ("Daftar", "Hubungi", "Unduh", "Coba") competing in the hero.
- Hero copy about the company ("Kami adalah…") instead of the visitor's outcome.
- Fake social proof or round numbers that the client did not confirm.
- Glass or clay over busy photos without raising surface opacity; text contrast fails where the checker cannot see.
- Embedding a map iframe or a video above the fold (LCP and privacy); link to the map instead.
- Letting the creative effect decide which sections exist: two main sections and a header with two links (Evaluasi Real Project #2, RP2-07 and RP2-08).
- Answering "section terlalu sedikit" with filler: a decorative ribbon, a "how it works" for an ordinary store, a section that replays the hero's effect.
- A label, ribbon, or marquee on the edge of the hero (RP2-10).
- Numbered cards, and one card anatomy for every section (RP2-09).
- Every section after the hero a card grid, mapped one to one onto `FeatureGrid`, `Steps`, and `Stats` (RP4: "Mengapa setiap section harus selalu diisi dengan grid card?").
- A loud hero and calm sections that each fade in on their own with no plan behind them (RP4). A boundary may be a designed cut or a handoff; the motion plan says which.
- Two header controls to one page, or a call to action whose label promises something its destination does not show (RP5).
