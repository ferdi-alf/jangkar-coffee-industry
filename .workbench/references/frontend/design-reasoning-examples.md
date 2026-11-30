---
name: design-reasoning-examples
type: reference
scope: global
version: 0.3.1
status: draft
description: Practice traces of the design reasoning chain - how a short request becomes a hero step by step, including a signature touch that is adopted and one that is rejected; for learning how to think, never a design to reuse.
depends_on: [design-intelligence, visual-patterns, creative-visuals]
stacks: []
verification: "A direction built after reading these traces follows the same steps but ends with its own composition and touch; no project ends with the composition, effect, or pairing of a trace"
---

# Design reasoning examples

These traces show how the design reasoning chain of `references/frontend/design-intelligence.md` runs, step by step. They teach how to think, not what to make. Their results are never reused: a project that ends with the same composition, the same effect, or the same pairing as a trace fails the copy check ("Distance from a reference"), even when it is the same kind of product. Take the questions each step asks, never its answers.

## Trace 1: a clothing store, the signature touch adopted

Source: Ferdi, 2026-11-03, written as the way he expects the AI to think. Request: a modern landing page for an online clothing store.

1. **Style words.** Modern and elegant: clean sans, large headline, neutral base, soft rounded containers in the spirit of soft-bento.
2. **Structure.** The store's name at the top left, the sections from the store's content, the navigation to each of them.
3. **Hero in layers.**
   1. Composition: a large headline on one side, the subject on the other, in a rounded container.
   2. Subject: one garment, shown very large. It needs an asset, so the AI writes an asset request for a big clean image of the garment that fills the hero.
   3. Stage: an intentional crop like the travel reference (IMG_4790): the container cuts the subject on purpose, with a carved corner for supporting information.
   4. Type and copy: the headline in the buyer's words.
   5. Action and supporting information placed in the calm areas.
4. **Polish.** The cropped background gets its details; the main button, the content blocks, and the spacing get a pass.
5. **Signature touch.** The AI considers the Auralis particles. Good, but does it fit?
   - Story: a particle field on its own has nothing to do with clothes, so as it stands it fails.
   - Change it until it passes: the particles take the shape of the same garment, standing behind the real one like a twin made of light.
   - Now it comes from the product, supports the subject instead of competing, fits "modern and elegant" when it stays soft and slow, and has a still version (a frozen frame of the twin).
   - Result: behind the garment in the hero stands its particle twin, in the same shape and palette, at lower contrast. Elegant and modern, and part of one composition.
6. **Self-critique.** The rubric checks that the twin does not take the first look from the real garment, and that the headline keeps its calm area.

## Trace 2: an electric moped, the signature touch rejected

Request: a landing page for an electric moped that is clean and friendly. This trace is written for practice.

1. **Style words.** Clean and friendly: one sans family, a regular-weight headline, light greys, soft flat panels.
2. **Structure.** The sections from the content: models, why electric, charging, reviews, FAQ, and the navigation to them.
3. **Hero in layers.**
   1. Composition: the product on a stage, the headline at the top left.
   2. Subject: the whole moped as a cut-out, never cropped, because buyers judge the full shape.
   3. Stage: a stepped panel shaped around the moped, with carved corners for the model name and a second model (IMG_4789). The moped rises above the panel edge.
   4. Type and copy: short and warm.
   5. Action: one round button; social proof in a free corner.
4. **Polish.** Corner blocks aligned, the panel step softened on phones.
5. **Signature touch.** The AI considers particle speed trails behind the moped.
   - Story: speed is part of an electric vehicle, so it passes.
   - Support: the trails pull the eye away from the moped and make the hero busy. It fails.
   - Style words: speed lines read as aggressive, not friendly. It fails.
   - Result: rejected. A smaller touch passes instead: the one accent color is taken from the moped's own wheel and repeated on the main button. The trace records the rejected touch and the reason.
6. **Self-critique.** The rubric confirms one focal point and a button that stands out against the grey stage.

## Trace 3: an app with no design words, the style derived from the product

Brief: "Aplikasi janji temu klinik: pasien memesan jadwal, dokter melihat daftar pasien." No design words. This trace is written for practice.

0. **Style words from the product.** Health, patients who are often anxious, quick tasks on a phone: "tenang, bersih, terpercaya". A second direction tries "ramah, hangat" for a family clinic.
1. **Decisions.** Calm sans at comfortable sizes, a soft green primary, white and lightly tinted cards, one focus card per screen, gentle motion that confirms actions.
2. **Structure.** Patient: home, book, my appointments, profile. Doctor: today's list, patient detail, schedule.
3. **Main block in layers** (the patient home):
   1. composition: a greeting with the patient's avatar, then the next appointment as the focus card (Personal mobile home, Highlight card among neutral cards);
   2. subject: the next appointment (doctor's photo, time, place), the one thing the patient needs;
   3. stage: the focus card in the primary, the rest neutral; a soft wash behind the greeting;
   4. type and copy: plain, reassuring ("Jadwal berikutnya: Selasa, 09.30");
   5. action: "Pesan jadwal" as the main button, quick actions as icon tiles.
4. **Polish.** Equal card heights, avatars on every doctor, an illustrated empty state for "belum ada jadwal".
5. **Signature touch.**
   - Considered: a particle heartbeat behind the greeting. It fails "support" and the style words: it is busy where patients need calm. Rejected.
   - Adopted instead: when a booking is confirmed, the time slot folds into the focus card with one short motion. It comes from the product (booking), explains a change, and has a still version.
6. **Self-critique.** One focal card per screen, the button at 3:1 against its background, readable at 360 px.

## Trace 4: a redesign of the catalog dashboard, with the AI's own mistakes

Source: the AI running this chain on the workbench catalog (2026-11-03), audited against the rules afterwards. Practice only.

- **First version, and what the audit found:**
  - the graph nodes "breathed" in an endless loop, and the fit test passed it (question 5 now fails it);
  - the category colors were invented, although the catalog already had one hue per kind;
  - the fonts were not the product's (Geist);
  - dark only, with hard-coded colors, although the catalog has a mode toggle and recipe tokens;
  - the sidebar lost its icons, the style selector, and the mode toggle;
  - "163 aset dan modul" counted 91 assets, 30 modules, and 42 files, and the legend left the files out;
  - small labels at about 3.4:1;
  - the graph was decoration: nothing could be selected;
  - no navigation outline, contrast table, headline options, or trace; optimistic scores.
- **Revised version.**
  - Inventory first: the catalog's hues per kind, Geist, light and dark, the full sidebar, the main interaction (pick a node, see its neighbors).
  - The touch was changed until it passed: the kinds appear once, in order, on entry; after that the graph only answers the pointer, and a selected node lights up its neighbors.
  - Every number comes from the manifest and the graph, with its kind named.

What it teaches: a redesign starts from what the product already decided, and an effect that "makes it alive" in the work area is noise. Ambient loops belong to the background, and they pause off screen (`motion.md`, Ambient loops).

## What the traces teach

- Every step answers to the purpose lines and the style words, in order.
- The subject decides the asset, and the asset is requested early.
- A signature touch is tested, changed until it belongs, or dropped. "Tidak cocok" is a valid result.
- An adopted touch is derived from the subject, so the page reads as one idea.
- A brief without design words still gets style words, from the product, and an app page runs the same chain as a hero.
