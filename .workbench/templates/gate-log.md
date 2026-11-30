---
name: gate-log
type: template
scope: global
version: 0.1.0
status: draft
description: Log of every gate decision in a project - date, stage or feature, gate, Ferdi's decision in his words, the model and effort of the session, and notes - so a new session or /wb-status knows which gates passed without guessing from the documents.
depends_on: []
stacks: []
verification: "Every gate Ferdi decided has one row with his words and the model and effort of the session, and no row was written before he answered"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/gate-log.md. Create it at the first gate decision of the project.
- Write one row right after Ferdi decides at a gate in chat, never before he answers.
  A rejection or a request for changes gets a row too.
- Keputusan Ferdi: his decision in his own words, quoted ("lanjut", "ganti arah B", "setuju, tanpa usulan 3").
- Model dan effort: the model and effort of the session that ran the stage, as the session knows them
  (for example "Opus 5.5, effort xhigh"); write "effort tidak diketahui" when the session cannot see it.
- Never edit an old row. A later change of mind is a new row.
-->

# Log gate

| Tanggal | Tahap atau fitur | Gate | Keputusan Ferdi | Model dan effort | Catatan |
| --- | --- | --- | --- | --- | --- |
| YYYY-MM-DD | 1 Kickoff | Jawaban klien atau default | "" | | |
