---
name: motion-spec
type: template
scope: global
version: 0.3.0
status: draft
description: Skeleton of docs/design/motion-spec.md - the motion plan (page pattern and a motion mode per section), the page score and the segmented timeline of each cinematic sequence (driver, range or duration, lead-in, scroll lock and its release, fast scroll and reverse, reduced motion), then per section and element the initial state, trigger, timeline, end state, behavior in each motion tier, and the performance budget.
depends_on: [motion, creative-visuals, scroll-journey, particle-systems]
stacks: []
verification: "The motion plan names a page pattern and a mode per section; a page with a sequence has a page score and a segmented timeline in which every play segment has its duration and its release; every moving element of a creative page has a row with a still-tier frame, and the built page matches the durations and easings in the spec"
---

<!--
Guidance for the AI (delete all comments in the output):
- Durations in ms, easing by the token names of references/frontend/motion.md, triggers precise
  ("section top reaches 78% of the viewport", "pointer over the hero").
- The still column is the frame shown with prefers-reduced-motion or without WebGL; it must explain the idea alone.
- Structure is must; the guidance comments are defaults (AGENTS.md, by model strength).
-->

# Spesifikasi motion: {halaman}

## Rencana gerak

<!--
The motion plan of the chosen direction (references/frontend/motion.md, Motion plan). The page pattern id goes on
the page root as data-motion-plan, and each section's mode as data-motion-mode (measured from 0.36.0).
Patterns: none, opening, transform, mixed, late, episodes, full, or the direction's own id with one line on its shape.
Modes: still, regular, interactive, sequence.
-->

Pola halaman (`data-motion-plan`): {none | opening | transform | mixed | late | episodes | full | id sendiri}, karena {alasan dari konten}

| Section | Mode (`data-motion-mode`) | Yang bergerak, atau mengapa diam |
| --- | --- | --- |
| Contoh: hero | sequence | Kaleng mulai perjalanannya ke section dua |
| Contoh: harga | still | Dibaca dengan teliti; komposisi dan huruf yang membawanya |
| | | |

## Sistem partikel

<!--
Fill this table only when the direction uses particles (references/frontend/particle-systems.md; taste profile S-51, ADR-0056):
particles are a choice, never a default. One row per particle system. A direction without particles writes
"Tidak memakai partikel" and deletes the table.
- Role and placement: page background, section background, main object, supporting element, foreground layer, embedded in a
  component, or transition (particle-systems.md, section 2).
- Anchor: screen, section, container, object, pointer, or 3D space, and what it does on scroll and resize (section 3).
- Motion layers: idle life, scroll-following, scroll-triggered, interaction, state, data. Name the one owner of each property
  (position, color, size, opacity) and the hand-offs. A system that stays in one place keeps idle life (must).
- Life cycle: standalone, section-owned, persistent, or narrative, with its state per section; a persistent system also has
  its row per chapter in the page score.
- Form and counts: the form family and a contoh count for the full and compact quality tiers.
- Still: the poster frame for reduced motion, the first paint, and the still tier.
-->

Tidak memakai partikel / {isi tabel}

| Sistem | Peran dan penempatan | Jangkar | Lapisan gerak (pemilik tiap properti) | Daur hidup dan keadaan per section | Bentuk dan jumlah titik per tingkat mutu | Gambar diam |
| --- | --- | --- | --- | --- | --- | --- |
| Contoh: heliks hero | Objek utama hero, selebar 20% layar | Section | Hidup diam: aliran titik di sepanjang untai (waktu); pointer: titik menyibak (pointer); posisi dan warna masing-masing satu pemilik | Mandiri; dijeda saat hero keluar layar | Heliks ganda; penuh 30.000, compact 12.000 | Satu bingkai heliks, dipakai saat reduced motion dan paint pertama |
| | | | | | | |

## Skor halaman

<!--
Only when the motion plan has a sequence; delete this section and the next one for a page without one.
The page score of references/frontend/scroll-journey.md. One row per chapter of each sequence, in page order; the chapter id
is the data-journey-step of its section. Name the cast first (the subjects of the sequence and why they belong
to the product's story; a subject may change into another by a match cut). Every property of the stage (position, scale,
rotation, opacity, camera, material) has one owner across the whole page: write which timeline owns it under the table.
-->

Panggung (`data-journey="stage"`): {pemeran sekuens, awal dan akhirnya, dan alasannya dari konten}

| Bab | Rentang scroll | Panggung | Teks | Serah terima ke bab berikutnya | Teknik | Compact (ponsel) | Still |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Contoh: hero | 0 sampai 100vh | Kaleng minuman miring 20 derajat, kanan tengah, tiga bahan dari resepnya melayang di diagonal yang sama | Headline dan aksi di layar pertama | Kaleng bergeser ke tengah dan berputar seperempat ke labelnya, bahan masuk ke belakangnya | GSAP ScrollTrigger, scrub 0.8 | Jalur lebih pendek, subjek tetap di tengah | Kaleng di posisi akhir bab |
| | | | | | | | |

Pemilik properti: {properti panggung -> timeline yang menulisnya}

## Timeline bersegmen

<!--
The segmented timeline of references/frontend/scroll-journey.md (must as a structure when a sequence exists).
One row per segment, in order; the driver goes on the element as data-segment (measured from 0.36.0).
- Driver: scrub (gulir), play (putar), hold (tahan), snap (kancing).
- A play segment locks the scroll while it runs (must): write its duration and its hard ceiling (defaults: a detail
  within about 2000 ms; building a whole section longer, with the reason in this row; never beyond about 9000 ms) and
  its release (on completion, on a hidden tab, and a fallback timeout of about the duration plus 1000 ms, never past
  the ceiling). Every other driver has no lock.
- Fast scroll: what a fast flick through the segment shows (a scrub with a catch-up or a speed cap; a play that waits).
- Reverse: the segment plays backward, or it cuts to its start state.
- Reduced motion: the end state, shown at once; no play segment and no lock.
-->

| Segmen | Rentang atau ambang | Penggerak | Durasi atau jarak scroll | Easing dan ancang-ancang | Kunci scroll dan pelepasannya | Scroll cepat | Arah balik | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Contoh: perjalanan | Puncak section di puncak layar, sepanjang 120vh | scrub | 120vh, kejar-tunda 0,8 s | ease-out-soft; objek melunak keluar dari pose hero | Tidak | Playhead menyusul dalam 0,8 s, tiap tahap tetap terlihat | Diputar mundur mengikuti scroll | Objek di tempat akhirnya |
| Contoh: label | Saat perjalanan selesai | play | 1200 ms | ease-out-soft; objek diam sejenak sebelum label pertama | Ya: lepas di 1200 ms, saat tab disembunyikan, atau di 2200 ms | Scroll menunggu sampai label selesai | Dipotong ke kondisi awal | Semua label tampil |
| Contoh: diam | Sesudah label | hold | 30vh | - | Tidak | - | - | Komposisi akhir |
| | | | | | | | | |

## Elemen per section

| Section | Elemen | Kondisi awal | Pemicu | Timeline (durasi, easing, stagger) | Kondisi akhir | Tier full | Tier compact | Tier still | Anggaran |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Contoh: hero | Partikel membentuk tangan | Titik acak, opasitas 0 | Load, setelah poster tampil | 1800 ms, ease-out-soft | Bentuk tangan, bernapas pelan | Pointer menggeser partikel | Partikel lebih sedikit, tanpa pointer | Poster bentuk tangan | 45 fps di ponsel menengah, 150 KB |
| | | | | | | | | | |
