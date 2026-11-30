---
name: design-direction-record
type: template
scope: global
version: 0.7.0
status: draft
description: Skeleton of docs/design/direction.md - the purpose lines, the archetype and what Ferdi fixed, the two proposed directions with their color strategy, distance from the references, and running slice, then after the gate Ferdi's choice with reasons, the CTA inventory, decision record, contrast table, and the remaining choices of stage 5.
depends_on: [design-intelligence]
stacks: []
verification: "A filled direction.md lets a frontend task answer 'why does this design fit this product' and pick tokens, recipe, and assets without asking again"
---

<!--
Guidance for the AI (delete all comments in the output):
- Written by skills/design-direction/SKILL.md in two parts. "Sebelum gate" is filled while the two slices are built
  (steps 1 to 9); "Setelah pilihan" is filled for the chosen direction only, after Ferdi's choice (steps 10 to 15).
- Headings stay in the project's document language (Indonesian by default); values are filled, never left as placeholders.
- Every later UI task reads this file and docs/design/ first and does not invent design decisions.
-->

# Arah desain: {nama proyek}

## Sebelum gate

### Analisis produk dan yang difiksasi

<!-- The three purpose lines (design-intelligence.md, "Purpose first"), then users and setting, platform, data density,
character. What Ferdi fixed in his own words, including the aspects he named from a reference. -->

<!-- Archetype line (Must, ADR-0063 K3): the trigger word from the brief and the model it fixes ("real-time" -> `stage`),
or "tidak ada kata pemicu" with the page model chosen and, if every direction is `sections`, the one-line reason. -->

Arketipe: {kata pemicu} -> model `{stage | sections | journey | tool | editorial | app}`

### Arah yang diusulkan

<!-- Two directions; a third only when Ferdi asked. They differ in at least two art-direction dimensions (ground and
light, material and color strategy, typography, HUD or instrument style, motion character). Composition differs only
when no archetype is fixed. -->

| Arah | Ide dan tesis | Gerak khas (3 sampai 5) | Lingkungan (dasar, cahaya, ruang) | Tipografi (font nyata) | Motion |
| --- | --- | --- | --- | --- | --- |
| A (rekomendasi) | | | | | |
| B | | | | | |

<!-- Color strategy for every direction (neutral or field, ADR-0055). -->

| Arah | Strategi warna | Palet | Letak rona |
| --- | --- | --- | --- |
| A | `neutral` / `field` | | |
| B | | | |

<!-- Distance is stated per direction, without a quota. -->

| Arah | Referensi terdekat (record) | Diambil | Tidak diambil | Jarak | Cek salinan | Risiko |
| --- | --- | --- | --- | --- | --- | --- |
| A | | | | dekat / adaptasi / lepas | lolos / salinan | |
| B | | | | | | |

### Model halaman

<!-- The page model of every direction (references/frontend/composition.md, Page models). With a fixed archetype it is the
same for all directions. -->

| Arah | Model halaman (`data-page-model`) | Alasan |
| --- | --- | --- |
| A | | |
| B | | |

### Slice per arah

<!-- One row per direction (ADR-0063 K1). Assets are made once and shared; the tool of each comes from
asset-tools.md, "Which tool for which asset". Notes for Ferdi go in the gate report, never in the UI. -->

| Arah | Route | Isi slice | Aset (alat) | Layout JSON | Rubrik reviewer | Screenshot |
| --- | --- | --- | --- | --- | --- | --- |
| A | `/arah/a` | | | `docs/design/slices/arah-a-layout.json` | `docs/design/slices/arah-a-rubric.json` | `arah-a-1440.png`, `arah-a-390.png` |
| B | `/arah/b` | | | `docs/design/slices/arah-b-layout.json` | `docs/design/slices/arah-b-rubric.json` | `arah-b-1440.png`, `arah-b-390.png` |

Alat terdeteksi: `docs/design/asset-tools.json`. Dua butir terlemah per arah dari reviewer:

### Jejak keputusan

<!-- One line per step of the design reasoning chain (references/frontend/design-intelligence.md) per direction: style
words and how conflicts were resolved, structure, the hero layers, polish, the signature touch considered (adopted,
changed, or rejected, with the reason), and the self-critique. After the choice: the Zwicky box and the decision matrix
(references/method/thinking-tools.md). -->

### Selera

<!-- Per direction, the entries of references/frontend/taste-profile.md it follows (S-xx, L-xx), and any leaning
entry it explores against with the reason. No direction breaks a firm entry. -->

| Arah | Campuran hero (asset-tools, Combine) | Entri yang diikuti | Menjelajah di luar (alasan) |
| --- | --- | --- | --- |
| | | | |

### Navigasi per role

<!-- The sidebar outline per role, approved at the gate. -->

## Setelah pilihan

<!-- Everything below is written for the chosen direction only. -->

### Pilihan Ferdi

<!-- The chosen direction (or the combination), the date, and the reason in Ferdi's words when given. -->

### Catatan selera

<!-- What Ferdi chose, what he rejected, and his own words, verbatim. The learning loop lifts these into
references/frontend/taste-profile.md. -->

### Pola per halaman utama

<!-- Composition and layout pattern per main page when pages differ (contoh: beranda sebagai showcase editorial,
daftar sebagai grid terstruktur, detail sebagai split layout). -->

| Halaman | Komposisi | Pola layout | Catatan |
| --- | --- | --- | --- |
| | | | |

### Palet dan kontras

<!-- Preset name or the project's --brand, --brand-secondary, --brand-accent (oklch, light and dark), and the full
contrast table: text on each color at least 4.5:1, primary on the page at least 4.5:1, the main button against the
background behind it at least 3:1. -->

| Pasangan | Rasio | Lolos |
| --- | --- | --- |
| | | |

### Tipografi, radius, dan mode gelap

### Zwicky box dan decision matrix

<!-- The box that generated the directions (including the hero's mix of sources and the navigation pair for desktop and
phone) and the matrix behind the recommendation. -->

### Inventaris CTA

<!-- Must (ADR-0057). List every control of the header, the hero, and each section. Header controls never share a
destination (the logo going home excepted). A repeat outside the header needs its reason from the visitor's flow. Every
label matches where it lands: a link that promises a comparison opens the comparison. -->

| Label | Lokasi | Jenis (link, button, anchor) | Tujuan | Fungsi | Alasan bila mengulang |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

### Treatment dan sumber UI

<!-- Must (ADR-0060). Treatments allowed by the recipe; Claude Design yes or no. The source sweep: one row per slot with
two or three candidates from ui-sources.mjs (id, what it looks like in plain words, demo link) and the one chosen.
The `ui-sources.mjs check` result goes below the table. MCP servers for Claude Code: shadcn, magicui, playwright. -->

| Slot | Kandidat (demo) | Dipilih | Alasan |
| --- | --- | --- | --- |
| | | | |

### Rencana aset

Lihat `docs/design/asset-manifest.md`. Ringkasan bagian yang butuh gambar atau aset di halaman lain:

### Catatan komposisi dan motion

<!-- The composition and motion notes that apply (references/frontend/visual-composition.md, motion.md),
and pointers to docs/design/component-mapping.md for every decorative or animated component. -->
