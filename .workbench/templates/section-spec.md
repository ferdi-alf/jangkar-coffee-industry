---
name: section-spec
type: template
scope: global
version: 0.4.0
status: draft
description: Spec for a landing page or a visually heavy page, section by section - context, art direction, design system, the visual form of the section with its data-form mark and reason, composition, components, motion with the section's motion mode (still, regular, interactive, or sequence, ADR-0054), technical implementation, a phone map with a placement and its reason per piece (ADR-0052), accessibility, and QA.
depends_on: [design-intelligence, visual-composition, motion, component-mapping, responsive-art-direction]
stacks: []
verification: "A builder who did not take part in the design can implement the page from the spec, and the visual QA can check each section against it"
---

<!--
Guidance for the AI (delete all comments in the output):
- Written by the AI from a short request (references/frontend/design-intelligence.md, "From a short request to a spec").
  Ferdi does not write long prompts; this document is the long, specific prompt.
- Values are concrete (sizes, durations, easing names, breakpoints), never "nice" or "modern".
- Every effect also appears in docs/design/component-mapping.md with its reason and cost.
-->

# Spesifikasi section: {halaman}

## 1. Konteks

<!-- Purpose of the page, audience, the main message. -->

## 2. Art direction

<!-- Mood, colors (from the palette), typography, light, material. -->

## 3. Design system

<!-- Spacing, grid, type scale, radius, responsive rules, from the recipe and docs/design/tokens.json.
The section's width mode from its content (references/frontend/composition.md, Width per section): bleed, wide, content,
text, or split, marked data-width on the section root (measured from 0.36.0); its vertical padding follows its density.
Sizes by role: one dominant thing per screen, a few secondary pieces, the rest at reading size
(references/frontend/visual-composition.md, Proportion and density). -->

| Mode lebar (`data-width`) | Alasan dari isi | Kepadatan (pernyataan, penjelasan, katalog) | Yang dominan di layar ini |
| --- | --- | --- | --- |
| Contoh: `wide` | Graph hub dengan dua belas simpul butuh ruang | Penjelasan | Graph-nya; judul section tetap ukuran sekunder |

## 4. Komposisi

<!-- Bentuk visual first: the form this section takes from the shape of its content (references/frontend/
visual-composition.md, A visual form per section), its data-form mark on the section root, and the reason from the
content. A card grid (data-form="cards") is the form of at most one content section in three and never of two
neighbouring sections; departing from that needs the reason here. A sparse section is fine when its visual carries it. -->

| Bentuk visual | `data-form` | Alasan dari konten | Section sebelum dan sesudah (bentuknya) |
| --- | --- | --- | --- |
| Contoh: graph hub aset workbench | `graph` | Isinya relasi antar skill, rule, template, dan reference | Hero `stage`, berikutnya `scroll-stack` |

<!-- Layers from back to front, the sizes, and the role of every large empty area (references/frontend/
visual-composition.md, Space with a role). The moves come from the art direction (references/patterns/
visual-patterns.md, Composition moves). -->

| Lapisan (belakang ke depan) | Isi | Ukuran (desktop) | Gerak komposisi |
| --- | --- | --- | --- |
| 1 | Contoh: atmosfer cahaya dari hue palet | Selebar section | Atmosphere field |
| 2 | Contoh: headline raksasa | 112 px, body 18 px (6x) | Colossal display type |
| 3 | Contoh: produk cut-out di depan baris kedua headline | 60% tinggi section | Type behind the subject |

| Kelompok baca | Anggota, tambatan, jarak di dalamnya (token), dan belahan bila ada beserta alasannya (references/frontend/visual-composition.md, Reading group) |
| --- | --- |
| Contoh: hero | Eyebrow, headline, lede, baris info, dua tombol; satu blok di kiri bawah; jarak 16, 24, 16, 28 px; tanpa belahan |

| Pose subjek | Sudut, arah, dan ukuran terhadap headline (references/patterns/visual-patterns.md, Dynamic pose) |
| --- | --- |
| Contoh: kaleng | Miring 20 derajat ke arah headline, sudut tiga perempat, sekitar 70% tinggi hero, menimpa ujung baris kedua |

| Area kosong | Peran (napas, panggung, atmosfer, jeda) |
| --- | --- |
| Contoh: langit di atas headline | Napas |

## 5. Komponen

| Komponen | Posisi | Ukuran | Tanggung jawab |
| --- | --- | --- | --- |
| | | | |

## 6. Motion dan interaksi

<!-- Mode gerak first: the section's motion mode from the direction's motion plan (references/frontend/motion.md,
Motion plan), marked data-motion-mode on the section root (measured from 0.36.0). Modes: still (Diam), regular (Reguler),
interactive (Interaktif), sequence (Sekuens sinematik). A sequence section names its sequence and its segments, which
live in docs/design/motion-spec.md (Timeline bersegmen). A hero is still only when motion was turned off (S-29). -->

| Mode gerak | `data-motion-mode` | Alasan dari isi dan kepribadian gerak merek | Sekuens dan segmen (bila `sequence`) |
| --- | --- | --- | --- |
| Contoh: Reguler | `regular` | Penjelasan tiga langkah; cukup muncul berurutan, tidak perlu film | - |

<!-- Initial state, transition, duration, easing, scroll and pointer triggers (references/frontend/motion.md);
how each control behaves (hover, focus, press, selection). The hero of a landing page writes one row per layer
(atmosphere, subject, headline, supporting text, actions, secondary pieces) with its four states
(references/frontend/motion.md, Hero motion language). -->

| Lapisan atau komponen | Masuk | Hidup | Respons | Diam (reduced motion) | Durasi dan easing |
| --- | --- | --- | --- | --- | --- |
| Contoh: headline | Blur ke tajam per kata | Diam | - | Langsung tampil | 0,9 s, --ease-out-soft, jeda 0,08 s per kata |
| Contoh: kaleng | Naik ke posenya, skala 0,96 ke 1 | Mengambang 6 px per 7 s | Tilt pointer sampai 8 derajat | Diam dalam pose | 1,1 s |

## 7. Implementasi teknis

<!-- Libraries, rendering strategy, asset loading (formats and budgets in references/frontend/visual-assets.md). -->

## 8. Responsif dan aksesibilitas

<!-- The phone is the same design, adapted (ADR-0052, references/frontend/responsive-art-direction.md, visual 15).
One row per element; every row is required, the core included. Mark the core (inti): the pieces that carry the style;
the core is never hidden. Penempatan is the outcome of the decision ladder of the reference, answered in order:
Muat (fit), Tumpang sebagian (overlap), Tumpang penuh (over), Jadi latar (background), Susun (stack),
Ringkas atau gabung (condense, merge), Hapus (hide, last, with its reason). Swap and crop may be added to any outcome.
Alasan says why, from the content, the arrangement, the subject, and the text; a Hapus row without a reason is not done.
Build marks: data-mobile="fit|overlap|over|background|stack|hide" with the outcome (the older "layer" stays valid),
data-mobile-reason on every hide, data-core on the core pieces, and "phone-only" for an element that exists only on a
phone. A merge or condense is a hide on the desktop form and a phone-only on the phone form.
Then reduced motion, keyboard, and contrast. -->

| Elemen | Inti | Desktop | Ponsel | Penempatan | Alasan |
| --- | --- | --- | --- | --- | --- |
| Contoh: produk | Ya | Kanan, menembus panggung | Besar di tengah, headline di atas bagian tenangnya | Tumpang penuh (`over`) | Subjek besar dengan area tenang, teks pendek |
| Contoh: kartu dengan garis ke chip | Ya | Empat kartu sebaris, beam ke chip | Dua kolom, beam dihitung ulang | Muat (`fit`) | Susunan dan relasinya membawa gaya |
| Contoh: info kiri dan kanan | Tidak | Mengapit produk di garis cakrawala | Satu kolom di atas bagian bawah produk | Ringkas atau gabung (`merge`) | Terlalu kecil bila dipisah di 390 px |
| Contoh: kisi halus di latar | Tidak | Tekstur di belakang anotasi | Tidak ada | Hapus (`hide`) | Menjadi noise di 390 px; atmosfer cahaya tetap ada |

## 9. QA

<!-- Visual comparison with the spec, performance budget, interaction tests (skills/visual-qa/SKILL.md). -->
