---
name: feature-spec
type: template
scope: global
version: 0.8.1
status: draft
description: Feature spec as a blueprint with local IDs - acceptance criteria (K), the relation map of every detail view, data projections (D), endpoints (A), the UI tree (U) down to registry components, the task plan (T) with dependencies, files, and executor, tests (V), related rules, class C choices, gap analysis, and the Definition of Done; checked by check-feature-spec.
depends_on: [prd, system-design-doc, definition-of-done, problem-mapping]
stacks: []
verification: "Dry run feature spec is approved by Ferdi, check-feature-spec passes on it, and its task plan covers migration to test"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/features/NN-kebab-case-feature.md (NN = order of implementation).
- Write after the PRD and system design passed their gates. Reference F-xx, R-xxx, and endpoints by ID.
- IDs are local to this file and numbered from 1: K (criterion), U (UI node), D (data projection),
  A (endpoint), T (task), V (test). Refer to another feature as F-03/U2. Keep the table headers
  exactly as written: check-feature-spec reads them
  (node .workbench/skills/feature-gap-analysis/scripts/check-feature-spec.mjs docs/features/NN-x.md).
- Acceptance criteria are testable: Given / When / Then, including at least one failure path ("gagal").
- Planning depth follows references/architecture/problem-mapping.md, section 6: stop when every
  leaf is a registry component or a named new component, has its data, and can be tested.
- The gap analysis section follows skill feature-gap-analysis. Level 2 items stay unchecked
  until Ferdi approves; level 3 items block implementation until answered.
- Copy the Definition of Done checklist at the end unchanged, then add project-specific items.
-->

# Fitur: {Nama fitur}

| | |
| --- | --- |
| Status | Draf, menunggu review |
| Fitur PRD | F-xx |
| Tanggal | YYYY-MM-DD |

## Ringkasan

## Kriteria penerimaan

<!-- One row per criterion. Jalur: utama or gagal; at least one row is gagal. -->

| K | Diberikan | Ketika | Maka | Jalur |
| --- | --- | --- | --- | --- |
| K1 | | | | utama |
| K2 | | | | gagal |

## Aturan bisnis terkait

| Aturan | Status | Cara diterapkan |
| --- | --- | --- |
| R-xxx | | validasi / perhitungan / permission |

## Data dan endpoint

<!-- Tables, columns, endpoints from the system design that this feature touches, and anything new it needs (marked "baru"). -->

### Peta relasi

<!-- Only for features with a detail view (skills/feature-gap-analysis/references/relation-scan.md). Written before any UI.
One "Entitas:" line per detail view, followed by its table. List every relation of the entity in the erDiagram of
docs/02-system-design.md (level 1), then the relations of related entities that carry numbers, status, or people (level 2).
Relasi names both tables: users → login_sessions. Keputusan: "tampil U3", "tidak: {alasan}", or "nanti: F-07".
Cara muat: bersama, saat tab dibuka, halaman sendiri, or "-" when not shown (references/frontend/detail-composition.md).
Delete this section when the feature has no detail view. -->

Entitas: `{nama_tabel}`

| Relasi | Tingkat | Kardinalitas | Perkiraan jumlah | Keputusan | Cara muat |
| --- | --- | --- | --- | --- | --- |
| | 1 | | | | |

### Blok detail per role

<!-- Only for features with a detail view (relation-scan). One row per block, U = the block in the UI tree. Role columns: lihat, tidak,
or the limit ("mapel yang diampu"). Scope is the query condition. A block marked "tidak" for a role is absent from that role's
payload (references/backend/role-scoped-data.md). Delete this table when the feature has no detail view. -->

| U | Blok | Sumber data | Endpoint | {Role A} | {Role B} | Scope | Aturan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

### Peta dashboard per role

<!-- Only for a dashboard. One table per role, written before any UI (references/frontend/dashboard-composition.md):
the data the role owns, the question each block answers, the component, and the horizontal group it sits in. Also note the opening
(words, a hero with one set of key figures, or stat cards) and why. Delete this section when the feature has no dashboard. -->

| Role | Data | Pertanyaan yang dijawab | Komponen | Group |
| --- | --- | --- | --- | --- |
| | | | | |

### Proyeksi data

<!-- One row per set of data a view needs. Endpoint: an A id, or "props halaman" for Inertia page props.
Dipakai oleh: the U ids that show it. Load a large relation on its own (its tab, its page), never with the whole detail. -->

| D | Sumber | Kolom | Scope per role | Pagination | Endpoint | Dipakai oleh |
| --- | --- | --- | --- | --- | --- | --- |
| D1 | | | | | | |

### Endpoint

<!-- One row per route the feature adds or changes, from the API contract of the system design.
Dipakai oleh: the D ids it serves, or the U of the form or action that calls it.
Paths name resources, never roles, and nothing lives below /dashboard/ (references/frontend/navigation-and-loading.md,
Page URLs); check-feature-spec fails them unless the cell cites the ADR of an exception. -->

| A | Method dan path | Policy | Bentuk respons | Dipakai oleh |
| --- | --- | --- | --- | --- |
| A1 | | | | |

## UI

### Pohon UI

<!-- One row per node, parent first. Jenis: halaman, container, tab, baris, komponen. Induk: the parent U, or "-" for the root.
Komponen: a registry name (docs/design/component-mapping.md, ui-react) or "baru: Nama (props: a, b)".
Data: D ids, or "tanpa data". State: required for halaman and container (loading, kosong, kosong hasil filter, error, tanpa akses).
Stop at registry components (problem-mapping, section 6). A detail with many relations: a full SideDrawer with a tab per relation group. -->

| U | Induk | Jenis | Komponen | Data | State |
| --- | --- | --- | --- | --- | --- |
| U1 | - | halaman | | | loading, kosong, error, tanpa akses |

## Keputusan kelas C

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
<!-- One "Bentuk tampilan" row per list or block: the form from references/frontend/data-display.md and the reason (not a table by habit). -->

| Jenis pagination | | |
| Pola form | | |
| Bentuk tampilan: {daftar atau blok} | | |

## Gap analysis

### Hasil checklist

<!--
One row per item of every checklist in skills/feature-gap-analysis/references/checklists.md that
matches this work (list page, form, feature request, money). This table is the evidence that every
item was checked; the lists below only summarize it.
Level: 1 (do it), 2 (propose), 3 (confirm), or "-" when not relevant.
-->

<details>
<summary>Checklist ({jumlah} item)</summary>

| Checklist | Item | Jawaban | Tingkat |
| --- | --- | --- | --- |
| Halaman daftar | Search | Nama dan nomor rekening, server, debounce | 1 |
| Halaman daftar | Aksi baris | Tidak relevan: data tidak bisa diubah (R-xxx) | - |

</details>

### Rencana

<!-- What will be built, including level 1 items. -->

### Usulan tambahan (centang yang disetujui)

- [ ] <!-- level 2 item, with what it needs (new endpoint, data) -->

### Butuh konfirmasi

<!-- level 3 items. Implementation of the affected part waits for the answer. -->

## Rencana tugas

<!-- The vertical slice as tasks, in its default order: migration, model and policy, endpoint and validation, UI, states, tests.
Bergantung pada: T ids or "-". File: the files the task writes; two tasks that can run at the same time never share a file.
Pelaksana: "utama" (this session: decisions, design of main pages, shared files) or "builder" (agent feature-builder:
a task whose row names its files, its U, D, or A ids, and its tests). Bukti: V ids, or "tidak perlu: {alasan}". -->

| T | Tugas | Bergantung pada | File | Pelaksana | Bukti |
| --- | --- | --- | --- | --- | --- |
| T1 | | - | | | |

## Test

<!-- One row per test. Kriteria: the K ids it proves; every K appears at least once. -->

| V | Kriteria | Skenario | Jenis | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| V1 | K1 | | feature / unit / browser | |

### Hasil tes

<!-- Filled while building (skills/tdd-workflow): one row per guarantee, with the command that failed before the code and passed after. -->

| V | Jaminan | Tes | Jenis | Merah | Hijau |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Definition of Done

<!-- Copy templates/definition-of-done.md checklist here unchanged, then add project-specific items. -->
