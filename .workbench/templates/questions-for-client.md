---
name: questions-for-client
type: template
scope: global
version: 0.3.0
status: draft
description: Single living list of client questions across all pipeline stages, grouped by topic, marked blocking or non-blocking, each with a proposed default answer the client can accept or change.
depends_on: []
stacks: []
verification: "Client can answer every question by accepting or changing the proposed default, without extra explanation"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/questions-for-client.md. One file for the whole project; every stage adds to it.
- IDs are sequential across the whole file and never reused or renumbered: Q-001, Q-002, ...
  A new question goes under its topic heading even if its number is higher than its neighbours.
- Group questions under "## Topik: …" headings. Reuse an existing topic before creating one.
  Suggested topics: Pengguna dan akses · Identitas dan data · Uang dan saldo · Alur dan status ·
  Aturan perhitungan · Laporan dan notifikasi · Operasional dan hosting · Tampilan.
- ONE question per ID. If you need two answers, write two questions. A compound question gets a
  partial answer.
- Every question has a proposed default answer ("Usulan jawaban") that is complete: it contains the
  number, list, or name the system needs (write "5%", not "a percentage"). The client should be able
  to answer with one tick. If you truly cannot propose a default, write "Tidak ada usulan" and say why.
- The proposed default is NOT the answer. Never tick a box or fill "Jawaban klien" yourself.
- A proposed default must not drop scope that the input or a client answer mentions. Example: the
  input talks about member fees, so "Tidak ada iuran" is not a valid default for the fee question;
  propose a fee amount instead. When the only sensible default narrows scope ("nanti, bukan versi
  pertama"), start it with "⚠ Mengurangi scope:" and name what is dropped, so the client decides it
  knowingly.
- Blocking: "ya, sebelum {tahap}" when the next stage cannot be written correctly without the answer;
  otherwise "tidak". Class B questions are always blocking before system design.
- Kelas values:
    B       = class B decision locked at kickoff (roles, tenancy, IDs, deletion, login, time zone,
              currency/language, hosting)
    domain  = business rule of the domain (calculation, limit, status flow, who may do what)
    scope   = what is in or out of the product (pages, features, volumes, data migration)
    fitur   = detail needed for one feature (raised by feature-gap-analysis)
- Status values: terbuka | dijawab | assumed | tidak relevan.
    dijawab  = the client ticked "Setuju" or wrote a change. Copy changes verbatim.
    assumed  = Ferdi explicitly said to proceed with the proposed default; record it in an ADR.
- A question the client skipped stays "terbuka". Ask it once more, then report it at the gate.
- Follow-up for an incomplete answer: when the client picks an option but leaves the number, list,
  or name open ("persentase, bisa diubah" without the percentage), keep the original question
  "dijawab" with the answer verbatim, and add a NEW question (next free ID, same topic) with
  "Lanjutan dari: Q-xxx". Its proposed default must contain the missing value. Do not confirm a
  rule until the follow-up is answered.
- Question load per gate (a client stops answering long lists):
    - Inside each topic, and in the summary table, list blocking questions first.
    - Keep questions whose defaults depend on each other next to each other and add
      "Bergantung pada: Q-xxx" (example: the fee amount depends on whether there is a fee).
    - More than 15 new blocking questions at one gate: send in batches. Batch 1 holds only what
      blocks the next stage; later batches go out after it is answered. Tell Ferdi the counts.
- Migrating an older file (flat list, no topics, compound questions, or no proposed defaults):
    1. Keep every existing ID, question text, client answer, and status. Never renumber.
    2. Move each question under a "## Topik: …" heading and add Tahap, Kelas, and Blocking.
    3. Split a compound question: the old ID keeps the first part; each other part gets the next
       free ID with "Lanjutan dari: Q-xxx". If the client already answered, copy the relevant part
       of the answer to each new ID verbatim.
    4. Add "Usulan jawaban" only to questions that are still "terbuka".
    5. Rebuild the summary table, then report the migration (moved, split, defaults added) to Ferdi.
-->

# Pertanyaan untuk klien: {Nama project}

**Cara menjawab:** setiap pertanyaan sudah punya **usulan jawaban**. Kalau setuju, centang "Setuju". Kalau tidak, centang "Diubah" dan tulis jawaban Anda. Pertanyaan **blocking** perlu dijawab sebelum tahap yang disebut; yang lain boleh menyusul.

## Ringkasan

| ID | Topik | Pertanyaan singkat | Blocking | Status |
| --- | --- | --- | --- | --- |
| Q-001 | Pengguna dan akses | | ya, sebelum PRD | terbuka |

## Topik: {Nama topik}

### Q-001: {Judul singkat}

- **Tahap:** Kickoff | Domain | PRD | System design | Fitur
- **Kelas:** B | domain | scope | fitur
- **Blocking:** ya, sebelum {tahap} | tidak
- **Pertanyaan:** <!-- one clear question in client language -->
- **Lanjutan dari:** <!-- optional: Q-xxx whose answer left a value open; delete the line otherwise -->
- **Bergantung pada:** <!-- optional: Q-xxx whose answer changes this question or its default; delete the line otherwise -->
- **Kenapa ditanyakan:** <!-- what changes in the system depending on the answer -->
- **Pilihan lain:** <!-- optional: other reasonable answers, one per line -->
- **Usulan jawaban:** <!-- complete default answer + one-line reason; prefix "⚠ Mengurangi scope: …" when it drops something the input or an answer mentions -->
- **Jawaban klien:**
  - [ ] Setuju dengan usulan
  - [ ] Diubah: _(tulis jawaban)_
- **Status:** terbuka
