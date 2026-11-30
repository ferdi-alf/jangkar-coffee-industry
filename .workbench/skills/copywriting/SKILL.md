---
name: copywriting
type: skill
scope: global
version: 0.3.0
status: draft
description: Use when a page needs copy that sells or explains (landing hero, section headings, calls to action, product and category text, promos, persuasive empty states) - builds a message house from the brief, sets the brand voice, writes three hero headline options and a copy deck per section, and tests every line for clarity to someone who is not a designer, for truth, and for natural Indonesian before the page is built.
depends_on: [writing-and-visual-style, brief, copy-deck, ux-laws]
stacks: []
verification: "A stranger reading the hero copy says within 5 seconds what is offered, for whom, and what to do; no line describes the page itself, uses a UI instruction as a headline, needs context to get a joke, or promises a feature that is not live"
---

# Copywriting

Words decide whether a good-looking page sells. Evaluasi Real Project #2 shipped a strong-looking page whose copy confused its readers:
- UI instructions as the product line ("Putar, pilih warna, lalu lihat koleksinya");
- text about the page's own animation ("Bahan yang tadi melayang di sekitar jaket, sekarang diam sebentar.");
- puns that need context ("Bagian ini masih kami jahit.").

This skill writes copy from the buyer's questions and tests it before any section is built. Style rules (no em dash, no hype words, no emoji, no meta-copy) stay in `rules/global/writing-and-visual-style.md`.

## Paths

Inside a synced project the workbench files are under `.workbench/`; inside the workbench they are at the root; from the `workbench` plugin at `${CLAUDE_PLUGIN_ROOT}/`.

## When to use

- A landing or marketing page, from `skills/build-landing-page/SKILL.md` (step 5) or creative mode, before the sections are built.
- The previews of design directions (`skills/design-direction/SKILL.md`, step 5), which need draft copy instead of lorem ipsum.
- Product, category, promo, onboarding, and persuasive empty-state text in an app.

Not for system messages and form labels; those follow the writing rule and `references/frontend/ui-behavior.md`.

## Inputs

- `docs/00-brief.md` and `docs/01-prd.md`: product, audience, goal, the features that are live now and the ones that come later.
- The section plan from the page pattern (`skills/build-landing-page/references/patterns/`), with the visitor question of each section.
- The brand character in three words, and the language of the page (Indonesian by default).
- Real content from the client: product names, prices, policies, reviews. Missing content is marked "Contoh" and asked (`skills/build-landing-page/SKILL.md`, step 5).

## Steps

1. **Message house.** Write before any headline:
   - the promise: the outcome the buyer gets, in the buyer's words, not the company's;
   - three reasons to believe it, each concrete (material, price, delivery, size help);
   - the proof the client can back (real reviews, a return policy, a guarantee), never invented;
   - the one action.
2. **Voice.** From the three character words, write three "kami terdengar" and three "kami tidak pernah terdengar" lines, each with an example. Pick "kamu" or "Anda" from the audience and keep it on every surface. Casual is fine; slang that ages fast or shuts readers out is not.
3. **Hero options.** Write three headlines from different angles: the outcome, the product, and the problem it removes. Each one has:
   - at most eight words;
   - a line under it of at most 20 words, saying what is sold and for whom;
   - a call to action made of a verb and an object ("Lihat koleksi", "Belanja sekarang").

   Recommend one.
4. **Section copy.** Each section gets:
   - a heading that answers its visitor question;
   - at most two short sentences of body;
   - the action, when the section has one.

   Product and category text names concrete things (fabric, fit, size range, care) instead of adjectives. A feature that is not live yet is never described as if it works. On a landing-only scope, buttons keep their final labels and carry no "segera hadir" badge; the state of the feature belongs in the gate notes, not on the page (Ferdi, RP3).
5. **Test every line**, and rewrite what fails:
   - five-second test: a stranger knows what is offered, for whom, and what to do;
   - it still makes sense without seeing the animation or the layout;
   - no meta-copy: the copy never talks about the page itself or its effects;
   - no UI instruction as a headline or a product line ("Putar, pilih warna"); instructions belong on the controls;
   - no wordplay that needs context, no slogan that needs explaining;
   - true today: no promise of a feature that is not live, no invented number, review, or award;
   - natural Indonesian: written, not translated; sentence case; an everyday Indonesian word before an English one, unless the audience uses the English term;
   - no jargon the buyer does not use (3D render, WebGL, interaksi) unless the audience is technical;
   - read aloud: one breath per sentence, nothing to stumble on.
6. **Write the copy deck** `docs/design/copy.md` from `templates/copy-deck.md`. It holds:
   - the message house and the voice;
   - the three hero options with the recommendation;
   - per section the heading, body, action, and image alt text, with "Contoh" on placeholder content;
   - the test results.

## Output

`docs/design/copy.md`, and questions for missing content in `docs/questions-for-client.md`.

## Gate

The hero headline goes to Ferdi as three options with the recommendation, in the same message as the design or section gate it belongs to; Ferdi picks or rewrites. The rest of the deck is reviewed on the built page, in the guided approval of `skills/visual-qa/SKILL.md`.

## Verification

- Every line of the deck passes the tests of step 5, and the deck records which lines are "Contoh".
- The page uses the deck's text; no visible line on the page is missing from the deck.

## Common mistakes

Before and after, from the patterns of Evaluasi Real Project #2. The "after" lines are contoh for a fictional store.

| Before | Problem | After |
| --- | --- | --- |
| "Jaket bomber twill. Putar, pilih warna, lalu lihat koleksinya." | A UI instruction as the product line | "Jaket bomber twill yang tetap rapi dipakai seharian." |
| "Bahan yang tadi melayang di sekitar jaket, sekarang diam sebentar." | Meta-copy about the page's animation | "Twill katun tebal, jahitan ganda di bahu." |
| "Bagian ini masih kami jahit." | A pun that needs context | "Segera hadir: checkout langsung dari halaman produk." |
| "pakai dulu, baru beli." | A promise the store cannot keep | "Pakaian harian yang nyaman dan rapi." |

- Writing copy from the design idea (what the hero does) instead of the buyer's questions.
- Headlines about the company ("Kami adalah ...") instead of the buyer's outcome.
- Adjectives without facts ("premium", "berkualitas") where one concrete detail would convince.
- Persuasion that is not true: social proof, anchoring, defaults, and scarcity only with real facts, and never a dark pattern (`references/frontend/ux-laws.md`).
- Mixing "kamu" and "Anda" on one page.
- Lorem ipsum in previews: the copy is part of the design decision.
