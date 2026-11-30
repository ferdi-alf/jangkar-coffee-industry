---
name: definition-of-done
type: template
scope: global
version: 0.4.0
status: draft
description: Definition of Done checklist copied into every feature spec; a feature is done only when every item passes.
depends_on: [security-baseline, code-quality]
stacks: []
verification: "Phase 6 vertical slice is checked against every item with evidence"
---

<!--
Guidance for the AI (delete all comments in the output):
- Copy the checklist below into every feature spec unchanged. Projects may add items, never remove.
- Tick an item only with evidence: test name, command output, screenshot, or file reference.
  Write the evidence after the item.
- An item that does not apply to the feature stays in the list, unticked, with the annotation
  "(tidak relevan: {reason})". Example: "- [ ] Upload mengikuti aturan keamanan dan lifecycle.
  (tidak relevan: fitur ini tidak punya upload)". Never delete the item.
-->

# Definition of Done

- [ ] Sesuai feature spec dan kriteria penerimaan; usulan tingkat 2 yang disetujui sudah dikerjakan.
- [ ] Otorisasi dicek di server, query diberi scope pemilik, serta tombol dan menu mengikuti `can`.
- [ ] Validasi server lengkap, dan error tampil di tempat yang benar sesuai tabel pemetaan error.
- [ ] Semua state ada: loading (skeleton), kosong, kosong hasil filter, error, dan tanpa akses.
- [ ] Aturan layout form, drawer, dan tombol dipatuhi; tampilan mobile sudah dicek.
- [ ] Halaman utama (dashboard per role, list utama, detail utama) sudah melewati visual QA dan satu putaran polish (`skills/visual-qa/SKILL.md`), dan Ferdi menyetujui tampilannya lewat screenshot desktop dan mobile. Catat tanggal dan catatannya di sini.
- [ ] Komposisi memakai komponen penegak: group horizontal dengan `SectionRow`, panel data yang bisa bertambah dengan `DataPanel`, media + field dengan `MediaFieldGroup`, select orang dengan `entity="user"`, input satu baris berikon, container sesuai tabel di `references/frontend/ui-behavior.md`, dan tanpa angka z-index manual.
- [ ] Tanggal, uang, dan zona waktu memakai helper.
- [ ] Tidak ada N+1 query, list memakai pagination atau limit, dan index untuk filter dan sort tersedia.
- [ ] Upload mengikuti aturan keamanan dan lifecycle.
- [ ] Ada test untuk jalur utama dan minimal satu jalur gagal; lint dan typecheck hijau.
- [ ] Keputusan baru dicatat di ADR, dan dokumen yang terdampak sudah diperbarui.
