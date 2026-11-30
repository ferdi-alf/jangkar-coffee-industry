---
name: domain-glossary
type: template
scope: global
version: 0.2.0
status: draft
description: Domain glossary skeleton mapping client terms to definitions and English code identifiers.
depends_on: []
stacks: []
verification: "Every term used in the PRD and system design appears in the dry run glossary"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/domain/glossary.md.
- One row per term the client or the domain uses. Keep the client's own words as the term.
- Code names, chosen once and reused everywhere:
    - "Model": PascalCase singular English name (`Deposit`). "-" for terms that are not entities.
    - "Tabel / kolom": snake_case plural table (`deposits`), or `table.column` / enum value for a
      term that is an attribute or a status (`deposits.status = verified`).
- Documents for the client (brief, PRD, questions) use the "Istilah" column, never code names.
  Code names appear only from the system design onward.
- A definition you inferred (not given by the client) has status "asumsi" and links a question.
- Status "di luar scope": a term the client uses that the product deliberately does not build
  (for example a process kept on paper). Keep the row so later stages do not add it by accident;
  write the source of the decision (Q-xxx or input) and leave "Model" and "Tabel / kolom" as "-".
-->

# Glosarium domain: {Nama project}

| | |
| --- | --- |
| Status | Draf, menunggu review |
| Tahap pipeline | 2. Domain discovery |
| Tanggal | YYYY-MM-DD |

| Istilah | Definisi | Hindari / sinonim | Model | Tabel / kolom | Sumber | Status |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | input / Q-xxx / praktik umum | terkonfirmasi / asumsi / di luar scope |
