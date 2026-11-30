---
name: before-after
type: template
scope: global
version: 0.2.0
status: draft
description: Skeleton of docs/design/before-after.md and of each entry in docs/evaluations/progress.md - what Ferdi gave (prompt, references, level of detail, model), what the AI made of it, what differs, what the AI adjusted on its own and which workbench step did it, what is still missing, and the numbers.
depends_on: [polish-pass, design-intelligence]
stacks: []
verification: "A filled record lets Ferdi see, without opening the code, how his input became the result, which workbench steps did the work, and what is still missing"
---

<!--
Guidance for the AI (delete all comments in the output):
- Written at visual QA, step 6, for each main page (landing page: the whole page), and per real project
  test in the workbench's docs/evaluations/progress.md. Headings stay in Indonesian.
- "Sebelum" is Ferdi's input exactly as given: quote the prompt, list every reference. Do not improve it.
- "Yang disesuaikan AI sendiri" lists only what Ferdi did not ask for, each with the workbench step or rule
  that produced it (polish-pass operation, design reasoning chain step, rubric item, layout check item).
- "Yang masih kurang" is honest: the weakest rubric items, every layout check peringatan, explicit requests
  that were not built.
-->

# Sebelum dan sesudah: {halaman atau project}

## Sebelum: yang Ferdi berikan

| Butir | Isi |
| --- | --- |
| Prompt (apa adanya) | |
| Referensi | |
| Tingkat detail | hanya tujuan dan fungsi / kata gaya / hero rinci / lengkap |
| Model dan effort | |

## Sesudah: yang dihasilkan

<!-- Preview and screenshot paths at 1440 and 390 px, and the path of the layout check report. -->

## Yang berbeda

| Aspek | Sebelum (input) | Sesudah (hasil) |
| --- | --- | --- |
| | | |

## Yang disesuaikan AI sendiri

| Penyesuaian | Alasan | Langkah atau aturan workbench |
| --- | --- | --- |
| | | |

## Yang masih kurang

<!-- The two weakest rubric items, the layout check peringatan items, explicit requests not built. -->

## Angka

| Ukuran | Nilai |
| --- | --- |
| Rubrik: skor terendah dan butir di bawah 4 | |
| Gate `rubric.mjs`: lolos atau belum, ronde ke berapa | |
| Layout check: gagal, peringatan | |
| Penilai: model dan effort (pembuat, penilai kedua) | |
| Versi workbench | |
| SEQ Ferdi (1 sampai 7) | |
| Jumlah feedback Ferdi | |
