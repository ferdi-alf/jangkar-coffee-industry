---
name: creative-brief
type: template
scope: global
version: 0.5.0
status: draft
description: Skeleton of docs/design/creative-brief.md - the purpose, audience, message, character, constraints, and references of a creative landing page, then two creative directions (three only when Ferdi asks) with their family, color strategy, and motion plan and their distance from the references, a plain summary with the slice URLs, and Ferdi's choice.
depends_on: [creative-visuals, design-intelligence]
stacks: []
verification: "The chosen direction names its visual metaphor, motion language, motion plan, color strategy, performance cost, and fallback, and Ferdi's choice is recorded before the full build"
---

<!--
Guidance for the AI (delete all comments in the output):
- Written by skills/creative-mode/SKILL.md, steps 1 and 2. Nothing beyond the two slices is built until "Pilihan Ferdi" is filled (skills/design-direction/SKILL.md, ADR-0063).
- The purpose comes from the business brief (design-intelligence.md, "Purpose first"). "Setara referensi" is not a purpose.
- The directions differ in art direction, not only in idea or color (design-direction, step 4). Their distance from each
  reference is stated without a quota. Each passes the copy check of design-intelligence.md.
- Palette from the client or design-system/palettes/, typography within references/frontend/typography.md.
- Cost and fallback come from references/frontend/creative-visuals.md.
-->

# Creative brief: {halaman}

## Tujuan dan pesan

<!-- The three purpose lines: what the visitor must understand (what the product is, for whom), the one action,
and the one visual idea from the product. -->

## Audiens dan karakter

<!-- Who visits, on which devices; the brand character in three words. -->

## Batasan

<!-- Devices and browsers, performance budget, deadline, assets the client has, what must not change. -->

## Referensi

<!-- References analyzed with skills/reference-analysis/SKILL.md: per reference, the aspects taken and the aspects
left out. -->

## Tiga arah kreatif

| Arah | Metafora visual | Suasana | Palet | Tipografi | Konsep hero | Bahasa motion | Biaya | Fallback |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A (rekomendasi) | | | | | | | rendah / sedang / tinggi | |
| B | | | | | | | | |
| C | | | | | | | | |

<!-- The look and the motion plan of each direction (references/frontend/cinematic-layer.md, The formula;
references/frontend/motion.md, Motion plan; ADR-0054). Only for the model sections, when Ferdi did not ask for a
cinematic page, at least one direction has no cinematic sequence (none, or still and regular modes only; ADR-0063 K4). Color strategy: neutral or field (ADR-0055). -->

| Arah | Keluarga (scene atau modern diam) | Strategi warna | Pola halaman (`data-motion-plan`) | Mode per section | Sekuens: pemeran, awal, akhir, segmen putar |
| --- | --- | --- | --- | --- | --- |
| A | | `neutral` / `field` | | | |
| B | | | | | |
| C | | | `none` (contoh: arah tanpa sekuens) | | - |

| Arah | Komposisi dan layout | Jarak dari referensi | Diambil | Tidak diambil | Cek salinan |
| --- | --- | --- | --- | --- | --- |
| A | | dekat / adaptasi / lepas | | | lolos / salinan |
| B | | | | | |
| C | | | | | |

## Jejak keputusan

<!-- One line per step of the design reasoning chain (references/frontend/design-intelligence.md) for the chosen
direction: style words and how conflicts were resolved, structure, the hero layers (composition, subject and asset,
stage and crop, type and copy, action), polish, the signature touch considered (adopted, changed, or rejected, with the
reason), and the self-critique scores. -->

## Ringkasan untuk Ferdi

<!-- Plain words for a non-designer: per direction two or three sentences on how it looks and feels and why it fits
the product, its slice URL (/arah/a or /arah/b), and the images Ferdi has to provide, with
their count. No color codes, font names, or technical terms here. -->

## Pilihan Ferdi

<!-- The chosen direction (or the combination), the date, and Ferdi's notes. -->
