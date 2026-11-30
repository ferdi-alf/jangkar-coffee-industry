---
name: brief
type: template
scope: global
version: 0.4.1
status: draft
description: Project brief skeleton produced at kickoff with goals, scope, assumptions, risks, and open questions.
depends_on: [questions-for-client]
stacks: []
verification: "Dry run brief passes Ferdi's review with every class B question asked"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/00-brief.md. Write in the project document language (default Indonesian).
- Only restate what the input says. Anything you add is an assumption and goes to "Asumsi".
- Every class B decision row must point to a question ID in docs/questions-for-client.md
  unless the input already answers it (then quote the input as the source).
- Do not write features, pages, or a data model here. That belongs to the PRD and system design.
-->

# Brief: {Nama project}

| | |
| --- | --- |
| Status | Draf, menunggu review |
| Tahap pipeline | 1. Kickoff |
| Tanggal | YYYY-MM-DD |
| Sumber | `input.md` |

## Ringkasan

<!-- 2–4 sentences: what the product is, for whom, and why it exists. -->

## Tujuan dan ukuran keberhasilan

<!-- Goals from the input. Success measures are proposals unless the input states them; label proposals "(usulan)". -->

| Tujuan | Ukuran keberhasilan | Sumber |
| --- | --- | --- |
| | | input / usulan |

## Scope

| Bagian | Termasuk? | Catatan |
| --- | --- | --- |
| Web utama | ya / tidak | |
| Landing page | ya / tidak | |
| Admin dashboard | ya / tidak | |
| API untuk pihak lain | ya / tidak | |
| Aplikasi mobile | ya / tidak | |

## Pengguna awal

<!-- Who uses the system, as understood from the input. Do not finalize roles here; mark guesses as "(dugaan)". -->

## Stack dan hosting

| Hal | Nilai | Sumber |
| --- | --- | --- |
| Stack | | input |
| Hosting | | input / Q-xxx |
| Kemampuan server (Docker, Redis, proses tetap jalan, versi PHP/Node) | | input / Q-xxx |
| Lokasi database | | input / Q-xxx |

## Arah desain awal

<!-- Optional input. Only what the input says, or "belum ada". Detailed design direction is pipeline stage 5. -->

## Keputusan kelas B

<!--
One row per class B decision (skills/project-kickoff/references/class-b-questions.md): 1, 2, 3a, 3b, 4–6, 7a, 7b.
Status:
  ditanyakan        = question sent, no answer yet
  dijawab           = complete answer
  sebagian dijawab  = the answer leaves a value open; name the follow-up question in Rujukan
  assumed           = Ferdi said to use the proposed default (ADR at system design)
-->

| No | Keputusan | Status | Jawaban / usulan default | Rujukan |
| --- | --- | --- | --- | --- |
| 1 | Model role dan hak akses | ditanyakan / dijawab / sebagian dijawab / assumed | | Q-001 |
| 3a | Identitas data (nomor di link) | | | |
| 3b | Kebijakan hapus | | | |

## Asumsi

<!-- Numbered. Each assumption says what would change if it is wrong. -->

## Risiko

| Risiko | Dampak | Mitigasi awal |
| --- | --- | --- |
| | | |

## Perlu domain discovery?

<!-- ya / tidak, with the reason. Required when the domain has rules the team does not already know (scoring, pricing, interest, eligibility, scheduling). -->

## Pertanyaan terbuka

<!-- List question IDs and one-line summaries. The full questions live in docs/questions-for-client.md. -->

## Langkah berikutnya

<!-- The gate: what Ferdi/the client must answer or approve before the next stage. -->
