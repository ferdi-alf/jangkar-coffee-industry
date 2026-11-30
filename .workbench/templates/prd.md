---
name: prd
type: template
scope: global
version: 0.3.0
status: draft
description: Product requirements skeleton with roles, features per role, pages, user flows, business rules by domain rule ID, and non-goals.
depends_on: [brief, domain-rules, domain-glossary]
stacks: []
verification: "Dry run PRD traces every feature to a role, a page, and the domain rules it uses"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/01-prd.md. Write only after the brief and domain documents passed their gates.
- Use glossary terms exactly. Do not restate domain rules; reference them by ID (R-xxx).
- A business rule that is not in docs/domain/rules.md does not belong here. Add it to the domain
  documents first (as asumsi + question) and mention it in "Pertanyaan terbuka".
- Features are behavior, not screens. Pages are listed separately.
- Each page gets a pattern: daftar | form | detail | dashboard | halaman publik | lainnya.
- No database tables, endpoints, or components here. That is the system design.
-->

# PRD: {Nama project}

| | |
| --- | --- |
| Status | Draf, menunggu review |
| Tahap pipeline | 3. PRD |
| Tanggal | YYYY-MM-DD |
| Rujukan | `00-brief.md`, `domain/` |

## Ringkasan produk

## Role

| Role | Deskripsi | Perkiraan jumlah pengguna | Sumber |
| --- | --- | --- | --- |
| | | | Q-xxx |

## Fitur per role

<!--
F-01, F-02, ... One row per feature. Each role cell holds one standard value:
  kelola  = creates, edits, and deletes the records of this feature
  proses  = moves records through their status (verify, approve, cancel) without owning them
  lihat   = reads only
  -       = no access
A limit that depends on the record (own records only, not own records) goes to "Aturan terkait"
as a rule ID, not into the cell. Keep the legend below the table.
-->

| ID | Fitur | {Role A} | {Role B} | Aturan terkait | Prioritas |
| --- | --- | --- | --- | --- | --- |
| F-01 | | kelola | lihat | R-xxx | wajib / nanti |

Legenda: **kelola** = membuat, mengubah, menghapus · **proses** = mengubah status (verifikasi, setujui, batalkan) · **lihat** = hanya melihat · **-** = tidak punya akses. Batasan per data (misalnya hanya data milik sendiri) ada di kolom Aturan terkait.

## Daftar halaman

| Halaman | Role | Tujuan | Pola | Fitur |
| --- | --- | --- | --- | --- |
| | | | daftar | F-01 |

## Alur pengguna

### Alur 1: {Nama alur}

1. <!-- step, including what happens on failure -->

## Aturan bisnis

<!-- Reference only. Example: "Setoran mengikuti R-001, R-003". List rules whose status is still asumsi so Ferdi sees the risk. -->

| Aturan | Dipakai di fitur | Status |
| --- | --- | --- |
| R-001 | F-01 | asumsi |

## Kebutuhan non-fungsional

<!-- Only what matters for this project: expected data volume, devices, languages, time zone, availability. -->

## Bukan target (non-goal)

## Asumsi dan pertanyaan terbuka

## Hasil checklist PRD

<!--
Results of skills/write-prd/references/supporting-features-checklist.md and, when roles can be
combined, role-interaction-check.md. One row per item: F-xx, Q-xxx, R-xxx, or "tidak relevan: {reason}".
-->

| Checklist | Item | Hasil |
| --- | --- | --- |
| Fitur pendukung | Lupa password per role | F-xx / Q-xxx / tidak relevan: … |
| Interaksi role | Transaksi milik sendiri | R-xxx / Q-xxx / tidak relevan: … |
