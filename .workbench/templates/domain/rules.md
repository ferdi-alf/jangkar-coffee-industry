---
name: domain-rules
type: template
scope: global
version: 0.3.0
status: draft
description: Domain rules skeleton where every rule has an ID, a source, a confirmed-or-assumed status, and its system impact, plus the domain checklist results.
depends_on: [questions-for-client, domain-checklist-money]
stacks: []
verification: "Every rule in the dry run has a source and status, and no rule is confirmed without a client answer"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/domain/rules.md.
- IDs: R-001, R-002, ... never renumbered.
- Status "terkonfirmasi" ONLY when the source is the client's input or a client answer (Q-xxx
  with status dijawab) or a client document.
- Status "turunan" for a direct logical consequence of confirmed rules or answers that adds no new
  number, limit, or policy choice. Example: "withdrawals only up to the balance" (Q-012) →
  "the balance never goes below 0". Source names the parents ("turunan dari R-004, Q-012") and
  the reasoning in one line. If the consequence needs any choice, it is "asumsi" instead.
  List every turunan rule at the gate so Ferdi can check the reasoning.
- Everything else is "asumsi", even if it is common practice, and must link an open question.
- Write each rule as one testable statement with numbers and units ("minimal 1 kg", not "cukup berat").
- "Dampak ke sistem" names the data, validation, or calculation the rule creates.
- Do not add rules the domain does not need. Do not decide rules; propose and ask.
-->

# Aturan domain: {Nama project}

| | |
| --- | --- |
| Status | Draf, menunggu review |
| Tahap pipeline | 2. Domain discovery |
| Tanggal | YYYY-MM-DD |

## Ringkasan

| ID | Aturan singkat | Status | Pertanyaan terkait |
| --- | --- | --- | --- |
| R-001 | | asumsi | Q-xxx |

## Aturan

### R-001: {Judul singkat}

- **Pernyataan:** <!-- one testable statement -->
- **Kategori:** perhitungan | validasi | hak akses | alur status | jadwal | lainnya
- **Sumber:** input.md | jawaban Q-xxx | dokumen klien | turunan dari R-xxx/Q-xxx: {alasan} | praktik umum (bukan sumber konfirmasi)
- **Status:** terkonfirmasi | turunan | asumsi
- **Pertanyaan terkait:** Q-xxx
- **Dampak ke sistem:** <!-- data, validation, calculation, permission -->
- **Contoh:** <!-- one concrete worked example with numbers -->

## Hasil checklist domain

<!--
One row per item of every selected module in references/domain-checklists/.
Result is R-xxx (rule exists), Q-xxx (question added), or "tidak relevan: {reason}".
No item may be left empty.
-->

Modul yang dipakai: {money, ...} <!-- or "Tidak ada modul yang relevan: {reason}" -->

| Modul | Bagian | Item | Hasil |
| --- | --- | --- | --- |
| money | 1. Ledger dan saldo | Saldo tersimpan dan jenis transaksi | R-xxx / Q-xxx / tidak relevan: … |
