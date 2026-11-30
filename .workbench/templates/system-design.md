---
name: system-design-doc
type: template
scope: global
version: 0.7.0
status: draft
description: System design skeleton with class B decisions, data model, migration plan, transaction and concurrency rules, authentication, permission matrix with conditions, navigation map, API contract, business error codes, uploads, realtime, and cache.
depends_on: [prd, adr]
stacks: []
verification: "Dry run system design lets a developer start migrations and routes without asking new questions"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/02-system-design.md, plus one ADR per significant decision in docs/decisions/.
- Every class B row cites its source: a client answer (Q-xxx) or an ADR with status assumed.
- Models, tables, and columns use the "Model" and "Tabel / kolom" names from the glossary.
- The erDiagram has one relation line per foreign key, with the table code names
  (kelas ||--o{ siswa : memiliki). check-feature-spec reads these lines.
- Money columns are integers in the smallest unit; timestamps are UTC (class A, do not ask).
- Every permission maps to a feature in the PRD. Every navigation item has a permission key.
- Do not invent endpoints for features that are not in the PRD.
- Skip a section only by writing "Tidak dibutuhkan: {reason}".
- "Layanan berbayar pihak ketiga": every paid external service the design needs (SMS or WhatsApp
  OTP, email sending, payment gateway, maps, storage, push). Name the service, who pays, and the
  estimated monthly cost driver. No answer from the client → keep the free alternative and ask;
  never design a paid channel silently. "Tidak ada" is a valid choice with its source.
- Every outside service, key, or dataset also gets a row in docs/external-services.md
  (templates/external-services.md, rules/global/external-resources.md): options, one
  recommendation, env key names, cost, and what Ferdi must provide. Never write secret values.
- Cache, queue, realtime, and deploy choices must be possible on the answered server
  capabilities (references/architecture/hosting-capabilities.md).
-->

# System design: {Nama project}

| | |
| --- | --- |
| Status | Draf, menunggu review |
| Tahap pipeline | 4. System design |
| Tanggal | YYYY-MM-DD |
| Rujukan | `01-prd.md`, `domain/`, `questions-for-client.md` |

## Keputusan kelas B

| Keputusan | Pilihan | Sumber | ADR |
| --- | --- | --- | --- |
| Model role | | Q-xxx | ADR-xxxx |
| Tenancy | | | |
| Tipe ID | | | |
| Kebijakan hapus | | | |
| Metode login dan API mobile | | | |
| Zona waktu | | | |
| Mata uang dan bahasa | | | |
| Hosting | | | |
| Kemampuan server (Docker, Redis, proses tetap jalan, versi PHP/Node) | | | |
| Lokasi database | | | |
| Layanan berbayar pihak ketiga | | | |

## Model data

```mermaid
erDiagram
```

### {nama_tabel}

| Kolom | Tipe | Null | Index / constraint | Catatan |
| --- | --- | --- | --- | --- |
| id | | tidak | primary | |

## Rencana migration

<!-- Ordered list respecting foreign keys. -->

1.

## Aturan transaksi dan konkurensi

<!--
Required when the system keeps a balance, stock, quota, seat count, or any value that several
requests can change at the same time. Otherwise write "Tidak dibutuhkan: {reason}".
Answer: which service is the only writer of the value; what is locked (row lock, unique constraint,
optimistic version); which checks run inside the transaction (limits, held amounts); how the stored
value is reconciled with its source records; what the user sees on a conflict (409).
-->

| Nilai yang dijaga | Satu-satunya penulis | Penguncian | Pemeriksaan dalam transaksi | Rekonsiliasi |
| --- | --- | --- | --- | --- |
| | | | | |

## Autentikasi

<!--
One row per role or login type: identifier, login route, password recovery, rate limit, session,
first-login rules (temporary password must change), and what blocks login (inactive account).
Paid channels (OTP, SMS) reference the client question and ADR.
-->

| Tipe login | Identitas | Route | Pemulihan password | Rate limit | Penolakan login |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Matriks role × permission

<!--
"Syarat" holds conditions that depend on the data, not only on the role: own record, owner's role,
record status, active account. Each condition cites its rule (R-xxx) and becomes a policy check.
-->

| Permission | {Role A} | {Role B} | Syarat | Fitur |
| --- | --- | --- | --- | --- |
| `deposits.create` | ✓ | | bukan milik sendiri (R-xxx) | F-01 |

## Peta navigasi per role

<!-- Sidebar per role: label, icon (lucide name), route, permission key. Apply the 7-item threshold for grouping.
Routes are the same for every role: a role's table only chooses which routes its menu shows. No role in a route
(/admin/...) and nothing below /dashboard/ (references/frontend/navigation-and-loading.md, Page URLs). A separate product
surface (/app, /console, a tenant) is a class B decision with an ADR, cited in its Route cell. check-feature-spec reads
the Route columns of this document. -->

### {Role A}

| Grup | Label | Ikon | Route | Permission |
| --- | --- | --- | --- | --- |
| | | | | |

## Kontrak API

<!-- Inertia: route, method, controller@action, props, flash, validation errors. JSON: method, path, request, response envelope, error codes. Use the pagination matrix for lists. -->

| Method | Route / path | Aksi | Permission | Request | Response | Pagination |
| --- | --- | --- | --- | --- | --- | --- |
| GET | | | | | | offset / cursor / tidak |

## Kode error bisnis

<!--
Every business-rule failure gets a stable machine code returned with 422 (or 409 for conflicts),
mapped to the rule it enforces and to where the UI shows it (field, banner, dialog).
-->

| Kode | Status | Aturan | Tampil di UI |
| --- | --- | --- | --- |
| `INSUFFICIENT_BALANCE` | 422 | R-xxx | Field jumlah |

## Upload

| Koleksi | Dipakai di | Tipe file | Ukuran maks | Jumlah maks | Disk (publik/privat) |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Realtime dan background job

## Cache

| Data | Lapisan | Key | TTL | Invalidasi |
| --- | --- | --- | --- | --- |
| | | | | |

## Index dan performa

<!-- Indexes derived from real filter and sort patterns in the PRD pages. Volume class from the kickoff volume answer:
"biasa" (offset, 10 per page) or "terus bertambah" (default filter and newest first, 25 per page, composite index on that filter and sort)
(skills/system-design/references/decision-matrices.md, Pagination). -->

| Tabel | Perkiraan baris (3 tahun) | Kelas volume | Tampilan default | Index |
| --- | --- | --- | --- | --- |
| | | | | |

## Daftar ADR

| ADR | Judul | Status |
| --- | --- | --- |
| | | |

## Risiko dan pertanyaan terbuka
